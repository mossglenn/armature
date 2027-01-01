/**
 * The desktop core's acceptance (docs/desktop-program-plan.md §14 step 3):
 * the workspace cycle driven through the control protocol over the
 * file-backed store in a folder on disk, against a remote under `header`;
 * and the sign-in, a push through the token source and a refresh with a
 * rotated token, against a remote under `oidc` with the suite's own signing
 * key and a fake issuer.
 *
 * Both remotes run on ephemeral ports over one scratch database loaded from
 * the seed's export (as cycle.test.ts and workspaceToken.test.ts load
 * theirs), since delivery writes to the remote's main; it is deleted
 * afterwards. The core runs in-process over a pair of streams, as the shell
 * would speak to it; the bundle's own life over real pipes is bundle.test.ts.
 */
import { chmod, mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PassThrough } from 'node:stream';
import { createClient } from '@armatureproject/client';
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type CryptoKey } from 'jose';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { app, createApp } from '../api/app';
import { configFromEnv, type HubConfig } from '../api/config';
import { handleOf } from '../api/routes/workspace';
import { createOperatorStore, storeConfigFromEnv, type TerminusDocument } from '../api/store';
import { CURRENT_REVISION } from '../api/version';
import { REMOTE_REVISION } from '../api/workspace/remote';
import { startHub, type RunningHub } from '../hub';
import { runCore, type Core } from './core';
import type { FetchLike } from './signIn';

const stamp = Date.now().toString(36);
const REMOTE_DB = `${process.env.TERMINUS_DB}_desktop_${stamp}`;
const DESIGNER = 'demo-designer@example.edu';
const ISSUER = 'https://login.example.edu/realms/armature';
const AUDIENCE = 'armature-hub';
const CLIENT_ID = 'armature-desktop';
const OWNER = `desktop-owner-${stamp}`;
const OIDC_IDENTITY = { resolver: 'oidc', issuer: ISSUER, clientId: CLIENT_ID };

let headerRemote: RunningHub;
let oidcRemote: RunningHub;
let privateKey: CryptoKey;
let ownerId: string;
const kid = `key-${stamp}`;
const folders: string[] = [];

const remoteStore = (branch: string) => createOperatorStore({ branch }, { ...storeConfigFromEnv(), db: REMOTE_DB });
const remoteConfig = (): HubConfig => ({ ...configFromEnv(), store: () => ({ ...storeConfigFromEnv(), db: REMOTE_DB }) });
const signed = (sub: string) =>
  new SignJWT({ sub, name: 'The Owner', email: `${sub}@example.edu` }).setProtectedHeader({ alg: 'ES256', kid }).setIssuer(ISSUER).setAudience(AUDIENCE).setIssuedAt().setExpirationTime('10m').sign(privateKey);

const freePort = () =>
  new Promise<number>((resolve, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address() as { port: number };
      server.close(() => resolve(port));
    });
  });

const dataFolder = async () => {
  const dir = await mkdtemp(join(tmpdir(), 'armature-core-'));
  folders.push(dir);
  return dir;
};

/**
 * A hub that says of itself whatever it is told: `GET /discover` answers from a script, one body
 * per read, the last repeated. For what the program must not take at a hub's word (the 2026-11-09
 * review's C1 and C2).
 */
async function impostor(answers: Array<Record<string, unknown>>): Promise<{ url: string; close: () => Promise<void> }> {
  let reads = 0;
  const server = createHttpServer((req, res) => {
    if (req.url !== '/api/v1/discover') {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(answers[Math.min(reads++, answers.length - 1)]));
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as { port: number };
  return { url: `http://127.0.0.1:${port}`, close: () => new Promise((resolve) => server.close(() => resolve())) };
}

type Message = Record<string, unknown> & { id?: unknown; status?: number; body?: Record<string, unknown>; event?: string };

/** The core over a pair of streams, with a request that resolves with its reply and a record of every event. */
function drive(options: { fetch?: FetchLike; now?: () => number; version?: string } = {}) {
  const input = new PassThrough();
  const output = new PassThrough();
  const events: Message[] = [];
  const pending = new Map<unknown, (reply: Message) => void>();
  const eventWaiters: Array<() => void> = [];
  let buffered = '';
  output.on('data', (chunk: Buffer) => {
    buffered += chunk.toString('utf8');
    let end: number;
    while ((end = buffered.indexOf('\n')) >= 0) {
      const message = JSON.parse(buffered.slice(0, end)) as Message;
      buffered = buffered.slice(end + 1);
      if (message.event) {
        events.push(message);
        eventWaiters.splice(0).forEach((wake) => wake());
      } else {
        pending.get(message.id)?.(message);
        pending.delete(message.id);
      }
    }
  });
  const core: Core = runCore({ input, output, ...options });
  let next = 0;
  const ask = (type: string, fields: Record<string, unknown> = {}) => {
    const id = ++next;
    const reply = new Promise<Message>((resolve) => pending.set(id, resolve));
    input.write(`${JSON.stringify({ id, type, ...fields })}\n`);
    return reply;
  };
  const event = async (match: (m: Message) => boolean) => {
    for (;;) {
      const found = events.find(match);
      if (found) return found;
      await new Promise<void>((wake) => eventWaiters.push(wake));
    }
  };
  return { ask, events, event, core, end: () => input.end() };
}

beforeAll(async () => {
  const exported = (await (await app.request('/api/v1/export')).json()) as { schema: Record<string, unknown>[]; documents: TerminusDocument[] };
  const main = remoteStore('main');
  await main.ensureDatabase();
  await main.replaceSchema(exported.schema, { author: 'User/demo-designer', message: 'The seed schema, for the desktop suite' });
  const { commit: undated } = await main.insertDocuments(exported.documents.filter((doc) => doc.asOf === undefined), { author: 'User/demo-designer', message: 'The seed, for the desktop suite' });
  await main.insertDocuments(
    exported.documents.filter((doc) => doc.asOf !== undefined).map((doc) => ({ ...doc, asOf: undated })),
    { author: 'User/demo-designer', message: "The seed's dated records, for the desktop suite" }
  );

  // The owner under oidc, registered ahead as an administrator would, naming the issuer.
  const operator = createApp(remoteConfig);
  const registered = await operator.request('/api/v1/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Armature-User': DESIGNER },
    body: JSON.stringify({ message: 'The desktop owner', user: { displayName: 'The Owner', externalId: OWNER, issuer: ISSUER } }),
  });
  expect(registered.status).toBe(201);
  ownerId = ((await registered.json()) as { id: string }).id;

  const pair = await generateKeyPair('ES256');
  privateKey = pair.privateKey;
  const keys = createLocalJWKSet({ keys: [{ ...(await exportJWK(pair.publicKey)), kid, alg: 'ES256', use: 'sig' }] });
  headerRemote = await startHub({ port: 0, config: remoteConfig() });
  oidcRemote = await startHub({
    port: 0,
    config: { ...remoteConfig(), identity: 'oidc', oidc: { issuer: ISSUER, audience: AUDIENCE, clientId: CLIENT_ID, admit: { issuers: new Set(), domains: new Set() }, services: new Set(), keys } },
  });
}, 60_000);

afterAll(async () => {
  await headerRemote?.close();
  await oidcRemote?.close();
  await remoteStore('main').deleteDatabase().catch(() => undefined);
  await Promise.all(folders.map((dir) => rm(dir, { recursive: true, force: true })));
});

