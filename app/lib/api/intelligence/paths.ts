import * as generated from '@armatureproject/types';
import { CLASS_FIELDS, type FieldShape } from '@armatureproject/types';
import { DOCUMENT_SCHEMAS } from '@armatureproject/types/schemas';
import { inheritsFrom, isKnownType } from '../classes';
import { ApiError } from '../errors';
import type { TerminusDocument } from '../store';
import { idsIn, summarize, type Graph, type Summary } from './graph';

/**
 * The path read (architecture decision record ADR-0074): a walk along the
 * design's reference fields that the request spells out, checked against the
 * schema before anything is read, then run over the request's `Graph`, so
 * every read is at one commit, cached, and the same on either store.
 *
 * The grammar (decision 2), steps separated by spaces:
 *
 *   >field              forward along the current class's reference field
 *   <Class.field        backward: the documents of Class whose field names the node
 *   …:Class             after a step, keep the instances of Class and continue from it
 *   …[field=A|B,f2=C]   after a step, keep the nodes whose enumeration fields hold a named value
 *   ( steps ){min,max}  the steps taken min to max times, every count yielding paths
 *
 * Choices, each the ADR's:
 *
 * - **Only among design records** (decision 3). Every class a walk is at and
 *   every field it follows targets `DesignRecord` or a descendant; a field
 *   targeting `User` is `person_step_refused`, any other way out of the design
 *   `path_outside_design`. Filters take only enumeration fields, and nothing
 *   groups or counts, so a tally by person cannot be written.
 * - **No node twice on a path** (decision 4): a step reaching a node already
 *   on the path ends that path there, marked `cycle`, and it is reported.
 * - **Limits refused, never cut** (decision 6): `path_too_large`, naming the
 *   limit, so a check never reads part of an answer as the whole.
 * - **Repetitions do not nest**, and a repetition ends at the class it starts
 *   from, so it can be taken again; there is no "no such step" (decision 2,
 *   open question 6).
 * - **`from` names one class**: a class name, or ids all of that class, so
 *   the first step is checked against it.
 */

export const PATH_LIMITS = { maxSteps: 12, maxRepeat: 10, maxStart: 1000, maxPaths: 5000, maxNodes: 20000 } as const;

type Filter = { field: string; values: Set<string> };
interface StepBase {
  narrow?: string;
  filters: Filter[];
  text: string;
}
type Step = (StepBase & { kind: 'out'; field: string }) | (StepBase & { kind: 'in'; cls: string; field: string });
type Item = Step | { kind: 'repeat'; body: Step[]; min: number; max: number; text: string };

export interface ParsedPath {
  items: Item[];
  /** The path as the hub read it, spaces normalized. */
  text: string;
}

export interface PathsAnswer {
  from: string[];
  path: string;
  paths: Array<{ nodes: string[]; cycle?: true }>;
  nodes: Record<string, Summary & Record<string, unknown>>;
}

const fields = CLASS_FIELDS as Record<string, Record<string, FieldShape>>;
const concrete = new Set(Object.keys(DOCUMENT_SCHEMAS));
const isDesign = (cls: string): boolean => inheritsFrom(cls, 'DesignRecord');

const badPath = (message: string, step?: string) => new ApiError(400, 'bad_path', step ? `${step}: ${message}` : message, step ? { step } : undefined);

function enumValues(type: string): readonly string[] | undefined {
  const list = (generated as Record<string, unknown>)[`VALID_${type}`];
  return Array.isArray(list) ? (list as string[]) : undefined;
}

/** Refuses a field that leaves the design records, the person's field by its own code. */
function checkTarget(shape: FieldShape, where: string, step: string): void {
  if (shape.kind !== 'reference') throw badPath(`${where} is not a reference field`, step);
  if (shape.type === 'User') {
    throw new ApiError(400, 'person_step_refused', `${step}: ${where} names a person; a path never steps to a person (ADR-0074 decision 3, ADR-0021)`, { step });
  }
  if (!isDesign(shape.type)) {
    throw new ApiError(400, 'path_outside_design', `${step}: ${where} leads to ${shape.type}, outside the design records a path walks (ADR-0074 decision 3)`, { step });
  }
}

