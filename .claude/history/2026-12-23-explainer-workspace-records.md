## 2026-12-23, after the release workflow (the explainer's workspace and merge-request records; PR #389)

**Where things stood at the close.** Phase 8, 2026-12-23; `main` at `db4a684`, client revision 2026-12-16. Current Phase as PR #388's close left it, still true: Armature's own development waits for TerminusDB 12.1.0 (still `rc9`, GitHub issues #270 to #275); ADR-0094 built in part, a `v*` tag publishing both images and drafting the release (PR #388); the layout one package; the Design Graph's design systems `docs/graph-view-plan.md` §15, built after the breaking release. New here: the explainer defines `Workspace` and `MergeRequest` where it lists the document types (GitHub issue #385, closed).

### Done

- **PR #389** (closes GitHub issue #385; `db4a684`): `docs/how-armature-works.md` §12.3, "Authority", gains an entry for `Workspace` (owner, parent, the one computer it is linked to or none; `Active` or `Closed`; written only by the hub, writes from elsewhere refused) and for `MergeRequest` (a message and who decided; `Open`, `Merged` with its commit, or `Closed`; every merge from a workspace and into `main` goes through one; its health a read), both citing ADR-0072 and Section 24.5. §12.11's list of the infrastructure records kept on `main` names them too: the same gap, not named in the issue.
- The start's report, with the cross-repo view (212 open issues, under the 300 limit). The release project's items were not read.

### Session notes

- The workspace was made for GitHub issue #385; the approach was laid out after the start's report and approved before the first edit, the entries' wording taken from the schema's `@documentation`.
- Amos kept #385 apart from GitHub issue #382, the hand-off's other document correction: #382 changes a comment in `history.ts`, which takes a pull request off CI's documents-only path.
- The sweep for other lists of these records ran with a control known present (`RegistrationEnd`, 3) and one known absent (0); only §12.11 listed several together.
- CI took the documents-only path (the `app` job passed, five jobs skipped); the rebase merge landed on top of PR #388's commits, made by another session meanwhile.

### Facts from 2026-12-23 worth keeping

- `gh pr merge --rebase --delete-branch` run from a worktree that has the branch checked out deletes the remote branch and skips the local one, printing the commands to finish (`git worktree remove …`, `git branch -D …`). Proposed for `armature-practice`'s `tooling.md` at this close.

### Decisions taken

- #385 alone, #382 left for a pull request of its own (Amos, at the approach). In this entry.

### Moved from SESSION.md

- The hand-off's lines for PRs #379, #380, #384 and #387 and their workspaces: CI on `main` passed after each (`6428b4e`, `5b48b55`, `cefa6fd`, `96d3e98`, read at this close), and their worktrees were gone at this session's start.