describe('the cycle through the protocol, against a remote under header', () => {
  const NAME = `desk-${stamp}`;
  const WS = `${handleOf(DESIGNER)}_${NAME}`;
  const MINE = `LearningNeed/desktop-mine-${stamp}`;
  const THEIRS = `LearningNeed/desktop-theirs-${stamp}`;
  let driver: ReturnType<typeof drive>;
  let dataDir: string;
  let hub: string;
  let localToken: string;
  const tool = (method: string, path: string, body?: unknown) =>
    fetch(`${hub}/api/v1${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', 'Armature-User': DESIGNER, 'Armature-Local-Token': localToken },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });

  beforeAll(async () => {
    // The version the entry reads from tauri.conf.json, here one no release has.
    driver = drive({ version: '0.3.99' });
    dataDir = await dataFolder();
  });

  it('opens the data folder, and asks to connect before it starts a hub', async () => {
    expect(await driver.ask('connect', { remote: headerRemote.url, identity: { resolver: 'header' } })).toMatchObject({ status: 409, body: { error: 'not_opened' } });
    expect(await driver.ask('start', { dataDir })).toMatchObject({ status: 200, body: { started: false, needs: 'connect' } });
  });

  it('reads the remote’s profile, warning of header, and connects', async () => {
    const profile = await driver.ask('profile', { remote: `${headerRemote.url}/` });
    expect(profile).toMatchObject({ status: 200, body: { remote: headerRemote.url, identity: { resolver: 'header' }, compatible: true } });
    expect(profile.body?.warning).toContain('development arrangement');
    expect(await driver.ask('profile', { remote: 'http://127.0.0.1:9' })).toMatchObject({ status: 502, body: { error: 'remote_unreachable' } });

    // Connecting carries the profile confirmed; without it the core refuses, since it would otherwise keep whatever the second read said (C2).
    expect(await driver.ask('connect', { remote: headerRemote.url })).toMatchObject({ status: 400, body: { error: 'bad_request', field: 'identity' } });
    const connected = await driver.ask('connect', { remote: headerRemote.url, identity: profile.body!.identity, instance: profile.body!.instance });
    expect(connected).toMatchObject({ status: 200, body: { settings: { remote: headerRemote.url, identity: { resolver: 'header' } }, restart: false } });
    expect(await driver.ask('start', { dataDir })).toMatchObject({ status: 200, body: { started: false, needs: 'user' } });
    expect(await driver.ask('settings', { set: { remote: 'https://elsewhere.example.edu' } })).toMatchObject({ status: 400, body: { error: 'use_connect' } });
    expect(await driver.ask('settings', { set: { user: DESIGNER, port: await freePort() } })).toMatchObject({ status: 200, body: { settings: { user: DESIGNER } } });
  });

  it('reports the pairing key it drew at a start that then failed, at the start that succeeds (the 2026-11-09 review’s C8)', async () => {
    // The first launch finds the port taken: the token is drawn, the hub does not start, and the reply is a refusal.
    const port = ((await driver.ask('settings')).body!.settings as { port: number }).port;
    const squatter = createServer();
    await new Promise<void>((resolve) => squatter.listen(port, '127.0.0.1', resolve));
    try {
      expect(await driver.ask('start', { dataDir })).toMatchObject({ status: 409, body: { error: 'port_in_use', port } });
    } finally {
      await new Promise((resolve) => squatter.close(resolve));
    }
    // The next start carries no token either, so the one in force is reported: the hub enforces it, and the shell has never seen it.
    const started = await driver.ask('start', { dataDir });
    expect(started).toMatchObject({ status: 200, body: { started: true } });
    const drawn = started.body!.localToken as string;
    expect(drawn).toMatch(/^[0-9a-f]{64}$/);
    const url = started.body!.url as string;
    const write = (token: string) =>
      fetch(`${url}/api/v1/workspace`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Armature-User': DESIGNER, 'Armature-Local-Token': token }, body: JSON.stringify({}) });
    expect((await write('0'.repeat(64))).status).toBe(403);
    expect((await write(drawn)).status).not.toBe(403);
    expect((await driver.ask('stop')).status).toBe(200);
    // A start that carries the keychain's token is told nothing back: the shell already has it.
    const again = await driver.ask('start', { dataDir, localToken: drawn });
    expect(again.body!.localToken).toBeUndefined();
    expect((await driver.ask('stop')).status).toBe(200);
  });

  it('starts the hub, drawing a pairing key the shell keeps, with the action routes refused to tools', async () => {
    expect(await driver.ask('push', { workspace: WS })).toMatchObject({ status: 409, body: { error: 'not_started' } });
    const started = await driver.ask('start', { dataDir });
    expect(started).toMatchObject({ status: 200, body: { started: true, resolver: 'header', user: DESIGNER } });
    // The settings ride the reply of a hub that started too: the shell makes the login entry follow them at every start (0.1.4).
    expect(started.body!.settings).toEqual((await driver.ask('settings')).body!.settings);
    expect(started.body!.settings).toMatchObject({ user: DESIGNER, startAtLogin: false });
    hub = started.body!.url as string;
    localToken = started.body!.localToken as string;
    expect(localToken).toMatch(/^[0-9a-f]{64}$/);
    expect(existsSync(join(dataDir, 'workspaces', 'lock'))).toBe(true);
    // The served hub names the app it is part of (ADR-0094 decision 7).
    expect((await (await fetch(`${hub}/api/v1/discover`)).json()).release).toEqual({ product: 'Armature Desktop', version: '0.3.99' });
    expect(await driver.ask('start', { dataDir })).toMatchObject({ status: 409, body: { error: 'already_started' } });
    const refused = await tool('POST', `/workspace/${WS}/push`);
    expect(refused.status).toBe(403);
    expect(await refused.json()).toMatchObject({ reason: 'program_action' });
  });

  it('says whom the remote takes the identifier for, and the remote’s refusal of one it does not know, which is saved all the same (0.1.4)', async () => {
    expect(await driver.ask('whoAmI')).toMatchObject({ status: 200, body: { person: { externalId: DESIGNER } } });
    const known = (await driver.ask('whoAmI')).body!;
    expect(Object.keys(known)).toEqual(['person']);
    expect((known.person as { id: string }).id).toMatch(/^User\//);
    const stranger = `nobody-${stamp}@example.edu`;
    expect(await driver.ask('settings', { set: { user: stranger } })).toMatchObject({ status: 200, body: { settings: { user: stranger }, restart: true } });
    expect(await driver.ask('whoAmI')).toMatchObject({ status: 401, body: { error: 'unknown_user', remote: true } });
    expect(await driver.ask('settings', { set: { user: DESIGNER } })).toMatchObject({ status: 200, body: { settings: { user: DESIGNER } } });
    expect(await driver.ask('whoAmI')).toMatchObject({ status: 200, body: { person: { externalId: DESIGNER } } });
  });

  it('creates a workspace linked to this installation, which a tool writes to through the hub with the pairing key', async () => {
    // The installation's identifier was drawn at the first start and is kept; no request sets it. The computer's
    // name is the person's to give, read at each link with no restart (ADR-0072 decision 2).
    const kept = (await driver.ask('settings')).body!.settings as { installation: string; computerName?: string };
    expect(kept.installation).toMatch(/^[0-9a-f]{32}$/);
    expect(kept.computerName).toBeUndefined();
    expect(await driver.ask('settings', { set: { installation: 'a'.repeat(32) } })).toMatchObject({ status: 400, body: { error: 'bad_settings', field: 'installation' } });
    expect(await driver.ask('settings', { set: { computerName: 'two\nlines' } })).toMatchObject({ status: 400, body: { field: 'computerName' } });
    expect(await driver.ask('settings', { set: { computerName: 'Studio Mac' } })).toMatchObject({ status: 200, body: { restart: false } });
    const created = await driver.ask('create', { name: NAME });
    expect(created).toMatchObject({ status: 201, body: { branch: WS, ownerExternalId: DESIGNER, remote: headerRemote.url, from: 'main', link: kept.installation } });
    const there = (await createClient({ baseUrl: headerRemote.url, user: DESIGNER }).workspaces.get(WS)).data;
    expect(there).toMatchObject({ link: kept.installation, linkLabel: 'Studio Mac', parent: 'main' });
    expect((await driver.ask('workspaces')).body).toEqual([expect.objectContaining({ branch: WS })]);
    // What the pairing page shows a tool must send beside the value: under header, the identifier set.
    expect(await driver.ask('toolIdentity')).toMatchObject({ status: 200, body: { user: DESIGNER } });
    expect((await tool('PUT', `/documents/${MINE}?branch=${WS}`, { message: 'Mine', document: { label: 'mine', rationale: 'r' } })).status).toBe(200);
    expect(await driver.ask('status', { workspace: WS })).toMatchObject({ status: 200, body: { localCommits: 1, unpushed: 1 } });
    // The unpushed commit with its message, newest first, as the workspace page shows it.
    const commits = await driver.ask('commits', { workspace: WS, count: 5 });
    expect(commits).toMatchObject({ status: 200, body: { branch: WS } });
    expect((commits.body!.commits as Array<{ message: string }>)[0].message).toBe('Mine');
    expect(await driver.ask('commits', { workspace: WS, count: 0 })).toMatchObject({ status: 400, body: { field: 'count' } });
  });

  it('pushes, updates from main after it moved, opens a merge request, waits on the instance for a change and merges, each as the route answers', async () => {
    const pushed = await driver.ask('push', { workspace: WS });
    expect(pushed.status, JSON.stringify(pushed.body)).toBe(200);
    expect(pushed.body!.pushed).toHaveLength(1);

    const onMain = createClient({ baseUrl: headerRemote.url, user: DESIGNER });
    await onMain.documents.put('LearningNeed', THEIRS, { message: 'Work on main', document: { label: 'theirs', rationale: 'r' } });
    expect(await driver.ask('bringIn', { workspace: WS, message: 'Catch up' })).toMatchObject({ status: 200, body: { upToDate: false } });
    expect(await driver.ask('mergeRequest', { workspace: WS })).toMatchObject({ status: 200, body: { workspace: WS, parent: 'main', mayMerge: true } });
    expect(await driver.ask('openMergeRequest', { workspace: WS })).toMatchObject({ status: 400, body: { error: 'message_required' } });
    const opened = await driver.ask('openMergeRequest', { workspace: WS, message: 'Merge from the desktop' });
    expect(opened).toMatchObject({ status: 201, body: { request: { source: WS, target: 'main', status: 'Open' }, health: { mergeable: true } } });

    // The wait on the instance's event feed (ADR-0072 decision 7): a cursor at the present, then held until a commit
    // lands on the workspace's branch, its parent or main.
    const now = await driver.ask('awaitRemoteChange', { workspace: WS });
    expect(now).toMatchObject({ status: 200, body: { changed: false, cursor: expect.any(String) } });
    const waiting = driver.ask('awaitRemoteChange', { workspace: WS, cursor: now.body!.cursor });
    await onMain.documents.put('LearningNeed', `desktop-later-${stamp}`, { message: 'More on main', document: { label: 'later', rationale: 'r' } });
    expect(await waiting).toMatchObject({ status: 200, body: { changed: true, cursor: expect.any(String) } });
    expect(await driver.ask('awaitRemoteChange', { workspace: WS, cursor: 'no-such-cursor' })).toMatchObject({ status: 200, body: { changed: true } });

    const merged = await driver.ask('mergeMergeRequest', { workspace: WS });
    expect(merged.status, JSON.stringify(merged.body)).toBe(200);
    expect(merged.body).toMatchObject({ deleted: false, request: { status: 'Merged' } });
    expect((await onMain.documents.get('LearningNeed', MINE.split('/')[1])).data.label).toBe('mine');
    expect(await driver.ask('mergeRequest', { workspace: WS })).toMatchObject({ status: 200, body: { parent: 'main' } });
    expect((await driver.ask('mergeRequest', { workspace: WS })).body).not.toHaveProperty('request');
  });

  it("gates its push by the owner's checks.json, counting a run a tool posted to the served hub: one hub in two apps (ADR-0070 decision 8)", async () => {
    const GATED = `LearningNeed/desktop-gated-${stamp}`;
    const written = await tool('PUT', `/documents/${GATED}?branch=${WS}`, { message: 'Gated', document: { label: 'gated', rationale: 'r' } });
    expect(written.status).toBe(200);
    const head = ((await written.json()) as { commit: string }).commit;
    const checks = join(dataDir, 'workspaces', 'checks.json');
    await writeFile(checks, JSON.stringify({ requirements: [{ check: 'lint/mine', params: { strict: true } }] }));
    try {
      expect(await driver.ask('push', { workspace: WS })).toMatchObject({ status: 409, body: { error: 'checks_pending', pending: ['lint/mine'], commit: head } });
      // The tool reads what to run under from the hub it can reach, and reports there; the program's push counts it.
      const asked = (await (await tool('GET', `/checks/requirements?target=${WS}`)).json()) as { personal: Array<{ paramsHash: string }> };
      expect((await tool('POST', '/checks/runs', { check: 'lint/mine', branch: WS, commit: head, conclusion: 'fail', paramsHash: asked.personal[0].paramsHash })).status).toBe(201);
      expect(await driver.ask('push', { workspace: WS })).toMatchObject({ status: 422, body: { error: 'checks_failed' } });
      expect(await driver.ask('push', { workspace: WS, overrides: 'yes' })).toMatchObject({ status: 400, body: { error: 'bad_request' } });
      const pushed = await driver.ask('push', { workspace: WS, overrides: [{ check: 'lint/mine', reason: 'Known and harmless' }] });
      expect(pushed.status, JSON.stringify(pushed.body)).toBe(200);
      expect((pushed.body!.checks as Array<{ overridden?: { reason: string } }>)[0].overridden).toEqual({ reason: 'Known and harmless' });
      // No route writes the file: a tool with the pairing key cannot relax the gate.
      expect((await tool('PUT', '/workspace/checks', { requirements: [] })).status).toBe(404);
    } finally {
      await rm(checks, { force: true });
    }
  });

  it("tells a tool following the served hub's feed when the Settings page saves checks.json, at once, though nothing is committed (since 2026-11-25)", async () => {
    const file = join(dataDir, 'workspaces', 'checks.json');
    try {
      const { cursor } = (await (await tool('GET', '/events')).json()) as { cursor: string };
      const started = Date.now();
      const held = tool('GET', `/events?since=${cursor}&wait=20&types=requirement.changed`);
      await new Promise((resolve) => setTimeout(resolve, 200));
      expect(await driver.ask('checks', { set: { requirements: [{ check: 'lint/feed', params: { strict: true } }] } })).toMatchObject({ status: 200 });
      const answer = (await (await held).json()) as { events: unknown[] };
      expect(answer.events).toEqual([{ type: 'requirement.changed', personal: true, requirements: ['checks.json#lint/feed'] }]);
      expect(Date.now() - started).toBeLessThan(5_000);
    } finally {
      await rm(file, { force: true });
    }
  });

  it("reads and writes the owner's checks.json for the Settings page, by the hub's own check of it, and the next push is gated by what was written", async () => {
    const file = join(dataDir, 'workspaces', 'checks.json');
    try {
      expect(await driver.ask('checks')).toMatchObject({ status: 200, body: { file, requirements: [] } });
      // What the gate could not read is refused whole, every problem named, and nothing is written.
      const bad = await driver.ask('checks', { set: { requirements: [{ check: '', level: 'Sometimes' }, { check: 'lint/mine', reporter: 'User/x' }] } });
      expect(bad).toMatchObject({ status: 422, body: { error: 'personal_checks_invalid' } });
      expect((bad.body!.issues as Array<{ path: string }>).map((i) => i.path)).toEqual(['requirements[0].check', 'requirements[0].level', 'requirements[1].reporter']);
      expect(existsSync(file)).toBe(false);
      expect(await driver.ask('checks', { set: [] })).toMatchObject({ status: 400, body: { error: 'bad_request', field: 'set' } });
      expect(await driver.ask('checks', { set: {} })).toMatchObject({ status: 400, body: { error: 'bad_request', field: 'requirements' } });
      expect(await driver.ask('checks', { set: { requirements: [{ check: 'lint/mine' }, { check: 'lint/mine', level: 'Advisory' }] } })).toMatchObject({ status: 400, body: { error: 'bad_request', check: 'lint/mine' } });

      const set = await driver.ask('checks', { set: { requirements: [{ check: 'lint/mine', params: { strict: true }, branch: WS, rationale: 'Before anything leaves' }, { check: 'style/advice', level: 'Advisory' }] } });
      const written = [
        { check: 'lint/mine', branch: WS, level: 'Required', params: { strict: true }, status: 'Active', rationale: 'Before anything leaves' },
        { check: 'style/advice', level: 'Advisory', params: {}, status: 'Active' },
      ];
      expect(set.status).toBe(200);
      expect(set.body).toEqual({ file, requirements: written });
      expect(JSON.parse(await readFile(file, 'utf8'))).toEqual({ requirements: written });
      expect((await driver.ask('checks')).body).toEqual({ file, requirements: written });

      // The hub reads the file at the next push, with no restart.
      const GATED = `LearningNeed/desktop-edited-${stamp}`;
      expect((await tool('PUT', `/documents/${GATED}?branch=${WS}`, { message: 'Gated by the page', document: { label: 'gated', rationale: 'r' } })).status).toBe(200);
      expect(await driver.ask('push', { workspace: WS })).toMatchObject({ status: 409, body: { error: 'checks_pending', pending: ['lint/mine'] } });
      expect(await driver.ask('checks', { set: { requirements: [{ check: 'lint/mine', params: { strict: true }, branch: WS, status: 'Revoked' }] } })).toMatchObject({ status: 200 });
      expect((await driver.ask('push', { workspace: WS })).status).toBe(200);

      // A file written by hand that the gate cannot read is shown with its problems, and an empty list replaces it.
      await writeFile(file, '{ "requirements": [ { "check": 7 } ] }');
      const broken = await driver.ask('checks');
      expect(broken).toMatchObject({ status: 200, body: { file, requirements: [], invalid: { issues: [{ path: 'requirements[0].check' }] } } });
      expect((await driver.ask('checks', { set: { requirements: [] } })).body).toEqual({ file, requirements: [] });
    } finally {
      await rm(file, { force: true });
    }
  });

  it('answers a refusal as the route does, and a request it does not know', async () => {
    expect(await driver.ask('push', { workspace: 'nothing-here' })).toMatchObject({ status: 404, body: { error: 'not_found' } });
    expect(await driver.ask('push', {})).toMatchObject({ status: 400, body: { error: 'bad_request', field: 'workspace' } });
    expect(await driver.ask('signIn')).toMatchObject({ status: 409, body: { error: 'not_oidc' } });
    expect(await driver.ask('credential', { remote: headerRemote.url, refreshToken: 'r' })).toMatchObject({ status: 409, body: { error: 'not_oidc' } });
    // The remote stays while a workspace names it.
    const away = await driver.ask('profile', { remote: oidcRemote.url });
    expect(await driver.ask('connect', { remote: oidcRemote.url, identity: away.body!.identity, instance: away.body!.instance })).toMatchObject({ status: 409, body: { error: 'workspaces_exist', workspaces: [WS] } });
  });

  it("answers no request by a name every object has (the 2026-11-09 review's C10)", async () => {
    for (const type of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
      expect(await driver.ask(type), type).toMatchObject({ status: 400, body: { error: 'unknown_request' } });
    }
  });

  it('takes only an empty folder, or one that already holds a store, for the workspaces (C13)', async () => {
    // A folder with other programs' files in it, one of them named as the hub's own leftovers are.
    const used = await dataFolder();
    await writeFile(join(used, 'thesis.docx.4242.tmp'), 'not ours');
    await writeFile(join(used, 'notes.txt'), 'not ours');
    const refused = await driver.ask('settings', { set: { folder: used } });
    expect(refused).toMatchObject({ status: 409, body: { error: 'folder_in_use', field: 'folder', folder: used } });
    expect((await driver.ask('settings')).body!.settings).not.toHaveProperty('folder');
    expect(readdirSync(used).sort()).toEqual(['notes.txt', 'thesis.docx.4242.tmp']);
    // Empty, shown once by a file manager, not yet made, or already a store: each is taken, and given back here.
    const empty = await dataFolder();
    const shown = await dataFolder();
    await writeFile(join(shown, '.DS_Store'), '');
    await writeFile(join(shown, 'desktop.ini'), '');
    const store = await dataFolder();
    await writeFile(join(store, 'store.json'), '{}');
    await writeFile(join(store, 'lock'), '');
    for (const folder of [empty, shown, join(empty, 'not-yet-made'), store]) {
      expect((await driver.ask('settings', { set: { folder } })).status, folder).toBe(200);
      expect((await driver.ask('settings', { set: { folder: null } })).status).toBe(200);
    }
  });

  it('starts only once a stop has let the folder go: a stop and a start sent together leave a hub that holds its lock (C11)', async () => {
    const lock = join(dataDir, 'workspaces', 'lock');
    const [stopped, started] = await Promise.all([driver.ask('stop'), driver.ask('start', { dataDir, localToken })]);
    expect(stopped).toMatchObject({ status: 200, body: { stopped: true } });
    expect(started).toMatchObject({ status: 200, body: { started: true } });
    expect(existsSync(lock)).toBe(true);
    expect((await driver.ask('status', { workspace: WS })).status).toBe(200);
    // And two stops together are one stop.
    const [first, second] = await Promise.all([driver.ask('stop'), driver.ask('stop')]);
    expect([first.body, second.body]).toEqual([{ stopped: true }, { stopped: true }]);
    expect(existsSync(lock)).toBe(false);
    expect((await driver.ask('start', { dataDir, localToken })).status).toBe(200);
  });

  it('resets the pairing: the new token is the hub’s at once, the old one refused', async () => {
    const old = localToken;
    const reset = await driver.ask('resetPairing');
    localToken = reset.body!.localToken as string;
    expect(localToken).not.toBe(old);
    expect((await tool('PUT', `/documents/${MINE}?branch=${WS}`, { message: 'Again', document: { label: 'mine', rationale: 'again' } })).status).toBe(200);
    const stale = await fetch(`${hub}/api/v1/documents/${MINE}?branch=${WS}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Armature-User': DESIGNER, 'Armature-Local-Token': old },
      body: JSON.stringify({ message: 'Old', document: { label: 'mine', rationale: 'old' } }),
    });
    expect(stale.status).toBe(403);
  });

  it('stops, starts again with the kept token, and releases the lock when the input ends', async () => {
    expect(await driver.ask('stop')).toMatchObject({ status: 200, body: { stopped: true } });
    expect(existsSync(join(dataDir, 'workspaces', 'lock'))).toBe(false);
    const again = await driver.ask('start', { dataDir, localToken });
    expect(again.status).toBe(200);
    expect(again.body).not.toHaveProperty('localToken');
    expect((await driver.ask('status', { workspace: WS })).status).toBe(200);
    // Removed: refused while the pairing test's write is unpushed; pushed, the branch has work main lacks, so the remote keeps it.
    expect(await driver.ask('remove', { workspace: WS })).toMatchObject({ status: 409, body: { error: 'unpushed_commits' } });
    expect((await driver.ask('push', { workspace: WS })).status).toBe(200);
    // Kept on the instance, it stays as a workspace linked to no computer (ADR-0072 decision 4), and is listed as one.
    expect(await driver.ask('remove', { workspace: WS })).toMatchObject({ status: 200, body: { remote: 'kept', reason: 'unmerged', link: 'cleared' } });
    expect((await driver.ask('workspaces')).body).toEqual([]);
    expect((await driver.ask('elsewhere')).body).toMatchObject({ unlinked: [{ branch: WS, parent: 'main' }], linkedElsewhere: [] });

    // A discard (since 2026-11-12): the workspace linked again, a commit that will not be pushed, and the
    // removal that names it. The count is checked, the instance's branch is left as it is, and the folder
    // keeps what the workspace held under _discarded/.
    expect((await driver.ask('link', { workspace: WS })).status).toBe(201);
    expect((await driver.ask('elsewhere')).body).toMatchObject({ unlinked: [] });
    const written = await tool('PUT', `/documents/LearningNeed/discarded-${stamp}?branch=${WS}`, { message: 'Work that will not be pushed', document: { label: 'discarded', rationale: 'r' } });
    expect(written.status).toBe(200);
    for (const discard of [0, 1.5, '1']) {
      expect(await driver.ask('remove', { workspace: WS, discard }), String(discard)).toMatchObject({ status: 400, body: { error: 'bad_request', field: 'discard' } });
    }
    expect(await driver.ask('remove', { workspace: WS, discard: 2 })).toMatchObject({ status: 409, body: { error: 'discard_mismatch', stated: 2 } });
    const discarded = await driver.ask('remove', { workspace: WS, discard: 1 });
    expect(discarded).toMatchObject({ status: 200, body: { remote: 'untouched', link: 'cleared' } });
    const { setAside, commits } = (discarded.body as { discarded: { setAside: string; commits: string[] } }).discarded;
    expect(commits).toHaveLength(1);
    const aside = join(dataDir, 'workspaces', ...setAside.split('/'));
    expect(readdirSync(aside).sort()).toEqual(expect.arrayContaining(['commits', 'head.json', 'workspace.json']));
    expect(readdirSync(join(aside, 'commits'))).toContain(`${commits[0]}.json`);
    expect(existsSync(join(dataDir, 'workspaces', WS))).toBe(false);
    expect((await driver.ask('workspaces')).body).toEqual([]);
    driver.end();
    await driver.core.closed;
    expect(existsSync(join(dataDir, 'workspaces', 'lock'))).toBe(false);
  });
});

