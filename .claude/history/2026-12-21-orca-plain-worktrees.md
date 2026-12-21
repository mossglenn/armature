## 2026-12-21 (Orca as plain worktrees, one project per repo; PR #347; `armature-practice` PRs #41 to #44)

**Where things stood at the close.** **Phase 8, 2026-12-21; `main` at `445c5fb`, client revision 2026-12-16.** Armature's own development still waits for TerminusDB 12.1.0 (`rc9` out 2026-12-15, no final; GitHub issues #270 to #275); tools meanwhile. Armature holds information about itself only. The Ledger, Lint and A4L plans are stubs with their asks of the hub, their designs in their own repositories (GitHub issue #313). The Design Graph's design systems are defined in `docs/graph-view-plan.md` §15, built after the breaking release (item 65). Armature is a plain Orca project (PR #347; `armature-practice` PR #43): each workspace is one git worktree, its session starting in the checkout. Setup names the worktree from its own directory, refuses the repository's own name, gives it a pair of ports no other workspace holds, writes `app/.env.local` and installs; its `armature_wt_<name>` database is made only on `--database`, and dropped again on teardown when the removal asks for hooks (`orca worktree rm --run-hooks`; a removal without the flag leaves it behind, GitHub issue #345, and no real teardown has run the hook yet, GitHub issue #346). A session-start check (`scripts/session-preflight.sh`, a `SessionStart` hook) reports whatever a session would silently lack, and both scripts' self-tests run in CI's `app` job. The log is one file per session in `.claude/history/`, and the `github-issues` skill is one personal link, made on this machine (`armature-practice` PR #43). The first workspace made after the merge, `medaka`, started with everything in place (`.claude/history/2026-12-21-medaka.md`); the Orca facts are in `armature-practice`'s `tooling.md`. **Next:** Amos's choice, the planning step for GitHub issue #329 among the options.

### Done

- **The plan.** Orca's docs read (orca.dev/docs) against the practice; why sessions started in Orca came up without their rules found; a plan of six decisions written, all accepted by Amos as recommended (D1 to D6, below).
- **PR #347:** `scripts/worktree-setup.sh` for a plain worktree (its name from its own directory, the repository's name refused, `app/.env.local` and the installs, the database only on `--database`, the task-folder handling and the skill link removed); `orca.yaml` rewritten (direct setup and archive lines, plain tabs, an `issueCommand` that runs the start first); `scripts/session-preflight.sh` and the `SessionStart` hook in `.claude/settings.json` (`startup|clear`), its `--self-test` in CI's `app` job; `.claude/history/` with its README, `HISTORY.md` frozen with a banner; the documents (`CLAUDE.md`'s map, `app/README.md` § Tests, the explainer's §8.8, `docs/context-files-plan.md`'s dated note). All nine CI checks green.
- **`armature-practice`:** PR #41 (archive-hook facts, the shared ref store) merged first; PR #43, one plain project per repo, `link-skill.sh` rewritten for one personal link, the close from a scratch worktree with a log file per session, `tooling.md` § Orca rewritten (PR #41's archive bullet folded in), `templates/orca.yaml` for its GitHub issue #31; PR #44, Quick Commands are for terminal commands.
- **The cleanup, on Amos's word:** `armature-practice` PR #42 (a script preparing a task folder) closed; two empty local branches deleted; the `mandarin` folder and `.orca-preparing` removed under `~/orca/workspaces/`; `armature_wt_orca_issues` and `armature_wt_wolffish` dropped with `load_schema.js --drop`.
- **`link-skill.sh` run on this machine:** `~/.claude/skills/github-issues` made, the eight checkouts' project links and their `info/exclude` lines removed.
- **Filed:** GitHub issue #348 (`issueCommand` as a first prompt, unseen); `armature-practice` GitHub issue #46 (when a workspace is removed, Amos's question).

### Session notes

- Asked to start a session, then to review Orca and plan, without changes, how the workflow fits its worktrees (Amos: the existing `orca.yaml` and scripts not authoritative); then "accept all recommendations and begin implementing".
- The cause: a multi-repo task folder opens the agent at a root a level above the checkouts, where Claude Code finds no `CLAUDE.md`, so no `practice.md`, local settings, auto memory or CodeGraph index. In a plain worktree Claude Code finds all of those by itself; only the skill needed a change.
- Checks with controls: each `--database` refusal matched by its own message, and two broken copies of the script seen to fail; a headless `claude -p` quoting the start check's lines in this checkout and getting none in a bare repository; `link-skill.sh` on a fake home and Dev folder (a dry run changing nothing, a run, a rerun, a foreign folder left alone), then for real; a headless session in CoQui listing the skill and refusing a made-up one.
- A slip, recovered: rewording an unpushed commit in `armature-practice`, `git cherry-pick -q` (no such flag) failed and the commands went on, leaving the branch with one commit of two; the second was replayed and the tree checked identical before the push.
- Amos corrected one recommendation: Quick Commands are for terminal commands such as a dev server, not a session's prompts (PR #44). This close is the second of the day, written against `main` after `medaka`'s, as the new close requires.

### Facts from 2026-12-21 worth keeping

- **Claude Code in a worktree** (code.claude.com, 2026-12-21): `CLAUDE.md` from the working directory and its ancestors; `.claude/settings.local.json` read from the main checkout's root (2.1.211 and later); auto memory shared by a repository's worktrees; the main checkout's skills reach a worktree only from 2.1.277 and only when it has no `.claude/skills/` (Armature commits one; 2.1.267 installed). Home: `tooling.md` § Orca.
- **Orca reads two copies of `orca.yaml`:** setup, the startup policy and `defaultTabs` from the new worktree's; the copy rules, shared directories, `scripts.archive` and `issueCommand` from the primary checkout's. `ORCA_WORKSPACE_NAME` is the worktree directory's basename, unique in a plain project. Home: `tooling.md` § Orca.
- **Orca's settings as stored** (`profiles/local-default/profile-state.db`, read-only): at the start `agentPermissionDefault: full-access` (Claude launched with `--dangerously-skip-permissions`), `agentDefaultSurface: chat`, merged cleanup on, `branchPrefix: git-username`, `autoRenameBranchFromWork: true`; at the close, Claude's override `own`, the surface `terminal`, merged cleanup and auto-rename off, the prefix unchanged. Home: `tooling.md` § Orca; the prefix in SESSION.md's First.
- **`gh pr merge --rebase --delete-branch`** run from the clone also removed a clean scratch worktree holding the branch, and its local branch (twice). Home: `armature-practice` GitHub issue #46.
- **Two worktree databases outlived their workspaces** before the archive hook existed or ran; GitHub issue #345 is the report that would have shown them.

### Decisions taken

- **D1:** one plain Orca project per repo, never a task folder (reverses `armature-practice` GitHub issue #34's adoption of 2026-12-18; `practice.md` § Branches, item 2; `armature-practice` PR #43).
- **D2(a):** the `github-issues` skill as one personal link, the per-checkout links removed (`armature-practice` README, "Why the skill is a personal link"; PR #43).
- **D3:** the close commits from a scratch worktree at `origin/main` and pushes `HEAD:main`; the log one file per session; Current Phase edited against `main`; the hand-off's First one line per open stream (`update-session.md`; PR #43; `.claude/history/README.md`, PR #347).
- **D4:** Orca's settings to change, Amos's by hand (`tooling.md` § Orca); the Quick Commands presets dropped on his correction (PR #44).
- **D5:** the store database made on demand, `--database`, not at setup (PR #347).
- **D6:** a `SessionStart` check reporting whatever a session would silently lack (PR #347).

### Moved from SESSION.md

- First's "PR #347's own session left no close; this one records its merge" (`medaka`'s wording): this session has now closed.
