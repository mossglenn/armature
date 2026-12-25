/**
 * A merge brings the schema its source only adds to (ADR-0095; GitHub issue
 * #278; platform check BG). The loader gives a new schema to `main` alone, so
 * a branch made before an update keeps the older one, and once `main` holds a
 * record of the added class that branch could not take in `main` (the store's
 * schema check, answered 500).
 *
 * It changes `main`'s schema, which the contract suite never does on the
 * seeded store, so it runs a remote hub over a scratch database of its own, as
 * `authorization.test.ts` does: the seed's export loaded by the operator's
 * steps (ADR-0062), and the database deleted afterwards. Before the update the
 * schema lacks `DesignNote` and the seed's notes: a class the hub reads only
 * when asked, so the branch and the workspace made before the update are made
 * through the hubs as a person would make them. The update is the loader's
 * step, the full schema on `main` alone, then a note written on `main`.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Hono } from 'hono';
import { startHub, type RunningHub } from '../hub';
import { app, createApp } from './app';
import { configFromEnv, type HubConfig } from './config';
import { localStoreConfig } from './filestore/testing';
import { handleOf } from './routes/workspace';
import { createOperatorStore, SchemaNotExtended, storeConfigFromEnv, type TerminusDocument } from './store';
import { normalizeSchema } from './schemaChange';
import { SCHEMA_FOR_TRAILER, withTrailer } from './trailers';
import { memoryRecords, type PushTable, type WorkspaceRecords } from './workspace/records';

const stamp = Date.now().toString(36);
const SCRATCH_DB = `${process.env.TERMINUS_DB}_schema_${stamp}`;
const DESIGNER = 'User/demo-designer';
const USER = 'demo-designer@example.edu';
const TOKEN = `schema-token-${stamp}`;
const HEADERS = { 'Content-Type': 'application/json', 'Armature-User': USER, 'Armature-Local-Token': TOKEN };
const OLD = `test-schema-old-${stamp}`;
const CHANGED = `test-schema-changed-${stamp}`;
const PRUNED = `test-schema-pruned-${stamp}`;
const KEEPS = `test-schema-keeps-${stamp}`;
const WS_NAME = `schema-ws-${stamp}`;
const WS = `${handleOf(USER)}_${WS_NAME}`;
const NEED = `LearningNeed/schema-old-${stamp}`;
/** Two more workspaces made before the update, for an update that did not finish (ADR-0095 decision 5). */
const LOST = `${handleOf(USER)}_schema-lost-${stamp}`;
const BETWEEN = `${handleOf(USER)}_schema-between-${stamp}`;
/** Two more, whose remote branch the merge left at its schema commit with no marker here (GitHub issue #398): one updated, one pushed. */
const ALONE = `${handleOf(USER)}_schema-alone-${stamp}`;
const ALONE_PUSH = `${handleOf(USER)}_schema-alone-push-${stamp}`;

let remote: RunningHub;
let hub: Hono;
let workspace: Hono;
let seedSchema: Record<string, unknown>[];
let notes: TerminusDocument[];
const localConfig = localStoreConfig();
// The workspace's records, with one save of a push table made to fail when a test asks: the process ending
// there, as cycle.test.ts has it.
let failSaveOf: ((table: PushTable) => boolean) | undefined;
const records: WorkspaceRecords = (() => {
  const inner = memoryRecords();
  return {
    ...inner,
    async putPush(branch, table) {
      if (failSaveOf?.(table)) {
        failSaveOf = undefined;
        throw new Error('The process ended here');
      }
      await inner.putPush(branch, table);
    },
  };
})();
const scratch = (branch: string) => createOperatorStore({ branch }, { ...storeConfigFromEnv(), db: SCRATCH_DB });
const local = (branch: string) => createOperatorStore({ branch }, localConfig);
const on = (to: Hono, method: string, path: string, body?: unknown) =>
  to.request(`/api/v1${path}`, { method, headers: HEADERS, body: body === undefined ? undefined : JSON.stringify(body) });
const json = async (res: Response) => ({ status: res.status, body: await res.json() });
const headOf = async (branch: string) => (await scratch(branch).head())!.id;
const without = (entries: Record<string, unknown>[], id: string) => entries.filter((e) => e['@id'] !== id);
const hasClass = (entries: Record<string, unknown>[], id: string) => entries.some((e) => e['@id'] === id);