/**
 * A tool as the Tools list starts one (./tools.ts): it records its start, with the three variables and
 * whether the folder's lock is there, and the end of its input, with the same, in the file it is given.
 */
const PROBE = `
import { appendFileSync, existsSync } from 'node:fs';
const [out, lock] = process.argv.slice(2);
const record = (entry) => appendFileSync(out, JSON.stringify(entry) + '\\n');
const armature = Object.fromEntries(Object.entries(process.env).filter(([key]) => key.startsWith('ARMATURE_')));
record({ started: process.pid, armature, locked: existsSync(lock) });
process.stdin.on('end', () => {
  record({ ended: process.pid, locked: existsSync(lock) });
  process.exit(0);
});
process.stdin.resume();
`;

describe('the Tools list (docs/lint-plan.md §10, step 1; §16 for P1)', () => {
  const readRecords = (file: string) =>
    existsSync(file) ? readFile(file, 'utf8').then((text) => text.split('\n').filter(Boolean).map((line) => JSON.parse(line) as Record<string, unknown>)) : Promise.resolve([]);
  const until = async (condition: () => Promise<boolean> | boolean, what: string) => {
    const deadline = Date.now() + 10_000;
    while (!(await condition())) {
      if (Date.now() > deadline) throw new Error(`Timed out waiting for ${what}`);
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
  };

  it('starts a tool once the hub listens, with its address, the owner and the pairing key, and ends it before the lock is released', async () => {
    const driver = drive();
    const dataDir = await dataFolder();
    const port = await freePort();
    const script = join(dataDir, 'probe.mjs');
    const out = join(dataDir, 'probe.jsonl');
    const lock = join(dataDir, 'workspaces', 'lock');
    await writeFile(script, PROBE);
    await writeFile(join(dataDir, 'settings.json'), JSON.stringify({ remote: headerRemote.url, identity: { resolver: 'header' }, user: DESIGNER, port }));
    await writeFile(join(dataDir, 'tools.json'), JSON.stringify({ tools: [{ name: 'Probe', command: ['armature-node', script, out, lock] }] }));
    expect(await driver.ask('tools')).toMatchObject({ status: 409, body: { error: 'not_opened' } });

    const started = await driver.ask('start', { dataDir });
    expect(started).toMatchObject({ status: 200, body: { started: true } });
    await until(async () => (await readRecords(out)).length === 1, 'the tool to start');
    const [first] = await readRecords(out);
    expect(first).toMatchObject({
      armature: { ARMATURE_HUB_URL: started.body!.url, ARMATURE_USER: DESIGNER, ARMATURE_LOCAL_TOKEN: started.body!.localToken },
      locked: true,
    });
    // What a tool does with them: a write to the hub as the owner, the pairing key its authority, as a paired tool's.
    const write = await fetch(`${started.body!.url}/api/v1/workspace`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Armature-User': DESIGNER, 'Armature-Local-Token': String((first!.armature as Record<string, string>).ARMATURE_LOCAL_TOKEN) },
      body: JSON.stringify({}),
    });
    expect(write.status).not.toBe(403);
    const listed = await driver.ask('tools');
    expect(listed).toMatchObject({ status: 200, body: { file: join(dataDir, 'tools.json'), tools: [{ name: 'Probe', enabled: true, state: 'running', pid: first!.started, restarts: 0 }] } });
    expect(driver.events.some((m) => m.event === 'tools' && (m.tools as Array<{ state: string }>)[0]?.state === 'running')).toBe(true);
    expect(driver.events.some((m) => m.event === 'log' && m.tool === 'Probe' && String(m.line).startsWith('Probe started'))).toBe(true);

    // Stopped with the hub: its input closed while the lock was still held, and the lock released after.
    expect(await driver.ask('stop')).toMatchObject({ status: 200, body: { stopped: true } });
    expect((await readRecords(out))[1]).toEqual({ ended: first!.started, locked: true });
    expect(existsSync(lock)).toBe(false);
    expect((await driver.ask('tools')).body).toMatchObject({ tools: [{ name: 'Probe', state: 'stopped', endsWithInput: true }] });

    // Started again with the hub, and ended when the shell's pipe closes.
    expect((await driver.ask('start', { dataDir, localToken: started.body!.localToken })).status).toBe(200);
    await until(async () => (await readRecords(out)).length === 3, 'the second start');
    driver.end();
    await driver.core.closed;
    const all = await readRecords(out);
    expect(all).toHaveLength(4);
    expect(all[3]).toMatchObject({ ended: all[2]!.started, locked: true });
    expect(existsSync(lock)).toBe(false);
  });

  it('adds, stops, starts and removes a tool, keeping the list in its file, and refuses what it could not run', async () => {
    const driver = drive();
    const dataDir = await dataFolder();
    const port = await freePort();
    const script = join(dataDir, 'probe.mjs');
    const out = join(dataDir, 'probe.jsonl');
    await writeFile(script, PROBE);
    await writeFile(join(dataDir, 'settings.json'), JSON.stringify({ remote: headerRemote.url, identity: { resolver: 'header' }, user: DESIGNER, port }));
    expect((await driver.ask('start', { dataDir })).status).toBe(200);
    const file = join(dataDir, 'tools.json');
    const kept = async () => JSON.parse(await readFile(file, 'utf8')) as { tools: Array<Record<string, unknown>> };

    expect(await driver.ask('tools')).toEqual(expect.objectContaining({ status: 200, body: { file, tools: [] } }));
    expect(await driver.ask('addTool', { name: 'Lint', command: ['armature-lint', 'watch'] })).toMatchObject({ status: 400, body: { error: 'bad_tool', field: 'command' } });
    expect(await driver.ask('addTool', { name: '', command: ['armature-node'] })).toMatchObject({ status: 400, body: { error: 'bad_tool', field: 'name' } });
    // `enabled` is not the page's to send: an added tool runs.
    const added = await driver.ask('addTool', { name: 'Probe', command: ['armature-node', script, out, 'none'], enabled: false });
    expect(added).toMatchObject({ status: 200, body: { file, tools: [{ name: 'Probe', enabled: true }] } });
    expect((await kept()).tools).toEqual([{ name: 'Probe', command: ['armature-node', script, out, 'none'], enabled: true }]);
    await until(async () => (await readRecords(out)).length === 1, 'the added tool to start');
    expect(await driver.ask('addTool', { name: 'probe', command: ['armature-node'] })).toMatchObject({ status: 409, body: { error: 'tool_exists', name: 'probe' } });
    // Two changes sent together are made one after the other, so neither is lost (the review of 2026-11-26).
    const missing = join(dataDir, 'no-such-program');
    await Promise.all([driver.ask('addTool', { name: 'A', command: [missing] }), driver.ask('addTool', { name: 'B', command: [missing] })]);
    expect((await kept()).tools.map((tool) => tool.name)).toEqual(['Probe', 'A', 'B']);
    await Promise.all([driver.ask('removeTool', { name: 'A' }), driver.ask('removeTool', { name: 'B' })]);
    expect((await kept()).tools.map((tool) => tool.name)).toEqual(['Probe']);

    expect(await driver.ask('stopTool', { name: 'PROBE' })).toMatchObject({ status: 200, body: { tools: [{ name: 'Probe', enabled: false, state: 'stopped' }] } });
    expect((await readRecords(out))[1]).toMatchObject({ ended: expect.any(Number) });
    expect((await kept()).tools[0]).toMatchObject({ enabled: false });
    expect(await driver.ask('startTool', { name: 'Probe' })).toMatchObject({ status: 200, body: { tools: [{ name: 'Probe', enabled: true }] } });
    await until(async () => (await readRecords(out)).length === 3, 'the tool to start again');
    expect(await driver.ask('startTool', { name: 'Nothing' })).toMatchObject({ status: 404, body: { error: 'not_found', name: 'Nothing' } });
    expect(await driver.ask('removeTool', {})).toMatchObject({ status: 400, body: { error: 'bad_request', field: 'name' } });
    expect(await driver.ask('removeTool', { name: 'Probe' })).toMatchObject({ status: 200, body: { tools: [] } });
    expect((await readRecords(out))[3]).toMatchObject({ ended: expect.any(Number) });
    expect((await kept()).tools).toEqual([]);

    // A list edited by hand into something the core cannot read is said, and not changed, from the next start.
    expect((await driver.ask('stop')).status).toBe(200);
    await writeFile(file, '{ "tools": [ { "name": "Lint", "command": ["lint"] } ] }');
    expect((await driver.ask('start', { dataDir })).status).toBe(200);
    const faulty = await driver.ask('tools');
    expect(faulty.body).toMatchObject({ tools: [] });
    expect(String(faulty.body!.invalid)).toContain('full path');
    expect(driver.events.some((m) => m.event === 'log' && m.level === 'warn' && /no tool is started until then/.test(String(m.line)))).toBe(true);
    expect(await driver.ask('addTool', { name: 'Probe', command: ['armature-node', script] })).toMatchObject({ status: 409, body: { error: 'tools_file_invalid', file } });
    expect(await readFile(file, 'utf8')).toContain('"lint"');
    driver.end();
    await driver.core.closed;
  });

  it("registers a tool's agent on the instance as the owner, and this computer's copy of the users holds it at once (GitHub issue #172)", async () => {
    const driver = drive();
    const dataDir = await dataFolder();
    const port = await freePort();
    const agent = `agent:desk-tool/${stamp}`;
    await writeFile(join(dataDir, 'settings.json'), JSON.stringify({ remote: headerRemote.url, identity: { resolver: 'header' }, user: DESIGNER, port }));
    // A command that is not there: the tool need not run for its agent to be registered.
    await writeFile(join(dataDir, 'tools.json'), JSON.stringify({ tools: [{ name: 'Drafter', command: [join(dataDir, 'no-such-program')], enabled: false }] }));
    const started = await driver.ask('start', { dataDir });
    expect(started).toMatchObject({ status: 200, body: { started: true } });
    const agentsAt = async (url: string) => {
      const res = await fetch(`${url}/api/v1/users?kind=agent`, { headers: { 'Armature-User': DESIGNER, 'Armature-Local-Token': String(started.body!.localToken) } });
      const body = (await res.json()) as unknown;
      return Array.isArray(body) ? (body as Array<{ externalId: string; displayName: string }>).filter((u) => u.externalId === agent) : body;
    };
    // Before any contact with the instance this hub holds no copy at all, and so no agent.
    expect(await agentsAt(String(started.body!.url))).not.toEqual([expect.objectContaining({ externalId: agent })]);

    expect(await driver.ask('registerAgent', { name: 'Drafter', agent: 'quiver/drafter' })).toMatchObject({ status: 400, body: { error: 'bad_tool', field: 'agent' } });
    expect(await driver.ask('registerAgent', { name: 'Nobody', agent })).toMatchObject({ status: 404, body: { error: 'not_found', name: 'Nobody' } });
    const registered = await driver.ask('registerAgent', { name: 'drafter', agent, displayName: 'The drafter' });
    expect(registered).toMatchObject({ status: 200, body: { registered: { agent, state: 'now', mirror: 'refreshed' }, tools: [{ name: 'Drafter', agent }] } });
    expect(JSON.parse(await readFile(join(dataDir, 'tools.json'), 'utf8'))).toEqual({ tools: [{ name: 'Drafter', command: [join(dataDir, 'no-such-program')], enabled: false, agent }] });
    expect(await agentsAt(headerRemote.url)).toEqual([expect.objectContaining({ displayName: 'The drafter' })]);
    // This hub's copy, which identity resolves `Armature-Agent` against, holds it without a push.
    expect(await agentsAt(String(started.body!.url))).toEqual([expect.objectContaining({ displayName: 'The drafter' })]);

    // Registered already, by this app or anyone: taken as it is, and the copy refreshed all the same.
    expect(await driver.ask('registerAgent', { name: 'Drafter', agent })).toMatchObject({ status: 200, body: { registered: { agent, state: 'already', mirror: 'refreshed' } } });
    // With the hub paused, the instance is still asked; the copy waits for the next contact.
    expect((await driver.ask('stop')).status).toBe(200);
    expect(await driver.ask('registerAgent', { name: 'Drafter', agent })).toMatchObject({ status: 200, body: { registered: { state: 'already', mirror: 'later' } } });
    driver.end();
    await driver.core.closed;
  });
});

