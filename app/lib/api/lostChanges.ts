/**
 * The changes a merge's apply answered success for and did not land
 * (GitHub issue #277; terminusdb/terminusdb#2675, platform check BF).
 *
 * On TerminusDB 12.0.7, when one side of a merge changes the length of a
 * document's list of parts (an item's options) and the other side changes
 * the same document, apply can answer success and leave the document exactly
 * as the target had it, the source's change gone, with no conflict reported.
 * The merge route's check of the result cannot see it: what lands still keeps
 * every rule. So each document both sides changed since the base is compared,
 * field by field, with what landed on the transient branch: a field only one
 * side changed must hold that side's value, and a field both changed must not
 * hold one side's value alone, unless the two agree. A field that broke
 * the rule is reported as a conflict, in the shape of the store's own
 * (`{ id, field, base, target, source }`), so a client resolves it as it
 * resolves any: one side's value written on the other, then the merge again.
 * Once both sides hold the same value, nothing is lost and the merge lands.
 *
 * A field both sides changed, differently, is taken as kept when what landed
 * differs from each side's value, the store having combined them. One side's
 * change that holds the other's whole (an option added on one side, the same
 * option added and another edited on the other) lands as the larger side's
 * value and is reported though nothing was lost: a conflict where none was
 * needed, never a loss unreported, and resolved the same way.
 *
 * A document only one side changed is not compared: the defect needs both,
 * and apply writes such a document whole. Values are compared with nested ids
 * set aside and a `Set` as a set (`./insertConflicts.ts`), so a part the store
 * gave a new id is not a change.
 *
 * Kept after 12.1.0, which fixes the store (Amos, 2026-12-23): it costs two
 * diffs and four reads of each document both sides changed, and it holds that
 * what a merge says it took, it took, whatever the store underneath.
 */
import { changesOf, type Store, type TerminusDocument } from './store';
import { differingFields } from './insertConflicts';

export type LostChange = { id: string; field: string; base: unknown; target: unknown; source: unknown };

/** The documents both sides of a merge updated since the base. */
async function changedOnBoth(store: Store, base: string, source: string, target: string): Promise<string[]> {
  const [bySource, byTarget] = await Promise.all([store.diff(base, source), store.diff(base, target)]);
  const updated = (entries: unknown) => new Set(changesOf(entries).filter((c) => c.op === 'update').map((c) => c.id));
  const onTarget = updated(byTarget);
  return [...updated(bySource)].filter((id) => onTarget.has(id)).sort();
}

// No read is caught: a document both sides updated exists at all four, so a failed read, missing or not, stops
// the merge rather than letting a lost change through unreported (fail closed).
const read = async (at: Store, id: string): Promise<TerminusDocument> => (await at.getDocument(id)).document;

/**
 * Each field of a document both sides changed that does not hold what the sides wrote, as a conflict.
 * `store` reads the three commits; `result` is the transient branch the source was applied onto.
 */
export async function lostChanges(
  store: Store,
  sides: { base: string; source: string; target: string },
  result: Store
): Promise<LostChange[]> {
  const ids = await changedOnBoth(store, sides.base, sides.source, sides.target);
  const [atBase, atSource, atTarget] = [store.at({ commit: sides.base }), store.at({ commit: sides.source }), store.at({ commit: sides.target })];
  const lost: LostChange[] = [];
  for (const id of ids) {
    const [base, source, target, merged] = await Promise.all([read(atBase, id), read(atSource, id), read(atTarget, id), read(result, id)]);
    const type = String(base['@type'] ?? '');
    const differs = (a: TerminusDocument, b: TerminusDocument, field: string) =>
      differingFields({ '@type': type, '@id': id, [field]: a[field] }, { '@type': type, '@id': id, [field]: b[field] }).length > 0;
    const fields = new Set([base, source, target, merged].flatMap((d) => Object.keys(d)).filter((k) => k !== '@id' && k !== '@type'));
    for (const field of [...fields].sort()) {
      const bySource = differs(base, source, field);
      const byTarget = differs(base, target, field);
      const kept =
        bySource && !byTarget ? !differs(merged, source, field)
        : byTarget && !bySource ? !differs(merged, target, field)
        : bySource && byTarget && differs(source, target, field) ? differs(merged, source, field) && differs(merged, target, field)
        : true;
      if (!kept) lost.push({ id, field, base: base[field], target: target[field], source: source[field] });
    }
  }
  return lost;
}
