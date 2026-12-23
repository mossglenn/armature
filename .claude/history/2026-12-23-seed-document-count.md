## 2026-12-23 (the seed's count in the graph view plan; PR #379)

**Where things stood at the close.** Phase 8, 2026-12-23; `main` at `6428b4e`, client revision 2026-12-16. The rest of Current Phase is as the 2026-12-22 close wrote it, and still true: Armature's own development waits for TerminusDB 12.1.0 (GitHub issues #270 to #275); the two products and their release lines are ADR-0094's, not built; the layout stays one package; Amos chooses among the hand-off's options next.

### Done

- **GitHub issue #328:** `docs/graph-view-plan.md`'s paragraph on the Design Graph's data sources says 72 documents in the seed, not 69 (PR #379, rebase-merged as `6428b4e`; the issue closed on the merge). CI on the pull request: the change check and `app` passed, the code jobs skipped as for any change to documents only.

### Session notes

- Started on GitHub issue #328 at Amos's word; the branch Orca made, `mossglenn/Correct-the-seed-document-count-in-docs/graph-view-plan.md`, was renamed `docs/seed-document-count` before the edit.
- The count was checked against `scripts/seed_data.js`'s five commits and the operator's `check` of a fresh seed on 2026-12-22 (72 documents; `2026-12-22-code-reorganization.md`). The 69 dates from before PR #244 and was the Design Graph's record count, which leaves out the grants. The line had moved from 254, where the issue placed it, to 258.
- The sweep for the retired wording ("69 … documents") found the target line before the edit, its control; its other hits were kept records only (`docs/armature-deep-review-2026-10-30.md`, `HISTORY.md`), left as written.
- At the close, the `code-reorganization` worktree was gone from `git worktree list`; whether its `armature_wt_code_reorganization` database was dropped with it was not checked (GitHub issue #345's case). A workspace `docs-drift-2026-12-23` was open at `969dc07` with no commits, its work unknown to this session.

### Facts from 2026-12-23 worth keeping

- A pull request body's "Closes GitHub issue #n", the wording the practice's Writing section asks for, is not a closing keyword; the commit message's `Closes #n` closed the issue, which a rebase merge keeps on `main`. Home: this entry
- `gh pr merge --delete-branch` deletes the remote branch but skips the local one while a worktree holds it checked out; removing the workspace finishes it. Home: this entry

### Decisions taken

- None.