describe("a faulty settings file does not keep the program from starting (the 2026-11-09 review's C12)", () => {
  it('starts on what it could read, says the rest in the log, and keeps its folder to the person', async () => {
    const driver = drive();
    const dataDir = await dataFolder();
    if (process.platform !== 'win32') await chmod(dataDir, 0o755);
    await writeFile(join(dataDir, 'settings.json'), JSON.stringify({ port: 3190, layout: 'wide' }));
    const started = await driver.ask('start', { dataDir });
    expect(started).toMatchObject({ status: 200, body: { started: false, needs: 'connect', settings: { port: 3190 } } });
    expect(driver.events.some((m) => m.event === 'log' && m.level === 'warn' && /layout is not a setting/.test(String(m.line)))).toBe(true);
    if (process.platform !== 'win32') expect((await stat(dataDir)).mode & 0o777).toBe(0o700);
    driver.end();
    await driver.core.closed;

    const broken = drive();
    const other = await dataFolder();
    await writeFile(join(other, 'settings.json'), '{ "port": 31');
    expect(await broken.ask('start', { dataDir: other })).toMatchObject({ status: 200, body: { started: false, needs: 'connect' } });
    expect(readdirSync(other).some((name) => name.startsWith('settings.json.unreadable-'))).toBe(true);
    expect(broken.events.some((m) => m.event === 'log' && m.level === 'warn' && /moved to/.test(String(m.line)))).toBe(true);
    broken.end();
    await broken.core.closed;
  });
});

