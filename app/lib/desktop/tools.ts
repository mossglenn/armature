import { spawn, type ChildProcess } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { createInterface } from 'node:readline';
import { ApiError } from '../api/errors';
import { writeWhole } from '../workspaceFolder';

/**
 * The desktop program's Tools list (docs/lint-plan.md §10, step 1, decided
 * 2026-11-12; §15 step P1; docs/desktop-program-plan.md §7): commands the
 * person adds, which the core starts once the hub is listening, with the
 * hub's address, the owner and the pairing key in their environment, starts
 * again with a growing wait when one ends, and stops before the hub stops and
 * the folder's lock is released. A launched tool has the authority a paired
 * one has, no more: the person typed the command, as they would in a
 * terminal (§10, "Same authority as pairing").
 *
 * The list is `tools.json` in the program's data folder, beside
 * `settings.json`, which is the person's alone (0700, C12), and never in the
 * workspaces folder, which may be synced: a command is code to run, and a
 * file another computer can write would run it here. The core writes the
 * file; no route does, so a tool on loopback holding the pairing key cannot
 * add a command to the list, as it cannot relax `checks.json`.
 *
 * Three rules of the plan become rules here:
 *
 * - **A child ends when its standard input closes.** Each tool's standard
 *   input is a pipe from the core, written to never and closed to stop it.
 *   The core's own input is the shell's pipe, so a shell killed outright ends
 *   the core, the core's end closes every tool's pipe, and a tool that keeps
 *   the rule ends with it, wherever the chain is cut. A tool that does not
 *   end within `inputMs` of its input closing is ended by force, and its row
 *   says so from then on (`endsWithInput: false`), since a kill of the shell
 *   would leave it running. On Windows the system goes further: libuv starts
 *   every child in a job object that kills its processes when the core ends
 *   (`KILL_ON_JOB_CLOSE`), so a core ended outright takes every tool with it
 *   at once, one that ignores its input too, and none has a moment to finish
 *   (bundle.test.ts asserts both systems' ways).
 * - **JavaScript tools run on the program's Node.** A command whose first
 *   word is `armature-node` runs on the Node the core runs on, the
 *   `armature-node` the program ships, signed with it. Any other first word
 *   is an absolute path: the shell starts the core with a cleared environment
 *   (core.rs `KEPT_ENVIRONMENT`, the 2026-11-09 review's S1), so there is no
 *   `PATH` to look a bare name up in, and a GUI program's `PATH` would not be
 *   the person's terminal's anyway.
 * - **The environment carries the hub, the owner and the pairing key and
 *   nothing else the shell holds.** A tool gets the core's own environment
 *   (which the shell has already cut down to the system's folders) without
 *   any `ARMATURE_` variable in it, then `ARMATURE_HUB_URL`, `ARMATURE_USER`
 *   and `ARMATURE_LOCAL_TOKEN`. No credential for the instance reaches a tool
 *   (plan §6: a tool reaches the remote only through the hub's forwarding).
 *
 * What a tool writes on its standard output and error goes to the log as
 * lines named by the tool, each cut to `MAX_LINE`, at most `linesPerMinute` a
 * minute, so a noisy tool cannot crowd the hub's own lines out of the
 * shell's keeping of the latest 500.
 */

export const TOOLS_FILE = 'tools.json';

/** The first word that names the program's own Node (docs/lint-plan.md §10: "JavaScript plugins run on the bundled `armature-node`"). */
export const ARMATURE_NODE = 'armature-node';

/** The most tools a list holds: a designer's laptop runs two or three (§10), each a Node process of 60 to 84 MiB. */
export const MAX_TOOLS = 20;

/** The longest output line kept, in characters; the rest is cut and marked. */
export const MAX_LINE = 2000;

