/**
 * The operator tools (ADR-0062): `check` over a branch, `delete` and `put` as
 * commits by the operator's User. One scratch branch walks a repair end to
 * end: a state the rules refuse is written with `put --unchecked`, `check`
 * finds it, the checked `put` would have refused it, a checked `put` repairs
 * it, and `delete` removes the record, which stays readable at the commit
 * before. The seed on `main` is checked as a whole and must break no rule.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from '../api/app';
import { InvariantError } from '../api/invariants';
import { createOperatorStore, createStore, storeConfigFromEnv, StoreError } from '../api/store';
import { checkBranch, WRITE_ONLY_RULES } from '../api/violations';
import { deleteDocument, deleteScratchBranch, OperatorError, operatorMetadata, putDocuments, UNCHECKED_NOTE } from './repair';

const stamp = Date.now().toString(36);
const BRANCH = `test-operator-${stamp}`;
const OPERATOR = 'demo-designer@example.edu';
const AS_OPERATOR = { as: OPERATOR };
const OBJECTIVE = 'LearningObjective/distinguish-ai-approaches';
const FINDING = `DesignFinding/operator-${stamp}`;

const dismissed = (extra: Record<string, unknown> = {}) => ({
  '@id': FINDING,
  '@type': 'DesignFinding',
  label: 'Overlaps another objective',
  finding: 'This objective restates part of its neighbor.',
  subject: [OBJECTIVE],
  status: 'Dismissed',
  ...extra,
});

describe('check', () => {
  it('finds no violation in the seed on main', async () => {
    const report = await checkBranch(createStore({ branch: 'main' }));
    expect(report.documents).toBeGreaterThan(0);
    expect(report.commit).toMatch(/^[a-z0-9]+$/);
    expect(report.violations).toEqual([]);
    expect(report.skipped.map((s) => s.code)).toEqual([...WRITE_ONLY_RULES.keys()]);
  });

  it('checks a commit as it checks a branch', async () => {
    const head = await createStore({ branch: 'main' }).head();
    const report = await checkBranch(createStore({ commit: head!.id }));
    expect(report.commit).toBe(head!.id);
    expect(report.violations).toEqual([]);
  });
});

describe('a repair on a scratch branch', () => {
  const branch = createStore({ branch: BRANCH });

  beforeAll(async () => {
    await createStore({ branch: 'main' }).createBranch(BRANCH, { branch: 'main' });
  });

  afterAll(async () => {
    await deleteScratchBranch(BRANCH, AS_OPERATOR).catch(() => undefined);
  });

  it('refuses an operator who is not a registered User, a repair without a reason, and an empty write', async () => {
    await expect(putDocuments({ branch: BRANCH, documents: [], as: OPERATOR, reason: 'x' })).rejects.toBeInstanceOf(OperatorError);
    await expect(
      putDocuments({ branch: BRANCH, documents: [dismissed()], as: `nobody-${stamp}@example.edu`, reason: 'x' })
    ).rejects.toBeInstanceOf(OperatorError);
    await expect(putDocuments({ branch: BRANCH, documents: [dismissed()], as: OPERATOR, reason: '  ' })).rejects.toBeInstanceOf(
      OperatorError
    );
  });

  it('writes what the rules refuse only when told to skip them, and the commit says so', async () => {
    const refused = putDocuments({ branch: BRANCH, documents: [dismissed()], as: OPERATOR, reason: 'Record a dismissal' });
    await expect(refused).rejects.toBeInstanceOf(InvariantError);
    await expect(refused).rejects.toMatchObject({ violations: [{ code: 'rationale_required', id: FINDING }] });

    const { commit, ids } = await putDocuments({
      branch: BRANCH,
      documents: [dismissed()],
      as: OPERATOR,
      reason: 'Reproduce an imported dismissal',
      unchecked: true,
    });
    expect(ids).toEqual([FINDING]);
    const head = await branch.head();
    expect(head?.id).toBe(commit);
    expect(head?.message).toBe(`Reproduce an imported dismissal ${UNCHECKED_NOTE}`);
    expect(head?.author).toMatch(/^User\//);
    expect(head?.metadata).toEqual(operatorMetadata({ tool: 'put', rulesSkipped: true }));
    // Provenance still applied: createdBy and asOf are filled as on /api/v1.
    const { document } = await branch.getDocument(FINDING);
    expect(document.createdBy).toBe(head?.author);
    expect(document.asOf).toMatch(/^[a-z0-9]+$/);
  });

  it('finds the broken rule with check, and only that one', async () => {
    const report = await checkBranch(branch);
    expect(report.violations).toEqual([expect.objectContaining({ code: 'rationale_required', id: FINDING, field: 'resolutionRationale' })]);
  });

  it('repairs it with a checked put, after which check is clean', async () => {
    await putDocuments({
      branch: BRANCH,
      documents: [dismissed({ resolutionRationale: 'The neighbor is retired next term.' })],
      as: OPERATOR,
      reason: 'Give the dismissal its rationale',
    });
    expect((await branch.head())?.metadata).toEqual(operatorMetadata({ tool: 'put', rulesSkipped: false }));
    expect((await checkBranch(branch)).violations).toEqual([]);
  });

  it('deletes a document as a commit by the operator; it stays readable at the commit before', async () => {
    const { commit, before } = await deleteDocument({ branch: BRANCH, id: FINDING, as: OPERATOR, reason: 'Remove the test finding' });
    const head = await branch.head();
    expect(head?.id).toBe(commit);
    expect(head?.message).toBe('Remove the test finding');
    expect(head?.author).toMatch(/^User\//);
    expect(head?.metadata).toEqual(operatorMetadata({ tool: 'delete', rulesSkipped: false }));
    expect(head?.parent).toBe(before!.id);
    await expect(branch.getDocument(FINDING)).rejects.toMatchObject({ type: 'api:DocumentNotFound' });
    const atBefore = await createStore({ commit: before!.id }).getDocument(FINDING);
    expect(atBefore.document['@id']).toBe(FINDING);
  });

  it('leaves a deleted id absent to the API and free to write again', async () => {
    // The store answers a GET of a deleted document with HTTP 200 and the 404
    // as text in the body (check AC4); the adapter must read it as the 404.
    const res = await app.request(`/api/v1/documents/DesignFinding/operator-${stamp}?branch=${BRANCH}`);
    expect(res.status).toBe(404);
    // An id a delete cleared is the point of deleting it (constraint 12).
    const { ids } = await putDocuments({
      branch: BRANCH,
      documents: [dismissed({ resolutionRationale: 'Written again after the delete.' })],
      as: OPERATOR,
      reason: 'Write the cleared id again',
    });
    expect(ids).toEqual([FINDING]);
    await deleteDocument({ branch: BRANCH, id: FINDING, as: OPERATOR, reason: 'Remove it again' });
  });

  it('cannot delete a document another one references: the store refuses it', async () => {
    const head = await branch.head();
    const refused = deleteDocument({ branch: BRANCH, id: OBJECTIVE, as: OPERATOR, reason: 'Try to delete a referenced objective' });
    await expect(refused).rejects.toBeInstanceOf(StoreError);
    expect((await branch.head())?.id).toBe(head?.id);
  });

  it('leaves no transient branch behind, whether a repair lands or is refused', async () => {
    const names = await createStore({ branch: 'main' }).listBranches();
    expect(names.filter((n) => n.startsWith('operator-'))).toEqual([]);
  });
});

describe('scratch branches', () => {
  it('refuses a branch without a scratch prefix, main above all', async () => {
    await expect(deleteScratchBranch('main', AS_OPERATOR)).rejects.toBeInstanceOf(OperatorError);
    await expect(deleteScratchBranch(`round-${stamp}`, AS_OPERATOR)).rejects.toBeInstanceOf(OperatorError);
  });

  it('revokes the grants naming a scratch branch before deleting it, as a marked commit on main (ADR-0068 decision 3)', async () => {
    const name = `test-operator-owned-${stamp}`;
    const created = await app.request('/api/v1/branches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Armature-User': OPERATOR },
      body: JSON.stringify({ name }),
    });
    expect(created.status).toBe(201);
    const main = createStore({ branch: 'main' });
    const { revoked } = await deleteScratchBranch(name, AS_OPERATOR);
    expect(revoked).toHaveLength(1);
    const grant = (await main.getDocument(revoked[0])).document;
    expect(grant).toMatchObject({ role: 'Owner', branch: name, status: 'Revoked' });
    const head = await main.head();
    expect(head?.metadata).toEqual(operatorMetadata({ tool: 'delete', rulesSkipped: false }));
    expect(await main.listBranches()).not.toContain(name);
  });

  it('deletes a scratch branch and returns its head', async () => {
    const name = `test-operator-scratch-${stamp}`;
    const main = createStore({ branch: 'main' });
    await main.createBranch(name, { branch: 'main' });
    const { head, revoked } = await deleteScratchBranch(name, AS_OPERATOR);
    expect(revoked).toEqual([]);
    expect(head?.id).toBe((await main.head())?.id);
    expect(await main.listBranches()).not.toContain(name);
  });
});

describe('grants on main through put (ADR-0068 decision 6)', () => {
  it('writes the first administrator on main through a transient branch, and revokes it the same way', async () => {
    const grant = { '@type': 'Grant', user: 'User/demo-reviewer', role: 'Administrator', status: 'Active', rationale: `Operator test ${stamp}` };
    const written = await putDocuments({ branch: 'main', documents: [grant], as: OPERATOR, reason: 'The first administrator' });
    expect(written.ids[0]).toMatch(/^Grant\//);
    const revoked = await putDocuments({
      branch: 'main',
      documents: [{ ...grant, status: 'Revoked', rationale: 'The test is over' }],
      as: OPERATOR,
      reason: 'Revoke the test administrator',
    });
    expect(revoked.ids[0]).toBe(written.ids[0]);
    expect((await createStore({ branch: 'main' }).getDocument(written.ids[0])).document.status).toBe('Revoked');
  });

  it('writes a User on main, which no document route does: the first administrator under oidc, or an issuer added (ADR-0062; found by the rehearsal of 2026-11-05)', async () => {
    const id = `User/operator-${stamp}`;
    const user = { '@type': 'User', '@id': id, displayName: 'Pat Admin', externalId: `sub-${stamp}`, issuer: 'https://login.example.edu/realms/armature' };
    const written = await putDocuments({ branch: 'main', documents: [user], as: OPERATOR, reason: 'The first administrator under oidc' });
    expect(written.ids).toEqual([id]);
    expect((await createStore({ branch: 'main' }).getDocument(id)).document).toMatchObject({ externalId: `sub-${stamp}`, issuer: user.issuer });
    // Corrected the same way: a replace by id.
    await putDocuments({ branch: 'main', documents: [{ ...user, email: 'pat@example.edu' }], as: OPERATOR, reason: 'An email added' });
    expect((await createStore({ branch: 'main' }).getDocument(id)).document.email).toBe('pat@example.edu');
    // Never elsewhere, and never through the routes.
    const elsewhere = `test-operator-user-${stamp}`;
    expect(
      (await app.request('/api/v1/branches', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Armature-User': OPERATOR }, body: JSON.stringify({ name: elsewhere }) })).status
    ).toBe(201);
    await expect(putDocuments({ branch: elsewhere, documents: [user], as: OPERATOR, reason: 'x' })).rejects.toMatchObject({ code: 'grants_live_on_main' });
    await deleteScratchBranch(elsewhere, AS_OPERATOR);
    const byRoute = await app.request('/api/v1/documents?branch=main', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Armature-User': OPERATOR },
      body: JSON.stringify({ message: 'x', documents: [user] }),
    });
    expect(byRoute.status).toBe(400);
    expect((await byRoute.json()).issues[0].message).toContain('not a writable document type');
    await deleteDocument({ id, branch: 'main', as: OPERATOR, reason: 'The test is over' });
  });
});

describe('the rule that closes the migration window (ADR-0090 decisions 4 and 5)', () => {
  it('is taken back by the operator alone, in a marked commit with a reason, and put in force again the same way', async () => {
    const main = () => createStore({ branch: 'main' });
    const [rule] = (await main().queryDocuments('InstanceRule', {})).documents;
    expect(rule).toMatchObject({ rule: 'BranchesNeedOwners' });
    const { '@id': id, ...record } = rule;
    try {
      await deleteDocument({ id, branch: 'main', as: OPERATOR, reason: 'Open the window again' });
      expect((await main().queryDocuments('InstanceRule', {})).documents).toEqual([]);
      const [commit] = await main().log({ count: 1 });
      expect(commit.message).toBe('Open the window again');
      expect(commit.metadata).toEqual(operatorMetadata({ tool: 'delete', rulesSkipped: false }));
    } finally {
      // The seed's own record back, which the other suites read: the key mints the same id.
      const back = await putDocuments({ branch: 'main', documents: [record], as: OPERATOR, reason: 'Close the window' });
      expect(back.ids).toEqual([id]);
    }
  });
});

describe('a registration ended and restored by put (ADR-0092 decision 7)', () => {
  it('writes the record on main and nowhere else, asks nothing, and gives back the grants that a restore returns', async () => {
    const user = `User/operator-ended-${stamp}`;
    const externalId = `operator-ended-${stamp}@example.edu`;
    const elsewhere = `test-operator-ended-${stamp}`;
    const grant = { '@type': 'Grant', user, role: 'Maintainer', branch: BRANCH, status: 'Active' };
    const past = { '@type': 'Grant', user, role: 'Owner', branch: BRANCH, status: 'Active', expires: '2026-01-01T00:00:00Z' };
    const record = (status: string) => ({ '@type': 'RegistrationEnd', user, status });
    const put = (documents: Array<Record<string, unknown>>, reason: string, branch = 'main') => putDocuments({ branch, documents, as: OPERATOR, reason });
    const me = async () => (await app.request('/api/v1/users/me', { headers: { 'Armature-User': externalId } })).status;
    const written: string[] = [];
    try {
      written.push(...(await put([{ '@type': 'User', '@id': user, displayName: 'Pat Leaving', externalId }], 'A person')).ids);
      const held = (await put([grant, past], 'Their grants')).ids;
      written.unshift(...held);
      expect(await me()).toBe(200);
      const ended = await put([record('Active')], 'Their registration ended');
      written.unshift(...ended.ids);
      expect(ended.restored).toEqual([]);
      expect(await me()).toBe(403);
      await createStore({ branch: 'main' }).createBranch(elsewhere, { branch: 'main' });
      await expect(put([record('Revoked')], 'Elsewhere', elsewhere)).rejects.toMatchObject({ code: 'registration_ends_live_on_main' });

      const restored = await put([record('Revoked')], 'Their registration restored');
      // One record a person, and only the grant still in force comes back.
      expect(restored.ids).toEqual(ended.ids);
      expect(restored.restored).toEqual([{ user, grants: [expect.objectContaining({ '@id': held[0], role: 'Maintainer' })] }]);
      expect(await me()).toBe(200);
      expect((await checkBranch(createStore({ branch: 'main' }))).violations.filter((v) => v.id === ended.ids[0])).toEqual([]);
    } finally {
      await deleteScratchBranch(elsewhere, AS_OPERATOR).catch(() => undefined);
      for (const id of written) await deleteDocument({ id, branch: 'main', as: OPERATOR, reason: 'The test is over' });
    }
  });
});

describe("a User on main is one person's, and is edited only where no merge would then conflict (the 2026-11-09 review's Q4, decided 2026-11-16)", () => {
  const post = (name: string) => app.request('/api/v1/branches', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Armature-User': OPERATOR }, body: JSON.stringify({ name }) });
  const person = (label: string) => ({ '@type': 'User', '@id': `User/q4-${label}-${stamp}`, displayName: `Q4 ${label}`, externalId: `q4-${label}-${stamp}@example.edu` });
  const mainStore = () => createOperatorStore({ branch: 'main' });
  const put = (document: Record<string, unknown>, reason: string) => putDocuments({ branch: 'main', documents: [document], as: OPERATOR, reason });

  it('refuses a second User under an identity main already has, and check reports one that got there another way', async () => {
    const first = person('first');
    await put(first, 'A person registered');
    try {
      await expect(put({ ...first, '@id': `User/q4-twin-${stamp}` }, 'The same person again')).rejects.toThrow(/already registered/);
      // The same external identifier at another issuer is another person (ADR-0067 decision 1).
      const elsewhere = { ...first, '@id': `User/q4-elsewhere-${stamp}`, issuer: 'https://login.example.org' };
      await put(elsewhere, 'The same identifier at another provider');
      await deleteDocument({ id: elsewhere['@id'], branch: 'main', as: OPERATOR, reason: 'The test is over' });

      // Past the operator's tools, straight into the store: check says which two.
      const twin = { ...first, '@id': `User/q4-twin-${stamp}` };
      await mainStore().insertDocuments([twin], { author: 'User/demo-designer', message: 'A duplicate, for check to find' });
      const found = (await checkBranch(createStore({ branch: 'main' }))).violations.filter((v) => v.code === 'duplicate_user');
      expect(found).toHaveLength(1);
      expect(found[0].message).toContain(first['@id']);
      expect(found[0].message).toContain(twin['@id']);
      await mainStore().deleteDocument(twin['@id'], { author: 'User/demo-designer', message: 'Test cleanup' });
      expect((await checkBranch(createStore({ branch: 'main' }))).violations.filter((v) => v.code === 'duplicate_user')).toEqual([]);
    } finally {
      await deleteDocument({ id: first['@id'], branch: 'main', as: OPERATOR, reason: 'The test is over' }).catch(() => undefined);
    }
  });

  it('edits a User whom branches hold by ancestry, and refuses while a branch holds a copy carried there after it was cut', async () => {
    const early = `test-operator-q4-early-${stamp}`;
    const late = `test-operator-q4-late-${stamp}`;
    const user = person('edited');
    // A branch cut before the person was registered, then the person, then a branch cut after.
    expect((await post(early)).status).toBe(201);
    await put(user, 'A person registered');
    expect((await post(late)).status).toBe(201);
    try {
      // The later branch holds them as main did when it was cut: an edit merges as any change does.
      await put({ ...user, email: 'first@example.edu' }, 'An email added');
      // The earlier branch gets its copy as the write pipeline carries an author's (ADR-0032 decision 4): an insert of its own.
      const current = (await mainStore().getDocument(user['@id'])).document;
      await createOperatorStore({ branch: early }).insertDocuments([current], { author: 'User/demo-designer', message: 'The author carried into the branch' });
      await expect(put({ ...user, email: 'second@example.edu' }, 'The email corrected')).rejects.toThrow(new RegExp(`Branch ${early} holds a copy`));
      expect((await mainStore().getDocument(user['@id'])).document.email).toBe('first@example.edu');
      // A put that only leaves a field out is an edit too: the store replaces the whole record (GitHub issue #448).
      await expect(put(user, 'The email removed')).rejects.toThrow(new RegExp(`Branch ${early} holds a copy`));
      expect((await mainStore().getDocument(user['@id'])).document.email).toBe('first@example.edu');
      // Writing them again unchanged is no edit, and is not refused for the branch's sake.
      await expect(put({ ...user, email: 'first@example.edu' }, 'Nothing changed')).rejects.toThrow(/changed nothing/);
      // With that branch gone, the edit goes through.
      await deleteScratchBranch(early, AS_OPERATOR);
      await put({ ...user, email: 'second@example.edu' }, 'The email corrected');
      expect((await mainStore().getDocument(user['@id'])).document.email).toBe('second@example.edu');
    } finally {
      await deleteScratchBranch(early, AS_OPERATOR).catch(() => undefined);
      await deleteScratchBranch(late, AS_OPERATOR).catch(() => undefined);
      await deleteDocument({ id: user['@id'], branch: 'main', as: OPERATOR, reason: 'The test is over' }).catch(() => undefined);
    }
  }, 60_000);
});

describe('the skip stays operator-only', () => {
  it('no module of the API but the pipeline itself mentions skipping the invariants', () => {
    const root = join(__dirname, '..', 'api');
    const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter(
      (f) => f.endsWith('.ts') && !f.endsWith('.test.ts') && f !== 'write.ts'
    );
    const offenders = files.filter((f) => /invariants\s*:\s*['"]skip['"]/.test(readFileSync(join(root, f), 'utf8')));
    expect(offenders).toEqual([]);
  });
});

/**
 * CheckRequirement (ADR-0070 decision 5): constraints 23 and 24, the operator's
 * `check` rule, and a branch's deletion revoking its requirements, through the
 * operator's `put`, which writes one as a maintainer would through the routes
 * (who may is authorization.test.ts's). Every requirement and the agent are
 * deleted at the end, so `main` keeps no record of the test.
 */