const STEP = /^(?:>([A-Za-z_]\w*)|<([A-Za-z_]\w*)\.([A-Za-z_]\w*))(?::([A-Za-z_]\w*))?(?:\[([^\]\s]*)\])?/;

/**
 * Parses and checks a path against the schema, starting at class `start`.
 * Throws 400 `bad_path`, `person_step_refused` or `path_outside_design`, or
 * 422 `path_too_large` for more steps or repetitions than the limits allow.
 */
export function parsePath(source: string, start: string): ParsedPath {
  const items: Item[] = [];
  let at = start;
  let group: { body: Step[]; startsAt: string } | undefined;
  let steps = 0;
  let i = 0;
  const s = source;

  const step = (): Step => {
    const m = STEP.exec(s.slice(i));
    if (!m) throw badPath(`expected a step (>field or <Class.field) at "${s.slice(i, i + 24)}"`);
    const text = m[0];
    i += text.length;
    let parsed: Step;
    if (m[1] !== undefined) {
      const field = m[1];
      const shape = fields[at]?.[field];
      if (!shape) throw badPath(`${at} has no field ${field}`, text);
      checkTarget(shape, `${at}.${field}`, text);
      parsed = { kind: 'out', field, filters: [], text };
      at = shape.type;
    } else {
      const cls = m[2]!;
      const field = m[3]!;
      if (!isKnownType(cls)) throw badPath(`no class ${cls}`, text);
      if (!isDesign(cls)) throw new ApiError(400, 'path_outside_design', `${text}: ${cls} is not a design record (ADR-0074 decision 3)`, { step: text });
      if (!concrete.has(cls)) throw badPath(`${cls} is abstract; name a class whose documents can be listed`, text);
      const shape = fields[cls]?.[field];
      if (!shape) throw badPath(`${cls} has no field ${field}`, text);
      checkTarget(shape, `${cls}.${field}`, text);
      if (!inheritsFrom(at, shape.type) && !inheritsFrom(shape.type, at)) {
        throw badPath(`${cls}.${field} names a ${shape.type}, never a ${at}`, text);
      }
      parsed = { kind: 'in', cls, field, filters: [], text };
      at = cls;
    }
    if (m[4] !== undefined) {
      const narrow = m[4];
      if (!isKnownType(narrow) || !inheritsFrom(narrow, at)) throw badPath(`${narrow} is not ${at} or a kind of it`, text);
      parsed.narrow = narrow;
      at = narrow;
    }
    if (m[5] !== undefined) {
      if (!m[5]) throw badPath('an empty filter', text);
      for (const clause of m[5].split(',')) {
        const [field, values, extra] = clause.split('=');
        if (!field || !values || extra !== undefined) throw badPath(`a filter is field=Value|Value, not "${clause}"`, text);
        const shape = fields[at]?.[field];
        if (!shape) throw badPath(`${at} has no field ${field}`, text);
        const allowed = shape.kind === 'enum' ? enumValues(shape.type) : undefined;
        if (!allowed) throw badPath(`${at}.${field} is not an enumeration; a filter takes only fields with a fixed list of values`, text);
        const named = values.split('|');
        const unknown = named.filter((v) => !allowed.includes(v));
        if (unknown.length) throw badPath(`${unknown.join(', ')} is not a value of ${shape.type} (${allowed.join(', ')})`, text);
        parsed.filters.push({ field, values: new Set(named) });
      }
    }
    if (++steps > PATH_LIMITS.maxSteps) {
      throw new ApiError(422, 'path_too_large', `More than ${PATH_LIMITS.maxSteps} steps`, { limit: 'maxSteps', max: PATH_LIMITS.maxSteps });
    }
    return parsed;
  };

  while (i < s.length) {
    if (/\s/.test(s[i]!)) {
      i++;
      continue;
    }
    if (s[i] === '(') {
      if (group) throw badPath('repetitions do not nest');
      group = { body: [], startsAt: at };
      i++;
      continue;
    }
    if (s[i] === ')') {
      if (!group) throw badPath('a ")" with no "(" before it');
      const m = /^\)\{(\d+),(\d+)\}/.exec(s.slice(i));
      if (!m) throw badPath('a repetition closes as ){min,max}');
      const min = Number(m[1]);
      const max = Number(m[2]);
      if (!group.body.length) throw badPath('an empty repetition');
      if (max < 1 || min > max) throw badPath(`a repetition needs 0 <= min <= max and max >= 1, not {${min},${max}}`);
      if (max > PATH_LIMITS.maxRepeat) {
        throw new ApiError(422, 'path_too_large', `A repetition's max is at most ${PATH_LIMITS.maxRepeat}`, { limit: 'maxRepeat', max: PATH_LIMITS.maxRepeat });
      }
      if (!inheritsFrom(at, group.startsAt)) throw badPath(`a repetition must end at the class it starts from (${group.startsAt}), not ${at}`);
      at = group.startsAt;
      items.push({ kind: 'repeat', body: group.body, min, max, text: `(${group.body.map((b) => b.text).join(' ')}){${min},${max}}` });
      group = undefined;
      i += m[0].length;
      continue;
    }
    const parsed = step();
    if (group) group.body.push(parsed);
    else items.push(parsed);
  }
  if (group) throw badPath('a "(" with no ")" after it');
  if (!items.length) throw badPath('a path needs at least one step');
  return { items, text: items.map((x) => x.text).join(' ') };
}

