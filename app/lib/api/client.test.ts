/**
 * The contract test for @armatureproject/client (Phase 7): the typed client over the
 * Hono app in-process, through the client's `fetch` option, so every call
 * crosses the same boundary a plugin's would without a server. What is checked
 * is the client's side of the contract (docs/api.md): refs, the commit from
 * the ETag, If-Match, identity, envelopes, ids in both spellings, and the
 * error body as a HubError. The routes' own behavior is app.test.ts,
 * write.test.ts, intelligence.test.ts and export.test.ts.
 */
import { CLIENT_REVISION, createClient, HubError } from '@armatureproject/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from './app';

import { deleteDocument, deleteScratchBranch } from '../operator/repair';

const AS_OPERATOR = { as: 'demo-designer@example.edu' };
const stamp = Date.now().toString(36);
const BRANCH = `test-client-${stamp}`;

const hub = createClient({
  baseUrl: 'http://hub.localhost/',
  user: 'demo-designer@example.edu',
  fetch: (input, init) => app.request(input, init),
});

describe('@armatureproject/client over the app in-process', () => {
  beforeAll(async () => {
    await hub.branches.create(BRANCH);
  });

  afterAll(async () => {
    // The branch holds commits no other branch has, so the API refuses to
    // delete it; the adapter does, as the other suites' cleanup does.
    await deleteScratchBranch(BRANCH, AS_OPERATOR).catch(() => undefined);
  });

  it('reads a list at main with the commit from the ETag, and the same list at that commit', async () => {
    const { data, commit } = await hub.documents.list('LearningObjective');
    expect(data.length).toBeGreaterThan(0);
    expect(data[0]['@type']).toBe('LearningObjective');
    expect(commit).toMatch(/^[a-z0-9]+$/);
    const again = await hub.documents.list('LearningObjective', { ref: commit });
    expect(again.data.map((o) => o['@id'])).toEqual(data.map((o) => o['@id']));
    expect(again.commit).toBe(commit);
  });

  it('filters a list through query parameters', async () => {
    const { data } = await hub.documents.list('Assessment', { filter: { module: 'Module/how-ai-works' } });
    expect(data.length).toBeGreaterThan(0);
    for (const a of data) expect(a.module).toBe('Module/how-ai-works');
  });

  it('reads one document by Type/local or local alone', async () => {
    const full = await hub.documents.get('LearningObjective', 'LearningObjective/distinguish-ai-approaches');
    const local = await hub.documents.get('LearningObjective', 'distinguish-ai-approaches');
    expect(full.data['@id']).toBe('LearningObjective/distinguish-ai-approaches');
    expect(local.data).toEqual(full.data);
    expect(typeof full.data.label).toBe('string');
  });

  it('throws a HubError carrying the status and the stable code', async () => {
    const err = await hub.documents.get('LearningObjective', 'no-such-objective').catch((e) => e);
    expect(err).toBeInstanceOf(HubError);
    expect(err.status).toBe(404);
    expect(err.code).toBe('not_found');
    expect(err.message).toMatch(/not found/i);
  });

  it('writes on a branch with the identity and envelope the route expects, then reads history and diff', async () => {
    const id = `client-note-${stamp}`;
    const first = await hub.documents.put('DesignNote', id, {
      branch: BRANCH,
      message: 'First version',
      document: { label: 'Client note', rationale: 'Written through the client', subject: ['Module/how-ai-works'] },
    });
    expect(first.data).toEqual({ id: `DesignNote/${id}`, commit: first.commit });

    const second = await hub.documents.put('DesignNote', `DesignNote/${id}`, {
      branch: BRANCH,
      ifMatch: first.commit,
      message: 'Second version',
      document: { label: 'Client note', rationale: 'Revised through the client', subject: ['Module/how-ai-works'] },
    });
    expect(second.commit).not.toBe(first.commit);

    const read = await hub.documents.get('DesignNote', id, { branch: BRANCH });
    expect(read.data.rationale).toBe('Revised through the client');
    expect(read.data.createdBy).toBe('User/demo-designer');

    const history = await hub.documents.history('DesignNote', id, { branch: BRANCH, diff: false });
    expect(history.data.entries.map((e) => e.message)).toEqual(['Second version', 'First version']);
    expect(history.data.entries[0].diff).toBeUndefined();
    // Seconds since the epoch, a number (the client's type said string until 2026-10-22).
    expect(history.data.entries.every((e) => typeof e.timestamp === 'number' && e.timestamp > 1_700_000_000)).toBe(true);

    const diff = await hub.documents.diff('DesignNote', id, { from: first.commit!, to: second.commit! });
    expect(diff.data).toMatchObject({ id: `DesignNote/${id}`, from: first.commit, to: second.commit });
  });

  it('turns a stale If-Match into a 412 precondition_failed with both commits', async () => {
    const head = await hub.branches.head(BRANCH);
    const stale = (await hub.documents.history('DesignNote', `client-note-${stamp}`, { branch: BRANCH, diff: false })).data
      .entries[1].commit;
    const err = await hub.documents
      .put('DesignNote', `client-stale-${stamp}`, {
        branch: BRANCH,
        ifMatch: stale,
        message: 'Should not land',
        document: { label: 'Stale', rationale: 'x', subject: ['Module/how-ai-works'] },
      })
      .catch((e) => e);
    expect(err).toBeInstanceOf(HubError);
    expect(err.status).toBe(412);
    expect(err.code).toBe('precondition_failed');
    expect(err.details).toMatchObject({ expected: stale, current: head.data.head.commit });
  });

  it('surfaces a rule violation as a 422 with the violations in details', async () => {
    const err = await hub.documents
      .batch({
        branch: BRANCH,
        message: 'Two placements, one sequence',
        documents: [
          { '@type': 'ItemInstance', sequence: 99, pointValue: 1, randomize: false, status: 'Draft', assessment: 'Assessment/mod1-assessment', implements: 'AssessmentItem/distinguish-ai-mc' },
          { '@type': 'ItemInstance', sequence: 99, pointValue: 1, randomize: false, status: 'Draft', assessment: 'Assessment/mod1-assessment', implements: 'AssessmentItem/hallucination-mc' },
        ],
      })
      .catch((e) => e);
    expect(err).toBeInstanceOf(HubError);
    expect(err.status).toBe(422);
    expect(err.code).toBe('invariant_violation');
    expect((err.details.violations as Array<{ code: string }>).map((v) => v.code)).toEqual(['duplicate_sequence', 'duplicate_sequence']);
  });

  it('refuses a write without an identity', async () => {
    const anonymous = createClient({ baseUrl: 'http://hub.localhost', fetch: (input, init) => app.request(input, init) });
    const created = await anonymous.branches.create(`anon-${stamp}`).catch((e) => e);
    // Creating a branch writes the caller's Owner grant on main (ADR-0068 decision 3), so it needs an identity as a write does.
    expect(created).toBeInstanceOf(HubError);
    expect(created.code).toBe('identity_required');
    const write = await anonymous.documents
      .put('DesignNote', `anon-${stamp}`, { branch: BRANCH, message: 'x', document: { label: 'x', rationale: 'x', subject: ['Module/how-ai-works'] } })
      .catch((e) => e);
    expect(write).toBeInstanceOf(HubError);
    expect(write.code).toBe('identity_required');
  });

  it('lists branches, reads changes since a commit, merges and deletes', async () => {
    const names = (await hub.branches.list()).data.map((b) => b.name);
    expect(names).toContain('main');
    expect(names).toContain(BRANCH);

    const mainHead = (await hub.branches.head('main')).data.head.commit;
    const changes = await hub.branches.changes(BRANCH, mainHead);
    expect(changes.data.changes.map((c) => c.id)).toContain(`DesignNote/client-note-${stamp}`);

    const target = `${BRANCH}-target`;
    await hub.branches.create(target, { branch: BRANCH });
    const merge = await hub.branches.merge(target, { message: 'Nothing new', from: BRANCH });
    expect(merge.data.upToDate).toBe(true);
    await hub.branches.delete(target);
    expect((await hub.branches.list()).data.map((b) => b.name)).not.toContain(target);
  });

  it('reads the identity and the registry', async () => {
    const me = await hub.users.me();
    expect(me.data.externalId).toBe('demo-designer@example.edu');
    const users = await hub.users.list();
    expect(users.data.map((u) => u['@id'])).toContain('User/demo-designer');
  });

  it("corrects a user's record, and carries the hub's refusal of a change of who signs in as them", async () => {
    const { data: made } = await hub.users.register({ message: 'A person for the client test', user: { displayName: 'Client person', externalId: `client-${stamp}@example.edu` } });
    try {
      const { data, commit } = await hub.users.correct(made.id, { message: 'Their name corrected', user: { displayName: 'Client Person' } });
      expect(data).toEqual({ id: made.id, commit });
      expect((await hub.documents.get('User', made.id)).data.displayName).toBe('Client Person');
      const refusal = await hub.users.correct(made.id, { message: 'Someone else', user: { displayName: 'x', externalId: `other-${stamp}` } }).catch((err: unknown) => err);
      expect(refusal).toBeInstanceOf(HubError);
      expect(refusal).toMatchObject({ status: 400, code: 'identity_fields', details: { field: 'externalId' } });
      // Pinned to the list's read: written while main is where the list was read, refused once it has moved.
      const listed = await hub.users.list();
      const pinned = await hub.users.correct(made.id, { ifMatch: listed.commit, message: 'Pinned to the read', user: { displayName: 'Client P.' } });
      expect(pinned.data.commit).toBeDefined();
      const stale = await hub.users.correct(made.id, { ifMatch: listed.commit, message: 'From the same, older read', user: { displayName: 'Client Person' } }).catch((err: unknown) => err);
      expect(stale).toMatchObject({ status: 412, code: 'precondition_failed' });
      expect((await hub.documents.get('User', made.id)).data.displayName).toBe('Client P.');
    } finally {
      await deleteDocument({ id: made.id, branch: 'main', as: AS_OPERATOR.as, reason: 'The client test is over' }).catch(() => undefined);
    }
  });

  it('grants and revokes as the Access tab on /me does: no @id, the same record found by its key, each change pinned to the lists’ read', async () => {
    const { data: made } = await hub.users.register({ message: 'A person for the grants test', user: { displayName: 'Grant person', externalId: `grant-${stamp}@example.edu` } });
    let grantId: string | undefined;
    try {
      const record = { '@type': 'Grant', user: made.id, role: 'Maintainer', branch: BRANCH, status: 'Active', rationale: 'Leads the test' };
      const granted = await hub.documents.batch({ message: 'Leads the test', documents: [record as never] });
      grantId = granted.data.ids[0];

      // The tab's read: the grants for main's head, the rest at that commit.
      const listed = await hub.documents.list('Grant');
      const at = { ref: listed.commit };
      const [requirements, rules, users, ends] = await Promise.all([
        hub.documents.list('CheckRequirement', at),
        hub.documents.list('InstanceRule', at),
        hub.users.list(at),
        hub.documents.list('RegistrationEnd', at),
      ]);
      for (const read of [requirements, rules, users, ends]) expect(read.commit).toBe(listed.commit);
      expect(users.data.map((u) => u['@id'])).toContain(made.id);
      const held = listed.data.find((grant) => grant['@id'] === grantId)!;
      expect(held).toMatchObject({ user: made.id, role: 'Maintainer', branch: BRANCH, status: 'Active' });

      // Revoked as read, pinned to it; a second change from the same read is refused and writes nothing.
      const revoked = await hub.documents.batch({ message: 'The test is over', ifMatch: listed.commit, documents: [{ ...held, status: 'Revoked', rationale: 'The test is over' } as never] });
      expect(revoked.data.ids).toEqual([grantId]);
      const stale = await hub.documents.batch({ message: 'From the same read', ifMatch: listed.commit, documents: [record as never] }).catch((err: unknown) => err);
      expect(stale).toMatchObject({ status: 412, code: 'precondition_failed' });
      expect((await hub.documents.get('Grant', grantId)).data.status).toBe('Revoked');

      // Granted again with no @id: the hub finds the revoked record by its key and writes over it.
      const again = await hub.documents.batch({ message: 'Back on the test', documents: [record as never] });
      expect(again.data.ids).toEqual([grantId]);
      expect((await hub.documents.get('Grant', grantId)).data).toMatchObject({ status: 'Active', rationale: 'Leads the test' });
    } finally {
      if (grantId) await deleteDocument({ id: grantId, branch: 'main', as: AS_OPERATOR.as, reason: 'The grants test is over' }).catch(() => undefined);
      await deleteDocument({ id: made.id, branch: 'main', as: AS_OPERATOR.as, reason: 'The grants test is over' }).catch(() => undefined);
    }
  });

  it('posts a check run about a commit, reads it back, and reads the requirements a merge into a branch must meet', async () => {
    const head = (await hub.branches.list()).data.find((b) => b.name === BRANCH)!.head.commit;
    const run = await hub.checks.report({ check: `test/client-${stamp}`, commit: head, branch: BRANCH, conclusion: 'pass', summary: 'all clear' });
    expect(run.data).toMatchObject({ check: `test/client-${stamp}`, commit: head, branch: BRANCH, conclusion: 'pass', reporter: 'User/demo-designer' });
    expect((await hub.checks.runs({ commit: head })).data.map((r) => r.id)).toContain(run.data.id);
    const required = await hub.checks.requirements({ target: BRANCH, from: `${BRANCH}-source` });
    expect(required.data).toEqual({ target: BRANCH, from: `${BRANCH}-source`, requirements: [] });
    expect(required.commit).toBeDefined();
  });

  it('follows the event feed: a cursor at the present, then the commit made after it, typed', async () => {
    const start = await hub.events.since();
    expect(start.data.events).toEqual([]);
    expect(start.commit).toBeUndefined(); // the feed reads at no one commit
    const written = await hub.documents.put('LearningNeed', `client-feed-${stamp}`, { branch: BRANCH, message: 'For the feed', document: { label: 'Feed', rationale: 'r' } });
    const next = await hub.events.since(start.data.cursor, { types: ['commit'], branch: BRANCH, wait: 0 });
    expect(next.data.events).toEqual([expect.objectContaining({ type: 'commit', branch: BRANCH, commit: written.commit, changed: { LearningNeed: 1 } })]);
    await expect(hub.events.since('nonsense')).rejects.toMatchObject({ status: 400, code: 'bad_cursor' });
  });

  it('reads the coverage, alignment, trace, attestation and impact routes with ids in either spelling', async () => {
    const coverage = await hub.intelligence.coverage('Module/how-ai-works', { fullyAssessedAt: 1 });
    expect(coverage.data.thresholds.fullyAssessedAt).toBe(1);
    expect(coverage.data.objectives.length).toBe(3);
    const course = await hub.intelligence.courseCoverage({ course: 'intro-ai-for-ids' });
    expect(course.data.modules.length).toBe(3);
    const alignment = await hub.intelligence.alignment({ module: 'how-ai-works' });
    expect(alignment.data).toHaveProperty('itemsBelowObjective');
    const trace = await hub.intelligence.trace('LearningMetric', 'mod3-bias-type-difficulty');
    expect(trace.data.nodes.length).toBeGreaterThan(1);
    const attestations = await hub.intelligence.attestations('AssessmentItem', 'AssessmentItem/bias-type-mc');
    expect(attestations.data.summary.attestations).toBeGreaterThan(0);
    const impact = await hub.intelligence.impact('LearningObjective', 'distinguish-ai-approaches');
    expect(impact.data.summary.references).toBeGreaterThan(0);
    // The path text travels URL-encoded, spaces, brackets and braces included (ADR-0074).
    const paths = await hub.intelligence.paths('LearningObjective/distinguish-bias-types', '(<PrerequisiteRecord.objective[prerequisiteType=Hard] >prerequisite){1,10}');
    expect(paths.commit).toMatch(/^[a-z0-9]+$/);
    expect(paths.data.paths.map((p) => p.nodes.length)).toEqual([3, 5]);
  });

  it('reads item statistics through the typed fields, with the commit and a module in either spelling', async () => {
    const stats = await hub.intelligence.itemStatistics({ module: 'Module/risks-and-ethics', unit: 'proportion correct' });
    expect(stats.commit).toMatch(/^[a-z0-9]+$/);
    expect(stats.data.scope.module?.id).toBe('Module/risks-and-ethics');
    expect(stats.data.units).toEqual(['proportion correct']);
    const bias = stats.data.items.find((x) => x.item.id === 'AssessmentItem/bias-type-mc');
    expect(bias?.statistics[0].metric.value).toBe(0.38);
    expect(bias?.statistics[0].dataset?.cohort).toBe('Spring 2026 pilot');
    expect(stats.data.itemsWithoutStatistics.map((i) => i.id)).toEqual(['AssessmentItem/appropriate-use-mc', 'AssessmentItem/output-bias-mc']);
  });

  it('reads a module\'s content in teaching order through the typed fields', async () => {
    const content = await hub.intelligence.moduleContent('Module/how-ai-works');
    expect(content.commit).toMatch(/^[a-z0-9]+$/);
    expect(content.data.module.id).toBe('Module/how-ai-works');
    const [first, second] = content.data.content;
    expect(first.kind === 'activity' && first.activity.activityType).toBe('Practice');
    if (second.kind !== 'lesson') throw new Error('expected the lesson second');
    expect(second.lesson.id).toBe('Lesson/how-a-model-learns');
    expect(second.members.map((m) => m.activity.id)).toEqual([
      'LearningActivity/training-loop-video',
      'LearningActivity/training-loop-worked-example',
    ]);
    expect(second.members[1].items[0].item.id).toBe('AssessmentItem/training-loop-mc');
    expect(content.data.summary.placements).toBe(3);
    expect(content.data.repeated).toEqual([]);
  });

  it('names its revision on every call and reads the one that served it (ADR-0059)', async () => {
    const res = await hub.documents.list('Course');
    expect(res.version).toBe(CLIENT_REVISION);
    expect(res.commit).toBeDefined();
    const discovery = await hub.discover();
    expect(discovery.data.versions[0]).toBe(CLIENT_REVISION);
    expect(discovery.data.capabilities['armature/documents'].fallback).toBe('reject');
    const schema = await hub.schema({ ref: res.commit });
    expect(schema.data.ref).toBe(res.commit);
    expect(schema.data.schema.some((e) => e['@id'] === 'AssessmentItem')).toBe(true);
  });

  it('is refused by name when it relies on a capability the hub lacks, or names a revision it does not serve', async () => {
    const reliant = createClient({ baseUrl: 'http://hub.localhost', fetch: (i, init) => app.request(i, init), capabilities: ['armature/documents', 'edu.example/retention-policy'] });
    const cap = await reliant.branches.list().catch((e) => e);
    expect(cap).toBeInstanceOf(HubError);
    expect(cap.code).toBe('unsupported_capability');
    expect(cap.details.unsupported).toEqual(['edu.example/retention-policy']);

    const future = createClient({ baseUrl: 'http://hub.localhost', user: 'demo-designer@example.edu', fetch: (i, init) => app.request(i, init), version: '2099-01-01' });
    expect((await future.branches.list()).version).toBe(CLIENT_REVISION); // a read is served
    const write = await future.branches.create(`future-${stamp}`).catch((e) => e); // a write is not
    expect(write).toBeInstanceOf(HubError);
    expect(write.code).toBe('unsupported_version');
    expect(write.details.supported[0]).toBe(CLIENT_REVISION);
  });

  it('reads an export under a profile and the slice configuration', async () => {
    const slices = await hub.export.slices();
    expect(slices.data).toHaveProperty('full');
    const exported = await hub.export.read({ profile: 'pseudonymous', slice: 'outcomes-loop' });
    expect(exported.data.armature.profile).toBe('pseudonymous');
    expect(exported.data.documents.length).toBeGreaterThan(0);
  });
});

describe('a deadline and cancellation on every call', () => {
  /** A hub that never answers, failing only when the call's signal aborts, as fetch does. */
  const silent = (input: string | URL | Request, init?: RequestInit) =>
    new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(init.signal?.reason));
    });

  it('rejects a call past its timeout with a TimeoutError', async () => {
    const slow = createClient({ baseUrl: 'http://hub.localhost', fetch: silent, timeout: 20 });
    await expect(slow.discover()).rejects.toMatchObject({ name: 'TimeoutError' });
  });

  it('rejects a call when its signal aborts, with or without a timeout', async () => {
    const controller = new AbortController();
    const cancelled = createClient({ baseUrl: 'http://hub.localhost', fetch: silent, signal: controller.signal, timeout: 60_000 });
    const pending = cancelled.discover();
    controller.abort();
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('sends no signal when given neither', async () => {
    let seen: AbortSignal | null | undefined = null;
    const plain = createClient({
      baseUrl: 'http://hub.localhost',
      fetch: (input, init) => {
        seen = init?.signal;
        return app.request(input, init);
      },
    });
    await plain.discover();
    expect(seen).toBeUndefined();
  });
});