export interface ToolDefinition {
  /** How the person and the log name it; unique in the list, regardless of case. */
  name: string;
  /** The program and its arguments, as words, never through a shell: the first is `armature-node` or an absolute path. */
  command: string[];
  /** Whether it runs with the hub; Stop on the Tools page clears it, so a stopped tool stays stopped at the next start. */
  enabled: boolean;
  /**
   * The external identifier of the agent the tool writes as (`agent:…`), once the person has registered it on
   * the instance from the Tools page (`registerAgent` in ./core.ts; GitHub issue #172). Recorded so the row can say
   * which agent is the tool's; nothing reaches the tool from it.
   */
  agent?: string;
}

const bad = (field: string, message: string) => new ApiError(400, 'bad_tool', message, { field });

/** An agent's external identifier as the Tools list takes it: `agent:` and one word of at most 200 characters, as the instance's registry names agents (identity.ts, `isAgentExternalId`). */
export const AGENT_ID = /^agent:[^\s\u0000-\u001f\u007f]{1,200}$/;

/** An agent's external identifier, checked; throws 400 `bad_tool` naming `agent`. */
export function parseAgent(value: unknown): string {
  if (typeof value !== 'string' || !AGENT_ID.test(value.trim())) {
    throw bad('agent', 'agent must be an agent\'s ID: agent: and then one word, such as agent:quiver/drafter');
  }
  return value.trim();
}

export type ToolState = 'stopped' | 'running' | 'stopping' | 'waiting' | 'failed';

/** A tool as the Tools page shows it: its definition and what it is doing. */
export interface ToolRow extends ToolDefinition {
  state: ToolState;
  pid?: number;
  /** When the running process started. */
  since?: string;
  /** Starts in a row that ended within `steadyMs`; what the wait before the next start grows with. */
  restarts: number;
  /** When a waiting tool is started again. */
  restartAt?: string;
  /** How the last process ended when nobody asked it to. */
  lastExit?: { code: number | null; signal: string | null; at: string };
  /** Why the tool is waiting or failed, as a sentence for the page. */
  problem?: string;
  /** False once the tool did not end when its input closed and had to be ended by force; true once it did end so; unknown before its first stop. */
  endsWithInput?: boolean;
}

export interface ToolList {
  /** The file's path, for the page to show. */
  file: string;
  tools: ToolDefinition[];
  /** Why the file cannot be read as a list; until it is put right or removed, no tool runs and the list is not changed. */
  invalid?: string;
}

/** One tool as given, checked; throws 400 `bad_tool` naming the field. */
export function parseTool(value: unknown, at = 'tool'): ToolDefinition {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw bad(at, `${at} must be an object with a name and a command`);
  const given = value as Record<string, unknown>;
  for (const key of Object.keys(given)) {
    if (!['name', 'command', 'enabled', 'agent'].includes(key)) throw bad(key, `${key} is not a field of a tool (known: name, command, enabled, agent)`);
  }
  const { name, command, enabled, agent } = given;
  if (typeof name !== 'string' || !name.trim()) throw bad('name', 'name must be a non-empty string');
  const trimmed = name.trim();
  if (trimmed.length > 60 || /[\u0000-\u001f\u007f]/.test(trimmed)) throw bad('name', 'name must be one line of at most 60 characters');
  // The tool's own executable, not the desktop app, here and below: vocabulary-allow: program
  if (!Array.isArray(command) || command.length === 0) throw bad('command', 'command must be a list of words: the program, then its arguments');
  if (command.length > 100) throw bad('command', 'command must have at most 100 words');
  for (const word of command) {
    if (typeof word !== 'string' || word.length > 4096 || /\u0000/.test(word)) throw bad('command', 'each word of command must be a string of at most 4096 characters');
  }
  const words = command as string[];
  const program = words[0]!;
  if (program !== ARMATURE_NODE && !isAbsolute(program)) {
    throw bad(
      'command',
      `The command must begin with the full path of the program (such as /usr/local/bin/tool), or with ${ARMATURE_NODE} for a JavaScript tool run on the app's own Node; ${JSON.stringify(program)} is neither, and the app has no search path to find it on`
    );
  }
  if (enabled !== undefined && typeof enabled !== 'boolean') throw bad('enabled', 'enabled must be true or false');
  return { name: trimmed, command: [...words], enabled: enabled ?? true, ...(agent === undefined ? {} : { agent: parseAgent(agent) }) };
}