/** The documents a request starts from: ids of one class, or every document of a class. Returns the class too. */
export async function startOf(graph: Graph, from: string): Promise<{ cls: string; docs: TerminusDocument[] }> {
  const parts = from.split(',').map((x) => x.trim()).filter(Boolean);
  if (!parts.length) throw badPath('from names a class or document ids');
  if (parts.length === 1 && !parts[0]!.includes('/')) {
    const cls = parts[0]!;
    if (!isKnownType(cls)) throw badPath(`no class ${cls}`);
    if (!isDesign(cls)) throw new ApiError(400, 'path_outside_design', `${cls} is not a design record (ADR-0074 decision 3)`);
    if (!concrete.has(cls)) throw badPath(`${cls} is abstract; start from a class whose documents can be listed`);
    const docs = await graph.list(cls);
    if (docs.length > PATH_LIMITS.maxStart) {
      throw new ApiError(422, 'path_too_large', `${cls} has ${docs.length} documents at this ref; a path starts from at most ${PATH_LIMITS.maxStart}`, { limit: 'maxStart', max: PATH_LIMITS.maxStart });
    }
    return { cls, docs };
  }
  if (parts.length > PATH_LIMITS.maxStart) {
    throw new ApiError(422, 'path_too_large', `A path starts from at most ${PATH_LIMITS.maxStart} documents`, { limit: 'maxStart', max: PATH_LIMITS.maxStart });
  }
  const classes = new Set(parts.map((id) => id.slice(0, id.indexOf('/'))));
  if (classes.size !== 1) throw badPath(`from names documents of one class, not ${[...classes].join(', ')}`);
  const cls = [...classes][0]!;
  if (!isKnownType(cls)) throw badPath(`no class ${cls}`);
  if (!isDesign(cls)) throw new ApiError(400, 'path_outside_design', `${cls} is not a design record (ADR-0074 decision 3)`);
  const docs = await graph.getMany(parts);
  for (const id of parts) {
    const doc = docs.find((d) => d['@id'] === id);
    if (!doc || doc['@type'] !== cls) throw new ApiError(404, 'not_found', `No ${cls} with id ${id}`);
  }
  return { cls, docs: parts.map((id) => docs.find((d) => d['@id'] === id)!) };
}

