/**
 * The Tools list (./tools.ts; docs/lint-plan.md §10, step 1, and §16's
 * verification for P1): the file's rules, and the supervisor over real child
 * processes, a small Node script started as `armature-node <script>` as a
 * JavaScript tool would be. It records each start (its environment, its
 * folder) and the end of its input in a file the test reads; a mode makes it
 * crash, ignore its input, or write many lines. No store and no hub: this
 * suite runs in the files config, on Windows too.
 */
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ApiError } from '../api/errors';
import { ARMATURE_NODE, parseTool, parseToolList, readTools, ToolSupervisor, TOOLS_FILE, writeTools, type ToolContext, type ToolDefinition, type ToolRow } from './tools';

let work: string;
let script: string;

const FAKE_TOOL = `
import { appendFileSync, existsSync } from 'node:fs';
const [mode, out, watch] = process.argv.slice(2);
const record = (entry) => appendFileSync(out, JSON.stringify(entry) + '\\n');
const armature = Object.fromEntries(Object.entries(process.env).filter(([key]) => key.startsWith('ARMATURE_')));
record({ started: process.pid, armature, keys: Object.keys(process.env).sort(), cwd: process.cwd(), watched: watch ? existsSync(watch) : undefined });
if (mode === 'crash') process.exit(3);
if (mode === 'chatty') for (let i = 0; i < 50; i++) console.log('line ' + i);
console.log('hello from ' + mode);
console.error('a line on standard error');
if (mode === 'deaf') {
  process.on('SIGTERM', () => undefined);
  setInterval(() => undefined, 1000);
} else {
  process.stdin.on('end', () => {
    record({ ended: process.pid, watched: watch ? existsSync(watch) : undefined });
    process.exit(0);
  });
  process.stdin.resume();
}
`;

beforeAll(async () => {
  work = await mkdtemp(join(tmpdir(), 'armature-tools-'));
  script = join(work, 'fake-tool.mjs');
  await writeFile(script, FAKE_TOOL);
});

afterAll(async () => {
  await rm(work, { recursive: true, force: true });
});

let outputs = 0;
const outputFile = () => join(work, `out-${++outputs}.jsonl`);
const records = async (file: string): Promise<Array<Record<string, unknown>>> =>
  existsSync(file) ? (await readFile(file, 'utf8')).split('\n').filter(Boolean).map((line) => JSON.parse(line) as Record<string, unknown>) : [];