/** A whole list as the file holds it, checked: `{ "tools": [...] }`, each tool valid and named once. */
export function parseToolList(value: unknown): ToolDefinition[] {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw bad('tools', 'The list is a JSON object with tools');
  const given = value as Record<string, unknown>;
  for (const key of Object.keys(given)) {
    if (key !== 'tools') throw bad(key, `${key} is not a field of the list (known: tools)`);
  }
  const { tools } = given;
  if (tools === undefined) return [];
  if (!Array.isArray(tools)) throw bad('tools', 'tools must be a list');
  if (tools.length > MAX_TOOLS) throw bad('tools', `The list holds at most ${MAX_TOOLS} tools`);
  const list = tools.map((tool, index) => parseTool(tool, `tools[${index}]`));
  const seen = new Set<string>();
  for (const tool of list) {
    const key = tool.name.toLowerCase();
    if (seen.has(key)) throw new ApiError(409, 'tool_exists', `Two tools are named ${tool.name}; each tool has its own name`, { field: 'name', name: tool.name });
    seen.add(key);
  }
  return list;
}

/** The list in `dataDir`: empty when there is no file; a file that cannot be read as a list is an answer with `invalid`, never an error. */
export async function readTools(dataDir: string): Promise<ToolList> {
  const file = join(dataDir, TOOLS_FILE);
  let text: string;
  try {
    text = await readFile(file, 'utf8');
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === 'ENOENT' || code === 'ENOTDIR') return { file, tools: [] };
    return { file, tools: [], invalid: `${file} is there and could not be read: ${(err as Error).message}` };
  }
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { file, tools: [], invalid: `${file} is not JSON; correct it or remove it` };
  }
  try {
    return { file, tools: parseToolList(value) };
  } catch (err) {
    if (err instanceof ApiError) return { file, tools: [], invalid: `${file}: ${err.message}; correct it or remove it` };
    throw err;
  }
}

/** One write of the list at a time, as the settings (C12). */
let writing: Promise<void> = Promise.resolve();

/** Writes the list to `dataDir` whole, after any write already under way. */
export function writeTools(dataDir: string, tools: ToolDefinition[]): Promise<void> {
  const write = writing.then(() => writeWhole(join(dataDir, TOOLS_FILE), `${JSON.stringify({ tools }, null, 2)}\n`));
  writing = write.catch(() => undefined);
  return write;
}

/** What a launch needs from the host, read at each launch: the pairing key may be reset and the owner learned while the hub runs. */
export interface ToolContext {
  hubUrl: string;
  localToken: () => string;
  /** The owner as `Armature-User` names them; may ask the instance (under oidc), and may fail offline or signed out. */
  user: () => Promise<string>;
}

export interface SupervisorOptions {
  /** A line for the log: the tool's own output, or what the supervisor did with it. */
  log: (line: string, level: 'info' | 'warn' | 'error', tool: string) => void;
  /** Called with the rows whenever one changes, for the Tools page. */
  changed: (rows: ToolRow[]) => void;
  /** The environment a tool starts from, before the hub's three variables; the core's own by default. */
  environment?: NodeJS.ProcessEnv;
  /** The Node `armature-node` names; the one running the core by default. */
  node?: string;
  /** The folder a tool starts in; the person's home folder by default, as a terminal opens there. */
  cwd?: string;
  /** The wait before a start after an end: `firstMs`, doubled each time up to `maxMs`; a process that ran `steadyMs` starts the count again. */
  backoff?: { firstMs: number; maxMs: number; steadyMs: number };
  /** How long a tool has to end once its input closes, then once it is told to end, before it is killed outright. */
  grace?: { inputMs: number; termMs: number };
  linesPerMinute?: number;
  now?: () => number;
}