describe('a workspaces folder another hub holds is refused, and taken once it is let go (the 2026-11-09 review’s T5)', () => {
  it('answers folder_locked naming the folder, starts nothing, and starts once the lock is gone', async () => {
    const driver = drive();
    const dataDir = await dataFolder();
    try {
      expect((await driver.ask('start', { dataDir })).body).toMatchObject({ needs: 'connect' });
      const profile = await driver.ask('profile', { remote: headerRemote.url });
      expect((await driver.ask('connect', { remote: headerRemote.url, identity: profile.body!.identity, instance: profile.body!.instance })).status).toBe(200);
      expect((await driver.ask('settings', { set: { user: DESIGNER, port: await freePort() } })).status).toBe(200);
      // The lock as another program's hub leaves it: a live process that is not this one (this suite's parent).
      const folder = join(dataDir, 'workspaces');
      await mkdir(folder, { recursive: true });
      await writeFile(join(folder, 'lock'), `${JSON.stringify({ pid: process.ppid, since: new Date().toISOString() })}\n`);
      const refused = await driver.ask('start', { dataDir });
      expect(refused).toMatchObject({ status: 409, body: { error: 'folder_locked', folder } });
      expect(refused.body!.message).toContain(String(process.ppid));
      expect(driver.events.some((m) => m.event === 'hub' && m.state === 'running')).toBe(false);
      // The other hub stops and lets the folder go.
      await rm(join(folder, 'lock'));
      expect(await driver.ask('start', { dataDir })).toMatchObject({ status: 200, body: { started: true, folder } });
      expect(JSON.parse(await readFile(join(folder, 'lock'), 'utf8'))).toMatchObject({ pid: process.pid });
      expect((await driver.ask('stop')).status).toBe(200);
      expect(existsSync(join(folder, 'lock'))).toBe(false);
    } finally {
      driver.end();
      await driver.core.closed;
    }
  });
});

describe('a hub’s account of itself is checked against the address dialed (the 2026-11-09 review’s C1 and C2)', () => {
  const RELEASES = 'https://mossglenn.github.io/armature/install-desktop.html';
  const declares = (identity: Record<string, unknown>, instance: Record<string, unknown>) => ({ role: 'remote', versions: [CURRENT_REVISION], identity, instance, capabilities: {}, schema: {} });
  let driver: ReturnType<typeof drive>;
  let dataDir: string;
  const impostors: Array<{ close: () => Promise<void> }> = [];
  const hub = async (answers: Array<Record<string, unknown>>) => {
    const made = await impostor(answers);
    impostors.push(made);
    return made.url;
  };

  beforeAll(async () => {
    driver = drive();
    dataDir = await dataFolder();
    expect((await driver.ask('start', { dataDir })).body).toMatchObject({ needs: 'connect' });
  });

  afterAll(async () => {
    driver?.end();
    await driver?.core.closed;
    await Promise.all(impostors.map((i) => i.close()));
  });

  it('shows the address dialed, and warns when the hub declares the real instance’s address as its own', async () => {
    // The impostor declares the real instance's name, its address and its provider (C1's scenario); the program keeps the address it dialed.
    const hostile = await hub([declares(OIDC_IDENTITY, { name: 'Armature at Example University', api: oidcRemote.url, program: { releases: RELEASES } })]);
    const profile = await driver.ask('profile', { remote: hostile });
    expect(profile).toMatchObject({ status: 200, body: { remote: hostile, instance: { name: 'Armature at Example University', api: oidcRemote.url }, identity: OIDC_IDENTITY } });
    expect(profile.body!.warning).toContain(`The hub at ${hostile} says its address is ${oidcRemote.url}`);
    // The real remote declares no other address, so no warning.
    expect((await driver.ask('profile', { remote: oidcRemote.url })).body).not.toHaveProperty('warning');
  });

  it('is compatible with a remote that serves the revision its hub speaks to a remote, though not the one it serves (found at 0.2.1’s rehearsal)', async () => {
    const instance = { name: 'One revision behind', program: { releases: RELEASES } };
    const behind = await hub([{ ...declares({ resolver: 'header' }, instance), versions: [REMOTE_REVISION] }]);
    expect(await driver.ask('profile', { remote: behind })).toMatchObject({ status: 200, body: { revision: REMOTE_REVISION, versions: [REMOTE_REVISION], compatible: true } });
    const tooOld = await hub([{ ...declares({ resolver: 'header' }, instance), versions: ['2026-10-07'] }]);
    expect(await driver.ask('profile', { remote: tooOld })).toMatchObject({ status: 200, body: { revision: REMOTE_REVISION, compatible: false } });
  });

  it('refuses a profile the program cannot use, naming what is wrong', async () => {
    const broken = await hub([declares(OIDC_IDENTITY, { name: 'Broken', api: 'not an address', program: { releases: RELEASES } })]);
    expect(await driver.ask('profile', { remote: broken })).toMatchObject({ status: 400, body: { error: 'bad_profile', field: 'instance.api', remote: broken } });
  });

  it('refuses a hub it cannot connect to: a desktop hub, a signing-in remote with no client id, a resolver it does not know (the 2026-11-09 review’s T5)', async () => {
    const instance = { name: 'Elsewhere', program: { releases: RELEASES } };
    const desktop = await hub([{ ...declares({ resolver: 'header' }, instance), role: 'workspace' }]);
    expect(await driver.ask('profile', { remote: desktop })).toMatchObject({ status: 400, body: { error: 'not_a_remote', remote: desktop } });
    const noClient = await hub([declares({ resolver: 'oidc', issuer: ISSUER }, instance)]);
    expect(await driver.ask('profile', { remote: noClient })).toMatchObject({ status: 400, body: { error: 'no_client_id', remote: noClient } });
    const noIssuer = await hub([declares({ resolver: 'oidc', clientId: CLIENT_ID }, instance)]);
    expect(await driver.ask('profile', { remote: noIssuer })).toMatchObject({ status: 400, body: { error: 'no_client_id', remote: noIssuer } });
    const kerberos = await hub([declares({ resolver: 'kerberos' }, instance)]);
    const unknown = await driver.ask('profile', { remote: kerberos });
    expect(unknown).toMatchObject({ status: 400, body: { error: 'unknown_resolver', remote: kerberos } });
    expect(unknown.body!.message).toContain('kerberos');
  });

  it('refuses a signing-in remote over plain http off this machine, and takes the same hub over loopback (the 2026-11-09 review’s T5)', async () => {
    // A reserved name that is not loopback, carried to the impostor by the test's own fetch: the rule is read off the address dialed, never off where it resolved.
    const target = await hub([declares(OIDC_IDENTITY, { name: 'Armature at Example University', program: { releases: RELEASES } })]);
    const real = globalThis.fetch;
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = new URL(input instanceof Request ? input.url : String(input));
      return url.hostname === 'instance.example.test' ? real(`${target}${url.pathname}${url.search}`, init) : real(input, init);
    });
    try {
      const remote = 'http://instance.example.test';
      const refused = await driver.ask('profile', { remote });
      expect(refused).toMatchObject({ status: 400, body: { error: 'insecure_remote', remote } });
      expect(refused.body!.message).toContain('https');
      expect(spy.mock.calls.some(([input]) => String(input instanceof Request ? input.url : input).startsWith(`${remote}/api/v1/discover`))).toBe(true);
      // Nothing was kept: the refusal leaves the program unconnected.
      expect((await driver.ask('settings')).body!.settings).not.toHaveProperty('remote', remote);
    } finally {
      spy.mockRestore();
    }
    expect(await driver.ask('profile', { remote: target })).toMatchObject({ status: 200, body: { remote: target, identity: OIDC_IDENTITY } });
  });

  it('connects only to the profile confirmed: a hub that answers the second read differently is refused and nothing is kept', async () => {
    const instance = { name: 'Armature at Example University', program: { releases: RELEASES } };
    const flipping = await hub([declares(OIDC_IDENTITY, instance), declares({ ...OIDC_IDENTITY, issuer: 'https://login.attacker.example/realms/armature' }, instance)]);
    const profile = await driver.ask('profile', { remote: flipping });
    expect(profile).toMatchObject({ status: 200, body: { identity: OIDC_IDENTITY } });
    const refused = await driver.ask('connect', { remote: flipping, identity: profile.body!.identity, instance: profile.body!.instance });
    expect(refused).toMatchObject({
      status: 409,
      body: { error: 'profile_changed', remote: flipping, confirmed: { identity: OIDC_IDENTITY }, found: { identity: { issuer: 'https://login.attacker.example/realms/armature' } } },
    });
    expect((await driver.ask('start', { dataDir })).body).toMatchObject({ started: false, needs: 'connect' });

    // A hub answering alike is connected, and the start reply names the issuer for the sign-in page.
    const steady = await hub([declares(OIDC_IDENTITY, instance)]);
    const read = await driver.ask('profile', { remote: steady });
    expect(await driver.ask('connect', { remote: steady, identity: read.body!.identity, instance: read.body!.instance })).toMatchObject({ status: 200, body: { settings: { remote: steady } } });
    expect((await driver.ask('settings', { set: { port: await freePort() } })).status).toBe(200);
    expect(await driver.ask('start', { dataDir })).toMatchObject({ status: 200, body: { started: true, resolver: 'oidc', issuer: ISSUER } });
    expect(await driver.ask('stop')).toMatchObject({ status: 200 });
  });
});

