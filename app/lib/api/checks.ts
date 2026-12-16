import { createHash, randomUUID } from 'node:crypto';
import type { Context } from 'hono';
import type { TerminusDocument } from './store';
import { ApiError } from './errors';
import { CHECK_OVERRIDE_TRAILER, CHECK_TRAILER, LOCAL_CHECK_OVERRIDE_TRAILER } from './trailers';

/**
 * Check runs (architecture decision record ADR-0070 decisions 3 and 4): a
 * plugin's verdict about one commit, kept by the hub outside the design graph.
 *
 * A run is derived, recomputable at any commit, and a plugin's opinion, so it
 * is never a record: it is held in memory, bounded to the newest `RUNS_KEPT`
 * per check and branch, and gone after a restart, when the feed's
 * `hub.started` tells plugins to report again (open question 2, decided
 * 2026-11-12: persisted when merges stalled after a restart are seen). What
 * a merge relied on outlives the run as the merge commit's trailers (decision
 * 7). One store per hub (`createApp`), so two hubs in one process keep their
 * runs apart.
 *
 * `paramsHash` is how a run says which settings it ran under: the SHA-256 of
 * a requirement's `params` in a canonical form, keys sorted at every depth, no
 * whitespace, numbers as JSON prints them. The hub computes it over the value
 * as the store returns it and serves it beside `params`, since the store
 * returns a JSON value's keys in an order of its own and `1.0` as `1`
 * (platform check AP2b): a plugin copies the hub's hash rather than hashing
 * the text it sent.
 */

export const RUNS_KEPT = 50;

declare module 'hono' {
  interface ContextVariableMap {
    /** The runs this hub holds, one store per app (`createApp`). */
    runs?: RunStore;
  }
}

/** The run store of the hub serving this request. */
export function runsOf(c: Context): RunStore {
  const runs = c.get('runs');
  if (!runs) throw new Error('No run store on the request; mount the routes through createApp');
  return runs;
}

export const CONCLUSIONS = ['pass', 'fail', 'neutral', 'error'] as const;
export type Conclusion = (typeof CONCLUSIONS)[number];

export interface CheckRun {
  /** Minted by the hub. */
  id: string;
  /** The check's name, as the requirement spells it. */
  check: string;
  /** The commit the verdict is about, which the store holds. */
  commit: string;
  /** The branch the plugin read the commit on. */
  branch: string;
  conclusion: Conclusion;
  /** Text for a person; the hub neither reads nor aggregates it (decision 11). */
  summary?: string;
  /** Counts by a key the plugin chooses, such as `{ require: 2, warn: 5 }`. */
  counts?: Record<string, number>;
  /** The hash of the `params` the plugin ran with (`sha256:<hex>`); absent for a check no requirement names. */
  paramsHash?: string;
  /** Where the full result is, outside the hub. */
  detailsUrl?: string;
  /** `User/<id>`: the author of the request, an agent under `Armature-Agent` (decision 4). */
  reporter: string;
  /** `User/<id>`: the person an agent under `Armature-Agent` acted for; absent when the reporter posted under its own credential. */
  onBehalfOf?: string;
  /** When the hub recorded it, ISO 8601. */
  reportedAt: string;
}

export type RunInput = Omit<CheckRun, 'id' | 'reporter' | 'onBehalfOf' | 'reportedAt'>;

export interface RunQuery {
  commit?: string;
  branch?: string;
  check?: string;
}

/** The runs a hub holds: newest `RUNS_KEPT` per check and branch, newest first. */
export class RunStore {
  private readonly runs = new Map<string, CheckRun[]>();

  record(input: RunInput, reporter: string, now = new Date(), onBehalfOf?: string): CheckRun {
    const run: CheckRun = { ...input, id: randomUUID(), reporter, ...(onBehalfOf !== undefined ? { onBehalfOf } : {}), reportedAt: now.toISOString() };
    const key = `${run.branch}\u0000${run.check}`;
    const kept = this.runs.get(key) ?? [];
    kept.unshift(run);
    if (kept.length > RUNS_KEPT) kept.length = RUNS_KEPT;
    this.runs.set(key, kept);
    return run;
  }