beforeAll(async () => {
  const exported = (await json(await app.request('/api/v1/export'))).body as { schema: Record<string, unknown>[]; documents: TerminusDocument[] };
  seedSchema = exported.schema;
  notes = exported.documents.filter((doc) => doc['@type'] === 'DesignNote');
  expect(notes.length).toBeGreaterThan(0);
  const main = scratch('main');
  await main.ensureDatabase();
  // Before the update: the seed without DesignNote, its class or its records.
  await main.replaceSchema(without(seedSchema, 'DesignNote'), { author: DESIGNER, message: 'The schema before the update, for the schema-merge suite' });
  const kept = exported.documents.filter((doc) => doc['@type'] !== 'DesignNote');
  const { commit: undated } = await main.insertDocuments(kept.filter((doc) => doc.asOf === undefined), { author: DESIGNER, message: 'The seed' });
  await main.insertDocuments(kept.filter((doc) => doc.asOf !== undefined).map((doc) => ({ ...doc, asOf: undated })), { author: DESIGNER, message: "The seed's dated records" });

  const remoteConfig: HubConfig = { ...configFromEnv(), store: () => ({ ...storeConfigFromEnv(), db: SCRATCH_DB }) };
  hub = createApp(() => remoteConfig);
  remote = await startHub({ port: 0, config: remoteConfig });
  // Built once: the workspace's records are kept in this object, and a config made per request would forget them.
  const workspaceConfig: HubConfig = {
    ...configFromEnv(),
    role: 'workspace',
    remote: remote.url,
    workspaces: records,
    store: () => localConfig,
    localToken: TOKEN,
    actionRoutes: true,
    installation: { id: `e4e4e4e4e4e4e4e4${stamp.padStart(16, '0')}` },
  };
  workspace = createApp(() => workspaceConfig);

  // Made before the update, through the hubs: a branch with work on it, and a workspace with work pushed.
  expect((await on(hub, 'POST', '/branches', { name: OLD, from: { branch: 'main' } })).status).toBe(201);
  expect((await on(hub, 'PUT', `/documents/${NEED}?branch=${OLD}`, { message: 'Work before the update', document: { label: 'Older work', rationale: 'made before the update' } })).status).toBe(200);
  const made = await json(await on(workspace, 'POST', '/workspace', { name: WS_NAME }));
  expect(made, JSON.stringify(made.body)).toMatchObject({ status: 201 });
  const offline = await json(await on(workspace, 'PUT', `/documents/LearningNeed/ws-${stamp}?branch=${WS}`, { message: 'Offline work', document: { label: 'Offline', rationale: 'r' } }));
  expect(offline, JSON.stringify(offline.body)).toMatchObject({ status: 200 });
  const firstPush = await json(await on(workspace, 'POST', `/workspace/${WS}/push`));
  expect(firstPush, JSON.stringify(firstPush.body)).toMatchObject({ status: 200 });
  for (const branch of [LOST, BETWEEN, ALONE, ALONE_PUSH]) expect((await on(workspace, 'POST', '/workspace', { name: branch.slice(handleOf(USER).length + 1) })).status).toBe(201);

  // The update: the full schema on main alone, as the loader writes it, then a note on main.
  await main.replaceSchema(seedSchema, { author: DESIGNER, message: 'The update: DesignNote added' });
  await main.insertDocuments([notes[0]], { author: DESIGNER, message: 'A note, the first record of the added class' });
}, 120_000);

afterAll(async () => {
  await remote?.close();
  await scratch('main').deleteDatabase().catch(() => undefined);
  await local('main').deleteDatabase().catch(() => undefined);
});

