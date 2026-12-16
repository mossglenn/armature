/**
 * A workspace hub's credential for a remote under `oidc` (ADR-0067 decision
 * 2, the host-side shape, note of 2026-11-05; ./workspace/remote.ts).
 *
 * A remote runs on an ephemeral port under `oidc`, over a scratch database
 * loaded from the seed, with the suite's own signing key; a workspace hub
 * runs in-process beside it under `header`, as every workspace hub does, and
 * reaches the remote with the owner's token from `hub.remoteToken`. The
 * owner is registered ahead on the remote naming the issuer, as an
 * administrator registers a person, and holds no grant: a clone reads the
 * agents and the owner's own record, and the branch's full export carries
 * the users its records name, which any person may read (ADR-0068 decision
 * 4, note of 2026-11-05).
 */
import { ApiError } from './errors';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type CryptoKey } from 'jose';
import { startHub, type RunningHub } from '../hub';
import { app, createApp } from './app';
import { configFromEnv, type HubConfig } from './config';
import { localStoreConfig } from './filestore/testing';
import { createOperatorStore, storeConfigFromEnv, type TerminusDocument } from './store';
import { memoryRecords } from './workspace/records';

const stamp = Date.now().toString(36);
const REMOTE_DB = `${process.env.TERMINUS_DB}_wstoken_${stamp}`;
const ISSUER = 'https://login.example.edu/realms/armature';
const AUDIENCE = 'armature-hub';
const OWNER = `owner-${stamp}`;
const OTHER = `other-${stamp}`;
const SEED_DESIGNER = 'demo-designer@example.edu';
const TOKEN = `ws-token-${stamp}`;
const NAME = `test-token-${stamp}`;
// The owner's email differs from their sub, as a provider's does: the branch takes the email's
// handle from the remote's record of the person, never the sub (decided 2026-11-08).
const OWNER_EMAIL = `the-owner-${stamp}@example.edu`;
const BRANCH = `the-owner-${stamp}_${NAME}`;

let remote: RunningHub;
let workspace: ReturnType<typeof createApp>;
let privateKey: CryptoKey;
let ownerId: string;
/** What the workspace hub hands the remote on each call; a test swaps it for a stale one. */
let currentToken: () => Promise<string>;
/** The workspace hub's configuration, for a test that runs a second app over it. */
let hubConfig: HubConfig;
const kid = `key-${stamp}`;