interface Process {
  child?: ChildProcess;
  state: ToolState;
  /** Counts every launch and stop, so an exit or a wait that belongs to an earlier one is ignored. */
  generation: number;
  pid?: number;
  startedAt?: number;
  restarts: number;
  restartAt?: number;
  timer?: NodeJS.Timeout;
  lastExit?: ToolRow['lastExit'];
  problem?: string;
  endsWithInput?: boolean;
  /** Set while the supervisor ends the process, so its exit is not taken for a crash. */
  ending?: Promise<void>;
  exited?: Promise<void>;
  lines: { windowStart: number; count: number; dropped: number };
}

const DEFAULT_BACKOFF = { firstMs: 1_000, maxMs: 60_000, steadyMs: 60_000 };
/** Within the shell's five seconds for `stop` (core.rs `STOP_WAIT`), with the hub's own close after it. */
const DEFAULT_GRACE = { inputMs: 2_000, termMs: 1_000 };
const DEFAULT_LINES_PER_MINUTE = 600;

/** The core's environment as a tool's starting point: every `ARMATURE_` variable left out, whatever its case (Windows ignores it). */
function withoutArmature(environment: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  // Cast: the project's types make NODE_ENV required in an environment, which a tool's need not have.
  const out = {} as NodeJS.ProcessEnv;
  for (const [key, value] of Object.entries(environment)) {
    if (value !== undefined && !key.toUpperCase().startsWith('ARMATURE_')) out[key] = value;
  }
  return out;
}

const seconds = (ms: number) => `${Math.round(ms / 100) / 10} s`;

/** How a process ended, for a sentence. */
const ending = (code: number | null, signal: string | null) => (signal ? `on the signal ${signal}` : `with exit code ${code}`);

/**
 * Starts, watches and stops the tools of one list. `start` is called once the hub listens, `stopAll`
 * before it closes; between them each enabled tool runs, and is started again after it ends.
 */
export class ToolSupervisor {
  private definitions: ToolDefinition[] = [];
  private readonly processes = new Map<string, Process>();
  private context: ToolContext | undefined;
  private readonly backoff: Required<SupervisorOptions>['backoff'];
  private readonly grace: Required<SupervisorOptions>['grace'];
  private readonly linesPerMinute: number;
  private readonly now: () => number;

  constructor(private readonly options: SupervisorOptions) {
    this.backoff = options.backoff ?? DEFAULT_BACKOFF;
    this.grace = options.grace ?? DEFAULT_GRACE;
    this.linesPerMinute = options.linesPerMinute ?? DEFAULT_LINES_PER_MINUTE;
    this.now = options.now ?? Date.now;
  }

  /** The rows, in the list's order. */
  rows(): ToolRow[] {
    return this.definitions.map((definition) => {
      const p = this.processes.get(definition.name);
      const at = (ms: number | undefined) => (ms === undefined ? undefined : new Date(ms).toISOString());
      return {
        ...definition,
        command: [...definition.command],
        state: p?.state ?? 'stopped',
        ...(p?.pid !== undefined && (p.state === 'running' || p.state === 'stopping') ? { pid: p.pid, since: at(p.startedAt) } : {}),
        restarts: p?.restarts ?? 0,
        ...(p?.state === 'waiting' && p.restartAt !== undefined ? { restartAt: at(p.restartAt) } : {}),
        ...(p?.lastExit ? { lastExit: p.lastExit } : {}),
        ...(p?.problem && (p.state === 'waiting' || p.state === 'failed') ? { problem: p.problem } : {}),
        ...(p?.endsWithInput !== undefined ? { endsWithInput: p.endsWithInput } : {}),
      };
    });
  }

  /** Whether the hub is up, as far as the tools are concerned. */
  get started(): boolean {
    return this.context !== undefined;
  }