/** Runs a parsed path from the starting documents and builds the answer. */
export async function walk(graph: Graph, starts: TerminusDocument[], path: ParsedPath): Promise<PathsAnswer> {
  const docs = new Map<string, TerminusDocument>(starts.map((d) => [d['@id'], d]));
  const done: Array<{ nodes: string[]; cycle?: true }> = [];
  let reached = 0;

  const tooLarge = (limit: 'maxPaths' | 'maxNodes') =>
    new ApiError(422, 'path_too_large', limit === 'maxPaths' ? `More than ${PATH_LIMITS.maxPaths} paths` : `More than ${PATH_LIMITS.maxNodes} nodes reached`, {
      limit,
      max: PATH_LIMITS[limit],
    });

  const keep = (doc: TerminusDocument, step: Step): boolean => {
    if (step.narrow && !inheritsFrom(doc['@type'], step.narrow)) return false;
    for (const f of step.filters) {
      const value = doc[f.field];
      const held = Array.isArray(value) ? value : [value];
      if (!held.some((v) => typeof v === 'string' && f.values.has(v))) return false;
    }
    return isDesign(doc['@type']);
  };

  const nextOf = async (id: string, step: Step): Promise<TerminusDocument[]> => {
    let found: TerminusDocument[];
    if (step.kind === 'out') {
      const doc = docs.get(id) ?? (await graph.get(id));
      if (!doc) return [];
      const value = doc[step.field];
      found = await graph.getMany(typeof value === 'string' ? [value] : idsIn(value));
    } else {
      found = await graph.where(step.cls, step.field, id);
    }
    const kept = found.filter((d) => keep(d, step));
    for (const d of kept) docs.set(d['@id'], d);
    reached += kept.length;
    if (reached > PATH_LIMITS.maxNodes) throw tooLarge('maxNodes');
    return kept;
  };

  const take = async (paths: string[][], step: Step): Promise<string[][]> => {
    const out: string[][] = [];
    for (const p of paths) {
      for (const next of await nextOf(p[p.length - 1]!, step)) {
        const id = next['@id'];
        if (p.includes(id)) done.push({ nodes: [...p, id], cycle: true });
        else out.push([...p, id]);
        if (out.length + done.length > PATH_LIMITS.maxPaths) throw tooLarge('maxPaths');
      }
    }
    return out;
  };

  let paths: string[][] = starts.map((d) => [d['@id']]);
  for (const item of path.items) {
    if (item.kind !== 'repeat') {
      paths = await take(paths, item);
      continue;
    }
    const collected: string[][] = item.min === 0 ? [...paths] : [];
    let current = paths;
    for (let n = 1; n <= item.max && current.length; n++) {
      for (const step of item.body) current = await take(current, step);
      if (n >= item.min) collected.push(...current);
    }
    paths = collected;
    if (paths.length + done.length > PATH_LIMITS.maxPaths) throw tooLarge('maxPaths');
  }

  const seen = new Set<string>();
  const all: Array<{ nodes: string[]; cycle?: true }> = [];
  const found: Array<{ nodes: string[]; cycle?: true }> = [...paths.map((nodes) => ({ nodes })), ...done];
  for (const p of found) {
    const key = `${p.nodes.join('\u0000')}${p.cycle ? '\u0001' : ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    all.push(p);
  }
  all.sort((a, b) => compareIds(a.nodes, b.nodes));

  const nodes: PathsAnswer['nodes'] = {};
  for (const p of all) for (const id of p.nodes) if (!nodes[id]) nodes[id] = describe(docs.get(id)!);
  return { from: starts.map((d) => d['@id']), path: path.text, paths: all, nodes };
}

function compareIds(a: string[], b: string[]): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] !== b[i]) return a[i]! < b[i]! ? -1 : 1;
  }
  return a.length - b.length;
}

/** A node as the answer gives it: the intelligence reads' summary, and every enumeration field (decision 5). Never a person. */
function describe(doc: TerminusDocument): Summary & Record<string, unknown> {
  const out: Record<string, unknown> = { ...summarize(doc) };
  for (const [field, shape] of Object.entries(fields[doc['@type']] ?? {})) {
    if (shape.kind !== 'enum' || doc[field] === undefined) continue;
    out[field] = doc[field];
  }
  return out as Summary & Record<string, unknown>;
}
