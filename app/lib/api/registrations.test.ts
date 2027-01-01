/**
 * Ending a registration (architecture decision record ADR-0092), by its
 * Verification list: under `oidc`, where every request says who it is, with
 * tokens this suite signs, over a scratch database of its own, since an end is
 * a record on `main` and the seed is a fixture the other suites read. A second
 * hub over the same database runs under `header`, as the operator's desk.
 * What a workspace hub makes of an ended owner is cycle.test.ts's.
 */
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Hono } from 'hono';
import { createClient } from '@armatureproject/client';
import type { Grant } from '@armatureproject/types';
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type CryptoKey, type JWTPayload } from 'jose';
import { app, createApp } from './app';
import { configFromEnv, type HubConfig } from './config';
import { shownOf } from './registrations';
import type { GrantDocument } from './grants';
import { createOperatorStore, storeConfigFromEnv, type TerminusDocument } from './store';

const stamp = Date.now().toString(36);
const SCRATCH_DB = `${process.env.TERMINUS_DB}_ends_${stamp}`;
const DESIGNER = 'User/demo-designer';
const ISSUER = 'https://login.example.edu/realms/armature';
const AUDIENCE = 'armature-hub';
const OUTBOX = `outbox-${stamp}`;
const ASSISTANT = `agent:test/assistant-${stamp}`;
const OTHER_AGENT = `agent:test/other-${stamp}`;
const kid = `key-${stamp}`;

let headerHub: Hono;
let hub: Hono;
let privateKey: CryptoKey;

const scratch = (branch: string, db = SCRATCH_DB) => createOperatorStore({ branch }, { ...storeConfigFromEnv(), db });
type Body = Record<string, unknown> & { error?: string; commit?: string; grants?: Grant[]; shown?: string };
const json = async (res: Response) => ({ status: res.status, body: (await res.json()) as Body });

const token = (claims: JWTPayload) =>
  new SignJWT(claims).setProtectedHeader({ alg: 'ES256', kid }).setIssuer(ISSUER).setAudience(AUDIENCE).setIssuedAt().setExpirationTime('30m').sign(privateKey);