  /**
   * The list replaced by `next` (read at the data folder's opening, or written by a request): a tool
   * no longer listed, or no longer enabled, is stopped; one newly listed and enabled is started if the
   * hub is up; one whose command changed is started again with it.
   */
  async setList(next: ToolDefinition[]): Promise<void> {
    const before = new Map(this.definitions.map((d) => [d.name, d]));
    this.definitions = next.map((d) => ({ ...d, command: [...d.command] }));
    const after = new Map(this.definitions.map((d) => [d.name, d]));
    const work: Promise<void>[] = [];
    for (const [name, old] of before) {
      const now = after.get(name);
      if (!now || !now.enabled || JSON.stringify(now.command) !== JSON.stringify(old.command)) work.push(this.end(name, !now));
    }
    await Promise.all(work);
    for (const definition of this.definitions) {
      const p = this.processes.get(definition.name);
      if (definition.enabled && this.context && (!p || p.state === 'stopped')) void this.launch(definition.name, true);
    }
    this.announce();
  }

  /** The hub listens: every enabled tool starts. */
  start(context: ToolContext): void {
    this.context = context;
    for (const definition of this.definitions) if (definition.enabled) void this.launch(definition.name, true);
  }

  /** The hub is about to close: every tool is ended, and none starts until `start`. Resolves once all have exited. */
  async stopAll(): Promise<void> {
    this.context = undefined;
    await Promise.all([...this.processes.keys()].map((name) => this.end(name, false)));
  }

  /** Starts one tool now, whatever it was doing: a failed one tried again, a waiting one without its wait. */
  async startOne(name: string): Promise<void> {
    await this.end(name, false);
    const p = this.processes.get(name);
    if (p) p.restarts = 0;
    if (this.context) await this.launch(name, true);
  }

  /** Ends one tool; it stays stopped until it is started or the hub starts again with it enabled. */
  stopOne(name: string): Promise<void> {
    return this.end(name, false);
  }

  /**
   * Every tool that is running or waiting started again, with what the context now gives: after a new
   * pairing key, which a tool holding the old one could not write with.
   */
  async restartLive(): Promise<void> {
    const live = [...this.processes].filter(([, p]) => p.state === 'running' || p.state === 'waiting').map(([name]) => name);
    await Promise.all(live.map((name) => this.end(name, false)));
    if (this.context) for (const name of live) void this.launch(name, true);
  }

  /** Tools waiting to start (for the owner, say, before the sign-in) are started now, without the rest of their wait. */
  retryWaiting(): void {
    if (!this.context) return;
    for (const [name, p] of this.processes) if (p.state === 'waiting') void this.launch(name, false);
  }

  private processOf(name: string): Process {
    let p = this.processes.get(name);
    if (!p) {
      p = { state: 'stopped', generation: 0, restarts: 0, lines: { windowStart: this.now(), count: 0, dropped: 0 } };
      this.processes.set(name, p);
    }
    return p;
  }

  private announce(): void {
    this.options.changed(this.rows());
  }

  /** Waits, then starts the tool again: after an end nobody asked for, or a launch that could not learn the owner. */
  private wait(name: string, p: Process, problem: string): void {
    const delay = Math.min(this.backoff.firstMs * 2 ** Math.max(0, p.restarts - 1), this.backoff.maxMs);
    p.state = 'waiting';
    p.problem = problem;
    p.restartAt = this.now() + delay;
    const generation = p.generation;
    clearTimeout(p.timer);
    p.timer = setTimeout(() => {
      if (p.generation === generation && p.state === 'waiting') void this.launch(name, false);
    }, delay);
    p.timer.unref?.();
    this.options.log(`${problem}; it starts again in ${seconds(delay)}`, 'warn', name);
  }

  /**
   * Waits for the sign-in, with no timer: only a sign-in can tell the owner, and the core calls
   * `retryWaiting` when one arrives (a sign-in, or the keychain's credential after a start). Until
   * 0.2.1's rehearsal this was the timed wait above, which logged a warning at every doubling for as
   * long as the person stayed signed out, and one at every start under oidc, since the tools started
   * before the shell's credential arrived. Not a restart: the count of ends in a row is left as it was.
   */
  private waitForSignIn(name: string, p: Process, problem: string): void {
    clearTimeout(p.timer);
    p.timer = undefined;
    p.state = 'waiting';
    p.problem = problem;
    p.restartAt = undefined;
    this.options.log(problem, 'info', name);
  }

