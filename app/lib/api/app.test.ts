/**
 * In-process tests for the Hono API.
 *
 * Integration tests: they need the TerminusDB container from
 * docker/docker-compose.yml running with the seed loaded (which includes
 * User/demo-designer, externalId demo-designer@example.edu). No HTTP server
 * is started; `app.request()` invokes the app directly.
 *
 * The version-control walkthrough is Phase 2's exit criterion (plan §4):
 * create a branch from a commit, write to it as a named author, read one
 * document at two commits, list its history with diffs, merge, and provoke
 * one conflict, all through /api/v1. It works on scratch branches it creates
 * and deletes, so the seed is untouched. The one write to `main` is the
 * users suite (architecture decision record ADR-0032): users live on main,
 * so registering one writes there; the suite deletes what it registered
 * through the adapter.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { app, MAX_BODY_BYTES } from './app';
import { createOperatorStore, createStore, isUnknownRef, StoreError, TerminusStore } from './store';

import { deleteScratchBranch } from '../operator/repair';

const AS_OPERATOR = { as: 'demo-designer@example.edu' };
/** The seed's User and the header value that resolves to it (ADR-0032 decision 1). */
const AUTHOR = 'User/demo-designer';
const AUTHOR_EXTERNAL_ID = 'demo-designer@example.edu';
const stamp = Date.now().toString(36);
const TARGET = `test-target-${stamp}`;
const SOURCE = `test-source-${stamp}`;
const DOC = `LearningNeed/vc-walkthrough-${stamp}`;

const etagOf = (res: Response): string | undefined => res.headers.get('etag')?.replace(/"/g, '');

function write(path: string, body: unknown, headers: Record<string, string> = {}) {
  return app.request(path, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Armature-User': AUTHOR_EXTERNAL_ID, ...headers },
    body: JSON.stringify(body),
  });
}

function post(path: string, body: unknown, headers: Record<string, string> = {}) {
  return app.request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Armature-User': AUTHOR_EXTERNAL_ID, ...headers },
    body: JSON.stringify(body),
  });
}

function get(path: string, headers: Record<string, string> = {}) {
  return app.request(path, { headers });
}

describe('GET /api/v1/documents/:type/:id', () => {
  it('returns a seeded module with the commit it was read at as a bare id in ETag', async () => {
    const res = await app.request('/api/v1/documents/Module/how-ai-works');
    expect(res.status).toBe(200);
    expect(res.headers.get('etag')).toMatch(/^"[a-z0-9]+"$/);
    expect(res.headers.get('terminusdb-data-version')).toBeNull();
    const body = await res.json();
    expect(body['@id']).toBe('Module/how-ai-works');
    expect(body['@type']).toBe('Module');
  });

  it('reads the same document at the commit named by ref=', async () => {
    const first = await app.request('/api/v1/documents/Module/how-ai-works');
    const commit = etagOf(first);
    const res = await app.request(`/api/v1/documents/Module/how-ai-works?ref=${commit}`);
    expect(res.status).toBe(200);
    expect(etagOf(res)).toBe(commit);
  });

  it('returns 404 for an id that does not exist', async () => {
    const res = await app.request('/api/v1/documents/Module/does-not-exist');
    expect(res.status).toBe(404);
    expect((await res.json()).error).toBe('not_found');
  });

  it('returns 404 when the id exists under another type', async () => {
    const res = await app.request('/api/v1/documents/Course/how-ai-works');
    expect(res.status).toBe(404);
  });

  it('returns 404 for a type the schema does not have', async () => {
    const res = await app.request('/api/v1/documents/Widget/x');
    expect(res.status).toBe(404);
    expect((await res.json()).error).toBe('unknown_type');
  });

  it('rejects branch= and ref= together', async () => {
    const res = await app.request('/api/v1/documents/Module/how-ai-works?branch=main&ref=abc');
    expect(res.status).toBe(400);
  });

  it('returns 404 for a commit id that does not exist', async () => {
    const res = await app.request('/api/v1/documents/Module/how-ai-works?ref=nosuchcommit000');
    expect(res.status).toBe(404);
  });
});

describe('limits on a request (the deep review\'s H7 and HTTP item 4)', () => {
  it('answers a store that missed its deadline with 504 store_timeout', async () => {
    const stalled = vi.spyOn(TerminusStore.prototype, 'getDocument').mockRejectedValue(new StoreError(504, 'timeout', null, 'timeout'));
    try {
      const res = await app.request('/api/v1/documents/Module/how-ai-works');
      expect(res.status).toBe(504);
      expect((await res.json()).error).toBe('store_timeout');
    } finally {
      stalled.mockRestore();
    }
  });

  it('refuses a body over the limit with 413 body_too_large, before reading it as JSON', async () => {
    const body = JSON.stringify({ message: 'x'.repeat(MAX_BODY_BYTES), documents: [] });
    const res = await app.request('/api/v1/documents?branch=main', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Armature-User': AUTHOR_EXTERNAL_ID },
      body,
    });
    expect(res.status).toBe(413);
    expect((await res.json()).error).toBe('body_too_large');
  });
});