  /** Every run matching the query, newest first across checks and branches. */
  list(query: RunQuery = {}): CheckRun[] {
    const all: CheckRun[] = [];
    for (const kept of this.runs.values()) {
      for (const run of kept) {
        if (query.commit !== undefined && run.commit !== query.commit) continue;
        if (query.branch !== undefined && run.branch !== query.branch) continue;
        if (query.check !== undefined && run.check !== query.check) continue;
        all.push(run);
      }
    }
    return all.sort((a, b) => b.reportedAt.localeCompare(a.reportedAt));
  }
}

/** The canonical text of a JSON value: keys sorted at every depth, no whitespace, numbers as JSON prints them. */
export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

/** `sha256:<hex>` over the canonical form; the shape a run's `paramsHash` must have. */
export const paramsHash = (params: unknown): string => `sha256:${createHash('sha256').update(canonicalJson(params)).digest('hex')}`;

export const PARAMS_HASH = /^sha256:[0-9a-f]{64}$/;

/**
 * The one question the hub answers about requirements (decision 5): which of
 * those in force apply to a merge from `from` into `target`. Those naming the
 * target (`main` when a record names none), those `locked`, filtered by
 * `fromPrefix` against the source when one is given; with no source every
 * prefix is kept.
 */
export function requirementsFor(requirements: TerminusDocument[], target: string, from?: string): TerminusDocument[] {
  return requirements
    .filter((r) => r.locked === true || ((r.branch as string | undefined) ?? 'main') === target)
    .filter((r) => from === undefined || typeof r.fromPrefix !== 'string' || from.startsWith(r.fromPrefix));
}

/**
 * What the merge gate found for one requirement (decision 6): the newest run
 * at the source's head by the requirement's reporter under its current
 * `paramsHash`, or `pending` when there is none. A run by anyone else, or
 * under other settings, is advisory and does not count; so is one a person
 * posted naming the reporter in `Armature-Agent`, since any person may name
 * any agent there and the reporter's verdict is the authority here
 * (decision 4: a service holding its own credential; the review of
 * 2026-12-16).
 */
export interface CheckVerdict {
  check: string;
  /** The `CheckRequirement`'s id. */
  requirement: string;
  level: 'Required' | 'Advisory';
  locked: boolean;
  /** `User/<id>`, the agent whose runs count; absent on a personal requirement, where anyone's run on the machine counts. */
  reporter?: string;
  paramsHash: string;
  conclusion: Conclusion | 'pending';
  /** The run that counted. */
  run?: { id: string; reportedAt: string; summary?: string; detailsUrl?: string };
  /** `pass` or `neutral` (decision 6, step 3). */
  satisfied: boolean;
  /** A person with the right to merge took the requirement on themselves, with this reason; set only where the requirement was not satisfied. */
  overridden?: { reason: string };
}

/** The verdict for each requirement at `commit`, the source's head; `overrides` maps a check's name to the reason given. */
export function verdictsOf(requirements: TerminusDocument[], runs: RunStore, commit: string, overrides: ReadonlyMap<string, string> = new Map()): CheckVerdict[] {
  return requirements.map((requirement) => {
    const check = String(requirement.check);
    const hash = paramsHash(requirement.params);
    // A personal requirement names no reporter: every tool on the machine acts as its owner (decision 8).
    // One that names a reporter counts only its own credential's runs, filtered before the newest is taken,
    // so a run posted for a person under that agent's name neither counts nor hides the reporter's own.
    const counts = (r: CheckRun) => requirement.reporter === undefined || (r.reporter === requirement.reporter && r.onBehalfOf === undefined);
    const run = runs.list({ commit, check }).find((r) => counts(r) && r.paramsHash === hash);
    const satisfied = run?.conclusion === 'pass' || run?.conclusion === 'neutral';
    const level = requirement.level === 'Advisory' ? 'Advisory' : 'Required';
    const reason = overrides.get(check);
    return {
      check,
      requirement: requirement['@id'],
      level,
      locked: requirement.locked === true,
      ...(requirement.reporter !== undefined ? { reporter: String(requirement.reporter) } : {}),
      paramsHash: hash,
      conclusion: run?.conclusion ?? 'pending',
      ...(run ? { run: { id: run.id, reportedAt: run.reportedAt, ...(run.summary !== undefined ? { summary: run.summary } : {}), ...(run.detailsUrl !== undefined ? { detailsUrl: run.detailsUrl } : {}) } } : {}),
      satisfied,
      ...(level === 'Required' && !satisfied && reason !== undefined ? { overridden: { reason } } : {}),
    };
  });
}

