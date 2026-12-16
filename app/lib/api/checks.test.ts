/**
 * Check runs (architecture decision record ADR-0070 decisions 3 and 4): the
 * run store and its routes on the seeded store. A run is not a write to the
 * graph, so the tests leave no commit but the branch they read a head from
 * and the agent they register, both deleted at the end. Who may write a
 * requirement, and the requirements read over records on `main`, are
 * authorization.test.ts's, over its scratch database.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app, createApp } from './app';
import { canonicalJson, checkTrailers, CONCLUSIONS, localOverrideTrailers, paramsHash, parseOverrides, parsePersonalChecks, personalFor, personalIn, RUNS_KEPT, RunStore, verdictsOf } from './checks';
import { memoryRecords } from './workspace/records';
import { configFromEnv } from './config';
import { deleteDocument, deleteScratchBranch } from '../operator/repair';

const stamp = Date.now().toString(36);
const BRANCH = `test-checks-${stamp}`;
const DESIGNER = 'demo-designer@example.edu';
const AGENT = `agent:test/checks-${stamp}`;
const AS_OPERATOR = { as: DESIGNER };
const headers = (user = DESIGNER, extra: Record<string, string> = {}) => ({ 'Content-Type': 'application/json', 'Armature-User': user, ...extra });
const post = (body: unknown, h: Record<string, string> = headers()) => app.request('/api/v1/checks/runs', { method: 'POST', headers: h, body: JSON.stringify(body) });
const json = async (res: Response) => ({ status: res.status, body: await res.json() });

let head = '';
let agentId = '';

describe('paramsHash (decision 3, check AP2b)', () => {
  it('is the SHA-256 of a canonical form: keys sorted at every depth, no whitespace, numbers as JSON prints them', () => {
    expect(canonicalJson({ b: 1, a: { d: [1.0, 'x', null, true], c: 2 } })).toBe('{"a":{"c":2,"d":[1,"x",null,true]},"b":1}');
    expect(paramsHash({ b: 1, a: 2 })).toBe(paramsHash({ a: 2, b: 1 }));
    expect(paramsHash({ a: 1.0 })).toBe(paramsHash({ a: 1 }));
    expect(paramsHash({ a: 1 })).not.toBe(paramsHash({ a: 2 }));
    expect(paramsHash('a string')).toMatch(/^sha256:[0-9a-f]{64}$/);
    expect(paramsHash([])).not.toBe(paramsHash({}));
  });
});

describe('the run store (decision 3)', () => {
  it(`keeps the newest ${RUNS_KEPT} per check and branch, newest first, and lists by commit, branch and check`, () => {
    const runs = new RunStore();
    const at = (i: number) => new Date(Date.UTC(2026, 10, 13, 0, 0, i));
    for (let i = 0; i < RUNS_KEPT + 5; i++) runs.record({ check: 'lint/team', commit: `c${i}`, branch: 'b', conclusion: 'pass' }, 'User/a', at(i));
    runs.record({ check: 'lint/team', commit: 'c0', branch: 'other', conclusion: 'fail' }, 'User/a', at(0));
    runs.record({ check: 'structure/spof', commit: 'c0', branch: 'b', conclusion: 'neutral' }, 'User/a', at(1));
    const onB = runs.list({ branch: 'b', check: 'lint/team' });
    expect(onB).toHaveLength(RUNS_KEPT);
    expect(onB[0].commit).toBe(`c${RUNS_KEPT + 4}`);
    expect(onB.map((r) => r.commit)).not.toContain('c0'); // the oldest five are gone
    expect(runs.list({ commit: 'c0' }).map((r) => [r.check, r.branch])).toEqual([
      ['structure/spof', 'b'],
      ['lint/team', 'other'],
    ]);
    expect(runs.list({ check: 'structure/spof' })).toHaveLength(1);
    expect(runs.list()).toHaveLength(RUNS_KEPT + 2);
  });
});

describe('personal requirements and the trailers (decisions 7 and 8)', () => {
  it('reads checks.json: no file is no requirement, defaults are Required and Active, and the record’s shape is taken without a reporter', () => {
    expect(parsePersonalChecks(undefined)).toEqual([]);
    expect(parsePersonalChecks('  ')).toEqual([]);
    const read = parsePersonalChecks(JSON.stringify({ requirements: [{ check: 'lint/mine' }, { check: 'x', branch: 'a_b', fromPrefix: 'a_', level: 'Advisory', locked: true, params: [1], status: 'Revoked', rationale: 'why' }] }));
    expect(read).toEqual([
      { check: 'lint/mine', level: 'Required', params: {}, status: 'Active' },
      { check: 'x', branch: 'a_b', fromPrefix: 'a_', level: 'Advisory', params: [1], status: 'Revoked', rationale: 'why' },
    ]);
    for (const text of ['{', '[]', '{"requirements": {}}', '{"requirements": [{"check": "x", "reporter": "User/a"}]}']) {
      expect(() => parsePersonalChecks(text), text).toThrowError(expect.objectContaining({ code: 'personal_checks_invalid', status: 422 }));
    }
  });

  it('binds a push by the workspace named, by the prefix, or every workspace, when in force', () => {
    const all = parsePersonalChecks(JSON.stringify({ requirements: [{ check: 'every' }, { check: 'named', branch: 'amos_a' }, { check: 'prefixed', fromPrefix: 'amos_' }, { check: 'gone', status: 'Revoked' }] }));
    expect(personalIn(all, 'amos_a').map((r) => r.check)).toEqual(['every', 'named', 'prefixed']);
    expect(personalIn(all, 'amos_b').map((r) => r.check)).toEqual(['every', 'prefixed']);
    expect(personalIn(all, 'other').map((r) => r.check)).toEqual(['every']);
  });

  it('a personal requirement names no reporter, so any run on the machine under its hash counts; the trailers say what was set aside', () => {
    const runs = new RunStore();
    const [mine] = personalFor(parsePersonalChecks(JSON.stringify({ requirements: [{ check: 'lint mine', params: { a: 1 } }] })), 'w');
    expect(verdictsOf([mine], runs, 'c1')[0]).toMatchObject({ conclusion: 'pending', satisfied: false });
    runs.record({ check: 'lint mine', commit: 'c1', branch: 'w', conclusion: 'fail', paramsHash: paramsHash({ a: 1 }) }, 'User/anyone');
    const [verdict] = verdictsOf([mine], runs, 'c1', new Map([['lint mine', 'It is\nfine']]));
    expect(verdict).toMatchObject({ conclusion: 'fail', overridden: { reason: 'It is\nfine' } });
    expect(verdict).not.toHaveProperty('reporter');
    // A name with a space is quoted, and a reason is one line.
    expect(localOverrideTrailers([verdict])).toEqual(['Armature-Local-Check-Override: "lint mine" reason="It is fine"']);
    expect(checkTrailers([verdict])).toEqual([`Armature-Check: "lint mine" fail run=${verdict.run!.id} params=${paramsHash({ a: 1 })} overridden`, 'Armature-Check-Override: "lint mine" reason="It is fine"']);
  });

  it('a requirement naming a reporter counts only that agent’s own runs: one a person posted in its name neither counts nor hides the agent’s (decision 4; the review of 2026-12-16)', () => {
    const runs = new RunStore();
    const requirement = { '@id': 'CheckRequirement/lint', '@type': 'CheckRequirement', check: 'lint/team', reporter: 'User/ci', level: 'Required', params: { a: 1 } };
    const hash = paramsHash({ a: 1 });
    const at = (s: number) => new Date(Date.UTC(2026, 11, 16, 0, 0, s));
    // A person names the service in Armature-Agent and posts a pass: advisory, the gate still waits.
    runs.record({ check: 'lint/team', commit: 'c1', branch: 'b', conclusion: 'pass', paramsHash: hash }, 'User/ci', at(1), 'User/person');
    expect(verdictsOf([requirement], runs, 'c1')[0]).toMatchObject({ conclusion: 'pending', satisfied: false });
    // The service's own fail, then a newer pass in its name: the fail is what the gate reads.
    runs.record({ check: 'lint/team', commit: 'c2', branch: 'b', conclusion: 'fail', paramsHash: hash }, 'User/ci', at(2));
    const own = runs.list({ commit: 'c2' })[0];
    runs.record({ check: 'lint/team', commit: 'c2', branch: 'b', conclusion: 'pass', paramsHash: hash }, 'User/ci', at(3), 'User/person');
    expect(verdictsOf([requirement], runs, 'c2')[0]).toMatchObject({ conclusion: 'fail', satisfied: false, run: { id: own.id } });
    // The service's own pass counts.
    runs.record({ check: 'lint/team', commit: 'c2', branch: 'b', conclusion: 'pass', paramsHash: hash }, 'User/ci', at(4));
    expect(verdictsOf([requirement], runs, 'c2')[0]).toMatchObject({ conclusion: 'pass', satisfied: true });
    // A personal requirement names no reporter, so a tool acting for the owner still counts (decision 8).
    const [mine] = personalFor(parsePersonalChecks(JSON.stringify({ requirements: [{ check: 'lint/team', params: { a: 1 } }] })), 'b');
    expect(verdictsOf([mine], runs, 'c1')[0]).toMatchObject({ conclusion: 'pass', satisfied: true });
  });

  it('overrides are [{ check, reason }], each check once, each reason given', () => {
    expect([...parseOverrides(undefined)]).toEqual([]);
    expect([...parseOverrides([{ check: 'a', reason: ' why ' }])]).toEqual([['a', 'why']]);
    for (const bad of ['a', [null], [{ check: 'a' }], [{ check: 'a', reason: '' }], [{ check: 'a', reason: 'x', extra: 1 }], [{ check: 'a', reason: 'x' }, { check: 'a', reason: 'y' }], [{ check: 'a', reason: 'x'.repeat(1001) }]]) {
      expect(() => parseOverrides(bad), JSON.stringify(bad)?.slice(0, 60)).toThrowError(expect.objectContaining({ code: 'bad_request' }));
    }
  });

  it('checks.json is read and never written through the API: the records offer a reader and no writer', () => {
    const keys = Object.keys(memoryRecords());
    expect(keys).toContain('getChecks');
    expect(keys.filter((key) => /checks/i.test(key))).toEqual(['getChecks']);
  });
});

describe('POST /checks/runs and GET /checks (decisions 3 and 4)', () => {
  beforeAll(async () => {
    const created = await app.request('/api/v1/branches', { method: 'POST', headers: headers(), body: JSON.stringify({ name: BRANCH }) });
    expect(created.status).toBe(201);
    head = ((await created.json()) as { head: { commit: string } }).head.commit;
    const registered = await json(
      await app.request('/api/v1/users', { method: 'POST', headers: headers(), body: JSON.stringify({ message: 'A lint service for the tests', user: { displayName: 'Lint (test)', externalId: AGENT } }) })
    );
    expect(registered.status).toBe(201);
    agentId = registered.body.id;
  });

  afterAll(async () => {
    await deleteScratchBranch(BRANCH, AS_OPERATOR).catch(() => undefined);
    if (agentId) await deleteDocument({ id: agentId, branch: 'main', as: DESIGNER, reason: 'The test is over' }).catch(() => undefined);
  });

  const run = (extra: Record<string, unknown> = {}) => ({ check: `lint/team-${stamp}`, commit: head, branch: BRANCH, conclusion: 'pass', ...extra });

  it('records a verdict about a commit the hub holds, with the caller as reporter, the time and an id, and no commit', async () => {
    const res = await post(run({ summary: '2 required, 5 warnings', counts: { require: 2, warn: 5 }, paramsHash: paramsHash({ severity: 'error' }), detailsUrl: 'https://lint.example.edu/runs/1' }));
    expect(res.status).toBe(201);
    expect(res.headers.get('etag')).toBeNull();
    const body = await res.json();
    expect(body).toMatchObject({ ...run(), summary: '2 required, 5 warnings', counts: { require: 2, warn: 5 }, reporter: 'User/demo-designer' });
    expect(body.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(Date.parse(body.reportedAt)).toBeGreaterThan(Date.now() - 60_000);
    const listed = await json(await app.request(`/api/v1/checks?commit=${head}`, { headers: headers() }));
    expect(listed.status).toBe(200);
    expect(listed.body.map((r: { id: string }) => r.id)).toContain(body.id);
    expect((await json(await app.request(`/api/v1/checks?branch=${BRANCH}&check=lint/team-${stamp}`, { headers: headers() }))).body[0].id).toBe(body.id);
    expect((await json(await app.request(`/api/v1/checks?commit=${head}&check=nobody/${stamp}`, { headers: headers() }))).body).toEqual([]);
  });

  it('refuses a malformed run with every problem at once (400 invalid_run), and a commit or a branch the hub lacks (404)', async () => {
    const bad = await json(await post({ ...run({ conclusion: 'maybe', paramsHash: 'md5:1', counts: { x: -1 }, detailsUrl: 'ftp://x', reporter: 'User/demo-reviewer' }), summary: '' }));
    expect(bad.status).toBe(400);
    expect(bad.body.error).toBe('invalid_run');
    expect(bad.body.issues.map((i: { path: string }) => i.path).sort()).toEqual(['conclusion', 'counts', 'detailsUrl', 'paramsHash', 'reporter', 'summary']);
    expect((await json(await post(run({ commit: 'ffffffffffffffffffffffffffffffff' })))).body.error).toBe('unknown_ref');
    expect((await json(await post(run({ branch: `test-nowhere-${stamp}` })))).body.error).toBe('unknown_ref');
    expect((await json(await post(run({ branch: 'not a branch' })))).body.error).toBe('invalid_run');
    expect((await post(run(), { 'Content-Type': 'application/json' })).status).toBe(401);
  });

  it('the agent under Armature-Agent is the reporter, with the person it acted for, and an agent as the credential itself may post: a run is not a write to the graph (decision 4)', async () => {
    const acting = await json(await post(run({ check: `lint/acting-${stamp}` }), headers(DESIGNER, { 'Armature-Agent': AGENT })));
    expect(acting.status).toBe(201);
    expect(acting.body.reporter).toBe(agentId);
    expect(acting.body.onBehalfOf).toBe('User/demo-designer');
    const itself = await json(await post(run({ check: `lint/service-${stamp}`, conclusion: 'error' }), headers(AGENT)));
    expect(itself.status).toBe(201);
    expect(itself.body.reporter).toBe(agentId);
    expect(itself.body).not.toHaveProperty('onBehalfOf');
    // The same credential still writes nothing to the graph (ADR-0067 decision 10).
    const write = await app.request(`/api/v1/documents/LearningNeed/by-agent-${stamp}?branch=${BRANCH}`, {
      method: 'PUT',
      headers: headers(AGENT),
      body: JSON.stringify({ message: 'x', document: { label: 'x', rationale: 'r' } }),
    });
    expect(write.status).toBe(403);
  });

  it('holds its runs per hub: a second app over the same store starts empty', async () => {
    const other = createApp(configFromEnv);
    const listed = await json(await other.request(`/api/v1/checks?commit=${head}`, { headers: headers() }));
    expect(listed.status).toBe(200);
    expect(listed.body).toEqual([]);
  });

  it('is discovered as armature/checks on both roles, with the bound and the conclusions', async () => {
    const discover = (await json(await app.request('/api/v1/discover'))).body;
    expect(discover.capabilities['armature/checks']).toMatchObject({ fallback: 'reject', runsKept: RUNS_KEPT, conclusions: [...CONCLUSIONS] });
    expect(discover.versions).toContain('2026-11-13');
  });
});