describe('a CheckRequirement (ADR-0070 decision 5)', () => {
  const JSON_HEADERS = { 'Content-Type': 'application/json', 'Armature-User': OPERATOR };
  const created: string[] = [];
  let agent = '';
  const requirement = (extra: Record<string, unknown> = {}) => ({
    '@type': 'CheckRequirement',
    check: `test/check-${stamp}`,
    reporter: agent,
    level: 'Required',
    locked: false,
    params: { severity: 'error' },
    status: 'Active',
    ...extra,
  });
  const put = async (documents: unknown[], branch = 'main') => {
    const written = await putDocuments({ branch, documents, as: OPERATOR, reason: 'A requirement for the test' });
    created.push(...written.ids);
    return written;
  };
  const violations = async (work: Promise<unknown>) => {
    try {
      await work;
      return [];
    } catch (err) {
      if (!(err instanceof InvariantError)) throw err;
      return err.violations.map((v) => `${v.code}@${v.field}`);
    }
  };

  beforeAll(async () => {
    const res = await app.request('/api/v1/users', {
      method: 'POST',
      headers: JSON_HEADERS,
      body: JSON.stringify({ message: 'A reporter for the test', user: { displayName: 'Lint (test)', externalId: `agent:test-lint-${stamp}` } }),
    });
    expect(res.status).toBe(201);
    agent = ((await res.json()) as { id: string }).id;
  });

  afterAll(async () => {
    for (const id of [...new Set(created)]) await deleteDocument({ id, branch: 'main', as: OPERATOR, reason: 'The test is over' }).catch(() => undefined);
    if (agent) await deleteDocument({ id: agent, branch: 'main', as: OPERATOR, reason: 'The test is over' });
  });

  it('lives on main (constraint 23): refused on any other branch, before anything is read', async () => {
    const elsewhere = `test-requirement-elsewhere-${stamp}`;
    await createStore({ branch: 'main' }).createBranch(elsewhere, { branch: 'main' });
    try {
      await expect(putDocuments({ branch: elsewhere, documents: [requirement()], as: OPERATOR, reason: 'x' })).rejects.toMatchObject({
        status: 400,
        code: 'requirements_live_on_main',
      });
    } finally {
      await createStore({ branch: elsewhere }).deleteBranch(elsewhere);
    }
    const written = await put([requirement()]);
    expect(written.ids[0]).toMatch(/^CheckRequirement\/[0-9a-f]{64}$/);
  });

  it('names an agent as its reporter (constraint 24): a person is refused', async () => {
    expect(await violations(put([requirement({ check: `test/person-${stamp}`, reporter: 'User/demo-designer' })]))).toEqual(['reporter_not_agent@reporter']);
    expect(await violations(put([requirement({ check: `test/agent-${stamp}` })]))).toEqual([]);
  });

  it("is reported by check when it binds a branch the store lacks, and passes once revoked", async () => {
    const gone = `test-requirement-nowhere-${stamp}`;
    const written = await put([requirement({ check: `test/nowhere-${stamp}`, branch: gone })]);
    const found = (await checkBranch(createStore({ branch: 'main' }))).violations.filter((v) => v.id === written.ids[0]);
    expect(found.map((v) => v.code)).toEqual(['requirement_without_branch']);
    await put([requirement({ check: `test/nowhere-${stamp}`, branch: gone, status: 'Revoked', rationale: 'The branch is gone' })]);
    expect((await checkBranch(createStore({ branch: 'main' }))).violations.filter((v) => v.id === written.ids[0])).toEqual([]);
  });

  it("is revoked with the branch's grants when the branch is deleted, by the route and by the operator", async () => {
    const byRoute = `test-requirement-route-${stamp}`;
    const byOperator = `test-requirement-operator-${stamp}`;
    for (const name of [byRoute, byOperator]) {
      expect((await app.request('/api/v1/branches', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ name }) })).status).toBe(201);
    }
    const [routeReq, operatorReq] = (await put([requirement({ branch: byRoute }), requirement({ branch: byOperator })])).ids;

    expect((await app.request(`/api/v1/branches/${byRoute}`, { method: 'DELETE', headers: JSON_HEADERS })).status).toBe(200);
    const deleted = await deleteScratchBranch(byOperator, AS_OPERATOR);
    expect(deleted.revoked).toContain(operatorReq);

    const main = createStore({ branch: 'main' });
    for (const id of [routeReq, operatorReq]) {
      expect((await main.getDocument(id)).document).toMatchObject({ status: 'Revoked' });
    }
    const message = (await main.log({ count: 5 })).find((c) => c.message.includes(byRoute))?.message;
    expect(message).toContain('1 grant(s) and 1 requirement(s) on it revoked');
  });
});