/** Whether a verdict stops the merge: a `Required` requirement neither satisfied nor overridden. An `Advisory` one is shown and never refuses. */
export const blocks = (verdict: CheckVerdict): boolean => verdict.level === 'Required' && !verdict.satisfied && !verdict.overridden;

/** A check's name as a trailer carries it: as it is, or quoted when it holds a space or a quote. */
const named = (check: string): string => (/^[^\s"]+$/.test(check) ? check : JSON.stringify(check));

/**
 * The merge commit's record of what it relied on (decision 7): one
 * `Armature-Check` line per requirement that applied, and one
 * `Armature-Check-Override` per check overridden, with the reason on one
 * line. They outlive the runs, which are held in memory.
 */
export function checkTrailers(verdicts: CheckVerdict[]): string[] {
  const lines = verdicts.map((v) =>
    [`${CHECK_TRAILER}: ${named(v.check)}`, v.conclusion, ...(v.run ? [`run=${v.run.id}`] : []), `params=${v.paramsHash}`, ...(v.level === 'Advisory' ? ['advisory'] : []), ...(v.overridden ? ['overridden'] : [])].join(' ')
  );
  const reasons = new Map<string, string>();
  for (const v of verdicts) if (v.overridden) reasons.set(v.check, v.overridden.reason);
  for (const [check, reason] of reasons) lines.push(`${CHECK_OVERRIDE_TRAILER}: ${named(check)} reason=${JSON.stringify(reason.replace(/\s+/g, ' ').trim())}`);
  return lines;
}

/**
 * A merge's or a push's `overrides` as check name to reason; 400
 * `bad_request` for anything but `[{ check, reason }]` with a reason given.
 */
export const MAX_REASON = 1000;
export function parseOverrides(value: unknown): Map<string, string> {
  const overrides = new Map<string, string>();
  if (value === undefined) return overrides;
  const bad = () => new ApiError(400, 'bad_request', `overrides must be [{ check, reason }], each check once, each reason given and at most ${MAX_REASON} characters`);
  if (!Array.isArray(value)) throw bad();
  for (const entry of value) {
    if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) throw bad();
    const { check, reason } = entry as Record<string, unknown>;
    if (typeof check !== 'string' || typeof reason !== 'string') throw bad();
    const given = reason.trim();
    if (!check || !given || given.length > MAX_REASON || overrides.has(check) || Object.keys(entry).length !== 2) throw bad();
    overrides.set(check, given);
  }
  return overrides;
}

/**
 * A personal requirement (decision 8): what a person asks of their own
 * pushes, kept by the host in `checks.json` in the hub's folder and never
 * written through a route, so a tool on loopback cannot relax its owner's
 * gate. The record's shape without `reporter`: `branch` names the workspace
 * it binds (every workspace when absent) and `fromPrefix` the beginning of the
 * names it binds; `locked` is accepted and means nothing on one machine.
 */
export interface PersonalRequirement {
  check: string;
  branch?: string;
  fromPrefix?: string;
  level: 'Required' | 'Advisory';
  params: unknown;
  status: 'Active' | 'Revoked';
  rationale?: string;
}

const PERSONAL_FIELDS = new Set(['check', 'branch', 'fromPrefix', 'level', 'locked', 'params', 'status', 'rationale']);

/**
 * The personal requirements of `checks.json`, from its text:
 * `{ "requirements": [ ... ] }`. No file is no requirement. A file the hub
 * cannot read as that is 422 `personal_checks_invalid` with every problem,
 * never an open gate: the person asked for something and the hub cannot tell
 * what.
 */
export function parsePersonalChecks(text: string | undefined): PersonalRequirement[] {
  if (text === undefined || !text.trim()) return [];
  const invalid = (issues: Array<{ path: string; message: string }>) =>
    new ApiError(422, 'personal_checks_invalid', `checks.json in the hub's folder cannot be read as personal requirements (${issues.length} problem(s)); until it is put right nothing is pushed`, { issues });
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (err) {
    throw invalid([{ path: '', message: `not JSON: ${(err as Error).message}` }]);
  }
  const list = value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>).requirements : undefined;
  if (!Array.isArray(list)) throw invalid([{ path: 'requirements', message: 'the file is an object with a list under requirements' }]);
  const issues: Array<{ path: string; message: string }> = [];
  const out: PersonalRequirement[] = [];
  list.forEach((entry, i) => {
    const at = (field: string) => `requirements[${i}].${field}`;
    if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) return void issues.push({ path: `requirements[${i}]`, message: 'a requirement is an object' });
    const r = entry as Record<string, unknown>;
    const before = issues.length;
    for (const key of Object.keys(r)) if (!PERSONAL_FIELDS.has(key)) issues.push({ path: at(key), message: `${key} is not a field of a personal requirement` });
    if (typeof r.check !== 'string' || !r.check.trim()) issues.push({ path: at('check'), message: 'check is the name of a check' });
    for (const key of ['branch', 'fromPrefix', 'rationale']) if (r[key] !== undefined && typeof r[key] !== 'string') issues.push({ path: at(key), message: `${key} is text` });
    if (r.level !== undefined && r.level !== 'Required' && r.level !== 'Advisory') issues.push({ path: at('level'), message: 'level is Required or Advisory' });
    if (r.status !== undefined && r.status !== 'Active' && r.status !== 'Revoked') issues.push({ path: at('status'), message: 'status is Active or Revoked' });
    if (r.params === null) issues.push({ path: at('params'), message: 'params is any JSON value but null' });
    if (issues.length > before) return;
    out.push({
      check: r.check as string,
      ...(r.branch !== undefined ? { branch: r.branch as string } : {}),
      ...(r.fromPrefix !== undefined ? { fromPrefix: r.fromPrefix as string } : {}),
      level: (r.level as PersonalRequirement['level'] | undefined) ?? 'Required',
      params: r.params ?? {},
      status: (r.status as PersonalRequirement['status'] | undefined) ?? 'Active',
      ...(r.rationale !== undefined ? { rationale: r.rationale as string } : {}),
    });
  });
  if (issues.length) throw invalid(issues);
  return out;
}