/** The operator's requests, under `header` as the seed's designer, an Administrator. */
const operator = (method: string, path: string, body?: unknown) =>
  headerHub.request(`/api/v1${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'Armature-User': 'demo-designer@example.edu' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const grantAs = async (documents: Array<Record<string, unknown>>) => {
  const res = await json(await operator('POST', '/documents?branch=main', { message: 'Grants for the test', documents: documents.map((doc) => ({ '@type': 'Grant', status: 'Active', ...doc })) }));
  expect(res.status, JSON.stringify(res.body)).toBe(200);
  return (res.body as unknown as { ids: string[] }).ids;
};

interface Someone {
  id: string;
  sub: string;
  bearer: string;
  send: (method: string, path: string, body?: unknown, headers?: Record<string, string>) => Promise<Response>;
}

/** A person signed in once, so registered by their first encounter, with one token kept for everything after. */
async function someone(name: string): Promise<Someone> {
  const sub = `${name}-${stamp}`;
  const bearer = await token({ sub, name, email: `${sub}@example.edu`, email_verified: true });
  const send = async (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) =>
    hub.request(`/api/v1${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${bearer}`, ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  const me = await json(await send('GET', '/users/me'));
  expect(me.status, JSON.stringify(me.body)).toBe(200);
  return { id: String(me.body['@id']), sub, bearer, send };
}
const administrator = async (name: string) => {
  const who = await someone(name);
  await grantAs([{ user: who.id, role: 'Administrator' }]);
  return who;
};

const local = (id: string) => id.replace('User/', '');
const end = async (by: Someone, id: string, headers?: Record<string, string>) => json(await by.send('POST', `/users/${local(id)}/end`, { message: 'Their registration ended' }, headers));
const restore = async (by: Someone, id: string, answer: Record<string, unknown> = {}) => json(await by.send('POST', `/users/${local(id)}/restore`, { message: 'Their registration is restored', ...answer }));
const registration = async (by: Someone, id: string) => json(await by.send('GET', `/users/${local(id)}/registration`));
const head = async () => (await scratch('main').head())!.id;

/** The refusal, and that it says which identity ended and nothing more. */
const expectEnded = async (res: Response, externalId: string) => {
  const { status, body } = await json(res);
  expect(status, JSON.stringify(body)).toBe(403);
  expect(body).toEqual({ error: 'registration_ended', message: `The registration of ${externalId} on this instance has ended`, externalId });
};

let admin: Someone;
let service: { id: string; bearer: string };

beforeAll(async () => {
  const exported = (await (await app.request('/api/v1/export')).json()) as { schema: Record<string, unknown>[]; documents: TerminusDocument[] };
  const main = scratch('main');
  await main.ensureDatabase();
  await main.replaceSchema(exported.schema, { author: DESIGNER, message: 'The seed schema, for the registrations suite' });
  const { commit: undated } = await main.insertDocuments(
    exported.documents.filter((doc) => doc.asOf === undefined),
    { author: DESIGNER, message: 'The seed, for the registrations suite' }
  );
  await main.insertDocuments(
    exported.documents.filter((doc) => doc.asOf !== undefined).map((doc) => ({ ...doc, asOf: undated })),
    { author: DESIGNER, message: "The seed's dated records, for the registrations suite" }
  );
  const pair = await generateKeyPair('ES256');
  privateKey = pair.privateKey;
  const keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(pair.publicKey)), kid, alg: 'ES256', use: 'sig' }] });
  const base = (): HubConfig => ({ ...configFromEnv(), store: () => ({ ...storeConfigFromEnv(), db: SCRATCH_DB }) });
  headerHub = createApp(base);
  const oidc = { issuer: ISSUER, audience: AUDIENCE, admit: { issuers: new Set<string>(), domains: new Set(['example.edu']) }, services: new Set([OUTBOX]), keys };
  hub = createApp(() => ({ ...base(), identity: 'oidc', oidc }));

  admin = await administrator('admin');
  for (const externalId of [ASSISTANT, OTHER_AGENT, `agent:${OUTBOX}`]) {
    const made = await json(await operator('POST', '/users', { message: 'An agent for the tests', user: { displayName: externalId, externalId } }));
    expect(made.status).toBe(201);
    if (externalId === `agent:${OUTBOX}`) service = { id: String(made.body.id), bearer: await token({ sub: 'service-account', azp: OUTBOX }) };
  }
});

afterAll(async () => {
  await scratch('main').deleteDatabase().catch(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('what an ended person is answered (decision 2)', () => {
  it('403 registration_ended on every route there is, with the token that worked a moment ago; discovery and the health probes still answer', async () => {
    const leaver = await someone('leaver');
    expect((await leaver.send('GET', '/documents/Module')).status).toBe(200);
    expect((await end(admin, leaver.id)).status).toBe(200);

    const open: string[] = [];
    const routes = [...new Map(hub.routes.filter((r) => r.method !== 'ALL').map((r) => [`${r.method} ${r.path}`, r])).values()];
    expect(routes.length).toBeGreaterThan(40);
    for (const { method, path } of routes) {
      const at = path.replace('/api/v1', '').replace(/:(\w+)(\{[^}]*\})?/g, 'x');
      const res = await leaver.send(method, at, method === 'GET' || method === 'DELETE' ? undefined : { message: 'x' });
      if (res.status !== 403) open.push(`${method} ${at}`);
      else expect((await res.json()).error, `${method} ${at}`).toBe('registration_ended');
    }
    expect(open.sort()).toEqual(['GET /discover', 'GET /health/live', 'GET /health/ready']);
    await expectEnded(await leaver.send('GET', '/export'), leaver.sub);
    await expectEnded(await leaver.send('GET', '/users/me'), leaver.sub);
    await expectEnded(await leaver.send('GET', '/events'), leaver.sub);

    // Served again from the next request once it is taken back, with the same token.
    expect((await restore(admin, leaver.id)).status).toBe(200);
    expect((await leaver.send('GET', '/users/me')).status).toBe(200);
  });

  it('registers no second User for them, whatever the instance admits', async () => {
    const leaver = await someone('again');
    await end(admin, leaver.id);
    // Admitted by domain, and a token with another name and address: the same (issuer, sub) is the same person.
    const fresh = await token({ sub: leaver.sub, name: 'Someone New', email: 'new@example.edu', email_verified: true });
    await expectEnded(await hub.request('/api/v1/users/me', { headers: { Authorization: `Bearer ${fresh}` } }), leaver.sub);
    const registered = (await scratch('main').queryDocuments('User', { externalId: leaver.sub })).documents;
    expect(registered.map((u) => u['@id'])).toEqual([leaver.id]);
  });

  it('holds for an agent acting for them; an ended agent is refused, and the person is served by another', async () => {
    const person = await someone('agented');
    const through = (agent: string) => person.send('GET', '/users/me', undefined, { 'Armature-Agent': agent });
    expect((await through(ASSISTANT)).status).toBe(200);
    const assistant = (await scratch('main').queryDocuments('User', { externalId: ASSISTANT })).documents[0]['@id'];
    const ended = await end(admin, assistant);
    expect(ended.body).toMatchObject({ user: assistant, ended: true, grants: [], services: [] });
    await expectEnded(await through(ASSISTANT), ASSISTANT);
    expect((await through(OTHER_AGENT)).status).toBe(200);
    expect((await person.send('GET', '/users/me')).status).toBe(200);
    expect((await restore(admin, assistant)).status).toBe(200);
    expect((await through(ASSISTANT)).status).toBe(200);
    // The person ended: refused in their own name, whichever agent they send.
    await end(admin, person.id);
    await expectEnded(await through(OTHER_AGENT), person.sub);
  });

  it('holds for their earlier work relayed by a service, and an ended service relays no one', async () => {
    const author = await someone('relayed');
    const [relay] = await grantAs([{ user: service.id, role: 'Relay', relayedUsers: [author.id] }]);
    const relayed = (id: string) =>
      hub.request(`/api/v1/documents/LearningNeed/${id}-${stamp}?branch=ends-relay-${stamp}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${service.bearer}`, 'Armature-User': author.sub },
        body: JSON.stringify({ message: 'Earlier work', document: { label: id, rationale: 'r' } }),
      });
    expect((await author.send('POST', '/branches', { name: `ends-relay-${stamp}` })).status).toBe(201);
    expect((await relayed('before')).status).toBe(200);
    const ended = await end(admin, author.id);
    // Named beside the grants, since a restore lets it write as them again.
    expect(ended.body.services).toEqual([{ user: service.id, externalId: `agent:${OUTBOX}`, displayName: `agent:${OUTBOX}`, grant: relay }]);
    await expectEnded(await relayed('after'), author.sub);
    // The service itself still reads; ended, it does not, and it is no longer among those who may write as the person.
    const asService = () => hub.request('/api/v1/users/me', { headers: { Authorization: `Bearer ${service.bearer}` } });
    expect((await asService()).status).toBe(200);
    expect((await end(admin, service.id)).status).toBe(200);
    await expectEnded(await asService(), `agent:${OUTBOX}`);
    await expectEnded(await relayed('after'), `agent:${OUTBOX}`);
    expect((await registration(admin, author.id)).body.services).toEqual([]);
    const { body } = await registration(admin, service.id);
    expect((await restore(admin, service.id, { grants: 'affirm', shown: body.shown })).status).toBe(200);
  });

  it('fails the request when who is ended cannot be read: never taken as "not ended"', async () => {
    const reader = await someone('unread');
    const real = globalThis.fetch;
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      // A store whose schema lacks the class refuses the question this way (check BE1), as one not yet upgraded does.
      const asks = `${String(input)} ${typeof init?.body === 'string' ? init.body : ''}`;
      if (asks.includes('RegistrationEnd')) {
        return new Response(JSON.stringify({ '@type': 'api:GetDocumentErrorResponse', 'api:error': { '@type': 'api:SchemaCheckFailure' } }), { status: 400 });
      }
      return real(input, init);
    });
    const silent = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect((await reader.send('GET', '/documents/Module')).status).toBe(500);
    expect((await reader.send('GET', '/discover')).status).toBe(200);
    expect(silent).toHaveBeenCalled();
    spy.mockRestore();
    expect((await reader.send('GET', '/documents/Module')).status).toBe(200);
  });

  it('is asked once for a request, however many identities it resolves', async () => {
    const person = await someone('once');
    const real = globalThis.fetch;
    let asked = 0;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      if (`${String(input)} ${typeof init?.body === 'string' ? init.body : ''}`.includes('RegistrationEnd')) asked++;
      return real(input, init);
    });
    expect((await person.send('GET', '/users/me', undefined, { 'Armature-Agent': OTHER_AGENT })).status).toBe(200);
    expect(asked).toBe(1);
  });
});

describe('who ends and restores (decisions 3 and 4)', () => {
  it('an Administrator alone, themselves or by an agent: not a maintainer of every branch, not the person, not a service', async () => {
    const target = await someone('target');
    const maintainer = await someone('maintainer');
    await grantAs([{ user: maintainer.id, role: 'Maintainer' }]);
    const before = await head();
    for (const by of [maintainer, target]) {
      for (const answer of [await end(by, target.id), await restore(by, target.id), await registration(by, target.id)]) {
        expect(answer.status).toBe(403);
        expect(answer.body).toMatchObject({ error: 'forbidden', permission: 'end_registration', user: target.id });
      }
    }
    const byService = await json(await hub.request(`/api/v1/users/${local(target.id)}/registration`, { headers: { Authorization: `Bearer ${service.bearer}` } }));
    expect(byService.body).toMatchObject({ error: 'forbidden', permission: 'end_registration' });
    expect(await head()).toBe(before);

    const ended = await end(admin, target.id, { 'Armature-Agent': OTHER_AGENT });
    expect(ended.status, JSON.stringify(ended.body)).toBe(200);
    const [commit] = await scratch('main').log({ count: 1 });
    expect(commit.id).toBe(ended.body.commit);
    expect(commit.message).toBe(`Their registration ended\n\nArmature-On-Behalf-Of: ${admin.sub}`);
    expect((await registration(admin, target.id)).body).toMatchObject({ user: target.id, externalId: target.sub, ended: true });
    expect((await restore(admin, target.id)).status).toBe(200);
  });

  it('no one ends their own, nor an agent its own or its principal\'s', async () => {
    const before = await head();
    for (const answer of [await end(admin, admin.id), await end(admin, admin.id, { 'Armature-Agent': OTHER_AGENT })]) {
      expect(answer.status).toBe(409);
      expect(answer.body).toMatchObject({ error: 'own_registration', user: admin.id });
    }
    const other = (await scratch('main').queryDocuments('User', { externalId: OTHER_AGENT })).documents[0]['@id'];
    expect((await end(admin, other, { 'Armature-Agent': OTHER_AGENT })).body.error).toBe('own_registration');
    expect(await head()).toBe(before);
  });

  it('of two administrators ending each other at once, one succeeds', async () => {
    for (const round of [1, 2, 3]) {
      const [a, b] = [await administrator(`duel-a${round}`), await administrator(`duel-b${round}`)];
      const answers = await Promise.all([end(a, b.id), end(b, a.id)]);
      expect(answers.map((r) => r.status).sort(), JSON.stringify(answers)).toEqual([200, 403]);
      expect(answers.find((r) => r.status === 403)!.body.error).toBe('registration_ended');
      const served = await Promise.all([a, b].map(async (who) => (await who.send('GET', '/users/me')).status));
      expect(served.sort()).toEqual([200, 403]);
    }
  });

  it('refuses an administrator whose grant was taken back by the commit ahead of theirs', async () => {
    const target = await someone('kept');
    const former = await administrator('former');
    // Held in main's queue, as a commit under way holds it: the request is authorized before the queue and judged again in it.
    const { createStore } = await import('./store');
    const main = createStore({ branch: 'main' }, { ...storeConfigFromEnv(), db: SCRATCH_DB });
    let pending: ReturnType<typeof end> | undefined;
    await main.exclusive(async () => {
      pending = end(former, target.id);
      await new Promise((resolve) => setTimeout(resolve, 1500));
      const store = scratch('main');
      const held = (await store.queryDocuments('Grant', { user: former.id })).documents;
      await store.putDocuments(held.map((grant) => ({ ...grant, status: 'Revoked' })), { author: DESIGNER, message: 'Taken back', create: true });
    });
    const answer = await pending!;
    expect(answer.status, JSON.stringify(answer.body)).toBe(403);
    expect(answer.body).toMatchObject({ error: 'forbidden', permission: 'end_registration' });
    expect((await registration(admin, target.id)).body.ended).toBe(false);
  });

  it('is no document route\'s to write, on main or elsewhere, and any registered person\'s to read', async () => {
    const target = await someone('read');
    const { commit } = (await end(admin, target.id)).body;
    expect(commit).toBeDefined();
    const record = { '@type': 'RegistrationEnd', user: target.id, status: 'Revoked' };
    for (const branch of ['main', `ends-relay-${stamp}`]) {
      const batch = await json(await admin.send('POST', `/documents?branch=${branch}`, { message: 'Round the routes', documents: [record] }));
      expect([batch.status, batch.body.error]).toEqual([400, 'invalid_document']);
      const single = await json(await admin.send('PUT', `/documents/RegistrationEnd/x?branch=${branch}`, { message: 'Round the routes', document: record }));
      expect([single.status, single.body.error]).toEqual([400, 'invalid_type']);
    }
    const reader = await someone('reader');
    const listed = (await (await reader.send('GET', `/documents/RegistrationEnd?user=${target.id}`)).json()) as TerminusDocument[];
    // Nothing on it but whose and whether: no reason, no date, no name of who ended it (decision 1).
    expect(listed.map(({ '@id': id, ...rest }) => [typeof id, rest])).toEqual([['string', { '@type': 'RegistrationEnd', user: target.id, status: 'Active' }]]);
  });

  it('answers 404 for no such User, 400 for a body it does not know, and the same again for one ended already', async () => {
    expect((await end(admin, 'User/no-such')).status).toBe(404);
    expect((await registration(admin, 'User/no-such')).status).toBe(404);
    const target = await someone('twice');
    const bare = await json(await admin.send('POST', `/users/${local(target.id)}/end`, {}));
    expect([bare.status, bare.body.error]).toEqual([400, 'message_required']);
    const why = await json(await admin.send('POST', `/users/${local(target.id)}/end`, { message: 'Ended', reason: 'Left' }));
    expect([why.status, why.body.error]).toEqual([400, 'bad_request']);
    const { commit, ...first } = (await end(admin, target.id)).body;
    expect(commit).toBe(await head());
    const again = await end(admin, target.id);
    expect(again.status).toBe(200);
    expect(again.body).toEqual(first);
    expect(await head()).toBe(commit);
    // The class by itself in the path too, as an id is written everywhere else.
    expect((await admin.send('GET', `/users/${encodeURIComponent(target.id)}/registration`)).status).toBe(200);
  });
});

describe('what a restore asks about the grants (decision 3)', () => {
  const held = async (id: string) => ((await scratch('main').queryDocuments('Grant', { user: id })).documents as unknown as Grant[]).filter((g) => g.status === 'Active').length;

  it('with no answer it writes nothing and shows them; affirmed as shown, every one is in force', async () => {
    const target = await someone('affirmed');
    await grantAs([
      { user: target.id, role: 'Maintainer' },
      { user: target.id, role: 'Owner', branch: 'b-one' },
    ]);
    const ended = await end(admin, target.id);
    expect(ended.body.grants!.map((g) => [g.role, g.branch])).toEqual([['Maintainer', undefined], ['Owner', 'b-one']]);
    expect(await held(target.id)).toBe(2); // left as they are (decision 5)
    const before = await head();
    const unanswered = await restore(admin, target.id);
    expect(unanswered.status).toBe(409);
    expect(unanswered.body).toMatchObject({ error: 'grants_unconfirmed', user: target.id, ended: true, shown: ended.body.shown });
    expect(unanswered.body.grants).toEqual(ended.body.grants);
    expect(await head()).toBe(before);
    expect((await target.send('GET', '/users/me')).status).toBe(403);

    const affirmed = await restore(admin, target.id, { grants: 'affirm', shown: ended.body.shown });
    expect(affirmed.status, JSON.stringify(affirmed.body)).toBe(200);
    expect(affirmed.body).toEqual({ user: target.id, externalId: target.sub, ended: false, grants: ended.body.grants, removed: [], commit: await head() });
    expect((await json(await target.send('GET', '/users/me'))).body.grants).toHaveLength(2);
    expect((await registration(admin, target.id)).body).toEqual({ user: target.id, externalId: target.sub, ended: false });
  });

  it('refuses an affirmation of a list that changed: a grant made, revoked, narrowed, or run out', async () => {
    const target = await someone('changed');
    await grantAs([{ user: target.id, role: 'Owner', branch: 'b-two' }]);
    let { shown } = (await end(admin, target.id)).body;
    const refused = async (grants: number) => {
      const before = await head();
      const res = await restore(admin, target.id, { grants: 'affirm', shown });
      expect([res.status, res.body.error]).toEqual([409, 'grants_changed']);
      expect(res.body.grants).toHaveLength(grants);
      expect(res.body.shown).not.toBe(shown);
      expect(await head()).toBe(before);
      ({ shown } = res.body);
    };
    // Made while the registration was ended: among those shown.
    await grantAs([{ user: target.id, role: 'Maintainer', branch: 'b-two' }]);
    await refused(2);
    await grantAs([{ user: target.id, role: 'Maintainer', branch: 'b-two', status: 'Revoked' }]);
    await refused(1);
    await grantAs([{ user: target.id, role: 'Owner', branch: 'b-two', expires: new Date(Date.now() + 3000).toISOString() }]);
    await refused(1);
    // Runs out with no commit at all.
    await new Promise((resolve) => setTimeout(resolve, 3200));
    await refused(0);
    expect((await restore(admin, target.id)).status).toBe(200);
  });

  it('removed, the person is served and holds nothing, in the one commit', async () => {
    const target = await someone('removed');
    const ids = await grantAs([
      { user: target.id, role: 'Maintainer' },
      { user: target.id, role: 'Owner', branch: 'b-three' },
    ]);
    await end(admin, target.id);
    const before = await head();
    const removed = await restore(admin, target.id, { grants: 'remove' });
    expect(removed.status, JSON.stringify(removed.body)).toBe(200);
    expect(removed.body).toMatchObject({ ended: false, grants: [] });
    expect([...(removed.body.removed as string[])].sort()).toEqual([...ids].sort());
    const [commit] = await scratch('main').log({ count: 1 });
    expect([commit.id, commit.parent]).toEqual([removed.body.commit, before]);
    expect((await json(await target.send('GET', '/users/me'))).body.grants).toEqual([]);
    const { documents } = await scratch('main').queryDocuments('Grant', { user: target.id });
    expect(documents.map((g) => [g.status, g.rationale])).toEqual(Array(2).fill(['Revoked', 'Removed when the registration was restored']));
  });

  it('asks nothing about someone who holds none, and refuses to restore what is not ended or an answer it cannot read', async () => {
    const target = await someone('bare');
    await grantAs([{ user: target.id, role: 'Maintainer' }]);
    const inForce = await restore(admin, target.id, { grants: 'remove' });
    expect([inForce.status, inForce.body.error]).toEqual([409, 'registration_not_ended']);
    expect(await held(target.id)).toBe(1); // an answer about someone who was not ended removes nothing
    await grantAs([{ user: target.id, role: 'Maintainer', status: 'Revoked' }]);
    await end(admin, target.id);
    for (const answer of [{ grants: 'keep' }, { grants: 'affirm' }, { shown: 'x' }, { grants: 'remove', shown: 'x' }, { grant: 'affirm' }]) {
      const res = await restore(admin, target.id, answer);
      expect([res.status, res.body.error], JSON.stringify(answer)).toEqual([400, 'bad_request']);
    }
    expect((await restore(admin, target.id)).status).toBe(200);
  });

  it('stands for the authority listed, in any order, and for nothing else on the grants', () => {
    const grant = (id: string, rest: Record<string, unknown> = {}) => ({ '@id': `Grant/${id}`, '@type': 'Grant', role: 'Owner', status: 'Active', user: 'User/x', ...rest }) as unknown as GrantDocument;
    const shown = shownOf([grant('a'), grant('b')]);
    expect(shownOf([grant('b'), grant('a', { rationale: 'Reworded' })])).toBe(shown);
    for (const other of [[grant('a')], [grant('a'), grant('c')], [grant('a'), grant('b', { expires: '2030-01-01T00:00:00Z' })], [grant('a'), grant('b', { relayedUsers: ['User/y'] })]]) {
      expect(shownOf(other)).not.toBe(shown);
    }
  });
});

describe('what is left behind (decisions 5 and 7)', () => {
  it('ends someone whose User a branch carries a copy of, and that branch then merges', async () => {
    const owner = await someone('owner');
    const BRANCH = `ends-carried-${stamp}`;
    // Cut before the author is registered, so their User is carried in with their first record (ADR-0032 decision 5).
    expect((await owner.send('POST', '/branches', { name: BRANCH })).status).toBe(201);
    const author = await someone('carried');
    await grantAs([{ user: author.id, role: 'Maintainer', branch: BRANCH }]);
    const written = await author.send('PUT', `/documents/LearningNeed/carried-${stamp}?branch=${BRANCH}`, { message: 'Work of theirs', document: { label: 'Theirs', rationale: 'r' } });
    expect(written.status).toBe(200);
    expect((await end(admin, author.id)).status).toBe(200);

    const opened = await json(await owner.send('POST', '/merge-requests', { source: BRANCH, target: 'main', message: 'Their work goes in' }));
    expect(opened.status, JSON.stringify(opened.body)).toBe(201);
    const merged = await json(await operator('POST', `/merge-requests/${String(opened.body['@id']).split('/')[1]}/merge`));
    expect(merged.status, JSON.stringify(merged.body)).toBe(200);
    // The work stays under their name, and they are still ended.
    const need = await json(await owner.send('GET', `/documents/LearningNeed/carried-${stamp}`));
    expect(need.body.createdBy).toBe(author.id);
    await expectEnded(await author.send('GET', '/users/me'), author.sub);
  });

  it('the full export carries the record and reloads; the pseudonymous one rewrites whose it is', async () => {
    const leaver = await someone('exported');
    await end(admin, leaver.id);
    const full = (await (await operator('GET', '/export?profile=full')).json()) as { schema: Record<string, unknown>[]; documents: TerminusDocument[] };
    const record = full.documents.find((doc) => doc['@type'] === 'RegistrationEnd' && doc.user === leaver.id);
    expect(record).toMatchObject({ status: 'Active' });
    const COPY = `${SCRATCH_DB}_copy`;
    const copy = scratch('main', COPY);
    try {
      await copy.ensureDatabase();
      await copy.replaceSchema(full.schema, { author: DESIGNER, message: 'The export, reloaded' });
      await copy.insertDocuments(full.documents.filter((doc) => ['User', 'RegistrationEnd'].includes(doc['@type'])), { author: DESIGNER, message: 'The export, reloaded' });
      expect((await copy.queryDocuments('RegistrationEnd', { user: leaver.id })).documents).toEqual([record]);
    } finally {
      await copy.deleteDatabase().catch(() => undefined);
    }
    const anonymous = await (await operator('GET', '/export?profile=pseudonymous')).text();
    expect(anonymous).not.toContain(leaver.id);
    expect(anonymous).not.toContain(leaver.sub);
    const ends = (JSON.parse(anonymous) as { documents: TerminusDocument[] }).documents.filter((doc) => doc['@type'] === 'RegistrationEnd');
    expect(ends.length).toBe(full.documents.filter((doc) => doc['@type'] === 'RegistrationEnd').length);
    for (const doc of ends) expect(doc.user).toMatch(/^User\/[0-9a-f]{32}$/);
  });
});

describe('the client package', () => {
  it('ends, reads and restores through @armatureproject/client', async () => {
    const target = await someone('client');
    await grantAs([{ user: target.id, role: 'Maintainer' }]);
    const client = createClient({ baseUrl: 'http://hub.test', token: admin.bearer, fetch: (input, init) => Promise.resolve(hub.request(new URL(String(input)).pathname + new URL(String(input)).search, init)) });
    const ended = (await client.users.end(target.id, { message: 'Their registration ended' })).data;
    expect(ended.commit).toBeDefined();
    const read = (await client.users.registration(target.id)).data;
    if (!read.ended) throw new Error('still registered');
    await expect(client.users.restore(target.id, { message: 'Back' })).rejects.toMatchObject({ status: 409, code: 'grants_unconfirmed' });
    const restored = (await client.users.restore(target.id, { message: 'Back', grants: 'affirm', shown: read.shown })).data;
    expect(restored).toMatchObject({ ended: false, removed: [] });
    expect(restored.grants).toHaveLength(1);
  });
});