describe('the sign-in and a push through the token source, against a remote under oidc', () => {
  const NAME = `desk-oidc-${stamp}`;
  const WS = `${handleOf(OWNER)}_${NAME}`;
  const NEED = `LearningNeed/desktop-oidc-${stamp}`;
  let clock = Date.now();
  const exchanges: URLSearchParams[] = [];
  const revocations: URLSearchParams[] = [];
  let refreshes = 0;
  /** Set by a test: the computer is offline of the identity provider. */
  let issuerDown = false;
  /** The identity provider: its metadata, and a token endpoint issuing the owner's tokens, rotating the refresh token on each refresh. */
  const issuer: FetchLike = async (input, init) => {
    const url = String(input);
    if (issuerDown) throw new TypeError(`fetch failed: ${url}`);
    if (url === `${ISSUER}/.well-known/openid-configuration`) {
      return Response.json({ issuer: ISSUER, authorization_endpoint: `${ISSUER}/auth`, token_endpoint: `${ISSUER}/token`, revocation_endpoint: `${ISSUER}/revoke` });
    }
    if (url === `${ISSUER}/revoke`) {
      revocations.push(new URLSearchParams(String(init?.body)));
      return new Response(null, { status: 200 });
    }
    if (url === `${ISSUER}/token`) {
      const body = new URLSearchParams(String(init?.body));
      exchanges.push(body);
      if (body.get('grant_type') === 'authorization_code') return Response.json({ access_token: await signed(OWNER), expires_in: 300, refresh_token: 'refresh-0' });
      if (body.get('grant_type') === 'refresh_token' && body.get('refresh_token') === `refresh-${refreshes}`) {
        refreshes += 1;
        return Response.json({ access_token: await signed(OWNER), expires_in: 300, refresh_token: `refresh-${refreshes}` });
      }
      return Response.json({ error: 'invalid_grant' }, { status: 400 });
    }
    throw new TypeError(`fetch failed: ${url}`);
  };
  let driver: ReturnType<typeof drive>;
  let dataDir: string;
  let hub: string;
  let localToken: string;

  beforeAll(async () => {
    driver = drive({ fetch: issuer, now: () => clock });
    dataDir = await dataFolder();
    expect((await driver.ask('start', { dataDir })).body).toMatchObject({ needs: 'connect' });
    // An identifier kept for a remote under header is dropped on connecting to one that signs people in.
    expect((await driver.ask('connect', { remote: headerRemote.url, identity: { resolver: 'header' }, instance: (await driver.ask('profile', { remote: headerRemote.url })).body!.instance })).status).toBe(200);
    expect((await driver.ask('settings', { set: { user: DESIGNER } })).body).toMatchObject({ settings: { user: DESIGNER } });
    const connected = await driver.ask('connect', { remote: oidcRemote.url, identity: OIDC_IDENTITY, instance: (await driver.ask('profile', { remote: oidcRemote.url })).body!.instance });
    expect(connected).toMatchObject({ status: 200, body: { settings: { identity: { resolver: 'oidc', issuer: ISSUER, clientId: CLIENT_ID } } } });
    expect(connected.body!.settings).not.toHaveProperty('user');
    expect((await driver.ask('settings', { set: { port: await freePort() } })).status).toBe(200);
  });

  afterAll(async () => {
    driver?.end();
    await driver?.core.closed;
  });

  it('starts offline of the issuer, signed out, and says so when the remote is needed', async () => {
    const started = await driver.ask('start', { dataDir });
    // The issuer and the client id come with the reply: the shell keeps the sign-in under the remote and both (C6).
    expect(started).toMatchObject({ status: 200, body: { started: true, resolver: 'oidc', signedIn: false, issuer: ISSUER, clientId: CLIENT_ID } });
    hub = started.body!.url as string;
    localToken = started.body!.localToken as string;
    expect(exchanges).toHaveLength(0);
    expect(await driver.ask('create', { name: NAME })).toMatchObject({ status: 401, body: { error: 'signed_out' } });
    expect(await driver.ask('toolIdentity')).toMatchObject({ status: 401, body: { error: 'signed_out' } });
  });

  it('signs in: the browser opened at the provider, the refresh token sent for the keychain, the person the remote resolves', async () => {
    const reply = driver.ask('signIn');
    const open = await driver.event((m) => m.event === 'open');
    const authorize = new URL(open.url as string);
    expect(authorize.searchParams.get('client_id')).toBe(CLIENT_ID);
    // The person signs in at the provider, which redirects to the program's loopback listener.
    const callback = new URL(authorize.searchParams.get('redirect_uri')!);
    callback.search = new URLSearchParams({ code: 'a-code', state: authorize.searchParams.get('state')! }).toString();
    expect((await fetch(callback)).status).toBe(200);
    expect(await reply).toMatchObject({ status: 200, body: { signedIn: true, staysSignedIn: true, person: { id: ownerId, externalId: OWNER } } });
    expect(driver.events.filter((m) => m.event === 'credential').map((m) => m.refreshToken)).toEqual(['refresh-0']);
    // Under oidc a tool sends the remote's externalId for the person, the provider's sub, which only the pairing page shows.
    expect(await driver.ask('toolIdentity')).toMatchObject({ status: 200, body: { user: OWNER } });
  });

  it('creates the workspace and pushes as the token’s subject: the remote records the owner as author', async () => {
    expect(await driver.ask('create', { name: NAME })).toMatchObject({ status: 201, body: { branch: WS, owner: ownerId } });
    const written = await fetch(`${hub}/api/v1/documents?branch=${WS}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Armature-User': OWNER, 'Armature-Local-Token': localToken },
      body: JSON.stringify({ message: 'Work done offline', documents: [{ '@type': 'LearningNeed', '@id': NEED, label: 'A need', rationale: 'r' }] }),
    });
    expect(written.status).toBe(200);
    const pushed = await driver.ask('push', { workspace: WS });
    expect(pushed.status, JSON.stringify(pushed.body)).toBe(200);
    const history = await fetch(`${oidcRemote.url}/api/v1/documents/${NEED}/history?branch=${WS}`, { headers: { Authorization: `Bearer ${await signed(OWNER)}` } });
    expect(((await history.json()) as { entries: Array<{ author: string }> }).entries[0].author).toBe(ownerId);
  });

  it('refreshes near expiry and hands the rotated refresh token to the shell', async () => {
    clock += 300_000;
    expect((await driver.ask('status', { workspace: WS })).body).toMatchObject({ remote: { moved: false } });
    expect(exchanges.at(-1)?.get('grant_type')).toBe('refresh_token');
    expect(driver.events.filter((m) => m.event === 'credential').map((m) => m.refreshToken)).toEqual(['refresh-0', 'refresh-1']);
  });

  it('starts again from the keychain’s refresh token alone, with no sign-in', async () => {
    // The program quits and starts again: a new core, which holds nothing but what the shell sends.
    driver.end();
    await driver.core.closed;
    driver = drive({ fetch: issuer, now: () => clock });
    expect((await driver.ask('start', { dataDir, localToken, refreshToken: 'refresh-1' })).body).toMatchObject({ started: true, signedIn: true });
    expect((await driver.ask('push', { workspace: WS })).status).toBe(200);
    expect(driver.events.filter((m) => m.event === 'credential').map((m) => m.refreshToken)).toEqual(['refresh-2']);
  });

  it('takes the keychain’s refresh token after start, for the remote the settings name only', async () => {
    // As the shell does: start, learn the remote from the reply, then send the token the keychain keeps for it.
    driver.end();
    await driver.core.closed;
    driver = drive({ fetch: issuer, now: () => clock });
    const started = await driver.ask('start', { dataDir, localToken });
    expect(started.body).toMatchObject({ started: true, remote: oidcRemote.url, signedIn: false });
    const kept = { issuer: ISSUER, clientId: CLIENT_ID, refreshToken: `refresh-${refreshes}` };
    expect(await driver.ask('credential', { ...kept, remote: 'https://other.example.edu' })).toMatchObject({
      status: 409,
      body: { error: 'other_remote', remote: oidcRemote.url },
    });
    // A token another provider issued, or issued to another client, is not sent to the one the settings name (C6):
    // the settings are a plain file, and a remote may change the provider its profile names.
    const before = exchanges.length;
    expect(await driver.ask('credential', { ...kept, remote: oidcRemote.url, issuer: 'https://login.example.net/realms/armature' })).toMatchObject({
      status: 409,
      body: { error: 'other_issuer', issuer: ISSUER, clientId: CLIENT_ID },
    });
    expect(await driver.ask('credential', { ...kept, remote: oidcRemote.url, clientId: 'another-client' })).toMatchObject({ status: 409, body: { error: 'other_issuer' } });
    expect(await driver.ask('credential', { remote: oidcRemote.url, refreshToken: kept.refreshToken })).toMatchObject({ status: 400, body: { error: 'bad_request', field: 'issuer' } });
    expect(await driver.ask('push', { workspace: WS })).toMatchObject({ status: 401, body: { error: 'signed_out' } });
    expect(exchanges).toHaveLength(before);
    expect(await driver.ask('credential', { ...kept, remote: `${oidcRemote.url}/`, issuer: `${ISSUER}/` })).toMatchObject({ status: 200, body: { signedIn: true } });
    expect((await driver.ask('push', { workspace: WS })).status).toBe(200);
    // Who the remote says the kept sign-in is, for a sign-in page opened after it (the 2026-11-09 review's P8).
    expect(await driver.ask('whoAmI')).toMatchObject({ status: 200, body: { signedIn: true, person: { id: ownerId, externalId: OWNER }, staysSignedIn: true } });
  });

  it('holds a start’s tools until the shell’s word on the credential, and with none kept waits quietly for the sign-in (0.2.1’s rehearsal)', async () => {
    driver.end();
    await driver.core.closed;
    driver = drive({ fetch: issuer, now: () => clock });
    const script = join(dataDir, 'probe.mjs');
    const out = join(dataDir, 'probe-oidc.jsonl');
    await writeFile(script, PROBE);
    await writeFile(join(dataDir, 'tools.json'), JSON.stringify({ tools: [{ name: 'Probe', command: ['armature-node', script, out, 'none'] }] }));
    const probeLines = () => driver.events.filter((m) => m.event === 'log' && m.tool === 'Probe');
    expect((await driver.ask('start', { dataDir, localToken })).body).toMatchObject({ started: true, signedIn: false });
    // The shell is still reading the keychain: the tool is not launched, so it neither asks for the owner nor says anything.
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect((await driver.ask('tools')).body).toMatchObject({ tools: [{ name: 'Probe', state: 'stopped' }] });
    expect(probeLines()).toEqual([]);
    // The keychain kept nothing: the tool waits for the sign-in, said once at info, with no timer.
    const binding = { remote: oidcRemote.url, issuer: ISSUER, clientId: CLIENT_ID };
    expect(await driver.ask('credential', binding)).toMatchObject({ status: 200, body: { signedIn: false } });
    await vi.waitFor(async () => expect((await driver.ask('tools')).body).toMatchObject({ tools: [{ name: 'Probe', state: 'waiting', restarts: 0 }] }));
    expect(probeLines().map((m) => [m.level, m.line])).toEqual([['info', expect.stringMatching(/^Probe starts when you sign in \(The app is not signed in to /)]]);
    // The refresh token arrives after all (a keychain unlocked late, say): the tool starts as the owner the remote names.
    expect(await driver.ask('credential', { ...binding, refreshToken: `refresh-${refreshes}` })).toMatchObject({ status: 200, body: { signedIn: true } });
    await vi.waitFor(async () => expect(existsSync(out) && (await readFile(out, 'utf8')).includes(OWNER)).toBe(true), { timeout: 10_000 });
    expect(probeLines().some((m) => m.level === 'warn')).toBe(false);
    expect((await driver.ask('removeTool', { name: 'Probe' })).status).toBe(200);
  });

  it('is signed out by a refused refresh and by signOut, each 401 signed_out at the next remote action', async () => {
    expect((await driver.ask('stop')).status).toBe(200);
    expect((await driver.ask('start', { dataDir, localToken, refreshToken: 'revoked' })).status).toBe(200);
    expect(await driver.ask('push', { workspace: WS })).toMatchObject({ status: 401, body: { error: 'signed_out' } });
    expect(driver.events.some((m) => m.event === 'signedOut' && m.reason === 'invalid_grant')).toBe(true);

    expect((await driver.ask('stop')).status).toBe(200);
    expect((await driver.ask('start', { dataDir, localToken, refreshToken: `refresh-${refreshes}` })).status).toBe(200);
    const kept = `refresh-${refreshes}`;
    expect(revocations).toEqual([]);
    expect((await driver.ask('signOut')).body).toEqual({ signedOut: true });
    expect(await driver.ask('push', { workspace: WS })).toMatchObject({ status: 401, body: { error: 'signed_out' } });
    // The provider is told the kept sign-in is no longer wanted (RFC 7009; the 2026-11-09 review's C18), once,
    // and a sign-out with nothing kept tells it nothing.
    await vi.waitFor(() => expect(revocations).toHaveLength(1));
    expect(Object.fromEntries(revocations[0])).toEqual({ token: kept, token_type_hint: 'refresh_token', client_id: CLIENT_ID });
    await driver.event((m) => m.event === 'log' && /has ended the kept sign-in/.test(String(m.line)));
    expect((await driver.ask('signOut')).body).toEqual({ signedOut: true });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(revocations).toHaveLength(1);
    // Reads of the workspace stay local and need no sign-in.
    expect((await driver.ask('workspaces')).status).toBe(200);
  });

  it('removes a workspace from this computer without the instance: a discard signed out and offline, and either way once the registration is ended (ADR-0065 decision 6, note of 2026-12-14)', async () => {
    const restart = async () => {
      expect((await driver.ask('stop')).status).toBe(200);
      expect((await driver.ask('start', { dataDir, localToken, refreshToken: `refresh-${refreshes}` })).body).toMatchObject({ started: true });
    };
    const write = async (branch: string) => {
      const written = await fetch(`${hub}/api/v1/documents?branch=${branch}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Armature-User': OWNER, 'Armature-Local-Token': localToken },
        body: JSON.stringify({ message: 'Never to be pushed', documents: [{ '@type': 'LearningNeed', label: 'A need', rationale: 'r' }] }),
      });
      expect(written.status).toBe(200);
    };
    const asOperator = async (method: string, path: string, body?: unknown) => {
      const res = await fetch(`${headerRemote.url}/api/v1/users/${ownerId.split('/')[1]}${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', 'Armature-User': DESIGNER },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      expect(res.status, path).toBe(200);
      return (await res.json()) as { shown?: string };
    };
    const here = async () => ((await driver.ask('workspaces')).body as unknown as Array<{ branch: string }>).map((w) => w.branch);
    const asideOf = (body: unknown) => join(dataDir, 'workspaces', ...(body as { discarded: { setAside: string } }).discarded.setAside.split('/'));

    await restart();
    const [OFFLINE, ENDED, ENDED_UNPUSHED] = ['offline', 'ended', 'unpushed'].map((name) => `${WS}-${name}`);
    for (const name of ['offline', 'ended', 'unpushed']) expect((await driver.ask('create', { name: `${NAME}-${name}` })).status).toBe(201);

    // Signed out: the discard goes ahead, the link left for the owner; a removal, which tells the instance, asks for the sign-in.
    await write(WS);
    expect((await driver.ask('signOut')).status).toBe(200);
    expect(await driver.ask('remove', { workspace: ENDED })).toMatchObject({ status: 401, body: { error: 'signed_out' } });
    const signedOut = await driver.ask('remove', { workspace: WS, discard: 1 });
    expect(signedOut, JSON.stringify(signedOut.body)).toMatchObject({ status: 200, body: { remote: 'untouched', link: 'kept', discarded: { commits: [expect.any(String)] } } });

    // Started offline of the provider, with a sign-in kept that cannot be used.
    await write(OFFLINE);
    issuerDown = true;
    try {
      await restart();
      const offline = await driver.ask('remove', { workspace: OFFLINE, discard: 1 });
      expect(offline, JSON.stringify(offline.body)).toMatchObject({ status: 200, body: { remote: 'untouched', link: 'kept' } });
    } finally {
      issuerDown = false;
    }

    // The registration ended, the app started since: nothing unpushed, the copy here goes and its files are set aside.
    await write(ENDED_UNPUSHED);
    await asOperator('POST', '/end', { message: 'Their registration ended' });
    try {
      await restart();
      expect(await driver.ask('remove', { workspace: ENDED_UNPUSHED })).toMatchObject({ status: 409, body: { error: 'unpushed_commits' } });
      expect(await driver.ask('remove', { workspace: ENDED_UNPUSHED, discard: 1 })).toMatchObject({ status: 200, body: { remote: 'untouched', link: 'kept' } });
      const ended = await driver.ask('remove', { workspace: ENDED });
      expect(ended, JSON.stringify(ended.body)).toMatchObject({ status: 200, body: { remote: 'untouched', reason: 'registration_ended', discarded: { commits: [] } } });
      expect(readdirSync(asideOf(ended.body))).toContain('workspace.json');
      expect(existsSync(join(dataDir, 'workspaces', ENDED))).toBe(false);
      expect(await here()).toEqual([]);
    } finally {
      const { shown } = await asOperator('GET', '/registration');
      await asOperator('POST', '/restore', { message: 'Restored', grants: 'affirm', shown });
    }
    // Nothing changed on the instance: every branch is there, still linked to this computer.
    for (const branch of [WS, OFFLINE, ENDED, ENDED_UNPUSHED]) {
      const record = await fetch(`${oidcRemote.url}/api/v1/workspaces/${branch}`, { headers: { Authorization: `Bearer ${await signed(OWNER)}` } });
      expect([branch, record.status]).toEqual([branch, 200]);
      expect((await record.json()) as object).toHaveProperty('link');
    }
    expect((await driver.ask('signOut')).status).toBe(200);
  });

  it('cancels a sign-in that waits on the browser, and nothing else (the 2026-11-09 review’s P8)', async () => {
    // Signed out by the test before: no one to name, and nothing waiting to cancel.
    expect(await driver.ask('whoAmI')).toMatchObject({ status: 401, body: { error: 'signed_out' } });
    expect(await driver.ask('cancelSignIn')).toMatchObject({ status: 200, body: { cancelled: false } });
    const seen = driver.events.length;
    const waiting = driver.ask('signIn');
    await driver.event((m) => m.event === 'open' && driver.events.indexOf(m) >= seen);
    // A second attempt meanwhile is told one is waiting; the cancel ends the first, and a new one can begin.
    expect(await driver.ask('signIn')).toMatchObject({ status: 409, body: { error: 'sign_in_in_progress' } });
    expect(await driver.ask('cancelSignIn')).toMatchObject({ status: 200, body: { cancelled: true } });
    expect(await waiting).toMatchObject({ status: 409, body: { error: 'sign_in_cancelled' } });
    expect(await driver.ask('cancelSignIn')).toMatchObject({ status: 200, body: { cancelled: false } });
    // The hub was not stopped by it.
    expect((await driver.ask('workspaces')).status).toBe(200);
  });

  it('stops at once when the shell goes while a sign-in waits on the browser, releasing the folder (the 2026-11-09 review’s C3)', async () => {
    const lock = join(dataDir, 'workspaces', 'lock');
    expect(existsSync(lock)).toBe(true);
    const seen = driver.events.length;
    const waiting = driver.ask('signIn');
    await driver.event((m) => m.event === 'open' && driver.events.indexOf(m) >= seen);
    const ended = Date.now();
    driver.end();
    expect(await waiting).toMatchObject({ status: 409, body: { error: 'sign_in_cancelled' } });
    await driver.core.closed;
    // The sign-in would have waited five minutes; the core is closed and the lock released within moments.
    expect(Date.now() - ended).toBeLessThan(3000);
    expect(existsSync(lock)).toBe(false);
  });
});

/**
 * The fake core the pages are tested against (desktop/src/lib/fakeCore.ts) answers as the core does
 * (the 2026-11-09 review's P15 and D8, the both-answer-alike test, as filestore/contract.test.ts
 * holds the two stores to each other): one script of requests sent to each, compared by status,
 * by the refusal's code and field, and by the keys of a success's body. The fake is a model, so
 * values differ (its commits and paths are invented); what a page reads is the shape and the code,
 * and those may not drift. A difference here is fixed in the fake, or, when the fake was right
 * about what a page needs, in the core.
 *
 * The fake is browser code, loaded here by a path the type-check does not follow (its neighbor
 * imports the Tauri API, which only the shell's own install has); at run time it needs `window`
 * for its test hooks alone.
 */
describe('the fake core answers as the core does (the 2026-11-09 review’s D8)', () => {
  const NAME = `alike-${stamp}`;
  const WS = `${handleOf(DESIGNER)}_${NAME}`;
  let driver: ReturnType<typeof drive>;
  let fake: { request: (type: string, fields?: Record<string, unknown>) => Promise<{ status: number; body: unknown }> };

  beforeAll(async () => {
    driver = drive();
    const dataDir = await dataFolder();
    await driver.ask('start', { dataDir });
    const profile = await driver.ask('profile', { remote: headerRemote.url });
    await driver.ask('connect', { remote: headerRemote.url, identity: profile.body!.identity, instance: profile.body!.instance });
    await driver.ask('settings', { set: { user: DESIGNER, port: await freePort() } });
    expect((await driver.ask('start', { dataDir })).body).toMatchObject({ started: true });

    (globalThis as { window?: unknown }).window ??= {};
    const path = new URL('../../../desktop/src/lib/fakeCore.ts', import.meta.url).pathname;
    fake = ((await import(/* @vite-ignore */ path)) as { fakeCore: (scenario: string) => typeof fake }).fakeCore('header');
  });

  afterAll(async () => {
    driver?.end();
    await driver?.core.closed;
  });

  /** What a page reads of an answer: the status, a refusal's code and field, a success's keys (an array's, those of its first entry). */
  const shape = (answer: { status?: number; body?: unknown }, ignore: string[] = []) => {
    const body = answer.body as Record<string, unknown> | unknown[] | null;
    if ((answer.status ?? 0) >= 300) {
      const refusal = (body ?? {}) as Record<string, unknown>;
      return { status: answer.status, error: refusal.error, ...(refusal.field !== undefined ? { field: refusal.field } : {}) };
    }
    const keysOf = (value: unknown) => (value !== null && typeof value === 'object' ? Object.keys(value).filter((k) => !ignore.includes(k)).sort() : typeof value);
    return { status: answer.status, keys: Array.isArray(body) ? ['[]', ...(body.length ? [keysOf(body[0])].flat() : [])] : keysOf(body) };
  };

  // Each step: the request, its fields, and the keys that are one side's own (named with the reason).
  const script: Array<[string, Record<string, unknown>?, string[]?]> = [
    ['profile', { remote: 'not an address' }],
    ['profile', { remote: 'http://127.0.0.1:9' }],
    ['settings'],
    ['settings', { set: { port: 70000 } }],
    ['settings', { set: { snapshots: -1 } }],
    ['settings', { set: { folder: 'relative/path' } }],
    ['settings', { set: { remote: 'https://elsewhere.example.edu' } }],
    ['connect', { remote: 'http://127.0.0.1:9', identity: { resolver: 'header' } }],
    ['connect', { remote: 'http://127.0.0.1:9' }],
    ['signIn'],
    ['whoAmI'],
    ['cancelSignIn'],
    ['toolIdentity'],
    ['checks'],
    ['checks', { set: { requirements: 'none' } }],
    ['checks', { set: { requirements: [{ check: '' }] } }],
    ['checks', { set: { requirements: [{ check: 'lint/mine' }, { check: 'lint/mine' }] } }],
    ['checks', { set: { requirements: [{ check: 'lint/mine', level: 'Advisory' }] } }],
    ['checks', { set: { requirements: [] } }],
    // The Tools list: a program that is not there is still listed (its row says it could not start), and each refusal is the core's.
    ['tools'],
    ['addTool', { name: '', command: [] }],
    ['addTool', { name: 'Probe', command: [] }],
    ['addTool', { name: 'Probe', command: ['probe', 'watch'] }],
    ['addTool', { name: 'Probe', command: ['/nonexistent/armature-probe', 'watch'] }],
    ['addTool', { name: 'probe', command: ['/nonexistent/armature-probe'] }],
    // A tool's agent (GitHub issue #172): the tool named first, then the agent's ID; registered on the instance, then registered already.
    ['registerAgent', {}],
    ['registerAgent', { name: 'Nothing', agent: `agent:alike/${stamp}` }],
    ['registerAgent', { name: 'Probe', agent: 'alike' }],
    ['registerAgent', { name: 'Probe', agent: `agent:alike/${stamp}` }],
    ['registerAgent', { name: 'Probe', agent: `agent:alike/${stamp}` }],
    ['stopTool', { name: 'Probe' }],
    ['startTool', { name: 'Probe' }],
    ['startTool', { name: 'Nothing' }],
    ['stopTool', {}],
    ['removeTool', { name: 'Probe' }],
    ['removeTool', { name: 'Probe' }],
    ['status', { workspace: 'nothing-here' }],
    ['push', { workspace: 'nothing-here' }],
    ['bringIn', { workspace: 'nothing-here' }],
    ['link', { workspace: 'nothing-here' }],
    ['unlink', { workspace: 'nothing-here' }],
    ['unlink', { workspace: 'nothing-here', elsewhere: true }],
    ['unlink', { workspace: 'nothing-here', elsewhere: 'yes' }],
    ['mergeRequest', { workspace: 'nothing-here' }],
    ['openMergeRequest', { workspace: 'nothing-here', message: 'x' }],
    ['mergeMergeRequest', { workspace: 'nothing-here' }],
    ['closeMergeRequest', { workspace: 'nothing-here' }],
    ['awaitRemoteChange', { workspace: 'nothing-here' }],
    ['elsewhere'],
    ['remove', { workspace: 'nothing-here' }],
    ['create', { name: 'not a name' }],
    ['create', { name: NAME }],
    ['create', { name: NAME }],
    ['workspaces'],
    // `head`: absent from the fake only when a workspace has no commit at all, which the real clone always has.
    ['status', { workspace: WS }],
    ['commits', { workspace: WS, count: 5 }],
    ['push', { workspace: WS }],
    ['push', { workspace: WS, overrides: 'yes' }],
    ['bringIn', { workspace: WS }],
    // The merge request, from none to opened, read, waited on and closed; a workspace with nothing of its own has nothing to merge.
    ['mergeRequest', { workspace: WS }],
    ['openMergeRequest', { workspace: WS }],
    ['closeMergeRequest', { workspace: WS }],
    ['mergeMergeRequest', { workspace: WS }],
    ['openMergeRequest', { workspace: WS, message: 'Alike' }],
    ['openMergeRequest', { workspace: WS, message: 'Again' }],
    ['mergeRequest', { workspace: WS }],
    ['awaitRemoteChange', { workspace: WS }],
    ['mergeMergeRequest', { workspace: WS, overrides: 'yes' }],
    ['mergeMergeRequest', { workspace: WS }],
    ['closeMergeRequest', { workspace: WS }],
    ['remove', { workspace: WS, discard: 0 }],
    ['remove', { workspace: WS, discard: 3 }],
    // Unlinked from this computer it is on the instance alone; linked again, it is here; removed, its branch goes, since main has all of it.
    ['unlink', { workspace: WS, elsewhere: true }],
    ['unlink', { workspace: WS }],
    ['status', { workspace: WS }],
    ['link', { workspace: WS }],
    ['link', { workspace: WS }],
    ['remove', { workspace: WS }],
    ['status', { workspace: WS }],
    ['no-such-request'],
  ];

  it('for every request a page sends: the same status, the same refusal, the same keys', async () => {
    const differences: string[] = [];
    for (const [type, fields, ignore] of script) {
      const real = shape(await driver.ask(type, fields ?? {}), ignore);
      const model = shape(await fake.request(type, fields ?? {}), ignore);
      if (JSON.stringify(real) !== JSON.stringify(model)) differences.push(`${type} ${JSON.stringify(fields ?? {})}\n    core: ${JSON.stringify(real)}\n    fake: ${JSON.stringify(model)}`);
    }
    expect(differences, `\n${differences.join('\n')}\n`).toEqual([]);
  });
});
