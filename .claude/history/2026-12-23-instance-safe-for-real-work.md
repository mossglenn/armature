## 2026-12-23, late night (an instance safe to hold real work: GitHub issues #277 and #278; PRs #396, #397)

**Where things stood at the close.** Phase 8, 2026-12-23; `main` at `4933338`, client revision 2026-12-23. The rest of Current Phase is as the day's earlier closes left it, and still true: Armature's own development waits for TerminusDB 12.1.0 (GitHub issues #270 to #275); the two products and their release lines are ADR-0094's, built but for Desktop's side and the release itself; the layout stays one package; the Design Graph's design systems are `docs/graph-view-plan.md` §15, built after the breaking release. New: an instance is safe to hold work in the two ways GitHub issue #368 named. A merge refuses a change TerminusDB 12.0.7 would drop (PR #396), and brings the schema its source only adds to, so a branch made before an update takes in `main` (ADR-0095, PR #397). Amos chooses among the hand-off's options next.

### Done

- **PR #396** (closes GitHub issue #277; `3797280` to `0819613`): platform check BF shows that on 12.0.7 a merge answers success and drops every change to an item when the list of its options differs in length on each side (terminusdb/terminusdb#2675). The merge route compares each document both sides changed with what landed on its transient branch and reports a dropped change as 409 `merge_conflict` in the store's own shape, the dry run included (`app/lib/api/lostChanges.ts`, `app/lib/api/mergeLists.test.ts`, a red test committed first). Dated note on ADR-0089 step 11; `docs/api.md`; `docs/development-plan.md` §9.
- **PR #397** (closes GitHub issue #278; `849aed2` to `4933338`): platform check BG shows each branch keeps the schema it was made under. ADR-0095, accepted as option (b) and built the same day: a merge brings the schema its source only adds to (read at the merge base as well as the two heads), written as a commit by whoever merges just before the merge commit, ending in the reserved trailer `Armature-Schema-For`; `extendSchema`, the narrow adapter method; any other schema refusal 409 `schema_differs`, where it was 500; a workspace's update brings its local branch level, maps that commit in its push table, and settles an unfinished update past or at the remote's schema commit. `normalizeSchema` moved to `app/lib/api/schemaChange.ts`. `app/lib/api/schemaMerge.test.ts`, 9 tests over a scratch database. Documents: `docs/api.md`, `docs/client-changes.md` (an entry on the revision of 2026-12-23, no new revision), `docs/deployment.md` (the warning about older branches replaced), the plan's §9, dated notes on ADR-0025 and ADR-0089, ADR-0093 (proposed) corrected, the index.
- The merges in the stacked order of `tooling.md`: PR #397 retargeted to `main`, PR #396 merged, PR #397 rebased onto it (the same tree and patch-id), CI green on the new head, then merged.
- GitHub issue #368 closed, both sub-issues closed; GitHub issue #398 filed, a bug, for the gap ADR-0095 leaves open (its note, item 5).

### Session notes

- The start read GitHub issue #368 and its two sub-issues; the plan put check BF before any code and a red test before the fix.
- Amos chose to report a lost change as an ordinary field conflict, kept after 12.1.0 (over a code of its own, a repair by the hub, or a release note alone), and then option (b) of three for #278, over the loader writing every branch and an operator command.
- Two automated security reviews found real faults: the lost-change check failed open on a read error, and the merge compared only two heads, so a class the target had removed looked like one the source added. Both were fixed with a test shown to fail without the fix.
- Building ADR-0095 found two workspace faults its first draft missed: settling a lost update read the schema commit as someone else's, and the local schema commit, mapped to nothing, counted as unpushed. Both are fixed and tested.
- A suite run stopped mid-way left an Owner grant of a deleted branch on `main`, which failed the contract test; with `main` grown by a day of runs, `mergeLists` timed out. Recreating the worktree's database cleared both, and timing with and without the schema reads ruled the change out (about 0.1 s a test).

### Facts from 2026-12-23 worth keeping

- On 12.0.7, a refusal by the schema check is 400 with `api:message` "Schema check failure" and witnesses, and no error `@type`. In `store.ts` (the kind `schema_check`) and the plan's §9.
- The document API takes `author` and `message` for a write and no commit metadata; only `apply` takes `commit_info` metadata. In the plan's §9 and ADR-0095's note.
- A workspace counts as unpushed every local commit since the clone that is absent from the push table, not since its newest entry (`unpushedOf`, `workspace/bringIn.ts`). In `workspace/merged.ts`'s comment.
- A test's `createApp(() => ({ ..., workspaces: memoryRecords() }))` builds new records on every request and forgets them; the config is built once. In `schemaMerge.test.ts`'s comment.
- A Vitest run stopped mid-way leaves grants of deleted branches on `main`. In Claude's memory, `local-store-drift-from-suites`.

### Decisions taken

- A change the store dropped is a field conflict, kept after 12.1.0 (Amos): ADR-0089, note of 2026-12-23.
- A merge brings an added schema, option (b) (Amos): ADR-0095, with what building settled in its note of the same day.
- The `docs/client-changes.md` entry rides the revision of 2026-12-23: Claude's default, merged by Amos in PR #397.
