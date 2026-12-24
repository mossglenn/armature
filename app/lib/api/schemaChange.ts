/**
 * How two branches' schemas compare, for a merge that brings the schema its
 * source only adds to (ADR-0095). Pure: the store adapter, the file store and
 * the merge route each use it, so "only extends" means one thing everywhere.
 */

/**
 * The store decorates every `Set` it returns with `@max_cardinality: "inf"`,
 * which it then refuses to load (platform check AE5). An export carries the
 * schema as it can be reloaded.
 *
 * The context comes first, then every class and enum by `@id`. From 12.0.8 the
 * store returns them in an order that changes between reads of one commit
 * (docs/development-plan.md §9), and two exports of one commit should be alike.
 * Compared by code unit, never by locale, so every host gives the same order.
 */
export function normalizeSchema(entries: Record<string, unknown>[]): Record<string, unknown>[] {
  const id = (entry: Record<string, unknown>) => (typeof entry['@id'] === 'string' ? entry['@id'] : '');
  const ordered = [...entries].sort((a, b) => (id(a) < id(b) ? -1 : id(a) > id(b) ? 1 : 0));
  return ordered.map((entry) => {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(entry)) {
      if (value && typeof value === 'object' && !Array.isArray(value) && (value as Record<string, unknown>)['@max_cardinality'] === 'inf') {
        const { ['@max_cardinality']: _inf, ...rest } = value as Record<string, unknown>;
        void _inf;
        out[key] = rest;
      } else {
        out[key] = value;
      }
    }
    return out;
  });
}

/** One entry as it compares: keys sorted at every depth. */
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record).sort().map((k) => `${JSON.stringify(k)}:${canonical(record[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

/** Each entry by its `@id`, the context under `@context`. */
const byId = (entries: Record<string, unknown>[]): Map<string, string> =>
  new Map(normalizeSchema(entries).map((e) => [typeof e['@id'] === 'string' ? e['@id'] : String(e['@type']), canonical(e)]));

export type SchemaRelation =
  /** The same entries. */
  | { kind: 'same' }
  /** Every entry of the first is in the second unchanged, and the second has these more. */
  | { kind: 'extends'; added: string[] }
  /** Anything else: these entries of the first are changed or absent in the second. */
  | { kind: 'differs'; changed: string[] };

/** How `next` stands to `current`: the same, an extension of it (ADR-0095 decision 1), or something else. */
export function schemaRelation(current: Record<string, unknown>[], next: Record<string, unknown>[]): SchemaRelation {
  const [have, offered] = [byId(current), byId(next)];
  const changed = [...have].filter(([id, entry]) => offered.get(id) !== entry).map(([id]) => id).sort();
  if (changed.length) return { kind: 'differs', changed };
  const added = [...offered.keys()].filter((id) => !have.has(id)).sort();
  return added.length ? { kind: 'extends', added } : { kind: 'same' };
}
