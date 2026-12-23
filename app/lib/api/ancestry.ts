import { ApiError } from './errors';
import { mergeSourceOf, type Commit, type Store } from './store';

/**
 * Walks back through a branch's commits: its whole log, and the merge base of
 * two branches. Kept apart from the branches route since 2026-12-22, so that
 * the operator's repair takes the merge base from a module of the hub rather
 * than from a route (ADR-0094 decision 2, note of that day).
 */

/** One page of a branch's log as the store is asked for it, and the most the log route returns at once. */
export const LOG_PAGE = 100;
/** The pages a walk reads before it calls a history too long. */
const LOG_PAGES = 50;

/**
 * Every commit from a branch's head or a commit back. The walk stops at
 * LOG_PAGES pages; a history longer than that is refused as such, 500
 * `history_too_long`, rather than read as a shorter one, which would make a
 * merge report no common ancestor or a delete find no holder (the deep
 * review's H3).
 */
export async function fullLog(store: Store): Promise<Commit[]> {
  const all: Commit[] = [];
  for (let page = 0; page < LOG_PAGES; page++) {
    const commits = await store.log({ start: page * LOG_PAGE, count: LOG_PAGE });
    all.push(...commits);
    if (commits.length < LOG_PAGE) return all;
  }
  throw new ApiError(500, 'history_too_long', `The history is longer than the ${LOG_PAGE * LOG_PAGES} commits the hub walks`);
}

/**
 * The most recent commit both branches have seen, which `apply` needs as an
 * explicit `before_commit` (platform check P1). Walking the target's log
 * newest first, a commit counts when it is in the source's log, when its
 * merge metadata names a source commit (the target merged the source there),
 * or when a source commit's merge metadata names it (the source merged the
 * target there).
 */
export async function mergeBase(target: Store, source: Store): Promise<string | undefined> {
  const sourceLog = await fullLog(source);
  const sourceIds = new Set(sourceLog.map((commit) => commit.id));
  const mergedBySource = new Set(sourceLog.map(mergeSourceOf).filter((id): id is string => !!id));
  for (const commit of await fullLog(target)) {
    if (sourceIds.has(commit.id)) return commit.id;
    const merged = mergeSourceOf(commit);
    if (merged && sourceIds.has(merged)) return merged;
    if (mergedBySource.has(commit.id)) return commit.id;
  }
  return undefined;
}