/** The personal requirements in force that bind a push of `workspace`, as the gate reads requirements: each under an id that names the file. */
export function personalFor(requirements: PersonalRequirement[], workspace: string): TerminusDocument[] {
  return personalIn(requirements, workspace).map((r) => ({ ...r, '@id': `checks.json#${r.check}`, '@type': 'PersonalRequirement', locked: false }) as unknown as TerminusDocument);
}

/** The personal requirements in force that bind a push of `workspace`, as the file has them. */
export const personalIn = (requirements: PersonalRequirement[], workspace: string): PersonalRequirement[] =>
  requirements.filter((r) => r.status === 'Active' && (r.branch === undefined || r.branch === workspace) && (r.fromPrefix === undefined || workspace.startsWith(r.fromPrefix)));

/** A push's record of the personal requirements its owner set aside: one line per check, the pusher's claim (decision 8, later change of 2026-11-15). */
export function localOverrideTrailers(verdicts: CheckVerdict[]): string[] {
  const reasons = new Map<string, string>();
  for (const v of verdicts) if (v.overridden) reasons.set(v.check, v.overridden.reason);
  return [...reasons].map(([check, reason]) => `${LOCAL_CHECK_OVERRIDE_TRAILER}: ${named(check)} reason=${JSON.stringify(reason.replace(/\s+/g, ' ').trim())}`);
}