  /** `fresh`: a start the person or the hub asked for, which begins the count of restarts again. */
  private async launch(name: string, fresh: boolean): Promise<void> {
    const definition = this.definitions.find((d) => d.name === name);
    const context = this.context;
    if (!definition || !context) return;
    const p = this.processOf(name);
    if (p.state === 'running' || p.state === 'stopping') return;
    clearTimeout(p.timer);
    p.timer = undefined;
    p.problem = undefined;
    if (fresh) p.restarts = 0;
    const generation = ++p.generation;
    let user: string;
    try {
      user = await context.user();
    } catch (err) {
      if (p.generation !== generation || this.context !== context) return;
      const reason = err instanceof Error ? err.message : String(err);
      if (err instanceof ApiError && err.code === 'signed_out') this.waitForSignIn(name, p, `${name} starts when you sign in (${reason})`);
      else {
        p.restarts += 1;
        this.wait(name, p, `${name} waits to learn who you are on the instance (${reason})`);
      }
      this.announce();
      return;
    }
    if (p.generation !== generation || this.context !== context) return;

    const [program, ...args] = definition.command;
    const file = program === ARMATURE_NODE ? (this.options.node ?? process.execPath) : program!;
    const env = {
      ...withoutArmature(this.options.environment ?? process.env),
      ARMATURE_HUB_URL: context.hubUrl,
      ARMATURE_USER: user,
      ARMATURE_LOCAL_TOKEN: context.localToken(),
    };
    let cwd = this.options.cwd;
    if (cwd === undefined) {
      try {
        cwd = homedir();
      } catch {
        cwd = undefined;
      }
    }
    let child: ChildProcess;
    try {
      // Never through a shell: the words are the program's arguments as the person gave them.
      child = spawn(file, args, { env, cwd, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, shell: false });
    } catch (err) {
      this.failed(name, p, file, err);
      return;
    }
    p.child = child;
    p.state = 'running';
    let spawned = false;
    // Settled by the exit, or by a start that failed, after which no exit comes: a stop meanwhile need not wait its whole grace (the review of 2026-11-26).
    let settle: () => void = () => undefined;
    p.exited = new Promise<void>((resolve) => (settle = resolve));
    child.once('spawn', () => {
      spawned = true;
      if (p.generation !== generation) return;
      p.pid = child.pid;
      p.startedAt = this.now();
      this.options.log(`${name} started (process ${child.pid})`, 'info', name);
      this.announce();
    });
    child.once('error', (err) => {
      // After the spawn an 'error' is a failed kill or write, which the exit settles; before it, the program could not be started.
      if (spawned) return;
      settle();
      if (p.generation === generation) this.failed(name, p, file, err);
    });
    // The tool may end with its input still open to it, and a write never comes; a closed pipe is not the core's failure.
    child.stdin?.on('error', () => undefined);
    for (const stream of [child.stdout, child.stderr]) {
      if (!stream) continue;
      const lines = createInterface({ input: stream, crlfDelay: Infinity });
      lines.on('line', (line) => this.line(name, p, line));
      stream.on('error', () => undefined);
    }
    {
      child.once('exit', (code, signal) => {
        settle();
        if (p.generation !== generation || p.ending) return;
        if (!spawned) return;
        const ranFor = this.now() - (p.startedAt ?? this.now());
        p.child = undefined;
        p.pid = undefined;
        p.lastExit = { code, signal, at: new Date(this.now()).toISOString() };
        p.restarts = ranFor >= this.backoff.steadyMs ? 1 : p.restarts + 1;
        if (!this.context) {
          p.state = 'stopped';
          this.announce();
          return;
        }
        this.wait(name, p, `${name} ended by itself ${ending(code, signal)}`);
        this.announce();
      });
    }
    this.announce();
  }