describe('version-control walkthrough (Phase 2 exit criterion)', () => {
  let forkCommit: string;
  let firstWrite: string;
  let secondWrite: string;

  beforeAll(async () => {
    const res = await post('/api/v1/branches', { name: TARGET, from: { branch: 'main' } });
    expect(res.status).toBe(201);
    const body = await res.json();
    forkCommit = body.head.commit;
    expect(forkCommit).toMatch(/^[a-z0-9]+$/);
  });

  afterAll(async () => {
    for (const name of [SOURCE, TARGET]) {
      await deleteScratchBranch(name, AS_OPERATOR).catch(() => undefined);
    }
  });

  it('creates a branch from a commit and it starts at that commit', async () => {
    const res = await post('/api/v1/branches', { name: SOURCE, from: { commit: forkCommit } });
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.head.commit).toBe(forkCommit);
    expect(etagOf(res)).toBe(forkCommit);
  });

  it('refuses to create a branch that already exists', async () => {
    const res = await post('/api/v1/branches', { name: SOURCE, from: { commit: forkCommit } });
    expect(res.status).toBe(409);
    expect((await res.json()).error).toBe('branch_exists');
  });

  it('answers a branch from a branch that does not exist as an unknown ref, not as one that exists', async () => {
    const res = await post('/api/v1/branches', { name: `${SOURCE}-orphan`, from: { branch: `no-such-branch-${stamp}` } });
    expect(res.status).toBe(404);
    expect((await res.json()).error).toBe('unknown_ref');
  });

  it('lists branches with their heads', async () => {
    const res = await app.request('/api/v1/branches');
    expect(res.status).toBe(200);
    const names = (await res.json()).map((b: { name: string }) => b.name);
    expect(names).toContain('main');
    expect(names).toContain(SOURCE);
  });

  it('rejects a write without an identity', async () => {
    const res = await app.request(`/api/v1/documents/${DOC}?branch=${SOURCE}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'no author', document: { label: 'x', rationale: 'y' } }),
    });
    expect(res.status).toBe(401);
    expect((await res.json()).error).toBe('identity_required');
  });

  it('rejects a write whose identity is not a registered User', async () => {
    const res = await write(
      `/api/v1/documents/${DOC}?branch=${SOURCE}`,
      { message: 'bad author', document: { label: 'x', rationale: 'y' } },
      { 'Armature-User': `nobody-${stamp}@example.edu` }
    );
    expect(res.status).toBe(401);
    expect((await res.json()).error).toBe('unknown_user');
  });

  it('rejects a write without a message', async () => {
    const res = await write(`/api/v1/documents/${DOC}?branch=${SOURCE}`, {
      document: { label: 'x', rationale: 'y' },
    });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('message_required');
  });

  it('rejects a write at a commit', async () => {
    const res = await write(`/api/v1/documents/${DOC}?ref=${forkCommit}`, {
      message: 'nope',
      document: { label: 'x', rationale: 'y' },
    });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('write_at_commit');
  });

  it('writes to the branch as the resolved author and returns the commit', async () => {
    const res = await write(`/api/v1/documents/${DOC}?branch=${SOURCE}`, {
      message: 'Capture the walkthrough need',
      document: { label: 'Walkthrough need', rationale: 'Phase 2 exit criterion', createdBy: 'User/ignored' },
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    firstWrite = body.commit;
    expect(etagOf(res)).toBe(firstWrite);
    expect(firstWrite).not.toBe(forkCommit);

    const head = await app.request(`/api/v1/branches/${SOURCE}`);
    const headBody = await head.json();
    expect(headBody.head.commit).toBe(firstWrite);
    expect(headBody.head.author).toBe(AUTHOR);
    expect(headBody.head.message).toBe('Capture the walkthrough need');

    // createdBy is the resolved User, not the body's value (ADR-0032 decision 4)
    const written = await (await get(`/api/v1/documents/${DOC}?branch=${SOURCE}`)).json();
    expect(written.createdBy).toBe(AUTHOR);
  });

  it('honours If-Match and rejects a stale one with 412', async () => {
    const ok = await write(
      `/api/v1/documents/${DOC}?branch=${SOURCE}`,
      { message: 'Refine the rationale', document: { label: 'Walkthrough need', rationale: 'Refined', createdBy: 'User/other' } },
      { 'If-Match': `"${firstWrite}"` }
    );
    expect(ok.status).toBe(200);
    secondWrite = (await ok.json()).commit;

    // a replace keeps the stored createdBy (ADR-0032 decision 4)
    const replaced = await (await get(`/api/v1/documents/${DOC}?branch=${SOURCE}`)).json();
    expect(replaced.createdBy).toBe(AUTHOR);

    const stale = await write(
      `/api/v1/documents/${DOC}?branch=${SOURCE}`,
      { message: 'Stale write', document: { label: 'Walkthrough need', rationale: 'Stale' } },
      { 'If-Match': `"${firstWrite}"` }
    );
    expect(stale.status).toBe(412);
    const body = await stale.json();
    expect(body.error).toBe('precondition_failed');
    expect(body.current).toBe(secondWrite);
  });

  it('reads the same document at two commits', async () => {
    const atFirst = await app.request(`/api/v1/documents/${DOC}?ref=${firstWrite}`);
    expect(atFirst.status).toBe(200);
    expect((await atFirst.json()).rationale).toBe('Phase 2 exit criterion');
    expect(etagOf(atFirst)).toBe(firstWrite);

    const atSecond = await app.request(`/api/v1/documents/${DOC}?ref=${secondWrite}`);
    expect((await atSecond.json()).rationale).toBe('Refined');

    const onMain = await app.request(`/api/v1/documents/${DOC}`);
    expect(onMain.status).toBe(404);
  });

  it('lists the history with diffs, newest first', async () => {
    const res = await app.request(`/api/v1/documents/${DOC}/history?branch=${SOURCE}`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.entries.map((e: { commit: string }) => e.commit)).toEqual([secondWrite, firstWrite]);
    expect(body.entries[0].author).toBe(AUTHOR);
    expect(body.entries[0].diff.rationale['@op']).toBe('SwapValue');
    expect(body.entries[0].diff.rationale['@after']).toBe('Refined');
    expect(body.entries[1].diff['@op']).toBe('Insert');
  });

  it('diffs the document between two commits', async () => {
    const res = await app.request(`/api/v1/documents/${DOC}/diff?from=${firstWrite}&to=${secondWrite}`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.diff.rationale['@before']).toBe('Phase 2 exit criterion');
    expect(body.diff.rationale['@after']).toBe('Refined');
  });

  it('merges the branch cleanly and records author and reason on the merge commit', async () => {
    const res = await post(`/api/v1/branches/${TARGET}/merge`, { message: 'Merge the walkthrough', from: SOURCE });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.base).toBe(forkCommit);
    expect(body.source).toBe(secondWrite);
    expect(body.upToDate).toBe(false);
    expect(etagOf(res)).toBe(body.commit);

    const head = await (await app.request(`/api/v1/branches/${TARGET}`)).json();
    expect(head.head.commit).toBe(body.commit);
    expect(head.head.author).toBe(AUTHOR);
    expect(head.head.message).toBe('Merge the walkthrough');
    expect(head.head.metadata).toEqual({ armature: { mergeSource: secondWrite } });

    const merged = await app.request(`/api/v1/documents/${DOC}?branch=${TARGET}`);
    expect(merged.status).toBe(200);
    expect((await merged.json()).rationale).toBe('Refined');
  });

  it('reports a merge with nothing new as up to date', async () => {
    const res = await post(`/api/v1/branches/${TARGET}/merge`, { message: 'Again', from: SOURCE });
    expect(res.status).toBe(200);
    expect((await res.json()).upToDate).toBe(true);
  });

  it('lists the changes on a branch since a commit', async () => {
    const res = await app.request(`/api/v1/branches/${TARGET}/changes?since=${forkCommit}`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.from).toBe(forkCommit);
    expect(body.changes).toEqual([{ id: DOC, op: 'insert' }]);
  });

  it('lists the branch log newest first, read at the head it names, with the merge metadata', async () => {
    const res = await app.request(`/api/v1/branches/${TARGET}/log?count=1`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(etagOf(res)).toBe(body.head);
    expect(body).toMatchObject({ branch: TARGET, start: 0, count: 1 });
    expect(body.commits).toHaveLength(1);
    expect(body.commits[0]).toMatchObject({ commit: body.head, author: AUTHOR, message: 'Merge the walkthrough', metadata: { armature: { mergeSource: secondWrite } } });
    expect(typeof body.commits[0].timestamp).toBe('number');
    // The next page continues from the same head: the fork commit, then main's history, never the head again.
    const next = await (await app.request(`/api/v1/branches/${TARGET}/log?start=1&count=100`)).json();
    const ids = next.commits.map((commit: { commit: string }) => commit.commit);
    expect(ids[0]).toBe(forkCommit);
    expect(ids).not.toContain(body.head);
  });

  it('refuses a log page larger than the hub walks at once, and an unknown branch', async () => {
    const big = await app.request(`/api/v1/branches/${TARGET}/log?count=101`);
    expect(big.status).toBe(400);
    expect((await big.json()).error).toBe('bad_query');
    const unknown = await app.request(`/api/v1/branches/no-such-${stamp}/log`);
    expect(unknown.status).toBe(404);
  });

  it('counts a commit the branch received by a merge as part of its history', async () => {
    // firstWrite is on SOURCE's log only; TARGET holds it through the merge of secondWrite.
    const res = await app.request(`/api/v1/branches/${TARGET}/changes?since=${firstWrite}`);
    expect(res.status).toBe(200);
  });

  it('refuses changes since a commit the branch never held', async () => {
    const other = `${SOURCE}-unrelated`;
    expect((await post('/api/v1/branches', { name: other, from: { branch: 'main' } })).status).toBe(201);
    try {
      const { commit } = await (
        await write(`/api/v1/documents/LearningNeed/unrelated-${stamp}?branch=${other}`, { message: 'Elsewhere', document: { label: 'Elsewhere', rationale: 'r' } })
      ).json();
      const res = await app.request(`/api/v1/branches/${TARGET}/changes?since=${commit}`);
      expect(res.status).toBe(400);
      expect((await res.json()).error).toBe('not_an_ancestor');
    } finally {
      await deleteScratchBranch(other, AS_OPERATOR).catch(() => undefined);
    }
  });

  it('refuses a history longer than the hub walks rather than reading it as a shorter one', async () => {
    const page = Array.from({ length: 100 }, (_, i) => ({ id: `fake${i}`, author: AUTHOR, message: 'm', timestamp: 0 }));
    const log = vi.spyOn(TerminusStore.prototype, 'log').mockResolvedValue(page);
    try {
      const res = await app.request(`/api/v1/branches/${TARGET}/changes?since=${forkCommit}`);
      expect(res.status).toBe(500);
      expect((await res.json()).error).toBe('history_too_long');
    } finally {
      log.mockRestore();
    }
  });

  it('refuses If-Match: *, which a branch head cannot express', async () => {
    const res = await write(
      `/api/v1/documents/${DOC}?branch=${SOURCE}`,
      { message: 'Any state', document: { label: 'Walkthrough need', rationale: 'Any' } },
      { 'If-Match': '*' }
    );
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('bad_if_match');
  });

  it('provokes a conflict and reports base, target and source values', async () => {
    const onTarget = await write(`/api/v1/documents/${DOC}?branch=${TARGET}`, {
      message: 'Target edits the rationale',
      document: { label: 'Walkthrough need', rationale: 'Target version' },
    });
    expect(onTarget.status).toBe(200);
    const onSource = await write(`/api/v1/documents/${DOC}?branch=${SOURCE}`, {
      message: 'Source edits the rationale',
      document: { label: 'Walkthrough need', rationale: 'Source version' },
    });
    expect(onSource.status).toBe(200);

    const res = await post(`/api/v1/branches/${TARGET}/merge`, { message: 'Merge again', from: SOURCE });
    expect(res.status).toBe(409);
    const body = await res.json();
    expect(body.error).toBe('merge_conflict');
    expect(body.conflicts).toEqual([
      { id: DOC, field: 'rationale', base: 'Refined', target: 'Target version', source: 'Source version' },
    ]);

    const head = await (await app.request(`/api/v1/branches/${TARGET}`)).json();
    expect(head.head.message).toBe('Target edits the rationale');
  });

  it('never deletes main, and 404s an unknown branch', async () => {
    const main = await app.request('/api/v1/branches/main', { method: 'DELETE', headers: { 'Armature-User': AUTHOR_EXTERNAL_ID } });
    expect(main.status).toBe(400);
    expect((await main.json()).error).toBe('protected_branch');

    const missing = await app.request(`/api/v1/branches/no-such-${stamp}`, {
      method: 'DELETE',
      headers: { 'Armature-User': AUTHOR_EXTERNAL_ID },
    });
    expect(missing.status).toBe(404);
  });

  it('refuses to delete a branch whose head no other branch holds', async () => {
    // SOURCE's last commit ("Source version") was never merged.
    const res = await app.request(`/api/v1/branches/${SOURCE}`, { method: 'DELETE', headers: { 'Armature-User': AUTHOR_EXTERNAL_ID } });
    expect(res.status).toBe(409);
    const body = await res.json();
    expect(body.error).toBe('unmerged_branch');
    const head = await (await app.request(`/api/v1/branches/${SOURCE}`)).json();
    expect(body.head).toBe(head.head.commit);
    expect((await app.request('/api/v1/branches')).status).toBe(200);
  });

  it('deletes a merged branch and keeps its commits readable by id', async () => {
    const MERGED = `test-merged-${stamp}`;
    const doc = `LearningNeed/merged-${stamp}`;
    expect((await post('/api/v1/branches', { name: MERGED, from: { branch: TARGET } })).status).toBe(201);
    const written = await write(`/api/v1/documents/${doc}?branch=${MERGED}`, {
      message: 'Work to merge',
      document: { label: 'Merged need', rationale: 'Deleted branch, kept history' },
    });
    expect(written.status).toBe(200);
    const { commit } = await written.json();
    expect((await post(`/api/v1/branches/${TARGET}/merge`, { message: 'Take the work', from: MERGED })).status).toBe(200);

    const stale = await app.request(`/api/v1/branches/${MERGED}`, {
      method: 'DELETE',
      headers: { 'Armature-User': AUTHOR_EXTERNAL_ID, 'If-Match': `"${forkCommit}"` },
    });
    expect(stale.status).toBe(412);
    expect((await stale.json()).current).toBe(commit);

    const res = await app.request(`/api/v1/branches/${MERGED}`, {
      method: 'DELETE',
      headers: { 'Armature-User': AUTHOR_EXTERNAL_ID, 'If-Match': `"${commit}"` },
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ deleted: MERGED, head: commit, heldBy: TARGET });

    const names = (await (await app.request('/api/v1/branches')).json()).map((b: { name: string }) => b.name);
    expect(names).not.toContain(MERGED);
    const atCommit = await app.request(`/api/v1/documents/${doc}?ref=${commit}`);
    expect(atCommit.status).toBe(200);
    expect((await atCommit.json()).label).toBe('Merged need');
  });

  describe('a branch deleted between the list read and the head reads', () => {
    // The race itself cannot be timed in a test; the state it leaves can. The
    // list names a branch whose log the store no longer has, exactly as when
    // another request deletes it between the two calls.
    const GHOST = `test-ghost-${stamp}`;
    const listWithGhost = () => {
      const real = TerminusStore.prototype.listBranches;
      return vi.spyOn(TerminusStore.prototype, 'listBranches').mockImplementation(async function (this: TerminusStore) {
        return [GHOST, ...(await real.call(this))];
      });
    };

    it('lists the branches that remain', async () => {
      const spy = listWithGhost();
      try {
        const res = await app.request('/api/v1/branches');
        expect(res.status).toBe(200);
        const names = (await res.json()).map((b: { name: string }) => b.name);
        expect(names).toContain('main');
        expect(names).not.toContain(GHOST);
      } finally {
        spy.mockRestore();
      }
    });

    it('finds the holder past a candidate that vanished', async () => {
      // FORK's head is a commit only HOLDER also has, so main does not hold
      // it and the search reaches the ghost, listed first, before HOLDER.
      const HOLDER = `test-holder-${stamp}`;
      const FORK = `test-fork-${stamp}`;
      expect((await post('/api/v1/branches', { name: HOLDER, from: { branch: 'main' } })).status).toBe(201);
      const written = await write(`/api/v1/documents/LearningNeed/held-${stamp}?branch=${HOLDER}`, {
        message: 'A commit main does not have',
        document: { label: 'Held need', rationale: 'Only on the holder' },
      });
      expect(written.status).toBe(200);
      expect((await post('/api/v1/branches', { name: FORK, from: { branch: HOLDER } })).status).toBe(201);
      const spy = listWithGhost();
      try {
        const res = await app.request(`/api/v1/branches/${FORK}`, { method: 'DELETE', headers: { 'Armature-User': AUTHOR_EXTERNAL_ID } });
        expect(res.status).toBe(200);
        expect((await res.json()).heldBy).toBe(HOLDER);
      } finally {
        spy.mockRestore();
        for (const name of [FORK, HOLDER]) await deleteScratchBranch(name, AS_OPERATOR).catch(() => undefined);
      }
    });

    it('answers a delete of a branch already deleted with 404, not 500', async () => {
      const spy = listWithGhost();
      try {
        const res = await app.request(`/api/v1/branches/${GHOST}`, { method: 'DELETE', headers: { 'Armature-User': AUTHOR_EXTERNAL_ID } });
        expect(res.status).toBe(404);
        expect((await res.json()).error).toBe('unknown_ref');
      } finally {
        spy.mockRestore();
      }
      await expect(createStore({ branch: 'main' }).deleteBranch(GHOST)).rejects.toSatisfy(isUnknownRef);
    });
  });

  it('refuses to write User documents through the provisional route', async () => {
    const res = await write(`/api/v1/documents/User/minted-${stamp}?branch=${TARGET}`, {
      message: 'Mint an author',
      document: { displayName: 'Minted', externalId: 'minted' },
    });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('invalid_type');
  });

  it('rejects a write whose body names another type', async () => {
    const res = await write(`/api/v1/documents/${DOC}?branch=${TARGET}`, {
      message: 'Clobber',
      document: { '@type': 'Course', label: 'x' },
    });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('type_mismatch');
  });
});

describe('a merge checked before it commits (ADR-0025 decision 5, note of 2026-10-30; built 2026-11-01)', () => {
  const A = `test-merge-a-${stamp}`;
  const B = `test-merge-b-${stamp}`;
  const MODULE = 'Module/how-ai-works';
  const OBJECTIVE = 'LearningObjective/identify-ai-limitations';
  const NEED = `LearningNeed/merge-check-${stamp}`;
  const headOf = async (name: string) => (await (await app.request(`/api/v1/branches/${name}`)).json()).head.commit as string;

  beforeAll(async () => {
    expect((await post('/api/v1/branches', { name: A, from: { branch: 'main' } })).status).toBe(201);
    // A need on A, so that B can edit the same document the other way for a conflict.
    expect((await write(`/api/v1/documents/${NEED}?branch=${A}`, { message: 'A need', document: { label: 'Need', rationale: 'first' } })).status).toBe(200);
    expect((await post('/api/v1/branches', { name: B, from: { branch: A } })).status).toBe(201);
    // Each side places its own activity at sequence 21: clean on each, a duplicate_sequence together.
    for (const [branch, side] of [[A, 'a'], [B, 'b']]) {
      const res = await post(`/api/v1/documents?branch=${branch}`, {
        message: `Place activity ${side}`,
        documents: [
          { '@type': 'LearningActivity', '@id': `LearningActivity/merge-${side}-${stamp}`, label: `Merge ${side}`, targets: [OBJECTIVE] },
          { '@type': 'ModuleActivityLink', module: MODULE, activity: `LearningActivity/merge-${side}-${stamp}`, sequence: 21 },
        ],
      });
      expect(res.status).toBe(200);
    }
  });

  afterAll(async () => {
    for (const name of [B, A]) await deleteScratchBranch(name, AS_OPERATOR).catch(() => undefined);
  });

  it('refuses a merge whose result breaks a rule with 422, the target unchanged and no transient branch left', async () => {
    const before = await headOf(A);
    const res = await post(`/api/v1/branches/${A}/merge`, { message: 'Bring in B', from: B });
    expect(res.status).toBe(422);
    const body = await res.json();
    expect(body.error).toBe('invariant_violation');
    expect(body.violations.map((v: { code: string }) => v.code)).toContain('duplicate_sequence');
    expect(body.target).toBe(before);
    expect(await headOf(A)).toBe(before);
    const names = (await (await app.request('/api/v1/branches')).json()).map((b: { name: string }) => b.name);
    expect(names.filter((n: string) => n.startsWith('operator-merge-'))).toEqual([]);
  });

  it('a dry run reports the violations, or the conflicts, and commits nothing', async () => {
    const before = await headOf(A);
    const dry = await post(`/api/v1/branches/${A}/merge`, { message: 'Would it merge?', from: B, dryRun: true });
    expect(dry.status).toBe(200);
    const body = await dry.json();
    expect(body).toMatchObject({ dryRun: true, upToDate: false, target: before, conflicts: [] });
    expect(body.commit).toBeUndefined();
    expect(body.violations.map((v: { code: string }) => v.code)).toContain('duplicate_sequence');
    expect(await headOf(A)).toBe(before);

    // The same document edited both ways: the dry run reports the conflict, the real merge is 409.
    expect((await write(`/api/v1/documents/${NEED}?branch=${A}`, { message: 'A edits', document: { label: 'Need', rationale: 'A' } })).status).toBe(200);
    expect((await write(`/api/v1/documents/${NEED}?branch=${B}`, { message: 'B edits', document: { label: 'Need', rationale: 'B' } })).status).toBe(200);
    const conflicted = await (await post(`/api/v1/branches/${A}/merge`, { message: 'Would it merge?', from: B, dryRun: true })).json();
    expect(conflicted.conflicts).toEqual([{ id: NEED, field: 'rationale', base: 'first', target: 'A', source: 'B' }]);
    expect(conflicted.violations).toEqual([]);
    const real = await post(`/api/v1/branches/${A}/merge`, { message: 'Bring in B', from: B });
    expect(real.status).toBe(409);
    expect((await real.json()).error).toBe('merge_conflict');
  });

  it('pins the target head with If-Match (the review\'s H3) and refuses a bad dryRun', async () => {
    const stale = await post(`/api/v1/branches/${A}/merge`, { message: 'x', from: B }, { 'If-Match': '"notthehead"' });
    expect(stale.status).toBe(412);
    expect((await stale.json()).error).toBe('precondition_failed');
    const bad = await post(`/api/v1/branches/${A}/merge`, { message: 'x', from: B, dryRun: 'yes' });
    expect(bad.status).toBe(400);
  });
});

describe('users and identity resolution (ADR-0032)', () => {
  const REVIEWER_ID = `User/test-reviewer-${stamp}`;
  const REVIEWER_EXTERNAL_ID = `reviewer-${stamp}@example.edu`;
  const AGENT_EXTERNAL_ID = `agent:test/drafter-${stamp}`;
  const EARLY = `test-early-${stamp}`; // forked before the reviewer exists
  const LATE = `test-late-${stamp}`; // forked after
  const NEED = `LearningNeed/carried-${stamp}`;
  const asReviewer = { 'Armature-User': REVIEWER_EXTERNAL_ID };
  let agentId: string;

  beforeAll(async () => {
    const res = await post('/api/v1/branches', { name: EARLY, from: { branch: 'main' } });
    expect(res.status).toBe(201);
  });

  afterAll(async () => {
    const main = createOperatorStore({ branch: 'main' });
    for (const name of [EARLY, LATE]) await deleteScratchBranch(name, AS_OPERATOR).catch(() => undefined);
    // A User holding grants cannot be deleted (the store keeps references whole), so the test's
    // grants go first; the API never deletes a grant, the operator's cleanup of a fixture does.
    const { documents: grants } = await main.queryDocuments('Grant', { user: REVIEWER_ID });
    for (const grant of grants) await main.deleteDocument(grant['@id'], { author: AUTHOR, message: `Test cleanup: remove ${grant['@id']}` }).catch(() => undefined);
    for (const id of [REVIEWER_ID, agentId]) {
      if (id) await main.deleteDocument(id, { author: AUTHOR, message: `Test cleanup: remove ${id}` }).catch(() => undefined);
    }
  });

  it('lists the seeded users at main with an ETag', async () => {
    const res = await get('/api/v1/users');
    expect(res.status).toBe(200);
    expect(res.headers.get('etag')).toMatch(/^"[a-z0-9]+"$/);
    const ids = (await res.json()).map((u: { '@id': string }) => u['@id']);
    expect(ids).toContain(AUTHOR);
  });

  it('answers /users/me with the resolved User, or 401', async () => {
    const me = await get('/api/v1/users/me', { 'Armature-User': AUTHOR_EXTERNAL_ID });
    expect(me.status).toBe(200);
    expect((await me.json())['@id']).toBe(AUTHOR);

    const anonymous = await get('/api/v1/users/me');
    expect(anonymous.status).toBe(401);
    expect((await anonymous.json()).error).toBe('identity_required');

    const unknown = await get('/api/v1/users/me', asReviewer);
    expect(unknown.status).toBe(401);
    expect((await unknown.json()).error).toBe('unknown_user');
  });

  it('refuses to register a User anywhere but main', async () => {
    const res = await post(`/api/v1/users?branch=${EARLY}`, {
      message: 'Register on a branch',
      user: { displayName: 'Nope', externalId: REVIEWER_EXTERNAL_ID },
    });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('users_live_on_main');
  });

  it('validates the user envelope', async () => {
    const missing = await post('/api/v1/users', { message: 'No externalId', user: { displayName: 'Nope' } });
    expect(missing.status).toBe(400);
    const extra = await post('/api/v1/users', {
      message: 'Unknown field',
      user: { displayName: 'Nope', externalId: 'x', role: 'reviewer' },
    });
    expect(extra.status).toBe(400);
    expect((await extra.json()).error).toBe('unknown_field');
    const badId = await post('/api/v1/users', {
      message: 'Bad id',
      user: { '@id': 'Reviewer/x', displayName: 'Nope', externalId: 'x' },
    });
    expect(badId.status).toBe(400);
    expect((await badId.json()).error).toBe('bad_id');
  });

  it('registers a User on main under a client-supplied id, authored by the caller', async () => {
    const res = await post('/api/v1/users', {
      message: 'Register the test reviewer',
      user: { '@id': REVIEWER_ID, displayName: 'Test Reviewer', externalId: REVIEWER_EXTERNAL_ID, institution: 'Test U' },
    });
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.id).toBe(REVIEWER_ID);
    expect(etagOf(res)).toBe(body.commit);

    const head = await (await get('/api/v1/branches/main')).json();
    expect(head.head.commit).toBe(body.commit);
    expect(head.head.author).toBe(AUTHOR);

    const me = await get('/api/v1/users/me', asReviewer);
    expect(me.status).toBe(200);
    expect((await me.json()).displayName).toBe('Test Reviewer');
  });

  it('refuses a second User for the same externalId', async () => {
    const res = await post('/api/v1/users', {
      message: 'Register again',
      user: { displayName: 'Duplicate', externalId: REVIEWER_EXTERNAL_ID },
    });
    expect(res.status).toBe(409);
    const body = await res.json();
    expect(body.error).toBe('user_exists');
    expect(body.id).toBe(REVIEWER_ID);
  });

  it('registers an agent as an ordinary User with a hub-minted id', async () => {
    const res = await post('/api/v1/users', {
      message: 'Register the drafting agent',
      user: { displayName: 'Test Drafter', externalId: AGENT_EXTERNAL_ID },
    });
    expect(res.status).toBe(201);
    agentId = (await res.json()).id;
    expect(agentId).toMatch(/^User\/[0-9a-f-]{36}$/);

    const listed = (await (await get('/api/v1/users')).json()).map((u: { '@id': string }) => u['@id']);
    expect(listed).toContain(agentId);
    expect(listed).toContain(REVIEWER_ID);
  });

  it("refuses the reviewer's write to the designer's branch until its owner grants Maintainer on it (ADR-0068 decision 4)", async () => {
    const refused = await write(
      `/api/v1/documents/${NEED}?branch=${EARLY}`,
      { message: 'Too soon', document: { label: 'Carried need', rationale: 'ADR-0032 decision 5' } },
      asReviewer
    );
    expect(refused.status).toBe(403);
    expect(await refused.json()).toMatchObject({ error: 'forbidden', permission: 'write', branch: EARLY });
    const granted = await post('/api/v1/documents', {
      message: 'The reviewer may write the early branch',
      documents: [{ '@type': 'Grant', user: REVIEWER_ID, role: 'Maintainer', branch: EARLY, status: 'Active' }],
    });
    expect(granted.status).toBe(200);
  });

  it('carries the User onto a branch forked before it existed, in the same commit as the write', async () => {
    const before = await get(`/api/v1/documents/User/test-reviewer-${stamp}?branch=${EARLY}`);
    expect(before.status).toBe(404);

    const res = await write(
      `/api/v1/documents/${NEED}?branch=${EARLY}`,
      { message: 'First write by the reviewer', document: { label: 'Carried need', rationale: 'ADR-0032 decision 5' } },
      asReviewer
    );
    expect(res.status).toBe(200);
    const { commit } = await res.json();

    const need = await (await get(`/api/v1/documents/${NEED}?branch=${EARLY}`)).json();
    expect(need.createdBy).toBe(REVIEWER_ID);
    const carried = await get(`/api/v1/documents/User/test-reviewer-${stamp}?branch=${EARLY}`);
    expect(carried.status).toBe(200);
    expect(etagOf(carried)).toBe(commit);

    const head = await (await get(`/api/v1/branches/${EARLY}`)).json();
    expect(head.head.commit).toBe(commit);
    expect(head.head.author).toBe(REVIEWER_ID);
  });

  it('merges the carried copy into a branch that already holds the User without conflict', async () => {
    const created = await post('/api/v1/branches', { name: LATE, from: { branch: 'main' } });
    expect(created.status).toBe(201);

    const refused = await post(`/api/v1/branches/${LATE}/merge`, { message: 'Merge the carried write', from: EARLY }, asReviewer);
    expect(refused.status).toBe(403);
    expect(await refused.json()).toMatchObject({ error: 'forbidden', permission: 'merge', branch: LATE });
    const granted = await post('/api/v1/documents', {
      message: 'The reviewer may merge into the late branch',
      documents: [{ '@type': 'Grant', user: REVIEWER_ID, role: 'Maintainer', branch: LATE, status: 'Active' }],
    });
    expect(granted.status).toBe(200);

    const res = await post(`/api/v1/branches/${LATE}/merge`, { message: 'Merge the carried write', from: EARLY }, asReviewer);
    expect(res.status).toBe(200);
    expect((await res.json()).upToDate).toBe(false);

    const need = await (await get(`/api/v1/documents/${NEED}?branch=${LATE}`)).json();
    expect(need.createdBy).toBe(REVIEWER_ID);
    const user = await (await get(`/api/v1/documents/User/test-reviewer-${stamp}?branch=${LATE}`)).json();
    expect(user.displayName).toBe('Test Reviewer');
  });

  it('reports a same-id, different-content insert on both sides as an InsertConflict', async () => {
    const doc = `LearningNeed/twice-${stamp}`;
    const onLate = await write(`/api/v1/documents/${doc}?branch=${LATE}`, {
      message: 'Insert on late',
      document: { label: 'Late version', rationale: 'x' },
    });
    expect(onLate.status).toBe(200);
    const onEarly = await write(`/api/v1/documents/${doc}?branch=${EARLY}`, {
      message: 'Insert on early',
      document: { label: 'Early version', rationale: 'x' },
    });
    expect(onEarly.status).toBe(200);

    const res = await post(`/api/v1/branches/${LATE}/merge`, { message: 'Merge twice-inserted', from: EARLY });
    expect(res.status).toBe(409);
    const body = await res.json();
    expect(body.error).toBe('merge_conflict');
    expect(body.conflicts).toEqual([
      {
        id: doc,
        op: 'InsertConflict',
        target: expect.objectContaining({ '@id': doc, label: 'Late version' }),
        source: expect.objectContaining({ '@id': doc, label: 'Early version' }),
        fields: ['label'],
        sameContent: false,
      },
    ]);
  });
});

describe('a record both sides made (ADR-0025 decision 5, note of 2026-12-01; Quiver asks.md §3)', () => {
  // Two people: the designer's branch is the target, the reviewer's own branch (the seed's reviewer holds
  // no grant, and owns what they create) the source, so every copy the two make differs in createdBy.
  const MINE = `test-alike-mine-${stamp}`;
  const THEIRS = `test-alike-theirs-${stamp}`;
  const asReviewer = { 'Armature-User': 'demo-reviewer@example.edu' };
  const need = (name: string) => `LearningNeed/${name}-${stamp}`;
  const put = (branch: string, id: string, document: Record<string, unknown>, headers: Record<string, string> = {}) =>
    write(`/api/v1/documents/${id}?branch=${branch}`, { message: `Write ${id}`, document }, headers);
  const merge = (dryRun = false) => post(`/api/v1/branches/${MINE}/merge`, { message: 'Merge the reviewer’s work', from: THEIRS, ...(dryRun ? { dryRun: true } : {}) });
  const transients = async () => (await createOperatorStore({ branch: 'main' }).listBranches()).filter((b) => b.startsWith('operator-merge-'));

  beforeAll(async () => {
    expect((await post('/api/v1/branches', { name: MINE, from: { branch: 'main' } })).status).toBe(201);
    expect((await post('/api/v1/branches', { name: THEIRS, from: { branch: 'main' } }, asReviewer)).status).toBe(201);
  });

  afterAll(async () => {
    for (const name of [MINE, THEIRS]) await deleteScratchBranch(name, AS_OPERATOR).catch(() => undefined);
  });

  it('names both copies and what differs, an alike one beside a real conflict, and stops on both', async () => {
    expect((await put(MINE, need('alike'), { label: 'Alike', rationale: 'the same need' })).status).toBe(200);
    expect((await put(THEIRS, need('alike'), { label: 'Alike', rationale: 'the same need' }, asReviewer)).status).toBe(200);
    expect((await put(MINE, need('differs'), { label: 'Mine', rationale: 'r' })).status).toBe(200);
    expect((await put(THEIRS, need('differs'), { label: 'Theirs', rationale: 'r' }, asReviewer)).status).toBe(200);

    const res = await merge();
    expect(res.status).toBe(409);
    const conflicts = (await res.json()).conflicts as Array<Record<string, unknown>>;
    const byId = Object.fromEntries(conflicts.map((c) => [c.id, c]));
    expect(Object.keys(byId).sort()).toEqual([need('alike'), need('differs')].sort());
    expect(byId[need('alike')]).toMatchObject({ op: 'InsertConflict', fields: ['createdBy'], sameContent: true });
    expect(byId[need('differs')]).toMatchObject({
      fields: ['createdBy', 'label'],
      sameContent: false,
      target: { label: 'Mine', createdBy: AUTHOR },
      source: { label: 'Theirs', createdBy: 'User/demo-reviewer' },
    });
  });

  it('merges once only what the hub filled differs, keeping the target’s copy and carrying the rest of the source', async () => {
    // The reviewer matches the designer's record; their createdBy stays theirs, which no write can change.
    expect((await put(THEIRS, need('differs'), { label: 'Mine', rationale: 'r' }, asReviewer)).status).toBe(200);
    expect((await put(THEIRS, need('only-theirs'), { label: 'Only theirs', rationale: 'r' }, asReviewer)).status).toBe(200);
    const before = await transients();

    const dry = await merge(true);
    expect(dry.status).toBe(200);
    expect(await dry.json()).toMatchObject({ dryRun: true, conflicts: [], violations: [] });

    const res = await merge();
    expect(res.status, JSON.stringify(await res.clone().json())).toBe(200);
    for (const name of ['alike', 'differs']) {
      expect((await (await get(`/api/v1/documents/${need(name)}?branch=${MINE}`)).json()).createdBy).toBe(AUTHOR);
    }
    expect((await (await get(`/api/v1/documents/${need('only-theirs')}?branch=${MINE}`)).json()).createdBy).toBe('User/demo-reviewer');
    // One commit on the target, read by the next merge as the source's (mergeSource), and no transient branch left.
    expect((await merge()).status).toBe(200);
    expect(await (await merge(true)).json()).toMatchObject({ upToDate: true });
    expect(await transients()).toEqual(before);
  });

  it('still stops on a record with parts made alike, named as the same record, since its nested ids are the store’s', async () => {
    const document = { label: 'With a part', rationale: 'r', externalRefs: [{ '@type': 'ExternalRef', system: 'Other', identifier: `part-${stamp}` }] };
    expect((await put(MINE, need('parts'), document)).status).toBe(200);
    expect((await put(THEIRS, need('parts'), document, asReviewer)).status).toBe(200);
    const res = await merge();
    expect(res.status).toBe(409);
    expect((await res.json()).conflicts).toEqual([expect.objectContaining({ id: need('parts'), op: 'InsertConflict', fields: ['createdBy'], sameContent: true })]);
  });
});