const until = async (condition: () => boolean | Promise<boolean>, what: string, ms = 8_000) => {
  const deadline = Date.now() + ms;
  while (!(await condition())) {
    if (Date.now() > deadline) throw new Error(`Timed out waiting for ${what}`);
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
};

const alive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

const tool = (name: string, mode: string, out: string, extra: string[] = []): ToolDefinition => ({ name, command: [ARMATURE_NODE, script, mode, out, ...extra], enabled: true });

/** A supervisor with short waits, and a record of what it logged and announced. */
function supervise(options: { environment?: NodeJS.ProcessEnv; linesPerMinute?: number; inputMs?: number } = {}) {
  const logged: Array<{ line: string; level: string; tool: string }> = [];
  let rows: ToolRow[] = [];
  const supervisor = new ToolSupervisor({
    log: (line, level, name) => logged.push({ line, level, tool: name }),
    changed: (next) => (rows = next),
    node: process.execPath,
    cwd: work,
    environment: options.environment ?? { ...process.env, ARMATURE_TOKEN: 'the-instance-credential', armature_hub_url: 'stale' },
    backoff: { firstMs: 50, maxMs: 400, steadyMs: 5_000 },
    grace: { inputMs: options.inputMs ?? 1_500, termMs: 500 },
    ...(options.linesPerMinute ? { linesPerMinute: options.linesPerMinute } : {}),
  });
  return { supervisor, logged, row: (name: string) => rows.find((r) => r.name === name) ?? supervisor.rows().find((r) => r.name === name) };
}

let token = 'a'.repeat(64);
const context = (user: () => Promise<string> = async () => 'demo-designer@example.edu'): ToolContext => ({ hubUrl: 'http://127.0.0.1:3101', localToken: () => token, user });

describe('the list', () => {
  it('takes a command that begins with armature-node or an absolute path, and runs it with the hub by default', () => {
    expect(parseTool({ name: '  Lint ', command: [ARMATURE_NODE, '/opt/lint/armature-lint.mjs', 'watch'] })).toEqual({ name: 'Lint', command: [ARMATURE_NODE, '/opt/lint/armature-lint.mjs', 'watch'], enabled: true });
    const absolute = process.platform === 'win32' ? 'C:\\Tools\\lint.exe' : '/usr/local/bin/lint';
    expect(parseTool({ name: 'Lint', command: [absolute], enabled: false })).toMatchObject({ command: [absolute], enabled: false });
  });

  it('refuses a command it could not start as given, naming the field', () => {
    const refusal = (value: unknown) => {
      try {
        parseTool(value);
      } catch (err) {
        expect(err).toBeInstanceOf(ApiError);
        return { status: (err as ApiError).status, code: (err as ApiError).code, field: (err as ApiError).details?.field };
      }
      throw new Error(`accepted ${JSON.stringify(value)}`);
    };
    // A bare name: the core has no search path (the shell clears its environment).
    expect(refusal({ name: 'Lint', command: ['armature-lint', 'watch'] })).toEqual({ status: 400, code: 'bad_tool', field: 'command' });
    expect(refusal({ name: 'Lint', command: ['./lint'] })).toMatchObject({ field: 'command' });
    expect(refusal({ name: 'Lint', command: [] })).toMatchObject({ field: 'command' });
    expect(refusal({ name: 'Lint', command: 'armature-node lint.mjs' })).toMatchObject({ field: 'command' });
    expect(refusal({ name: 'Lint', command: [ARMATURE_NODE, 'a\u0000b'] })).toMatchObject({ field: 'command' });
    expect(refusal({ name: '', command: [ARMATURE_NODE] })).toMatchObject({ field: 'name' });
    expect(refusal({ name: 'two\nlines', command: [ARMATURE_NODE] })).toMatchObject({ field: 'name' });
    expect(refusal({ name: 'x'.repeat(61), command: [ARMATURE_NODE] })).toMatchObject({ field: 'name' });
    expect(refusal({ name: 'Lint', command: [ARMATURE_NODE], enabled: 'yes' })).toMatchObject({ field: 'enabled' });
    expect(refusal({ name: 'Lint', command: [ARMATURE_NODE], cwd: '/tmp' })).toMatchObject({ field: 'cwd' });
  });

  it("keeps the agent a tool writes as, by an agent's ID alone (GitHub issue #172)", () => {
    expect(parseTool({ name: 'Drafter', command: [ARMATURE_NODE], agent: ' agent:quiver/drafter ' })).toEqual({ name: 'Drafter', command: [ARMATURE_NODE], enabled: true, agent: 'agent:quiver/drafter' });
    expect(parseTool({ name: 'Lint', command: [ARMATURE_NODE] })).not.toHaveProperty('agent');
    for (const agent of ['quiver/drafter', 'agent:', 'agent:two words', 'agent:x\ny', `agent:${'a'.repeat(201)}`, 7]) {
      expect(() => parseTool({ name: 'Drafter', command: [ARMATURE_NODE], agent }), JSON.stringify(agent)).toThrow(expect.objectContaining({ status: 400, code: 'bad_tool', details: { field: 'agent' } }));
    }
  });

  it('names each tool once, regardless of case, and holds at most twenty', () => {
    expect(() => parseToolList({ tools: [{ name: 'Lint', command: [ARMATURE_NODE] }, { name: 'lint', command: [ARMATURE_NODE] }] })).toThrow(expect.objectContaining({ status: 409, code: 'tool_exists' }));
    expect(() => parseToolList({ tools: Array.from({ length: 21 }, (_, i) => ({ name: `t${i}`, command: [ARMATURE_NODE] })) })).toThrow(expect.objectContaining({ code: 'bad_tool' }));
    expect(() => parseToolList({ tools: [], extra: 1 })).toThrow(expect.objectContaining({ details: { field: 'extra' } }));
    expect(parseToolList({})).toEqual([]);
  });

  it('reads no file as an empty list, a faulty one as an answer saying why, and what it wrote as it wrote it', async () => {
    const dir = await mkdtemp(join(work, 'list-'));
    expect(await readTools(dir)).toEqual({ file: join(dir, TOOLS_FILE), tools: [] });
    const list = [tool('Lint', 'good', '/tmp/x'), { ...tool('Other', 'good', '/tmp/y'), enabled: false }];
    await writeTools(dir, list);
    expect(await readTools(dir)).toEqual({ file: join(dir, TOOLS_FILE), tools: list });
    await writeFile(join(dir, TOOLS_FILE), '{ not json');
    expect((await readTools(dir)).invalid).toContain('is not JSON');
    await writeFile(join(dir, TOOLS_FILE), JSON.stringify({ tools: [{ name: 'Lint', command: ['lint'] }] }));
    const faulty = await readTools(dir);
    expect(faulty.tools).toEqual([]);
    expect(faulty.invalid).toContain('full path');
  });
});

describe('the supervisor, over real processes', () => {
  it('starts a tool with the hub, the owner and the pairing key and nothing else of its own, logs its lines, and ends it by closing its input', async () => {
    const out = outputFile();
    const { supervisor, logged, row } = supervise();
    await supervisor.setList([tool('Lint', 'good', out)]);
    expect(row('Lint')).toMatchObject({ state: 'stopped', restarts: 0 });
    supervisor.start(context());
    await until(async () => (await records(out)).length === 1 && logged.some((l) => l.line.includes('hello from good')), 'the tool to start and write');
    const [first] = await records(out);
    expect(first!.armature).toEqual({ ARMATURE_HUB_URL: 'http://127.0.0.1:3101', ARMATURE_USER: 'demo-designer@example.edu', ARMATURE_LOCAL_TOKEN: token });
    // The rest of its environment is the core's own, without any ARMATURE_ variable whatever its case.
    const expected = Object.keys(process.env).filter((key) => !key.toUpperCase().startsWith('ARMATURE_'));
    const own = (first!.keys as string[]).filter((key) => !key.toUpperCase().startsWith('ARMATURE_') && !key.startsWith('__CF'));
    expect(own.sort()).toEqual(expected.filter((key) => !key.startsWith('__CF')).sort());
    expect(first!.cwd).toBe(await import('node:fs').then((fs) => fs.realpathSync(work)));
    expect(row('Lint')).toMatchObject({ state: 'running', pid: first!.started });
    expect(row('Lint')!.since).toMatch(/^\d{4}-/);
    // Each line in the log, named by the tool, standard error's too.
    expect(logged).toEqual(expect.arrayContaining([
      { line: 'Lint: hello from good', level: 'info', tool: 'Lint' },
      { line: 'Lint: a line on standard error', level: 'info', tool: 'Lint' },
    ]));

    await supervisor.stopAll();
    expect(await records(out)).toEqual([expect.anything(), expect.objectContaining({ ended: first!.started })]);
    expect(row('Lint')).toMatchObject({ state: 'stopped', endsWithInput: true });
    expect(row('Lint')).not.toHaveProperty('pid');
    expect(alive(first!.started as number)).toBe(false);
  });

  it('starts a tool that ends by itself again, waiting longer each time, and says so on its row', async () => {
    const out = outputFile();
    const { supervisor, logged, row } = supervise();
    await supervisor.setList([tool('Crashy', 'crash', out)]);
    supervisor.start(context());
    await until(async () => (await records(out)).length >= 3, 'three starts');
    expect(row('Crashy')!.restarts).toBeGreaterThanOrEqual(2);
    expect(row('Crashy')!.lastExit).toMatchObject({ code: 3, signal: null });
    await until(() => row('Crashy')!.state === 'waiting', 'a wait');
    expect(row('Crashy')).toMatchObject({ state: 'waiting', problem: 'Crashy ended by itself with exit code 3' });
    expect(Date.parse(row('Crashy')!.restartAt!)).toBeGreaterThan(Date.now() - 1_000);
    expect(logged.some((l) => l.level === 'warn' && /ended by itself with exit code 3; it starts again in 0\.\d s/.test(l.line))).toBe(true);
    // The waits grow: 50, 100, 200, then the bound of 400 ms.
    const waits = logged.filter((l) => l.line.includes('starts again in')).map((l) => Number(/in ([\d.]+) s/.exec(l.line)![1]));
    expect(waits.length).toBeGreaterThanOrEqual(3);
    expect(waits).toEqual([...waits].sort((x, y) => x - y));
    expect(waits[2]).toBeGreaterThan(waits[0]!);
    expect(Math.max(...waits)).toBeLessThanOrEqual(0.4);

    // Stopped, it is started no more.
    await supervisor.stopOne('Crashy');
    const count = (await records(out)).length;
    await new Promise((resolve) => setTimeout(resolve, 600));
    expect((await records(out)).length).toBe(count);
    expect(row('Crashy')).toMatchObject({ state: 'stopped' });
    expect(row('Crashy')).not.toHaveProperty('problem');
    await supervisor.stopAll();
  });

  it('ends by force a tool that does not end when its input closes, and its row says so from then on', async () => {
    const out = outputFile();
    const { supervisor, logged, row } = supervise({ inputMs: 300 });
    await supervisor.setList([tool('Deaf', 'deaf', out)]);
    supervisor.start(context());
    await until(async () => (await records(out)).length === 1 && row('Deaf')?.pid !== undefined, 'the tool to start');
    const pid = row('Deaf')!.pid!;
    await supervisor.stopAll();
    expect(alive(pid)).toBe(false);
    expect(row('Deaf')).toMatchObject({ state: 'stopped', endsWithInput: false });
    expect(logged.some((l) => l.level === 'warn' && l.line.includes('did not end within 0.3 s of its input closing'))).toBe(true);
  });

  it('marks a program that is not there failed, and tries it again only when asked', async () => {
    const missing = join(work, 'no-such-program');
    const { supervisor, logged, row } = supervise();
    await supervisor.setList([{ name: 'Missing', command: [missing], enabled: true }]);
    supervisor.start(context());
    await until(() => row('Missing')!.state === 'failed', 'the failure');
    expect(row('Missing')!.problem).toBe(`Missing could not be started: there is no program at ${missing}`);
    expect(logged.filter((l) => l.level === 'error')).toHaveLength(1);
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(logged.filter((l) => l.level === 'error')).toHaveLength(1);
    await supervisor.startOne('Missing');
    await until(() => logged.filter((l) => l.level === 'error').length === 2, 'the second try');
    await supervisor.stopAll();
    expect(row('Missing')).toMatchObject({ state: 'stopped' });
  });

  it('waits for the sign-in under oidc with no timer and one line, and starts when the core asks again (0.2.1’s rehearsal)', async () => {
    const out = outputFile();
    const { supervisor, row, logged } = supervise();
    const signedIn: { owner?: string } = {};
    await supervisor.setList([tool('Lint', 'good', out)]);
    supervisor.start(context(async () => {
      if (!signedIn.owner) throw new ApiError(401, 'signed_out', 'The app is not signed in to your instance; sign in');
      return signedIn.owner;
    }));
    await until(() => row('Lint')!.state === 'waiting', 'a wait for the sign-in');
    expect(row('Lint')).toMatchObject({ problem: 'Lint starts when you sign in (The app is not signed in to your instance; sign in)', restarts: 0 });
    expect(row('Lint')).not.toHaveProperty('restartAt');
    // Ten times the first wait passes: no timer starts it again, and nothing more is logged; only a sign-in can tell the owner.
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(await records(out)).toEqual([]);
    expect(logged.filter((l) => l.tool === 'Lint')).toEqual([{ line: 'Lint starts when you sign in (The app is not signed in to your instance; sign in)', level: 'info', tool: 'Lint' }]);
    signedIn.owner = 'sub-1234';
    supervisor.retryWaiting();
    await until(async () => (await records(out)).length === 1, 'the start');
    expect((await records(out))[0]!.armature).toMatchObject({ ARMATURE_USER: 'sub-1234' });
    expect(logged.some((l) => l.level === 'warn')).toBe(false);
    await supervisor.stopAll();
  });

  it('waits with the growing wait when the owner cannot be learned for another reason, the instance away, say', async () => {
    const out = outputFile();
    const { supervisor, row, logged } = supervise();
    let asked = 0;
    await supervisor.setList([tool('Lint', 'good', out)]);
    supervisor.start(context(async () => {
      asked += 1;
      if (asked < 3) throw new ApiError(503, 'issuer_unreachable', 'The sign-in provider could not be reached');
      return 'sub-1234';
    }));
    await until(() => row('Lint')!.state === 'waiting', 'a timed wait');
    expect(row('Lint')!.problem).toBe('Lint waits to learn who you are on the instance (The sign-in provider could not be reached)');
    expect(row('Lint')!.restartAt).toBeDefined();
    // Started again by its timer, with no one asking, once the provider answers.
    await until(async () => (await records(out)).length === 1, 'the start after two waits');
    expect(logged.filter((l) => l.level === 'warn' && l.line.startsWith('Lint waits to learn who you are'))).toHaveLength(2);
    await supervisor.stopAll();
  });

  it('starts a running tool again with a new pairing key', async () => {
    const out = outputFile();
    const { supervisor } = supervise();
    await supervisor.setList([tool('Lint', 'good', out)]);
    supervisor.start(context());
    await until(async () => (await records(out)).length === 1, 'the start');
    token = 'b'.repeat(64);
    await supervisor.restartLive();
    await until(async () => (await records(out)).filter((r) => r.started).length === 2, 'the second start');
    const starts = (await records(out)).filter((r) => r.started);
    expect(starts.map((r) => (r.armature as Record<string, string>).ARMATURE_LOCAL_TOKEN)).toEqual(['a'.repeat(64), 'b'.repeat(64)]);
    await supervisor.stopAll();
  });

  it('follows a new list: a tool added starts, one changed starts again with its command, one disabled or removed stops', async () => {
    const [a, b, c] = [outputFile(), outputFile(), outputFile()];
    const { supervisor, row } = supervise();
    supervisor.start(context());
    await supervisor.setList([tool('A', 'good', a), tool('B', 'good', b)]);
    await until(async () => (await records(a)).length === 1 && (await records(b)).length === 1, 'both to start');
    await supervisor.setList([tool('A', 'good', c), { ...tool('B', 'good', b), enabled: false }]);
    // A stopped and started on its new command; B stopped and left so.
    expect((await records(a)).some((r) => r.ended)).toBe(true);
    expect((await records(b)).some((r) => r.ended)).toBe(true);
    await until(async () => (await records(c)).length === 1, 'A on its new command');
    expect(row('B')).toMatchObject({ state: 'stopped', enabled: false });
    await supervisor.setList([]);
    expect((await records(c)).some((r) => r.ended)).toBe(true);
    expect(supervisor.rows()).toEqual([]);
    await supervisor.stopAll();
  });

  it('keeps a noisy tool to its lines a minute in the log, and says it left the rest out', async () => {
    const out = outputFile();
    const { supervisor, logged } = supervise({ linesPerMinute: 10 });
    await supervisor.setList([tool('Chatty', 'chatty', out)]);
    supervisor.start(context());
    await until(() => logged.some((l) => l.line.includes('lines a minute')), 'the notice');
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(logged.filter((l) => l.line.startsWith('Chatty: '))).toHaveLength(10);
    expect(logged.filter((l) => l.line.includes('more than 10 lines a minute'))).toHaveLength(1);
    await supervisor.stopAll();
  });
});