const remoteStore = (branch: string) => createOperatorStore({ branch }, { ...storeConfigFromEnv(), db: REMOTE_DB });
const localConfig = localStoreConfig();
const json = async (res: Response) => ({ status: res.status, body: await res.json() });
const on = (method: string, path: string, body?: unknown, user = OWNER) =>
  workspace.request(`/api/v1${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', 'Armature-User': user, 'Armature-Local-Token': TOKEN },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

const token = (sub: string, expires: string | number = '5m') =>
  new SignJWT({ sub, name: 'The Owner', email: `${sub}@example.edu` }).setProtectedHeader({ alg: 'ES256', kid }).setIssuer(ISSUER).setAudience(AUDIENCE).setIssuedAt().setExpirationTime(expires).sign(privateKey);

beforeAll(async () => {
  const exported = (await json(await app.request('/api/v1/export'))).body as { schema: Record<string, unknown>[]; documents: TerminusDocument[] };
  const main = remoteStore('main');
  await main.ensureDatabase();
  await main.replaceSchema(exported.schema, { author: 'User/demo-designer', message: 'The seed schema, for the token suite' });
  const { commit: undated } = await main.insertDocuments(
    exported.documents.filter((doc) => doc.asOf === undefined),
    { author: 'User/demo-designer', message: 'The seed, for the token suite' }
  );
  await main.insertDocuments(
    exported.documents.filter((doc) => doc.asOf !== undefined).map((doc) => ({ ...doc, asOf: undated })),
    { author: 'User/demo-designer', message: "The seed's dated records, for the token suite" }
  );

  const pair = await generateKeyPair('ES256');
  privateKey = pair.privateKey;
  const keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(pair.publicKey)), kid, alg: 'ES256', use: 'sig' }] });
  const remoteConfig = (): HubConfig => ({ ...configFromEnv(), store: () => ({ ...storeConfigFromEnv(), db: REMOTE_DB }) });

  // The operator registers the owner ahead, naming the issuer; the owner holds no grant.
  const operator = createApp(remoteConfig);
  const asOperator = (method: string, path: string, body: unknown) =>
    operator.request(`/api/v1${path}`, { method, headers: { 'Content-Type': 'application/json', 'Armature-User': SEED_DESIGNER }, body: JSON.stringify(body) });
  const registered = await json(
    await asOperator('POST', '/users', { message: 'The workspace owner', user: { displayName: 'The Owner', externalId: OWNER, email: OWNER_EMAIL, issuer: ISSUER } })
  );
  expect(registered.status).toBe(201);
  ownerId = registered.body.id;
  // A second person the remote knows, whose token this hub might be left holding.
  const other = await json(await asOperator('POST', '/users', { message: 'Another person', user: { displayName: 'Another', externalId: OTHER, issuer: ISSUER } }));
  expect(other.status).toBe(201);

  remote = await startHub({
    port: 0,
    config: { ...remoteConfig(), identity: 'oidc', oidc: { issuer: ISSUER, audience: AUDIENCE, admit: { issuers: new Set(), domains: new Set() }, services: new Set(), keys } },
  });
  currentToken = () => token(OWNER);
  const config: HubConfig = {
    ...configFromEnv(),
    role: 'workspace',
    remote: remote.url,
    workspaces: memoryRecords(),
    store: () => localConfig,
    localToken: TOKEN,
    actionRoutes: true,
    installation: { id: 'a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7' },
    remoteToken: () => currentToken(),
  };
  hubConfig = config;
  workspace = createApp(() => config);
});

afterAll(async () => {
  await remote?.close();
  await remoteStore('main').deleteDatabase().catch(() => undefined);
});

describe('a workspace hub reaching a remote under oidc with the owner’s token', () => {
  it('refuses the remote without a token: a remote under oidc takes no Armature-User', async () => {
    const bare = createApp(() => ({ ...configFromEnv(), role: 'workspace', remote: remote.url, workspaces: memoryRecords(), store: () => localStoreConfig(), localToken: TOKEN, actionRoutes: true, installation: { id: 'a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7a7' } }));
    const res = await json(
      await bare.request('/api/v1/workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Armature-User': OWNER, 'Armature-Local-Token': TOKEN },
        body: JSON.stringify({ name: NAME }),
      })
    );
    expect(res.status).toBe(401);
    expect(res.body).toMatchObject({ error: 'identity_required', remote: true });
  });

  it('creates and clones a workspace as the token’s subject, who must be the person the request names', async () => {
    const someoneElse = await json(await on('POST', '/workspace', { name: NAME }, SEED_DESIGNER));
    expect(someoneElse.status).toBe(403);
    expect(someoneElse.body).toMatchObject({ error: 'forbidden', reason: 'remote_identity', owner: SEED_DESIGNER, credential: OWNER });

    const created = await json(await on('POST', '/workspace', { name: NAME }));
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ branch: BRANCH, owner: ownerId, ownerExternalId: OWNER });
    // The mirror of main carries the owner as the remote registered them, issuer included, so identity resolves here offline,
    // and no other person: the registry is a maintainer's read, and the owner is none.
    const me = await json(await on('GET', '/users/me'));
    expect(me.body).toMatchObject({ '@id': ownerId, issuer: ISSUER, grants: [] });
    const mirrored = (await json(await on('GET', '/users'))).body as Array<{ externalId: string }>;
    expect(mirrored.map((u) => u.externalId)).toEqual([OWNER]);
  });

  it('pushes local work through the token: the remote records the owner as author', async () => {
    const written = await json(
      await on('POST', `/documents?branch=${BRANCH}`, { message: 'Work done offline', documents: [{ '@type': 'LearningNeed', '@id': `LearningNeed/token-${stamp}`, label: 'A need', rationale: 'r' }] })
    );
    expect(written.status).toBe(200);
    const pushed = await json(await on('POST', `/workspace/${BRANCH}/push`));
    expect(pushed.status, JSON.stringify(pushed.body)).toBe(200);
    expect(pushed.body.pushed).toHaveLength(1);
    const onRemote = await fetch(`${remote.url}/api/v1/documents/LearningNeed/token-${stamp}/history?branch=${BRANCH}`, { headers: { Authorization: `Bearer ${await token(OWNER)}` } });
    expect(onRemote.status).toBe(200);
    expect((await onRemote.json()).entries[0].author).toBe(ownerId);
  });

  it('forwards a read at a remote commit through the token, whoever asked here', async () => {
    const head = await fetch(`${remote.url}/api/v1/branches/main`, { headers: { Authorization: `Bearer ${await token(OWNER)}` } });
    const commit = (await head.json()).head.commit as string;
    const forwarded = await on('GET', `/documents/Module/how-ai-works?ref=${commit}`);
    expect(forwarded.status).toBe(200);
    expect(forwarded.headers.get('etag')).toBe(`"${commit}"`);
  });

  it("brings in main past a person no record names, leaving them on the remote, and carries a person the records name (ADR-0068 decision 4, note of 2026-12-16)", async () => {
    const operator = createApp(() => ({ ...configFromEnv(), store: () => ({ ...storeConfigFromEnv(), db: REMOTE_DB }) }));
    const asOperator = (method: string, path: string, body: unknown) =>
      operator.request(`/api/v1${path}`, { method, headers: { 'Content-Type': 'application/json', 'Armature-User': SEED_DESIGNER }, body: JSON.stringify(body) });
    // A first sign-in registers someone on main whom nothing names: the owner, no maintainer, may not read them.
    const hidden = await json(await asOperator('POST', '/users', { message: 'Registered at a first sign-in', user: { displayName: 'Hidden', externalId: `hidden-${stamp}`, issuer: ISSUER } }));
    expect(hidden.status).toBe(201);
    const named = await json(await asOperator('POST', '/users', { message: 'Registered, then named', user: { displayName: 'Named', externalId: `named-${stamp}`, issuer: ISSUER } }));
    expect(named.status).toBe(201);
    const granted = await json(
      await asOperator('POST', '/documents?branch=main', {
        message: 'A grant withdrawn names the person all the same',
        documents: [{ '@type': 'Grant', user: named.body.id, role: 'Maintainer', branch: 'main', status: 'Revoked', rationale: 'Named, holding nothing' }],
      })
    );
    expect(granted.status).toBe(200);
    const broughtIn = await json(await on('POST', `/workspace/${BRANCH}/bring-in`, { message: 'Catch up with main' }));
    expect(broughtIn.status, JSON.stringify(broughtIn.body)).toBe(200);
    expect((await on('GET', `/documents/${hidden.body.id}?branch=${BRANCH}`)).status).toBe(404);
    expect((await on('GET', `/documents/${named.body.id}?branch=${BRANCH}`)).status).toBe(200);
    // Named later, by a record a second update carries: the person comes with it, though their own record did not change.
    const later = await json(
      await asOperator('POST', '/documents?branch=main', {
        message: 'The person skipped is named now',
        documents: [{ '@type': 'Grant', user: hidden.body.id, role: 'Maintainer', branch: 'main', status: 'Revoked', rationale: 'Named, holding nothing' }],
      })
    );
    expect(later.status).toBe(200);
    const again = await json(await on('POST', `/workspace/${BRANCH}/bring-in`, { message: 'Catch up again' }));
    expect(again.status, JSON.stringify(again.body)).toBe(200);
    expect((await on('GET', `/documents/${hidden.body.id}?branch=${BRANCH}`)).status).toBe(200);
  });

  it('answers the remote’s refusal of a stale token as the remote gave it', async () => {
    currentToken = () => token(OWNER, Math.floor(Date.now() / 1000) - 60);
    try {
      const pushed = await json(await on('POST', `/workspace/${BRANCH}/push`));
      expect(pushed.status).toBe(401);
      expect(pushed.body).toMatchObject({ error: 'invalid_token', reason: 'expired', remote: true });
      // A token for someone else the remote knows is refused before anything is replayed as the owner...
      currentToken = () => token(OTHER);
      const other = await json(await on('POST', `/workspace/${BRANCH}/push`));
      expect(other.status).toBe(403);
      expect(other.body).toMatchObject({ error: 'forbidden', reason: 'remote_identity', owner: OWNER, credential: OTHER });
      // ...and one for someone it does not know is the remote's own refusal.
      currentToken = () => token(`stranger-${stamp}`);
      const stranger = await json(await on('POST', `/workspace/${BRANCH}/push`));
      expect(stranger.status).toBe(403);
      expect(stranger.body).toMatchObject({ error: 'not_registered', remote: true });
    } finally {
      currentToken = () => token(OWNER);
    }
  });

  it("asks for a new token and sends the request once more when the remote refuses the one it carried as invalid (the 2026-11-09 review's C15)", async () => {
    // The issuer's keys changed, or the token ended early: the host has a token source that can be asked again.
    const ended = () => token(OWNER, Math.floor(Date.now() / 1000) - 60);
    let forgotten = 0;
    const renewing = createApp(() => ({ ...hubConfig, remoteToken: () => (forgotten ? token(OWNER) : ended()), forgetRemoteToken: () => void (forgotten += 1) }));
    const status = await json(await renewing.request(`/api/v1/workspace/${BRANCH}/status`, { headers: { 'Armature-User': OWNER, 'Armature-Local-Token': TOKEN } }));
    expect(status.status).toBe(200);
    expect(status.body.remote.head).toBeTypeOf('string');
    expect(forgotten).toBe(1);
    // A source that only has the refused token to give is asked once, and the refusal stands.
    let asked = 0;
    const stuck = createApp(() => ({ ...hubConfig, remoteToken: ended, forgetRemoteToken: () => void (asked += 1) }));
    const refused = await json(await stuck.request(`/api/v1/workspace/${BRANCH}/push`, { method: 'POST', headers: { 'Armature-User': OWNER, 'Armature-Local-Token': TOKEN } }));
    expect(refused.status).toBe(401);
    expect(refused.body).toMatchObject({ error: 'invalid_token', remote: true });
    expect(asked).toBe(1);
  });

  it('answers the status without a credential to ask the remote with: what is waiting here is known offline (the 2026-11-09 review’s P1)', async () => {
    const status = async () => json(await on('GET', `/workspace/${BRANCH}/status`));
    const online = await status();
    expect(online.status).toBe(200);
    expect(online.body.remote).toMatchObject({ head: expect.any(String) });
    try {
      // Signed out, and offline of the identity provider: the token source refuses, and the status still answers.
      for (const [status_, code] of [[401, 'signed_out'], [503, 'issuer_unreachable']] as const) {
        currentToken = () => Promise.reject(new ApiError(status_, code, `The token source said ${code}`));
        const offline = await status();
        expect(offline.status, code).toBe(200);
        expect(offline.body.remote).toEqual({ reachable: false, reason: code });
        expect(offline.body).toMatchObject({ localCommits: online.body.localCommits, pushed: online.body.pushed, unpushed: online.body.unpushed });
      }
      // Any other failure of the token source is still a failure: the status does not hide what it cannot name.
      currentToken = () => Promise.reject(new ApiError(502, 'issuer_error', 'The provider answered nonsense'));
      expect((await status()).status).toBe(502);
    } finally {
      currentToken = () => token(OWNER);
    }
  });

  it('answers the status when the remote refuses the person: their registration ended, or they are not registered (ADR-0092 decision 7)', async () => {
    const operator = createApp(() => ({ ...configFromEnv(), store: () => ({ ...storeConfigFromEnv(), db: REMOTE_DB }) }));
    const asOperator = async (method: string, path: string, body?: unknown) =>
      json(await operator.request(`/api/v1${path}`, { method, headers: { 'Content-Type': 'application/json', 'Armature-User': SEED_DESIGNER }, ...(body ? { body: JSON.stringify(body) } : {}) }));
    const status = async () => json(await on('GET', `/workspace/${BRANCH}/status`));
    const written = await on('POST', `/documents?branch=${BRANCH}`, { message: 'Waiting to be pushed', documents: [{ '@type': 'LearningNeed', '@id': `LearningNeed/ended-${stamp}`, label: 'A need', rationale: 'r' }] });
    expect(written.status).toBe(200);
    const before = await status();
    expect(before.body.remote).toMatchObject({ head: expect.any(String) });
    expect(before.body.unpushed).toBeGreaterThan(0);
    const known = { localCommits: before.body.localCommits, pushed: before.body.pushed, unpushed: before.body.unpushed };

    const pathname = `/users/${ownerId.split('/')[1]}`;
    expect((await asOperator('POST', `${pathname}/end`, { message: 'Their registration ended' })).status).toBe(200);
    try {
      const ended = await status();
      expect(ended.status, JSON.stringify(ended.body)).toBe(200);
      expect(ended.body.remote).toEqual({ reachable: false, reason: 'registration_ended' });
      expect(ended.body).toMatchObject(known);
      // What sends work is refused still, in the remote's words.
      const push = await json(await on('POST', `/workspace/${BRANCH}/push`));
      expect(push.status).toBe(403);
      expect(push.body).toMatchObject({ error: 'registration_ended', externalId: OWNER, remote: true });
    } finally {
      const kept = (await asOperator('GET', `${pathname}/registration`)).body;
      const restored = await asOperator('POST', `${pathname}/restore`, { message: 'Restored', grants: 'affirm', shown: kept.shown });
      expect(restored.status, JSON.stringify(restored.body)).toBe(200);
    }
    expect((await status()).body.remote).toMatchObject({ head: expect.any(String) });

    try {
      currentToken = () => token(`stranger-${stamp}`);
      const unknown = await status();
      expect(unknown.status, JSON.stringify(unknown.body)).toBe(200);
      expect(unknown.body.remote).toEqual({ reachable: false, reason: 'not_registered' });
      expect(unknown.body).toMatchObject(known);
    } finally {
      currentToken = () => token(OWNER);
    }
  });
});