  private failed(name: string, p: Process, file: string, err: unknown): void {
    const code = (err as NodeJS.ErrnoException).code;
    const why =
      code === 'ENOENT'
        ? // The tool's executable: vocabulary-allow: program
          `there is no program at ${file}`
        : code === 'EACCES'
          ? // vocabulary-allow: program
            `${file} is not a program this account may run`
          : code === 'EINVAL' && process.platform === 'win32'
            ? // The tool's executable, and Windows' command shell: vocabulary-allow: program, shell
              `${file} cannot be started directly (a .cmd or .bat file needs a shell); give the program it runs instead, or ${ARMATURE_NODE} and the script`
            : err instanceof Error
              ? err.message
              : String(err);
    p.child = undefined;
    p.pid = undefined;
    p.state = 'failed';
    p.problem = `${name} could not be started: ${why}`;
    this.options.log(`${p.problem}; it is not started again until you start it`, 'error', name);
    this.announce();
  }

  /** A line of the tool's output for the log, cut to `MAX_LINE`, within the tool's lines a minute. */
  private line(name: string, p: Process, raw: string): void {
    const now = this.now();
    const lines = p.lines;
    if (now - lines.windowStart >= 60_000) {
      if (lines.dropped > 0) this.options.log(`${lines.dropped} more lines from ${name} were not kept`, 'warn', name);
      lines.windowStart = now;
      lines.count = 0;
      lines.dropped = 0;
    }
    if (lines.count >= this.linesPerMinute) {
      if (lines.dropped === 0) this.options.log(`${name} writes more than ${this.linesPerMinute} lines a minute; the rest of this minute's are not kept`, 'warn', name);
      lines.dropped += 1;
      return;
    }
    lines.count += 1;
    const line = raw.length > MAX_LINE ? `${raw.slice(0, MAX_LINE)} … (cut)` : raw;
    this.options.log(`${name}: ${line}`, 'info', name);
  }

  /**
   * Ends the tool's process, if it has one: its input closed, then, after `inputMs`, a request to end,
   * then, after `termMs`, a kill. `forget`: the tool is gone from the list, and its record with it.
   */
  private end(name: string, forget: boolean): Promise<void> {
    const p = this.processes.get(name);
    if (!p) return Promise.resolve();
    p.generation += 1;
    clearTimeout(p.timer);
    p.timer = undefined;
    const child = p.child;
    if (!child || p.ending) {
      // Nothing running (a tool waiting to start again, or one that failed), or an end already under way to wait for.
      return (p.ending ?? Promise.resolve()).then(() => {
        if (forget) this.processes.delete(name);
        else if (p.state !== 'running') {
          p.state = 'stopped';
          p.problem = undefined;
        }
        this.announce();
      });
    }
    p.state = 'stopping';
    this.announce();
    const exited = p.exited ?? Promise.resolve();
    const within = (ms: number) => {
      let timer: NodeJS.Timeout | undefined;
      return Promise.race([exited.then(() => true), new Promise<boolean>((resolve) => (timer = setTimeout(() => resolve(false), ms)))]).finally(() => clearTimeout(timer));
    };
    p.ending = (async () => {
      child.stdin?.end();
      if (await within(this.grace.inputMs)) {
        p.endsWithInput = true;
      } else {
        p.endsWithInput = false;
        this.options.log(
          `${name} did not end within ${seconds(this.grace.inputMs)} of its input closing, so it is ended by force. A tool the app starts should end when its standard input closes; this one may outlive the app if the app is ended outright`,
          'warn',
          name
        );
        child.kill();
        if (!(await within(this.grace.termMs))) {
          child.kill('SIGKILL');
          await within(500);
        }
      }
      this.options.log(`${name} stopped`, 'info', name);
    })().finally(() => {
      p.ending = undefined;
      p.child = undefined;
      p.pid = undefined;
      p.state = 'stopped';
      p.problem = undefined;
      if (forget) this.processes.delete(name);
      this.announce();
    });
    return p.ending;
  }
}
