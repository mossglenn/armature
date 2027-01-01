/**
 * `PUT /users/:id`, an administrator's correction of a person's record on
 * `main` (GitHub issue #279; docs/browser-repair-plan.md §3.2), under the
 * `header` resolver, where the seed's designer is an Administrator and its
 * reviewer holds nothing. Each case registers people of its own and deletes
 * them through the operator afterward, so the seed's two are never edited.
 * The two refusals it shares with the operator's `put` are ../userEdits.ts's;
 * a workspace hub's `remote_only` is role.test.ts's, over the route table,
 * and the client's `users.correct` is client.test.ts's.
 */
import { afterAll, describe, expect, it } from 'vitest';
import { app } from './app';
import { createOperatorStore, createStore } from './store';
import { deleteDocument, deleteScratchBranch } from '../operator/repair';

const stamp = Date.now().toString(36);
const ADMIN = 'demo-designer@example.edu';
const NOBODY = 'demo-reviewer@example.edu';
const OPERATOR = { as: ADMIN };

const send = (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) =>
  app.request(`/api/v1${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'Armature-User': ADMIN, ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const json = async (res: Response) => ({ status: res.status, etag: res.headers.get('etag'), body: (await res.json()) as Record<string, unknown> });

const registered: string[] = [];
const branches: string[] = [];

/** A person registered on main for one case, with an issuer so that both identity fields are there to keep. */
async function person(label: string, extra: Record<string, unknown> = {}) {
  const user = { displayName: `Correct ${label}`, externalId: `correct-${label}-${stamp}`, issuer: 'https://login.example.edu', email: `${label}-${stamp}@example.edu`, institution: 'Example University', ...extra };
  const made = await json(await send('POST', '/users', { message: 'A person for the correction tests', user }));
  expect(made.status, JSON.stringify(made.body)).toBe(201);
  const id = String(made.body.id);
  registered.push(id);
  return { id, local: id.replace('User/', ''), user };
}

const stored = async (id: string) => (await createStore({ branch: 'main' }).getDocument(id)).document;
const mainHead = async () => (await createStore({ branch: 'main' }).head())!;

afterAll(async () => {
  for (const name of branches) await deleteScratchBranch(name, OPERATOR).catch(() => undefined);
  for (const id of registered) await deleteDocument({ id, branch: 'main', as: ADMIN, reason: 'The correction tests are over' }).catch(() => undefined);
}, 60_000);

describe('PUT /users/:id corrects a record on main', () => {
  it("writes the whole record as given, by the administrator with their reason, and keeps who signs in", async () => {
    const { id, local, user } = await person('whole');
    const res = await json(await send('PUT', `/users/${local}`, { message: 'Her name is spelled with a y', user: { displayName: 'Correct Whyle', email: `whyle-${stamp}@example.edu` } }));
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expect(res.body.id).toBe(id);
    expect(res.etag).toBe(`"${String(res.body.commit)}"`);
    const head = await mainHead();
    expect(head.id).toBe(res.body.commit);
    expect(head.author).toBe('User/demo-designer');
    expect(head.message).toBe('Her name is spelled with a y');
    // Left out is cleared, as any replace; externalId and issuer stay as they were.
    expect(await stored(id)).toEqual({ '@id': id, '@type': 'User', displayName: 'Correct Whyle', email: `whyle-${stamp}@example.edu`, externalId: user.externalId, issuer: user.issuer });
    // The person still resolves as themselves (ADR-0032): the identity did not move.
    const found = await json(await send('GET', '/users'));
    expect((found.body as unknown as Array<Record<string, unknown>>).filter((u) => u.externalId === user.externalId).map((u) => u['@id'])).toEqual([id]);
  });

  it('takes the path id with or without User/, and the identity fields repeated as they are', async () => {
    const { id, user } = await person('spelled');
    const res = await json(await send('PUT', `/users/${encodeURIComponent(id)}`, { message: 'Institution added', user: { '@id': id, '@type': 'User', displayName: user.displayName, externalId: user.externalId, issuer: user.issuer, institution: 'Another University' } }));
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expect((await stored(id)).institution).toBe('Another University');
  });

  it('writes nothing when nothing changes, and says so by answering without a commit', async () => {
    const { local, user } = await person('same');
    const before = await mainHead();
    const res = await json(await send('PUT', `/users/${local}`, { message: 'The same again', user: { displayName: user.displayName, email: user.email, institution: user.institution } }));
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expect(res.body.commit).toBeUndefined();
    expect(res.etag).toBe(`"${before.id}"`);
    expect((await mainHead()).id).toBe(before.id);
  });

  it("corrects an agent's record too", async () => {
    const made = await json(await send('POST', '/users', { message: 'An agent for the correction tests', user: { displayName: 'drafter', externalId: `agent:test/correct-${stamp}` } }));
    expect(made.status, JSON.stringify(made.body)).toBe(201);
    const id = String(made.body.id);
    registered.push(id);
    const res = await json(await send('PUT', `/users/${id.replace('User/', '')}`, { message: 'A readable name', user: { displayName: 'Item drafter' } }));
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expect((await stored(id)).displayName).toBe('Item drafter');
  });

  it('holds to If-Match: the head read is accepted, an older commit is 412 and writes nothing', async () => {
    const { id, local, user } = await person('ifmatch');
    const stale = (await mainHead()).id;
    await person('ifmatch-later'); // main moves on
    const refused = await json(await send('PUT', `/users/${local}`, { message: 'Too late', user: { displayName: 'Stale' } }, { 'If-Match': `"${stale}"` }));
    expect(refused.status, JSON.stringify(refused.body)).toBe(412);
    expect(refused.body.error).toBe('precondition_failed');
    expect((await stored(id)).displayName).toBe(user.displayName);
    const current = (await mainHead()).id;
    const res = await json(await send('PUT', `/users/${local}`, { message: 'In time', user: { displayName: 'Fresh' } }, { 'If-Match': `"${current}"` }));
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expect((await stored(id)).displayName).toBe('Fresh');
  });
});

describe('PUT /users/:id refuses', () => {
  it('anyone but an administrator, whether or not the id exists', async () => {
    const { id, local, user } = await person('forbidden');
    for (const path of [`/users/${local}`, `/users/no-one-${stamp}`]) {
      const res = await json(await send('PUT', path, { message: 'Not mine to do', user: { displayName: 'Changed' } }, { 'Armature-User': NOBODY }));
      expect(res.status, JSON.stringify(res.body)).toBe(403);
      expect(res.body.error).toBe('forbidden');
      expect(res.body.permission).toBe('correct_user');
    }
    expect((await stored(id)).displayName).toBe(user.displayName);
  });

  it('an id no User has, 404', async () => {
    const res = await json(await send('PUT', `/users/no-one-${stamp}`, { message: 'Nobody', user: { displayName: 'Nobody' } }));
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('not_found');
  });

  it('a change of externalId or issuer, which say who signs in as the person: 400 identity_fields', async () => {
    const { id, local, user } = await person('identity');
    for (const [field, value] of [['externalId', `someone-else-${stamp}`], ['issuer', 'https://login.example.org']] as const) {
      const res = await json(await send('PUT', `/users/${local}`, { message: 'Hand it to someone else', user: { displayName: user.displayName, [field]: value } }));
      expect(res.status, JSON.stringify(res.body)).toBe(400);
      expect(res.body.error).toBe('identity_fields');
      expect(res.body.field).toBe(field);
    }
    // An issuer on a person registered without one is a change as well.
    const bare = await person('bare', { issuer: undefined });
    const added = await json(await send('PUT', `/users/${bare.local}`, { message: 'An issuer added', user: { displayName: bare.user.displayName, issuer: 'https://login.example.edu' } }));
    expect(added.body.error).toBe('identity_fields');
    expect(await stored(id)).toMatchObject({ externalId: user.externalId, issuer: user.issuer });
  });

  it("a body that is not one User's fields, a branch or ref, and a write without a reason", async () => {
    const { local } = await person('shape');
    const cases: Array<[string, unknown, string]> = [
      [`/users/${local}`, { message: 'x', user: { displayName: 'x', role: 'Administrator' } }, 'unknown_field'],
      [`/users/${local}`, { message: 'x', user: { '@id': `User/someone-else-${stamp}`, displayName: 'x' } }, 'bad_id'],
      [`/users/${local}`, { message: 'x', user: { '@type': 'Grant', displayName: 'x' } }, 'type_mismatch'],
      [`/users/${local}`, { message: 'x', user: { email: 'x@example.edu' } }, 'bad_request'],
      [`/users/${local}`, { message: 'x', user: { displayName: '  ' } }, 'bad_request'],
      [`/users/${local}`, { message: 'x', user: { displayName: 'x' }, grants: 'remove' }, 'bad_request'],
      [`/users/${local}`, { user: { displayName: 'x' } }, 'message_required'],
      [`/users/${local}?branch=elsewhere`, { message: 'x', user: { displayName: 'x' } }, 'users_live_on_main'],
    ];
    for (const [path, body, error] of cases) {
      const res = await json(await send('PUT', path, body));
      expect(res.status, `${error}: ${JSON.stringify(res.body)}`).toBe(400);
      expect(res.body.error).toBe(error);
    }
  });

  it('a second User under one identity: correcting either of two the store holds is 409 user_exists, naming the other', async () => {
    const { id, local, user } = await person('twin');
    // Past every route, straight into the store, as the operator's test makes one for check to find.
    const twin = `User/correct-twin-${stamp}`;
    await createOperatorStore({ branch: 'main' }).insertDocuments([{ '@id': twin, '@type': 'User', displayName: 'Twin', externalId: user.externalId, issuer: user.issuer }], { author: 'User/demo-designer', message: 'A duplicate, for the correction tests' });
    try {
      const res = await json(await send('PUT', `/users/${local}`, { message: 'Corrected', user: { displayName: 'Corrected' } }));
      expect(res.status, JSON.stringify(res.body)).toBe(409);
      expect(res.body.error).toBe('user_exists');
      expect(res.body.id).toBe(twin);
      expect((await stored(id)).displayName).toBe(user.displayName);
    } finally {
      // At once, since the operator's check of main reports the pair as duplicate_user until it is gone.
      await createOperatorStore({ branch: 'main' }).deleteDocument(twin, { author: 'User/demo-designer', message: 'Test cleanup' });
    }
  });

  it('while a branch holds a copy carried there after it was cut, naming it; a branch cut after the person holds them by ancestry and does not', async () => {
    const early = `test-correct-early-${stamp}`;
    const late = `test-correct-late-${stamp}`;
    branches.push(early, late);
    expect((await send('POST', '/branches', { name: early })).status).toBe(201);
    const { id, local, user } = await person('carried');
    expect((await send('POST', '/branches', { name: late })).status).toBe(201);
    // The copy as the write pipeline carries an author into a branch that lacks them (ADR-0032 decision 4): an insert of its own.
    await createOperatorStore({ branch: early }).insertDocuments([await stored(id)], { author: 'User/demo-designer', message: 'The author carried into the branch' });

    const refused = await json(await send('PUT', `/users/${local}`, { message: 'Corrected', user: { displayName: 'Corrected' } }));
    expect(refused.status, JSON.stringify(refused.body)).toBe(409);
    expect(refused.body.error).toBe('user_carried');
    expect(refused.body.branches).toEqual([early]);
    expect(String(refused.body.message)).toContain(early);
    expect((await stored(id)).displayName).toBe(user.displayName);

    // With that branch gone, the correction goes through, and the later branch never stood in the way.
    await deleteScratchBranch(early, OPERATOR);
    const res = await json(await send('PUT', `/users/${local}`, { message: 'Corrected', user: { displayName: 'Corrected' } }));
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expect((await stored(id)).displayName).toBe('Corrected');
  }, 60_000);
});