describe('the first person of an instance with no seed (found 2026-12-29)', () => {
  // A database with the schema and nobody registered, as a new instance is
  // without the seed. The operator tools read TERMINUS_DB at each call, so the
  // file points them at it for these tests and back afterwards.
  const db = `${process.env.TERMINUS_DB}_seedless_${stamp}`;
  const seeded = process.env.TERMINUS_DB;
  const PERSON = `first-${stamp}@example.edu`;
  const id = `User/first-${stamp}`;
  const first = [
    { '@type': 'User', '@id': id, displayName: 'The first administrator', externalId: PERSON },
    { '@type': 'Grant', user: id, role: 'Administrator', status: 'Active', rationale: 'The instance administrator' },
    { '@type': 'Grant', user: id, role: 'Maintainer', branch: 'main', status: 'Active', rationale: 'Writes main' },
  ];

  beforeAll(async () => {
    const { schema } = (await (await app.request('/api/v1/export')).json()) as { schema: Record<string, unknown>[] };
    const main = createOperatorStore({ branch: 'main' }, { ...storeConfigFromEnv(), db });
    await main.ensureDatabase();
    await main.replaceSchema(schema, { author: 'User/operator-test', message: 'The schema alone, for a seedless instance' });
    process.env.TERMINUS_DB = db;
  });

  afterAll(async () => {
    process.env.TERMINUS_DB = seeded;
    await createOperatorStore({ branch: 'main' }, { ...storeConfigFromEnv(), db }).deleteDatabase().catch(() => undefined);
  });

  it('refuses a first person the input does not register, saying what to include', async () => {
    await expect(putDocuments({ branch: 'main', documents: first.slice(1), as: PERSON, reason: 'x' })).rejects.toThrow(/include their User, with its @id/);
    await expect(putDocuments({ branch: 'main', documents: [{ ...first[0], '@id': undefined }, ...first.slice(1)], as: PERSON, reason: 'x' })).rejects.toThrow(/with its @id/);
    // Nothing was written: the registry is still empty.
    expect((await createStore({ branch: 'main' }).queryDocuments('User', {})).documents).toEqual([]);
  });

  it('writes the first person and their grants, authored by that person', async () => {
    const { commit, ids } = await putDocuments({ branch: 'main', documents: first, as: PERSON, reason: 'The first administrator' });
    expect(ids[0]).toBe(id);
    const main = createStore({ branch: 'main' });
    expect((await main.getDocument(id)).document.externalId).toBe(PERSON);
    for (const grant of ids.slice(1)) expect((await main.getDocument(grant)).document).toMatchObject({ user: id, status: 'Active' });
    const head = await main.head();
    expect(head).toMatchObject({ id: commit, author: id });
  });

  it('holds only while nobody is registered: a second stranger is refused as before', async () => {
    // The control for the case above: the same shape, once the registry holds anyone, is refused.
    const other = `second-${stamp}@example.edu`;
    const second = [{ '@type': 'User', '@id': `User/second-${stamp}`, displayName: 'Another', externalId: other }];
    await expect(putDocuments({ branch: 'main', documents: second, as: other, reason: 'x' })).rejects.toThrow(/No User with externalId/);
    // The first person, registered now, is an operator like any other.
    const { ids } = await putDocuments({ branch: 'main', documents: second, as: PERSON, reason: 'A second person' });
    expect(ids).toEqual([`User/second-${stamp}`]);
  });
});