describe('a merge brings the schema its source only adds to (ADR-0095)', () => {
  it('lets a branch made before an update take in main once main holds a record of the added class, by a dry run and a merge', async () => {
    expect(hasClass((await scratch(OLD).getSchema()).entries, 'DesignNote')).toBe(false);
    const before = await headOf(OLD);
    const dry = await json(await on(hub, 'POST', `/branches/${OLD}/merge`, { message: 'Would it merge?', from: 'main', dryRun: true }));
    expect(dry.status).toBe(200);
    expect(dry.body).toMatchObject({ dryRun: true, conflicts: [], violations: [] });
    expect(await headOf(OLD)).toBe(before); // a dry run writes the schema on its transient branch only

    const merged = await json(await on(hub, 'POST', `/branches/${OLD}/merge`, { message: 'Bring in main', from: 'main' }));
    expect(merged.status).toBe(200);
    // The schema commit comes just before the merge commit, and the branch now holds the class and main's record of it.
    const [mergeCommit, schemaCommit] = await scratch(OLD).log({ count: 2 });
    expect(mergeCommit.id).toBe(merged.body.commit);
    expect(schemaCommit.message).toContain(`Bring main's schema at ${merged.body.source} into ${OLD} for the merge`);
    expect(schemaCommit.author).toBe(DESIGNER);
    expect(hasClass((await scratch(OLD).getSchema()).entries, 'DesignNote')).toBe(true);
    expect((await scratch(OLD).getDocument(notes[0]['@id'])).document['@type']).toBe('DesignNote');
    expect((await scratch(OLD).getDocument(NEED)).document.label).toBe('Older work');

    // Taking in main again brings nothing and writes no schema.
    const again = await json(await on(hub, 'POST', `/branches/${OLD}/merge`, { message: 'Again', from: 'main' }));
    expect(again.body.upToDate).toBe(true);
  });

  it('then merges back into main cleanly, by a dry run', async () => {
    const dry = await json(await on(hub, 'POST', '/branches/main/merge', { message: 'Would it merge?', from: OLD, dryRun: true }));
    expect(dry.status).toBe(200);
    expect(dry.body).toMatchObject({ dryRun: true, conflicts: [], violations: [] });
    expect(dry.body.brings).toBeGreaterThan(0);
  });

  it("updates a workspace made before the update: its local branch takes the schema, and its next push lands (decision 5)", async () => {
    expect(hasClass((await local(WS).getSchema()).entries, 'DesignNote')).toBe(false);
    const update = await json(await on(workspace, 'POST', `/workspace/${WS}/bring-in`));
    expect(update.status).toBe(200);
    expect(hasClass((await scratch(WS).getSchema()).entries, 'DesignNote')).toBe(true);
    expect(hasClass((await local(WS).getSchema()).entries, 'DesignNote')).toBe(true);
    expect((await local(WS).getDocument(notes[0]['@id'])).document['@type']).toBe('DesignNote');
    // A second note, written here on the workspace, then pushed: the schema commit on the remote is no foreign commit.
    const second = { ...notes[0], '@id': `DesignNote/ws-${stamp}`, rationale: 'Written on the workspace after the update' } as Record<string, unknown>;
    delete second.createdBy;
    expect((await on(workspace, 'PUT', `/documents/${second['@id']}?branch=${WS}`, { message: 'A note offline', document: second })).status).toBe(200);
    expect((await json(await on(workspace, 'GET', `/workspace/${WS}/status`))).body).toMatchObject({ unpushed: 1 });
    const pushed = await json(await on(workspace, 'POST', `/workspace/${WS}/push`));
    expect(pushed.status).toBe(200);
    expect(pushed.body.pushed).toHaveLength(1); // the note alone: the local schema commit is mapped, never replayed
    expect((await scratch(WS).getDocument(String(second['@id']))).document.rationale).toBe('Written on the workspace after the update');
  });

  it("settles an update whose answer was lost, finding the merge past the schema commit in the remote's log", async () => {
    // The save after the remote answered fails, so the marker holds no merge commit and the next update reads the log.
    failSaveOf = (table) => table.bringingIn?.merged !== undefined;
    expect((await on(workspace, 'POST', `/workspace/${LOST}/bring-in`)).status).toBe(500);
    expect(failSaveOf).toBeUndefined();
    const [merge, schema] = await scratch(LOST).log({ count: 2 });
    expect(schema.message).toContain(`${SCHEMA_FOR_TRAILER}: `);

    const again = await json(await on(workspace, 'POST', `/workspace/${LOST}/bring-in`));
    expect(again, JSON.stringify(again.body)).toMatchObject({ status: 200 });
    const table = (await records.getPush(LOST))!;
    expect(table.bringingIn).toBeUndefined();
    // The local schema commit maps to the remote's, the brought-in records to the merge: nothing counted unpushed.
    expect(table.commits.map((c) => c.remote).slice(-2)).toEqual([schema.id, merge.id]);
    expect(hasClass((await local(LOST).getSchema()).entries, 'DesignNote')).toBe(true);
    expect((await local(LOST).getDocument(notes[0]['@id'])).document['@type']).toBe('DesignNote');
    expect((await json(await on(workspace, 'GET', `/workspace/${LOST}/status`))).body).toMatchObject({ unpushed: 0, remote: { moved: false } });
  });

  it('settles an update the remote stopped between the schema commit and the merge, at the schema commit, then updates', async () => {
    // What the remote left: its schema commit on the workspace's branch, and no merge; here, the marker.
    const record = (await records.get(BETWEEN))!;
    const mainHead = await headOf('main');
    const { commit: schemaCommit } = await scratch(BETWEEN).extendSchema(seedSchema, {
      author: DESIGNER,
      message: withTrailer(`Bring main's schema at ${mainHead} into ${BETWEEN} for the merge`, `${SCHEMA_FOR_TRAILER}: ${mainHead}`),
    });
    expect(schemaCommit).toBeTruthy();
    await records.putPush(BETWEEN, { commits: [], bringingIn: { ifMatch: record.base, localHead: record.local, sentAt: new Date().toISOString() } });

    const update = await json(await on(workspace, 'POST', `/workspace/${BETWEEN}/bring-in`));
    expect(update, JSON.stringify(update.body)).toMatchObject({ status: 200 });
    const remotes = (await records.getPush(BETWEEN))!.commits.map((c) => c.remote);
    expect(remotes[0]).toBe(schemaCommit); // settled at the schema commit, so the update's If-Match was the remote's head
    expect(remotes.at(-1)).toBe(await headOf(BETWEEN));
    expect((await local(BETWEEN).getDocument(notes[0]['@id'])).document['@type']).toBe('DesignNote');
    expect((await json(await on(workspace, 'GET', `/workspace/${BETWEEN}/status`))).body).toMatchObject({ unpushed: 0, remote: { moved: false } });
  });

  /** What a merge whose landing failed after its schema commit leaves: that commit alone on the remote branch, and the remote's refusal, which took the marker away. */
  const leaveSchemaAlone = async (branch: string): Promise<string> => {
    const mainHead = await headOf('main');
    const { commit } = await scratch(branch).extendSchema(seedSchema, {
      author: DESIGNER,
      message: withTrailer(`Bring main's schema at ${mainHead} into ${branch} for the merge`, `${SCHEMA_FOR_TRAILER}: ${mainHead}`),
    });
    expect(commit).toBeTruthy();
    expect((await records.getPush(branch))?.bringingIn).toBeUndefined();
    return commit!;
  };

  it("settles at a merge's lone schema commit with no marker left, then updates (GitHub issue #398)", async () => {
    const schemaCommit = await leaveSchemaAlone(ALONE);
    const update = await json(await on(workspace, 'POST', `/workspace/${ALONE}/bring-in`));
    expect(update, JSON.stringify(update.body)).toMatchObject({ status: 200 });
    const table = (await records.getPush(ALONE))!;
    expect(table.bringingIn).toBeUndefined();
    expect(table.commits[0]).toMatchObject({ remote: schemaCommit, broughtIn: true });
    expect(table.commits.at(-1)!.remote).toBe(await headOf(ALONE));
    expect(hasClass((await local(ALONE).getSchema()).entries, 'DesignNote')).toBe(true);
    expect((await local(ALONE).getDocument(notes[0]['@id'])).document['@type']).toBe('DesignNote');
    expect((await json(await on(workspace, 'GET', `/workspace/${ALONE}/status`))).body).toMatchObject({ unpushed: 0, remote: { moved: false } });
  });

  it("settles at a merge's lone schema commit with no marker left before a push, which then lands (GitHub issue #398)", async () => {
    const schemaCommit = await leaveSchemaAlone(ALONE_PUSH);
    const need = `LearningNeed/alone-push-${stamp}`;
    expect((await on(workspace, 'PUT', `/documents/${need}?branch=${ALONE_PUSH}`, { message: 'Offline work', document: { label: 'Offline', rationale: 'r' } })).status).toBe(200);
    const pushed = await json(await on(workspace, 'POST', `/workspace/${ALONE_PUSH}/push`));
    expect(pushed, JSON.stringify(pushed.body)).toMatchObject({ status: 200 });
    expect(pushed.body.pushed).toHaveLength(1); // the work alone: the local schema commit is mapped, never replayed
    const table = (await records.getPush(ALONE_PUSH))!;
    expect(table.commits[0]).toMatchObject({ remote: schemaCommit, broughtIn: true });
    expect(table.commits.at(-1)!.remote).toBe(await headOf(ALONE_PUSH));
    expect((await scratch(ALONE_PUSH).getDocument(need)).document.label).toBe('Offline');
    expect(hasClass((await local(ALONE_PUSH).getSchema()).entries, 'DesignNote')).toBe(true);
    expect((await json(await on(workspace, 'GET', `/workspace/${ALONE_PUSH}/status`))).body).toMatchObject({ unpushed: 0, remote: { moved: false } });
  });

  it('refuses the schema trailer from a client: the hub alone writes it', async () => {
    const res = await json(await on(hub, 'PUT', `/documents/${NEED}?branch=${OLD}`, { message: `A claim\n\n${SCHEMA_FOR_TRAILER}: abc`, document: { label: 'Older work', rationale: 'r' } }));
    expect(res).toMatchObject({ status: 400, body: { error: 'reserved_trailer' } });
  });

  it('never brings back a class the target removed since the two branches parted', async () => {
    // Two branches from main; one then loses a class it holds no record of, as a breaking update would remove it.
    // The other still has it, so between the two heads alone it would look like an addition.
    await scratch('main').createBranch(PRUNED, { branch: 'main' });
    await scratch('main').createBranch(KEEPS, { branch: 'main' });
    await scratch(PRUNED).replaceSchema(without(seedSchema, 'MergeRequest'), { author: DESIGNER, message: 'MergeRequest removed here' });
    expect((await on(hub, 'PUT', `/documents/LearningNeed/keeps-${stamp}?branch=${KEEPS}`, { message: 'Work on the other', document: { label: 'Kept', rationale: 'r' } })).status).toBe(200);

    const dry = await json(await on(hub, 'POST', `/branches/${PRUNED}/merge`, { message: 'Would it merge?', from: KEEPS, dryRun: true }));
    expect(dry, JSON.stringify(dry.body)).toMatchObject({ status: 200, body: { conflicts: [], violations: [] } });
    const merged = await json(await on(hub, 'POST', `/branches/${PRUNED}/merge`, { message: 'Bring in the other', from: KEEPS }));
    expect(merged, JSON.stringify(merged.body)).toMatchObject({ status: 200 });
    expect(hasClass((await scratch(PRUNED).getSchema()).entries, 'MergeRequest')).toBe(false);
    const [mergeCommit, before] = await scratch(PRUNED).log({ count: 2 });
    expect(mergeCommit.id).toBe(merged.body.commit);
    expect(before.message).not.toContain(SCHEMA_FOR_TRAILER);
  });

  it('answers a schema it cannot bring as 409 schema_differs, the branch unchanged', async () => {
    // A branch level with main, then main's LearningNeed changed under it, with a record using the change.
    await scratch('main').createBranch(CHANGED, { branch: 'main' });
    const changed = seedSchema.map((e) => (e['@id'] === 'LearningNeed' ? { ...e, testNote: { '@type': 'Optional', '@class': 'xsd:string' } } : e));
    await scratch('main').replaceSchema(changed, { author: DESIGNER, message: 'A class changed, not only added' });
    await scratch('main').insertDocuments([{ '@type': 'LearningNeed', '@id': `LearningNeed/changed-${stamp}`, label: 'Changed', rationale: 'r', testNote: 'new field' }], { author: DESIGNER, message: 'A record using the change' });

    const before = await headOf(CHANGED);
    const res = await json(await on(hub, 'POST', `/branches/${CHANGED}/merge`, { message: 'Bring in main', from: 'main' }));
    expect(res.status).toBe(409);
    expect(res.body).toMatchObject({ error: 'schema_differs', changed: ['LearningNeed'] });
    expect(await headOf(CHANGED)).toBe(before);
    expect((await scratch(CHANGED).getSchema()).entries.find((e) => e['@id'] === 'LearningNeed')).not.toHaveProperty('testNote');
  });

  it('extendSchema writes only an extension: the same schema writes nothing, anything else is refused', async () => {
    const store = scratch(CHANGED);
    const own = (await store.getSchema()).entries;
    const before = await headOf(CHANGED);
    expect(await store.extendSchema(own, { author: DESIGNER, message: 'The same' })).toEqual({});
    await expect(store.extendSchema(without(own, 'LearningNeed'), { author: DESIGNER, message: 'Drops a class' })).rejects.toBeInstanceOf(SchemaNotExtended);
    const changed = normalizeSchema(own).map((e) => (e['@id'] === 'LearningNeed' ? { ...e, extra: 'xsd:string' } : e));
    await expect(store.extendSchema(changed, { author: DESIGNER, message: 'Changes a class' })).rejects.toBeInstanceOf(SchemaNotExtended);
    expect(await headOf(CHANGED)).toBe(before);
  });
});
