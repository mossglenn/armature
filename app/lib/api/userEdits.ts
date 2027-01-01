import { mergeBase } from './ancestry';
import { isTransientBranch } from './events';
import { identityKey, REGISTRY_BRANCH } from './identity';
import { isUnknownRef, type Store, type TerminusDocument } from './store';

/**
 * What a correction of a `User` on `main` may not do, whoever makes it: an
 * administrator through `PUT /users/:id` (routes/users.ts) or the operator's
 * `put` (operator/repair.ts), checked or unchecked alike, since neither is a
 * rule of one branch's state (the code review of 2026-11-09's Q4, decided
 * 2026-11-16, Amos: the refusal, not the re-carry of ADR-0032 decision 6).
 * Moved here from the operator's repair on 2027-01-01 so that the route and
 * the tool refuse the same things (GitHub issue #279).
 *
 * A second `User` under an identity `main` already has: resolution finds one
 * person by `(issuer, externalId)`, and two documents under one would make one
 * person two.
 *
 * An edit of a `User` while a branch holds a copy of it that was carried there
 * after the branch was cut. The write pipeline puts an author's `User` into a
 * branch that lacks it (ADR-0032 decision 4), an insert on the branch of an id
 * `main` inserted too; the two merge while they are alike, and once `main`'s is
 * edited they are an `InsertConflict` at every merge of that branch, in both
 * directions (platform check W2d), which no route and no `put` can then
 * resolve, since a `User` is written on `main` only. Such a branch is merged
 * or deleted first. A branch cut after the person was registered holds them by
 * ancestry, and merges an edit as any other change: those do not stand in the
 * way.
 *
 * Left open, as for the operator before: a write on another branch that reads
 * the `User` from `main` just before the edit commits and carries that copy
 * just after. Closing it would mean holding every branch's write queue at once,
 * which the queues' order forbids (ADR-0087); the window is one write's length,
 * and a merge of that branch, or its dry run, would then show the conflict.
 */

/** Another `User` in `held` under the identity of `user`, by its id; undefined when there is none. */
export function twinOf(user: TerminusDocument, held: readonly TerminusDocument[]): string | undefined {
  const key = identityKey(user);
  return held.find((other) => other['@id'] !== user['@id'] && identityKey(other) === key)?.['@id'];
}

/** A branch holding a carried copy of some of the `User`s asked about, and which. */
export interface CarriedCopy {
  branch: string;
  users: string[];
}

/**
 * The branches, by name, that hold a copy of any of `ids` carried there after
 * they were cut from `main`, each with the ids it holds so. Every branch but
 * `main` and the hub's transient ones is read; a branch deleted while it is
 * read holds nothing. Any other failure of a read is passed on: a read that
 * failed never means that no branch holds a copy.
 */
export async function carriedCopies(main: Store, ids: readonly string[]): Promise<CarriedCopy[]> {
  if (!ids.length) return [];
  const found: CarriedCopy[] = [];
  for (const name of (await main.listBranches()).sort()) {
    if (name === REGISTRY_BRANCH || isTransientBranch(name)) continue;
    const branch = main.at({ branch: name });
    const copies: string[] = [];
    for (const id of ids) if (await holds(branch, id)) copies.push(id);
    if (!copies.length) continue;
    const base = await mergeBase(main, branch).catch((err: unknown) => {
      if (isUnknownRef(err)) return null;
      throw err;
    });
    if (base === null) continue; // the branch is gone
    const carried: string[] = [];
    for (const id of copies) if (!base || !(await holds(branch.at({ commit: base }), id))) carried.push(id);
    if (carried.length) found.push({ branch: name, users: carried });
  }
  return found;
}

/** Whether the store, at its ref, holds a document of that id; false too when the ref itself is gone. */
async function holds(store: Pick<Store, 'getDocument'>, id: string): Promise<boolean> {
  try {
    await store.getDocument(id);
    return true;
  } catch (err) {
    if (isUnknownRef(err)) return false;
    throw err;
  }
}
