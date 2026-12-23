## 2026-12-23, evening (the stale facts in the current guides; PR #384)

**Where things stood at the close.** Phase 8, 2026-12-23; `main` at `cefa6fd`, client revision 2026-12-16. The rest of Current Phase is as the day's earlier closes left it, and still true: Armature's own development waits for TerminusDB 12.1.0 (GitHub issues #270 to #275); the two products and their release lines are ADR-0094's, not built; the layout stays one package; the Design Graph's design systems are `docs/graph-view-plan.md` §15, built after the breaking release; Amos chooses among the hand-off's options next.

### Done

- **GitHub issue #381 and its sub-issues #325, #326, #327 and #377** (PR #384, rebase-merged as `9598a61` to `cefa6fd`; all five closed on the merge). Seven commits:
  - `docs/api.md`: the opening's "newest revision 2026-11-01" dropped, since `client-changes.md`, which it links to, dates every revision; the discovery example's `versions` start at 2026-12-16 and 2026-12-14.
  - The seed's first commit is 64 documents in `docs/schema-guide.md`, the explainer and `.claude/PROJECT_CONTEXT.md`; the explainer's list of the first commit gains the instance rule (ADR-0090) and loses the attestation, which the second commit writes, its details moved into the sentence about that commit.
  - The explainer's §13.2 table of the rules in plain language: numbered 0 to 35, rows added for 25 and 26 (held for ADR-0071) and 27 to 35 (ADR-0072's workspace and merge request records, ADR-0090's instance rule, ADR-0092's registration end), each worded from its validator's comments; the note after the table names 27, 34 and 35 among the rules answered before anything is read.
  - `app/README.md`: the engine's rules are 0 to 35, 25 and 26 held; its test count dropped.
  - The test counts in prose dropped from `README.md` (789 and 611 Vitest, 45 browser) and the explainer's CI section (45 browser).
  - `app/lib/api/invariants/index.ts`: its map called ADR-0071 proposed; accepted 2026-12-11.
- CI on the pull request: all nine checks passed (a code change, from the comment in `invariants/index.ts`). Checks run locally: lint, typecheck, `check:context`, `check:vocabulary`.
- Filed at the close: GitHub issue #385 (`Workspace` and `MergeRequest` missing from the explainer's §12.3), milestone `armature 0.3.0`, under GitHub issue #360, in the project.

### Session notes

- Started on GitHub issue #381 at Amos's word; Orca's branch `mossglenn/Correct-the-stale-facts-in-the-current-guides` was renamed `docs/stale-guide-facts` before the first edit. Amos chose option (a) for the rules table, the nine rows added, over the sentence alone and an issue.
- Every sub-issue's claim was checked against the code first. The seed's 64 was counted by evaluating `scripts/seed_data.js`'s own arrays, the client stubbed and the call to `main()` cut, in a scratch copy, so no database was needed: 64, then 1, 4, 1, and 2 new beside one replace in the fifth, 72 in all, as the operator's `check` of a fresh seed reports.
- The sweep for the retired wording, run beside a control string known present, found places no sub-issue named: the counts in `README.md` and the explainer's CI section, `PROJECT_CONTEXT.md`'s 61, the engine comment's "proposed", and the explainer's table stopping at 24. The kept records (the 2026-10-30 deep review, ADR-0090's Verification, ADR-0006's dated note) state their counts as of their writing and were left.
- The explainer's hunks went to three commits through `git apply --cached` from the saved diff, since `git add -p` cannot run here.
- The `docs/two-products` workspace held uncommitted edits to `README.md` and the explainer through the session, so it may need a rebase onto `cefa6fd`.

### Facts from 2026-12-23 worth keeping

- The rules run 0 to 24 and 27 to 35, 25 and 26 held for ADR-0071; `.claude/rules/api.md` names 34 and 35 only inside rule 21. Home: `app/lib/api/invariants/index.ts`, its map.
- A count that only describes the current build (tests, the newest revision) is dropped from prose rather than refreshed; a count with a history, such as the seed's, is kept with its dates. Home: PR #384's commits, following the setup script's self-test count (PR #342).

### Decisions taken

- The explainer's rules table carries every numbered rule, the held ones included (Amos, option (a); PR #384).
- Counts in prose dropped, not refreshed (PR #384).
