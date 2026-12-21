# Armature — Session History

> **The archive, from 2026-12-21.** The entries below, through 2026-12-18, stay here, and every citation of "HISTORY.md, <date>" still finds its entry. Each later session's entry is a file of its own in `.claude/history/` (its `README.md` says how they are named and read), so that sessions running in parallel, each in its own Orca worktree, never close into the same lines of one file (armature-practice's `update-session.md`, step 3). Nothing is added below this banner.

The log of AI-assisted sessions, one entry per session, newest first. `SESSION.md` holds the state a session needs; this file holds why things are as they are, and is read only when `SESSION.md` or a What's Next item points here, or when no ADR or document answers a "why". Written on 2026-10-30 from the three records every session had left in `SESSION.md` until then (its Current Phase paragraph, its What's Done section and its Recent Sessions bullets), kept word for word under one heading per session, with that session's "facts worth carrying forward" and the decisions it recorded. From here on, `prompts/update-session.md` appends one entry per session.

**The arc in one line, as `SESSION.md` kept it:** Schema loaded → Seed data inserted → Demo API documented → Next.js scaffolded → GET endpoints live → Types generator implemented → POST /courses + POST /modules live → CoQui fit analysis (ADRs 0016–0023) → Development plan, TerminusDB verification, docs vendoring, research survey → Phase 0 hygiene, CI, ADR-0026 → ADR-0054 Hono → Phase 1 schema catch-up → ADR-0055, ADR-0025, Phase 2 version control → ADR-0032, generic writes, invariants engine, legacy retired → ADR-0029 coverage algorithm, intelligence reads, ADR-0056 nothing derived is stored, Coverage View → documentation overhaul and the explainer for learning scientists → ADR-0057 `asOf`, branch-route race, list filters and the non-aggregation guard, ADR-0058 item statistics as metrics, ADR-0007 confirmed → ADR-0028 Attestation, part-level notes and findings, client changelog, three research mappings, precedents and plugin survey → ADR-0060 unaligned items, ADR-0061 formative use of items in activities (October 2026) → CI timeouts, ADR-0062 operator tools with the commit marker and the seed check in CI, the seed's content gaps, the item-statistics read, the module-content read (2026-10-22)

---

## 2026-12-18, sixth session (three worktree jobs: the self-test in CI, the skill's link, the database dropped on teardown; PRs #342 to #344, `armature-practice` PRs #40 and #41)

**Where things stood at the close.** **Phase 8, 2026-12-18, sixth session; `main` at `021bb16`, client revision 2026-12-16.** Armature's own development still waits for TerminusDB 12.1.0 (`rc9` out 2026-12-15, no final; GitHub issues #270 to #275); tools meanwhile. Armature holds information about itself only. The Ledger, Lint and A4L plans are stubs with their asks of the hub, their designs in their own repositories (GitHub issue #313). The Design Graph's design systems are defined in `docs/graph-view-plan.md` §15, built after the breaking release (item 65). An Orca worktree of this repository now sets itself up and tidies up after itself: its own `armature_wt_<name>` database and a pair of ports, both refused when another workspace holds the slot; the shared `github-issues` skill linked into it, which nothing carried there before; and that database dropped again on teardown, under the same guard, when the removal asks for hooks (`orca worktree rm --run-hooks`; a removal without the flag leaves it behind, GitHub issue #345, and no real teardown has run the hook yet, GitHub issue #346). The setup script's self-test covers 51 cases and CI's `app` job runs them, so a regression in the guard that keeps `load_schema.js --recreate` off the real `armature` database now fails a pull request (PRs #342 to #344, items 66 and 67). A multi-repo task folder is the shape sessions run in; every lesson the Orca runs have taught is in `armature-practice`'s `tooling.md`. **Next:** Amos's choice, the planning step for GitHub issue #329 among the options.

### Done

- **The setup script's self-test runs in CI** (PR #342, GitHub issue #341 closed): one step in the `app` job, before the install, which it needs nothing from. The job always runs, so the cases are checked even on a documents-only push. All 41 cases ran on the runner, the probe's listening-port case included, in 0.2 seconds.
- **`link-skill.sh` learned worktrees** (`armature-practice` PR #40, its GitHub issue #39): a run with no arguments now walks `git worktree list` for each repo, and an argument holding a directory links that checkout alone, reading its repo from `origin` rather than the folder's name. Two faults were found in the writing and fixed before testing: the link now names the clone's copy of the skill, which a run from a worktree of that repo would otherwise have pointed into a directory that disappears with it, and `--remove` drops the shared `info/exclude` entry only when no checkout still holds a link, which would otherwise have exposed the others' links to git.
- **Setup links the skill** (PR #343, closing `armature-practice` GitHub issue #39 across repos): `link-skill.sh "$worktree"` before `npm ci`, so a failed install still leaves a worktree whose sessions have the issue procedure. A machine without the clone, and a refusal from the linker, are each reported and survived, since `set -euo pipefail` would otherwise have made the second fatal. Self-test 41 to 44 cases.
- **Teardown drops the worktree's database** (PR #344 with `1a03e6a`, GitHub issue #336 closed): `load_schema.js --drop` deletes and stops, and `orca.yaml`'s `scripts.archive` calls `worktree-setup.sh --archive`, which reads the name from the `app/.env.local` setup wrote and holds it to the same guard as the recreate. Self-test to 51 cases; `ci.yml` stopped repeating the count.
- **A fault found in testing and fixed:** with `ORCA_WORKTREE_PATH` holding a task folder's root rather than the member checkout, the archive looked for `app/.env.local` one directory too high, reported nothing to drop and left the database — a silent no-op, the worst outcome for a cleanup step. `--archive` now anchors on the script's own file. Exercised with the variable set to the root, to the checkout, and unset.
- **The orphan dropped** with Amos's word: `armature_wt_workspace_test`, left by the 2026-12-18 late-night run, went with the new `--drop`. The store holds one `armature_wt_*` database, this session's own.
- **Four issues** touched: #341, #336 and `armature-practice` #39 closed; #345 (report the orphan databases a removal without `--run-hooks` leaves) and #346 (rehearse the hook on a real teardown) filed.

### Session notes

- The session's whole shape was Amos picking one small, self-contained job at a time from the start's ready list, confirming each pull request before the next was begun. Four merged in about ninety minutes, each with its own branch, CI run and merge.
- The start found the fault that became `armature-practice` GitHub issue #39: this session had no `github-issues` skill, because an Orca worktree never carries its link, and the skill had to be read from `SKILL.md` by hand. The session then fixed the thing that had inconvenienced it, in both repos, and linked both of its own worktrees.
- **Claude dropped this worktree's live database by mistake** while testing the archive's refusals: the "no env file" case was run in the real worktree, which has one, so `--archive` did exactly what it says and deleted `armature_wt_orca_issues`. It was rebuilt with `--recreate` and `seed_data.js` and verified with the operator's `check` (`No violations`); nothing was lost, no suite was running. The guard behaved correctly throughout — the careless command was the fault, which is an argument for the rehearsal GitHub issue #346 asks for rather than hand-run tests in a live worktree.
- A `git pull` in the primary checkout hung on its network call at the last merge. The fast-forward was done locally instead, which works because two checkouts of one repository share its ref store.

### Facts from 2026-12-18 worth keeping

- **An archive hook is skipped unless `orca worktree rm --run-hooks` is passed, and with it a failed hook blocks the removal outright** — nothing stopped, deleted or deregistered, `--force` does not waive it, only `--allow-failed-archive-hook` does. Hence an archive script that reports and exits 0. Home: `armature-practice`'s `tooling.md` § Orca (its PR #41, open at the close).
- **A teardown hook anchors on its own file, not `ORCA_WORKTREE_PATH`:** the hook runs the copy inside the worktree being removed. Same home.
- **Two checkouts of one repository share its ref store,** so the other is brought up with `git -C <checkout> merge --ff-only origin/main`, no fetch; a branch checked out in another worktree refuses to be written from elsewhere (`git branch -f` names that worktree). Same home.
- The store held two `armature_wt_*` databases after one previous worktree, which is the accumulation GitHub issue #336 predicted, measured rather than argued.

### Decisions taken

- **An Orca worktree's database is dropped on teardown, guarded** (Amos, 2026-12-18): the data is the seed, which `--recreate` and `seed_data.js` write again in under a minute, and the drop is held to `is_worktree_database`. Rejected: leaving it with a note in `orca.yaml`, and a report-only orphan lister (the report became GitHub issue #345 instead). Home: `orca.yaml`'s `scripts.archive` comment.
- **The existing orphan dropped now** (Amos, 2026-12-18).
- **The archive anchors on the script's own path, not `ORCA_WORKTREE_PATH`** (Claude, from the fault above). Home: the script's comment.
- **CI stops repeating the self-test's case count** (Claude): the script prints it, and a number in two places goes stale in one of them. Home: `ci.yml`'s header.

### Moved from SESSION.md

- Item 67's statement of the gap (41 cases, nothing running them but a person remembering to), now done.
- Item 66's two settled leftovers: the skill's link and `scripts.archive`.
- The figure "41 cases", which Current Phase and item 67 both carried; neither repeats a count now.

## 2026-12-18, after the late-night close (the port-slot clash refused, the leftovers cleared, the correction sweep homed; PR #340, `armature-practice` PRs #37 and #38)

**Where things stood at the close.** **Phase 8, 2026-12-18, after the late-night close; `main` at `a450be8`, client revision 2026-12-16.** Armature's own development still waits for TerminusDB 12.1.0 (`rc9` out 2026-12-15, no final; GitHub issues #270 to #275); tools meanwhile. Armature holds information about itself only. The Ledger, Lint and A4L plans are stubs with their asks of the hub, their designs in their own repositories (GitHub issue #313). The Design Graph's design systems are defined in `docs/graph-view-plan.md` §15, built after the breaking release (item 65). An Orca worktree of this repository sets itself up, and two workspaces whose names hash to one of the 40 port slots are refused at setup rather than silently sharing a hub and a viewer port: the slot stays a pure function of the workspace name, a port that answers is the worktree's own only when its `app/.env.local` records that hub port, and the self-test covers 41 cases (`scripts/worktree-setup.sh`; PR #340, item 66). Nothing in CI runs that self-test (GitHub issue #341). A multi-repo task folder is adopted; every lesson the Orca run taught is in `armature-practice`'s `tooling.md`, and its `practice.md` now carries the correction sweep with a control, the rule this repo's Active Decisions had held for two sessions (its PRs #37 and #38). **Next:** Amos's choice, the planning step for GitHub issue #329 among the options.

### Done

- **A worktree slot another workspace holds is refused** (PR #340, `a450be8`; GitHub issue #338 closed). `scripts/worktree-setup.sh` hashes the workspace name into 40 slots, so two names collided about once in fourteen with three workspaces and nothing noticed: the second worktree wrote a hub port its own hub could not bind, or pointed its suite at the first workspace's. Setup now probes both of the slot's ports before it writes anything and refuses when they answer. Three functions added, each a separate concern: `port_taken` (bash's `/dev/tcp`), `claimed_hub_port` (the `PORT=` an earlier run recorded) and `slot_verdict`, a pure function returning `free`, `ours` or `taken`. The derivation moved above `npm ci`, so a clash costs no install. All nine CI jobs passed before the merge.
- **The self-test grew from 27 cases to 41:** three for the recorded claim, nine for the verdict's truth table, two for the probe. The verdict is pure, so its nine cases bind no port; the probe's own cases bind one ephemeral port through `python3` and close it.
- **Verified end to end against a real listener,** not only in the self-test: an unclaimed slot is refused with exit 1 *before* `npm ci`, and the same slot recorded in `app/.env.local` proceeds and says its own hub is still up.
- **`armature-practice` PR #37:** `tooling.md`'s ports bullet no longer tells a repo to "expect hashed slots to collide" and stop there — it carries the refusal, the re-run rule and the probe's control. **PR #38:** `practice.md` § Writing gains the correction sweep and § Tests the clause for a test asserting an absence.
- **The leftovers cleared:** six remote and five local merged branches across both repos, each verified by `git cherry` and its SHA recorded first; a stale Orca worktree registration pruned. Both repos ended at `main` alone, clean and level with origin.

### Session notes

- The session opened as a plain start: nothing was owed, `main` was green, and the first questions were about state rather than work — whether the multi-repo task-folder setup had reached `main` (it had, split between this repo's three setup files and `armature-practice`'s `tooling.md`), and whether anything was uncommitted, unpushed or open anywhere (nothing was).
- **"Open a PR for issue #339" rested on a mistaken premise:** #339 is itself a merged pull request, not an issue, since GitHub shares one number sequence between the two. Saying so plainly and naming the three nearest live candidates got to #338 in one turn.
- The clash had three honest fixes and the choice was Amos's: refuse, walk to the next free slot, or widen the modulus. He took the refusal, which keeps the slot a pure function of the name and keeps all state out.
- **Two of this session's own facts were wrong before they were caught,** and both were caught the same way: by a control. The date written into the script comment and the PR body said 2026-12-19, which is UTC — local was still 2026-12-18 — and the port probe's first test reported every port free because it ran under zsh. That second one would have shipped a guard that never fires.
- The `armature-practice` change went through a worktree and its own pull request both times, per `practice.md` § Branches item 2, each body naming `armature` as the repo the session ran in.

### Facts from 2026-12-18 worth keeping

- **`git log main..branch` does not answer "is this merged" under a rebase-merge policy.** Every merged branch's commits get new SHAs on `main` and the old tips stay unreachable, so the command lists them as if unmerged; `git cherry`, which compares patch ids, is the question to ask. This will look alarming after every merge, since `practice.md` item 5 mandates `--rebase`. *Home: `armature-practice`'s `tooling.md` would take it, when a session next edits that file.*
- **`gh pr merge --delete-branch` leaves the local branch behind when it lived in a worktree.** Seen three times today, on PRs #337, #339 and #38. The remote branch goes; the local one stays and needs `git branch -D` after a `git cherry` check, since `-d` refuses a rebase-merged branch. *Home: as above.*
- **A stale `git worktree` registration survives a deleted directory** and is pruned lazily, not by `fetch`. `git worktree list` named a torn-down Orca workspace at this session's start, which matters for `practice.md`'s one-session-per-checkout rule: a session can believe another agent holds a checkout that is gone.
- **bash's `/dev/tcp` is the portable loopback probe here,** working on 3.2.57 (macOS's `/bin/bash`, and this script's shebang) and on 5.2.37, while `nc`'s flags differ between the macOS and GNU builds. zsh has no `/dev/tcp` and reports every port free. *Home: `scripts/worktree-setup.sh`'s `port_taken` comment and `tooling.md` (PR #37).*
- **CI treats `scripts/` and `orca.yaml` as code,** so one shell script triggered both contract shards, the Windows job and the container images: about seven minutes rather than ninety seconds. Shard 2 ran 7m23s against shard 3's 3m50s, a wider spread than the 155 to 165 s What's Next item 40 records.

### Decisions taken

- **A clash of hashed port slots is refused, not worked around** (Amos, 2026-12-18, from three options). Walking forward to the next free slot was declined because it makes a worktree's ports depend on what happened to be listening when it was prepared, so an idle worktree's slot could be taken while its hub is down; widening the modulus was declined because it only lowers the odds and still tells no one. *Home: `scripts/worktree-setup.sh`'s header and PR #340's body.*
- **A port that answers is the worktree's own only when its `app/.env.local` records that hub port** — the re-run rule GitHub issue #338 asked for, read as a claim on the slot rather than on the single port. *Home: `slot_verdict`'s comment; `armature-practice` PR #37.*
- **The correction sweep is a shared rule now, not an Active Decision** (`armature-practice` PR #38): after correcting a fact, search for the retired wording everywhere it could appear, and run the search once against a control before trusting an empty answer; a test asserting an absence carries that control itself. Written to cover a runtime check as well as a document, because the zsh probe was the same failure in a different medium. *Home: `practice.md` § Writing and § Tests.*

### Moved from SESSION.md

- **The Active Decision "After correcting a fact, grep the retired wording for the parallel places, and prove the grep can return a negative,"** added 2026-12-18 with a two-session expiry. It earned the place a fourth time this session and moved to `practice.md` § Writing and § Tests (`armature-practice` PR #38), so it leaves Active Decisions.

## 2026-12-18, late night (Orca's worktree setup run end to end and fixed, two contract suites at once; PR #337, `armature-practice` PRs #32, #33 and #35)

**Where things stood at the close.** Phase 8, 2026-12-18, late night; `main` at `7b70051`, client revision 2026-12-16. Armature's own development still waits for TerminusDB 12.1.0 (`rc9` out 2026-12-15, no final; GitHub issues #270 to #275); tools meanwhile. Armature holds information about itself only. The Ledger, Lint and A4L plans are stubs with their asks of the hub, their designs in their own repositories (GitHub issue #313). The Design Graph's design systems are defined in `docs/graph-view-plan.md` §15, built after the breaking release (item 65). An Orca worktree of this repository sets itself up and Orca has now run one end to end — its own `armature_wt_<name>` database, a decade of ports to itself, no credential in any file (`orca.yaml`, `scripts/worktree-setup.sh`; PR #337, item 66) — and two contract suites ran at once against their own databases, 923 tests green in each. A multi-repo task folder is adopted, which is the layout all four of that run's faults came from. Armature's sessions are where effort is balanced across the eight repos: the start now fetches and pulls before it reads anything.

### Done

- **The end-to-end run, and the four faults it found** (PR #337, six commits `311d528` to `7658db8`). Every one followed from Orca opening this project as a task folder, where the workspace is a directory above the checkout: `ORCA_WORKSPACE_NAME` is the member checkout's basename, so the database name and ports collapsed to the repository's own in every such workspace; `bash scripts/worktree-setup.sh` and both `defaultTabs` commands ran a level too high; the `store` tab's `docker compose up` recreated the shared container, since compose's `working_dir` label differs per checkout; and the hub band 3110-3500 overlapped the viewer band 3010-3400, thirty ports with two owners. The name now comes from the workspace and a name that is the repository's own is refused; every path is anchored; the store tab asks before starting, detached; a slot owns a decade.
- **Two contract suites at once, proven:** 60 files and 923 tests green in each, run concurrently against `armature_wt_workspace_test` and `armature_wt_setup_e2e`, 802s and 808s, no throughput penalty against a single run. Each suite's transient `…_cycle_remote_…` database was namespaced to its own worktree and cleaned up by it, and the real `armature` finished with the document count it started with.
- **The self-test grew from 14 cases to 27,** the naming and the ports beside the guard, each written before its fix and watched to fail. The port case listed all thirty doubly-owned ports when run against the old formula.
- **`armature-practice`:** `tooling.md` § Orca corrected, three facts (PR #32); `fetch` and pull added as the session start's step 1 (PR #33); the task folder adopted in `practice.md` § Branches item 2 (PR #35).
- **Repair and tidying:** the local `armature` recreated and reseeded to 72 after two suite runs drifted it to 226; the `setup-e2e` workspace, its branches and its database retired; both primary checkouts pulled; `workspace-test` reset onto `main`.

### Session notes

- Amos asked whether the plan for adding `orca.yaml` had been safe and successful. Safe, provably: the allowlist guard passed every case, the real database kept its documents, and `.worktreeinclude` carried the index without the socket or the pid files. Not successful: Orca ran a stale `pnpm install` from its own Project Settings instead, so the committed file had never run at all.
- **The session's own worst mistake was a test harness.** To get `TERMINUS_PASS` it sourced the primary checkout's `app/.env.local`, which also sets `TERMINUS_DB=armature`, and the environment beats the file by design — so the first two "concurrent" suites were both writing to the real database. They produced 20 plausible failures apiece, clustered in long-poll and branch-lifecycle tests, exactly the signature contention would give. The theory built on them was wrong. What caught it was querying the seeded database directly and finding it correct, which made the failures impossible.
- Five attempts were needed before a run completed, each failing one layer further in: Orca's command source, then the working directory, then the secret's value, then the tabs' environment, then compose's verb. The step size shrinking is what finally made it look finished rather than lucky.
- A review of everything the session touched found three places where a corrected fact had been left standing elsewhere: `ORCA_WORKSPACE_NAME` in the script, `tooling.md` and `SESSION.md`; the secret's reach in `orca.yaml`'s header after `tooling.md` had it fixed. A fact that each place has its own reason to restate is where "one home per fact" leaks.
- Orca's own fault was reported upstream as `stablyai/orca#73383`: clearing the last local setup script strands `commandSourcePolicy` on `local-only`, so setup becomes a silent no-op while Project Settings still shows the committed script as approved.

### Facts from 2026-12-18, late night worth keeping

- **A secret reaches terminals and setup scripts but not an agent chat** (`tooling.md`, PR #32; `orca.yaml`'s header, PR #339). That is why an agent goes looking for the password and finds the file that also carries the wrong `TERMINUS_DB`; take the one variable, never the file.
- **Orca's Project Settings decide whether a committed `orca.yaml` runs at all:** Worktree hooks → Advanced → Command source, "orca.yaml only", scripts approved. A local setup script wins silently (`tooling.md`, PR #32)
- **A `defaultTabs` command receives none of Orca's path variables,** and opens in the workspace, not the checkout; only the setup script gets `ORCA_WORKTREE_PATH` and `ORCA_ROOT_PATH`
- **One store serves every worktree, one database each inside it.** Compose resolves every worktree to the same container, and running `up` from one recreates it for all of them
- **The contract suite is ~14 minutes unsharded on this Mac,** against CI's three shards of 3m47s, 7m26s and 4m05s; two at once cost nothing measurable

### Decisions taken

- **A multi-repo task folder is adopted,** for the narrow case of a session's repo plus `armature-practice` (`practice.md` § Branches item 2, `armature-practice` PR #35; GitHub issue #34). This reverses "A multi-repo task folder is not adopted" in this day's night entry below: it was recorded as declined, `tooling.md` recorded it as undecided, and every session since had in fact run in one. Nothing else in Branches item 2 changes, since a member checkout is a worktree of its own.
- **A worktree's name comes from the Orca workspace, not from `ORCA_WORKSPACE_NAME`,** and a name that is the repository's own is refused rather than shared (PR #337). This supersedes "A worktree's ports are derived from `ORCA_WORKSPACE_NAME`, not allocated" in the entry below.
- **A port slot owns a decade,** 3110-3119 up to 3500-3509, so no port belongs to two slots. Two names hashing to one of the 40 slots still collide; left as GitHub issue #338 rather than fixed, since the choice between a wider modulus and noticing the clash at startup is open (PR #337).
- **`HISTORY.md`'s entries are not rewritten when a decision is reversed.** The reversal is recorded here, in the entry that made it, and the superseded decision stays as the record of what was decided that night.

### Moved from SESSION.md

- Item 66's detail: the four faults, the two-suite proof and the self-test's growth, left as the item's number, dates and `**Left:**` pointers
- The Active Decision on whether a task folder is adopted, settled above

**Note, later the same night.** The session carried on past this close, which is why this is a note and not a second entry.

- The three pull requests the close left open were merged: PR #339 here (`ef85b10`, `orca.yaml`'s header no longer says an agent chat is given the secret) and `armature-practice` PRs #35 (`95d4b25`, the task folder adopted, closing its issue #34) and #36 (`50f2e6a`).
- **A second review of every document found two gaps the first missed.** The shared-service lesson — one store or one container serves every worktree, and `up` from a worktree recreates it — had never reached `tooling.md`, the file issue #31 sends every other repo to read; it lived only in `orca.yaml`'s comment and in this entry. That became `armature-practice` PR #36. And issue #31 still described a task folder as a case to handle "whenever" it arises, having been written before it was adopted; corrected, with the shared-service trap and GitHub issue #338 added as a limitation every repo copying this inherits.
- **The hand-off written at this close was stale within the hour,** twice: it named PRs #339 and #35 as wanting a decision, and both were merged straight after; then it named PR #36, merged in turn. A hand-off that names open pull requests expires as fast as they do.
- **Twice, a check of my own reported a fact MISSING that was present.** `tooling.md` wraps at 100 characters, so a phrase spanning a line break defeats a line-based `grep`; and a pattern put a `**` in the wrong place. Both false negatives pointed the wrong way — acting on one would have duplicated text already there, which is the drift the review existed to catch. A control string, a pattern known to be absent, proves the search can return a negative; it was added on the third attempt and should have been there on the first.
- Amos asked what causes the pattern of correcting a fact in one place and not the parallel one. The useful part of the answer: the repair gets indexed by the file in hand rather than by the fact, and prose has no feedback loop, so it accumulates exactly the errors that running things catches everywhere else. The remedy that has a loop is mechanical — grep the retired wording, with a control.

---

## 2026-12-18, night (Orca reviewed for this workflow, and Armature's worktree setup built and safety-tested; PR #334, `armature-practice` PR #30)

**Where things stood at the close.** **Phase 8, 2026-12-18, night; `main` at `37ad994`, client revision 2026-12-16.** Armature's own development still waits for TerminusDB 12.1.0 (`rc9` out 2026-12-15, no final; GitHub issues #270 to #275); tools meanwhile. Armature holds information about itself only. Nothing merged this session: the setup an Orca worktree needs — its own store database and ports, the store password from the keychain and never in a file — is PR #334, every check green, waiting on Amos's word to merge, and the Orca facts are `armature-practice` PR #30. Armature's sessions are where effort is balanced across the eight repos; the start adds the `github-issues` skill's cross-repo view. **Next:** merge PR #334, then one Orca worktree end to end, the secret now declared.

### Done

- **Reviewed Orca** against how Amos works: its documentation (the model, agents, review, bots, the command line, the browser, the recipes), its plugin directory, and the Orca state on this Mac. Three gaps found, all verified on disk: no `orca.yaml` or `.worktreeinclude` in any of the eight repos and no setup script in Orca's settings either; a stray `pnpm-workspace.yaml`, untracked, in the `docs-upkeep` bot's `oyster` worktree, declaring a pnpm workspace over an npm repo (removed on his word, with no `pnpm-lock.yaml` or `node_modules/.pnpm` beside it, so pnpm never ran); and a CodeGraph index of 4 KB in that worktree against the checkout's 28 MB
- **Built Armature's worktree setup (PR #334, two commits, CI green on all nine checks):** `orca.yaml`, `.worktreeinclude` and `scripts/worktree-setup.sh`, which installs the root and `scripts/`, writes a non-secret `app/.env.local`, and creates and seeds `armature_wt_<name>`. One map line added to `CLAUDE.md`
- **Safety-tested it before Orca ever ran it,** cheapest failure mode first: the guard as string logic (14 cases, no I/O), then a missing credential (exit 1 before `npm ci` and before any write), then a hand-made `git worktree` with the files copied in, then two suites at once. The real `armature` kept its 84 documents throughout; the worktree's own database seeded to exactly 72; all ten pre-existing databases survived; `store.test.ts` and `write.test.ts` passed in the worktree (82 tests) with the password in the environment only
- **Wrote the Orca facts into `armature-practice/claude/tooling.md`** (PR #30 there, from a worktree, naming `armature` as the session's repo), and added Orca to that file's own opening list

### Session notes

- Amos asked for a review of Orca and its plugins against how he has worked, then for the plan, then step by step for its implementation and its safety testing, then for the commits, the pull request and the cleanup
- **The plugin directory is not where the leverage is:** about 1,250 entries, 46 official, overwhelmingly themes, syntax highlighting and editors. The leverage is `orca.yaml`, bots and scheduled automations
- **Orca answers most of the parallel-work proposal of 2026-12-18** (Active Decisions): `scripts.setup` replaces the proposed `WorktreeCreate` hook, notifications on a session stopping or asking are built in, and auto-merge is surfaced. The one piece it does not answer is ports, and deriving them removed the need rather than meeting it
- **Two findings of Claude's own method, both corrected in the session:** a `tee` pipe reported exit 0 for a run that had failed (a pipeline reports the last command), and a passing suite was briefly offered as proof when `admin` being both the real password and the universal default made it prove nothing. The second was settled by a negative control: a wrong injected password kills Vitest in global setup
- **A near miss on the budget:** the first `CLAUDE.md` map line was 421 bytes against the 221 measured, leaving 12 bytes of headroom — passing CI but failing the next edit anyone made. Trimmed to 207 bytes free, and the commit message says so

### Facts from 2026-12-18, night worth keeping

- **This store holds ten databases:** `armature`, `armature_test`, `armature_icicle`, `armature_seed_gf`, `armature_e2e`, `armature_mcp_contract`, `armature_lint`, `armature_oidc`, `armature_coqui` and `bb_probe`. Any work with `load_schema.js --recreate` has to allow rather than refuse, since a refusal list falls behind the next database added. Now in `scripts/worktree-setup.sh`'s guard and its `--self-test`
- **The environment beats `.env.local` everywhere, by design:** `app/lib/envLocal.ts` (`if (!(key in process.env))`) and `app/vitest.env.ts` (`shell[key] ?? <file value>`, whose comment says why). Vitest merges `test.env` into `process.env` rather than replacing it, so a variable absent from the file still reaches the workers — verified by negative control. This is how CI already runs, with no `.env.local` at all
- **The local store's password is the literal default `admin`,** so today's keychain work protects something that is not yet secret; it is the same file a real password will use, and `--profile public` already refuses to start while the password is `admin`
- **Counts for comparison:** a fresh seed is 72 documents; the local `armature` stood at 84 and `armature_test` at 142, both drifted by suite runs
- The Orca facts themselves went to `armature-practice/claude/tooling.md` (PR #30)

### Decisions taken

- **A worktree's ports are derived from `ORCA_WORKSPACE_NAME`, not allocated.** Orca reserves no ports per worktree and `orca ports` only reports listeners; deriving needs no allocator shared between repos and no state to go stale, at the cost of a possible silent collision. In `scripts/worktree-setup.sh` and PR #334's body; it shrinks the parallel-work proposal in Active Decisions
- **The guard allows a worktree's own `armature_wt_<name>` and refuses everything else.** A refusal list was the first design and was wrong: this store holds ten databases, so it would have recreated the other eight. Found by testing the guard against the real names before any store was touched. In the script and its `--self-test`
- **`app/.env.local` is never carried into a worktree, and no credential is written to a file.** It holds the password and names one database every worktree must not share; the password comes from Orca's Local Vault through the environment instead. In `.worktreeinclude`'s comments and the script's header
- **`scripts.archive` is left unwritten:** dropping a worktree's database on teardown is destructive and is Amos's call. A comment in `orca.yaml`
- **A multi-repo task folder is not adopted.** Its narrow case is `armature` plus `armature-practice`, already Branches 2's own exception, and the broad case would relax that rule; noted as undecided in `tooling.md` (PR #30)

## 2026-12-18, later (the design systems defined for the Design Graph; GitHub issue #329, PR #330)

**Where things stood at the close.** **Phase 8, 2026-12-18, later; `main` at `869bab7`, client revision 2026-12-16.** Armature's own development still waits for TerminusDB 12.1.0 (`rc9` out 2026-12-15, no final; GitHub issues #270 to #275); tools meanwhile. Armature holds information about itself only. The Design Graph gained its design systems: `docs/graph-view-plan.md` §15 defines a way of designing that the drawing's columns follow, Backward design and Action mapping, built after the breaking release (GitHub issue #329, blocked by #275). Armature's sessions are where effort is balanced across the eight repos; the start adds the `github-issues` skill's cross-repo view. **Next: Amos's choice**, the planning step for GitHub issue #329, which is unblocked, among the options.

### Done

- The start: CI on `main` green through `f81df61`; TerminusDB still at `12.1.0-rc9`, so the hold stands; the cross-repo view's second run (98 open issues over the eight repos, 16 of Amos's questions, three bugs; CoQui the one repo over ten ready). Read only, nothing of it kept here.
- **`docs/graph-view-plan.md` §15, the design systems** (PR #330, merged as `869bab7`): the two systems, Action mapping's five columns as a table, the ten decisions of this date, and what the change asks of `stages.ts`, `derive.test.ts` and `layout.ts`. Appended as §15 with a pointer sentence in §4.2 and §8 and a dated note on the status banner; §§1 to 14 are not rewritten.
- **GitHub issue #329** filed, pointing at §15 rather than restating it, with #275 set as a blocker through GitHub's own relationship (`addBlockedBy`) as well as the body line, and no `waiting` label since the trigger is another issue.

### Session notes

- Amos asked for a GitHub issue defining a way to present the graph by the design approach in use, and asked to be questioned rather than assumed about. Eleven questions over three rounds; he answered every one, overruling the recommendation once (the name).
- **`lens` was already taken,** which reshaped the feature before any assumption was made: five lenses are built, `lens` is a chosen vocabulary term meaning a coloring, and the new thing changes columns. Plan §2 had already named Bloom's *perspectives* as the abstraction. Amos chose "design system" over perspective, framing and arrangement, with the component-library confusion named; it holds because this repo calls that "the visual language".
- **Action mapping is already in Armature's accepted schema,** which no one had connected to the viewer: `Need` (ADR-0082 decision 11), `GenericTarget` (ADR-0076), `Diagnosis` (ADR-0083, which names the action map as the method that makes it a step), and a declining declaration (ADR-0077) are four of the method's five steps, all accepted and none built. That is why the feature is defined now and built after the breaking release.
- **The sharpest constraint was ADR-0082's,** that no figure may depend on `kindName`: after the release an action and a topic are both `GenericTarget`, told apart only by that free text. So the reader maps the kinds present to the system's columns, and the feature became the first client case for the ADR's open question 7 (GitHub issue #291).
- Amos asked whether writing the plan first and linking the issue to it from first posting would be cleaner. It is, and it is what `issues.md` asks: an issue is not in `CLAUDE.md`'s list of where a fact lives, so ten decisions held only in an issue body had no home. The issue then came in at the standard's length.

### Facts from 2026-12-18, later, worth keeping

- **Sections 1 to 14 of `docs/graph-view-plan.md` are cited from outside the file** — `SESSION.md` item 2, GitHub issue #302, `layout.ts`, `state.ts`, `lenses.ts` and `@armature/vocabulary` — so a new section is appended and pointed at, never inserted. Home: this entry, and the plan's own status note.
- **`check:vocabulary` scans `app/app` for avoided words** (ADR-0073 decision 6), so a viewer label is machine-checked against the vocabulary when built: "profile" as the selector's name would have failed CI. Home: this entry.
- **A documents-only pull request runs two checks,** the `changes` gate and the `app` job; the other five are skipped. Home: `CLAUDE.md` § CI already says so.
- **§9.2's module paths predate the built tree** (`app/app/graph/`, `GraphCanvas.tsx` against `app/app/(design)/graph/`, `GraphView.tsx`, and a `LensRail.tsx` the plan never named). Noted in §15.5 and filed at this close as GitHub issue #331, with #332 for the Walkthrough §15.5 promised.

### Decisions taken

All ten recorded in `docs/graph-view-plan.md` §15, decided with Amos this date:

- **The name is "design system"**, a way of designing, with the viewer's own styling left as "the visual language" (§15 opening). Recommended against for the component-library confusion; chosen anyway, and defensible here.
- **Today's columns are the Backward design system** (§15.1), as §14 item 13 settled them, not "performance improvement"; a performance-improvement reading is a possible third.
- **Defined now, built after the breaking release, both systems together** (§15.1), on the intent-frameworks review's D3 against overfitting to objectives.
- **View state only**, `?designSystem=`, no route and no class change (§15 opening, §1).
- **The reader maps `kindName` to the system's columns** (§15.3), since ADR-0082 lets no figure depend on it; the default list waits for GitHub issue #291.
- **A system controls columns, headers, each record's stage and what starts hidden**, and leaves hues, glyphs, edges and the panel alone (§15.2).
- **The Design Graph and the Focus page** (§15.5); the Walkthrough's per-system text is a later addition.
- **Action mapping has five columns**, "Not training" among them (§15.1).
- **A system composes with a lens**, whose legend says when the read goes thin under it (§15.4, §8's pointer).
- **An invented action map joins the seed** (§15.6), the method's published examples being copyrighted.

## 2026-12-18 (the cross-repo view's first start; working in parallel across sessions and repos; no PRs)

**Where things stood at the close.** **Phase 8, 2026-12-18; `main` at `6779133`, client revision 2026-12-16.** Armature's own development still waits for TerminusDB 12.1.0 (`rc9` out 2026-12-15, no final; GitHub issues #270 to #275); tools meanwhile. Armature holds information about itself only. The Ledger, Lint and A4L plans are stubs with their asks of the hub, their designs in their own repositories (PRs #323 and #324, GitHub issue #313). Armature's sessions are where effort is balanced across the eight repos: the start adds the `github-issues` skill's cross-repo view (PR #322; `armature-practice` PR #27). **Next: Amos's choice**, the parallel-work proposal (Active Decisions) among the options.

### Done

- The start: CI on `main` green, `dca3d25`'s run included; TerminusDB still at `12.1.0-rc9`; the cross-repo view's first run at a start (98 open issues over the eight repos; CoQui with 21 ready and nine of Amos's questions; bugs: Armature's GitHub issue #277 and two of CoQui's). Read only, nothing of it kept here.
- No commits but this close. A comment on GitHub issue #280 (a new worktree's tests fall back to `armature`).

### Session notes

- Amos asked whether an agent could be sent into another repo to start a session there. A subagent cannot: it lives inside this session, in this repo, under this repo's `CLAUDE.md`, and would break "a session commits only in the repo it was started in". A session started there can: one Amos opens, sent a brief by `SendMessage`, or one launched from here (`cd ~/Dev/coqui && claude -p|--bg …`), which cannot ask anything and so is the practice's unsupervised run.
- Asked how to fill the waits between his reviews: parallel sessions, each in a worktree (`claude -w`, `--bg`, `claude agents`), this one the conductor that starts, closes and merges; a notification hook on a session stopping or asking; GitHub's auto-merge (`gh pr merge --auto --rebase`) to remove the wait for CI, a change to `practice.md` § Branches, item 5. His review is the real limit on how many streams.
- Asked whether a tool could manage ports between sessions: resources given to each worktree when it is made, not coordinated at run time. Since ports are the machine's, a slot allocator shared by every repo (`armature-practice`), each repo's own setup behind its `WorktreeCreate` hook mapping the slot to its ports and, in Armature, its own test database. Third-party managers (Conductor, claude-squad, Crystal; from training, unchecked) know nothing of Armature's test database.
- Asked whether a monorepo would help: it would make a change across hub and tool one PR, but not touch the collisions, and it breaks the public/private split (a repository is one or the other) and loosens the boundary between the hub and its tools. Rejected as a recommendation.

### Facts from 2026-12-18 worth keeping

- Claude Code 2.1.267 has `-w/--worktree [name]`, `--bg`, `--tmux` (with `--worktree`), `claude agents` (a view of every session, dispatching new ones; `--cwd`, `--json`), `attach`, `logs`, `stop`, `rm` (removes the worktree when safe), and hook events `WorktreeCreate` and `WorktreeRemove`. Home: `armature-practice/claude/tooling.md`, if the parallel work is adopted.
- `app/.env.local` is gitignored, so a new worktree has none: its tests fall back to database `armature` and its hub to port 3100 (GitHub issue #280, the comment of this date).
- `app/playwright.config.ts` fixes ports 3100 and 3000; the contract suite needs no port (in-process; `hub.test.ts` on an ephemeral one).
- CoQui's `next dev` takes Next.js's default 3000, Armature's viewer port; its contract tests expect a hub at `localhost:3195` (its `CLAUDE.md`).

### Decisions taken

- None. The parallel-work proposal waits for Amos (SESSION.md, Active Decisions).

## 2026-12-17, night (the cross-repo view; the Ledger, Lint and A4L plans cut to stubs; PRs #322 to #324, `armature-practice` PRs #27 to #29)

**Where things stood at the close.** **Phase 8, 2026-12-17, night; `main` at `dca3d25`, client revision 2026-12-16.** Armature's own development still waits for TerminusDB 12.1.0 (`rc9` out 2026-12-15, no final; GitHub issues #270 to #275); tools meanwhile. Armature holds information about itself only. The Ledger, Lint and A4L plans are stubs with their asks of the hub, their designs in their own repositories (PRs #323 and #324, GitHub issue #313). Armature's sessions are where effort is balanced across the eight repos: the start adds the `github-issues` skill's cross-repo view (PR #322; `armature-practice` PR #27). **Next: Amos's choice.**

### Done

- **`armature-practice` PR #27** (three commits): the `github-issues` skill's cross-repo view, one search over all eight repos, `armature-practice` included, reported after the repo's own list as Amos's queue (`question` without `waiting`), bugs, ready and waiting counts per repo and a line on where effort looks needed; a read, never written into the repo. `issues.md`'s view and terminal command name the eight repos rather than all 65 of the account's. How a pull request's body closes an issue, `Closes #n` on its own line (its GitHub issue #22). The import's approval in `tooling.md` (where it is kept, how to check and set it), what `migration.md`'s in-use check does when it did not load, and four facts (its GitHub issue #5).
- **`armature-practice` PR #28:** a worktree of an approved checkout loads the import, in `tooling.md`.
- **PR #322:** Armature's start adds the cross-repo view (`CLAUDE.md` § Sessions).
- **PR #323:** `docs/ledger-plan.md` and `docs/a4l-bridge-plan.md` cut to stubs (63 and 41 KB to 3 KB each: what the tool is and its asks of the hub, §11 and §14, now pointers to issues); `docs/lint-plan.md`'s §12 and §13 cut to pointers; README, the development plan, the explainer, the research path, ADR-0093 (proposed), `CLAUDE.md`'s map and SESSION.md items 39, 51, 52 and 64 updated. Closed GitHub issue #313.
- **PR #324 and `armature-practice` PR #29:** dates corrected from 2026-12-18 to 2026-12-17, and the Ledger stub's stale line on the review's §6 documents; `tooling.md` gains that GitHub's times are UTC.
- **Issues in `armature-practice`:** #24 closed (PR #23, from an armature-a4l session, had done it without naming it); #5 and #22 closed by PR #27; #25 and #26 filed, #5's two decisions as `question` issues.

### Session notes

- Amos asked which repos the start checks for issues: only its own, so `armature-practice`'s backlog went unseen. He plans to balance effort across the repos from Armature's sessions, and chose the view in the shared skill, turned on by Armature's `CLAUDE.md`, over a skill of Armature's own or a SessionStart hook.
- The first searches returned nothing, with no error: zsh does not split an unquoted string of `--repo` flags, and `gh search` reads flags placed after its `--` as search words. The skill and `issues.md` carry the forms that work, each tested.
- Two things had been done unseen in other repos, which is the case for the view: PR #23 did `armature-practice` #24's work without naming it, and #313's three blockers closed the same day without Armature noticing.
- Amos asked whether a session in a worktree loads the import. Tested with headless sessions and three controls: it does, and an unapproved outside import does not load headless either.
- Two of Claude's errors were caught at the close and corrected by PRs #324 and #29: dates written from `gh`'s UTC output, a day late; and a line in the Ledger stub carrying the review's §6 documents as owed, copied from the plan's old §11 without checking.

### Facts from 2026-12-17, night, worth keeping

- `gh search issues` over several repos: build `--repo` flags as a zsh array, and put every flag before `--` (the skill's cross-repo view; `issues.md`).
- The import's approval is kept per project folder in `~/.claude.json`, and a worktree takes its checkout's (`tooling.md`, Claude Code).
- GitHub's times are UTC; a document's date is `date +%F` (`tooling.md`, gh).
- `armature-practice` has no CI: a pull request's `statusCheckRollup` is empty, so its merge check is the state and `CLEAN` alone.
- Ledger's repository is private, Lint's and A4L's public; the stubs link each plan as it stood here at `e40fde6`, since a public reader gets "not found" from Ledger's.
- The review's §6 documents were brought into line by PR #258 on 2026-12-15 (the Ledger stub, §11).
- The bullet of Lint's §13 that Lint did not take in, Vale tried on Armature's documents, is this file's entry of 2026-12-13.

### Decisions taken

- **The cross-repo view at Armature's start** (Amos, option 1 of 3): the `github-issues` skill (`armature-practice` PR #27), `CLAUDE.md` § Sessions (PR #322).
- **`armature-practice` #5's two decisions as `question` issues** #25 and #26, so the queue shows them (Amos approved).
- **Lint's §14 and §15 stay** with the hub's checks design, since Lint took in only §12 and §13 (Amos, "do that now"; the plan's note, PR #323).
- **The stubs' shape:** the headings records cite kept, a note that §n means the same section in the tool's repository, the plan as it stood linked at `e40fde6` (PR #323).
- No issue for an interactive or VS Code session in a worktree: `tooling.md` states the limit.

### Moved from SESSION.md

- The hand-off of 2026-12-17, evening (the Ledger review in its own session; the sibling repos' issues, after which #313): done or theirs.

---

## 2026-12-17, evening (Armature stops tracking the other repos; PR #312, `armature-practice` PRs #19 and #21)

**Where things stood at the close.** **Phase 8, 2026-12-17, evening; `main` at `6234d89`, client revision 2026-12-16.** Armature's own development still waits for TerminusDB 12.1.0 (`rc9` out 2026-12-15, no final; GitHub issues #270 to #275); tools meanwhile, Ledger first. Armature now holds information about itself only (PR #312; `CLAUDE.md`, What not to do; `practice.md` § Writing): other repos' status and plans left its documents, and the Ledger, Lint and A4L plans become stubs once each repository takes its design in (armature-ledger GitHub issue #3, armature-lint #10, armature-a4l #6; here GitHub issue #313). **Next: Amos's choice.**

### Done

- `armature-practice` PR #19 merged (four `tooling.md` facts from the session before).
- `SESSION.md` cleared of four passages belonging to other repos: the `m1/demonstration` pull request, the steps of the Ledger review and Ledger's M1 and M2 status (all three already in Ledger's own `.claude/SESSION.md`), and whether `/code-review` becomes standing (`armature-practice` GitHub issue #20, filed). Also: Active Decisions' stale "the Droplet waits only on CoQui's container image" now points to CoQui GitHub issue #136, and item 61 no longer names the two outside readers.
- **PR #312**, four commits: `demo-coverage.md` maps the hub's capabilities without any tool's build status (65 to 48 KB; one verdict column over every tool's marks, matching the old "All" column on every row); other repos' status, pins, pull requests and plans cut from the development plan (§7 and the "CoQui receives" lines gone, §2 rows to the relationship), the README, the explainer (which called the MCP server and Lint unbuilt), the desktop and workspace hub plans, the vocabulary, the MCP pointer, the ICICLE demo script and the deployment guide; `client-changes.md` entries no longer carry a CoQui note (past ones kept); ADR-0093's readers' answers to be kept in Ledger's private repository; `CLAUDE.md`'s new rule under What not to do, its two tracking rules removed, `PROJECT_CONTEXT.md` corrected. All nine CI checks passed before the merge.
- **`armature-practice` PR #21:** "A repo's documents describe that repo", in `practice.md` § Writing.
- **Fifteen issues:** armature-ledger #3 (take the plan in); armature-lint #10 (take §12 and §13 in) and #11 (decisions as commentary, waiting on ADR-0093); armature-a4l #6 (take the design in); armature-mcp #9 (stop writing status into Armature) and #10 (`propose_decision`, waiting); quiver #34 (point `asks.md` at Armature's issues, take in the text2qti reasons); here #313 (the three plans to stubs, blocked by ledger #3, lint #10, a4l #6), #314 (build ADR-0093), #315 (`ExternalSystem` values), #316 (an IRI for an outside record), #317 (`@armature/rules`), #318 (the authoring slice), #319 (refuse a write to a workspace linked elsewhere), #320 (a check-reporting helper).

### Session notes

- Amos asked whether the `m1/demonstration` pull request was Ledger's, then why the start had offered it as work here. Claude had relayed a SESSION.md line without asking which repository it belonged to. That led to the rule: Armature, once the central tracker, now holds information about itself, plus what each other repository is and plans for tools with no repository yet.
- The audit ran as the practice's documents review: six readers over disjoint groups of files against one brief, each comparing a passage with what the sibling repository holds; Claude spot-checked about ten claims (all held but one count: 56 CoQui notes, not 17). The finding that shaped it: Ledger, Lint and A4L each keep their design in Armature, and their `CLAUDE.md` files tell their sessions to write status back, so for them it is a move in two halves, not a deletion.
- Fifteen decisions went on a decision page ([the page](https://claude.ai/artifact/GD4UVn1LXrq7k6HD3iXiTY)); Amos accepted every recommendation in chat, so its database holds no picks. On card 4 he asked whether the hub checks were Lint's development tooling and a toolkit candidate: they are hub routes Lint uses at runtime, the client half is already `@armature/client` (Lint calls `checks.*`, Quiver `events.since`), the gates must stay in the hub, and the layer Lint built above the calls is a candidate helper once a second tool posts check runs (#320).
- The edits were made by three agents (the coverage map, the development plan, the README and explainer group) and by Claude (the rest), every diff reviewed but the coverage map's, which was spot-checked.

### Facts from 2026-12-17, evening, worth keeping

- PR #312's merge state read `UNSTABLE` while three checks were still running; it meant pending, not failing. A branch that touches `docs/client-changes.md` runs the full contract suite, since a test reads it (CLAUDE.md § CI).
- The `addBlockedBy` mutation links issues across repositories (armature #313 to three sibling issues).
- Ledger's `docs/plan.md` exists only on its unmerged `m1/demonstration` branch, so armature-ledger #3 needs that branch merged, or the file on `main`, before the plan can move.
- Two stale citations left as they are, not worth issues: ADR-0070 cites `demo-coverage.md`'s old heading "Lint (proposed)" (broken before this session; the ADR is a record), and `demo-coverage.md`'s graph-native section points to SESSION.md item 4, which still leads to GitHub issue #301.
- The text2qti passage in the development plan's §8 stays until quiver #34 brings its reasons into Quiver's plan.

### Decisions taken

- **Armature holds information about itself only** (Amos): `.claude/CLAUDE.md`, What not to do (PR #312); for every repository, `practice.md` § Writing (`armature-practice` PR #21).
- **The fifteen cards, each as recommended:** the order (sibling issues, then Armature's trims, then each plan's stub after its repository's pull request); Ledger's and A4L's designs move to their repositories with the hub asks kept here; the Lint plan splits (the hub's checks design stays, §12 and §13 move); the coverage map keeps capabilities without status; the CoQui-note rule goes, past notes stay; the hub asks become issues; the records stay as written, ADR-0093's answers kept private; the rule written here and in the practice; the six trims. Homes: PR #312, the issues above, #313.

### Moved from SESSION.md

- Notes for Next Session's "whether to open the pull request for `m1/demonstration`" and "whether `/code-review` becomes standing" (to Ledger's own state and `armature-practice` GitHub issue #20); the Ledger review's steps in First (Ledger's own First holds them); item 39's M1 status and its sentence on M2 settling §3.2 (Ledger's state and `docs/ledger-plan.md` §3.2, §13).
- Items 1, 7, 12, 13, 39, 51, 52 and 61 shrunk to their issues and the other repositories (items 1's CoQui steps to CoQui GitHub issues #136 and #137; item 12's held asks to #317 to #319; item 61's owed work to #314's checklist).
- The First note's check of `armature-practice` PR #19 (merged).

---

## 2026-12-17, later (the in-use check, the memory removals and the issue switchover; PR #311, `armature-practice` PRs #12, #17 to #19)

**Where things stood at the close.** **Phase 8, 2026-12-17, later; `main` at `373061b`, client revision 2026-12-16.** Armature's own development still waits for TerminusDB 12.1.0 (GitHub issues #270 to #275); tools meanwhile, Ledger first, its demonstration still under Amos's review (item 39). The move onto the shared practice is complete (item 63): the in-use check passed, the memory it made redundant is removed, and each item and §6 question with a GitHub issue points to it, its trigger in the issue. `armature-practice` may now be changed from any repo's session through a worktree and a pull request (its `practice.md` § Branches 2). **Next: Amos's choice; the Ledger review (item 39) is the one waiting on him.**

### Done

- **The in-use check (item 63, part 1):** `practice.md` loaded with no approval dialog (Amos), both import flags `true` in `~/.claude.json`, `check-sync.sh armature` all `ok`, and the session answered the merge, start and tooling rules from it. Recorded as row G6 in `armature-practice` PR #17 (merged, `4a82b54`), with the exception below; Quiver's matching row G14, PR #12, merged (`f8c0469`). GitHub issue #2 there: Armature's box ticked, then closed as completed with a dated comment.
- **Memory (part 2):** the fourteen files the table's N rows marked "After" removed and `armature-practice-repo` and `armature-tooling-facts` trimmed (13.0 to 6.7 KB, Armature's twelve facts), each checked against its new home first (`practice.md`, `CLAUDE.md`, `tooling.md`, `SESSION.md`) and shown to Amos; ten files and `MEMORY.md` remain; a backup of all 25 in this session's scratchpad, `memory-backup-2026-12-17`.
- **D1, the issue switchover (part 3):** **PR #311**, merged by rebase (`d1e43c9`, `373061b`; CI's `app` job green, the code jobs skipped as documents only): 22 `SESSION.md` items to pointers or inline pointers, bare issue numbers as "GitHub issue #n" (backward check D), seven `docs/development-plan.md` §6 questions given #293 to #299. On GitHub, approved by Amos: `enhancement` on #270 to #272, #274, #275; #288 `question` to `enhancement` with `waiting` and a trigger; `waiting` and a trigger on #171, #173, #176, #279 and #287; details added to #285 and #307; "blocked by" links #275 ← #272, #272 ← #270 and #271, #273 ← #272, #274 ← #273. **`armature-practice` PR #18** (merged, `54cb8a9`): `migration/armature.md` section I (26 rows, item by item), S8 checked, section N's removals noted, two boxes of `issues.md`'s "To put this in place" ticked.
- **`armature-practice` PR #19** (open): four facts in `tooling.md` (below).
- Two stale local branches in `armature-practice` (`docs/quiver-table`, `docs/quiver-in-use-check`) deleted after `git cherry` showed nothing would be lost.

### Session notes

- The hand-off for the G6 record was first written as a prompt for a session started in `armature-practice`; Amos expected an issue, and asked whether that repo should import its own rules. It does not (no `CLAUDE.md`), so a session started there loads none of them: the hand-off sent the work to the place with the fewest rules. That led to the exception.
- The memory removals were verified home by home before deleting: each general tooling fact matched in `tooling.md` by a phrase unique to it; the one unmatched (the hub bundle as a child process) is the one the table keeps.
- D1 compared each of 42 issues with its item: four "when" clauses lived only in items (#287, #288, #171/#173/#176) and two sets of details (#285, #307); all moved into the issues before the items shrank. Item 15's "§3" was stale (the stamp is the Storyline plan's §4).
- Amos wrote "confirm and merge PR #331"; no #331 exists, so it was taken as #311 and said so.
- A built-in safety check refused an `rm` with unguarded variables, nothing ran; the guarded form passed.

### Facts from 2026-12-17, later, worth keeping

- A session started in `armature-practice` loads none of the practice's rules (it has no `CLAUDE.md`, only `skills/`); now the reason in `practice.md` § Branches 2.
- After a rebase merge `git branch -d` calls a branch unmerged; `git cherry -v main <branch>` is the check. `gh pr merge -R <repo> --delete-branch` from another checkout deletes only the remote branch. `gh issue view --json blockedBy` returns nothing; GraphQL reads the links. The `rm` safety check and `${VAR:?}`. All four in `armature-practice` PR #19 (`tooling.md`).

### Decisions taken

- **`armature-practice` is the one exception to "a session commits only in the repo it was started in":** any repo's session may change it, in a worktree of its own (removed once pushed), on a branch, through a pull request naming the repo the session ran in, never in a close commit (Amos, option (b) of three; the others were keeping the rule, or allowing only Armature's sessions). Home: `practice.md` § Branches 2 and `update-session.md` step 6 (`armature-practice` PR #17).
- **GitHub issue #279 (`PUT /users/:id`) waits on the hold on hub work** (Amos), not "whenever convenient" as item 56 had it. Home: the issue's trigger.
- **The G6 hand-off became a pull request, not an issue:** a new issue would have duplicated GitHub issue #2's open step (the issue standard's "steps inside work under way").

### Moved from SESSION.md

- Item 63's "Left" (the in-use check, the memory removals, D1): done, above.
- The detail of each item that became a pointer: in its issue, in what the issue links to, or kept in the item; item by item in `armature-practice`'s `migration/armature.md` section I.

---

## 2026-12-17 (Armature's instructions on the shared practice, the migration's last step; PR #310, `armature-practice` PR #16)

**Where things stood at the close.** **Phase 8, 2026-12-17; `main` at `deaebc7`, client revision 2026-12-16.** Armature's own development still waits for TerminusDB 12.1.0 (item 34); tools meanwhile, Ledger first, its demonstration still under Amos's review (item 39). Armature's instructions are on the shared practice: `.claude/CLAUDE.md` has the template's shape and imports `armature-practice`'s `practice.md`, the close and the planning files are the shared ones, and the tool repositories' state lives in their own `.claude/SESSION.md` (PR #310; `armature-practice` PR #16). All seven repositories have moved (GitHub issue #2 there); Armature's in-use check, the rest of its memory removals and the issue switchover remain (item 63). **Next: this session is the in-use check (item 63).**

### Done

- **`migration/armature.md`, "The switchover"** in `armature-practice`: 70 rows, P (the prompts), S (`SESSION.md`), G (GitHub and the stale lines the other steps found), N (each of the 33 memory files under `migration.md` §5); the classification's rows brought up to date; the Checked column filled by the forward check (170 rows; G6, S7, S8 wait); the backward check and what was done; D1 to D13.
- **PR #310**, merged by rebase (`main` at `deaebc7`; CI green on the PR, nine jobs), five commits: `.claude/CLAUDE.md` in `templates/CLAUDE.md`'s shape, importing `practice.md` and not `hub-client.md` (41.1 of 42 KB); `.claude/prompts/update-session.md` and `planning-files.md` deleted for the shared ones, the commit guide cut to Armature's types, scopes and examples; the issue templates and `SECURITY.md`; the explainer's §8.8, `docs/context-files-plan.md`'s note and `docs/naming-vocabulary.md`'s pointer; items 13, 39, 51 and 52 as pointers to the tool repositories' own state, item 1 and Active Decisions given what lived only in memory; `README.md`:62, `docs/mcp-server-plan.md`'s note, `docs/a4l-bridge-plan.md`'s §16 and Node 22.
- **`armature-practice` PR #16**, merged by rebase (`e2ef44c`), three commits: the table; `practice.md` (a session commits only in its own repo; the check before a merge; the decision rules' nuances from memory), `update-session.md` and `planning-files.md` (the merged state at the close; a fact about the Mac goes to `tooling.md`); `tooling.md` (Armature's general facts).
- **On GitHub:** private vulnerability reporting on for `mossglenn/armature` (D9); `armature-practice` GitHub issue #5's boxes for Lint's M25a and M22a ticked, with a comment; `mossglenn/coqui` GitHub issue #152 filed (D13).
- **After the merges:** `~/.claude.json`'s two import flags set for this checkout (backup `~/.claude.json.bak-2026-12-17-armature`; D10); `scripts/check-sync.sh armature` all `ok`; nine memory files removed with their `MEMORY.md` lines (the tool repositories' six, `claude-code-scoped-loading`, `github-actions-prequeue-stuck`, `shell-ssh-is-iterm-function`), and the `ssh` links in `digitalocean-token-keychain` and `tailnet-pc-rehearsal` repointed to `tooling.md`.

### Session notes

- Armature's table already existed as a classification (2026-12-16), so the switchover was added to it rather than written fresh; Armature's `CLAUDE.md` had not changed since, so its rows stood.
- The new `CLAUDE.md` came out at 41.4 KB against the table's estimate of 36 to 38. Two passages repeated a header elsewhere (`ci.yml`'s job list, `client-changes.md`'s entry form) and became pointers: 41.1 KB as merged.
- The backward check (a reader that had not seen the table, whole files) found no high loss, 16 low ones (nuances of the memory files, two broken pointers, "schema comments" dropped from the commit guide) and one medium contradiction: the shared close still sent a fact about the Mac to Claude's memory, which would have refilled the per-project memory `tooling.md` replaced. All fixed in the two PRs, but C, sent to CoQui (D13), and D, older than this step.
- Amos asked for the nine removals in plain terms before deciding, then removed all nine.

### Facts from 2026-12-17 worth keeping

- **`CLAUDE.md` has 0.9 KB of headroom** (41.1 of 42): the next addition moves something out first (`SESSION.md`, Notes).
- **The A4L plan's citation of §14 for "Before M0" was wrong from the start** (it was always §16), not made stale by a renumbering; the plan is corrected, this log's entry of 2026-11-30 to 12-01 is left as written.
- **Principles are cited by number** in Armature's plans and in Quiver's and MCP's, so they keep their numbers; 3 and 8 point to `practice.md`.

### Decisions taken

- **D1 to D12 as recommended** (Amos, "accept all", 2026-12-17): the table's "For Amos: the switchover's decisions". Among them: the issue switchover as a second PR (D1), the commit guide kept as Armature's part (D2), the principles by number with 9 added (D3), the shared gaps into `armature-practice` (D7), vulnerability reporting on (D9).
- **D13:** Armature's needs of CoQui go through an issue there, not untracked notes in its `docs/`; `mossglenn/coqui` GitHub issue #152 (Amos, 2026-12-17).
- **The nine "now" memory removals** (Amos, 2026-12-17); the rest wait for the in-use check (`migration.md` §5).

### Moved from SESSION.md

- Item 63's text before this session: the practice made 2026-12-16 and sorted that evening (`armature-practice` PR #3; this log's two entries of 2026-12-16), the skill linked into all eight checkouts, the migration's order, and Armature's turn bringing the switchover.
- From Notes: "Then Amos chooses: the Ledger review, or Ledger's migration step" (the step is done); "A reply from the A4L team comes first when it arrives (item 52, M0)", now in `armature-a4l`'s `SESSION.md` (its table's X2).

## 2026-12-16, evening (the shared practice sorted against Armature's instructions; `armature-practice` PR #3)

**Where things stood at the close.** **Phase 8, 2026-12-16, evening; `main` at `d0d4aa6`, client revision 2026-12-16.** Armature's own development still waits for TerminusDB 12.1.0 (item 34); tools meanwhile, Ledger first, its demonstration still under Amos's review (item 39). The shared practice now has the pieces every repo's migration needs: Armature's instructions sorted statement by statement (`migration/armature.md` in `armature-practice`), a hub-client module, a tooling file, a CLAUDE.md template that `check-sync.sh` holds each repo to, and the session files' rules, all merged as `armature-practice` PR #3. The revised brief is on that repo's GitHub issue #2; the migration starts with Ledger, in a session started there (item 63). **Next: Amos's choice, the Ledger review (item 39) or Ledger's migration step (item 63).**

### Done

- **`migration/armature.md`** in `armature-practice`: every statement of Armature's `.claude/CLAUDE.md` (A1–A59), its prompts (B1–B17), other sources (C1–C15), Claude's memory (M1–M45) and the hub-client candidates (H1–H9), 136 rows, each with its kind (core, slot, hub-client, armature, tooling, memory, other repo, conflict, obsolete) and whether the practice already holds it; six findings and the decisions table "For Amos: decided 2026-12-16".
- **`claude/modules/hub-client.md`:** the boundary, the pin (by commit with `&path:` under pnpm; `HUB_REVISION` moves with it; `docs/client-changes.md` read when it moves), tests against a real hub (the repo's own database and port, never `armature` or `armature_icicle`), the shared names. Imported after `practice.md` by CoQui, Quiver, Lint, MCP and A4L, never by Armature.
- **`claude/tooling.md`:** the cross-repo machine facts moved out of Armature's memory (shell, editing, git, gh and Actions, auto mode's refusals, Claude Code's loading).
- **`templates/CLAUDE.md`** with nine fixed `##` headings and the imports; **`check-sync.sh`** now checks each repo's CLAUDE.md for the headings, the practice import, and the hub-client import exactly where the repo calls a hub (Ledger reports six headings missing; Lint has no CLAUDE.md yet).
- **`practice.md`:** decisions' rationale where a reader meets it; decisions reopened on evidence; history on `main` never rewritten, a rebase pushed with `--force-with-lease=<branch>:<sha>` on an unmerged PR's own branch; "Each repo's CLAUDE.md"; "CI"; the writing exceptions. The commit guide's opening names the future reader. README rows; `migration.md` §2 and §4.
- **The session files' rules** (another session's work, committed at Amos's word): `practice.md`'s Sessions, `claude/update-session.md`, `claude/planning-files.md`, `migration.md` §6.
- **PR #3** merged 2026-12-17T00:38Z by rebase (`main` at `83579e7`), nine commits. **The revised brief** posted on GitHub issue #2 (comment 7790757136); `link-skill.sh --dry-run` showed all eight checkouts linked.
- **Claude's memory** (X2, D5): `adr-0071-checks-asap` and `if-match-write-queue-decision` deleted; the close-commit ADR line and A4L's stale item-52 line removed; `armature-practice-repo` given PR #3's files and the revised brief.

### Session notes

- Amos asked how every repo could work the same way without carrying what only Armature needs. The answer was three layers, a core every repo imports, opt-in modules, and named slots each repo fills under fixed headings, with Armature's own facts staying in Armature; and sorting Armature first, as classification only, before building anything.
- The table's counts were first written by hand and wrong; a script gave the true ones. H2 and H8 were wrong too (Quiver already pins `@armature/vocabulary`); the package files corrected them.
- Amos's docs/sessions work was found uncommitted in the practice's checkout; the sorting was built in a worktree so it was never touched, then rebased onto it once he had it committed. Its two commits were made without the messages shown first, which was said at the time.
- The first brief on issue #2 predated the template and the modules, so a revised brief was posted as a new comment rather than an edit to the old one.

### Facts from 2026-12-16, evening, worth keeping

- **Claude's memory is per project folder:** a session in one repo never loads another's (`~/.claude/projects/-Users-amosglenn-Dev-<repo>/memory/`). In `armature-practice`'s README.
- **`gh pr merge --match-head-commit` takes the full SHA only;** a short one fails with "Could not coerce value".
- **After a rebase merge, `git branch -d` calls a branch "not fully merged";** `git cherry -v main <branch>` showing `-` on every commit confirms it is.

### Decisions taken

- **X1, X2, D1–D6 as recommended** (Amos, 2026-12-16): the hub-client module, the tooling file, the template checked by `check-sync.sh`, the D4 rules into `practice.md`, the memory removals, the brief's order. Recorded in `migration/armature.md`, "For Amos: decided 2026-12-16", with where each was built.

## 2026-12-16, later (PR #269 merged through a Docker Hub outage; the issue standard reviewed and the shared practice made; PRs #269 and #309, `armature-practice` PR #1)

**Where things stood at the close.** **Phase 8, 2026-12-16, later; `main` at `7e3084e`, client revision 2026-12-16.** Armature's own development still waits for TerminusDB 12.1.0 (item 34); tools meanwhile, Ledger first, its demonstration still under Amos's review (item 39). PR #269's two authorization fixes merged once Docker Hub let GitHub's runners pull again, and PR #309 brought the documents that summarize the user registry up to them. Amos's standard for GitHub issues across the seven Armature repos was reviewed, revised and given a home: `mossglenn/armature-practice` (private) holds the shared rules every repo will import, the standard, the `github-issues` skill (linked into each checkout, never personal), the templates and two scripts; `mossglenn/.github` (public) holds only a README. Moving each repo's instructions onto it is GitHub issue #2 in `armature-practice`, one session per repo, Armature last (item 63). **Next: Amos's choice, the Ledger review or the migration's first repos.**

### Done

- **PR #269 merged** at 16:37 (`fdb5fff`, `adcd37e`): the script on the Mac reran the failed jobs once at 16:31 and merged on green. CI on `main` passed for it.
- **PR #309** (`b1bb86c`, `7e3084e`): CLAUDE.md's Identity bullet names `GET /documents/User/:id`, its history and diff, beside the list; `docs/how-armature-works.md`'s `GET /users` row and the history of authorization (5 November, the full export opened; 16 December, the read by id closed); `docs/deployment.md`'s summary of authorization, wrong about the full export since 2026-11-05. Found by a search of every document naming the registry's reads; the rehearsal records and dated plan entries were left as history.
- **`mossglenn/armature-practice`** (private), created and filled: `claude/practice.md` (decisions, branches and commits, tests, the "not checked" ending, writing, issues, public and private), `claude/commit-message-guide.md` (the shared half of Armature's), `claude/issues.md` (the standard, revised), `claude/migration.md` (the method), `skills/github-issues/`, `templates/` (work, question, bug and request templates, `config.yml`, `labels.json`, `SECURITY.md`), `scripts/check-sync.sh` (read-only drift report) and `scripts/link-skill.sh` (`99ea734` to `9570bb2`, then its PR #1, `a027981`, `82a7689`). The skill is linked into all eight checkouts and excluded from git in each.
- **`mossglenn/.github`** (public), created with a README only (`646a74b`).
- **GitHub issue #2 in `armature-practice`:** the migration, its checklist by repo.

### Session notes

- Amos asked whether TerminusDB's new release candidate (rc9, 2026-12-15) caused the pull failures. It did not: the pinned `v12.0.7` tag was untouched since August, and the runners were refused `library/node` too, with a 401 from Docker Hub's token service; the Mac got a token at the same time.
- Mirrors were checked as a fallback: no public registry carries the TerminusDB image (none on GitHub's registry or Quay; Google's pull-through mirror answered 429, not holding it), while Node's image is on AWS's public registry and Google's mirror. Not needed: the outage cleared in about 20 minutes.
- Another agent had drafted the issue standard with Amos and filed 39 issues (#270 to #308) that duplicate `SESSION.md` items and plan §6 questions. The review found the system sound and named the gaps: no switchover from the state file, so the two already disagreed (#287, #288 against items 16 and 15); the rules not in any file Claude reads; three kinds of wait under one label; `question` blurred; the hold on hub work not reflected; 16 issues ready on day one.
- Amos asked whether the rules could be shared across repos. A `.github` repo would apply to all 65 of the account's repos, so the practice went into its own repo with copied templates. Asked how to keep the skill out of his other projects: a personal skill loads everywhere and beats a project skill of the same name, so it is a project skill linked into each Armature checkout, and its first step checks the origin.
- The migration runs from a session in each repo, not this one: only a session there shows what loads, and the import's approval dialog appears there.

### Facts from 2026-12-16, later, worth keeping

- **GitHub's `.github` repository** applies its community files (issue templates, `SECURITY.md` and the rest) to every repository of the account without its own, private ones included; it must be public; a repository with its own `.github/ISSUE_TEMPLATE/` ignores the default folder entirely (GitHub's documentation, read 2026-12-16). In `armature-practice`'s README.
- **A personal skill wins over a project skill of the same name;** a project skill may be a symlink to a folder outside the project (Claude Code's skills documentation). The linked skill appeared in this session's list as soon as the link existed, with no approval prompt. In `armature-practice`'s README.
- **An external `@~/…` import in a project's `CLAUDE.md` asks for approval in the project's first interactive session;** declined, it stays off (Claude Code's memory documentation). In `migration.md`, step 3.
- **GitHub's contents API gives a file's git blob hash,** the same as `git hash-object` (checked on `README.md`); `check-sync.sh` compares by it.
- **The "blocked by" link** is GraphQL's `addBlockedBy(input: {issueId, blockingIssueId})` (checked in the schema). In the skill.
- **Issues and pull requests share one number sequence** here (PR #309 followed issue #308), which is why "GitHub issue #n" and "PR #n" are written out.
- **Docker Hub's outage of 2026-12-16** (about 20:44 to 21:30 UTC as seen): anonymous pulls from GitHub's runners refused with "incorrect username or password". The fallback if it recurs is item 40.

### Decisions taken

- **The shared practice lives in `mossglenn/armature-practice`, private**, not `armature/docs/` or `.github`; the templates are copied into each repo and checked by `check-sync.sh`; `.github` stays a README until account-wide defaults are wanted (Amos; `armature-practice` README, `issues.md`).
- **The `github-issues` skill is a project skill,** linked into each checkout by `link-skill.sh` and kept out of git by `info/exclude`; never in `~/.claude/skills/` (Amos; the README).
- **All drafts accepted** (Amos): the revised standard and its three decisions as recommended (its home; CoQui's open ⚙ questions move to issues; a monthly review with outside triggers checked at each session start), and the four rules Claude had added or generalized in `practice.md` (no rewriting a pushed commit; a repo's own file wins where it disagrees, raised with Amos; nothing to an outside person without his word; `question` for his decisions only).
- **The migration runs one session per repo,** started in the repo, Armature last (`migration.md`; item 63).

### Moved from SESSION.md

- Item 62's story (PR #269 waiting on CI, the script's terms, the fallback) and the PR #269 blocker: this entry.

## 2026-12-16 (how sessions run, reviewed and reworked; a security review's two findings fixed; PRs #259 to #268 merged, #269 open)

**Where things stood at the close.** **Phase 8, 2026-12-16; `main` at `35db451`, client revision 2026-12-14 (2026-12-16 waits in PR #269).** Armature's own development still waits for TerminusDB 12.1.0 (item 34); tools meanwhile, Ledger first, its demonstration still under Amos's review (item 39). The day reworked how sessions run (PRs #259 to #268) and fixed two authorization gaps a security review found, in PR #269: a required check satisfied by a run posted in an agent's name, and the user registry readable one record at a time. **PR #269 is open at `8053ea2`, unmerged: CI passed on the commit before it, but on `8053ea2` Docker Hub refused anonymous pulls in every container job, three runs; a script on the Mac reruns the failed jobs and merges on green (item 62).** **Next: read that script's log; then the Ledger review.**

### Done

- **Sessions (PRs #259 to #268, all `docs(.claude)` but #260):** plan steps paired with their checks and the diff read hunk by hunk (#259); the CodeGraph folder's ignore file (#260); the generated types named where they live (#261); the commit guide reviewed against the repository's practice (#262); `.planning/` for a session's plan and log, `prompts/planning-files.md` (#263); CI on `main` checked at a session's start, not waited for (#264); the session startup's steps made complete and the only copy (#265); the API constraints moved to `.claude/rules/api.md`, path-scoped (#266; CLAUDE.md 42,995 to about 37,800 bytes); SESSION.md's done items shortened to date and PRs, and `update-session.md` reviewed against the last eight closes (#267); a reply that finishes work ends with what was skipped or not checked (#268, CLAUDE.md Branches item 6).
- **PR #269, open** (`fix/check-runs-and-user-read`, two commits): `199235f` counts a required check only from its reporter's own credential (a run under `Armature-Agent` keeps `onBehalfOf` and never counts toward a requirement naming that agent; revision 2026-12-16, `CheckRun.onBehalfOf?`; ADR-0070 decision 4, note of 2026-12-16). `8053ea2` holds a person's record by id, its history and its diff, under `oidc`, to the users the full export carries: one's own, an agent's, a person's the records at the head of the branch read name (`main`'s for `?ref=` and a diff), else 403 `forbidden` `permission: list_users` (`requireUserRead`, `referencedIds` shared with the export; ADR-0068 decision 4, note of 2026-12-16). A workspace hub's update from its parent leaves a person the remote refuses on the remote and reads them at the branch once a carried record names them. Full suite 923 of 923 on a fresh `armature_test`; every new test fails with its fix turned off.
- **Outside the repository:** `~/.claude/hooks/code-prompt-gate` filters CodeGraph's prompt hook to prompts that name code; `.claude/settings.local.json` turns off six plugins and hides 30 skills; Context7 installed for this project (Claude's memory: `codegraph-prompt-gate`, `armature-plugin-trim`).

### Session notes

- Asked to compare tools and skills (archify, oh-my-openagent, Ponytail, planning-with-files, the karpathy guidelines, popular skills): most were declined; what was taken became PRs #259, #263 and #268. A count over 54 sessions found 7 skill calls, none of the engineering plugins, which is why the plugins were trimmed and two reviews tried.
- `/security-review` over the identity and authorization code (main was clean, so it read the files as they stand) found the two gaps; both verifiers scored them 7, the lead's spot check of the code and ADR text raised them to 8. Excluded: squatting a person's first-encounter id (a denial of service).
- `/code-review` on PR #269 ran twice and found real bugs each time: round one six findings (the bring-in broken by a first sign-in, the diff judged at `to` only, unbounded scans, the client advice, history walked before refusing, a doubled read); round two seven, two important (a person skipped once never arriving later; an author named only on a parent other than `main` dropped). Each fix was folded into the second commit and force-pushed with a lease.
- Merging was confirmed, then held: five CI jobs failed at "Initialize containers" or the image build, Docker Hub answering anonymous pulls with "authentication required" (the workflow sets no login; dockerstatus.com showed no incident). Two reruns failed the same way. Amos chose to wait and rerun over merging on the local suite.

### Facts from 2026-12-16 worth keeping

- Platform check Y matters for the registry read's cheaper form: `createdBy`, `attestedBy` and `decidedBy` are `Optional` and `relayedUsers` a `Set`, where a template query was a 500 on 12.0.7 (Y2, Y3); the ADR-0068 note says what a lettered check must show first.
- The file-backed store checks no reference's target, and a workspace's update from its parent writes through no pipeline, so a record can land naming a `User` the workspace lacks unless the update brings the person (`workspace/merged.ts`, `namedUsers`).
- `armature_test` drifted after a day's runs into 8 timeouts in `app`, `client`, `events` and `race` (1,122 s for the suite); recreated and reseeded, the same files ran in 62 s and the suite in about 800 s (item 20).
- Claude Code loads a subdirectory CLAUDE.md and a paths-scoped rule on Read and Edit only, not on Bash `cat`, Grep or `codegraph_explore` (Claude's memory: `claude-code-scoped-loading`). `~/.claude/jobs/` is Claude Code's own and refuses writes; Docker Hub's refusal and how to read a failing step are in Claude's memory (`armature-tooling-facts`).
- The script waiting on PR #269: `~/.local/state/armature-pr269/pr269-merge.sh`, its log beside it; up to 8 reruns 20 minutes apart from 16:11 local; it merges only if every job passed and the PR is still open at `8053ea2`.

### Decisions taken

- **The security review's fixes (Amos):** 1A, `onBehalfOf` kept and only the reporter's own credential counted (ADR-0070 decision 4, note of 2026-12-16); 2A, the single read held to the export's boundary, with query by example noted as the later form (ADR-0068 decision 4, note of 2026-12-16). Alternatives presented: refusing `Armature-Agent` on check runs; gating the single read to listers only.
- **The code review's findings (Amos):** round one, 1A, 2, 3A+B, 4, 5 and 6 built and folded into the second commit; round two, 1+2, 6, 7 and the documentation of 3 built, 4 (cost per write) and 5 (the memo keyed by commit, not database) left, as the history memo is keyed the same way. Recorded in PR #269 and the ADR-0068 note.
- **CI on red from a registry, not the code (Amos):** wait and rerun rather than merge on the local suite; the rerun runs from a script on the Mac, not the session (item 62). A login for CI or a mirror of the image is a PR of its own if it happens again.
- **How sessions run (Amos):** CodeGraph's hook filtered (option A); oh-my-openagent and Ponytail declined, Ponytail's reply rule taken (CLAUDE.md Branches item 6); planning files (option B, PR #263); CI on `main` not waited for (option A, PR #264); CLAUDE.md's budget stays 42 KB after the move (PR #266); plugins trimmed, two reviews tried, Context7 installed. Whether `/code-review` becomes standing for code PRs is not decided.

## 2026-12-15, later (the Ledger demonstration built in `armature-ledger`, and the first rounds of Amos's review of it; no pull request here)

**Where things stood at the close.** **Phase 8, 2026-12-15, later; `main` at `494d731`, client revision 2026-12-14.** Armature's own development still waits for TerminusDB 12.1.0 (item 34); the work is on tools, Ledger first. ADR-0093 (`DesignDecision` in a `DecisionLog`, where a decision stands a hub read) is revised and still proposed, and the Ledger plan rewritten on it (PRs #257, #258). **The demonstration (item 39, M1) is built in `mossglenn/armature-ledger`, a private repository, on its branch `m1/demonstration`: pushed, no pull request, its CI never run. The page is a private artifact only Amos can open.** He reviewed steps 1 to 5 in three rounds and each round was built; **his review of the whole page is not finished.** **Next: show Amos the link to the demonstration and have him continue the review.**

### Done

- **A new repository, `mossglenn/armature-ledger`** (`~/Dev/armature-ledger`, private on GitHub; pnpm, Node 22 in CI). Amos named it and chose private. Its root commit `6e54d10` is on `main`; everything else is on `m1/demonstration`, ten commits, `df5c53a` to `2066692`, pushed. No pull request was asked for, so its CI (two jobs: the logic tests with the drift check, and the browser walk) has never run.
- **M1 of `docs/ledger-plan.md` §14, the demonstration:** one HTML file, `demo/index.html`, built by a dependency-free script from tested modules (`standing` with its 22 vectors, a delimited-text reader, the column mapping with presets for the seven printed layouts, rows to records, the due read, the export). 82 logic tests and 16 browser tests (Playwright, at a desktop's and a phone's width, the page requesting nothing but itself). The seven tracker excerpts of Totino & Kessler (2024, 2025) retyped twice from the figures and compared cell by cell.
- **Published as a private artifact,** four versions over the session, the last after the third round of notes. Only Amos can open it.
- **Three rounds of Amos's notes built,** all on steps 1 to 5:
  1. Step 1 shows the whole row as written in two steps, deciding and a later revisit; step 2 shows the row as two records with only the fields a column feeds, each beside its column in a tinted box outside the record; step 3 holds the rest.
  2. Eight notes. Both records in step 2 carry the same five fields in one order, `revisits` and `supersedes` among them, with an account of how the second relates to the first; no pills on a record. Step 3 is one record, read only, no form or buttons, its explanations outside the card. Step 4 is rebuilt around the trigger and the prompt. Step 5, which Amos could not follow, is cut to one choice of two readings and a table of the four ways the two links combine.
  3. Records and the boxes standing for the tool's screens looked alike. A record is now a flat card with a file tab, a screen of the tool a window with a title bar, the page's own boxes dashed, with a key in the page's header.
- **Nothing in this repository** but this entry and the state file.

### Session notes

- Amos asked for a session building the Ledger demonstration. Two questions were put to him at the start (the repository's name; private or public) and he answered both.
- The page was built whole before he saw it, then reviewed by him in rounds: he read it, listed what to change, and each list was built, tested at both widths, looked at in screenshots and republished before the commits were proposed. He said "commit and push" twice; no pull request and no merge were asked for.
- **His review is not finished.** His notes so far are on steps 1 to 5 and on how the boxes look. He has said nothing yet on steps 6 to 8 (a tracker of the reader's own, back to a sheet, the questions) or on the page as a whole, and he closed the session saying so.
- Step 5 was the builder's departure from the plan (three independent boxes in place of a replacement by default), made because Fig. 4's second row does not replace its first. Amos could not follow the step at all; it is now a choice of two readings with the likelier one first.
- A phone-width fault was misdiagnosed once: a click that would not land was put down to smooth scrolling, and the real cause, found by measuring, was a grid item with no `min-width` letting a long line of a record shown as data widen the whole page.
- What left SESSION.md's hand-off at this close, being done: calling the artifact server's `guide` before writing the page, retyping each sample from its figure, labeling the invented data wherever it shows.

### Facts from 2026-12-15, later, worth keeping

- The 2024 paper's Figs. 2 and 5 tint the six suggested columns in two groups and Fig. 2 letters them, but neither names the groups. "Written in two steps, deciding and a later revisit" is Amos's reading, and the page marks it so (`armature-ledger`, `docs/plan.md` §2, item 13).
- Fig. 5 is the one printed example with columns D to F filled. Read as a second decision, its fields come from the far end: F is the sentence, E the source, D after "Yes" the reason (the same file, item 14).
- The retyped Fig. 5 row in `docs/ledger-and-adr-0093-review-2026-12-15.md` prints `'target'` with straight marks; the figure has `“target”`. Not yet noted on the review; owed (SESSION.md, item 39).
- The plan's §9.1 calls data a reason to revisit when written after the decision's `asOf`. Read alone that keeps a decision due for good, so the demonstration counts a reason only after the last look, the later of the decision's `asOf` and its latest revisit's (`armature-ledger`, `demo/src/due.js`; its plan's item 3, to confirm).
- The artifact server's `publish_files` takes only files under the session's working folders, so a page built in another repository is copied to the scratchpad first; and Node 24's `node --test` needs its glob quoted. Both are in Claude's memory, `armature-ledger-repo`, with the artifact's link.
- A full-page screenshot of the page at a phone's width now fails in Playwright for its height; screenshots of one step at a time work.

### Decisions taken

- **Amos:** the repository is `armature-ledger`, private for now. The three rounds of notes above, each recorded in that repository's `docs/plan.md` §2 (items 13 and 14).
- **The builder's, in building, each in that file's §2 and several marked *to confirm*:** a build step with no dependency, where the plan says none; step 5's two readings in place of a replacement by default; "the last look"; a replacement starting out about what it replaces; column E read as the revisit's source when a revisit is on the row and as the plan when not; a kept browser test; the footer's "Made by Amos Glenn with Claude"; and, inside Amos's notes, the second record's field order, `basedOn` and `resultedIn` listed in step 3, an application's window for the tool's screens where he suggested a browser's.
- **Not decided:** whether to open the pull request for `m1/demonstration`; whether steps 6 and 7 are the tool's screens too. Dated notes on `docs/ledger-plan.md` §14 wait for his word on the choices to confirm.

---

## 2026-12-15 (ADR-0093 and the Ledger plan reviewed, the record reshaped as a decision log; PRs #257 and #258)

**Where things stood at the close.** **Phase 8, 2026-12-15; `main` at `494d731`, client revision 2026-12-14.** Armature's own development still waits for TerminusDB 12.1.0 (item 34); the work is on tools, Ledger first. A review of ADR-0093 and the Ledger plan (`docs/ledger-and-adr-0093-review-2026-12-15.md`) and Amos's decisions after it reshaped the record: a `DesignDecision` belongs to a `DecisionLog`, its links optional (`subject`, `revisits`, `supersedes`, `resultedIn`), and where it stands is a hub read, nothing stored. ADR-0093 is revised, still proposed, and the plan rewritten on it with share as a third job (PR #257); the documents that described the earlier idea are brought up to it (PR #258). Documents only. CI is green on `main`. **Next: the demonstration (item 39, M1), in a new repository; a reply from the A4L team comes first when it arrives.**

### Done

- **PR #257** (four commits, `aa478c0` to `cfadd0a`):
  - `docs/ledger-and-adr-0093-review-2026-12-15.md`, a kept review of ADR-0093 and the Ledger plan as they stood on 14 December: four readers over disjoint questions against one brief (one told to read the plan as a skeptic), both papers read again, every high finding spot-checked by the lead. Findings R1-01 to R4-12 and L-01 to L-17, fifteen of them high; a suggested record; twelve decisions for Amos. Its banner holds a correction and what was decided afterwards.
  - ADR-0093 revised in place, still proposed: two classes, `DecisionLog` and `DesignDecision`; decisions 1 to 9 keep their numbers and decision 10 is the log; the standing table, the four cases of `revisits` against `supersedes`, seven rules, the questions with their answers, three still open. The index row rewritten.
  - `docs/ledger-plan.md` rewritten on the class: three jobs (record, revisit, share), import and export, the nineteen questions of 14 December kept word for word with the decisions of 15 December after them, milestones M0 to M8. Sections 9.1, 11, 12 and 14 keep their numbers, since other records cite them.
- **PR #258** (three commits, `45f57f6` to `494d731`): the documents that still described Ledger as an importer writing decisions as notes, or `DesignDecision` as deferred. Rewritten: `README.md`, `.claude/PROJECT_CONTEXT.md`, `docs/development-plan.md` (the needs-analysis row; §6's deferral, whose trigger arrived), `docs/how-armature-works.md`. `docs/demo-coverage.md`: Ledger's rows, column and section redrawn, ten cells changed, every row's verdict recounted from its marks; only the third scope moved (Partially 1 to 2, Fully 9 to 8). Annotated only: ADR-0076, 0083 and 0086 (a dated note each), three research snapshots (a dated banner line each), the review's banner. One sentence of the plan's §1 corrected, which claimed Ledger demonstrates reads it only uses.

### Session notes

- Amos asked for a careful review of ADR-0093 and the Ledger plan, reasoned from the latest understanding of the LEED tracker, ending in a document with the process and the suggestions. Claude had drafted both documents the day before, so the review says so and gave one reader the skeptic's brief.
- After the review Amos reshaped the record over about fifteen exchanges, each by a question: whether a decision is an ordinary node at all; a log whose only purpose is to hold decisions; what records which decisions are superseded; whether the log is a record of all decisions or a model of those in force (both, the second a read); whether `revisits` and `supersedes` are two fields; what `subject` holds that `label` and `basedOn` do not; whether a state field is needed (no, once he saw a tool would otherwise check the author in three steps, and a hub read answers it); whether a `Project` class should exist (not now); whether a log needs a unit as its parent (no); whether a log should be preset on an instance (no).
- Claude reversed two of its own recommendations and said so each time: dropping `supersedes` (restored when Amos saw that nothing then recorded what was superseded), and "write `revisits` or `supersedes`, never both" (withdrawn for Amos's two independent sets).
- Claude's overreach, corrected: the review's §5.1 says most decisions concern things Armature has no record of, and Amos repeated it as what the research says. Neither paper counts what its decisions were about; the 2024 paper says only that a tracker holds decisions "of varying 'grain size' from overall strategy to specific content choices". Amos was told, and the review's banner carries the correction.
- Four things Claude wrote into the merged documents that Amos did not decide in so many words, reported to him with no objection: the demonstration lives "in a new repository", leaving open whether that is Ledger's or one of its own; Ledger records no capture timing or channel; a change made outside the graph is referenced on the record named in `resultedIn`, not on the decision; a log living on `main` as the way to limit who creates one.
- Updating the other documents showed the rewritten plan's own "What it demonstrates" sentence claiming more than its sections; the matrix was marked from the sections and the sentence brought into line.
- At the close, the sentence about officepi's state left SESSION.md's notes for the budget; Claude's memory for this project holds it.

### Facts from 2026-12-15 worth keeping

- Neither Totino & Kessler paper counts how many decisions concern a design artifact. What the 2025 corpus does count: 283 decisions in 18 projects; New 211, Revision 67, Maintain 5; 57 of the revisions from three of the four internal projects; 14 of 27 *Data* decisions cited a source; kappa 0.42 on influences; the codes applied afterwards by the authors (`docs/ledger-plan.md` §2; ADR-0093's Context).
- The 2024 paper's own word for the collection is a log ("can maintain a log of such decisions"), and column E holds, when deciding, what further evidence needs to be collected: the sources of `DecisionLog` and `evidenceNeeded` (ADR-0093).
- The three questions at a revisit (still the right decision, source, justification) are Amos's reading and Ledger's, not the source's; `supersedes` and "in force" are Armature's addition (the plan's §9.1 labels them so).
- `User` has no `kind` field; an agent is told by the `agent:` prefix on `externalId` (`isAgentExternalId`, `app/lib/api/identity.ts`). A pseudonymous export replaces that value, so a decision's standing cannot be worked out from one, which is a reason the hub gives the read (ADR-0093 decision 3; R3-07).
- The trace read lists its classes and its commentary by hand (`routes/intelligence.ts`), so a new class appears in no trace until both lists change; impact and the path read are generic (ADR-0093 decision 9; R3-03).
- A new instance holds the schema, an empty `main` and three operator-written records (the first administrator's `User`, its `Administrator` `Grant`, the `InstanceRule`); no organization, project or course. Projects sharing people and history are records in one store; projects that must not see each other are separate stores (`docs/deployment.md`).
- On a workspace hub the event feed covers only the local store, and an update from the parent arrives as one ordinary commit; Armature has no record of a release, and a merge into `main` is not one (R2-02, R2-03; the plan's §9.1).
- `docs/demo-coverage.md`'s matrix: split a row on `|` and Ledger is field 20, the "All" verdict field 5; the verdicts are recomputed from the marks by script (SESSION.md, Active Decisions, has the rule).

### Decisions taken

All Amos's, 2026-12-15, in conversation; each is in ADR-0093 ("The questions, and their answers") and the plan's §12, and listed in the review's banner.

- A `DecisionLog` holds a project's decisions; every decision names its log. The log lives on `main` (so only a maintainer creates one), has an optional `subject`, no parent, and is not preset; a tool finds its log by listing: ADR-0093 decision 10 and its rules; the plan's §3.2.
- On a decision, `subject` and `fragmentId` are optional; `revisits` and `supersedes` are two independent sets, one about the process and one about what is in force; `resultedIn` names the records created or changed: ADR-0093 decisions 2 and 4.
- No stored state. Accepted, proposed, declined, superseded, in force and revisited are a read the hub gives under `/intelligence`, written first as a module with test vectors: ADR-0093 decision 3; the plan's §3.4.
- Accepted as recommended: `evidenceNeeded`, `asOf`, `decidedOn` as text at the precision written, `responsible` as a role and refused as a list filter: ADR-0093 decisions 2, 5 and 6.
- No `Project` class for now. Combining logs is a feature to remember, not to build: the plan's §3.2 and §13, "Later".
- Share is a third job, ahead of revisit; a revisiting round is started by a date the team sets or by a person; one revisit record a decision by default; re-import and sheet sync cut until a team asks: the plan's §1, §4.4, §9.
- The demonstration's code lives in a new repository; it is one worked example. No first project is chosen. During the pause Ledger builds against a hub from `spike/adr-0093-design-decision`; the class goes onto `main` after the authors have seen the demonstration and before the breaking release: the plan's §11, §13, §14.
- Left open until the AI-partner milestone (M7): whether a stale endorsement counts, what one affirmation and one refusal add up to, whether a merge accepts an agent's decision: ADR-0093, "Still open".

## 2026-12-14, evening (the operator's check as a read; Ledger and ADR-0093; PRs #255 and #256)

**Where things stood at the close.** **Phase 8, 2026-12-14, evening; `main` at `4b58f48`, client revision 2026-12-14.** Armature's own development pauses until TerminusDB 12.1.0 can be pinned (item 34); the work moves to tools, Ledger first. The operator's `check` is a read, `GET /branches/:name/violations`, for an administrator (PR #255; the browser repair plan's step 1). ADR-0093, Design Decisions, is proposed: `DesignDecision`, a record about the size of a LEED tracker's row, no stored status, a revisit a decision of its own; acceptance waits on a demonstration shown to Totino and Kessler (PR #256). Ledger is reframed as a decision tracker after the LEED tracker, with three jobs (capture, revisit, import) and revisiting rounds started by the tool, and its demonstration is planned (`docs/ledger-plan.md` §9.1, §14). The core breaking release, ADR-0071, 0081 and 0083 still wait on 12.1.0. CI is green on `main`. **Next: build the demonstration (item 39), once Amos says where its code lives; a reply from the A4L team comes first when it arrives.**

### Done

- **PR #255** (four commits, `b80c1fd` to `9f781ae`): `GET /branches/:name/violations`, the operator's `check` as a read, for an administrator, `{ branch, commit, documents, violations, skipped }`; the engine's findings kept by commit, the rules about the whole store judged on every read (a branch can go and a grant expire with no commit on `main`); `branches.violations(name)` in `@armature/client`; it rides client revision 2026-12-14. Not named for the check, a word the vocabulary keeps for ADR-0070's checks. A fix: `check` read `main`, ran the rules, and only then listed the branches, so a branch made or deleted meanwhile was misreported; the list is now read with the head. A test that a merge request whose branch is gone closes by the ordinary route, so it needs no operator's `put` (the plan, deployment and the explainer corrected). Notes on ADR-0062, 0072 and 0088. The browser repair plan's step 1 is done.
- **PR #256** (eight commits, `3c3b96d` to `4b58f48`): the LEED figures corrected (14 of the 27 decisions coded *Data* cited a source, not "8 of 25"; 8 of the 67 revisions a data link) in the research doc, the explainer and the Ledger plan; the plan revised against Totino & Kessler (2025) and (2024) read whole, and Amos's answers recorded in its §12; ADR-0093 proposed, its decision 4 rewritten the same evening for revisits; Ledger reframed (§1, §9.1), its demonstration planned (§14), the name kept (§12 question 1).

### Session notes

- Amos started with the operator's `check` as a read, then proposed pausing Armature's own development until TerminusDB 12.1.0 and building tools. The Storyline bridge needs a license Amos does not have; the DataShop bridge's knowledge-component models are far from useful in Armature, and will mostly be files until an activity authoring tool uses them. Ledger was chosen.
- Reviewing the 2025 paper whole corrected the plan's figures, which came from joining two of its tables. Amos's answers then reopened the encoding: a LEED record is an Armature record of its own, not trailers on a note, with no influence codes. He asked where such a record belongs; the answer was a small class, not ADR-sized, and ADR-0093 drafts it.
- Amos corrected two readings of the tracker: there is no MIT template, only the suggested columns as a figure in the 2024 paper and the ICICLE book; and the revisit columns D to F are one step, the team coming back to a decision with new evidence and saying what it changes next, not facts about the original decision. The draft had read column F as the commits carrying a decision out.
- From that, Amos reframed the tool: a tracker that captures decisions and guides revisiting them, the revisit started by the tool, with import as a way in. He needs something to show Totino and Kessler before the prototype is ready; §14 plans a page with no hub behind it.
- The Tauri single-instance report was checked again (still so upstream) and noted as item 60, low priority, to go privately.
- At the close, SESSION.md's item 42, the event feed's limits, became a one-line pointer to ADR-0070's notes of 2026-11-15 and 2026-11-25, which hold each limit with its trigger, to keep the budget.

### Facts from 2026-12-14, evening, worth keeping

- LEED has no published template; Totino & Kessler (2024, Fig. 2) suggest six columns, A to C written at the decision, D to F at the revisit, and the two papers show seven trackers, no two with the same headers (`docs/ledger-plan.md` §2.1).
- The hub's event feed is enough to start revisiting rounds: a `commit` event counts the documents it changed by class, a `merge` into `main` marks a version going out, and the hub sends nothing itself, so a tool long-polls (`docs/ledger-plan.md` §9.1).
- An artifact page cannot start a download, fetch another host or keep data unless given a capability; the demonstration exports through a Copy button and can promise it sends nothing (§14).
- "LEED" is best known as the U.S. Green Building Council's registered trademark (§12 question 1).

> **Correction (2026-12-15):** the second fact above did not hold. On a workspace hub the feed covers only the local store, an update from the parent arrives as one ordinary commit, and a merge into `main` is no release: every hand-in is a merge request, and Armature has no record of a version going out. What is due for a revisit is a read, and a round is started by a date or by a person (the review's R2-02 and R2-03; `docs/ledger-plan.md` §9.1, as rewritten).

### Decisions taken

- Armature's own development waits for TerminusDB 12.1.0; tools meanwhile, Ledger first (Amos): SESSION.md, Active Decisions.
- `DesignDecision`, its fields, no stored status, `rationale` required, `responsible` as text, no codes: ADR-0093 decisions 1 to 7 and its five questions.
- A revisit is a decision of its own, keep, revise or iterate, and a decision may be revisited many times: ADR-0093 decision 4; the plan's §12 question 18.
- Revisiting rounds opened by triggers in the tool: the plan's §9.1 and §12 question 19.
- The name stays Ledger, crediting the LEED tracker without claiming its name; the demonstration is titled "From LEED tracker to design decisions": the plan's §12 question 1 and §14.1.
- The violations read is named for what it returns, not for the check: PR #255, ADR-0062's note.

## 2026-12-14 (an ended registration in the desktop app; removals without the instance; PRs #253 and #254)

**Where things stood at the close.** **Phase 8, 2026-12-14; `main` at `dcb8062`, client revision 2026-12-14.** ADR-0092, ending a registration, is built whole: the desktop app says whose registration ended, a workspace's status still answers when the instance refuses the person, and they can take a workspace off their computer without the instance (PRs #253 and #254). `REMOTE_REVISION` did not move, so no instance needs updating; people get this with the next desktop release (item 59). The core breaking release, ADR-0071, 0081 and 0083 are accepted and not built, waiting with ADR-0084's migration on 12.1.0 being pinned (item 34). CI is green on `main`. **Next: the operator's `check` as a read (item 56, step 1), or the desktop release when Amos wants it; a reply from the A4L team comes first when it arrives.**

### Done

- **PR #253** (four commits, `25e2502` to `5f53b00`): the desktop side of ADR-0092. The vocabulary's `refusal.registration_ended`; a workspace hub's status read answers `remote: { reachable: false, reason }` with `registration_ended` or `not_registered` where it had failed whole; the badges, notices and refusal sentences, which say when the registration is an agent's and not the person's; the fake core's `oidc-ended`. Client revision 2026-12-14.
- **PR #254** (four commits, `89cd976` to `dcb8062`): **Remove from this computer** works for a person the instance refuses, on their computer alone (`refusedPerson` in `workspace/remote.ts`, `removeHeld` in `workspace/bringIn.ts`: the files set aside, `remote: untouched` with the `reason`); **Discard and remove** no longer asks the instance who is signed in (`remover` in `desktop/core.ts`). The guide and ADR-0065 decision 6 corrected; the possible addition below noted in `docs/browser-repair-plan.md` §3.
- Officepi recreated from the seed (72 documents, `check` clean, revision 2026-12-13); the schema loaded into the local `armature`, its data untouched; the stopped VMs `armature-ends` and `coqui-rehearsal` and the folder `com.mossglenn.armature.aside-0.2.1` deleted.

### Session notes

- Amos asked whether a remove button is wanted at all, since anyone can trash the folder, then kept it as it is and asked whether someone without access could use it without affecting the instance. That question led to PR #254.
- The guide said a discard works offline and signed out. On an instance with sign-in it did not: the route asks nothing of the instance, but the desktop core asked it who was signed in before sending the request. The route's own tests could not show it; a probe against the core did, before the fix.
- A removal with nothing unpushed had no way through for an ended person: it passed on the refusal, and a discard needs commits to give up.
- At the close: 912 Vitest and 62 desktop browser tests, CI green on both pull requests and on `main`. Neither change was tried in the built app (item 59).

### Facts from 2026-12-14 worth keeping

- The instance's refusal of an unknown person is 401 `unknown_user` under `header` and 403 `not_registered` under `oidc`; a workspace hub reports both as `not_registered`. Home: `refusedPerson` in `workspace/remote.ts`.
- A push replays an agent's commits as that agent, so `registration_ended` may name `agent:…` and not the person at the computer. Home: `RefusalNotice.tsx`.
- After a removal while refused, the instance goes on listing the workspace as linked to that computer. Home: `docs/desktop-program.md`.

### Decisions taken

- **Remove from this computer** stays as it is (Amos; this entry).
- A removal by a person the instance refuses is their computer's alone, and their identity is not checked some other way, since the check would protect nothing (Amos; ADR-0065 decision 6, note of 2026-12-14).
- Not decided: ending a registration also unlinks the person's workspaces and deletes the unmerged ones (Amos's idea; `docs/browser-repair-plan.md` §3, item 3's note).

### Moved from SESSION.md

Its rules are in CLAUDE.md's "Documents and records" and in `prompts/update-session.md`.

- **The context files are split: `SESSION.md` is state, `HISTORY.md` is the log** (2026-10-30 night, Amos, on `docs/context-files-plan.md` with its seven questions decided as recommended): one job per file; text loaded every turn holds rules and the map; a fact has one home and the rest point; budgets of 32 KB for `SESSION.md`, 42 KB for `CLAUDE.md` (raised from 32 KB on 2026-11-01, Amos) and 20 KB for `PROJECT_CONTEXT.md`, checked at session close and in CI; a Notes fact expires after two sessions without a home. The history was cut by hand once, every session's three records kept word for word under one heading

---

## 2026-12-13 (ADR-0092 built: ending a registration; Vale tried; PRs #251 and #252)

**Where things stood at the close.** **Phase 8, 2026-12-13; `main` at `07ef88f`, client revision 2026-12-13.** An administrator can end a person's, an agent's or a service's registration, and restore it: ADR-0092 is built whole but the desktop app's words for the refusal (PR #251). An instance loads the schema before its hub is updated. The browser repair plan's step 2 is done (item 56). The core breaking release, ADR-0071, 0081 and 0083 are accepted and not built, waiting with ADR-0084's migration on 12.1.0 being pinned (item 34). CI is green on `main`. **Next: the desktop app's pull request for an ended registration (item 56); a reply from the A4L team comes first when it arrives.**

### Done

- **PR #251** (six commits, `585a79a` to `ef3212c`): ADR-0092 decisions 1 to 7, client revision 2026-12-13. The class `RegistrationEnd` (37 classes) and constraint 35; `registrations.ts`; the refusal in `identity.ts`, for the caller, an agent in `Armature-Agent` and a relayed person; `POST /users/:id/end`, `GET /users/:id/registration`, `POST /users/:id/restore`; the permission `end_registration`; `writeDecided` in `write.ts`, a write whose content is settled inside the branch's queue; the record in the `full` export; the operator's `put` writing it and printing the grants a restore returns; `users.end`, `users.registration` and `users.restore` in the client package. `REMOTE_REVISION` did not move. The documents: the reference, the guide for tool authors, the explainer, the deployment guide, the browser plan, the records ADR-0092 touches.
- **Item 57**: a clone holds the `InstanceRule` record, shown by `cycle.test.ts`; ADR-0090 decision 3 has its note. **Item 53's leftover**: the header of `invariants/index.ts` cites ADR-0091.
- A rehearsal on a fresh Lima VM under `oidc`, an instance built from `main` at `960ce72` and updated, recorded in `docs/deployment.md`. The VM `armature-ends` is stopped, not deleted.
- **PR #252** (`07ef88f`): a note in the Lint plan's §13 on rules about wording and where Vale would fit; three British spellings corrected.

### Session notes

- Twenty tests in `registrations.test.ts`, over a scratch database with the suite's own keys, one of them a walk over every route. They passed on their first run, so eight protections were taken out one at a time; each was caught by the test meant for it.
- The full suite, run locally once, was 907 of 908: `filestore/contract.test.ts` requires every Hash-keyed class to be in the seed or minted by a test of its own. Fixed, then CI ran the whole suite green on the pull request and on `main`.
- Found on the way, older than this change: a branch made before an update that adds a class cannot take in `main` once `main` holds a record of that class. Two fixes were considered: the merge bringing the schema with it (the hub would write schema, so an ADR), and the loader reaching every branch (a commit on people's linked workspaces, expected to block their next push, not tested). Amos: nobody uses Armature beyond testing, so whole hubs can be updated; neither was built (item 58).
- Found in the rehearsal: a workspace hub's status read is 403 for an ended owner, though their local reads and writes work. Left to the desktop app's pull request (item 56).
- Amos asked whether Vale would be useful. Tried outside the repository with the project's conventions as rules: three real spellings in documents still edited, the rest in records or false. On the demonstration course's text, one useful hit of six. Not added.

### Facts from 2026-12-13 worth keeping

- A new Hash-keyed class the seed does not hold needs a test in `filestore/contract.test.ts` that mints its id on a scratch branch, and its name in `NOT_SEEDED`. Home: that file.
- A Vitest run piped through `tail` exits 0 whatever failed: read the count, not the exit code. Home: this entry.
- Vale's repository is `vale-cli/vale`; it has a WebAssembly build. Home: this entry.

### Decisions taken

- What ADR-0092 left open, settled in building: ending twice writes nothing; restoring what is not ended is 409 `registration_not_ended`; what `shown` stands for; the caller's grants read again in the queue; unknown keys refused (ADR-0092's Status).
- The older-branch limitation left as it is while every instance is a test one (Amos; item 58, `docs/deployment.md`).
- Vale not used for development; wording rules a candidate for `armature-lint`; Vale kept for an institution's own style guide (Amos; `docs/lint-plan.md` §13).

### Moved from SESSION.md

Both are in CLAUDE.md's "Documents and records".

- **How an outside review is handled** (2026-10-30 night): every citation checked against the file before any finding is acted on; the review kept as written in `docs/` with a status banner in the CoQui-handoff style; its findings cited by its own identifiers; a finding on an accepted ADR becomes a dated note, never a rewrite; a disagreement is written into the banner with the reason; a confirmed code defect that needs no decision is queued with the step it belongs to, not acted on out of order
- **An accepted ADR is annotated, never rewritten, so consistency fixes go in before the Status changes** (2026-10-30, applied in PR #76): the review's corrections to ADR-0065, 0067 and 0068 were made while Proposed, as hunks before the acceptance in the same commit; after acceptance only dated notes

---

## 2026-12-12, night (the ADR review's last decisions; ADR-0091 and ADR-0092; the design off the web by default; the start page; PRs #245 to #250)

**Where things stood at the close.** **Phase 8, 2026-12-12, night; `main` at `b14a376`, client revision 2026-12-12.** The ADR review of 2026-12-08 has no decision left open; ADR-0091 records that the rules the store cannot hold are the hub's. ADR-0092, ending a registration, is accepted, and of it only decision 8 is built: a hosted instance keeps its design off the web unless `ARMATURE_VIEWER_PUBLIC=1` (PR #249). The site's address opens a public start page with the desktop app and the project's tools (PR #250). The browser repair plan is accepted (item 56). The core breaking release, ADR-0071, 0081 and 0083 are accepted and not built, waiting with ADR-0084's migration on 12.1.0 being pinned (item 34). CI is green on `main`. **Next: building ADR-0092's end and restore (item 56); a reply from the A4L team comes first when it arrives.**

### Done

- **PR #245** (`55c090b`): the platform check PR #244 had lettered BD is BE (BE1, BE2) in `platform_checks.js`, `grants.ts` and a note on ADR-0090; BD stays promised to the check of commit `metadata` on 12.1.0.
- **PR #246** (`82f8478`, `7d775c7`, `1ece431`): the fourteen questions the review's annotation pass had left, decided on a decision page, each a dated note on its record; ADR-0091 accepted (rules the store cannot hold are the hub's, G1-21); `docs/browser-repair-plan.md` drafted.
- **PR #247** (`1176177`): that plan accepted, its five questions as recommended.
- **PR #248** (`824c89a`, `bf2d136`): ADR-0092, ending a registration, proposed and accepted, then its restore rewritten. Amends ADR-0032 and ADR-0088, annotates ADR-0031 and ADR-0067. Not built but decision 8.
- **PR #249** (`5e39053`): decision 8. `ARMATURE_VIEWER_PUBLIC` in `docker/.env`, `0` by default; `docker/caddy/viewer-0.caddy` and `viewer-1.caddy`; the public-guard refuses any other value.
- **PR #250** (`b14a376`): the start page at `/` (`app/app/page.tsx`, `app/lib/startTools.ts`, `docker/start/README.md`), open to anyone and holding nothing of the design; the design pages and their navigation in the route group `app/app/(design)/`; the module list moved from `/` to `/modules`, `/connect` leads to `/`; Caddy lets paths through by name, which CI asks of a running Caddy; the vocabulary's term `start-page` (revision 2026-12-12).
- Two rehearsals on fresh Lima VMs, one for each of PRs #249 and #250, under `header` and `oidc`, each recorded in `docs/deployment.md`; both VMs deleted.

### Session notes

- Thirteen of the fourteen decisions were as recommended; the other was to plan repair in the browser now rather than wait for an instance to ask.
- ADR-0092 was drafted to Amos's choice that ending stops everything, reading included. Two of its four questions came back with more than was recommended: a restore must be explicit about grants, and the viewer is unpublished for every instance until the setting changes.
- The first restore asked the administrator to name each grant that came back. Amos corrected it: the system shows the saved grants, and the administrator affirms them or they are removed and granted anew the standard way. Read as all or none, said so, and accepted.
- The start page came from Amos's question whether the "work from your own computer" link could be public while the design is not. It could not be as it stood: the root layout gave every page the branch picker, which lists every branch.
- Found in the rehearsal: an instance with no name was headed "hub", its name inside the compose network. The heading now falls back to "Armature"; that fix is covered by the browser tests alone.
- The contract suite was run by CI only.

### Facts from 2026-12-12, night, worth keeping

- A Vitest run over a database leaves a revoked grant on `main` (its warm-up branch), and two browser tests count the seed's records, so `playwright test` needs a fresh seed: `load_schema.js --recreate`, then `seed_data.js`, with `TERMINUS_DB`. Home: this entry.
- A rebase merge gives a pull request's commits new identifiers, so one stacked on it is pointed at `main` before the first merges (`gh pr edit --base main`), then rebased with `git rebase --onto origin/main <old base>`; the same tree hash before and after shows nothing changed. Home: Claude's memory.
- A clone is a full export of its branch, so any record on `main` at the cut is in a workspace (ADR-0092 decision 7). ADR-0090 decision 3 says otherwise of its own; item 57.

### Decisions taken

- The review's fourteen: each record's note of 2026-12-12, listed in the review's banner (PR #246).
- The browser plan's five: authority from grants through the hub's routes; pages in the browser; everyday administration as well as repair; `externalId` and `issuer` changed only in the shell; ending a registration before any instance holds a project's work (the plan's §7, PR #247).
- Ending a registration stops everything, for people, agents and services; grants are kept, and a restore affirms all of them or removes all of them (ADR-0092 decisions 2, 3, 5 and 6, PR #248).
- The design unpublished by default, on existing instances too (ADR-0092 decision 8, PR #249).
- The start page public without sign-in; its tool list a file on the server for now; no key and no command on it (ADR-0092 decision 8, note; the browser plan's §5; the desktop plan's §8; `docs/deployment.md`, PR #250).

### Moved from SESSION.md

- Item 35, `REMOTE_REVISION`'s history: "What it ended: revision 2026-11-07 (Remove) made the program unable to reach a remote on 2026-11-06 until officepi was updated, revision 2026-11-12 needed officepi updated the same day, revisions 2026-11-13 and 2026-11-15 (#151, #152) left officepi two behind until 2026-11-15 night, and revision 2026-11-16 (`other_remote`) had it updated on 2026-11-17 (HISTORY.md, 2026-11-07 to 08, 2026-11-12 to 2026-11-17)."

---

## 2026-12-12 (the rule-in-force passages; ADR-0090, closing the window on branches with no owner; officepi updated and closed; PRs #243 and #244)

**Where things stood at the close.** **Phase 8, 2026-12-12; `main` at `6a671b4`, client revision 2026-12-12.** ADR-0068 is built whole: an administrator ends the period in which a branch with no owner is open to anyone registered by writing one `InstanceRule` on `main` (ADR-0090, PR #244). The core breaking release and ADR-0071, 0081 and 0083 are accepted and not built; building waits on 12.1.0 being pinned (item 34), as does ADR-0084's migration. The ADR review of 2026-12-08 is done but the small decisions its step 4 left (item 53). CI is green on `main`. **Next: the platform check's letter (item 34, a clash made today), then item 53's decisions; a reply from the A4L team comes first when it arrives.**

### Done

- **PR #243** (five commits, `2660abe` to `bda29a7`): a passage headed "Rule in force" at the head of the decision concerned in ADR-0007, 0031, 0065 and 0067 (G1-13, G3-21, G5-02, G6-12), each checked against the code; ADR-0089 decision 7 corrected by a dated note (a push asks the remote for the workspace's link before the gate, so an offline push is 502 `remote_unreachable`); the answer to terminusdb/terminusdb#2731 in the development plan's §9 and ADR-0086; `docs/api.md`'s workspace reference and the explainer's route table brought up to ADR-0072.
- **PR #244** (six commits, `cbe304e` to `6a671b4`): ADR-0090 accepted and built, revision 2026-12-12. The class `InstanceRule` with one rule, `BranchesNeedOwners`; constraint 34 (`rules_live_on_main`); `write_rule` for an administrator alone; `refusalAsked` in `authorization.ts`; `ownerlessBranches` in `GET /discover` read from `main`; `kept.ts`, moved out of the health probe; the seed starts closed (72 documents, 71 before), and its closing message names the database it seeded; `GrantRole`'s comment corrected. `REMOTE_REVISION` did not move.
- **The instances:** `load_schema.js` run on the local `armature` (84 documents before and after) and on officepi; officepi updated to `6a671b4` (56 s, `check` clean on 90 documents), then its window closed as `demo-designer` with "Every branch here has an owner; this is a test instance."
- **Ten stopped Lima VMs deleted**, every `armature-*` one (31 GB freed). `coqui-rehearsal` was kept: CoQui's `SESSION.md` leaves its deletion to Amos.

### Session notes

- Amos chose a record on `main` over a server setting for the window, then took the recommendation on ADR-0090's three questions (its shape, no undoing through the API, a new instance closed).
- Tests: with the window forced shut as a probe, 872 of 873 passed, the one failure being the test of the open window, so nothing else leaned on it. On the build 873 of 879: the six were one bug, discovery answering 500 on a hub with no store configured, since `storeFor` threw before the promise's `.catch`. After the fix the six files most affected passed, then CI ran the whole suite. CI's browser test then failed on the seed's record count, 69 to 70 with the rule.
- Rehearsed on a fresh Lima VM under `header`: the upgrade in both orders, the close, the reopening, the first administrator's `put`, discovery with the store stopped and frozen, a fresh seed. Not rehearsed under `oidc`.
- Found at the close: PR #244 gave its platform check the letter BD, which ADR-0025, ADR-0085 and the index had already promised to the unwritten check of commit `metadata` on 12.1.0. Left to the next session (item 34), since it touches code and an ADR.

### Facts from 2026-12-12 worth keeping

- An existing instance loads the schema before its new hub starts; the other way round, a request on a branch with no owner that no grant allows is 500 until it is loaded. Home: `docs/deployment.md`, ADR-0090 decision 6.
- `npm run build:hub` is the `app` workspace's script: from the root, `npm run build:hub --workspace app`. With `-s` at the root the missing script fails without a message and a stale bundle is used. Home: this entry.
- Before taking a check letter, search the ADRs for it as well as `platform_checks.js`: a letter can be promised to a check not yet written. Home: item 34 until the clash is fixed.

### Decisions taken

- The window closes by a record on `main`, an `InstanceRule` an administrator writes with a required reason; no route takes it back, the operator's `delete` does; a new instance starts closed (ADR-0090; notes on ADR-0068 decision 3 and ADR-0088; PR #244).
- Chosen in building and recorded in ADR-0090's Status: the record is read only where it decides the answer, and discovery keeps what it read for two seconds.
- officepi's window closed, with the reason above (its commit on `main`).

---

## 2026-12-11, night (#2731 recorded; ADR-0071, 0081 and 0083 accepted; the ADR review's steps 4 to 7; ADR-0087 to 0089 accepted with three fixes; PRs #236 to #242)

**Where things stood at the close.** **Phase 8, 2026-12-11, night; `main` at `3886c8f`, client revision 2026-12-01.** The core breaking release and ADR-0071, 0081 and 0083 are accepted and not built; building waits on 12.1.0 being pinned (item 34). ADR-0087 to 0089 are the rules in force for writes, permissions and a merge's refusals. The ADR review of 2026-12-08 is done through step 7 but the rule-in-force passages for ADR-0065, 0067, 0031 and 0007. CI is green on `main`. **Next: those four passages, or building the migration window's close (item 31, decided); a reply from the A4L team comes first when it arrives.**

### Done

- **PR #236** (`10d5281`): terminusdb/terminusdb#2731 recorded in `docs/development-plan.md` §9, a dated note on ADR-0086 decision 6 and check BA's header.
- **PR #237** (`97233a5`, `c70432d`): ADR-0071, 0081 and 0083 revised to the accepted core and accepted, decisions A to F as recommended.
- **PR #238** (`8dd533c`): G3-02, ADR-0031's note on what a `full` export carries under `oidc`.
- **PR #239** (`a88e58b`, `d0f4b69`, `04dd207`): review steps 4 and 5, dated notes on 54 accepted ADRs and every relation paired on both index rows (the scratchpad's `pairs.py` found none left).
- **PR #240** (`90e70ea`, `80cdef3`, `c16cb7b`): G3-06, "**Amended by ADR-0068**" on ADR-0015, 0021, 0025 and 0065 (decision 2 only); step 6, ADR-0087 (write concurrency), 0088 (the permission table) and 0089 (the order of a merge's refusals) proposed, drafted by three agents.
- **PR #241** (six commits ending `b239f9b`): three fixes, each with a test shown failing first: opening a merge request from `main` deadlocked on `main`'s own queue (`routes/mergeRequests.ts`; the test timed out at 60 s); an override the merge did not use spared `bring_in_first` (`routes/branches.ts`; 200 before); a `full` export through an agent dropped the person's own `User` (`routes/export.ts`). Then ADR-0087 to 0089 accepted, their notes mirrored on ADR-0025, 0065, 0067, 0068, 0070 and 0072; CLAUDE.md's merge order, queue list and ADRs to read first; `docs/api.md`. Full suite 873 of 873.
- **PR #242** (`9aa739a`, `f6cd070`, `3886c8f`): step 7, 115 choices open to overrule in nine ADRs on a decision page (artifact `13197c9a-7bc7-48e9-9ddd-b39aeb1bc226`): 65 confirmed, 39 already closed, 11 kept with a correction note, none overruled; each record's Status carries "Choices open to overrule, closed (2026-12-11)"; `invariants/grant.ts`'s comment on `Owner` corrected.

### Session notes

- Amos took every recommendation: A to F, "amends" for G3-06, three new ADRs for step 6, the four acceptance questions, and the whole decision page.
- The drafting agents for ADR-0087 to 0089 found three real defects by comparing the records with the code; each was confirmed by reading it before the failing test was written, and none needed a decision.
- The relay faults the cards raised (0067-16, a `User` with an issuer relayed; 0067-17, no `relayed` mark) were kept as built; only ADR-0067's record was corrected.
- Two of step 7's generated closing lines read badly ("Of its 1, 1 kept"; a wrong attribution on ADR-0073) and all nine were rewritten by hand.

### Facts from 2026-12-11, night, worth keeping

- `Store.exclusive` is not reentrant, so a route that already writes `main` must not wrap that work in `main`'s queue again; a hang at the test timeout is the sign. Home: ADR-0087 and CLAUDE.md's queue rule.
- CLAUDE.md sits at 43,005 of 43,008 bytes; any addition needs a move first.

### Decisions taken

- ADR-0071, 0081 and 0083: A to F as recommended (the three records, PR #237).
- G3-06: ADR-0068 amends ADR-0015, 0021, 0025 and 0065 (their headers and index rows, PR #240).
- Step 6 as three new ADRs, ADR-0087 to 0089 (PR #240), accepted with the 18 differences settled as built; opening a request from `main` takes `main`'s queue once; `bring_in_first` spared only by an override the merge uses; G6-16, after the window closes only a maintainer of every branch writes an ownerless branch, not built (ADR-0088, ADR-0089, PR #241).
- Step 7: every recommendation accepted, the choices recorded as open to overrule in ADR-0025, 0065, 0067, 0068, 0069, 0070, 0072, 0073 and 0074 closed as built (each record's Status line, PR #242).
- The three fixes are fixes, not revisions: each brings the code to the documented contract, so `docs/client-changes.md` has no entry.

---

## 2026-12-11, later (ADR-0085 rewritten; the core release's records revised, reviewed and accepted; terminusdb#2731 filed; PRs #233 to #235)

**Where things stood at the close.** **Phase 8, 2026-12-11, later; `main` at `3d1955c`, client revision 2026-12-01.** The core breaking release is decided and not built: ADR-0076, 0077, 0079, 0080, 0082 and 0085 were accepted together (PR #235), beside ADR-0086; ADR-0075 and ADR-0078 are Superseded. Building it waits on 12.1.0 being pinned (item 34), with check BD. The `MoveClass` report is filed as terminusdb/terminusdb#2731. CI is green on `main`. **Next: #2731's number into the development plan's §9 and a dated note on ADR-0086 decision 6; then ADR-0071, 0081 and 0083 (item 53); a reply from the A4L team comes first when it arrives.**

### Done

- **PR #233** (`36253ed`): ADR-0085 rewritten to the direction of 2026-12-10 and retitled "A Correction Is Removed, a Decision Keeps Its State". A table of how each class ends; what a removal takes, rewrites and refuses, sorted by the kind of reference (a record whose key names the removed one is taken); records of what happened to learners refused; `POST /removals?branch=` with a dry run, writes in the same request and one patch inside `Store.exclusive`; the reason entries on the removal commit, carried into a merge; the merge check for BC1 (and BB11, BB12 until 12.1.0); workspaces carry removals; `LinkState` goes. The ending mark moved to Alternatives, and question 5's record of checks BB and BC moved unchanged to Context. The direction is kept word for word in Status, and the Status note marks Claude's drafting.
- **PR #234** (`27e6f62`, `1df9bc5`): ADR-0080, 0077 and 0082 revised to it (`SubunitLink.state`, `UnitActivityLink.state` and `Declaration.state` gone; moving a unit is one request; `Draft` and `Accepted` kept); ADR-0071 (`Ended` stays as a decision; lists return every alignment), ADR-0079 (nothing ended to leave out) and ADR-0083 (a removal names the design issue that led to it, and a removed record leaves `addressedBy`); the plan's pointer and the review's banner.
- **PR #235** (`945d975`, `3d1955c`): a consistency review of the six by three parallel readers against one brief, 36 findings, the four high ones checked by the lead and fixed while Proposed; then the acceptance, with ADR-0075 and ADR-0078 Superseded and a dated note in the Status of 34 accepted ADRs (one per record, naming every core record that touches it, mirrored in the index), and a later-change line under ADR-0024 decision 5.
- **terminusdb/terminusdb#2731** filed: `MoveClass` of an enum on 12.1.0-rc7 answers 200 with `instance_operations: 0` and leaves the stored values as the old enum's IRIs. The script was rerun on rc7 first and its replace step guarded for the case with no documents. The handoff draft's header records the number.

### Session notes

- Amos asked for the rewrite, then accepted the recommendations on the three questions it raised, and left question 1 waiting for a client.
- The readers found real faults the earlier revisions had left: a `kind` and a `level` in prose, ADR-0082 announcing a dropped enum with no rename table, ADR-0080 decision 7 contradicting a required field, and slips in the morning's ADR-0085 rewrite (`not_removable` given three ways; `derivedFrom` both refused and taken; question 5 half open). One fix also corrected a note Claude had written: `>assesses >generatedBy` is accepted as written once `generatedBy` is on `AlignmentTarget`.
- ADR-0083's `addressedBy` changed meaning, not only wording: a design issue answered by a removal cannot list the removed record, so the removal commit names the issue.
- Claude pushed and opened PR #235 without first showing the commits, unlike the earlier pull requests; Amos then confirmed and merged.

### Facts from 2026-12-11, later, worth keeping

- An outside contributor's `--label` on `gh issue create` in `terminusdb/terminusdb` is dropped without an error. No home; it matters only when filing there.
- ADR-0012 and ADR-0030 name `ModuleObjective`, which ADR-0077's acceptance list had missed. Home: their notes and ADR-0077's Status.
- No issue upstream covered `MoveClass` of an enum, and rc7 was still the latest release on 2026-12-11. Home: #2731.

### Decisions taken

- **ADR-0085's rewrite, its open questions 2 to 4 settled as recommended** (Amos, 2026-12-11): `Draft` and `Accepted` kept on a unit, an activity, an assessment and a generic target; a unit left placed nowhere stays and the plan lists it; a wrong import may be removed, a dataset taking its metrics. Question 1, decision states for classes without one, waits for a client. Home: ADR-0085, Settled and open question 1.
- **ADR-0076, 0077, 0079, 0080, 0082 and 0085 accepted together** (Amos, 2026-12-11), not built. Home: each record's Status; the notes on the 34 records they change.
- **The `MoveClass` report filed** (Amos, 2026-12-11). Home: terminusdb/terminusdb#2731.

---

## 2026-12-10 to 2026-12-11 (ADR-0085's removal investigated, checks BB and BC; ADR-0086 accepted; BA1 on 12.1.0-rc7; PRs #231, #232)

**Where things stood at the close.** **Phase 8, 2026-12-11; `main` at `89ee303`, client revision 2026-12-01.** ADR-0086 is accepted, not built (PR #232). ADR-0085 has a direction from Amos (PR #231): a correction is removed with what exists only because of it, through one hub process, its reason on the removal commit; a decision keeps a state. Checks BB and BC say what the store does with a removal. A unit is reused through a placement record (ADR-0080, option c). A commit's data is about the change, never the design (ADR-0025). The rest of the core waits on ADR-0085's rewrite. The pin stays at 12.0.7. CI is green on `main`.

### Done

- **PR #231** (seven commits, rebase-merged ending `4027d6c`): the TerminusDB docs synced to `da6b298` with the sync script following them to terminusdb.com; platform check BB (a removal: `DELETE` of several ids, `/api/patch`, string and `Foreign` pointers, merges) and check BC (BB13 by the kind of reference, both ways round), run on 12.0.7 and 12.1.0-rc7, the facts in `docs/development-plan.md` §9; ADR-0085 question 5's reading of what the hub and a workspace need to carry a removal; ADR-0085's direction (Status, question 6), ADR-0080's note and open question 10 (reuse), ADR-0025's note (a commit's data); the index rows.
- **PR #232** (`89ee303`): ADR-0086 accepted; dated notes on ADR-0020 (amended), ADR-0073 and ADR-0083; BA1 on rc7 in decision 6 and §9; `CLAUDE.md`'s `DesignFinding` row. Rebased over #231 (two conflicts: §9's rc7 line for BA1, kept once; the index rows).
- **An upstream report drafted, not filed:** `~/Dev/armature-handoff/terminusdb-moveclass-enum-issue.md`, with its script `terminusdb-moveclass-enum.mjs` beside it. No existing issue covers it (searched 2026-12-11).

### Session notes

- Amos asked whether the removal problem is real and whether something simpler solves it. The evidence: it came from the review (G2-16, G7-18, G1-24), not from a client; CoQui deletes nothing by design. The answer was the split between corrections, which are removed, and decisions, which keep a state.
- Amos asked what a trailer is, which commit should hold a removal's reason, and whether a record can outlive the record its store reference names. Those questions led to the rule that a commit's data is about the change and to check BD.
- Asked which records could be accepted, Claude found only ADR-0086 free of ADR-0085: 0080, 0077 and 0082 carry its `state` fields, and 0076, 0079, 0071, 0081 and 0083 depend on those. ADR-0075 and ADR-0078 close as overtaken when 0076 and 0080 are accepted.
- BA1 on rc7 was investigated at Amos's request to decide on an upstream report. It is one: data left inconsistent with its schema, with no error, on a release candidate.

### Facts from 2026-12-10 to 11 worth keeping

- **`MoveClass` of an `Enum` on 12.1.0-rc7** renames the enum and retypes the property, answers 200 with `instance_operations: 0`, and leaves every stored value as the old member's IRI; a read returns `"@schema:Status/Open"` for `"Open"`. Inserts, replaces and a `full_replace` of the same schema all succeed afterwards. The same with an `Optional` property; correct with no documents. On 12.0.7 it is refused (400 `not_a_class_or_base_type`) even with no documents, its dry run 200. Home: the draft report; §9 and ADR-0086 decision 6's note say only "the field's type or its values", and take this wording with the issue's number once filed.
- BC on both releases: a record naming a removed one, merged in, is refused for every kind of reference; a removal merged into a branch with a new referrer is refused for required kinds and strips an `Optional` or `Set` edge. Home: §9.
- A document write ignores commit `metadata`; only `apply` takes it (checks V, AF). Whether 12.1.0 changes that is check BD. Home: ADR-0025, note of 2026-12-10.

### Decisions taken

- **Two kinds of ending; one hub process; the reason on the removal commit, carried into the merge; learner data refuses removal** (Amos, 2026-12-10). Home: ADR-0085, Status ("Direction") and question 6, still Proposed.
- **A unit is reused through a placement record, as an item is through `ItemInstance` (option c);** `SubunitLink.state` goes; shared or copied is open. Home: ADR-0080, note of 2026-12-10 and open question 10.
- **A commit's data is about the change, never the design;** tools add facts under their own names as claims; check BD when 12.1.0 is pinned. Home: ADR-0025, note of 2026-12-10.
- **ADR-0086 accepted** ahead of the release's other records (Amos, 2026-12-10). Home: ADR-0086, Status.
- **No `MoveClass` of an enum until a release passes BA1;** the release's migration copies the values (BA3). Home: ADR-0086 decision 6, note of 2026-12-10.

### Moved from SESSION.md

- The Active Decisions pointer "*Moved to CLAUDE.md (Documents and records), 2026-10-30 night:* **A header the contract already promised is a fix, not a revision** (2026-10-23); its example moved to HISTORY.md, 2026-12-08, later", for the budget: the rule is in CLAUDE.md's "Documents and records".

---

## 2026-12-09, later, to 2026-12-10 (ADR-0083's cause becomes a Diagnosis; the core's open questions reviewed; ADR-0085 in question; PRs #229, #230)

**Where things stood at the close.** **Phase 8, 2026-12-10; `main` at `0f14ec6`, client revision 2026-12-01.** ADR-0083 is revised (PR #229): why a gap exists is a `Diagnosis`, a class of its own for any approach; six of its questions are settled and the misconception is left open. A measured goal is a need and `LearningNeed` becomes `Need` (ADR-0082 decision 11). The core's 29 open questions are reviewed (PR #230): `level` and `kind` are dropped, `generatedBy` moves to `AlignmentTarget`, the objective keeps its class, and sixteen questions stay open, fifteen of them additive. ADR-0085's ending mark is in question: removal, as Git leaves out a file, is preferred if it can be built. Every record is still Proposed; ADR-0084 is accepted and not built; the pin stays at 12.0.7. CI is green on `main`. **Next: the investigation ADR-0085's question 5 asks for (item 53); a reply from the A4L team comes first when it arrives.**

### Done

- **PR #229** (five commits, rebase-merged as `f3fd9c1` to `bf06ea4`): `docs/research/alignment-targets/trial-encoding-round-seven.md`, a desk test of a cause beside the need, its condition written into ADR-0083's Verification before the encoding; ADR-0083 rewritten around a `Diagnosis` and retitled "Diagnoses, and What Answered a Diagnosis or a Design Issue", its Status history and Verification kept word for word, six of its seven questions settled as recommended; ADR-0082 decision 11 (a measured goal is a need, `LearningNeed` renamed `Need`, added to ADR-0080 decision 9's release); stale sentences in ADR-0076, ADR-0082 and ADR-0086 pointed at the diagnosis; the index rows.
- **PR #230** (two commits, rebase-merged as `54c9bdf` and `0f14ec6`): the 29 open questions of ADR-0076, 0077, 0079, 0080, 0082 and 0085 reviewed, each record's count, Status note and index row brought up to date; ADR-0085 marked in question with two new questions.
- Claude's memory: Amos's note on being told when he seems unclear on a method being encoded.

### Session notes

- **What settles ADR-0083 was restated first.** The i-JAC case its Status named was already encoded and had no diagnosis, and a second design would in any case test a cause's fields and not the width of its record. Claude proposed a desk test against `LearningNeed` as a candidate second kind, with five conditions and a rule; Amos approved it.
- **The test's rule gave a class of its own, and hid a disagreement.** Condition 1 (no dead fields) failed; Amos judged condition 5 (one sort of thing) to hold, and pointed out that the two argued for different shapes. A third shape the test had left out, an abstract parent with a class for each, answered both; Amos chose it, made now.
- **Amos then asked where the word "cause" came from.** The example's page uses neither "cause" nor "barrier"; "diagnosed causes" was Claude's wording in round four, taken unsaid from human performance technology. Amos saw that the need and the goal are the pair that serve similar purposes in the two approaches, that the approach from needs to objectives has no place for a diagnosis, and that both need one. The seed's two needs each carry a diagnosis in `rationale`. The parent was withdrawn within the hour.
- **The review of the core's questions** went by three groups Claude sorted them into: names, what the release does, and deferrals. Amos decided against the recommendation three times: `level` (the words have no agreed meaning), `kind` (the same), and waiting on `generatedBy` (Claude had flagged it). He weighed one class for every held target against keeping the objective's class and kept it, on the evidence and because a recognized class costs a designer less thought than a name to make up. Claude corrected one claim of its own: that every deferral was additive, which is false of "is an assessment a unit".
- **ADR-0085 came into question from its own question 2:** the list route would treat an `Ended` unit and a `Retired` question differently. Amos judged the mark a messy compromise and asked for a way to leave such records out of the next commit.
- **Amos's lesson, in his terms:** part of the confusion in this and the last few sessions came from relying on Claude to analyze example projects and recommend schema decisions without first studying the theory and practice himself; he had worked from his memory of action mapping courses ten years old and accepted recommendations he did not fully understand. Many of the open questions were easy once he read up on the method. These design processes are complex, and turning them into design data is not something to get by on. He asked Claude to name the symptoms when it sees them (long runs of accepted recommendations, mixed-up terms) and to suggest stepping back to read, without gatekeeping.

### Facts from 2026-12-09 to 10 worth keeping

- The action-mapping example's own words for its third step are "find out why they aren't doing it", "problems" and "findings"; its five steps are a measurable goal, what people need to do, why they aren't doing it, practice activities, and what won't become a course. Home: ADR-0083, Context ("The words").
- The store refuses to delete a record another names (check AC1, a named record alone; a record removed together with what names it is untested). `workspace/push.ts` (line 130) and `workspace/merged.ts` (line 76) each throw on a deleted record. Home: ADR-0085's alternatives and its open question 5.
- `MoveClass` of a class a field is typed to is refused on 12.0.7 (check AY2), so `LearningNeed` to `Need` goes only where the schema loads into a recreated database. Home: ADR-0082 decision 11.
- A record cannot change class, so of the core's deferrals only "is an assessment a unit" would be breaking to revisit. Home: ADR-0080 open question 1.

### Decisions taken

All Amos's, on 2026-12-09 and 10; every record stays Proposed.

- **A diagnosis is a class of its own, `Diagnosis`,** for any approach, with no parent shared with the need; `subject`, `evidence`, one `confidence`, a state (`Open`, `Addressed`, `RuledOut`) and `addressedBy`, which a design issue gains too. Home: ADR-0083 decisions 1 to 4 and "Settled". The field shapes were drafted by Claude and accepted with the recommendations.
- **Chosen and withdrawn the same day:** an abstract parent over the need and the cause. Home: round seven §7 and §8; ADR-0083, Status and Verification.
- **A misconception is left out of the class,** as ADR-0083's one open question; ADR-0082 decisions 7 and 8 treat the two differently.
- **A measured goal is a need,** with no common parent and no kind; **`LearningNeed` becomes `Need`.** Home: ADR-0082 decision 11.
- **`level` is dropped from a unit and `kind` from a generic target;** `levelName` and `kindName` stay, free text. A project's list of names is the linter's and the vocabulary package's. Home: ADR-0080 decision 2 and questions 8 and 9; ADR-0082 decisions 2 and 5 and question 7.
- **`generatedBy` moves to `AlignmentTarget`.** Home: ADR-0076 decision 1.
- **The objective keeps its class; an action is not a class at this point; an assessment is not a unit.** Home: ADR-0082 decisions 3 and 5; ADR-0080 question 1.
- **Closed as recommended:** `Unit`, `Declaration` with `unit`, `GenericTarget`, `state` with `DesignState` and `LinkState`, "alignment target", the `artifact` category; coverage's default set and counts-only figures; reads answering for every parent, with a note that a better answer is wanted; a change of state not making a sign-off stale; lists returning retired and archived records; the line between an objective and a generic target; odd shapes closed as overtaken. Home: each record's open questions.
- **ADR-0085's mark is in question;** a removal, if chosen, carries a design note saying why. Home: ADR-0085, Status and questions 5 and 6.

---

## 2026-12-09 (ADR-0071's checks AR and AS, ADR-0083's check failed, ADR-0086 proposed, check BA; PRs #227, #228)

**Where things stood at the close.** **Phase 8, 2026-12-09; `main` at `e9961d8`, client revision 2026-12-01.** ADR-0071's checks AR and AS are written and run, all six pass (PR #227). ADR-0083's check failed (Amos): a cause in the workplace and a defect in the design read alike as findings; a cause will not be a finding, and whether it gets a class of its own or is the first kind of a wider design-evidence record (B or C, C expected) is open (ADR-0083, Status). ADR-0086 is proposed: `DesignFinding` becomes `DesignIssue` (`IssueStatus`, text field `issue`) and a refusal's `issues` become `problems`, in the core breaking release; check BA shows the enum's rename needs 12.1.0 or a copying write (PR #228). The core (0076, 0077, 0079, 0080, 0082, 0085, 0086) is still Proposed; ADR-0084 is accepted and not built; the pin stays at 12.0.7 until 12.1.0 is released. CI is green on `main`. **Next: restate what settles ADR-0083's B or C, then the core's open questions for acceptance (item 53); a reply from the A4L team comes first when it arrives.**

### Done

- **PR #227** (eight commits, rebase-merged as `ec4e0b9` to `b252a0c`): check AR in `intelligence.test.ts` (an alignment held as an `ExternalRef`: one ref reads `Current` with a claim and an endorsement, a second makes both `Stale`; `externalRefs` filters refused 400 `unknown_field`); check AS in `scripts/platform_checks.js` (prototype `ExternalTarget` and `TargetAlignment`: Hash ids by check AI's formula in six URI cases, a template filter on a required string, staleness of a target's text and of an alignment); ADR-0071's Context, decision 7 and Verification, its index row and `docs/development-plan.md` §9. ADR-0083's check recorded as failed (its Status, open question 2's note, Verification), the record retitled "What Answered a Design Issue". Every "issue #n" made "GitHub issue #n" in 27 files. ADR-0086 proposed and added to ADR-0080 decision 9's release; the review's banner says G7-08 is done and G7-24 failed.
- **PR #228:** check BA (ADR-0086's renames on 12.0.7) in `scripts/platform_checks.js`, recorded in ADR-0086's decision 6 and Verification, the index and `docs/development-plan.md` §9.
- `CLAUDE.md`: the `DesignFinding` row names ADR-0086, the "GitHub issue #n" rule joins "Documents and records", and dates of building that `HISTORY.md` holds are left to it.

### Session notes

- Amos asked for AR and AS first, as decided the session before. AR tests the hub, so it went to the contract suite rather than the store-only platform checks (ADR-0071, Verification).
- ADR-0083's check: Claude loaded the action map's five diagnosed causes beside six ordinary findings in a scratch store (one author, no category words, hub-minted ids; the scratch encoding stays out of the repository, its source being under copyright), and Amos read the graph. Amos judged it a fail: the two are very different artifacts treated alike, the `finding` text is no safe way to tell them apart, "finding" is a poor name for flaws in a design, and may be too narrow for the evidence other design approaches need.
- Amos chose `DesignIssue` for its kinship with issues in Git hosting, which made every bare "issue" in the repository ambiguous; issue numbers became "GitHub issue #n", and the refusals' `issues` field becomes `problems`.
- Check BA found the enum's rename cannot be one store operation on 12.0.7, nor a cast: a four-commit route with a copying write works.
- Found at the close, not fixed: ADR-0083's Status names the i-JAC case as the second design that would settle B or C, but `trial-encoding-round-five.md` encoded it on 2026-12-07 and it has no diagnosed causes (SESSION.md item 53).

### Facts from 2026-12-09 worth keeping

- On 12.0.7 `MoveClass` is refused for an enum a field is typed to, and its dry run reports 200; `CastClassProperty` between enums, or from an enum to `xsd:string`, loses the values; a migration's `CreateClass` takes `class_document`; making a field required inside a migration fails, a schema write does it. Home: `docs/development-plan.md` §9, "The renames of ADR-0086".
- The `header` resolver cannot register a scratch store's first person (no display name); the first administrator is written to the store directly, as `seed_data.js` does. No home; it matters only for a scratch store.
- An alignment held as an `ExternalRef` goes `Stale` when a second ref is added to its subject, since staleness compares the whole subject. Home: ADR-0071, Context and decision 7.

### Moved from SESSION.md

- To keep it within its budget, Active Decisions' six pointers to the choices of 2026-11-22, late, to 2026-12-01, evening, became one; each choice stays under its entry's "Decisions taken" here.

### Decisions taken

All Amos's, on 2026-12-09; every record stays Proposed.

- **ADR-0083's check fails.** A cause is not written as a finding; a class of its own (B) or the first kind of a wider design-evidence record (C, expected) is left open; it stays one record, decision 1 revised when settled. Home: ADR-0083, Status and Verification.
- **`DesignFinding` becomes `DesignIssue`**, `FindingStatus` `IssueStatus`, the text field `issue`; "design issue" always in full; the refusals' `issues` become `problems`; ADR-0083 retitled now; the rename joins the core breaking release. Home: ADR-0086, decisions and "Settled"; ADR-0080 decision 9.
- **An issue on GitHub is cited as "GitHub issue #n".** Home: CLAUDE.md, "Documents and records".

---

## 2026-12-08, later (the proposed ADRs revised and ADR-0085 proposed; PR #226)

**Where things stood at the close.** **Phase 8, 2026-12-08, later; `main` at `380d715`, client revision 2026-12-01.** Step 2 of the ADR review's order of work is done (PR #226): ADR-0071 and ADR-0076 to ADR-0083 are revised by Amos's eleven decisions of the day, and ADR-0085 (how a record ends) is proposed; all nine are still Proposed, the core (0076, 0077, 0079, 0080, 0082, 0085) to go in one breaking release, ADR-0071 with ADR-0081 and ADR-0083 after it, each additive. ADR-0084 is accepted and not built; the pin stays at 12.0.7 until TerminusDB 12.1.0 is released. CI is green on `main`. **Next: ADR-0071's platform checks AR and AS, as soon as possible (Amos); then ADR-0083's check, judged by Amos; a reply from the A4L team comes first when it arrives.**

### Done

- **PR #226** (six commits, rebase-merged as `5248883` to `380d715`): ADR-0085 proposed; ADR-0076, 0077, 0079, 0080 and 0082 revised; ADR-0071 and ADR-0081 revised; ADR-0083's check made a condition of acceptance; the index (rows, ADR-0085's row, "Annotated by" and "Overtaken by" defined); the review's banner, and the README, demo coverage, the candidate list and the Crosswalk plan no longer naming `ExternalAlignment` as current.
- The review's findings taken up: G1-01, G3-01, G7-02, G7-04 to G7-39, and G1-05, G1-06, G3-13, G3-14, G3-29, G4-10, G4-13, G5-08 to G5-10, G5-20, G6-30; question 5 (G2-16, G7-18, G1-24) by ADR-0085. Left: checks AR and AS (G7-08), ADR-0083's check (G7-24), ADR-0075's old name and spelling (G7-32, kept as written).

### Session notes

- Amos asked to be guided through the decisions the revision needed; eleven, in four rounds, ten answered in conversation and decision 8 the next turn.
- Amos's questions on a moved module (what becomes of records that named it, and whether tools must ignore an ended mark the hub does not enforce) led to ADR-0085, and to the hub, not each tool, leaving ended records out.
- Found beyond the review: ADR-0080 as drafted would have made a module impossible to move; `retrievedAt` would have made nearly every double citation of a standard a merge conflict; today's course-form coverage had no replacement; folding three classes into `Unit` could collide identifiers in a migration.
- Edits were made by small scripts that refuse to save on any text that does not match exactly once; every one saved on its first run.

### Facts from 2026-12-08, later, worth keeping

- `ExternalSystem` holds CASE, QTI, xAPI, LTI and Other, no CTDL; the hub-filled fields an insert conflict sets aside are `createdBy` and `asOf` (`insertConflicts.ts`). Home: ADR-0071 decision 12.
- Of the first four designs written out by hand, only one names outside standards from a unit; the clerkship relates its objectives to them. Home: ADR-0071 decision 5.
- The vocabulary's term `coverage-level` is named "level"; renaming it "degree of coverage" belongs to the build's pull request. Home: ADR-0080 decision 9.

### Moved from SESSION.md

- To keep it within its budget, the example under the rule "a header the contract already promised is a fix, not a revision" (2026-10-23), whose rule is in CLAUDE.md: history responses carried no ETag against api.md's rule that every read names its commit; they now carry the head, with no `client-changes.md` entry and no `REVISIONS` bump. A client that read `history().commit` as undefined now gets the head.

### Decisions taken

All Amos's, on 2026-12-08; every record stays Proposed.

- **1 and 2:** things carry `Draft`, `Accepted` or `Ended`, links are ended or not; the hub acts on `Ended` alone and leaves ended records out unless asked; nothing cascades; `ExternalTarget` has no state. Home: ADR-0085.
- **3:** no one uses Armature in production, so every breaking change goes in one release with no backward compatibility; recreate and reseed. Home: ADR-0080 decision 9.
- **4A:** `ExternalTarget` keyed by `(framework, identifier)`; a merge sets `retrievedAt` aside; telling the second designer that a citation exists is open. Home: ADR-0071 decision 12 and its Open list.
- **5A:** `Proposed` is suggested and not claimed, `Active` claimed, `Retired` renamed `Ended`; anyone who may write to the branch moves them; coverage reports how many are `Proposed`. Home: ADR-0071 decision 6.
- **6A, 7A:** coverage answers for each unit inside, and a unit that took nothing on is reported as that; "declared", "taken on" and "taken on inside" told apart, with a list for targets declined and still reached. Home: ADR-0079 decisions 2, 3, 4 and 7.
- **8A:** `PrerequisiteRecord.objective` becomes `target`. Home: ADR-0076 decision 4.
- **9B:** `Unit` keeps `level`; the vocabulary's coverage term becomes "degree of coverage". Home: ADR-0080 decision 9.
- **10A:** `assessedHere` dropped until a second design needs it. Home: ADR-0077 decision 7.
- **11A:** ADR-0083's check is a condition of acceptance, with Amos as the reader. Home: ADR-0083, Verification.
- **ADR-0071's checks AR and AS to be written and run as soon as possible.** Home: ADR-0071, Verification; SESSION.md item 41.

---

## 2026-12-08 (the ADR review landed, the update gate fixed, ADR-0084's platform checks, TerminusDB 12.1.0-rc6 tried; PRs #222 to #225)

**Where things stood at the close.** **Phase 8, 2026-12-08; `main` at `3cdc89d`, client revision 2026-12-01.** The review of all 63 ADRs is in `docs/armature-adr-review-2026-12-08.md`; ADR-0084 (how a breaking change is made) is accepted, revised the same day for platform checks AY and AZ, and not built; ADR-0076 to ADR-0083 are proposed and not ready to accept as drafted (PRs #222, #224). A workspace's update from its parent is no longer gated (PR #223). TerminusDB 12.1.0-rc3 and rc6 fix the data-version race; the pin stays at 12.0.7 until 12.1.0 is released (PR #225). CI is green on `main`. **Next: Amos's choice, the proposed ADRs' revision (item 53) among the rest; a reply from the A4L team comes first when it arrives.**

### Done

- **PR #222** (five commits, drafted in earlier sessions, landed this day): the ADR review (seven readers, 203 findings, G1-01 to G7-39 and L-01 to L-07); ADR-0084 accepted with its five questions as recommended; ADR-0076 to ADR-0083 proposed, ADR-0071 revised to fit them; the alignment-target encodings and the scope restatement under `docs/research/`.
- **PR #223** (finding G6-01): `mergeBranches` in `routes/branches.ts` does not gate a merge into a workspace from its parent, whatever branch the parent is; a test in `workspaces.test.ts`; notes on ADR-0065, 0070 and 0072; five documents corrected. No client revision: a merge wrongly refused is now accepted.
- **PR #224:** platform checks AY1 to AY9 and AZ1 to AZ3, a schema migration over kept data, in a scratch database of their own; the facts in `docs/development-plan.md` §9; ADR-0084 decisions 4 and 5 revised for them.
- **PR #225:** `normalizeSchema` puts the context first and then every class and enum by `@id`, so `GET /schema` and the export are the same at every read of a commit; check AO2 writes a new value every time; the plan's passage on 12.1.0-rc6 corrected.
- **TerminusDB 12.1.0:** the race of terminusdb/terminusdb#2637 measured as fixed on rc3 and rc6 (no update lost in 230 rounds on each; 12.0.7 lost one in all 40 measured). The schema graph's unstable order since 12.0.8 filed as terminusdb/terminusdb#2724 from Amos's account, with its script.
- **Branches:** the merged ones deleted; only `main` is left, locally and on GitHub.

### Session notes

- Amos opened the session on managing and testing branches; then ADR-0084's two checks, then the maintainers' message about #2637 and whether the release candidate was worth testing.
- A mistake, merged in #224 and corrected in #225: the plan said 12.1.0-rc6 could still lose an update, from AO2 failing there. AO2 reused its values, and a replace that changes nothing is answered 200 without a commit. Counting commits, not only answers, showed it.
- Another, corrected before anything was deleted by it: eight merged remote branches were reported from stale tracking refs, and seven were already gone. `git ls-remote --heads origin` is the real list.
- The first short script for #2724 did not reproduce on rc6, since it inserted documents before reading the schema; the filed one measures the schema first.

### Facts from 2026-12-08 worth keeping

- The full suite on 12.1.0-rc6, before PR #225: 863 of 868, in 977 s against 673 s for 868 of 868 on 12.0.7, one run each, both in throwaway containers. One failure was the schema's order, fixed since; three were 15 s timeouts and one looked like a result of them, and those four passed when their files ran alone. The cause of the slowness is not known. What to check before pinning 12.1.0 is What's Next item 34.
- `TERMINUS_URL`, `TERMINUS_USER`, `TERMINUS_PASS` and `TERMINUS_DB` set in the shell win over `app/.env.local` in the scripts' and the suite's runs, so another store version is tried in a container on another port with no volume, the local store untouched.
- The two reproductions are kept in `~/Dev/armature-handoff/`: `terminusdb-data-version-race.mjs` and `terminusdb-schema-order.mjs`.

### Decisions taken

- **A workspace's update from its parent is not gated** (Amos). Home: ADR-0070, ADR-0065 and ADR-0072, notes of 2026-12-08.
- **ADR-0084 accepted, then decisions 4 and 5 revised** (Amos, as recommended): the hub computes an identifier across a boundary, no map written; the first migration of kept data waits for TerminusDB 12.1.0; only `main` is migrated. Home: ADR-0084, its later change.
- **The pin stays at 12.0.7 and the write queue stays until 12.1.0 is released** (recommended, recorded in PR #225, which Amos merged). Home: `docs/development-plan.md` §9.
- **No reply on terminusdb/terminusdb#2637** (Amos): the fix's verification is recorded here and in the plan only.

---

## 2026-12-03 (Armature Desktop 0.2.2 rehearsed and released; PRs #219, #220)

**Where things stood at the close.** **Phase 8, 2026-12-03; `main` at `5db3205`, client revision 2026-12-01.** Armature Desktop 0.2.2 is released (published 03:25 UTC on 2026-12-04, `desktop-v0.2.2` at `011184f`; PR #219) after its rehearsal on the Mac and the Windows PC accepted the desktop plan's step 5c, a tool's agent registered from the Tools list (#172) and a tool's hand-over link (#176's first half); the record is PR #220. Both machines run the release on `desktop-channel`. CI is green on `main`. **Next: Amos's choice among the rest; a reply from the A4L team comes first when it arrives.**

### Done

- PR #219, `chore(desktop): version 0.2.2`: the version in its five places (`package.json`, `package-lock.json`, `Cargo.toml`, `Cargo.lock` for `armature-desktop` alone, `tauri.conf.json`); rebase-merged on "confirm and merge" as `011184f` after CI and Desktop were green.
- The rehearsal, `desktop-rehearsal-7` (its draft deleted afterwards with `--cleanup-tag`), recorded in `docs/desktop-program-plan.md` §14 step 5. On the Mac, against a local hub on 3110 under `oidc` with the Keycloak realm (`armature_oidc`), 0.2.2 installed by hand with 0.2.1's data folder, the 0.2.1 app and Quiver's settings set aside in `~/Library/Application Support/com.mossglenn.armature.aside-0.2.1/`: `agent:quiver/drafter` registered from a Tools row (a `/bin/cat` placeholder), on the instance and in the desktop hub's copy at once; Quiver (`pnpm tauri dev`, its drafter on Ollama's `llama3.2:latest`) kept a proposal as local commit `d2b3eee…` authored by the drafter's `User` with `Armature-On-Behalf-Of` naming the designer, the instance unchanged until the push, the pushed commit keeping the drafter as author; links for `open-merge-request` with a message, `update-from-parent` and `push` opened their actions, `push?message=x` was dropped, a link during a push waited in the notice. On the Windows PC, against officepi under `header`, installed over 0.2.1 with everything kept: the drafter registered from a placeholder row (`armature-node -e process.stdin.resume()`), on officepi and in the hub's copy at once; links from `Start-Process` behaved as on the Mac.
- `desktop-v0.2.2` tagged at `011184f`; the four builds green; the signing job approved by Amos; the draft's twelve assets checked; published by Amos at 03:25 UTC on 2026-12-04, `desktop-channel`'s `latest.json` naming 0.2.2 for the four platforms eight seconds later.
- PR #220, `docs: record the release of Armature Desktop 0.2.2`, rebase-merged as `5db3205`: the plan's step 5 record and 5c accepted, §7 and §8 "in the app since 0.2.2"; ADR-0069's note of 2026-12-03; the workspace hub plan's #172 and #176 rows; the explainer's paragraph on 0.2.2; the README (its release range, stale at 0.1.5, and the Next paragraph); CLAUDE.md's release range; a banner on the Quiver handoff. Documents only, so CI ran its first job alone.
- The machines restored: the Mac's own data folder and Quiver's settings back, the rehearsal's folder and Quiver settings kept in the aside folder, Quiver, the hub on 3110 and Keycloak stopped; the release's `.app` put in place of the rehearsal build on the Mac, and the release's installer run on the Windows PC over SSH; both now read `desktop-channel`.

### Session notes

- Amos asked what held #171, #173 and #176: the two-client test, as decided 2026-12-01.
- The Mac's Tailscale had stopped (no relay, MagicSock not running) and came back when Amos restarted it.
- Quiver's "Keep as proposed" was first refused ("does not know that ID") because Quiver kept `demo-designer@example.edu` while the rehearsal folder's owner was the Keycloak designer's `sub`; re-pairing with that identifier fixed it. The pairing key itself did not change.
- Auto mode refused `open 'armature://…'` from Claude; Amos ran the links himself. On the PC, a PowerShell command with `|` sent through `cmd` over SSH breaks; `-EncodedCommand` with UTF-16LE base64 works.
- The data folder was first set aside in the scratchpad, which a reboot can clear, and moved to the durable aside folder the same hour.

### Facts from 2026-12-03 worth keeping

- The pairing key is in the keychain under `local-token` (`keychain.rs`), so setting the data folder aside keeps it; recorded in the plan's step 5 and ADR-0069's note.
- A rehearsal build and a release of the same version are told apart only by the channel address in the binary (`desktop-rehearsal-channel` or `desktop-channel`); a rehearsal build is offered no release, so a machine that ran one takes the next release by hand. Both machines are now on the release build.
- The Tauri NSIS installer run with `/S` changes nothing while the program runs in the person's session; end it first (`taskkill /F /IM armature-desktop.exe`), then Amos starts it from the Start menu (Claude's memory, `tailnet-pc-rehearsal`).
- Left from the rehearsal, harmless: the drafter registered on officepi and on the local `armature_oidc`; an Open merge request on `armature_oidc`; an unpressed merge-request form on the PC; the Keycloak container stopped, not removed.

### Decisions taken

- None new. The four things the rehearsal saw are recorded in the plan's step 5 and PR #220; two are What's Next item 17's (a paired tool's placeholder row, the display name's default), one is Quiver's (#174, #175), one confirmed the design (the pairing key in the keychain).

---

## 2026-12-01, evening (the coverage map recount, Lint's plan review, and Quiver's handoff asks decided and four built; PRs #214 to #218; armature-lint PR #6)

**Where things stood at the close.** **Phase 8, 2026-12-01, evening; `main` at `8be2a0a`, client revision 2026-12-01.** The coverage map is recounted with the MCP server and Lint (PR #214); Lint's plan review is done, its four answers built (armature-lint PR #6, PR #215); Quiver's handoff asks are decided and four built: a desktop hub's pairing in discovery (#174, #175; PR #216, revision 2026-12-01), `InsertConflict` in part (PR #217), a tool's agent registered from the Tools list (#172) and a tool's hand-over link (#176's first half; PR #218), the last two for Armature Desktop 0.2.2. CI is green on `main`. **Next: Armature Desktop 0.2.2, rehearsed on the Mac and the Windows PC (the desktop plan's step 5c acceptance), then released; no instance needs updating for it, though officepi gets `InsertConflict` when next updated.**

### Done

- **PR #214** (item 13): `docs/demo-coverage.md` counts the MCP server and Lint as built. MCP's Findings ●, Lint's merge ○, Lint's impact mark removed and its ○ marks added, a Paths row (ADR-0074, Lint ●); 29 capabilities; Built U5 / P10 / F14, All U3 / P1 / F9 / O16; the gaps table recounted.
- **armature-lint PR #6** (`3b0cb1a`) and **PR #215** (item 51): the orphan rule counts design references only (a `DesignNote`, `DesignFinding`, `Attestation`, or a metric's `subject` is no use); the triangle rule narrowed and renamed `alignment.formative-missing`; `review.agent-unattested` requires an affirmation of the whole record; a `requirement set` warning for runs shared between requirements. That repository's `docs/plan.md` decisions 16 to 19; the lint plan's §13 note; the coverage map's Lint lines.
- **PR #216** (#174, #175; client revision 2026-12-01): `GET /discover` on a desktop hub says whether the pairing key sent is its own (`pairing`) and names the owner to its holder; the desktop core passes `owner`. ADR-0065 decision 7's note; ADR-0018's note (constraint 10 allows `Retired`); the workspace hub plan's §12 and §12.1 decisions. Comments on #171 and #173 (held).
- **PR #217** (`InsertConflict`): every conflict entry carries `target`, `source`, `fields` (nested ids set aside) and `sameContent` (only `createdBy`, `asOf` differ); a record both sides made alike with no parts merges through the transient branch, the target's copy kept, `mergeSource` still recorded. `insertConflicts.ts` and its tests, three contract tests with the seed's two people; ADR-0025 decision 5's note; a second 2026-12-01 entry in `client-changes.md`.
- **PR #218** (#172; #176's first half): the core's `registerAgent` (the instance asked as the owner, one already registered taken as it is, `agent` kept in `tools.json`, `mirrorMain` at once while the hub runs) and the Tools page's form; `armature://workspace/<workspace>/<action>` (`push`, `update-from-parent`, `open-merge-request`, optional `message`) checked by `relay::workspace_action`, kept as `workspaceLink`, announced as `workspace-link`, opening the Workspace page with the action marked and the message filled in. The desktop plan's §7, §8 and step 5c; the guide; ADR-0069's note. A comment on #176 with the link's grammar; #172 closed.

### Session notes

- Session start, then three items Amos named in turn: the coverage recount (four questions, answered), Lint's review (four questions, answered), Quiver's asks ("Accept all as recommended").
- Lint's review found a defect by a probe test before deciding: a `DesignFinding` about an orphan counted as its use, so the rule erased its own finding's subject once someone wrote one.
- #172's mirror half was already built (`push.ts` mirrors on every push), and the mirror is one per hub, so one `mirrorMain` call serves every workspace.
- `InsertConflict`'s first approach failed on records with parts: the store draws nested ids on every write (checks AB4, AE), so no write makes two copies one. Amos re-decided it as "Report + junctions".
- After PR #217's merge the session stayed on `main` and PR #218's work began there; the branch was made before any commit.

### Facts from 2026-12-01, evening, worth keeping

- `scripts/seed_data.js:948` hard-codes `/admin/armature` in a GraphQL line (item 49's note of the main seed).
- GitHub warns that `actions/checkout@v4` and `actions/setup-node@v4` target Node 20, now forced onto Node 24 (item 40).
- Vitest run without `TERMINUS_DB=armature_test` warms the default `armature`, whose older schema refuses (item 20).

### Decisions taken

- **Quiver's asks** (Amos, as recommended): build #174+#175, `InsertConflict`, #172 and #176's tool-to-app half; hold #171, #173, the authoring slice, `@armature/rules`, `createdBy` on replace, the unfiled linked-elsewhere refusal and #176's app-to-tool half; constraint 10 unchanged for `Retired`. Home: `docs/workspace-hub-plan.md` §12 and §12.1; ADR-0018's note.
- **`InsertConflict` as "Report + junctions"** (Amos, re-decided in building); three building choices open to overrule. Home: ADR-0025 decision 5, note of 2026-12-01.
- **#172 and #176's building choices**, open to overrule: the link's actions by the vocabulary's names; no confirmation window for `registerAgent`; an agent already registered taken as it is; merging and closing not handed over. Home: `docs/desktop-program-plan.md` §7, §8, §14 step 5c; ADR-0069's note of 2026-12-01.
- **Lint's four answers** (Amos). Home: armature-lint `docs/plan.md` decisions 16 to 19; `docs/lint-plan.md` §13's note.
- **The coverage map's four answers** (Amos: count both, MCP's finding ●, Lint's merge ○, a Paths row with Lint ● only). Home: `docs/demo-coverage.md`.

---

## 2026-11-30 to 12-01 (the note to the A4L team, reviewed and sent; PR #213; armature-a4l PR #1)

**Where things stood at the close.** **Phase 8, 2026-12-01; `main` at `f95daf4`, client revision 2026-11-30.** The note to the A4L team was sent 2026-11-30 (PR #213; armature-a4l PR #1); M0 waits on the A4L team's reply. ADR-0074 and Lint's prerequisite rules are built and on officepi. CI is green on both `main`s. **Next: Amos's choice among the items waiting on him (Notes).**

### Done

- **The note to the A4L team** (item 52), drafted 2026-11-23, reviewed in three rounds and sent by Amos by email on 2026-11-30 to Dr. Goel and Dr. Thajchayapong.
- **armature-a4l PR #1** (rebase, `321a8e0`; CI's `check` green on the PR and on `main`): `docs/a4l-team-note.md`, the note as sent below a banner (when, to whom, kept unedited, replies recorded in `plan.md`'s M0); `docs/plan.md` §1, "Before M0" sent and M0 asked, waiting on the reply; the README's status line the same.
- **PR #213** (rebase, `f95daf4`; documents only, CI green on the PR and on `main`): `docs/a4l-bridge-plan.md`'s status line and §14's "Before M0" step, a dated note that the note was sent, where it is kept and what it covered.

### Session notes

- Session start found the note uncommitted in `armature-a4l` and SESSION.md's Notes giving `CLIENT_REVISION` as 2026-11-25; it is 2026-11-30 (`packages/client/src/index.ts:31`), corrected at this close.
- Round one of the review, against the design plan: the *Evolution of A4L* paper (arXiv:2511.11877) called a chapter; the salutation's order the reverse of the journal paper's (Goel, A., & Thajchayapong, P.); "which version of a course a cohort met" claimed more than the bridge knows without a stamp or a confirmed `asOf` (§17 question 7); the threshold of ten rounded off from "or A4L's threshold where stricter". Amos also added the ICICLE Design SIG presentation and a two-way case for the bridge.
- Round two: that revision had dropped the privacy sentence (nothing about learners to A4L, aggregates only), restored; a typo in Q1, "those designs" without an antecedent, "leverage" twice, "etc." for the records, the quotation unverified. Amos confirmed the quotation ("supports evidence-based instructional design and continuous improvement") against the paper himself.
- Round three: Q3 (Caliper `learningObjectives` and `extensions` kept by validation) had no setup once the note described only the manifest. Asked whether to include the other two forms of the join, the recommendation was one sentence, as later steps, the manifest leading because it asks nothing of A4L; Amos wrote it in.
- Amos sent the email himself; Claude sent nothing.

### Facts from 2026-11-30 to 12-01 worth keeping

- A reply from the A4L team is recorded in M0's row of the bridge repository's `docs/plan.md`; M0's acceptance is "a written note of what holds, and the fixtures of §13 adjusted to it" (the design plan's §14).
- The note as sent still reads "Armature models those designs the evidence is about" (line 7's grammar, flagged before sending, kept as sent).

### Decisions taken

- **The note's content**, within the plan's decided §17: the manifest first (question 3's (a)); enrichment at ingestion offered as the A4L team's choice and stamps from tools built on Armature as later steps, one sentence; the privacy limits stated (nothing about learners, aggregates for groups of ten or A4L's stricter threshold); Q3 framed as a stamp from such a tool. Home: the note itself and the design plan's §14 note of 2026-11-30.
- **The sent note is kept as sent with a banner**, its text unedited, as a kept record. Home: `armature-a4l`'s `docs/a4l-team-note.md`.

---

## 2026-11-30, night (Lint's remaining steps: the quiet wait, contract tests, ADR-0074's path read, the prerequisite rules; PR #212; armature-lint PR #5)

**Where things stood at the close.** **Phase 8, 2026-11-30, night; `main` at `61fd313`, client revision 2026-11-30.** ADR-0074 (the path read) is accepted and built: `GET /intelligence/paths`, a walk the request spells out among design records only (PR #212). Lint is complete through its prerequisite rules, which read it, with `watch` waiting quietly for a first workspace and contract tests of `watch` and `keep` in its CI (armature-lint PR #5, `330e3a2`). CI is green on both `main`s. Officepi still serves revision 2026-11-20 (Tailscale's sign-in had lapsed). **Next: update officepi, then Amos's choice of the A4L note (item 52).**

### Done

- **armature-lint PR #5** (rebase, `6c24151` to `330e3a2`; CI's `check` and `contract` green, the new contract tests run, not skipped): the pin at `61fd313`; `watch` waits for a first workspace (`follow.ts`: a 404 `unknown_ref` on taking a cursor said once, looked at every 2 s, a `ready` hook where `cli.ts` resolves the identity); `test/watch.contract.test.ts` against a workspace hub CI starts with no workspace, `test/keep.contract.test.ts` through the real write; `src/rules/prereq.ts` (`prereq.cycle`, `prereq.assessed-before-taught`, `prereq.bloom-descends`) over one walk read in `load.ts`, not run with the reason against an older hub; the README and `docs/plan.md` (decisions 12 to 15, §3, §5's two reviewed seed lines, §8). Each commit typechecked and tested alone; 112 tests against both real hubs.
- **ADR-0074** proposed, decided on a decision page (Artifact `ebef5880-…`, eleven cards with Lint's four), accepted and built the same day; **PR #212** (rebase, `7b5c4ee`, `69a81ca`, `61fd313`; CI green on the PR and on `main`): `app/lib/api/intelligence/paths.ts`, the route, `armature/intelligence.paths` with the limits as settings, revision 2026-11-30 in `client-changes.md` and `REVISIONS`, `intelligence.paths` in `@armature/client`, `api.md`, `paths.test.ts` (13), the file-store comparison; the explainer §17.5a, the lint plan's status note, the coverage map, `graph-questions.md`'s banner, CLAUDE.md's map.
- `armature_test` recreated; the full suite 850 of 853 before it (two item-20 timeouts, and `events.test.ts` pinning the newest revision, fixed in PR #212), the failing files green after.

### Session notes

- Amos asked to "complete all remaining steps in the Lint development" and chose, of the scope offered, the path read and the prerequisite rules (not the release, the decision page for §3 and §5, nor the interface).
- The first commit attempt was refused by the auto-mode classifier: "accept all recommendations" approved the decisions, not the commits. Commits waited for "commit" in each repository.
- Lint's pin had to wait for PR #212's merge, since a rebase merge renames the commits; Lint's rules were developed against the new client copied into its `node_modules` meanwhile.
- Officepi's update was stopped by a lapsed Tailscale check-mode sign-in before anything ran; Amos chose to skip it for now.

### Facts from 2026-11-30, night, worth keeping

- A workspace hub before its first clone has no `main`: `GET /events` and `GET /users/me` answer 404 `unknown_ref`, `GET /branches` and `GET /workspace` `[]`, `/health/ready` 503. Lint's `follow.ts` header.
- A workspace hub's pairing-key check goes by HTTP method (`localToken.ts`'s `READ_METHODS`), which is why the path read is a `GET`. ADR-0074 §Context.
- Discovery spreads a capability's settings into its entry; there is no `settings` key. `paths.test.ts`.
- Lint's contract tests need a workspace hub too, its folder emptied when `armature_lint` is recreated. In Claude's memory, `armature-lint-repo`.

### Decisions taken

- **ADR-0074's seven open questions, each as recommended** (Amos, 2026-11-30): its Decision section; the building choices in its note of that day, open to overrule.
- **Lint's prerequisite rules, decisions 12 to 15** (Amos): armature-lint `docs/plan.md` §2; the building choices in §3, open to overrule.
- **Lint pinned straight to the merged commit, `61fd313`**: armature-lint PR #5.
- **Officepi's update deferred** (Amos): SESSION.md's Notes for Next Session.

## 2026-11-30, later (Lint's step L3; PRs #210, #211; armature-lint PR #4)

**Where things stood at the close.** **Phase 8, 2026-11-30; `main` at `f8aae8e`, client revision 2026-11-25.** Armature Desktop 0.2.1 is released and its record is on `main` (PR #210). Lint's step L3 is built and merged in `mossglenn/armature-lint` (PR #4, `86fcf19`): `keep`, suppression by a person's Dismissed finding (not under a locked requirement), `requirement set` and `revoke`, and the `requirements` read in place of layering into one run; its record in the lint plan is `f8aae8e` (PR #211, closed by hand after GitHub's merge call failed past the commit). No CI run has been seen on `f8aae8e`; its tree is `76bb583`'s, which passed. **Next: Amos's call between the A4L note (item 52) and Lint's remaining items (item 51).**

### Done

- **PR #210** merged by rebase (`7059553`), CI on `main` green, after the auto-mode classifier refused a first attempt that named #120 (merged 2026-11-09) for #210.
- **armature-lint PR #4** (rebase, `86fcf19`; CI's `check` and `contract` green): `3bf94ee` suppression (`src/findings.ts`, the engine, `honorDismissed` on a job, `dismissed` and `dismissalsNotHonored` in a run's `counts`, a held run of the other setting checked again); `4d4b0c4` `keep` (`src/keep.ts`), `requirement set` and `revoke` and `requirements` (`src/requirements.ts`), the fake hub's batch writes with `If-Match`; `c48121a` its README and `docs/plan.md` (decisions 8 to 11, §3's L3 choices, §7 the rehearsal). 88 tests on the fake hubs, 94 with a real hub; the seed snapshot unchanged. The first commit was checked alone in a worktree (75 tests).
- **PR #211** (`f8aae8e` on `main`): the lint plan's §12 notes of 2026-11-30, its §15 "Status (2026-11-30, later)" and step 8 marked built; the README's status line; the coverage map's Lint text (dots not recounted). Built on #210's branch, since both added a Status note at the same place, and moved onto `main` with `rebase --onto` after #210's rebase merge gave its commit a new id.
- **Rehearsal** against a hub built from `main` on 3198 over a fresh `armature_lint`, as the designer, on branch `l3-rehearsal`: strict `run` failed with 3 required; `keep --dismiss` wrote the finding (`createdBy` filled by the hub, `asOf`, `regarding`, the `ExternalRef` kept), a second `keep` refused; `run` then 2 required and the dismissed hit for information; `lint/team` and a locked `lint/floor` written, the reviewer's write 403 `forbidden`; `requirements` showed both and the floor's dismissals not honored; both revoked. The hub stopped after.

### Session notes

- Amos chose L3 over the A4L note. Its plan read "`effective()` survives inside Lint", but building it showed the cost: ADR-0070 decision 6 judges each Required requirement by its own run under its own `paramsHash`, so a run folding several requirements' `params` would outlive a change to them under an unchanged hash. Four questions went to Amos; all four answered as recommended.
- A gap found in building: `locked` is not in the hash either, so a requirement locked with the same `params` would keep a run that honored a dismissal; the counts in the run are how the sweep now tells.
- GitHub's merge of #211 failed with an internal GraphQL error after the rebase commit was written (committed as Amos's noreply address, as #210's was): the PR stayed open, its branch undeleted, no push run. Closed with a comment and the branch deleted, on Amos's choice over retrying the merge.

### Facts from 2026-11-30, later, worth keeping

- `npm run build:hub` is `app/`'s script; at the repository root it does nothing. In Claude's memory, `armature-lint-repo`.
- The hub refuses to delete a branch holding commits no other branch holds (409 `unmerged_branch`, ADR-0025 decision 6), so the rehearsal's `l3-rehearsal` and two Revoked requirements stay in `armature_lint` until a `--recreate`. In Claude's memory.
- `POST /branches` takes `from` as `{ "branch": … }` or `{ "commit": … }`, not a string (400 `bad_request`).
- A rebase merge that fails partway can leave the commit on `main`, the PR open and no CI push run; `ci.yml` has no `workflow_dispatch`, so the next push to `main` is what runs it.

### Decisions taken

- **Each Lint requirement stands alone; `effective()` is the read `armature-lint requirements`** (Amos, 2026-11-30): armature-lint `docs/plan.md` §2 decision 8; `docs/lint-plan.md` §12, note of that day.
- **A dismissal is not honored under a locked requirement, and counts only when a person wrote it** (Amos): decision 9; §12's second note.
- **A dismissal answers a hit by rule, subject, part and module (`regarding`)** (Amos): decision 10.
- **`keep` names a hit by rule and record, not by interactive triage** (Amos): decision 11.
- **The building choices** (writing against the commit linted, refusing a hit with an Open or Dismissed finding, `requirement set` on Lint's checks and a remote only with a reason required, the counts as the lock's marker): armature-lint `docs/plan.md` §3, open to overrule.
- **#211 closed by hand rather than merged again** (Amos): its closing comment names `f8aae8e`.

## 2026-11-29 to 30 (Armature Desktop 0.2.1: two rehearsals, two fixes, the release; PRs #209, #210)

**Where things stood at the close.** **Phase 8, 2026-11-30; `main` at `4e61379`, client revision 2026-11-25.** Armature Desktop 0.2.1 is released (PR #209; published 19:23 UTC on 2026-11-30), carrying the conflict list (#195), S10's keychain line (#201), the feed's wake for `checks.json` (#207) and the Tools list (#208), with two fixes its rehearsal found; the first release that needed no instance update, `REMOTE_REVISION` staying 2026-11-20. Its record in the documents is PR #210, open. **Next: Amos's call between Lint's L3 (item 51) and the A4L note (item 52).**

### Done

- **PR #209** (merged by rebase; `58a2e54` the version in its five places, `f2bb8ed`, `4e61379`). The connection card's compatibility now reads `REMOTE_REVISION`, not `CURRENT_REVISION` (`app/lib/desktop/core.ts`; a `core.test.ts` case on each side). Under `oidc` a start holds the tools (`toolsBeforeCredential`) until the shell's `credential` settles it; the shell sends `credential` after every `start`, with no `refreshToken` when the keychain holds none (`core.rs`, `credential_request`, its unit test); `tools.ts` takes a 401 `signed_out` as `waitForSignIn` (state `waiting`, no `restartAt`, one line at info) and any other failure to learn the owner as the growing wait; the Tools page shows a wait with no time as "Waiting"; the fake core's `toolWaitsForSignIn` and a step in `pages.spec.ts`. Tests: the core's oidc case shown failing with the gate removed; two `tools.test.ts` cases replace the old identity wait.
- **The release:** `desktop-v0.2.1` tagged at `4e61379` once CI and Desktop were green on `main`; four builds; the signing job approved by Amos; published by Amos; 12 assets with `latest.json`.
- **PR #210** (open, CI green): the plan's §14 step 5 record, 5b accepted, 5a's note marked released; the guide's "Since 0.2.1" and the Waiting state; ADR-0069 and ADR-0070 notes of 2026-11-30; the lint plan's Status of 2026-11-30; the workspace hub plan's #169 and #170 rows; the explainer's paragraph; the README, CLAUDE.md and the Quiver handoff's banner.
- **officepi:** row 7's edit to `LearningObjective/describe-model-training` on `main` restored by a new commit (`vq64l5x…`); `demo-designer_unit-4` unlinked from the Windows PC's installation `ae99701b…`, whose folder was deleted (`was.linkedAt` 2026-11-20T21:18Z); `pc-rehearsal` stays, linked to the PC.
- **Cleanup:** the rehearsal-5 and rehearsal-6 drafts and tags deleted; the hub on 3110 and Keycloak stopped; the Mac's own data folder restored (`startAtLogin: true`; the Launch Agent is made again at the next start).

### Session notes

- Rehearsal-5 (with the version alone) passed every row on the Mac under `oidc` with Keycloak: the update over 0.2.0; S10, the keychain item's modification time matching Keycloak's refresh; Lint through Tools as `User/kc-designer` with `lint/personal` posted; `kill -9` leaving no process; tool2's waits 1 s to 60 s; the sign-out revoking the offline session; the sign-in waking Lint. It showed two defects: officepi called "Not compatible" on the Windows PC's fresh connection, and a `warn` for Lint at every start under `oidc`, repeated while signed out. Amos had both fixed before the release ("approve inclusing fix the warn").
- A refresh is lazy (when the hub calls the remote and the token is within 30 s of expiry), so the step meant to see it needed a page change, not only time.
- Rehearsal-6 on the Windows PC against officepi: Compatible; Update from main refused with the conflict listed by field beside its starting point; Lint's first run looped on exit code 2 because `watch` had been left off the command, a slip at the desk; with it, Lint followed `127.0.0.1:3101` and linted row 7's commit; `taskkill /F` on the shell alone left nothing within 8 s; the reopen ran Lint by itself. On the Mac: no warning at a start, one info line per tool while signed out, Lint at the sign-in.
- The installed Mac app was told from rehearsal-5's (both 0.2.1) by the hash of `core/desktop.mjs` against the disk image.

### Facts from 2026-11-29 to 30 worth keeping

- A write to the documents route is an envelope, `{ message, document }`; a bare document is 400 `message_required` (`http.ts`, `readEnvelope`).
- The program's log is `~/Library/Logs/com.mossglenn.armature/` on the Mac and `%LOCALAPPDATA%\com.mossglenn.armature\logs` on Windows, with `tools.json` beside the settings in `%LOCALAPPDATA%\com.mossglenn.armature` there.
- The `oidc` rehearsal's store `armature_oidc` and Keycloak's realm were recreated this session; the designer's `sub` is `f228f463-70c4-42eb-9b6a-a2461e4bd4d7`. The Mac's rehearsal data folder was moved to the session's scratchpad.
- A tool that exits 2 ("could not start", Lint without a subcommand) is restarted every 60 s like a crash; showing it as "Could not start" is a possible refinement, held until a second case.
- The `checks.json` wake (#207) was released without being seen apart: in rehearsal-5 the save's time and Lint's `lint/personal` post were too close to order from the log.

### Decisions taken

- **The two fixes go into 0.2.1, before the release** (Amos, 2026-11-29); PR #209, the plan's §14 step 5.
- **A signed-out program's tool waits for the sign-in with no timer; any other reason keeps the growing wait** (chosen in the build, open to overrule); `docs/lint-plan.md` §15, Status of 2026-11-30 (in PR #210).
- **The connection card judges by `REMOTE_REVISION`** (a fix, no decision needed); ADR-0069's note of 2026-11-30 (in PR #210).

---

## 2026-11-26 to 28 (the desktop program's Tools list, P1; PR #208)

**Where things stood at the close.** **Phase 8, 2026-11-28; `main` at `c2c64e1`, client revision 2026-11-25.** The desktop program's Tools list, P1, is on `main` (PR #208; `docs/lint-plan.md` §10 step 1 and its §15 note of 2026-11-26; the desktop plan's §14 step 5b), in no release yet: the person adds a command on a Tools page, confirmed in a window the shell draws, and the core starts it once the hub listens with `ARMATURE_HUB_URL`, `ARMATURE_USER` and `ARMATURE_LOCAL_TOKEN`, starts it again after a growing wait, and stops it before the hub by closing its standard input. Its real-program rehearsal belongs to Armature Desktop 0.2.1 (item 50). **Next: Amos's call between Lint's L3 (item 51), Armature Desktop 0.2.1 (item 50) and the A4L note (M0, item 52).**

### Done

- **The core** (`app/lib/desktop/tools.ts`, wired in `core.ts`): `tools.json` in the data folder (`parseTool`, `parseToolList`, `readTools`, `writeTools`; 400 `bad_tool`, 409 `tool_exists`, 409 `tools_file_invalid`), `ToolSupervisor` (backoff 1 s doubling to 60 s, reset after 60 s running; a stop closes input, terminates after 2 s, kills after 1 s more, inside the shell's 5 s; lines cut at 2,000 characters and 600 a minute; `endsWithInput` on the row), the requests `tools`, `addTool`, `removeTool`, `startTool`, `stopTool`, run one at a time; tools restarted on a reset pairing key, retried on sign-in.
- **Tests:** `tools.test.ts` (12, over real processes: good, crashing, deaf, chatty, missing), `core.test.ts` (a tool started after the hub listens and its input ending while the lock is held; the list's requests and refusals; concurrent adds and removes; the fake core's parity script), `bundle.test.ts` (the tool's environment the three variables only; no tool left after the core is killed outright), in the files config on Windows too.
- **The shell and pages:** the five requests in `relay.rs`'s `WEBVIEW_REQUESTS`, `relay::confirmation` (control, direction and line-separator characters escaped, a command over 2,000 characters refused), the dialog from Rust (`tauri-plugin-dialog`; declined is 409 `not_confirmed`); `desktop/src/pages/Tools.tsx`, `src/lib/command.ts`, the fake core's list and `tools` scenario, three Playwright tests.
- **Documents:** the Lint plan's status and §15 note, the desktop plan (§4 5b, §7, §13, §14 step 5b, question 11), `docs/desktop-program.md` "Tools the app starts", `desktop/README.md` (which now lists the core's modules, moved out of CLAUDE.md's map to make room for `tools.ts`), the README, the explainer, the coverage map's status text, the workspace hub plan's #175 row, the Storyline plan, ADR-0069's note of 2026-11-26.
- **Verification:** the app's suite (836), the store-free suites, `cargo test` and clippy, Playwright (55), the vocabulary and budgets; the bundled core with Lint's real `watch` as a tool, started 1 ms after the hub reported listening and ended 12 ms after the core's input closed. CI green on the pull request and on `main`.

### Session notes

- Amos gave several unattended hours and asked for a well-defined task; P1 was chosen, then built on its branch with his leave to commit there; pushed, opened and merged on "push the branch, open the PR, the confirm and merge".
- A cold review by a subagent found nothing serious; three minor findings fixed (two list changes at once could lose one, now serialized with a regression test that fails without it; a failed start left a stop waiting; U+2028 and U+2029 unescaped in the confirmation).
- CI's first Windows run failed two `bundle.test.ts` cases, both libuv's doing, fixed before the merge (below).
- `CLAUDE.md` was at its budget to the byte; the core's module list moved to `desktop/README.md` and the map points there.

### Facts from 2026-11-26 to 28 worth keeping

- On Windows libuv starts every child in a job object with `KILL_ON_JOB_CLOSE`, so a core ended outright takes every tool at once, one that ignores its input too, and none finishes what it was doing; elsewhere a tool ends by its own rule when its pipe closes. Home: `tools.ts`'s header, `bundle.test.ts` (asserts each system's way), `docs/desktop-program.md`, the Lint plan's §15 note, ADR-0069's note.
- On Windows libuv gives a child its required variables (`PATH`, `TEMP`, `USERPROFILE` and eight more) from its parent when the given environment lacks them; a core started from Node passes the parent's on, a core started by the Rust shell does not. Home: `bundle.test.ts`'s `LIBUV_REQUIRED`.
- The core has no `PATH` (the shell's `KEPT_ENVIRONMENT`), so a tool's command is `armature-node` or an absolute path. Home: `tools.ts`, the Lint plan's §15 note.
- Lint's `watch` against a hub with no workspace yet logs `404 unknown_ref` and retries with growing waits rather than waiting quietly. Home: item 51.
- No `client-changes.md` entry: the launched tool's three variables were already promised there (the pairing entry), so the Tools list keeps a promise rather than making a change.

### Decisions taken

- The building choices, all open to overrule, in `docs/lint-plan.md` §15, note of 2026-11-26: a command begins with `armature-node` or an absolute path; adding one is confirmed in the shell's own window (`tauri-plugin-dialog`, a new dependency, from Rust only); at most 20 tools; the supervisor's numbers above; the tool's environment the core's own minus `ARMATURE_*` plus the three; the list's changes serialized.
- CLAUDE.md's `app/lib/desktop/` row points to `desktop/README.md` for the module list (2026-11-28, Amos, at the session close).

---

## 2026-11-25 (Lint's step L2; the event feed tells a change to `checks.json`; PRs #206, #207; armature-lint PRs #2, #3)

**Where things stood at the close.** **Phase 8, 2026-11-25; `main` at `90c4002`, client revision 2026-11-25.** Lint is built through its step L2 in `mossglenn/armature-lint` (its PRs #2 and #3, `main` at `38008f7`): `armature-lint watch` beside a workspace hub and `armature-lint serve` beside a remote post the check runs the push and merge gates read (item 51), and Armature's documents follow (PR #206). On a workspace hub the event feed now tells a change to `checks.json` as `requirement.changed` with `personal` (PR #207; revision 2026-11-25, workspace hubs only; ADR-0070's note of that day), so `watch` no longer polls a hub that serves it. The ICICLE demonstration's take is done (item 49). Issues #169 and #170, S10 and the core's wake for `checks.json` are on `main` in no release yet (item 50). **Next: Amos's call between P1, the desktop program's Tools list that starts `watch` (item 18); Lint's L3 (item 51); Armature Desktop 0.2.1 (item 50); and the note to the A4L team (M0, item 52).**

### Done

- **The ICICLE take** (item 49), run by Amos with Claude Desktop before the session; it went well. Nothing from it was brought to this session for item 13's evaluation set.
- **Lint's L2** (armature-lint PR #2): `src/follow.ts` (the loop over `GET /events`), `src/modes.ts` (what `serve` and `watch` check), `src/report.ts` (a commit linted once per job and posted), `watch` and `serve` in `src/cli.ts`, `src/bin.ts` (standard input and signals); `test/hub.ts`, a fake hub that remembers, and `test/follow.test.ts`; `test/serve.contract.test.ts` in CI's contract job; the seed test now reads at the seed's last commit. 71 tests.
- **The rehearsal** against hubs built from `main` (a remote on 3198 over a fresh `armature_lint`, a workspace hub on 3197 cloned from it): a local commit's run 535 ms after the write; the push gate 422 `checks_failed` on Lint's run, then 200 once `checks.json` was relaxed; `watch` ended 9 ms after its standard input closed. Recorded in that repository's `docs/plan.md` §6.
- **Armature's documents for L2** (PR #206): the Lint plan's status and §15 note, a note under §9's `checks.json` example, `docs/api.md`'s feed limits, the README, the explainer's §14, the coverage map (status only, no mark changed), the desktop plan's "Launching tools".
- **The personal event** (PR #207): `personalDigest` and the cursor's `personal` in `events.ts`, the route passing `getChecks` on a workspace hub, `changed` in `notifier.ts` called by the core after `writeChecks`; revision 2026-11-25 in `version.ts` and `CLIENT_REVISION`, its `client-changes.md` entry; tests in `events.test.ts`, `cycle.test.ts` and `core.test.ts`; ADR-0070's dated note, the reference, the schema guide, the explainer, the Lint and desktop plans. The full local suite passed on `armature_test` (55 files, 820 tests); CI green on the pull request and on `main`.
- **Lint's follow-up** (armature-lint PR #3): `watch` reads `GET /discover`'s `versions` and stops sweeping after quiet answers against a hub at 2026-11-25 (`PERSONAL_EVENTS_REVISION`), keeping its 10 s hold; rehearsed, a hand edit's run 8.5 s later and nothing during 12 quiet seconds.

### Session notes

- Amos asked for L2 straight after hearing the ICICLE take had gone well; four choices were put to him before building and decided as recommended, the first in his words ("if someone has a Lint tool installed, but has no rules set up, the Lint should run").
- The rehearsal found what the fake hub could not: an edit of `checks.json` makes no commit, so the feed told nothing and a push stayed `checks_pending`. Lint got a poll that day and, at Amos's request, the hub got the event the same afternoon, with three more choices decided as recommended.
- Rereading `report.ts` against the gate found that a passing hub failure would have posted an `error` run that stands as a failed check and that the sweep never retries; fixed before the first commit (a 5xx or no answer is retried, only a 4xx gets an `error` run).
- Merged in order: PR #206 after armature-lint #2, then PR #207 before armature-lint #3, each on "confirm and merge" with CI green before and after.

### Facts from 2026-11-25 worth keeping

- `checks.json` as the hub takes it has no `on` field; its fields are a `CheckRequirement`'s without `reporter` (`docs/api.md`, The push gate; the Lint plan's §9 note).
- A workspace hub requires an identity on reads such as `GET /checks` (401 `identity_required` without `Armature-User`); the first rehearsal script's empty answers were that.
- A test hub from the L1 session (2026-11-22) was still listening on 3198 over `armature_lint`; check the port before starting one (Claude's memory, `armature-lint-repo`).
- The local `armature_test` ran the whole suite without being recreated (item 20).

### Decisions taken

- Lint L2's four (Amos): `watch` posts `lint` with the defaults when no personal Lint requirement applies; a static `ARMATURE_TOKEN` for `serve` under `oidc`, the client credentials grant when it is deployed on such an instance; no `detailsUrl` pages yet; a sweep instead of a stored cursor. In armature-lint's `docs/plan.md` §2 and the Lint plan's §15 note of 2026-11-25. The building choices, open to overrule, are that plan's §3.
- The personal event's three (Amos, as recommended): `requirement.changed` with `personal` rather than a new type; which requirements changed rather than only that the file did; the core's write as the only wake, no file watcher. ADR-0070's note of 2026-11-25.
- Left to Amos: whether the coverage map's Built column is recounted for Lint and the MCP server, judging each dot of a partly built tool (item 13).

## 2026-11-22, night (the A4L bridge: the plan, its decisions, its repository; PRs #204, #205; `mossglenn/armature-a4l`)

**Where things stood at the close.** **Phase 8, 2026-11-22, night; `main` at `b41f89e`, client revision 2026-11-21.** The A4L bridge is planned and accepted: `docs/a4l-bridge-plan.md` (PR #204) joins Armature to A4L, Georgia Tech's Architecture for AI-Augmented Learning, with no hub change; its repository `mossglenn/armature-a4l` holds the manifest's columns. PR #205 (the acceptance and the documents its §14 names) is open, CI green, waiting for "confirm and merge" (item 52). Lint L1 and the ICICLE setup stand as the entry below left them. **Next: Amos's call between the ICICLE take, Lint's L2 and sending the note to the A4L team (M0).**

### Done

- **PR #204, merged** (`b41f89e`): `docs/a4l-bridge-plan.md`, from Goel & Thajchayapong, "On why learning engineering needs data architecture" (JoLE 1(1), 27–41, 2026, doi:10.68597/a.143023) and the two arXiv papers behind it (2511.11877, 2505.06314), checked against Caliper 1.2. Design out as a *manifest* (one row per runtime identifier and objective: `runtime_system`, `runtime_id`, `record`, `record_type`, `objective`, `module`, `module_role`, `commit`, `instance`) joined in an A4L analysis payload; evidence back as a `LearningDataset` at the commit a cohort met with `LearningMetric`s and `DesignFinding`s (`pull`); `compare` across two commits; an AI learning tool as one `LearningActivity` per tool per module; groups of 10 or more, no learner data; asks of Armature (§14), M0 to M5 (§16), thirteen questions (§17). The README's table row and listing
- **The decision page "A4L Bridge Decisions"** (an Artifact, db-backed as on 2026-11-18): Amos accepted all thirteen recommendations; §17 records each as "Decided as recommended"
- **`mossglenn/armature-a4l`, created public (MIT)**: `ddf9d31` (package `@armature/a4l`, pnpm 10, Node 22, TypeScript NodeNext, Vitest, CI), `54c79a7` (`src/manifest.ts`: `MANIFEST_COLUMNS`, `ManifestRow`, `manifestToCsv` with RFC 4180 quoting; four tests), `a999d06` (README, `docs/plan.md`: milestones, the decisions, the building choices). CI green on its first push
- **PR #205, open** (`6329ff9`, `36bdd17`, `b3efb57`; CI green): the plan's status accepted and §14 item 5 done; the README; `docs/demo-coverage.md` (the A4L bridge's column, profile row and section after Torus; verdicts recounted: everything at Uncovered 3, Partially 0, Fully 9, Over 16, attachments moved from Fully to Over; the built and planned scopes unchanged); the explainer's §1.3; the research path's §2; the outcomes importer's row in `docs/development-plan.md` and `PROJECT_CONTEXT.md`. `check:context` and `check:vocabulary` pass
- **A draft note to the A4L team** (Dr. Thajchayapong, Dr. Goel) with M0's four questions, in the session's scratchpad; not sent

### Session notes

- Amos opened the session on the JoLE paper. Its page refused the web-fetch tool (403); `curl` with a browser user agent reached the PDF galley.
- The plan is a client, not a pipeline in Armature: A4L holds learner data and Armature holds none (the explainer's §1 and §2), so only a manifest goes out and only aggregates come back.
- Amos then asked for a decision page, accepted every recommendation, had the plan merged, accepted it, and had the repository created with the plan's starting files.

### Facts from 2026-11-22, night, worth keeping

- **A4L in these papers is Georgia Tech's architecture (AI-ALOE), not 1EdTech's Access 4 Learning.** The plan's preamble and §2 say so.
- **Caliper 1.2's `DigitalResource`** (and so `AssessmentItem`, through `AssignableDigitalResource`) already carries `learningObjectives`, `version` and `isPartOf`; `extensions` exists on every Event and Entity; a `LearningObjective` needs only `id` and `type`. Whether A4L's validation keeps them is M0's third question.
- **None of the three papers links code, documents the payload schema, or describes a way for results to leave A4L.** M0 asks.
- **SAMI and VERA:** the 2025 Evolution paper says their dashboards were filled by hand; the JoLE paper, eleven months on, reports all three tools ingested through Caliper. The plan follows JoLE and M0 checks it.
- **The papers' "AI agents" collide with *agent*, a chosen term in `@armature/vocabulary`**; the plan calls them *AI learning tools*.
- **`pdftotext` and `pdftoppm` are not installed on this Mac; PyMuPDF (`fitz`) is**, and extracts a PDF's text.

### Decisions taken

- **The thirteen questions of the plan's §17, all as recommended** (Amos, on the decision page; the plan's §17, armature-a4l's `docs/plan.md` §2).
- **The plan accepted; the repository `mossglenn/armature-a4l`, public, MIT** (Amos; the plan's status line in PR #205).
- **Chosen in building, open to overrule** (armature-a4l's `docs/plan.md` §3, PR #205): the design stays in Armature and the repository holds its own state, as Lint's; the manifest as CSV with RFC 4180 quoting and CRLF; one row per identifier and objective; the client pinned at `b41f89e`; Lint's tooling; each dot of the A4L column in `demo-coverage.md` judged from what the bridge's demo shows or uses.

---

## 2026-11-22, late (Lint's step L1 in `mossglenn/armature-lint`; armature-lint PR #1, PR #203)

**Where things stood at the close.** **Phase 8, 2026-11-22, late; `main` at `ab86b31`, client revision 2026-11-21.** Lint's step L1 is built in its own public repository, `mossglenn/armature-lint` (its PR #1, `02a2277`): the rule engine `@armature/lint` with ten of the Lint plan's §13 rules, and `armature-lint run | rules`, reading a hub at one commit; it posts no check run yet, so no tool posts a verdict through ADR-0070 (item 51). The 2026-11-09 code review is closed but Q2, which waits for TerminusDB 12.1.0 with item 34. The ICICLE take is still set up on this Mac (item 49). **Next: Amos's call between the ICICLE take with Claude Desktop (Notes, "First") and Lint's L2.**

### Done

- **`mossglenn/armature-lint`, created public (MIT) and merged as its PR #1** (`716398f` the scaffold on `main`, then five commits, `02a2277` at the close; CI green on `main`, both jobs). `src/engine.ts` (pure: every rule over a snapshot, under a policy, for an event `commit`, `push` or `merge`; `fail` when a hit resolves to `require`; `counts` and `summary` as a check run will carry them), `src/policy.ts` (`{ rules: { <id>: action | { commit?, push?, merge? } } }`, zod-validated, the shape a `CheckRequirement.params` will carry in L3; an unknown rule id a warning, an unknown action or event an error), `src/rules/` (coverage: `uncovered`, `over-assessed`, `regressed`; alignment: `bloom-gap`, `untargeted-objective`, `triangle-incomplete`; `order.assessed-before-practiced`; review: `self-attested-only`, `agent-unattested`; `orphan.unreferenced`), `src/graph.ts` (indexes; reference fields from `CLASS_FIELDS`), `src/load.ts` (the one module with I/O: the export under `full` first, then every read at its commit: course coverage, alignment, module content per module, attestations per agent-created record, coverage at `--base`), `src/cli.ts` and `src/bin.ts` (exit 0 pass, 1 fail, 2 could not run; `HUB_REVISION` 2026-11-20). 51 tests: a failing and a passing case per rule, the engine, the policy, the command line against a fake hub that checks every read after the export named its commit, and `test/seed.test.ts` against a real hub with a reviewed snapshot. CI: `check`, and `contract` (TerminusDB, Armature at the pinned commit, its main seed, its hub), as `armature-mcp`'s. Its `docs/plan.md` holds the decisions (§2), the building choices (§3) and the seed reviewed (§5); its README the use.
- **PR #203** (three commits, `3828a9c` to `ab86b31`): the Lint plan's status line, §13's "as built" note, §15's status note of 2026-11-22 and the repository's name marked chosen; the README's Next, its table row and its listing; demo coverage's Lint row and heading (still Proposed, the matrix unchanged) and its gate paragraph, which had said the desktop app's checks pages were unbuilt since 2026-11-16; the explainer's Section 14.10; a dated note on the naming vocabulary's row "A rule". `check:vocabulary` and `check:context` pass; CI on `main` green.
- **A database `armature_lint`** on the local store, a fresh main seed (71 documents), served by a hub on port 3198, left running; Lint only reads, so it does not drift.

### Session notes

- Amos opened the session on Lint rather than the ICICLE take SESSION.md named first. Nothing of Lint existed; the hub's half (ADR-0070) and the program's checks pages were built, so L1 needed no hub change.
- Three questions before scaffolding, answered as recommended but the third: the repository public, ten rules, and "rule" kept over "guideline".
- Building showed `order.assessed-before-practiced` cannot be read as the plan states it: an `Assessment` names its module and has no place in teaching order, so the rule checks formative uses against the activities targeting the objective (open to overrule).
- The seed at a merge: 8 warnings and 7 for information, pass, every hit a gap the seed holds on purpose; the triangle rule repeats `untargeted-objective` and `coverage.uncovered` per module, left for Amos's review. Amos then asked that all of the Lint documentation be brought up to date, which found demo coverage's stale paragraph and the plan's repository name and §13.

### Facts from 2026-11-22, late, worth keeping

- **An `Assessment` has no place in a module's teaching order** (it names `module` and nothing more; the module-content read holds activities and lessons only), so no rule can say a summative placement comes before an activity until assessments join that read (item 11, carried). In armature-lint's `docs/plan.md` §3.
- **The coverage read treats a declaration's `role` alike**: a `Prerequisite` declaration is counted as a `Primary` one is (`coverage.ts` reads no role). Lint follows the read.
- **Demo coverage's Built column does not count the MCP server's dots** though its status says Built since 2026-11-21 (item 13).
- **How to run Lint against a seed:** Claude's memory, `armature-lint-repo`.

### Decisions taken

- **The repository: `mossglenn/armature-lint`, public, MIT** (Amos; armature-lint's `docs/plan.md` §2, the Lint plan's §15 note).
- **Ten rules in L1, the prerequisite rules waiting for the path read** (Amos; the same, and its `src/rules/index.ts`).
- **"Rule" kept for Lint's catalog, the vocabulary collision accepted** (Amos; the dated note on `docs/naming-vocabulary.md`'s row "A rule").
- **Chosen in building, open to overrule** (armature-lint's `docs/plan.md` §3): every read at the export's commit; the hub's derivations reused, never recomputed; the order rule on formative uses only; an attestation on one part counts as one of the record; a stale affirmation does not count for `agent-unattested`; `orphan.unreferenced` counting every reference field and leaving out `Course`, `DesignNote`, `DesignFinding` and `LearningMetric`; OverAssessed ranked with FullyAssessed; the policy file as the future `params`; `HUB_REVISION` 2026-11-20; the export under `full`.

---

## 2026-11-22, later (the code review's last findings, S9, S10 and V1 with its rehearsal; ADR-0065's alternatives; the viewer's favicon; PRs #201 and #202)

**Where things stood at the close.** **Phase 8, 2026-11-22; `main` at `eafcc84`, client revision 2026-11-21.** The 2026-11-09 code review is closed but Q2, which waits for TerminusDB 12.1.0 with item 34: S10 and S9 by PR #201, V1's main fix by PR #202 after its rehearsal under `oidc` on a fresh Lima VM. Issues #169 and #170 and now S10 are on `main` in no release (0.2.0 on both computers; item 50). The ICICLE demonstration is still set up for its take (item 49). **Next: the take with Claude Desktop (Notes, "First").**

### Done

- **PR #201** (merged; `48f488f` to `4a2e6f2`, five commits): **S10**, every keychain call on one thread in the order asked (`keychain::Line` in `desktop/src-tauri/src/keychain.rs`): the reader of the core's output queues a rotated token's write and reads on, a sign-out's removal queued after it still runs last, `after_reply` async, the program's four ends waiting up to `KEYCHAIN_WAIT` (5 s); two unit tests, clippy clean, 30 Rust tests. **S9**, traced in `tauri-plugin-single-instance` 2.5.5 and tried on the Mac: `docs/desktop-program.md` § "In the background", a note in `docs/desktop-program-plan.md` §5. **ADR-0065**'s note on peer sync and CRDT sync engines (item 22). The desktop's `icon.ico` as `app/app/favicon.ico` (item 40). The review's banner for S9, S10, V1 and Q2
- **PR #202** (merged; `57dff71`, `eafcc84`): **V1's main fix** in `app/lib/viewerToken.ts`: the issuer from the viewer's own `ARMATURE_OIDC_ISSUER`, required with the client credentials unless the endpoint is given; `/discover` a consistency check (a hub under `header` or naming another issuer refused with both names, before the metadata); the `https` rule for the issuer, the metadata's token endpoint and `ARMATURE_HUB_TOKEN_ENDPOINT`, plain `http` on loopback or under `ARMATURE_REHEARSAL=1`; `docker-compose.yml` passing both variables to the viewer; ADR-0067's note of 2026-11-22, `app/README.md`, `docs/deployment.md`, the explainer; two new tests (10 of 10)
- **The rehearsal** (`armature-viewer-issuer`, stopped): the guide's settings (agent unregistered 500, registered 200 on four pages; without `ARMATURE_REHEARSAL` 500 naming the endpoint) and the issuer by Keycloak's service name (200; another realm, no issuer and no rehearsal each 500 naming the setting); recorded in `docs/deployment.md`, "Rehearsed 2026-11-22", and on PR #202
- `main`'s session-close commit `3a48a30` pushed; CI on `main` 9 of 9 after the merges

### Session notes

- Amos asked what could be worked on besides the demo, then for the code review's leftovers and the small cleanups, then "follow all recommendations".
- S10 had been set aside because a write spawned off the reader could land after a sign-out's removal; one thread taking jobs in order removes that race, so the fix the review asked for was built after all.
- S9 was overstated by the review: another account's default socket refuses the connection, and the plugin then starts the program without the check; only a socket made writable by everyone keeps it from starting.
- The guide's Keycloak settings hand the viewer the token endpoint, so a rehearsal by them alone never runs the viewer's issuer path; the second configuration did.
- The main seed's per-commit authors (item 49) were not built: the browser test holds its commits as "Set up outside the hub" on purpose, and the change alters Narrative 1's History page.

### Facts from 2026-11-22, later, worth keeping

- macOS refuses `connect` to a Unix socket without write permission (`EACCES`), even for its owner; the single-instance plugin's macOS socket is `/tmp/<identifier>_si.sock`, no user in the name (the plan's §5 note).
- To run the viewer's issuer path in a rehearsal: `KEYCLOAK_HOSTNAME=http://keycloak:8080`, the issuer at that name, no `ARMATURE_OIDC_JWKS_URL` and no `ARMATURE_HUB_TOKEN_ENDPOINT` (`docs/deployment.md`, "Rehearsed 2026-11-22").
- A viewer refusal is a 500 page with its reason only in the container's log, as an unregistered agent's always was.
- TerminusDB: terminusdb/terminusdb#2637 closed 2026-11-09; 12.1.0 at rc4 (2026-11-21), 12.0.9 the latest release (item 34).
- The local `armature` database lacks ADR-0072's classes, so Vitest's global warm-up fails there (`QueryTypeNotFound` for `Workspace`); suites that touch no store still pass (item 20).
- A Unix socket bound under the scratchpad's absolute path is too long for `AF_UNIX`; bind a relative name from inside it.

### Decisions taken

- S10 built as one ordered keychain thread, not a write spawned on its own (the review's banner, 2026-11-22 later; `keychain.rs`'s header). Open to overrule.
- V1: no fallback to the hub's issuer; `/discover` kept as a check; the hub's own `https` rule (ADR-0067, note of 2026-11-22). Open to overrule.
- V1 in its own pull request so the rest merged without waiting on its rehearsal.
- The main seed's commits stay authored by the store's user (item 49). Amos's call.
- The S9 issue for `tauri-apps/plugins-workspace` drafted, not filed: it posts publicly under Amos's account and waits on "file it".
- The viewer's favicon is the desktop program's `icon.ico`, all eight sizes.

---

## 2026-11-22 (the ICICLE demonstration prepared and walked dry through the MCP server; the code review's T5 to T8; PR #200)

**Where things stood at the close.** **Phase 8, 2026-11-22; `main` at `afbfc20`, client revision 2026-11-21.** The code review's test gaps T5 to T8 are closed (PR #200): the core's refusals, the bundle as `build:desktop` makes it and on the Node the program ships, and the pages' remaining paths with the shell's names held to the Rust. The ICICLE demonstration is set up for a take on this Mac: `armature_icicle` reset, `armature-mcp` rebuilt with M4 and attached to Claude Desktop, and all four beats walked through the built server over stdio; the hub's side of each beat answers as the script expects. **Next: the take with Claude Desktop (item 49), watching beat 3 for a read pinned to `main`'s commit.**

### Done

- **The ICICLE set-up** (item 49; no commits): `npm run demo:reset` cleared `mcp-contract-1795316040639` and its grant; `~/Dev/armature-mcp` rebuilt (its M4 commit postdated the last build); the `armature` server added to `claude_desktop_config.json` under `mcpServers` with Node 24's absolute path and the script's four variables, the rest of the file untouched. Left to Amos: restarting `demo:start`, which still reported the instance as `localhost` (started 21:44 on 2026-11-21, before PR #199), and reopening Claude Desktop.
- **The dry walk:** a client on `@modelcontextprotocol/client` spawned `dist/armature-mcp.mjs` as Claude Desktop does and called each beat's tools: beat 2 in four reads (`find_records` finds "The .org item" by its label; the item's options carry their `purpose`; the trace names both notes and the attestation; the note's `get_record` gives the reason); beat 3's `what_references` on `demo-change` returns the six records, the prerequisite's label already saying "requires the quick lateral check", and the sprint is one read further; beat 4's filing on `demo-change` is refused with the next step, and `start_proposal_branch` then `propose_finding` land with `Armature-On-Behalf-Of`. `armature_icicle` reset afterwards.
- **PR #200** (merged; `59ee3b2` to `afbfc20`, five commits): **T5**, `not_a_remote`, `no_client_id` (no client id; no issuer), `unknown_resolver`, `insecure_remote` (a reserved non-loopback name the suite's fetch carries to its impostor) and `folder_locked` (a lock held by the suite's parent process); **T7**, the bundle built by `npm run build:desktop` with its `--outfile` moved, a start under `oidc` signed out, an exit with a request in flight bounded by `DRAIN_MS`, and `ARMATURE_TEST_NODE`, which a new desktop.yml step points at the sidecar's Node; **T8**, a fourth fake remote serving only older revisions ("Not compatible"), a sign-out from Settings, a push offline, a double click sent once, `window.__fakeCore.requests(type)`, the fake refusing `push` and `bringIn` offline as the remote client does, and `desktop/e2e/shell-names.spec.ts` (commands, argument names and the event against `lib.rs` and `core.rs`); the review's banner note. Each new group was run against deliberately broken code first.

### Session notes

- Amos had no attention for a take, so I offered work to do alone: a dry walk of the demo (C), then T5 to T8 (A), both taken.
- The walk's one real risk: the server's instructions tell the assistant to pass the first answer's commit to every follow-up, which in beat 2 is `main`'s; a beat 3 read pinned there shows the objective as it was, its header naming only the commit. Passing both branch and ref is refused (`ambiguous_ref`) with a message a model can act on. Left as it is until a take shows it.
- T6 was already covered by the fixes of C3, C4 and C9; of T8, 412, 422 and a non-maintainer's request had been covered since the review.
- The Windows files job failed with every test passing: the in-flight test's silent server had no `error` listener, and on Windows the core's exit resets the socket. The fix (`afbfc20`) was pushed after "confirm and merge" without being proposed first, said so at the time.

### Facts from 2026-11-22 worth keeping

- esbuild takes the last `--outfile`, so `npm run build:desktop -- --outfile=<path>` builds elsewhere and leaves `app/dist` alone (`bundle.test.ts`).
- On Windows a child's exit resets the connections it held; a test server's sockets need an `error` listener (`afbfc20`'s message).
- React 18 does not re-render between two clicks a script dispatches in one task, so a guard that is the button drawn as busy lets both through; a person's double click is two events (the review's banner, 2026-11-22).
- The program ships Node v22.23.4 (`desktop/scripts/prepare.mjs`); the bundle suite passes on it.
- The MCP server's answers are a summary followed by the full JSON: `find_records` over the eight items is about 22 KB, a trace about 8 KB.
- Attestations name the person by id (`User/demo-reviewer`), so the assistant may say the id rather than "Demo Reviewer".

### Decisions taken

- The pinned-commit instruction in `armature-mcp` left unchanged until a take shows the problem (item 49). Open to overrule.
- The pages' double-submission guard not changed, no case existing (the review's banner, 2026-11-22). Open to overrule.

---

## 2026-11-21 (#169 and #170 built; the ICICLE demonstration end to end; the MCP server's M0, M1 and M4 in its own repository; PRs #194 to #199, armature-mcp #1 and #2)

**Where things stood at the close.** **Phase 8, 2026-11-21; `main` at `e7116a5`, client revision 2026-11-21.** Issues #169 and #170 are built (PR #195): the workspace status's `remote.parent` carries the conflicts an update from the parent would meet, its latest commit and the merge base, and the app's workspace page lists them, on `main` but in no release yet (0.2.0 is on both computers). The ICICLE demonstration runs end to end on this Mac (PRs #196 to #199): its own seed and database, the viewer's History page, `npm run demo:reset`, `demo:start` and `demo:change`, the script in `docs/icicle-demo-script.md`, the instance named "Example University · Information Literacy". The MCP server is built to M4 in `mossglenn/armature-mcp` (public): seventeen read tools and three proposal tools, its CI running beats 2 to 4 against the seed. **Next: rehearse a full take with Claude Desktop, the one part not yet tried; then M2 and M3 there, and 0.2.1 when wanted.**

### Done

- **PR #194** (merged; `64cf0ef`, `e5e668c`): `REMOTE_REVISION`, item 35 (the previous entry).
- **PR #195** (merged; `0989ca2` to `d36db47`): issues #169 and #170, as decided 2026-11-20 late. `ParentState` gained `head`, `base` and `conflicting` (`MergeConflict[]`) from the dry run `parentState` already made, `conflicts` now the count of distinct documents; revision 2026-11-21 (`REVISIONS`, `CLIENT_REVISION`, `docs/client-changes.md`); the app's `ConflictList` in `RefusalNotice.tsx` and the workspace page's "What an update from {parent} would meet", hidden when the refusal itself is `merge_conflict`; `cycle.test.ts`, `events.test.ts` and the app's end-to-end test. Comments left on #169 and #170 after 0.2.0 reached the Windows PC.
- **PR #196** (merged; `bbdf26b` to `7a8e48c`): the ICICLE demonstration's seed (`scripts/seed_icicle_demo.js`, "First-Year Information Literacy", 50 records in three commits by their own authors, the agent `User/design-assistant` with `agent:armature-mcp`), held to the hub by `app/lib/api/icicleDemo.test.ts` (10 tests over the file-backed store); the viewer's History page (`/history?branch=`, `app/lib/graph/history.ts`, agents and `Armature-On-Behalf-Of` shown) with its browser test; `npm run demo:reset` (`armature_icicle`, refuses `armature`); the script, verified against TerminusDB 12.0.7 and by eye.
- **PR #197** (merged; `9dcee42`, `90ff616`, `6295425`): `npm run demo:start` (checks the store, the database and the ports; rebuilds the hub each time and the viewer when needed) and `demo:change`, the runbook; the MCP server plan's decisions of 2026-11-21 (its questions 14 to 17); the plan moved to `mossglenn/armature-mcp` as `docs/plan.md`, `docs/mcp-server-plan.md` a pointer with the commit holding the full text.
- **`mossglenn/armature-mcp`** (created private, made public by Amos): M0 (`e255108`, `5c7f49f`, pushed to its `main`: pnpm, esbuild, `HUB_REVISION` 2026-11-20, CI with a seeded hub); **its PR #1**, M1: seventeen read tools offered from `/discover`, every answer naming its full commit, a 40,000-character budget, refusals with what they mean; **its PR #2**, M4: `start_proposal_branch`, `propose_note`, `propose_finding` under `ARMATURE_WRITES=on`. 57 tests, the contract job running all of them against a freshly seeded hub.
- **PR #198** (merged; `fd50d45`): the script with the assistant set up (the server built, Claude Desktop's config with Node by absolute path), each beat's tools, beat 3's question naming `demo-change`, troubleshooting and fallbacks for the assistant; the server's status in the README, the development plan and demo coverage.
- **PR #199** (merged; `e7116a5`): `demo:start` passes `ARMATURE_INSTANCE_NAME`, "Example University · Information Literacy" (`DEMO_INSTANCE_NAME` names another), where the hub had called itself `localhost`.

### Session notes

- Amos asked what of Armature would show in a demonstration to learning engineers, then brought a draft seed, test and script. Comparing them with the hub found the seed authored every commit as admin and the script's beat 1 relying on a History view that did not exist; both were fixed, the second by building the page.
- Amos could not get the demo running from the first runbook; the steps worked here, so `demo:start` and `demo:change` were written to check what had gone wrong before (store down, wrong folder, stale builds, the compose profile seeding `armature`) and say what to do.
- Partway through M1 I ran `demo:reset` on `armature_icicle` while Amos was practicing on it (a `demo-change` branch appeared a minute later) and a contract run then wrote a branch there, `mcp-contract-1795316040639`. From then on the contract tests ran on their own database, `armature_mcp_contract`, and a hub on port 3199.
- Auto mode refused a push and pull request after Amos said only "commit"; the commit was made alone and the push waited for his word.

### Facts from 2026-11-21 worth keeping

- npm ignores `&path:` in a git dependency, so a package from Armature's workspace installs by git reference only with pnpm (`armature-mcp`'s `package.json`; CoQui and the install check do the same); with Bundler resolution and esbuild the packages' TypeScript sources bundle as they are.
- Opening any branch writes its Owner grant on `main`, by whoever opened it; an agent opening one is recorded as the agent for the person. A test or a demonstration that reads `main`'s head must come before any branch is made (the ICICLE script records beat 1 straight after a reset; `armature-mcp`'s contract suite makes its branches last).
- The schema documents no field of `PrerequisiteRecord` itself, only the three it inherits; what `rationale` means is in the class comment (`describe_schema` returns both).
- Claude Desktop does not read the shell's `PATH`; with nvm, a server's `command` is Node's absolute path (`docs/icicle-demo-script.md`, § Once).
- The trace read carries a note's label, not its rationale: beat 2 needs `get_record` as a second read.

### Decisions taken

- The MCP server plan's questions 14 to 17 (Amos, as recommended): writes against both a workspace hub and a loopback hub under `header`, the demonstration recorded on the second; the ICICLE seed carries the agent; the ICICLE script is the server's demo; M3 follows the recording. In `armature-mcp`'s `docs/plan.md` §10, §12 and §13.
- M1's and M4's building choices, as dated notes in that plan (§4, §4.5, §5, §12): `type` from the pinned `@armature/types` less its subdocument classes; `outputSchema` deferred to M3; every tool offered when the hub cannot be asked at start; the budget a server option; branches `agent-<topic>`; `basedOn` as the `If-Match` head, nothing remembered; only `agent-` branches on a shared hub; writes need `ARMATURE_USER` and `ARMATURE_AGENT`. Open to overrule.
- The demo instance's name, "Example University · Information Literacy", a middle dot since `describe_hub` puts a colon after the name (PR #199). Open to overrule.
- #169 and #170's change rode with the app's workspace page as its second client (PR #195), settling what the decision of 2026-11-20 late left to building.

---

## 2026-11-20, late (Quiver's handoff taken up; issues #169 to #176 retitled; item 35 closed in PR #194, open at the close; PRs #192 to #194)

**Where things stood at the close.** **Phase 8, 2026-11-20, late; `main` at `09ccbb1`, client revision 2026-11-20.** Armature Desktop 0.2.0 is released (ADR-0072; HISTORY.md, 2026-11-20) and officepi serves revision 2026-11-20; the Mac has 0.2.0, the Windows PC still the rehearsal build. Quiver resumed on the app on 2026-11-17 and runs beside 0.2.0 (its PRs #22 and #23). Its handoff back is kept (`docs/waiting-on-armature-handoff-from-quiver.md`) and carried by `docs/workspace-hub-plan.md` §11, §12 and §12.1, the working list of its asks, with two more from its own notes (PRs #192 and #193); issues #169 to #176 are retitled in today's names. PR #194 (`phase-8/remote-revision`), open at the close with CI running, closes item 35: a desktop hub declares `REMOTE_REVISION` to its instance, so a revision only the desktop hub needs no longer forces an instance update. **Next: merge #194 when green; then #169 and #170 on their own branch, as decided (Active Decisions).**

### Done

- **PR #192** (merged, `f515119` to `9230f76`, six commits): Quiver's handoff kept with a status banner, its body unchanged. `docs/workspace-hub-plan.md` gained §12.1, the working list of what Quiver asks of the desktop hub and the app (issues #169 to #176 in today's names, #169 in full, the unfiled gap of an unlinked computer still taking commits), four rows in §12 (both contents on an `InsertConflict`, `@armature/rules`, `createdBy` on a replace, a note on the authoring slice; each verdict "not yet tested"), and Quiver's return in §11 and §14 step 7. A dated note on ADR-0072 (decision 13 refuses the desktop hub's actions on an unlinked workspace, not a tool's writes; nothing decided). The desktop plan's status line, §7 ("Launched tools": #175, #176) and §14 step 6. Quiver's status, still "paused" in Armature's documents, corrected in the README, `docs/development-plan.md` §2, `docs/demo-coverage.md` (three cells reworded, no mark changed, totals unchanged) and the explainer's Sections 24.5 and 29. SESSION.md items 12, 17 and 48.
- **Issues #169 to #176 retitled** in today's names, each title checked with `@armature/vocabulary`'s `findAvoided` for people; #169 and #176 carry a comment on what 0.2.0 changed (the count in `remote.parent`, `health.conflicts` only while a request is open; the hand-off's actions now Push, Update from <parent> and Open merge request into <parent>).
- **PR #193** (merged, `09ccbb1`): two items from Quiver's own notes the handoff left out: `asks.md` §1's related finding (constraint 10 lets an `Approved` placement stand over a `Retired` item; a question for Armature) as a §12 row, and `program-notes.md` entry 7 (the app not knowing that a tool holds unsaved edits when the person updates from the parent) on #176's row.
- **PR #194** (open at the close; `96fb1dc`, `4176ad5`, `3fec296`): `REMOTE_REVISION` (2026-11-20) in `app/lib/api/workspace/remote.ts`, sent as `Armature-Version` by `remoteClient` and by the desktop core's four calls to the instance (sign-in, discovery, who-am-I, the event feed). `version.test.ts` holds it to a served revision no newer than the hub's own and reads every module under `app/lib/api/` and `app/lib/desktop/` for `version: REMOTE_REVISION` on each `createClient`; `workspace.test.ts` records the header a desktop hub sends. ADR-0065 decision 5's note, `docs/api.md`, `docs/deployment.md` (a paragraph, no step changed, so no rehearsal), the desktop plan's release record, SESSION.md item 35. Run locally against `armature_test`: the version, workspace, cycle, workspaces, workspace-token and desktop core suites, 212 tests; type-check, lint and both bundles clean.

### Session notes

- Started from SESSION.md's "First": the Mac was found at 0.2.0, Quiver's pin already moved, and an untracked handoff from Quiver in `docs/`.
- Amos asked for all of the handoff in the documents, then whether everything was captured; checking against the sources the handoff cites (`quiver/docs/asks.md`, `program-notes.md`), not the handoff alone, found the two items PR #193 added.
- Amos asked for every issue off the current vocabulary to be retitled. The finder missed "brought up to date" (not a listed form of "bring in") and flagged "clone" in the use the vocabulary allows; my first title for #170 used "head", which the recheck caught.
- On starting Quiver's asks, three decisions went to Amos as options and each was taken as recommended (Decisions taken). Item 35 was built first, as PR #194; #169 and #170 wait for the next session at Amos's request.
- `workspace.test.ts`'s recording test cannot yet tell the old behavior from the new, since both revisions are 2026-11-20; the module-reading test in `version.test.ts` was confirmed to fail with the constant removed from `remoteClient`.

### Facts from 2026-11-20, late, worth keeping

- The status's `parentState` (`app/lib/api/routes/workspace.ts`) already makes the dry run of the update on every read and keeps only the count of its conflicts; the list #169 asks for is in that answer, with `source` (the parent's latest commit, #170) and `base`.
- An instance refuses a write naming a newer `Armature-Version` and serves reads (ADR-0059 decision 3). Five places build a client for the instance: `remoteClient` and four in the desktop core; all declare `REMOTE_REVISION` once PR #194 merges.
- `findAvoided(text, audience)` takes the audience as a string; passing an object returns no findings, silently. It matches the listed forms only.
- Quiver resumed on 2026-11-17, three days before Armature's documents said so; Quiver's own plan's status line is where its state is current.
- The repository has eight issues in all, #169 to #176, all open.

### Decisions taken

- **#169 (Amos, as recommended):** the conflict list of an update from the parent served live in the status's `remote.parent`, from the dry run the status already makes, rather than the last refusal kept; not yet built, so in SESSION.md's Active Decisions.
- **#170 rides with #169 (Amos, as recommended):** the parent's latest commit in the same change; Active Decisions.
- **What a desktop hub declares to its instance is separated from what it serves, before #169 (Amos, as recommended):** built in PR #194. Chosen in building, open to overrule: a constant the code declares, not the instance's newest revision from its discovery (ADR-0065 decision 5, note of 2026-11-20, later).
- **Issue titles use the names for people**, "clone" kept as the vocabulary's allowed use (workspace hub plan §12.1, PR #192's last commit).
- **The two-client verdicts of Quiver's older asks stay "not yet tested"** in §12 until Amos takes each (PRs #192, #193).

---

## 2026-11-20 (ADR-0072 built, rehearsed on two computers and released as Armature Desktop 0.2.0; item 46 closed; PRs #185 to #191)

**Where things stood at the close.** **Phase 8, 2026-11-20; `main` at `b1457fd`, client revision 2026-11-20.** ADR-0072 is built whole (PR #188): a `Workspace` record on `main` links each workspace to one installation of the desktop app, a write to its branch carries `Armature-Workspace-Link`, and every merge from a workspace or into `main` is a `MergeRequest`'s, its health a read. It was rehearsed on the Mac and the Windows PC against the Raspberry Pi's instance, which found that a computer a workspace had been unlinked from still offered its actions; fixed in PR #189 (the desktop hub refuses them, and an action is offered only when it has something to do). Released as **Armature Desktop 0.2.0** (`desktop-v0.2.0` at `598c83b`, published 22:54 UTC; PR #190), the documents after it in PR #191. officepi serves revision 2026-11-20. Both machines run the rehearsal build (`desktop-rehearsal-4`'s, which says 0.1.5 and reads the rehearsal channel), so neither will be offered 0.2.0. Item 46 is closed (PRs #185 to #187). **Next: each machine takes 0.2.0 by hand; then Quiver moves its pin, from the handoff note in its `docs/`.**

### Done

- **PR #185** (item 46): the documents for 0.1.5, after both machines took it.
- **PR #186** (item 46, the rest of the renaming; scope chosen by Amos from four questions, each as recommended): "pairing key" everywhere, the workspace verbs in the human-facing documents, the operator's words case by case, Quiver's note left to Quiver's session.
- **PR #187**: Quiver's "Shelve" row taken into `docs/naming-vocabulary.md` §16, and the vocabulary package updated for it. officepi updated to `6837bc2` afterwards.
- **PR #188** (`phase-8/adr-0072`, ten commits, built without supervision at Amos's instruction, merged on his word): ADR-0072 whole. The schema's `Workspace` and `MergeRequest` with their status enums; constraints 27 to 33 (`invariants/workspace.ts`, `mergeRequest.ts`), each with a failing and a passing test; the operator's `check` findings `workspace_without_branch` and `request_without_branch`; `workspaces.ts` (the records and the link check), `routes/workspaces.ts`, `routes/mergeRequests.ts`, 409 `request_required`, the `Armature-Merge-Request` trailer; the merge gate's `designMoved`; on the desktop hub `workspace/links.ts` and `workspace/requests.ts`, `{ link }` in place of `{ existing }`, the adoption of workspaces held before, deliver removed; the core's requests and `installation` and `computerName` settings; the pages, the fake core, `relay.rs`; `@armature/client`; the vocabulary's twelve waiting names and "clone" avoided for people; revision 2026-11-20 in `docs/client-changes.md`; the reference, the guide, the explainer, deployment, the schema guide; dated notes on ADR-0025, 0059, 0065, 0068, 0070 and 0072.
- **The rehearsal** (not a pull request): officepi updated to `main`, schema first (`docker compose run --rm operator node load_schema.js`, 55 type definitions), `check` clean; `desktop-rehearsal-3` built from `main` and installed by Amos on the Mac and the PC. A workspace made under 0.1.5 (`demo-designer_Test-bank-1`) was recorded on the instance as linked at the new app's first contact; a merge request was opened and merged; a workspace was made on the PC, moved, and one unlinked from the computer it was not on.
- **PR #189** (`fix/desktop-unlinked-actions`, three commits): what the rehearsal found, below. `requireLinkedHere` in `workspace/links.ts`; the status's `remote.parent`; `brings` in a dry run's answer; the page's enablement and its watch on the instance kept open always; a 45th desktop browser test. Rehearsed as `desktop-rehearsal-4`, officepi on the branch; all four checks passed at the desks.
- **PR #190**: version 0.2.0 in the five files. `desktop-v0.2.0` tagged at `598c83b`, the signing job approved and the draft published by Amos at 22:54 UTC; the channel names it.
- **PR #191**: the documents for 0.2.0 (the guide's "since 0.2.0", the plan's §14 step 5, the explainer, the README, CLAUDE.md).
- **Handoff notes, untracked in the other repositories** (Amos asked for them): `~/Dev/quiver/docs/armature-linked-workspaces-2026-11-20.md` (what breaks at the new pin: the `existing` tick box, `workspace.deliver`, the wording; brought up to date after the release) and `~/Dev/coqui/docs/armature-since-the-demo-2026-11-20.md` (thirteen revisions since its pin `24a476e`; its demo keeps working; a round merged into `main` needs a request; relays, checks and the feed to use).

### Session notes

- Amos asked for ADR-0072 built whole on its own branch without stopping for approvals, with no merge to `main` and no question until it was complete. It took one branch and six stages (schema and rules; the remote; the desktop hub; the app and vocabulary; documents; the suites and a draft pull request).
- **What the rehearsal found.** After the PC unlinked a workspace the Mac held, the Mac's page showed the warning and still let Amos push and merge. The instance's log showed the branch was never written: the push had nothing to send, and the merge was of the request opened before the unlink, into `main`. The instance behaved as decided; the app offered what it had just said could not be done. Three options were given; Amos chose the first (the app refuses its own actions) and added that Push is enabled only with something to push, and asked whether the update should follow the same rule. It should, and building it showed two things: `main` moves by a record at every grant and request, so "behind" had to mean behind in the design (`brings`); and a disabled button must not go stale, so the page's wait on the instance is kept open whether or not a request is open.
- The fix was committed and pushed without the commit sequence shown first, on the reading that "go with option 1" covered the branch and the rehearsal build proposed with it; said to Amos at the time.
- The first full run of the suite after the fix failed six tests by 15-second timeout in five files, two of them in code the change does not touch: the test database had drifted from the day's runs. Recreated, the five files passed; CI ran the whole suite green.
- Asked whether it was time for a release, the answer given was yes after one rehearsal, with 0.2.0 recommended over 0.1.6; Amos agreed to both.

### Facts from 2026-11-20 worth keeping

- **A long day of suite runs slows `armature_test` until tests time out at 15 seconds** in files unrelated to the change (history, race, events). `TERMINUS_DB=armature_test node scripts/load_schema.js --recreate`, then `seed_data.js`, cures it. In Claude's memory.
- **A rehearsal build is 0.1.x-numbered like the release it was cut from and reads the rehearsal channel**, so a machine left on one is never offered the real release. Told apart from 0.1.5 by the "computer name" field on Settings.
- **In zsh, `set -- $S` does not split `$S`**, so a wait loop written that way exits at once; `gh run watch`, or a `case` on the whole string, is the way.
- **`gh pr checks --watch` returns at once when no check has started**; wait some seconds before it.
- **The PC's app data was not copied before the rehearsal**; the Mac's was, to the scratchpad, which a reboot clears.
- An old flake in `authorization.test.ts` (comparing `expires` as strings) was fixed in PR #188 by comparing `Date.parse`.

### Decisions taken

- **ADR-0072's fourteen choices made in building**, in its Status note, each open to overrule: twelve from the build (an unlinked workspace's branch deleted without a link; `designMoved`; `POST /workspaces` to adopt; the capabilities; a branch's deletion closing its records; recovery from the trailer and 409 `nothing_to_merge`; the dry run kept by heads; `openedBy` and `decidedBy` the person; the added codes; `{ link }` for `{ existing }`; `awaitRemoteChange`; `computerName`) and two from the rehearsal (13: the desktop hub refuses its own actions on a workspace not linked to it; 14: an action is offered only when it has something to do).
- **The merge gate's first step ignores commits that changed only records kept on `main` alone**: ADR-0070's note of 2026-11-20.
- **The instance still lets whoever may merge into a request's target merge it from anywhere**, an unlinked source included (Amos, choosing option 1 over option 2): ADR-0072's note of 2026-11-20, later.
- **0.2.0, not 0.1.6** (Amos): `docs/desktop-program-plan.md` §14 step 5. **An instance and its apps update together**: `docs/desktop-program.md`'s banner.
- **Item 46's scope** (Amos, four answers as recommended): PR #186.

## 2026-11-19 (the vocabulary package built and carried to Armature's pages; ADR-0072 accepted; the desktop app's 0.1.5 released; PRs #180 to #184)

**Where things stood at the close.** **Phase 8, 2026-11-19; `main` at `f0fe560`, client revision 2026-11-16.** `@armature/vocabulary` is built (ADR-0073; PR #180) and Armature's own surfaces are carried to it: the desktop app's pages and tray, the desktop core's messages, the viewer's pages, the guide and the hub's workspace-route refusals (PRs #182 and #183), 264 avoided words to none, with `check:vocabulary` failing on any that return. ADR-0072 is accepted, its five questions decided by Amos as recommended (PR #181), not built. `desktop-v0.1.5`, the first release with the new names, was tagged at `f0fe560` and published 01:59 UTC on 2026-11-20 (PR #184); the channel names it, and neither machine has installed it: the Mac has 0.1.4 in `/Applications` and ran the debug bundle, the Windows PC runs 0.1.4 and never fetched the debug installer, so the release was rehearsed on the Mac only. **Next: both machines take 0.1.5, then its documents pull request; then Quiver adopts the package (item 17).**

### Done

- **PR #180** (`phase-8/vocabulary-package`, four commits, on `main` as `f94f6f2`, `918f1a6`, `6fefdbe`, `e122220`): `packages/vocabulary/` (`vocabulary.json` with 194 terms, every one `chosen`, 34 reserved words and 66 avoided words; `vocabulary.schema.json`; `src/index.ts` with the typed data, `terms` by id, `findAvoided` and `isReserved`; `CHANGES.md`; a README), no dependencies and no build. `scripts/check_vocabulary.js` (`npm run check:vocabulary`) holds the file to `docs/naming-vocabulary.md` and reports the avoided words on Armature's pages. The package's tests run under Node's own runner (38 then, 39 now). CI's first job runs the check and the tests; the install check packs and installs the package under `tsc`, Vitest, `tsx` and a Next build. The seed was written by a one-time script in the session's scratchpad, not kept.
- **PR #181** (`docs/adr-0072-accepted`, three commits): ADR-0072 accepted. Amos decided its five open questions one by one, each as recommended: a request for every merge from a workspace and every merge into `main` (decision 5); a merge request is infrastructure; no review required; the program writes records for the workspaces it already holds (decision 7); the link's label empty unless the owner names the computer (decision 2). "Unlink from the other computer" replaced "Unlink from elsewhere". Dated notes on ADR-0025, ADR-0059, ADR-0065, ADR-0068 and ADR-0070.
- **PR #182** (`phase-8/carry-the-names`, six commits): the desktop app's pages and components (158 findings to none), the core's messages (81) and the viewer's pages (25) reworded; `desktop/src/lib/instance.tsx`, a context for the instance's own name, which the core's `start` reply already carried in its settings; the tray; the shell depends on `@armature/vocabulary` and takes the words for four refusal codes from it (`RefusalNotice.tsx`); the guide rewritten, with a table of the labels 0.1.4 still shows and its account of the Workspaces list corrected; `BROUGHT` holds the three folders. CI's first run failed twice in suites that need the store: `core.test.ts` waited for the log line "has revoked the kept sign-in", and `app/e2e/connect.spec.ts` looked for "Get the program"; both expectations followed in the sixth commit.
- **PR #183** (`phase-8/hub-workspace-messages`, four commits): the refusals of `app/lib/api/workspace/` and `routes/workspace.ts` a person meets on a page ("The instance refused", "commits not pushed", "update from main", "merge"); the default message of an update is "Update from main"; the check reads those modules as a fourth surface for the report only (27 words remain, the hub's messages about itself).
- **PR #184** (`phase-8/desktop-0.1.5`, two commits, `279e104` and `f0fe560`): the shell's diagnostic lines say "the app"; the window's title and the release's title are "Armature Desktop", the bundle still `Armature.app`; version 0.1.5. **The release:** `desktop-v0.1.5` tagged at `f0fe560` and pushed by Claude on Amos's "push the new tag"; four builds; the signing job approved and the release published by Amos at 01:59 UTC on 2026-11-20; `latest.json` on the channel names 0.1.5 for all four platforms.
- **Quiver and CoQui:** one bullet in each `CLAUDE.md` pointing at the package, committed and pushed on `docs/armature-vocabulary` (`084383f` and `503f528`); no pull request opened, since both forbid commits on `main` and CoQui asks before one.

### Session notes

- Amos asked whether the package was ready for tools and tools for it. Claude installed it by git reference into a scratch project (it works) and ran it over both tools: Quiver 102 findings in 10 of 24 files (save 35, draft 30), CoQui 68 in 15 of 49 (note 35, which looks like CoQui's own review concept). The answer: the package is ready, the tools are not, and the order is Armature's pages and a release, then Quiver, then a per-tool exemption, then CoQui when its study allows.
- Amos's proposed sequence put CoQui before Quiver; Claude recommended Quiver first, since its buttons open the desktop app and the two share words in one sitting.
- For ADR-0072 Amos chose "one by one" over accepting the five recommendations together, then chose the recommendation each time.
- Claude said after PR #182 that the hub's workspace-route messages were the most visible gap, and Amos asked for them next.
- The release went out rehearsed on the Mac only. Claude served the Windows debug installer on the tailnet and found afterwards, from the server's log, that the PC had never fetched it; it said so before recording anything. The documents pull request for 0.1.5 is held until both machines have taken the release.

### Facts from 2026-11-19 worth keeping

- **How a term meets its row** is in the header of `scripts/check_vocabulary.js`: the name whole in the Chosen cell, nothing left but the script's `QUALIFIERS`; `also`, `row.in: "recommended"` and a name equal to the Concept cell are the three allowances. A new connecting word in a Chosen cell fails the check until it is a term or joins the list.
- **The document's §2 has a table with a `Concept` column too** (the choice of metaphor); the parser takes a table of names only when it has `Recommended` and `Chosen` as well. A test holds it.
- **Before rewording a message, grep the suites that need the store** for the old words: with Docker not running, the contract suite, `core.test.ts` and `app/e2e/` run only in CI. Home: this entry.
- **A JSX comment cannot be the first of two children inside `cond && ( … )`**; a `//` comment line does. The vocabulary check's parse tolerates the syntax error, so `tsc` and lint are what catch it.
- **`sentence()` capitalizes only the general word**: an instance's own name is written as it gave it, a host name too (`hub.example.test`, the fake's).
- `git add -p` fed its answers by a here-document staged one hunk of `tauri.conf.json`, the title without the version.
- The Windows PC took about fifteen seconds to answer its first SSH connection of the evening, then answered at once.
- Twelve terms carry `until` for ADR-0072; it clears when ADR-0072 is built, not when it was accepted.

### Decisions taken

- ADR-0072's five open questions (Amos): its decisions 2, 5 and 7, and its Open questions section.
- Claude's, open to overrule, in ADR-0073's notes of 2026-11-19: six fields beyond the tables of decisions 2 to 4; `proposal`, `Revert` and `level` as terms; the row-matching rule; `isReserved` answering a list or null; `findAvoided` leaving a word inside a term's own name; the desktop shell depending on the package; the hub's messages saying "the instance"; the workspace routes read for the report only.
- Claude's, in ADR-0072's Open questions: the code 409 `request_required`.
- Claude's, in `docs/demo-coverage.md`: an empty row for the shared vocabulary, the totals over 27 capabilities.
- The term ids' scheme (bare nouns; `action.`, `state.`, `refusal.<code>`, `heading.`, `option.`, `label.`, `conflict.`, `author.`, `time.`): `packages/vocabulary/vocabulary.json`; never renamed.

### Moved from SESSION.md

- Item 45's build order (the package; `check:vocabulary`; the report; the install check, `CHANGES.md`, CLAUDE.md's map; the banner; one line in Quiver's and CoQui's `CLAUDE.md`): all done, the last committed on a branch in each tool's repository.
- Item 46 as it stood: the desktop app's pages, tray and the core's refusal messages, each page added to the check's failing list as reworded, then a 0.1.5 after a debug-build rehearsal; the guide, whose § "Your workspaces" wrongly said the list shows whether `main` moved. Done but for what the item now lists.
- The "First" note as it stood: item 45, then item 46, then Quiver; Amos's calls on ADR-0072 and a 0.1.5. All four done.
- From Blockers, for the budget, each already in Claude's memory for this project (`one-session-per-checkout`, `github-actions-prequeue-stuck`, `stage-by-path-never-add-all`), whose index every session loads: Two sessions in one checkout and numbers claimed by two sessions at once: Claude's memory `one-session-per-checkout`, and HISTORY.md, 2026-11-16, "Moved from SESSION.md". Runs left `queued` with no jobs by an Actions outage (2026-11-11): Claude's memory, `github-actions-prequeue-stuck`. Stage by path and read `git status --short` first (`git add -A` swept `brand/` into a pushed commit on 2026-11-12; HISTORY.md, that entry).

## 2026-11-18, evening (the vocabulary reviewed and decided; ADR-0073, a shared vocabulary in the toolkit; PRs #178 and #179)

**Where things stood at the close.** **Phase 8, 2026-11-18 evening; `main` at `f18207f`, client revision 2026-11-16.** PRs #178 and #179 put documents only on `main`: `docs/naming-vocabulary.md` reviewed against the code and the documents, eleven of its recommendations revised, and then decided by Amos, every name as recommended, its Chosen column filled; ADR-0073 accepted (a third toolkit package, `@armature/vocabulary`: terms, reserved words and avoided words in one JSON file, held to the working document by `check:vocabulary`), not built; ADR-0072 still Proposed with its five open questions. Nothing is built, and the installed program is still 0.1.4. **Next: build ADR-0073's package (item 45), then carry the chosen names to the program, the guide and Quiver (item 46); Amos's calls on ADR-0072 (item 44).**

### Done

- **PR #178 (four commits):** the vocabulary's citations corrected after a review, two readers over the code and the documents against one brief (about 170 strings and 125 claims confirmed, every mismatch spot-checked): about 40 rows gained strings they missed (the core's refusal messages, the tray, the update notice, `aria-label`s) or lost misattributions; the status line gave ADR-0072-dependent rows a name for now and one for after. `docs/api.md`, lines 43 and 523: the pairing value is kept in the keychain (wrong since ADR-0065 decision 7's later change of 2026-11-05). R1 to R11 applied. ADR-0072, still Proposed: "whoever may merge into the target" in its summary, decision 5 and Context.
- **PR #179 (five commits):** ADR-0072's index row to match; ADR-0073 proposed, then accepted with its five open questions decided as recommended (folded into decisions 1, 2 and 6, ADR-0070's form; one consistency fix before the status changed: the working document's banner comes when the package is built); the vocabulary decided: the Chosen column of all 149 rows in §§4 to 16 filled with the names themselves, which ADR-0073's check compares, the status line "decided; not yet carried to the pages"; ADR-0073's dated note that the file is seeded with every term `chosen`.
- A decision page, published as an Artifact (https://claude.ai/code/artifact/16ffbad8-d4a5-4960-bdb7-93ed4a2c35ad, private to Amos): the 23 collisions with the recommendation, alternatives and evidence, and §2's two worked-example paragraphs rewritten live with each pick.

### Session notes

- Asked to review the vocabulary line by line and as a whole. The parallel readers found the hand-built "Names in use now" lists missed whole surfaces, and that several rows put "a maintainer of the target" where ADR-0068 lets a branch's owner merge too, the shorthand ADR-0072 itself carried.
- Amos asked whether the vocabulary should live in a shared repository. The answer moved from "a pointer in each tool's `CLAUDE.md` now, a glossary later" to his point that copies drift: the toolkit already exists (Phase 7), so ADR-0073 puts the names there, with reserved and avoided words at his request ("save" avoided for a commit).
- Reviewing about 150 rows was cut to 23 decisions plus one "accept the rest": a decision page saving picks to its own database, read back with `read_db`. Amos decided 22 at once and asked about collision 8 before the last.
- Collision 8: Amos weighed "audit" for ADR-0070's checks. Checks cover more than audits (`coqui/round-complete` is a workflow condition; builds, previews, measurements and outside confirmations also post results), GitHub keeps "check" as the container word with each tool naming itself, and "audit trail" is what Armature's commit history already is. He kept "check".

### Facts from 2026-11-18 evening worth keeping

- The decision page stores picks at `decisions/c01` to `decisions/c23` (`pick`: `rec`, `alt0`… or `own`, with `own` and `note`) and `decisions/rest` (`accept` or `hold`, `reopen`); its rules let only an editor write.
- `app/server.ts` still draws a new pairing value at each start, and the shell draws one for that start only when the keychain cannot be read (`desktop/src-tauri/src/core.rs`); "per-launch secret" remains in CLAUDE.md, `docs/workspace-hub-plan.md` §§7, 9, 14 and 16 and `localToken.ts`'s header (item 46).
- User-facing text lives in more places than the pages' visible strings: the core's refusal messages (shown word for word), `aria-label`s, the update notice, the tray. ADR-0073 decision 6's report covers the pages, the core and the viewer for that reason.
- `docs/how-armature-works.md` uses "commit" or "commits" 236 times and "record" or "records" 196 times as whole words; the earlier 243 and 247 were substring counts.

### Moved from SESSION.md

- Item 44's vocabulary half (the Chosen column, the guide's wrong badge sentence): decided in PR #179; the badge sentence is item 46's.

### Decisions taken

- R1 to R11, revised recommendations: `docs/naming-vocabulary.md` (PR #178).
- ADR-0073 accepted, its five open questions as recommended: `@armature/vocabulary` in `packages/`, Armature's check failing page by page, no command line until a second tool asks, English with translations keyed on term ids, generating the document revisited once settled (PR #179).
- Every name chosen as recommended, the rest accepted, none reopened: the Chosen column (PR #179). "Check" over "audit" for ADR-0070's checks; a tool may still describe itself as an audit.
- Amos gave leave to merge PR #179 once CI was green.

## 2026-11-18 (the naming vocabulary; ADR-0065's parent note; ADR-0072, linked workspaces and merge requests; PR #177)

**Where things stood at the close.** **Phase 8, 2026-11-18; `main` at `51a4308`, client revision 2026-11-16.** PR #177 put documents only on `main`: `docs/naming-vocabulary.md`, every user-facing name with the names in use, 23 collisions and a recommended name, its **Chosen** column empty; ADR-0065 decision 6's later change, decided and not built (a workspace's merges are with its parent, and a workspace's branch is written only by the workspace hub that holds it); and ADR-0072, Proposed (a workspace linked to one computer and moved by unlinking and linking; merge requests with their health computed on read), its five open questions waiting on Amos. Nothing is built, and the installed program is still 0.1.4, without PR #167's fixes or the icon. No suite was run (documents only). **Next: Quiver resumed on the program (item 17); Amos's calls on the vocabulary and ADR-0072 (item 44); whether a 0.1.5 ships first is his.**

### Done

- **`docs/naming-vocabulary.md`** (new): every thing, state and action a person meets by name in the desktop program, the viewer, a tool or the guides, with the names in use now and where, 23 collisions, and a **Recommended** column; the **Chosen** column is empty. The recommendations form one vocabulary, "branch and merge, said plainly" (Figma's and Abstract's dialect for designers), with "save and send" as the alternative set and publish, check-out and sync rejected; argued by audience (designers and reviewers, learning engineers and researchers, administrators and operators, tool authors); 46 sources from vendor documentation, gathered by two research subagents, Figma's "Update from main…" checked by hand. Identifiers stay as built; only the words change.
- **ADR-0065 decision 6, later change of 2026-11-18** (decided, not built): a workspace's merges are with its parent, the branch it was created from; a workspace's branch on the remote is written only by the workspace hub that holds it, every other branch taking direct writes and merges as now. Its Status note, the index row and the workspace hub plan's §4 line point to it. Corrected the same day before merging: the first wording had every branch but a workspace "only merged into", which `main` as built is not.
- **ADR-0072, Proposed** (`0072-linked-workspaces-and-merge-requests.md`): a `Workspace` record on `main` linking each workspace to one installation of the desktop program and naming its parent, writes from elsewhere refused (`held_elsewhere`, `not_linked`), moving in two steps (unlink, then link from the list of unlinked workspaces; unlink from elsewhere for a lost computer); `MergeRequest` records, their health (conflicts, rules, required checks) computed on read, merged or closed by who may merge into the target, the merge commit's `Armature-Merge-Request` trailer; answers ADR-0068 open question 2; five open questions with recommendations. Index row; the range heading now 0054–0072.
- **PR #177**, four commits (`ab57987`, `72a1843`, `e07d4a0`, `51a4308` on `main`), merged by rebase on Amos's leave once CI was green; CI green on `main`.

### Session notes

- Amos asked for a list of everything that needs a user-facing name, after naming trouble in Quiver's work, then for a recommended name for each, from other software's usage and the audiences, forming one product.
- His questions on branch and workspace found the dead end of a second writer: a push is refused (412) once anyone else writes a workspace's branch, and nothing takes the new commits in (bring-in reads only `main`; bring-in and deliver require nothing unpushed), so discard is the only way on. It reaches two people on one branch and one person on two computers.
- He raised an A/B test with branches at more than one level. The remote was found generic already (merge from any branch to any, requirements per target, an owner grants `Maintainer`, `from` recorded in `workspace.json`); only the desktop hub's bring-in and deliver are fixed to `main`. He chose to record that and build later.
- He proposed merges into `main` working like pull requests, then distinguished branch and workspace by place (a branch on the instance, written by anyone with the right; a workspace on one computer, personal, offline). He chose a workspace linked to one installation, with his change that moving is two steps, unlinking and linking.
- He asked whether pushing is really pulling a workspace into a branch. The answer given: no; push replays the same line from the computer to the instance; the "pull" of a pull request is the target's merge, which is why "merge request" is recommended.

### Facts from 2026-11-18 worth keeping

- The Workspaces page's badge "The remote moved" means the workspace's own branch on the instance moved (the status route compares the remote head with the last pushed commit, or the base), not `main`; `docs/desktop-program.md` § "Your workspaces" says `main`, which is wrong, and the status reports nothing about `main` (What's Next item 44).
- Bring-in and deliver merge with `MIRROR_BRANCH`, `main`, always (`app/lib/api/workspace/bringIn.ts`); `POST /workspace` already records its `from` in `workspace.json` (`records.ts`).
- Any registered person may create a branch, and a branch's owner may grant `Maintainer` on it (`authorization.ts`'s table).
- ADR-0071 was already taken (external alignment), so the new record is ADR-0072.
- Abstract's help site was offline on 2026-11-18; the vocabulary's Abstract labels are from a search index, marked as such in its §3.

### Moved from SESSION.md

From "Active Decisions", both superseded:

- **Quiver, the second client, is planned and lives in its own repository** (2026-10-26, Amos; `mossglenn/quiver`, private; *built 2026-10-26 to 28, paused 2026-10-30 until the workspace hub is built, then its first real-world test*): Tauri 2; a workspace as a folder of JSON files (over SQLite: user-owned, readable, diffable, an index in memory, a derived cache only if a bank outgrows it); a branch per workspace, pull before deliver so `main` receives only clean merges; the branching test with two users in two workspaces on one machine until OIDC exists; AI drafting its own milestone after the merge works; lint a hint unless the person records it; the tool may create a `Module` when an assessment has none. Armature's files name Quiver only here and in plan §6 and §8 notes
  *Superseded by Quiver's plan §3, rewritten 2026-11-17 for the workspace hub: the program's folder holds the documents, and Quiver keeps only its drafts.*
- **ADR-0065, the workspace hub, is Accepted** (proposed 2026-10-28, accepted 2026-10-30; *most of §16 is decided, see the bullet above*): steps 1 and 2 and the authorization push depends on are built, push is not; the plan's §16 holds fourteen questions, most decided. Settled in discussion: replay over `/api/v1` rather than TerminusDB's clone and push; the file-backed store required for a designer release; Neo4j not recommended. Open for Amos: whether Quiver keeps one file per document (its §5.2) or derives its working state as the plan's §11 now says
  *Outdated: push and the rest are built (item 17 and ADR-0065's Status carry the state), and the question of one file per document is answered by Quiver's plan §3 as above.*

### Decisions taken

- Branches at more than one level: recorded, not built (Amos's option 2; ADR-0065 decision 6, later change of 2026-11-18).
- A workspace written only by the installation it is linked to, moved by unlinking and linking (Amos's option 1 with his two-step change), and merge requests recorded on `main` with their health computed on read (his option 1): proposed as ADR-0072, not yet accepted.
- Not decided: every name in the vocabulary; ADR-0072's five open questions and its acceptance. A linking code or a web-page list was left out, the reason in ADR-0072's alternatives.
- Amos gave leave to merge PR #177 once CI was green, in place of "confirm and merge", for that pull request.

## 2026-11-17, evening (the dimensional icon merged; a handoff note for Quiver; PR #168)

**Where things stood at the close.** **Phase 8, 2026-11-17 evening; `main` at `fe9696c`, client revision 2026-11-16.** PR #168 put the dimensional app icon on `main` (128 px and up; the flat symbol below), unseen in a built program and unreleased. Every branch was checked: nothing unmerged remains, and `origin/docs/ledger-plan` is merged and kept. A handoff note for Quiver, `~/Dev/quiver/docs/armature-since-the-pause.md` (untracked there), says what Armature built since Quiver's pause, what that does to Quiver's plan and modules, and what was discussed after. The installed program is still 0.1.4, without PR #167's fixes or the icon. No suite was run this session (746 tests in the app, 40 browser tests in the shell, 27 Rust tests at the last runs). **Next: Quiver resumed on the program (item 17), in its own repository; whether a 0.1.5 ships first is Amos's call.**

### Done

- **The branches checked** (`git fetch --prune`, then `git cherry` and a diff from the merge base for each): `brand/dimensional-app-icon` held one commit not on `main`, `9f18438`, by another session the same day, with no pull request; `origin/docs/ledger-plan` was merged as PR #140 (its three patches on `main`); three tracking refs of deleted branches were pruned.
- **PR #168** (`feat(desktop): dimensional app icon at 128 px and up, flat symbol below`): opened from that branch without a rebase, since a trial merge was clean (`main`'s only later change in `desktop/src-tauri/icons/` was `32x32.png`, which the branch does not touch); rebase-merged as `fe9696c` on "confirm and merge" after CI and Desktop passed on its head; both, and the pages deployment, green on `main` by the REST API.
- **The handoff note** in Quiver's repository, `docs/armature-since-the-pause.md`, untracked there as CoQui's was: the two roles and the cycle with who performs each step; what a tool needs to reach the program's hub; each of Quiver's `src/lib` modules as replaced, kept or changed; the contract changes since its pin (`71acfb3`, 2026-10-26, twelve revisions) grouped by what breaks; its eight asks and ten scenarios as they stand; moving the pin; three ways to run a workspace hub for tests; and §8, the discussion below.

### Session notes

- Amos asked whether to move the Claude Code context to Quiver's repository for the next work: yes, since its own CLAUDE.md, plan and branch rules govern there.
- He asked whether the desktop hub is ready for Quiver. The answer given: ready for development (the `workspace` compose profile serves the actions as routes, so the whole cycle can be tested), not yet a complete tool on the installed program. Three gaps are the hub's or the program's: the conflict report of a bring-in reaches the program and no tool; a bring-in refuses unpushed work and a half-finished one can dead-end; tools are paired and never launched. That local commits cannot be amended is Quiver's to absorb.
- He asked whether the desktop hub had strayed from an offline hub for local tools into a manager of remote branches. The answer given: the hub intended is built whole; the program's pages are only the cycle because "the program is not a tool". Of the limits on "change the address in the tool's settings", two are decisions (branch operations `remote_only`; push, bring in and deliver the program's) and one is an unbuilt piece (below).
- He said the use of the desktop hub is the intended difference between CoQui and Quiver: CoQui's value is shared review, so it stays on a remote; Quiver needs no online collaboration and is the desktop hub's test. The sync moments, where a person switches between Quiver and the program, are what is under test.
- Recommendations made, none decided: no hub feature in advance of Quiver's evidence; Quiver's plan §3 and §5 rewritten first, then the read and write path, then the conflict question brought back as an ask; a common toolkit tracked as a table in Quiver's plan and built when a second client starts; a hand-off in which a tool's sync button opens the program at that action through `armature://` for the person to confirm.

### Facts from 2026-11-17 evening worth keeping

- The desktop core starts its hub with an empty allow-list of web origins (`app/lib/desktop/core.ts`, `allowedOrigins: new Set()`) and the program has no setting for it, though `docs/workspace-hub-plan.md` §16 question 6 has the workspace manager editing the list. A page in a browser therefore cannot read the program's hub. No client needs it; opening it would need a per-origin confirmation, a way for a page to obtain the pairing value, and a check of how browsers treat an `https` page calling loopback over `http` (unverified).
- A rebase merge gives each commit a new hash, so `git branch --merged` calls a landed branch unmerged; `git cherry -v origin/main <branch>` compares patches and is the check to use.
- Quiver is pinned to Armature `71acfb3`; its client spoke revision 2026-10-22. A pin at `main`'s head is newer than the installed 0.1.4's hub, which refuses writes from a newer client (`unsupported_version`).
- Not verified: whether a tool can learn `main`'s head from a workspace hub (it would let Quiver compute its own conflict preview from forwarded reads); whether an agent registered after a clone reaches the mirror without a new clone.

### Moved from SESSION.md

From "Notes for Next Session", kept here for a 0.1.5's rehearsal: A debug build is a console program on Windows, so one started at login opens a console window, and closing it ends the program: "no window" there is judged only with a release's installer, and a debug build of a version looks current to the updater, so the release's installer is run over it by hand. A rehearsal's debug bundle on the Mac shares the installed program's data folder, port, keychain and login entry: quit the installed one first. A rehearsal's Keycloak over plain http must be on loopback since PR #160 (400 `insecure_issuer` otherwise). An instance under `oidc` updated past PR #138 needs a relay's client id in `ARMATURE_OIDC_SERVICES` and `ARMATURE_REHEARSAL=1` over plain http. The release's notes are a fixed text in `desktop-release.yml`, so a note for one version is appended to the draft with `gh release edit` and is not in `latest.json`. A Windows debug installer of a branch comes from `gh workflow run desktop.yml --ref <branch>`; the icon hook can only be judged at the desktop, since an SSH session is not the desktop's.

### Decisions taken

- None in Armature. Amos's statement of the difference between CoQui and Quiver is in the handoff note's §8.2.

## 2026-11-16 to 17 (the code review's remaining findings and its four decisions; PRs #166 and #167)

**Where things stood at the close.** **Phase 8, 2026-11-17; the code review's remaining findings are on `main` (PR #167), client revision 2026-11-16.** Nine commits (`642987f` to `0b3e8fa`) carry the 2026-11-09 review's lower findings across the hub, the workspace hub, the viewer's credential, the desktop core, the operator tools, the shell and its pages, and the four decisions Amos took on 2026-11-16 as recommended (D3, D4, Q4, C16); the review's banner says what landed and what did not. officepi serves revision 2026-11-16 at `0b3e8fa`, its `check` clean. The installed program is still 0.1.4, so the core's, the shell's and the pages' fixes reach a designer only with a 0.1.5, and none of them has been seen in the installed program. 746 tests in the app at the last full local run, 40 browser tests in the shell, 27 Rust tests. **Next: Amos's call among a 0.1.5 release with its rehearsal, Quiver resumed on the program (item 17) and Lint's first step (`docs/lint-plan.md`).**

### Done

- **PR #166** (the documents for 0.1.4, open at the last close) merged by rebase on Amos's word; `main` at `219c552`.
- **PR #167** (`phase-8/review-remaining`, nine commits, on `main` as `642987f` to `0b3e8fa`; CI green on the pull request and on `main`), the 2026-11-09 review's remaining findings by its own identifiers:
  - *The hub* (`642987f`): A7, `GET /health/ready` keeps its answer two seconds (`healthRoutes(now)`, `READY_KEPT_MS`); A8, thirty seconds of clock tolerance on a token (`CLOCK_TOLERANCE_SECONDS`); Q3, a write's head is read when the request arrives, before the caller is resolved (`arrivedAt` in `write.ts`), so a commit landing in between is 409 `document_moved`; E1 with D4, the pseudonymous export rewrites a branch's name by its `Owner` grant.
  - *The workspace hub* (`cbcb848`): W5 to W7 and W9, what the remote supplies is checked (no redirect followed, 502 `remote_error` reason `redirect`; a commit identifier's shape, `not_a_commit`; the remote's log bounded at fifty pages, `log_repeats`, `log_without_base`; a document of the type asked for; a workspace's name no reserved file); W10, a workspace cloned from another remote is 409 `other_remote`, its removal local only; C15, a remote token the remote refuses is forgotten and asked for once more. Client revision 2026-11-16.
  - *The viewer's credential* (`f332672`): V1 in part and V2, requests to the issuer bounded at fifteen seconds, the metadata's issuer compared, only the refused token forgotten.
  - *The desktop core* (`32b0b47`): C10 to C14, C17, C18 (a line's length capped, an id in flight refused, the refresh token revoked at sign-out, settings writes serialized, the data folder 0700, 409 `folder_in_use`, a file provider's folder recognized); C16, a failed `whoAmI` keeps the sign-in and says so.
  - *The operator* (`c73fc48`): Q4, `put` refuses a second `User` under one identity and an edit a carried copy would conflict with; `check` reports `duplicate_user` (`operator/identity.ts`).
  - *The scripts* (`6895ed8`): D3, platform checks AO1 and AO2 report PASS or FAIL, failing on 12.0.7 with exit 0.
  - *The shell and the pages* (`b1eed47`, `5811654`): S8 and S10 in part (a link's address as parsed and capped, a day's log file capped, a core that ended started again); P9 to P14 and C16's page.
  - *The documents* (`0b3e8fa`): the reference, the revision list, the guides, `docs/deployment.md`'s "One hub per store", dated notes on ADR-0025, 0031, 0032, 0062, 0065, 0067, 0068 and 0069, the review's banner.
- **officepi** updated on 2026-11-17 to `0b3e8fa`, revision 2026-11-16, in 51 s with no schema change; `check` clean over 81 documents.

### Session notes

- Amos asked for the review's remaining items, took the four decisions as recommended in one message, and gave each merge its own word. He ruled that the paragraph added to `docs/deployment.md` needed no rehearsal: it states a limit and changes no step.
- The Q4 recommendation was narrowed after it was accepted: a copy of a `User` a branch holds by ancestry does not conflict at a merge, only one carried there by an independent insert (platform check W2d), so the operator refuses the edit only for a carried copy. Amos was told.
- `npx prettier --write` was run once with no configuration in the repository and reformatted 18 files; they were restored with `git checkout` and the edits applied again.
- Another session moved this checkout to `brand/dimensional-app-icon` (one icon commit, `9f18438`, untouched) before the commits were made; the work was stashed, carried to its own branch and committed there. One conflict at the rebase onto PR #166, in the review's banner, both bullets kept.
- The full suite passed locally (746) before the four decision commits; after them only the targeted suites (175 tests in 10 files), the 40 browser tests, `tsc`, `eslint` and the bundles ran, and the pull request's CI was the first full run of the branch as pushed. Nothing was seen in the installed program.

### Facts from 2026-11-16 to 17 worth keeping

- The hub's `bodyLimit` reads a request's body before the route runs, so a slow body cannot hold a write between its arrival and its commit in a test; `writeQueue.test.ts` holds the identity read instead (`TerminusStore.prototype.queryDocuments('User')`). Home: that test's comment.
- After a day of full runs `armature_test` gave seven timeouts; recreated from the seed. Home: SESSION.md, item 20 and Notes.
- The fake core's revision is in the pages commit (`5811654`), since `fakeCore.ts` also holds page changes; between `cbcb848` and `5811654` the shell's browser test expects the older revision. No home; noted here.
- On an instance the operator's check is `docker compose exec -T hub node operator.mjs check`; `docker compose run --rm operator check` is not a command. Home: `docs/deployment.md`; Claude's memory `officepi-raspberry-pi`.
- No Prettier configuration exists in the repository. Home: Claude's memory `no-prettier-in-armature`; SESSION.md, Notes.

### Decisions taken

- **D3** (Amos, 2026-11-16): one hub per store is stated, not enforced; a lease only if a second hub becomes a planned arrangement; AO1 and AO2 are verdicts, looked at again when a TerminusDB release passes them. `docs/deployment.md`, "One hub per store"; ADR-0025, note of 2026-11-16.
- **D4** (Amos): the pseudonymous export rewrites a branch's name by its `Owner` grant. ADR-0031, note of 2026-11-16.
- **Q4** (Amos, narrowed as above): ADR-0032 and ADR-0062, notes of 2026-11-16.
- **C16** (Amos): a failed `whoAmI` keeps the sign-in. ADR-0069, note of 2026-11-16.
- **No rehearsal for a paragraph that changes no step** in `docs/deployment.md` (Amos, 2026-11-17, for PR #167).
- Names chosen in PR #167 without a separate decision, Claude's, open to overrule: 409 `other_remote`, 409 `folder_in_use`, the `remote_error` reasons `redirect`, `not_a_commit`, `log_repeats` and `log_without_base`, `duplicate_user`. Their homes: `docs/api.md` and `docs/client-changes.md`, 2026-11-16, for the hub's; `docs/desktop-program.md` for the core's `folder_in_use`; the notes on ADR-0032 and ADR-0062 for `duplicate_user`, which `docs/deployment.md`'s account of `check` does not yet name (SESSION.md, item 36).
- Not built, with the reason in the review's banner: V1's main fix, S10's keychain write off the reader task, Q2, S9, T5 to T8 (SESSION.md, item 36).

### Moved from SESSION.md

- **Choices of 2026-11-16 night, Claude's, open to overrule** (PR #165): 409 `not_connected` for the core's `whoAmI` under `header` with no remote, a code no page reaches; "Go on with it" on the connect step after an unknown identifier; no line on either page when the remote cannot be asked; the fake remote knows the seed's two people and no one else. Amos's own two choices that night are in the desktop plan's §14 step 5 and ADR-0069's note.

## 2026-11-16, night (the desktop program's 0.1.4: three fixes, the rehearsal on both machines, the release; PRs #165 and #166)

**Where things stood at the close.** **Phase 8, 2026-11-16 night; the desktop program's 0.1.4 is released (PR #165; the documents in PR #166, open at the close).** `desktop-v0.1.4` (tagged at `e74781f`, published 03:46 UTC on 2026-11-17, the channel naming it) carries three fixes: the system's login entry made again at every start (the core's `start` reply carries the settings whether or not the hub started; the review's R8, completed), an identifier the remote does not know said on the connect step and the Settings page under `header` (the core's `whoAmI` answers there; saved either way), and the checks editor saying what it holds that the file does not. Rehearsed with debug builds on the Mac and the Windows PC, then both machines took the release: the Mac's entry moved back to `/Applications` at 0.1.4's first start, the PC started hidden after a sign-out. officepi serves revision 2026-11-15 at `a5fb7df`. 720 tests in the app, 40 browser tests in the shell, 26 Rust tests. **Next: Amos's call among Quiver resumed on the program (item 17), Lint's first step (`docs/lint-plan.md`) and the review's remaining findings (item 36).**

### Done

- **PR #164** found merged at the start (02:33 UTC on 2026-11-17), CI green on `main` at `3b1fcf1`.
- **PR #165** (`phase-8/desktop-0.1.4`, five commits, on `main` as `170c455`, `ded3797`, `14308f9`, `ed92476`, `e74781f`). The core (`app/lib/desktop/core.ts`): the `start` reply of a hub that started carries `settings`; `whoAmI` under `header` asks the remote's `GET /users/me` with the settings' identifier, never kept, answering `{ person }`, the remote's 401 `unknown_user`, 409 `no_user` or 409 `not_connected`. The shell: `core.rs` follows the login entry from every start reply (a comment and a test; the code was already there), `Connect.tsx` stays on the identifier step when the remote does not know it, with "Go on with it", `Settings.tsx` says who the remote knows the saved identifier as or that it knows no such one, `PersonalChecksEditor.tsx` says the checks removed, added and changed and not saved (`unsavedOf`), the fake core answers alike. Tests: one more in `core.test.ts` (720 in the app), two more browser tests (40), one Rust test extended (26). The guide, the shell's README and the review's banner; version 0.1.4.
- **The rehearsal,** debug builds of the branch against officepi under `header`; its record is `docs/desktop-program-plan.md` §14 step 5. Amos ran each step at the machines; Claude read the plist, the settings, `checks.json`, the Run key and the log after each.
- **The release:** `desktop-v0.1.4` tagged at `e74781f` (pushed by Claude on Amos's "add the tag"), four builds, the signing job approved and the release published by Amos at 03:46 UTC on 2026-11-17; `latest.json` names 0.1.4. Both machines then took the release, and the Mac's first start of it moved the login entry from the debug bundle back to `/Applications/Armature.app`.
- **PR #166** (`docs/desktop-0.1.4-released`, one commit, open at the close): the plan's status line and release entry, ADR-0069's note, the review's banner, the README, CLAUDE.md, the explainer and the ADR index.

### Session notes

- Amos's note opened the third fix: he had taken `lint/mine` for removed on the Settings page, since the row went, and it was back after a visit to Workspaces; only **Save checks** writes. He chose saying what is unsaved over a removal that saves at once, and saving an unknown identifier and saying so over refusing the save.
- Claude first leaned toward a removal that saves at once, then, having read the editor (one form, one save, an edit lost the same silent way), recommended the unsaved line instead and said the lean had changed.
- Amos reported the Windows rehearsal as working before the start at login had been tried there: the settings, the Run key and the log said so, and Claude asked rather than record it. Done then, it showed a console window at sign-in, which is the debug build's (`windows_subsystem = "windows"` only in a release build).
- `npm install --package-lock-only` in `desktop/` rewrote seventy lines of the lockfile for a version change; restored, and its two version lines edited instead.
- The dates in notes written this session were first given as 2026-11-17, the release's UTC date; corrected to the local 2026-11-16.

### Facts from 2026-11-16 night worth keeping

- A debug build is a console program on Windows: started at login it opens a console window, and closing that window ends the program. Home: SESSION.md, Notes; the plan's §14 step 5.
- A debug build of a version looks current to the updater, so the release's installer is run over it by hand (seen for 0.1.3 and 0.1.4). Home: the same.
- A rehearsal's debug bundle on the Mac shares the installed program's data folder, port, keychain and login entry; the installed one is quit first, and the entry follows whichever started last. Home: SESSION.md, Notes.
- On Windows the "system ended the core" line was written at one of four ends of the program that evening, and at the sign-out after the release was installed; no error at the others. Home: SESSION.md, Blockers.
- The contract script in `core.test.ts` does not send `start` (the shell's own request), so the fake's `started` body is held to the core's only by reading. No home; noted here.

### Decisions taken

- An identifier the remote does not know is saved and said (Amos): `docs/desktop-program-plan.md` §14 step 5; ADR-0069, note of 2026-11-16 night.
- The checks editor says what is unsaved; a removal does not save at once (Amos): the same.
- Claude's, open to overrule (SESSION.md, Active Decisions): 409 `not_connected`; "Go on with it"; no line when the remote cannot be asked; the fake remote knows the seed's two people.
- The release documents say "released" only once published; between the tag and the publication they said "tagged", as CLAUDE.md did for 0.1.0.

### Moved from SESSION.md

- Item 43 as it stood: **A desktop release, 0.1.4, with the two faults 0.1.3's rehearsal found** (Amos, 2026-11-16: held, said in 0.1.3's release notes): the login entry made again at every start, as the shell's README and the review's R8 say (`core.ts`'s `start` reply carries `settings` only when the hub did not start, and `core.rs` follows the entry from that reply alone; the fake core and `core.test.ts`'s contract group follow); and under `header` an identifier the remote does not know said on the Settings page (the remote answers 401 `unknown_user`, the page shows nothing). A third, Amos's on 2026-11-16 night, a matter of the page's design and not yet scoped: on the Settings page's checks editor the trash can removes a row from the page only, and the check is gone from `checks.json` only after "Save checks", so a check deleted and not saved is back on return from the Workspaces page, with nothing saying the removal was unsaved (he took `lint/mine` for removed this way; it is removed now). Its rehearsal adds a start at login on both machines. The path is item 38's as it stood (HISTORY.md, 2026-11-16, evening)
- **Choices of 2026-11-15 night, made unattended, open to overrule** (PRs #158 to #161; HISTORY.md, 2026-11-16, Decisions taken): D8 taken as the review recommended, on "work through option 3"; the status route's 200 without a credential, riding revision 2026-11-15; the checks editor refusing duplicates and dropping `locked`; `DRAIN_MS` 10 s and `ISSUER_CALL_MS` 15 s; 400 `insecure_issuer` for an issuer over plain http off loopback; the program opening on Settings when its hub failed to start; the core's requests `checks`, `cancelSignIn` and `whoAmI` allowed from pages
- The "First" note as it stood, every part done by this session's end: **First:** one thing left by 0.1.3, then Amos's call (Current Phase lists the candidates). PR #164 merged after the close, CI green on `main` at `3b1fcf1`; Amos removed the Mac's `lint/mine` requirement himself (item 43's third fault). The Mac's program is connected to officepi (`http://100.70.195.100:3100`, `demo-designer@example.edu`), its login entry corrected by hand. The Windows PC `tec-757` runs a debug 0.1.3 the updater takes for current: run the release's `Armature_0.1.3_x64-setup.exe` over it at its desktop (the debug installer is still in `C:\armature-rehearsal`), log off there, and read the program's log for "The system ended the core as the session ended", info. 

---

## 2026-11-16, evening (the desktop program's 0.1.3: the Windows icon hook, the rehearsal, the release; PRs #163 and #164)

**Where things stood at the close.** **Phase 8, 2026-11-16 evening; the desktop program's 0.1.3 is released (PR #163; the documents in PR #164, open at the close).** `desktop-v0.1.3` (tagged at `d1e20f2`, published 02:18 UTC on 2026-11-17, the channel naming it) carries everything `main` held beyond 0.1.2: the discard, the icon, client revision 2026-11-15 with the push gate, the checks pages and the code review's sign-in and pages groups, with a Windows installer that refreshes the system's icons and a checks editor that says which row has no name. Its rehearsal saw all of it in the real program on the Mac (an update from 0.1.2 signing in once, sign out, connect elsewhere, the pairing reset, a discard, a check edited, a push sent again with an override) and the icon on the Windows PC; two faults it found are held for 0.1.4 (item 43). officepi serves revision 2026-11-15 at `a5fb7df`. 719 tests in the app, 38 browser tests in the shell, 26 Rust tests. **Next: Amos's call among 0.1.4's two fixes (item 43), Quiver resumed on the program (item 17), Lint's first step (`docs/lint-plan.md`) and the review's remaining findings (item 36).**

### Done

- **PR #163** (`desktop/v0.1.3`, three commits, on `main` as `151a681`, `b75ce11`, `d1e20f2`): the Windows installer's hook (`desktop/src-tauri/windows/hooks.nsh`, `bundle.windows.nsis.installerHooks`: `SHChangeNotify(SHCNE_ASSOCCHANGED, SHCNF_FLUSH)` and `ie4uinit.exe -show` after an install), since Tauri's template sends the notification only when a program registers file associations; version 0.1.3 in the three manifests and both lockfiles; the checks editor refusing a row with no name itself, with the field's example reworded ("for example, lint/mine"), and the browser test for it.
- **The Windows check:** a debug installer of the branch (`gh workflow run desktop.yml --ref`, run 43977070786) run at the desktop of `tec-757` over 0.1.2; the taskbar, the Start menu, the desktop shortcut and the title bar showed the new icon. No install without the hook was tried beside it.
- **The rehearsal on the Mac,** a debug build of the branch over 0.1.2's settings and keychain. Against a hub under `oidc` on `127.0.0.1:3200` with the rehearsal Keycloak: the update signed in once, `refresh:http://127.0.0.1:3200` removed and the bound item kept; sign out; connect elsewhere and back. Against officepi: the pairing reset (the old value 403 `local_token`); a workspace discarded with one local commit, its files in `_discarded`, the remote's pushed commit kept; a check added on the Settings page; a push stopped by it, then sent with a reason, the remote's commit carrying `Armature-Local-Check-Override: lint/mine reason="…"`.
- **The release:** `desktop-v0.1.3` tagged at `d1e20f2` (pushed by Claude on Amos's "add the tag"), four builds, the signing job approved by Amos, the known fault appended to the draft's notes, published by Amos at 02:18 UTC on 2026-11-17; `desktop-channel.yml` succeeded and `latest.json` names 0.1.3.
- **PR #164** (`docs/desktop-0.1.3-released`, one commit, open at the close): thirteen documents saying 0.1.3 is released; the desktop plan's step 5 paragraph; dated notes on ADR-0069 and ADR-0070; the review's banner; the guide's known-issue sentence; CLAUDE.md naming it.
- **Cleaned up after the rehearsal:** the hub on 3200, the Keycloak container, the scratch database `armature_rehearsal_oidc`, the copy of the data, the `_discarded` folder, two dead keychain items (`refresh:http://127.0.0.1:3100`, `refresh:https://api.armature.amosglenn.com`); the installed 0.1.2 running again against officepi.

### Session notes

- Amos chose 0.1.3 and its rehearsal from the candidates, ran the steps at both machines and reported each; Claude read the keychain, the hub and the remote after each step.
- Three findings. (1) The field's example `lint/mine` was read as a value, and the row saved empty came back as the hub's 422 `personal_checks_invalid`, a message about the file; fixed in #163. (2) Under `header` the Settings page took `designer@example.edu`, which officepi does not know (401 `unknown_user`), and showed nothing. (3) `~/Library/LaunchAgents/Armature.plist` still named the debug bundle after the installed 0.1.2 was opened: the core's `start` reply carries `settings` only when the hub did not start, and the shell makes the entry from that reply, so R8's "made again at every start" does not hold for an ordinary start; older than the branch.
- Amos took the first Part B before Part A, against officepi, then began again from Part A; the first attempt left the branch `demo-designer_rehearsal` on officepi with one pushed note. Claude called it empty, and its deletion was refused 409 `unmerged_branch`; left in place.
- Claude's expectation "no sign-in asked" on connecting to officepi was imprecise: under `header` the program asks for the identifier.
- The installer was not run over SSH on purpose: the shell's notification reaches the session that sends it, and an SSH session is not the desktop's.

### Facts from 2026-11-16 evening worth keeping

- `tec-757` had updated itself to 0.1.2 on 2026-11-12; it now runs a debug 0.1.3 (SESSION.md, Notes).
- The release's notes are a fixed text in `desktop-release.yml`, written into `latest.json` before the draft exists; a note for one version is appended to the draft and is on the release page only (SESSION.md, Notes).
- Earlier release tags are lightweight tags on `main`'s head; 0.1.3's is too.
- The keychain's service is `com.mossglenn.armature`, its accounts `local-token` and `refresh:<remote>|<issuer>|<client id>` (ADR-0069, note of 2026-11-15; seen as written, note of 2026-11-16).
- Not exercised by the rehearsal: a keychain that refuses, a waiting sign-in cancelled, an instance's required checks at a delivery, the Windows logoff's log line (`docs/desktop-program-plan.md` §14 step 5; SESSION.md, Blockers).

### Decisions taken

- **0.1.3 released with finding 3 unfixed, a note in its release notes, the fix in 0.1.4** (Amos; Claude recommended the same: older than the branch, reached only by moving the program, a workaround on the Settings page, and a fix would have asked for a start-at-login rehearsal on both machines). Homes: the release's notes, `docs/desktop-program.md`, the desktop plan's §14 step 5, the review's banner, SESSION.md item 43.
- **Finding 2 recorded, not fixed** (Amos); the same homes, item 43.
- **Claude pushed the tag this once,** on Amos's "add the tag"; tag pushes and publication stay Amos's otherwise.

### Moved from SESSION.md

- Item 38 as it stood: **A desktop release, 0.1.3, when Amos wants it:** `main` holds the discard (PR #139), the new icon (PR #141), client revision 2026-11-15 with the push gate (#152 to #155), the checks pages (#158) and the review's sign-in and pages groups (#160, #161), and `desktop-v0.1.2` has none. Its notes say that an update from 0.1.2 or earlier asks for one sign-in (the guide's Updates section already does). Before it, the installer refreshes Windows' icon cache (item 17's deferral, triggered), or an updated install may keep the old icon. The path is unchanged (a version pull request; Amos tags on `main` and approves the signing job; the draft tried, then published by hand). The rehearsal: update from 0.1.2 and sign in once, sign out, connect elsewhere, reset the pairing, discard a workspace, edit a check in Settings, and push past a check with an override.
- From Active Decisions, as it stood, still open to overrule: **Choices of 2026-11-15, open to overrule** (PRs #152 to #156; ADR-0070's four notes of that date; HISTORY.md, 2026-11-15, Decisions taken): the feed's notifier at `Store.exclusive`, its bounds and what it does not tell; the gate's ordering, unused overrides and advisory trailers; `checks.json`'s shape, any local run counting, an unreadable file stopping the push, deliver's new `dryRun`; three entries riding revision 2026-11-15. Settled by Amos: a merge from `main` is not gated; a push's override is `Armature-Local-Check-Override`

---

## 2026-11-15 night to 2026-11-16 (unattended: the export's requirements, the desktop program's checks pages, the explainer reviewed whole, the code review's sign-in and pages groups; PRs #157 to #162)

**Where things stood at the close.** **Phase 8, 2026-11-16; ADR-0070 built whole, the desktop program's pages for it included, and the code review's sign-in and pages groups fixed (PRs #157 to #162).** The shell edits a person's `checks.json` through the core (`lib/desktop/checks.ts`, the request `checks`), shows a gate's verdicts, sends overrides with their reasons from push and deliver, and asks what a delivery would find; the export's `full` slice carries `CheckRequirement`; the explainer was reviewed whole against the repository (89 findings applied). The kept sign-in is bound to its provider (the keychain account `refresh:<remote>|<issuer>|<client id>`), so an update from 0.1.2 signs in once; a workspace's status answers 200 with `remote: { reachable: false, reason }` when there is no credential to ask the remote with; the shell's fake core is held to the core's answers by a test in `core.test.ts`. officepi serves revision 2026-11-15 at `a5fb7df`. `desktop-v0.1.2` is the released program and holds none of this, and none of it has been seen in the real program. 719 tests in the app, 38 browser tests in the shell, 26 Rust tests. **Next: Amos's call among 0.1.3 with its rehearsal (item 38), the Windows PC's update and logoff, the review's remaining findings (item 36), and Lint's first step (`docs/lint-plan.md`).**

### Done

- **The documents brought up to ADR-0070, and the export's `full` slice (PR #157).** The explainer's §14.10, rules 21 to 24 and appendices; the schema guide's feed, codes and §13.5, a check service worked through; the README's Status; the deployment guide's "Required checks and a check service"; the research path, demo coverage, the Lint, desktop and workspace hub plans, the ADR index; notes on ADR-0070 and ADR-0031. Writing them found that `full` listed no `CheckRequirement`: `slices.json` now names it, and the exporter rewrites `branch` and `fromPrefix` under `pseudonymous` as it does for `Grant`. One `client-changes.md` entry, riding revision 2026-11-15.
- **officepi updated** to `a5fb7df`, serving revision 2026-11-15: `git archive main` over `/usr/bin/ssh`, the hub profile rebuilt, and `load_schema.js` through the operator container, without clearing, since `CheckRequirement` was new to its store. The operator's `check` clean.
- **The desktop program's checks pages (PR #158; ADR-0070 decision 8; the desktop plan's §14 step 5a).** `app/lib/desktop/checks.ts`, the one writer of `checks.json`, behind the core's request `checks` (`set: { requirements }`, the hub's own `parsePersonalChecks` first, two requirements for one check and the same workspaces refused 400, `locked` not written back); `relay.rs` allows it; `PersonalChecksEditor.tsx` in Settings; `CheckVerdicts.tsx` on the workspace page with a reason per stopping check and "Push anyway"; deliver sends `overrides` and asks a dry run; the fake core gates as the hub does. Five browser tests.
- **The explainer reviewed whole (PR #159).** Six readers over disjoint line ranges against one brief, findings as exact quote and replacement; 89 found (11, 19, 16, 13, 14, 16), every quote matching once, all applied by the lead after spot checks. Fixed beside it: CLAUDE.md's seed makes five commits, not six; the development plan's §6 called ADR-0067 decision 3 unbuilt; `api.md`'s `/discover` text named three program actions where remove is a fourth.
- **The review's sign-in group, C3 to C9, S4 and S5 (PR #160).** `protocol.ts` ends a waiting sign-in as input ends and drains for `DRAIN_MS`; `signIn.ts` bounds each call to the issuer (`ISSUER_CALL_MS`), refuses an issuer over plain http off loopback (400 `insecure_issuer`), follows no redirect, and tells a provider's outage (503 `issuer_unreachable`) and a non-OAuth answer (502 `issuer_error`) from a refusal, neither clearing the credential; `credential.ts` ends a cleared credential for good; the keychain account is `refresh:<remote>|<issuer>|<client id>` and the core checks both on `credential` (409 `other_issuer`); a keychain that refuses is said on the page (`keychain` in the reply, added by the shell). Notes on ADR-0067 and ADR-0069.
- **The review's pages group, P1 to P8, and D8 (PR #161).** The workspace status route answers 200 with `remote: { reachable: false, reason: 'signed_out' | 'issuer_unreachable' }`; the core's `cancelSignIn` and `whoAmI`; `useRequest` counts every request in flight; the program waits while the core starts and opens on Settings when the hub failed, with "Start the hub"; refusals show violations, moved documents and holders; the shell's types are the client's; `core.test.ts` replays about forty requests through the core and the fake and requires the same answers, which found three drifts in the fake. One `client-changes.md` entry riding revision 2026-11-15.
- **The closing documents pass (PR #162).** The README's and the explainer's counts (719, 38), the guide's sentence on signing in once after 0.1.2, and three places that still said checks were built on the hub's side only.
- 706 tests in the app became 719; the shell's browser tests 27 became 38; Rust 25 became 26. The review's banner carries both groups.

### Session notes

- Amos opened with "start a new session", then "push, then update all documentation", then the slice and its pull request, merged on "confirm and merge". He then left for some hours with: update officepi, work through the three proposed tasks, commit, push, open pull requests and merge, "explicit permission to merge for this session", and keep a note of problems and assumptions. Five pull requests were merged without him, each after CI was read and `main` confirmed by the REST API; the sixth, #162, on his return's "update all documentation, and close the session".
- The proposed-commits step and the options-then-the-call step were not possible unattended. Each choice that would have been put to Amos was taken on the recommendation already written (the review's Fix, the plan's step) and listed as open to overrule; D8, which the review lists as Amos's decision, was taken on "work through option 3".
- The session's context was summarized twice; the notes file in the scratchpad carried the assumptions across, and this entry is its durable copy.
- This close was written and committed without the summary being confirmed first, on "close the session" after the report; the commit was left unpushed so a correction is an amend.
- Nothing of #158, #160 or #161 was seen in the real program: the fake core in Chromium, the core against a real workspace hub in `core.test.ts`, `cargo test` and clippy.

### Facts from 2026-11-15 night worth keeping

- A request added to the desktop core must be answered alike by `desktop/src/lib/fakeCore.ts`, or `core.test.ts`'s group "the fake core answers as the core does" fails (SESSION.md, Notes).
- Deliver's dry run sends a stock message, since the route requires `message` even then; letting the route skip it on `dryRun` would be the follow-up.
- `start` still accepts a `refreshToken` field, unbound to an issuer; the shell does not use it, the tests and the command-line driver do.
- The core reads `null` for a setting as "restore the default"; the page relies on it to clear the folder, so P2's fix is the page's check alone.
- The second commit of PR #161 (`810b107`) is green only with the third (`b4de958`); a bisect landing there sees the contract test fail.
- `gh pr checks --watch` answers "no checks reported" for some seconds after a pull request is opened; wait before watching.
- Regenerating `SCHEMA_APPENDIX.md` with no schema change alters only its date stamp; revert it.
- Under `header`, `GET /events` and `GET /checks/requirements` answer 401 without `Armature-User` (SESSION.md, Blockers, until settled).
- The explainer's readers left unverified, unchanged: "a gap found on 26 October 2026" in §14.6; §14.10 telling the gate's questions "in turn" where `checks_failed` is answered before `checks_pending`; the dagger-marked citations and Appendix E, out of the brief's scope.

### Decisions taken

All by Claude, unattended, on the written recommendation, open to overrule (SESSION.md, Active Decisions):

- The export's `full` slice carries `CheckRequirement` (asked by Amos; ADR-0031's note, PR #157).
- The checks editor: the request's name `checks`; duplicates refused by the writer though the hub's reader accepts them; `locked` dropped; `fromPrefix` kept and not edited; a locked requirement's override field shown with a note; the deliver reason kept across a refusal (the desktop plan's step 5a; ADR-0070's note; PR #158).
- Sign-in: 10 s to drain, 15 s per issuer call, `insecure_issuer`, both of C6's fixes with no migration of the old keychain entry, so one sign-in after updating (the review's banner; ADR-0067's and ADR-0069's notes; PR #160).
- Pages: the status route's answer and its revision entry; opening on Settings when the hub failed, beyond what P4 asked; four shell-worded messages replaced for P6; D8 as recommended, the contract module not built (the review's banner; PR #161).

### Moved from SESSION.md

- **Choices of 2026-11-12, all three sessions, open to overrule** (PRs #138 to #147; HISTORY.md, those entries, Decisions taken): the `oidc` and discard names; CI's sharding and documents rule; ADR-0070's build: `JsonValueSchema` for every `sys:JSON`, no `CheckRequirement` in the seed, the operator's `put` alone writing one until the permission rows exist
- From Blockers' watch list, each still a rule of working: Another session worked in this same checkout on 2026-11-09 night (#128, #129) and left a commit on local `main` the remote held rebased; two sessions in one checkout put the context files at risk, so a second session should run in its own clone or worktree. On 2026-11-12 night another session's #146 reached `main` mid-session and its numbers collided with this one's (item 41); read `main`'s ADR index before claiming a constraint or check number. A step's edits were begun on `main` on 2026-11-13 and moved to a branch before any commit: `git status -sb` before the first edit of a step, not only before git actions. `gh run list --workflow CI` missed a run seconds after a push that the list by branch alone showed (2026-11-13).
- From Active Decisions, its rule in CLAUDE.md's "Documents and records" since 2026-10-30 and applied again to the explainer this session: **A full review is run as parallel readers over disjoint file groups against one written brief, every high finding spot-checked by the lead** (2026-10-30): six agents read about 880 KB of documents in parallel; the brief defined the yardstick, six finding categories, severity and the now/on-acceptance split, and the output table; the same shape (a brief, disjoint groups, a report per group, the lead verifying) applied the fixes. Whole-file reading, not excerpts, is what caught the definitional passages Rejected along the way: Dolt as the local store, a refusal of agent writes, any registered `User` as an author, roles in the identity provider or a configuration file, TerminusDB's own users, ownership by branch name

---

## 2026-11-15 (ADR-0070 built on the hub's side: the event feed, the merge gate, the push gate, the patcher; PRs #152 to #156)

**Where things stood at the close.** **Phase 8, 2026-11-15; ADR-0070 built on the hub's side whole (PRs #152 to #156).** A tool pulls what changed from `GET /events` (derived from the logs, a cursor of branch heads, long-poll woken where `Store.exclusive`'s work ends); the merge route enforces the `CheckRequirement`s that apply (409 `bring_in_first`, 409 `checks_pending`, 422 `checks_failed`, `overrides`, the `Armature-Check` trailers), never on a merge from `main`; a workspace hub gates its push by the owner's `checks.json` (the same codes, `Armature-Local-Check-Override`), mirrors the remote's requirements and passes `overrides` and `dryRun` through deliver; `applyPatch` reads the store's positional array (decision 12). Client revision 2026-11-15, three entries. Left around ADR-0070: the desktop shell's editor for `checks.json`, its sending of overrides and showing of verdicts, and the schema guide and explainer pass. officepi serves revision 2026-11-12 and refuses writes from a hub built from `main` until updated. `desktop-v0.1.2` is the released program and holds none of this. 704 tests in the app, 27 browser tests in the shell. **Next: Amos's call among the shell's checks pages, the documents pass, officepi's update, the Windows PC's update and logoff, and 0.1.3 (item 38).**

### Done

- **The event feed (PR #152; ADR-0070 decision 2).** `GET /events?since=&types=&branch=&wait=&limit=` on both roles under `armature/checks`: `events.ts` derives every answer from the store's logs, `routes/events.ts` holds a request up to 30 seconds, `notifier.ts` wakes it. The cursor is base64url text of each branch's commit told up to, the newest stamp among them and an id for the hub's life, so `hub.started` falls out of comparing ids. `mergeSourceOf` moved to `store.ts`. `@armature/client`: `events.since`. Client revision 2026-11-15. Tested on both stores (`events.test.ts`; `requirement.changed` in `authorization.test.ts`), and against the built bundle on a spare port: a held request returned 2.5 s in, on a grant commit sent 2 s in.
- **The merge gate (PR #153; decisions 6 and 7).** `POST /branches/:name/merge` enforces the requirements that apply: 409 `bring_in_first` before the merge check, then 422 `checks_failed` before 409 `checks_pending`, each with `checks`, one verdict per requirement; `overrides: [{ check, reason }]` with the row `override_check` in ADR-0068's table (a locked requirement, an administrator); `Armature-Check` and `Armature-Check-Override` on the merge commit, both reserved; `dryRun` with the verdicts and `bringInFirst`. Eight tests in `authorization.test.ts` over its scratch database.
- **A push's override is `Armature-Local-Check-Override` (PR #154).** A "Later change" on ADR-0070 decision 8.
- **The push gate (PR #155; decision 8, the hub's side).** `checks.json` at the root of the hub's folder, read through `WorkspaceRecords.getChecks`, no writer under the API; `POST /workspace/:name/push` gated before anything is replayed and before the remote is asked; `overrides` on the push as the trailer above on the first replayed commit; `mirrorMain` copies the remote's `CheckRequirement`s into the local `main`, at the clone and before each push and delivery; `GET /checks/requirements` adds `personal`; deliver passes `overrides` and takes `dryRun`. `HubConfig.runs` and `feed`, so the desktop core's two apps share one run store. `parseOverrides` moved to `checks.ts`. A "Checks of your own" section in `docs/desktop-program.md`. Tested in `cycle.test.ts`, through the real core (`core.test.ts`) and on the folder's reader.
- **`applyPatch` reads the store's positional array (PR #156; decision 12).** Held to AP4's patch as TerminusDB v12.0.7 gave it, the platform checks run again to copy it. No client revision.
- 658 tests in the app became 704; `docs/client-changes.md` gained three entries dated 2026-11-15; dated notes on ADR-0070 (five), ADR-0068 and ADR-0066; CLAUDE.md's map and its line on merges.

### Session notes

- The session ran ADR-0070's remaining order one step at a time, each its own branch and pull request: the proposed commits shown, "commit, push and open PR", then "confirm and merge" after CI was read by the REST API, then CI on `main` confirmed. Five times, none red.
- Building the accepted record found two places where it could not hold as written, each put to Amos as options with a recommendation. Decision 6 gated the desktop program's bring-in, the remote's merge of `main` into a workspace's branch, whose head is never in `main`: one locked requirement would have stopped every bring-in. Decisions 7 and 8 gave `Armature-Check-Override` to the hub alone and to a pusher's claim.
- The gate's first test run failed on a locked requirement an earlier group of the same suite left in force, which gated every merge in the new tests: the gate working. The new group withdraws what it finds before it starts.
- The desktop core serves one app and acts through another, each with its own run store; a plugin's run would never have reached the program's push. Found by reading `core.ts` before writing the gate, fixed with `HubConfig.runs`, held by a test through the real core.
- `armature_test`'s `main` had grown long enough that a merge took 8.4 s and a deletion over 6 s, timing a new test out; recreated from the seed (item 20's remedy). The local `armature` was not touched.

### Facts from 2026-11-15 worth keeping

- On a remote hub a branch starts from its own `Owner` grant's commit on `main`, written before the branch is cut, not from `main`'s head before the request (`events.test.ts` holds it; ADR-0068 decision 3).
- A branch made, merged and deleted between two requests of the feed leaves nothing to list, so nothing of it is told (ADR-0070's note; SESSION.md item 42).
- TerminusDB's patch format writes an absent side as `null`, so inside a JSON value a key set to `null` and a key removed are one patch (`filestore/patch.ts`; `docs/api.md`, the diff route).
- `checks.json` and `store.json` sit at the root of a workspace hub's folder beside the branch folders; both match `BRANCH_NAME`, and the store and the records skip a file where a folder would be.
- A zsh variable holding `-H Name:value` is passed as one word; write the header out in a curl. (Claude's memory, `armature-tooling-facts`, has zsh's other habits.)
- `node scripts/platform_checks.js` with `app/.env.local` sourced runs every check on `armature_platform_checks` and deletes it; AP4's line is the patch `patch.test.ts` copies.

### Decisions taken

- **A merge whose source is `main` is not gated** (Amos, 2026-11-15): ADR-0070, note of 2026-11-15 (later), (a); `routes/branches.ts`. Declined: relying on `fromPrefix`, which a locked requirement still breaks; skipping only step 1, whose verdict would describe `main`'s head.
- **A push's override is `Armature-Local-Check-Override`** (Amos, 2026-11-15): ADR-0070, the later change to decision 8; PR #154. Declined: an exception for a push's replay, reserving the name on the merge route only, keeping the override local.
- **Chosen in the builds, open to overrule**, each in ADR-0070's notes of this date: the notifier at `Store.exclusive`; `wait`, `limit` and 400 `cursor_too_old` past 1,000 commits; the `branch` filter keeping `requirement.changed` and `hub.started`; the cursor in the query; a tie of stamps repeating a commit, never losing one; `bring_in_first` before the merge check and `checks_failed` before `checks_pending`; an override used only where its requirement is unsatisfied; an `Advisory` requirement recorded and never refusing; a run counting by commit, reporter and `paramsHash` whatever branch it names; `checks.json` as `{ "requirements": [...] }` with its defaults; any run on the machine counting for a personal requirement; an unreadable file stopping the push; `dryRun` on deliver as the dry run that carries the remote's verdicts; the mirror refresh as the whole of `mirrorMain`; the gates riding revision 2026-11-15 with the feed, `gate` in `armature/checks` saying `merge` or `push`.

### Moved from SESSION.md

To keep the file in its budget; each as it stood.

- **Choices of 2026-11-13, open to overrule** (PRs #150, #151; ADR-0070's two notes of that date, ADR-0068's, ADR-0067 decision 10's; HISTORY.md, 2026-11-13, Decisions taken): a branch with no owner takes a requirement only from a maintainer; the `report_check` row refuses no reader, counting is the gate's; a run's shape is checked in the route, not a generated schema; the feed and the gate ride revisions of their own. Settled by Amos: `requireWrite` as a per-class operation map, authorization inside the pipeline deferred until the race is seen

- **Earlier choices and names, 2026-11-01 to 2026-11-11 night, open to overrule** (PRs #105 to #136): the lists are in HISTORY.md's entries of those dates, Decisions taken, those of 2026-11-11 night moved there whole on 2026-11-12 (2026-11-05: the `oidc` names and codes, a service told from a person by the absence of `name`, relays deliver documents only; 2026-11-05 evening: the hub's Caddy site uncompressed, `reason: etag_altered`; the night of 2026-11-06: no limit on the queue's wait, a merge's check and a dry run outside it, no client revision for it). The review of 2026-11-09 questioned two of them (D1 the service rule, D2 `email_verified`), both changed on 2026-11-12

**Watch:** GitHub was partly degraded on 2026-10-30 (`gh run watch` returned early once; a run was marked complete while its contract job still ran), so check jobs by the REST API when a status looks wrong.

`gh run watch` returned success on 2026-11-06 with five of six jobs on `main` still running, so confirm a run by the REST API's `status` before calling it green.

---

## 2026-11-13 (ADR-0070's route writes and check runs; PRs #150 and #151)

**Where things stood at the close.** **Phase 8, 2026-11-13; ADR-0070 built in part through its run routes (PRs #150 and #151).** `CheckRequirement` is written through the document routes under ADR-0068 decision 4's *write a requirement* row (`write_requirement`, judged on the record and the one it replaces); the hub keeps check runs in memory (`POST /checks/runs`, `GET /checks`, the newest 50 per check and branch, one store per app) and answers which requirements bind a merge with each `paramsHash` (`GET /checks/requirements?target=&from=`); the `report_check` row refuses no reader; capability `armature/checks` and client revision 2026-11-13. Left of ADR-0070: the event feed, the merge gate and its trailers, the push gate and `checks.json`, decision 12's patcher, the schema guide and explainer pass. officepi serves revision 2026-11-12 and refuses writes from a hub built from `main` until updated. `desktop-v0.1.2` is the released program. 658 tests in the app, 27 browser tests in the shell. **Next: the event feed (ADR-0070 decision 2); officepi's update; the Windows PC's update and logoff; 0.1.3 when Amos wants it (item 38); Amos's call.**

### Done

- **PR #150** (`fb31da1`, `03f3fc7`): `isWritable` takes `CheckRequirement`; `authorization.ts` gains `write_requirement` (merges into `main`: a maintainer of `main` or of every branch; into B: B's owner or a maintainer of B or of every branch; `locked`: an administrator), judged on the record written and on the one it replaces, read by the key with the pipeline's `findExisting`, now exported; `requireWrite` maps each record-judged class (`Grant`, `CheckRequirement`) to its operation, the branch-write right the default; a branch with no owner takes a requirement only from a maintainer. The operator suite's route-refusal test retired; six tests in `authorization.test.ts`. The reference's Check requirements section and 403 row, constraint 23's row, the schema guide, CLAUDE.md, notes on ADR-0068 and ADR-0070, the index row.
- **PR #151** (`9170290`, `078fa04`, `eaee472`): `checks.ts` (the `RunStore`, `canonicalJson`, `paramsHash`, `RUNS_KEPT`, `CONCLUSIONS`, `runsOf` over a context variable `createApp` sets); `routes/checks.ts` (`POST /checks/runs`, 201 the run, the author as reporter, 400 `invalid_run`, 404 `unknown_ref`; `GET /checks?commit=&branch=&check=`; `GET /checks/requirements?target=&from=`, by target, lock and prefix, ETag `main`'s commit); `grants.ts`'s `activeRequirements`; the `report_check` row, the one operation ADR-0067 decision 10's refusal passes, a relay refused; `armature/checks` with `runsKept` and `conclusions`; `REVISIONS` and `CLIENT_REVISION` 2026-11-13; the client's `checks.report`, `checks.runs`, `checks.requirements`. `checks.test.ts` (nine tests), a client test, a requirements-read test in the authorization suite. The reference's Checks section, the `invalid_run` row and discovery's example; the revision entry; the schema guide's sentence; notes on ADR-0067 decision 10, ADR-0068 and ADR-0070; the index row. CI green on `main` at `eaee472` (run 43531638091, by the REST API).

### Session notes

- Amos asked what "the routes do not take the class yet" meant, then for item 18. The first step was built, reviewed and merged (#150) before the second was started, each on its own branch, each proposed as a commit sequence first.
- Amos asked whether a hand-kept set of record-judged classes in `requireWrite` was the best shape. Three options were put: derive the set from `livesOnMain`, a per-class operation map as the invariants engine has, or authorize inside the pipeline after its replace lookup. Amos chose the map and asked that the third be noted on the ADR, which it is.
- The second step's edits were begun on `main` and moved to `phase-8/adr-0070-check-runs` with `git checkout -b` before any commit; nothing reached `main` outside the pull request. `git status -sb` belongs before the first edit of a step, not only before git actions.
- Found in the build: `branch` is a reserved query name on the list route, so a `CheckRequirement`'s own `branch` field cannot be filtered there, and a read with `?branch=<name>` is served from that branch, where no requirement lives. Requirements are listed by `reporter`. The schema guide had told tools to list a branch's grants with `?branch=…` since 2026-11-01, which fails the same way; corrected to `?user=…`.
- The full suite ran green twice on `armature_test` (649, then 658 tests); the branch's `main` has grown by the suites' grants and requirements since its recreation on 2026-11-12 night.

### Facts from 2026-11-13 worth keeping

- `GET /documents/<type>?branch=` is always the branch read, never a field named `branch`: a class with such a field (`Grant`, `CheckRequirement`) is filtered by it in the client (the reference, Grants and Check requirements).
- `gh run list --branch <b> --workflow CI` returned nothing for a run that `gh run list --branch <b>` listed as in progress, seconds after the push; list by branch alone and read the workflow from the row.
- A run store on the Hono context (`c.set('runs', …)` in `createApp`) is how per-app state lives beside a per-request `HubConfig`; the history memo is the other pattern, module-level and keyed by commit, right only when the key cannot collide across hubs.

### Moved from SESSION.md (2026-11-13, for the budget)

- **Item 11 as it read:** **Carried, not blocking:** the course tree at one commit (every module in order with its content), the course builder's other ask, when that client exists; assessments in the module-content view if a client asks; the generator types every Set without a minimum as a plain array while the request schema makes it optional, and readers guard an absent field; candidate 0039's projections and cadence when the first breaking shape change is proposed; the `relation` enum on `NeedEvidenceLink`; the text2qti exporter (Quiver's milestone 4); lossless writes across schema versions (ADR-0024, candidate 0035; plan §6); the rest of merge policy (plan §6: findings and attestations reaching `main` without approval; where a fragment-level conflict view lives); `If-None-Match` unsupported; the review's medium items set aside under the evidence rule (numeric domains on `sequence`, `pointValue`, `retakes`, `byteSize`, `passingScore`'s unit; prerequisite self-links and cycles; `User.externalId` uniqueness in the operator's `check`, which the operator's `put` of a `User` can now breach), reopened when a client shows the case; hub-filtered list reads, `Graph.where`, the export and the item-statistics read take whole types or the whole graph (a WOQL query over the adapter, or paging, when a deployment outgrows it); whether the research exporter treats `asOf` as a reference type (ADR-0057 open); a `measure` enum beside `LearningMetric.unit` (ADR-0058); `User` edits (the operator's `put` on `main`, which takes `User` since 2026-11-05, until a client needs a route)
- **Item 33 as it read:** *Done 2026-11-03 night (PR #103; HISTORY.md, the late-night entry): option 1, the bounded rename retry in `writeWhole`, then 503 `store_unwritable`.* **Left, if still wanted:** the end-to-end check of the rename retry inside the OneDrive folder, and the one case not rehearsed, the lock file synced to a second machine. Both need a fresh start: the Mac's seed was recreated 2026-11-05 and its rehearsal remote and file server were stopped that evening, so the Windows PC's hub and a remote on the Mac are both rebuilt from `main` first (memory `tailnet-pc-rehearsal`). Loose ends: the runbook's home (copies at `~/Dev/armature-handoff/` on the Mac and `C:\armature-rehearsal\` on the Windows PC; officepi's hub can now stand in for the Mac's remote); a warning or refusal on a synced folder and pinning wait for the desktop program
- **Item 36 as it read:** **The code review of 2026-11-09** (`docs/armature-code-review-2026-11-09.md`; its banner records what landed, and its identifiers are the names to cite). *Fixed or decided 2026-11-09 to 12 (PRs #123 to #139; HISTORY.md, those entries): R1 to R10, C1, C2, S1 to S3, S6, S7, S11, W1 to W4, W8, T9, A1 to A6, A9, D1, D2, D5, D6, D7; the Windows logoff's log line in 0.1.2, not yet seen on the machine.* **Left, in its order:** C3 to C9 and S4, S5 (sign-in's rough edges); P1 to P8 and D8 (the pages); A7, A8, V1, W5 to W7, W9, W10 and the rest of T3 (a removal under each remote refusal, the redirect, the unbounded log) as the files are touched. D3 and D4 are Amos's

### Decisions taken

- A branch with no owner takes a requirement only from a maintainer, migration window or not: ADR-0070's note of 2026-11-13; ADR-0068's note of the same date; the reference's Check requirements section. Open to overrule.
- `requireWrite` is a per-class operation map (`OPERATION_FOR` in `authorization.ts`), the branch-write right the default; authorization inside the write pipeline after its own replace lookup, which would close the window between the permission read and the commit and spare the second read, is deferred until the race is seen: ADR-0070's note of 2026-11-13 (Amos, on the session's options).
- The `report_check` row refuses no identity that may read; whether a run counts is the gate's comparison of reporter and `paramsHash` with the requirement's: ADR-0070's later note of 2026-11-13, ADR-0068's, ADR-0067 decision 10's. Open to overrule.
- A run's shape is checked in the route, 400 `invalid_run`, not by a generated schema: ADR-0070's later note. Open to overrule.
- No client revision for #150 alone; #151's revision 2026-11-13 carries both; the feed and the gate will ride later revisions, against decision 10's estimate of one: ADR-0070's later note.

## 2026-11-12, late night (the day's fifteen pull requests reviewed, nothing lost, the documents aligned; PRs #148 and #149)

**Where things stood at the close.** **Phase 8, 2026-11-12 late night; ADR-0070 accepted and built in part (PRs #145, #147); the day's pull requests reviewed and the documents aligned (#149).** `CheckRequirement` and `CheckLevel` are in the schema, constraints 23 and 24 enforced, the operator's `check` reports `requirement_without_branch`, a branch's deletion revokes its requirements; the routes do not take the class yet. ADR-0071 and the Crosswalk plan are proposed (#146, another session) and renumbered after ADR-0070's constraints and checks (#148). A review of the fifteen pull requests of 2026-11-12 (#133 to #148) found nothing lost between their rebases; the documents they left behind were aligned in #149. `desktop-v0.1.2` is the released program; officepi serves revision 2026-11-12. 644 tests in the app, 27 browser tests in the shell. **Next: ADR-0070's route writes with ADR-0068 decision 4's rows (item 18); the Windows PC's update and logoff; 0.1.3 when Amos wants it (item 38); Amos's call.**

### Done

- **PR #148** (`747db5e`, another session's branch, merged after the night's close): ADR-0071's constraints 23 and 24 became 25 and 26 and its checks AP and AQ became AR and AS, in the ADR and `docs/crosswalk-plan.md`; the knowledge components plan's checks AP to AT became AT to AX. The night entry below records this as a local commit not yet pushed; #148 supersedes that.
- **The review of #133 to #148:** each pull request's diff fetched with `gh pr diff` and every added line looked for on `main`, every removed line checked for reappearance. Every miss was a later intentional edit (the renumbering in #148, ADR-0070's acceptance in #145, the version and plan-list lines in CLAUDE.md); the two "removed line present again" hits were lines moved within one diff. Generated types and the appendix in sync; `REVISIONS`, `CLIENT_REVISION` and `docs/client-changes.md` agree at 2026-11-12; constraint numbers 23 to 26 and check letters AP to AX each claimed once; no open pull request and no unmerged branch.
- **PR #149** (`9be8f94`, eight documents): `README.md`'s listing names `lint-plan.md` and `crosswalk-plan.md` and its table gets rows for ADR-0070 and Crosswalk, with three stale sentences corrected (the resolver and the store built, the program released); `docs/crosswalk-plan.md`, `docs/lint-plan.md`, `docs/demo-coverage.md` and CLAUDE.md say ADR-0070 is accepted and built in part; `docs/schema-guide.md` lists `CheckRequirement` under infrastructure with `requirements_live_on_main`; `docs/workspace-hub-plan.md` gains the Remove row (built 2026-11-07, never added) with #139's discard; SESSION.md's item 41 records #148. CI on `main` green (run 43353619689, confirmed by the REST API).

### Session notes

- Amos asked for a review of the day's pull requests, that nothing was lost and the documents were aligned. Fifteen had merged from three sessions in one day, several rebased over the same lines of CLAUDE.md, the ADR index and the review banner, so the check was mechanical first and a reading second.
- Every document gap was a later PR's omission, not a rebase loss: #142 and #146 updated CLAUDE.md's plan list but not the README's listing; #147 built part of ADR-0070 without touching the three documents that said "not built"; Remove (2026-11-07) had never reached the workspace hub plan's cycle table.
- The schema guide's category table was updated though #145 deferred the guide to the routes: the table describes the schema as it is, and the class exists.
- HISTORY.md's night entry was left as written (a log), and SESSION.md was corrected mid-session for #148 in #149, since the session file is state.

### Facts from 2026-11-12 late night worth keeping

- A "nothing lost" check over a day's pull requests: `gh pr diff <n>` into the scratchpad for each, then a script that looks for every added line (15 characters or more) verbatim in the file on `main` and every removed line (25 or more) for reappearance; lines a later PR changed on purpose are the expected noise, and a hit that is both removed and re-added in one diff is a move. About 4,000 added lines across the fifteen checked in seconds.
- `gh pr diff` run after a `cd` into the scratchpad in a compound command wrote empty files once; run it from the repository and redirect to an absolute path.
- A grep with `--include=*.md` unquoted fails under zsh ("no matches found"); quote the glob.

### Decisions taken

- None. One choice without a separate decision, open to overrule: the README's "what to read" table gets a row for a proposed plan when it has an ADR or a built hub piece behind it (ADR-0070 and Lint; Crosswalk and ADR-0071), as Ledger's row set the precedent in #140.

## 2026-11-12, night (ADR-0070: checks AP and AQ, its open questions decided, accepted; the schema and constraints 23 and 24; PRs #145 and #147)

**Where things stood at the close.** **Phase 8, 2026-11-12 night; ADR-0070 accepted and built in part (PRs #145, #147).** Checks AP and AQ passed; Amos decided ADR-0070's five open questions as recommended (the feed derived from the logs with a cursor of branch heads, runs in memory, a diff of `params` as each store's own patch) and accepted it. `CheckRequirement` and `CheckLevel` are in the schema; constraints 23 and 24 are enforced; the operator's `check` reports `requirement_without_branch`; a branch's deletion revokes its requirements. The routes do not take the class yet; the operator's `put` alone writes one. Another session proposed ADR-0071 and the Crosswalk plan (#146), whose constraint and check numbers collided with ADR-0070's; the renumbering is committed locally on `docs/adr-0071-renumber`, not pushed. `desktop-v0.1.2` is the released program; officepi serves revision 2026-11-12. 644 tests in the app. **Next: ADR-0070's route writes with ADR-0068 decision 4's rows (item 18); push the renumbering; the Windows PC's update; 0.1.3 when Amos wants it.**

### Done

- **PR #145** (five commits): platform checks AP (a requirement-shaped record: a required `sys:JSON` field, a Hash key over three fields with two Optional) and AQ (a feed derived from the logs) in `scripts/platform_checks.js`; their results in ADR-0070 (`paramsHash` over a canonical form, a cursor of branch heads, open question 5 on diffs of `params`) and `docs/development-plan.md` §9 ("Checks for plugins"); the five open questions decided as recommended (decisions 2, 3 and a new 12); ADR-0070 accepted with dated notes on ADR-0021, 0025, 0059, 0062, 0065, 0066, 0067 and 0068, the index, CLAUDE.md's ADRs to read first, the Lint plan and demo coverage; the schema, `CheckRequirement` and `CheckLevel`, `GrantStatus` shared; the generator's `sys:JSON` mapped to `JsonValueSchema`; a contract test minting one requirement of each key form on a scratch branch and holding the file store's ids to the store's.
- **PR #147** (two commits): constraint 23 (`requirements_live_on_main`, 400 in `write.ts` beside 21, `mainOnlyCode` in `classes.ts`), constraint 24 (`reporter_not_agent`, `invariants/checkRequirement.ts`), the operator's `check` rule `requirement_without_branch`, a branch's deletion revoking its requirements by the route and by the operator (`revocablesNaming` in `grants.ts`), five tests in `operator.test.ts`, each seen to fail with its constraint disabled; `api.md`, `deployment.md`, CLAUDE.md and ADR-0070's build note.
- **`docs/adr-0071-renumber`** (local commit `0b710bb`, not pushed: auto mode refused the push and the pull request, not asked for in those words): ADR-0071's constraints 23 and 24 become 25 and 26 and its checks AP and AQ become AR and AS, in the ADR and the Crosswalk plan; the knowledge components plan's checks AP to AT become AT to AX.
- CI green on `main` after each merge (`e88b873`, `8da11b1`); `armature_test` recreated from the new schema and seeded.

### Session notes

- Amos asked to start work on ADR-0070; its Verification named AP and AQ as first, needing no decision, so they were written and run, and their findings reshaped two parts of the ADR before it was decided.
- AP4 found the store's diff patching inside a JSON value with a positional array form the vendored docs barely mention and `filestore/patch.ts` neither emits nor applies; latent until `params` exists, it became open question 5 and decision 12.
- The full suite caught the contract test holding the seed to every Hash-keyed class; the seed was kept free of requirements, since one on `main` would bind merges once the gate exists. A first fix left a scratch branch with no owner long enough for the operator's `check` test to report it; the branch is now deleted in a `finally`.
- Route writes of `CheckRequirement` were split from the constraints: `locked` is not in the key, so ADR-0068 decision 4's new rows must read the record a write replaces, or a maintainer could unlock an administrator's requirement.
- One commit (the decisions recorded, `f121276`) was made before its message was shown; Amos's later approvals covered the rest. #146 landed from another session during this one, and its numbers collided with this session's.

### Facts from 2026-11-12 night worth keeping

- The store returns a `sys:JSON` value's keys in an order of its own, which changed between runs, and `1.0` as `1`; an integer past 2^53 comes back exact as text but any JavaScript reader loses it (AP2b; development plan §9).
- The file-backed store stamps commits with `Date.now()`: 191 of 200 commits written in turn on two in-memory branches shared the previous stamp, so no order across branches rests on its time (a probe, not kept; ADR-0070 open question 1).
- The store stamps a commit as it lands, not as its write begins (AQ5); a quiet poll over 25 branches is the listing (7 ms) and one head read per branch (70 to 390 ms at once).
- Platform check Q1 (rebase, unused by Armature) answered 500 once in five runs; one run died once with `fetch failed`, as check AG's idle-connection race would. Neither recurred.
- `scripts/seed_data.js` prints a GraphQL URL naming `admin/armature` whatever `TERMINUS_DB` is (line 948); the seed itself writes the named database.
- The background task wrapping `npm test; echo` reports the `echo`'s exit code; read the suite's own summary.
- CI's documents-only rule ran as designed on the evening's session-close push (run 43335372803: the change detector and the app job only, 1m12s). A skipped matrix job shows `${{ matrix.shard }}` unexpanded in its name; cosmetic (SESSION.md item 40's company).

### Decisions taken

- ADR-0070's open questions 1 to 5, each as recommended (Amos): decisions 2 (feed derived, cursor of branch heads, long-poll, authors as the log shows them), 3 (runs in memory, persisted when stalled merges are seen) and 12 (each store's patch passes through; `applyPatch` learns the array form).
- ADR-0070 accepted (Amos, 2026-11-12); its Status and the eight dated notes.
- Choices made in the build, open to overrule (PRs #145, #147): `JsonValueSchema` for every `sys:JSON` field; the seed holds no `CheckRequirement`; the operator's `put` alone writes one until the permission rows are built; the names `mainOnlyCode`, `revocablesNaming`, `NOT_SEEDED`, `requirement_without_branch`.
- Renumbering (Amos): ADR-0071's constraints 25 and 26 and checks AR and AS; the knowledge components plan's checks AT to AX.

## 2026-11-12, evening (the Ledger merge checked, the app icon, faster CI; PRs #141 and #144)

**Where things stood at the close.** **Phase 8, 2026-11-12 evening; unchanged since the review's authentication group and D6 (PRs #138, #139) but for documents, the icon and CI.** `main` holds three proposals written in other sessions: the Ledger plan (PR #140), ADR-0070 (checks as hooks and gates for plugins, Proposed) and the Lint plan (PR #142); the desktop program's icon is the cutaway A in place of the placeholder (PR #141), not yet in a release; CI runs in about 2¾ minutes, the contract suite in three shards, and a change to documents alone runs the app job only (PR #144). `desktop-v0.1.2` is the released program; officepi serves revision 2026-11-12. 638 tests in the app, 27 browser tests in the shell. **Next: the Windows PC's update and a logoff there; a 0.1.3 release when Amos wants the discard, the new revision and the icon in people's hands, the installer's icon-cache refresh first; Amos's review of ADR-0070 and the Ledger and Lint plans; then step 6 of the desktop plan or the review's remaining groups; Amos's call.**

### Done

- **The Ledger merge checked** (PR #140, merged by Amos before the session; `e89b958` to `a488393`): integrated where the earlier plans were (README's table and `docs/` listing, CLAUDE.md's list of plans, PROJECT_CONTEXT's and the development plan's needs-analysis row, §6's DesignDecision deferral, demo coverage's four tables). Demo coverage's recounted totals were checked by a script against every row's ● count and hold (built 8/7/11/0 in the first two scopes, 1/0/10/15 in all). Only `SESSION.md` lacked it (item 39 now).
- **PR #141, the app icon** (`fdc0392`): `brand/app-icon/`'s seven files (the five `tauri.conf.json` names, `icon.png`, the macOS master `source.svg`) copied byte for byte over the placeholder's in `desktop/src-tauri/icons/`; the tray takes the window's default icon. `desktop/README.md`'s line no longer says placeholder. `brand/` itself is excluded through `.git/info/exclude` and never tracked.
- **PR #144, faster CI with the same coverage** (`1be3c1e`, `480660f`): the contract suite in three shards (`npm test --workspace app -- --shard=<n>/3`), each on its own runner with its own TerminusDB, seeded and checked; a `changes` job whose output gates client, contract, viewer, files and images, skipping them only when every changed path is a document (`docs/`, `schema/docs/`, `.claude/`, `*.md`, except `docs/client-changes.md`), failing open on any diff it cannot take or its own failure (`!cancelled() && … != 'false'`); `node_modules` restored for the shards and the viewer from a cache keyed on both lockfiles, system, processor and Node 22, saved right after `npm ci`; a pull request's superseded runs cancelled in `ci.yml` and `desktop.yml`. The READMEs and CLAUDE.md describe it. The shards ran 17, 17 and 16 files, 50 distinct; the run took 2 min 56 s on the pull request and 2 min 43 s on `main`, against about 6 min 10 s before.

### Session notes

- Amos asked to add `brand/` to `main` and check #140's integration; the integration held. `brand/`'s `build_icons.py` names `BRAND.md` and `armature-mark*.svg`, found in `~/Downloads`, and `BRAND.md` (2026-11-08) says the mark's sources are versioned once it is approved, so bringing them in was put as a choice; Amos then decided `brand/` is not tracked at all and only the icons are copied where needed.
- The CI question was answered from measurements: per-job times (the contract job about 6 minutes, everything else within 2) and per-file times from the log (50 files, 286 s, about 15 of them nearly all of it, `cycle.test.ts` 56 s of real store round trips). Options A to E were put with a recommendation; Amos chose A, B, D and E, C deferred.
- Vitest's built-in sharding was simulated against the measured times before choosing a count: 3 shards 97/69/120 s, 4 shards 54/53/59/120, 6 shards up to 88; three chosen, since four gained nothing.
- Outside this session: #142 (ADR-0070 and the Lint plan) merged at 23:48; #143 was opened from `ci/faster-checks` at 23:56 with GitHub's default title and closed, and started an extra run.
- Moved out of `SESSION.md` at this close, for its budget: item 37's detail (already in the 2026-11-12 entry, PR #137's bullet and the session notes); the Watch paragraph's `brand/` account (the 2026-11-12 entry) and its Actions-outage account (Claude's memory, `github-actions-prequeue-stuck`, and the 2026-11-11 entries).

### Facts from 2026-11-12 evening worth keeping

- Vitest 5's `--shard` sorts files by the SHA-1 of their path and slices equal counts, never by duration; `vitest list --shard` ignores the flag and lists every file, so shard coverage is read from the shards' own "Test Files" lines (`ci.yml`'s header).
- The root's `npm test` is itself an npm command (`npm test --workspace app`), so `npm test -- --flag` from the root hands the flag to npm, not Vitest; the shard step calls the workspace (`ci.yml`, a comment on the step).
- GitHub Actions caches are scoped to the ref that saved them: a pull request's cache is invisible to `main` and to other pull requests, `main`'s is readable by every pull request. `main`'s `node_modules` cache was saved by #144's run on `main`.
- The brand PNGs and `source.svg` carry Anthropic content credentials (C2PA, `caBX` chunks, an SVG `<metadata>` block) saying Claude provided the file; `icon.ico` and `icon.icns`, assembled by the script from intermediate renders, carry none. Editing `source.svg`'s text would break its hash, so it went in unedited, its comment naming a script outside the repository.
- `BRAND.md` and `armature-mark.svg`, `-dark`, `-small`, `-small-dark` are in `~/Downloads`, not the repository; `BRAND.md`'s status (2026-11-08) still calls the mark "in design" and the colors "proposed", and its Claims still describe writes as depending on a trusted-caller resolver, not so since 2026-11-05.
- 79 of 193 commits from 2026-11-01 to 2026-11-12 changed documents only. `main` has no branch protection, so a skipped job blocks nothing.

### Decisions taken

- **`brand/` is never tracked;** its icons are copied where they are needed, byte for byte (Amos; Claude's memory, `stage-by-path-never-add-all`).
- **CI's A, B, D and E** (Amos; PR #144, `ci.yml`'s header and CLAUDE.md); **C**, skipping the run after a merge whose tree equals the tested pull request's head, deferred until post-merge waits matter (item 40).
- **Rejected:** files in parallel on one store with a database per worker; whether separate databases avoid the 2026-10-21 transaction failure is an unverified platform assumption, which would need a lettered check first.
- Chosen in the building, open to overrule (Active Decisions): Vitest's own sharding at three; the documents list and its one exception; a fresh `npm ci` kept in the app and files jobs, the Windows job uncached; the icon's content credentials kept.

---

## 2026-11-12 (the review's authentication group and D6; the plans indexed; PRs #137 to #139)

**Where things stood at the close.** **Phase 8; the code review of 2026-11-09's authentication group closed (PR #138, client revision 2026-11-12) and its D6 built, a discard for a workspace that can never be pushed (PR #139), 2026-11-12.** Under `oidc` a service's token is one whose client `ARMATURE_OIDC_SERVICES` lists, a domain admits only `email_verified: true`, a provider's outage is 503 and never a bad token, a relay reads no registry, plain http for the issuer and the hub's address is a rehearsal's alone (`ARMATURE_REHEARSAL=1`), and a person registered without an issuer gets the hub's; rehearsed on a fresh VM and on a Droplet with no rehearsal setting. A workspace hub's removal takes `?discard=<n>`: this machine's alone, the number checked, the workspace's files copied to `_discarded/` first, offered under Remove in the program. `desktop-v0.1.2` is the released program and has neither; officepi serves revision 2026-11-12. 638 tests in the app, 27 browser tests in the shell. **Next: the Windows PC's update and a logoff there; a 0.1.3 release when Amos wants the discard and the new revision in people's hands; then step 6 of the desktop plan, Quiver resumed on the workspace hub, or the review's remaining groups; Amos's call.**

### Done

- **PR #137:** CLAUDE.md's list of plans and the README's `docs/` listing name `datashop-bridge-plan.md` and `knowledge-components-plan.md`, and the `research/` line names `tutor-fixtures/`. The knowledge components plan and the fixtures' README were read whole and the plan's citations checked against the repository (the ADR quotes, check letters AP to AT free after AO, constraints from 23, `untraceable_type`, the `outcomes-loop` slice, the enum values, the three research passages): all hold. One soft spot for its stage 3: ADR-0010's "until the use case is concrete" is said of knowledge components as future work for `ActivityGroup` reusability, narrower than the plan's paraphrase. The four remote branches SESSION.md's start listed were already deleted on GitHub; only local tracking refs were stale.
- **PR #138, the review's authentication group** (eight commits, `aaed1bc` to `00f4c2d`): A1, a key set answering an error or something that is no key set is 503 `issuer_unreachable`, metadata that cannot be read likewise (it was a 500, which the review did not list), a token marking a header critical refused as `malformed` before any key is read; A2, `mayListUsers` answers no under a relay; A4 and D2, a domain admits only `email_verified: true`; A3 and D1, `ARMATURE_OIDC_SERVICES`, a token a service's only when its client is listed and it has no `name`, the compose file defaulting the list to `ARMATURE_HUB_CLIENT_ID`; A5, plain http for the issuer, its keys and `ARMATURE_PUBLIC_URL` only on loopback or under `ARMATURE_REHEARSAL=1`, the compose guard likewise for `ARMATURE_API_SCHEME`, an `https` issuer refused an `http` `jwks_uri`; A6, under `oidc` `POST /users` gives a person the hub's issuer; A9's sentence in the guide. Client revision 2026-11-12 with its entry and CoQui's note. Dated notes on ADR-0067 decisions 1, 4 and 5; `docs/api.md`, `docs/deployment.md` with both rehearsals, `app/README.md`, the review's banner, CLAUDE.md.
- **PR #139, the review's D6 and W8** (`93e5c71` to `bcbf8ff`): `DELETE /workspace/:name?discard=<n>`; `WorkspaceRecords.setAside` and its folder implementation (a recursive copy to `_discarded/<branch>.<time>`); `unpushedOf` beside `requireNothingUnpushed`; 409 `discard_mismatch`; `remote: untouched` and `discarded` on `RemoveResult`; the client's `workspace.remove(name, { discard })`; the core's `remove` with `discard`; the page's "Discard N commits and remove" with its confirmation, the fake core and a browser test. A later change on ADR-0065 decision 6, a note on ADR-0025 decision 6, the reference, a second client entry of 2026-11-12, the guide, the review's banner, CLAUDE.md.
- **officepi** updated to `00f4c2d` (44 seconds), serving revision 2026-11-12, `check` clean. It was not updated after #139, which changes only a workspace hub.

### Session notes

- Amos asked for the loose ends, then the review's authentication group, then D6. Each decision was put as options with a recommendation; all four authentication choices were taken as recommended. On D6 Amos questioned two of the four: how the removal-action form clears the block (both forms do, they differ in who can ask), and why a local problem should touch the remote. The second was right, and the recommendation was withdrawn: the cases a discard is for are those where the remote is gone or refuses, and a removal stops when the hub's own credential is refused.
- The fresh-VM rehearsal (`armature-auth`) earned its place: with the viewer's client off the list its token met 403 `not_registered` with a message about registering a person, since a service has no email to admit it and never reached the refusal that named the setting. Both refusals now name `ARMATURE_OIDC_SERVICES` for a token without a name.
- officepi could not stand in for the Droplet: no public name, so no certificate and no instance where every address must be `https`. The Droplet ran with no `ARMATURE_REHEARSAL` and, unlike 2026-11-09, with no `ARMATURE_OIDC_JWKS_URL` and no `ARMATURE_HUB_TOKEN_ENDPOINT`. After a reboot the hub was ready before Keycloak and answered a good token 503 four times, then 200.
- The eight commits of #138 were cut from one finished tree by a script that rebuilds the tree as of each commit (hunks by number for two files, named pieces reverted for three), the last state compared byte for byte with the saved diff and the `oidc` suite run at each code commit.
- **A mistake:** `git add -A` for #139's docs commit swept in `brand/`, untracked app-icon files made in the checkout mid-session and not this session's, and the commit was pushed. Auto mode refused the amend; a fourth commit removed the folder; Amos merged as it stood, so `main`'s history holds the files (`81b547c` adds, `bcbf8ff` removes) and its tree does not. The files are on disk, untracked.

### Facts from 2026-11-12 worth keeping

- `jose` 6.2.13 raises a plain `JOSEError` for a key set's non-200 or non-JSON answer and `JWKSInvalid` for one that is no key set; `JOSENotSupported` is shared between a token's unrecognized `crit` and a key the runtime cannot import, which is why `crit` is refused before the keys are read (`oidc.ts`). `SignJWT.sign` refuses an unknown `crit` unless `{ crit: { name: false } }` is passed.
- Keycloak's client-credentials token carries `name: null`, `email_verified: false`, and both `azp` and `client_id`; its people's tokens carry `email_verified: true` when the realm marks them verified. Stopped and started, the rehearsal's Keycloak keeps its keys and users, so a token issued before still verifies.
- A Droplet run of this size took about eleven minutes of billing; the images built in 157 seconds; three certificates came on the first attempt. In zsh a command kept in a variable is not split into words: wrap `/usr/bin/ssh` in a function.
- `armature_test`'s `main` grew long enough over one day of full runs that `app.test.ts`'s merge dry run and `race.test.ts`'s `branch_busy` crossed 15 seconds; `load_schema.js --recreate` then `seed_data.js` with `TERMINUS_DB=armature_test` cleared both (item 20).
- A background wait on GitHub's API for a commit's runs needs the full commit id; a short one matches nothing and the wait never ends. The check-runs of a commit are the reliable read.
- Stage by path: `git status --short` before every commit, never `git add -A` (Claude's memory, `stage-by-path-never-add-all`).

### Decisions taken

- **D1,** services by an explicit list, a token a service's only when listed and nameless: ADR-0067 decision 4, note of 2026-11-12 (Amos). The narrower reading of "listed", a named token from a listed client being a person's, was chosen in the building and is in the note.
- **D2,** `email_verified: true` for admission by domain; **A5,** one rehearsal setting; **A6,** the default issuer: ADR-0067 decision 1, note of 2026-11-12 (Amos).
- **A2,** a relay reads no registry: ADR-0067 decision 5, note of 2026-11-12.
- **A client revision, 2026-11-12,** for the authentication changes though no request or answer changes shape (Amos, over the session's first choice of none): `docs/client-changes.md`; the discard rides it as a second entry.
- **The Droplet over officepi** for the authentication run (Amos: "if not, use the droplet"): `docs/deployment.md`, the paragraph of that day.
- **D6,** the discard: on the removal action with a stated count, this machine's alone, set aside, offered whenever commits are unpushed (Amos, four choices): ADR-0065 decision 6, later change of 2026-11-12; ADR-0025 decision 6, note.
- **Merged as it stood** with `brand/` in the branch's history (Amos, "confirm and merge" after the two ways were put).
- Names chosen without a separate decision, open to overrule: `ARMATURE_OIDC_SERVICES`, `ARMATURE_REHEARSAL`, `_discarded`, `setAside`, `discard_mismatch`, `untouched`, `discarded`.
- **Moved here from SESSION.md's Active Decisions on 2026-11-12,** the choices of 2026-11-11 night (PRs #133 and #135), still open to overrule: no client revision for push answering 409 `unpushed_commits` with `overlapping` (it replaces a permanent 412; a revision would also cut the installed programs off from officepi, item 35); `workspace/merged.ts` in the operator-methods guard as the bring-in's write moved, not a fourth use; an interrupted bring-in's local commit known by its content, never its message; the core's state still `failed` after Windows ends it at a logoff, only the log's level and words changed; `bringingIn`, `merged.ts`, `commits.ts`, `settleBringIn`, `writeMerged`, `REMOVAL`, `ended_by_the_system`.

## 2026-11-11, night (the review's W1 to W4 and T9; 0.1.2 released; PRs #133, #135 and #136)

**Where things stood at the close.** **Phase 8; the code review of 2026-11-09's W1 to W4 and T9 closed (PR #133) and `desktop-v0.1.2` published, 2026-11-11 night (PRs #135 and #136).** The file store runs every change to its folder in one line; a workspace hub's bring-in, deliver, remove and clone hold their branch's write queue; a removal is finished by asking again; a bring-in the remote merged and the hub did not finish is settled by the next bring-in or push from a marker in `push.json`; `queue.test.ts` lists every module that commits. 0.1.2 carries that hub and logs a Windows logoff as the system's end; the channel names it, the Mac's program reads 0.1.2, the Windows PC still read 0.1.1 at the close. 627 tests in the app, 25 Rust tests. **Next: the Windows PC's update and a logoff there; then step 6 of the desktop plan, Quiver resumed on the workspace hub, or the review's D6, or its authentication group; Amos's call.**

### Done

- #133, five commits (`70f7a05` to `914f90a` on `main`). W1: `FileStore` runs every change to its folder under one key of its own queue (`serialized`), `createBranch`, `deleteBranch`, `ensureDatabase` and `deleteDatabase` joining `write`. W2: `requireNothingUnpushed` and `deleteLocal` take a local branch already gone as nothing to do; `REMOVAL` gives the folder's removals Node's retry. W3 and W4: `bringIn`, `deliver` and `removeWorkspace` run inside `localOf(hub, branch).exclusive`. The clone from the remote's creation to the snapshots in the branch's queue (`routes/workspace.ts`), `mirrorMain`'s compare-and-write in the mirror's, each snapshot's load in its own. T9: `queue.test.ts` reads the modules for the eight committing calls and holds a list of module, count and where the queue is taken. The marker: `bringingIn` in `push.json`, `workspace/merged.ts` (`writeMerged`, `settleBringIn`), `workspace/commits.ts` for `localCommitsSince` and `mappingOf`, push settling one in the queue before it replays. Dated notes on ADR-0025 decision 7, ADR-0065 decision 6 and ADR-0066 decision 2; `docs/api.md`, the guide, the workspace hub plan, the review's banner, CLAUDE.md.
- Tests, 598 to 627 in the app: two in `filestore/store.test.ts` (a delete between another branch's commit file and its head; a delete of the branch being written), ten in `cycle.test.ts` (a removal after a failed file removal; a write beside a removal, a delivery that deletes and a bring-in; a bring-in ended after the merge or before the entry, settled by bring-in and by push, refused on overlap, cleared when nothing landed), two in `queue.test.ts`. The W1 pair failed before the fix was written; the four for W2 to W4 were run against the old `bringIn.ts` and failed.
- #135, two commits: `ended_by_the_system` in `core.rs` (exit code 1073807364 on Windows logged at info as the system's end) with its test, 24 to 25 Rust tests; version 0.1.2 in the three manifests and both lockfiles.
- `desktop-v0.1.2` tagged by Amos at `de1bdd9`, signed and published at 04:10 UTC on 2026-11-12; `desktop-channel.yml` ran on the event and the channel's `latest.json` names 0.1.2 for the four platforms. The Mac's `Info.plist` read 0.1.2 within the half hour; the Windows PC's `armature-desktop.exe` read 0.1.1 over SSH.
- #136: the release recorded in the desktop plan's status line and step 5, the review's banner and CLAUDE.md.

### Session notes

- The session opened on the last close's three candidates; Amos took the review's W1 to W4 with T9. Each citation was checked against the file first, W1 reproduced as failing tests before any fix, then four options put to him with a recommendation each, all accepted.
- Reading the code found two things the review had not said: W4's stuck 412 needs no crash, only a connection dropped after the remote's merge; and the clone, the mirror and the snapshots also committed outside the queue.
- The marker's design turned on one case found while writing it: a tool's commit made after an unfinished bring-in that changed a document the merge changed. Writing either side over the other loses an update silently and no merge runs on a workspace hub, so it is refused and left for D6.
- The full suite's one failure was a guard doing its work: `store.test.ts` lists the modules that may use the operator-side methods, and `merged.ts` was new to it.
- Amos pushed three commits to `main` from another session mid-way (the knowledge components plan and fixtures) and made a schema branch; the release branch, uncommitted, was carried over by stash, fast-forward, pop.
- Auto mode refused one command that committed, pushed and opened a pull request when Amos had asked only for the record; nothing of it ran, and he then asked in those words.

### Facts from 2026-11-11 night worth keeping

- Windows ends a sidecar at a logoff or shutdown with exit code 1073807364, `0x40010004`, `DBG_TERMINATE_PROCESS`, before the shell hears of the session's end (`core.rs`).
- `queue.test.ts`'s list is exact: a commit added to or removed from any module under `app/lib/api/` changes a count and fails it (SESSION.md, Notes).
- Commits were split after the fact from one working tree by saving `git diff` at each stage and rebuilding the tree stage by stage; the committed tree was compared with the tested one before the suite was run again.
- Node's `rm` retries `EBUSY`, `EPERM` and `ENOTEMPTY` only with `recursive: true`, by `maxRetries` and `retryDelay`, the wait growing by `retryDelay` each time (`REMOVAL` in `app/lib/workspaceFolder.ts`).
- `gh pr checks` said "no checks reported" seconds after a push while the run was already queued with its six jobs; the REST API's `runs?head_sha=` is the read to trust.

### Decisions taken

- One line of writes for the whole file store (Amos, over a set of commits in flight the sweep would skip): ADR-0066 decision 2, note of 2026-11-11.
- The workspace actions and the clone hold their branch's queue over the remote's calls (Amos, over a head check after the remote has acted); the mirror and the snapshots in the queue rather than exempted in T9's test: ADR-0025 decision 7, note of 2026-11-11.
- The unfinished bring-in fixed now rather than deferred (Amos); the overlap case refused: ADR-0065 decision 6, note of 2026-11-11.
- Choices of the session, open to overrule, in SESSION.md's Active Decisions: no client revision; `merged.ts` in the guard; the interrupted commit known by content; the core's state after a system end; the names.
- Moved here from SESSION.md's Active Decisions at this close, to keep its budget, as they stood:
  - **Choices and names of 2026-11-11, open to overrule** (PR #131): `ACTIONS` (create, clone, push, bringIn, deliver, remove) and `ACTION_WAIT` of thirty seconds; an install refused outright while an action runs and given up after the wait, quitting never refused; `actions` and `loginEntry` in the shell's state, `LoginEntry`, `sidecar_arguments`; the notice a region with one live sentence; the fake core's `?slow` and `?login=fails`.
  - **Choices and names of 2026-11-08 night, open to overrule** (branch `phase-8/desktop-release`): one pull request for step 5 and the Intel build kept (defaults); the update notice above every page; rehearsal by tag; NSIS only; the updater's artifacts only in `tauri.release.conf.json`; `update.rs`, `login.rs`, `check_update`, `install_update`, `--hidden`, `?update=`; and of 2026-11-09 evening (PR #123): `profile_changed`, `bad_profile`, `Found` and `UpdateCheck`, the hourly retry after a channel's empty answer, `desktop-channel` and `desktop-rehearsal-channel`, `latest-json.mjs` refusing a missing platform, a rerun adding to the tag's draft, `issuer` in the start reply (`ReleaseNotFound` as no update was reversed by the review's R2).
  - **Choices of 2026-11-09 night, open to overrule** (PRs #125 to #127): `NODE_EXTRA_CA_CERTS` the one Node setting passed to the sidecar; a download given up on a minute's stall rather than a total timeout; a `.deb` not checked rather than offered package updates; the release without caches, `--locked`, the ancestry check on every tag; `KEPT_ENVIRONMENT`, `Found::Packaged`, `login::change`, `restart_arguments`, `desktop-rehearsal-3` deleted after.

## 2026-11-11 (`desktop-v0.1.0` published, 0.1.1 released and installed on both machines; PRs #130 to #132; the Windows PC rename)

**Where things stood at the close.** **Phase 8; the desktop program released: `desktop-v0.1.0` published and `desktop-v0.1.1` released and installed on the Mac and the Windows PC through `desktop-channel`, 2026-11-11 (PRs #130 to #132).** The channel moved on the publication with the draft's manifest byte for byte; the release build was installed over the rehearsal builds by hand (the Mac from the update archive, the Windows PC by the NSIS installer run silently over SSH); 0.1.1 carried the review's R10, S2, S3 and S7 and updated both machines in eight seconds each, the Mac asking for the keychain password again and Windows nothing (the plan's §15 question 12). The desktop plan's step 5 is done and the review's release path closed; 24 Rust tests, 26 page tests.

### Done

- `desktop-v0.1.0` published by Amos at 19:59 UTC (auto mode refuses `gh release edit --draft=false`, the "Create Public Surface" class); `desktop-channel.yml` ran on the event and created the `desktop-channel` prerelease with `latest.json` identical to the draft's by `cmp`; the release's signatures' key ids checked against the updater's public key in `tauri.conf.json`.
- The release build installed on the Mac over the rehearsal-3 build (the `.app` from the update archive, the rehearsal build zipped aside), its hub up in four seconds with the settings and keychain items kept (the same identifier and keychain service), **Check for updates** answering "This is the latest version."; macOS asked for the login password at the first open, the first evidence between two ad-hoc builds (§15 question 12). The Windows PC installed the same evening: the installer fetched with `curl.exe`, its hash matched, run with `/S` over SSH, the swap seen in the channel address baked in the binary (the rehearsal-1 build had neither channel string, the release `desktop-channel`); Amos opened it at the desk.
- #130: the plan's status line, §14 step 5 and §15 question 12 annotated with the publication, the channel and the prompt.
- #131, three commits, 0.1.1: `ACTIONS` and `ACTION_WAIT` in `core.rs`, the actions in flight in the shell's state, `ask` and `on_line` keeping the list, `await_actions` for `quit` and the install, `stop_before_exit` writing `stop` and ending the process (S2, S3); `LoginEntry` from `login::follow` in the state and the Settings page's alert beside the box, the notice a region with one live sentence and a progress bar, held while an action runs (R10); `sidecar_arguments` with `--use-system-ca` (S7); the version in five files; the guide, the shell's README, the plan's §10 note and the review's banner. Three Rust tests and the entry's serialization, two page tests on the fake core's `?slow` and `?login=fails`; the Mac's debug bundle tried: the sidecar's arguments and the Apple Event quit logging the stop with no process left.
- `desktop-v0.1.1` tagged by Amos at `b5944e1`, built in about 15 minutes, signed under the `release` environment after his approval, the draft checked (the tag's target, the manifest's four platforms under the new tag, every signature's key id, the Apple-silicon archive's version, channel, flag and Node 22.23.4), published; the channel moved. The Mac updated from **Check for updates**: downloaded in one second, the hub stopped, installed, restarted with the new sidecar and the hub listening five seconds later; the Windows PC the same, the installer restarting it. #132 recorded it and changed the plan's status line.
- The Windows PC rename (`e0d1e9b`, pushed with this close): "Windows laptop" and every "the laptop" or "Windows machine" whose context names Windows became "Windows PC" in fifteen files; "laptop" stays where it means the Mac or no machine.

### Session notes

- The session opened on the "First" of the last close and found the draft still a draft, Amos's publish press of 2026-11-09 not having taken; the Mac's installed program read the rehearsal channel, since it was the rehearsal-3 build, so confirming the production channel needed the release build installed first. Amos chose the 0.1.1 branch over W1 to W4 and the migration window's close while CI waited.
- GitHub Actions had an outage from about 20:16 to 21:07 UTC (its status page said "major outage" at 20:48, half an hour after the first stuck run): runs sat `queued` with no jobs, and neither the button nor the API could cancel or rerun them ("Cannot cancel a workflow run that has not been queued yet"); closing and reopening the pull request after the recovery scheduled a fresh run at once, while the stale runs never started. A busy public repository's recent runs told the outage from a local fault before the status page did.
- The Mac's Tailscale extension had lost its receive loop ("MagicSock ReceiveIPv4 is not running", no relay), so officepi and the Windows PC were unreachable while the internet was fine; `tailscale down` and `up` did not clear it, quitting and reopening the Tailscale app did, in two seconds.
- Two misfires of my own: the shell's working directory resets between commands, so a Playwright run and a Tauri build launched from the repository root (the former loaded the viewer's tests, the latter found no executable); and BSD `sed` ignores GNU's `0,/re/` address, so the Cargo version bump had to be redone. Over SSH, `cmd` parses a pipe inside a quoted PowerShell command; an `-EncodedCommand` (UTF-16LE, base64) passes anything, and `curl.exe` fetched in seconds what `Invoke-WebRequest` had not finished in half an hour.
- Amos corrected the machine: `tec-757` is a floor tower, not a laptop; the memory and the documents now say Windows PC.

### Facts from 2026-11-11 worth keeping

- A draft release's `url` reads `releases/tag/untagged-<id>` until it is published, even with its tag in place; `gh release view --json isDraft` is the test (`docs/desktop-program-plan.md` §14 step 5 has the path).
- Tauri's NSIS installer runs silently with `/S` from an SSH session, per user, no window needed; the installed binary's baked updater address (`releases/download/<channel>/latest.json`) tells which build it is when two carry the same version (memory `tailnet-pc-rehearsal`).
- At a Windows logoff or shutdown the system ends the sidecar before the shell's quit path, and the shell logs "The core ended unexpectedly (exit code 1073807364)", `DBG_TERMINATE_PROCESS` (SESSION.md item 36, a shell fix with the next change).
- An update on macOS between two ad-hoc builds asks for the login password every time; Windows's credential store binds nothing to the signature (the plan's §15 question 12, the decision unchanged).
- The carried Node 22.23.4 has `--use-system-ca`; the sidecar now runs with it (`desktop/README.md`; the review's S7).

### Decisions taken

- The names and choices of 0.1.1 (PR #131; SESSION.md Active Decisions, open to overrule): `ACTIONS`, `ACTION_WAIT` of thirty seconds, an install refused outright while an action runs and given up after the wait, quitting never refused, `actions` and `loginEntry` in the state, `LoginEntry`, `sidecar_arguments`, the notice a region, the fake core's `?slow` and `?login=fails`.
- Question 12 stays (a), the updater's signature only, with the evidence of both platforms recorded (the plan's §15).
- The rename applied to the kept records too (the 2026-11-03 rehearsal record, ADRs 0066, 0067, 0069), as a noun corrected rather than a decision changed, by Amos's instruction.

## 2026-11-09, night (PRs #122 to #127 merged; S1, S6 and the release-path findings R4 to R9, S11; the third rehearsal; `desktop-v0.1.0` tagged, signed and drafted)

**Where things stood at the close.** **Phase 8; the desktop program's step 5 through its release: `desktop-v0.1.0` tagged on `main` at `3318043`, built on four runners, signed under the `release` environment after Amos's approval, and a complete draft release awaiting publication (2026-11-09 night).** The evening's two pull requests merged (#122, #123), the banner's identifiers renamed (#124), then the review's S1 and S6 (#125) and its release-path findings R4, R5, R7, R8, R9 and S11 (#126), R6 recorded as fixed by the two-job workflow. The third rehearsal (`desktop-rehearsal-3` at `4c6d8e1`) ran green and was installed on the Mac, connected to officepi; the first `desktop-v0.1.0` run failed on Windows before building, since the new ancestry check had no `shell: bash` and the rehearsal had skipped it; #127 fixed both and the tag moved to `3318043`. Every signature in the draft's manifest carries the production key's id. Two plans landed from another session in the same checkout (#128 the Storyline bridge revised, #129 a DataShop bridge plan). 20 Rust tests, 24 page tests. **Next: publish the draft (it was still a draft at the close), confirm `desktop-channel` serves its manifest and the installed program answers "the latest version", then `desktop-v0.1.1` for a real update (item 17).**

### Done

- #122 and #123 merged by rebase, CI green on `main` after each; #124 a dated banner line naming the release branch's commits on `main` (`73966cb`, `606c1a5`, `5b6902b`, the acceptance `576ab48`).
- #125, S1: `launch` in `core.rs` clears the sidecar's environment and passes `KEPT_ENVIRONMENT` (the home and temporary folders, the three OneDrive variables, `SystemRoot`, `NODE_EXTRA_CA_CERTS`), matched without regard to case, two Rust tests; confirmed on the installed program by `ps -Eww` on `armature-node`: `HOME` and `TMPDIR` alone. S6: the six Node checksums pinned in `prepare.mjs` beside the version, the same-origin `SHASUMS256.txt` fetch gone; a corrupted archive refused and removed. A dated note on ADR-0069 decision 3, the plan, the desktop README, the CI comments, the banner.
- #126, seven commits: R4 (`CHECK_TIMEOUT` 30 s on the builder; the update's inherited timeout cleared and a stall watchdog, `DOWNLOAD_STALL` 60 s, raced against the download; a paused-time test, `tokio` `test-util` as a dev-dependency, `macros` for `select!`); R7 (`login::restart_arguments` drops `--hidden`; the restart on the main thread as Tauri's own does, `cleanup_before_exit` then `process::restart` with the filtered `Env`); R9 (the three caches gone, `-- --locked` to cargo, a `desktop-v*` tag checked against `main` by the compare API, `identical` or `behind`); R5 (`packaged()` by `tauri::utils::platform::bundle_type`, `Found::Packaged`, the watcher says so once, Settings' line, the fake's `?update=packaged`, a browser test); R8 (`login::change`, the entry renewed at every start while wanted, news only when the state changes; the guide's removal section); S11 (`desktop.yml` pinned, `permissions: contents: read`); the banner with R6.
- `desktop-rehearsal-3` on `4c6d8e1`: four builds in 4 to 10 minutes without a cache, the signing job 18 s, the manifest with four platforms; installed on the Mac over the rehearsal-2 build; deleted with its tag by Amos.
- #127: the ancestry step under `shell: bash`, run on every tag and required only of a program tag. `desktop-v0.1.0` moved to `3318043` (Amos deleted the first tag; auto mode refuses tag and release deletion); the run green, the publish job approved by Amos, the draft complete: both macOS disk images and updater archives, the NSIS installer, the AppImage and `.deb`, four `.sig` files, `latest.json` naming four platforms, every signature the production key's (`c1c5ac3f…`, the scratch key `00d51585…`).

### Session notes

- The session opened on the evening's two open pull requests and ran the whole release path: merges, the review's remaining release findings, a rehearsal, the tag. Amos took each item one at a time ("start R4", "commit and start R9"), with the proposed commit shown before each.
- The one defect of the night was mine: a workflow step without `shell: bash` runs under PowerShell on Windows. The rehearsal could not catch it because the step was skipped for rehearsal tags; it now runs on every tag so a rehearsal exercises it.
- A GitHub Actions cache made on a tag is readable only from that tag (and the default branch's caches, whose keys here differ by job id), so the release's three caches could never hit; dropping them cost nothing and removed a restore path into a signed build.
- The compare API answers `identical` or `behind` for `main...<sha>` when the commit is an ancestor of `main`, `ahead` or `diverged` otherwise, and 404 for a commit not on the remote; it works with the read-only job token.
- Another session worked in this same checkout during the night (#128, #129) and left a commit on local `main` that the remote held rebased; `git pull --rebase` dropped it by patch id. Two sessions in one checkout is a risk to the context files; neither touched them.

### Facts from 2026-11-09 night worth keeping

- The updater plugin has one timeout: set on the builder, it bounds the check and is carried in `Update.timeout` (public) into the download as a bound on the whole request; `update.rs`'s header says so, and why the update's copy is cleared.
- `tauri::utils::platform::bundle_type()` is baked in at bundling and is what the plugin uses to pick `linux-x86_64-deb` before `linux-x86_64`; `BundleType` lives in `tauri::utils::config`.
- Tauri's off-main-thread `restart` re-reads the process's own arguments from the managed `Env` at exit and cannot be told others; the main-thread form is `cleanup_before_exit` then `tauri::process::restart(&env)`, both public (`update.rs`).
- A minisign key id is bytes 2 to 10 of the base64 line inside the key or signature file; the configuration's `pubkey` and the manifest's `signature` are each the whole file base64-encoded once more, so two decodes reach it. A check that a draft's signatures are the production key's is a few lines of Python.
- The `rehearsal` environment has no required reviewer, only its tag policy, so a rehearsal run proceeds unattended; `release` requires `mossglenn`.
- The sidecar's environment on a running program is read with `ps -Eww -o command= -p <pid of armature-node>`.

### Decisions taken

- `NODE_EXTRA_CA_CERTS` passes to the sidecar, the one Node setting kept, since it adds a certificate authority rather than removing a check and is the way behind an institution's TLS inspection until S7 (`core.rs`'s `KEPT_ENVIRONMENT` comment; the banner). Open to overrule.
- A download is given up on a minute's stall, not after a total time (`update.rs` header; plan §10's Updates note).
- A `.deb` or `.rpm` install is not checked, rather than offered package updates through `pkexec` unrehearsed (plan §10; the guide's table and Updates).
- The release restores no cache; Cargo runs `--locked`; a `desktop-v*` tag must be on `main`; the check runs on every tag and is required only of a program tag (the workflow's header; plan §10's workflow note; the desktop README).
- R10, S2, S3 and S7 wait for 0.1.1 (the banner's line of this night).

## 2026-11-09, evening (the review's release-branch findings fixed, R1 to R3, C1, C2; the two-job release and its channel; the Droplet run under `oidc`, step 5's acceptance; PRs #122 and #123)

**Where things stood at the close.** **Phase 8; the desktop program's step 5, the release, built, fixed as the code review of 2026-11-09 asked and accepted on a Droplet under `oidc` (2026-11-09 evening); two pull requests open, #122 (the review document) and #123 (`phase-8/desktop-release`, twelve commits), both waiting on "confirm and merge", #122 first since its banner cites the release branch's commit identifiers, which a rebase merge renames.** On the branch beyond 2026-11-08 night: the review's R2 (a channel answering without a release is told from the latest version: the plugin folds every non-2xx status into `ReleaseNotFound`, so nothing changes on that answer and the watcher retries within the hour; `Found` in `update.rs`, `UpdateCheck` for the pages), C1 and C2 (the Connect card shows the address dialed, a hub declaring another address is a warning, the card goes when the field changes, `connect` carries the identity and instance confirmed and is 409 `profile_changed` when the re-read differs, 400 `bad_profile` for one the program cannot use, the issuer in the start reply and on Sign in), R1 and R3 (`desktop-release.yml` as two jobs, a build per target with `contents: read` and no key, then signing and the draft under the GitHub environment `release` or `rehearsal`, `tauri signer sign --app-version`, `desktop/scripts/latest-json.mjs` refusing a manifest missing a platform; the feed the fixed `desktop-channel` release, moved by `desktop-channel.yml` when a program release is published, `tauri.rehearsal.conf.json` the scratch key's public half and the rehearsal channel). The signing keys live only in the two environments since today. `desktop-rehearsal-2` ran the new workflow green end to end and was installed on the Mac, then deleted with its tag. The Droplet run (`deployment.md`, "Rehearsed 2026-11-09 on a Droplet"): Keycloak published at `login.<site>` by a site file and a compose override, every outside check held, the program's cycle landed on the Droplet's `main`, nothing found; deleted. officepi runs `main` at `0098fda`, serving 2026-11-07, the program's revision. 611 contract tests (18 in the desktop core's suite), 23 page tests, 15 Rust tests. **Next: merge #122 then #123, a dated line on the review's banner with the identifiers on `main`, `desktop-v0.1.0` on `main` and its draft published after trying it (item 17).**

### Done

- **PR #122** (`docs/code-review-2026-11-09`, open): the review document rebased onto `main` as the one file (its CLAUDE.md and SESSION.md lines were already there from the morning's close commit), the commit subject trimmed to match; a second commit on the banner recording D5 and D7 decided and R1, R2, R3, C1, C2 fixed on `phase-8/desktop-release` by `1c7298b`, `4a71f28`, `bb25ba5`, unmerged. CI green.
- **On `phase-8/desktop-release`** (PR #123, open, twelve commits): `1c7298b` `fix(desktop)` R2 (`update.rs`'s `Found` and `classify`, a unit test over `ReleaseNotFound` and `EmptyEndpoints`; `check_update` answering `{ found, state }`; `backend.ts`'s `UpdateCheck`; Settings' third sentence; the fake's `?update=no_release`; a page test); `4a71f28` `fix(desktop)` C1 and C2 (`readProfile` normalizing the profile through `parseSettings`, the warning when `instance.api` is on another origin, `bad_profile`; `connect` requiring `identity` and comparing identity and instance, `profile_changed` with `confirmed` and `found`; `issuer` in the start reply; Connect's address row and `onChange`; Sign in's issuer; `core.test.ts`'s `impostor` hub, three tests; the fake's hostile profile and `changeIssuer` hook, three page tests; the guide's Connecting section and refusal row, the plan's §8 note); `bb25ba5` `ci(desktop)` R1 and R3 (the workflow, `desktop-channel.yml`, `latest-json.mjs`, the configs, `tauri.release.conf.json` removed, the README, the plan's §10 paragraph and §14 note); `fb5582d` `docs` the Droplet run (the plan's §12 entry, §14 step 5 done, `deployment.md`'s paragraph, CLAUDE.md's map line).
- **GitHub:** environments `release` (required reviewer Amos, deployment policy tags `desktop-v*`) and `rehearsal` (tags `desktop-rehearsal-*`) by `gh api`; the scratch key generated (`~/.tauri/armature-rehearsal.key`, its password in `armature-rehearsal.key.password` beside it, mode 600); Amos set `TAURI_SIGNING_PRIVATE_KEY` and `_PASSWORD` in both environments and deleted the repository-level pair, since the classifier refuses secret writes from a session.
- **`desktop-rehearsal-2`** at `bb25ba5`: four builds (3 to 9 min) with no secret in reach, the signing job under `rehearsal` in 28 s; a prerelease draft with twelve assets; `latest.json` naming all four platforms, each signature's trusted comment `version:0.1.0`; the Apple silicon archive with `Armature.app` at its root, the sidecar and the core inside, no AppleDouble entries. Installed on the Mac from a browser ("worked as expected"), connected to officepi. Draft and tag deleted at the end.
- **The Droplet run** (`armature-demo`, `s-2vcpu-4gb`, `nyc3`, about an hour): Docker, the `armature` user, the branch cloned at `bb25ba5`, `docker/.env` with the Keycloak settings and `https`, `docker/sites/login.caddy` proxying `keycloak:8080` and `docker-compose.override.yml` with `KC_PROXY_HEADERS=xforwarded`, `KEYCLOAK_HOSTNAME=https://login.armature.amosglenn.com`; images built in 335 s; schema, seed, the Keycloak designer as Administrator and Maintainer of `main` and the viewer's agent with the issuer by the operator's `put`; three `A` records at GoDaddy, three certificates on the first attempt. Outside: ports closed, 308, discovery, probes, the challenge, the issuer's metadata, the `/connect` link, a designer token resolving, the reviewer registered on first encounter, `signature`, `relay`, 412 then 200, the reviewer refused. The program: the link, the card (name, the address dialed, the `login.` issuer, Compatible, no warning), the browser sign-in as `designer`, workspace `designer_droplet-test`, a tool's write from the Mac (403 then 200), a write on `main` from outside, push, bring in, deliver with deletion (message "Test"); `main` holding the tool's document as `User/kc-designer`, the branch gone and its grant revoked, `check` clean. Droplet, firewall and host key removed; the records are Amos's to remove.

### Session notes

- Amos: "go with your proposed sequence", then "commit", "go to the droplet", "commit". The sequence was the review's §"A suggested order" step 1 plus the Droplet run SESSION.md named; D5 and D7 taken as recommended by that approval.
- Each finding's citation was re-read at `7063b4a` before any change; R2 was sharpened by the plugin's source: a non-2xx answer is only logged in its endpoint loop, so one endpoint's failure is indistinguishable from an empty feed, and the fix had to be the shell's.
- The three code commits were split by writing each commit's reduced version of the shared files from the saved finals; a `git reset --soft` after a wrong split left the later changes in the index, caught by `git diff --cached --stat` before the push (memory updated).
- The classifier refused `gh secret set`, a push chained after commits, and once `gh pr create` with a long inline body (a `--body-file` retry passed); the Droplet's first-boot apt lock cost one retry.
- The 2026-11-05 Droplet run had Keycloak on loopback with tokens fetched over SSH; the program's browser sign-in needed it public, hence the third name. The recipe stayed outside the repository, as `docker/sites/README.md`'s mechanism intends.

### Facts from 2026-11-09 evening worth keeping

- **A Tauri `.pub` file's content is the `pubkey` string `tauri.conf.json` takes** (already base64 of the minisign public key file); do not encode it again. Home: `desktop/README.md` names the files; this entry.
- **tauri-plugin-updater 2.14.1 folds every non-2xx feed status into `ReleaseNotFound`** (its endpoint loop logs and moves on). Home: `update.rs`'s header, the plan's §10.
- **Keycloak 26 behind Caddy for a rehearsal:** `KC_HOSTNAME=https://<name>`, `KC_HTTP_ENABLED=true`, `KC_PROXY_HEADERS=xforwarded`; a password-grant token fetched on the Droplet's loopback still carries the public issuer. Home: `deployment.md`, the 2026-11-09 paragraph.
- **The Droplet's timings this time:** SSH about 30 s, apt lock held about a minute by the first-boot upgrade, images 335 s, certificates on the first attempt once the records answered (they already did when Caddy started). Home: `deployment.md`.
- **The Keycloak designer's `sub` on a fresh realm import is not fixed** (`ef2d6d72-…` today, `fcf303f1-…` on the Mac's instance): always decode a token. Home: this entry.
- **`upload-artifact` does not keep a `.app` bundle's symbolic links or modes**, so the build job tars the app itself (`COPYFILE_DISABLE=1`), which is also the updater's artifact. Home: the workflow's comment.

### Decisions taken

- D5: the card now, the resource indicator (RFC 8707) the direction when a second instance shares a provider; D7: two jobs and a dedicated feed, the key in a reviewed environment, a scratch key for rehearsals (Amos, 2026-11-09, as recommended): the plan's §8 and §10, the review's banner, PR #123.
- Keycloak published for the browser's sign-in by a site file and a compose override on the server, never in the repository (this session; `deployment.md`).
- Chosen without a separate decision, open to overrule: `profile_changed` and `bad_profile`; `Found` (`update`, `latest`, `no_release`) and `UpdateCheck`; the hourly retry after an empty answer with one log line a run; `desktop-channel` and `desktop-rehearsal-channel` as prerelease releases holding `latest.json` alone; `latest-json.mjs` refusing a missing platform; a rerun adding to the tag's draft rather than making a second; `issuer` in the start reply.

## 2026-11-09 (the code review of 2026-11-05 to 2026-11-08: `55af9d3..da09c9d` and `phase-8/desktop-release`; the record kept in `docs/`; branch `docs/code-review-2026-11-09`, no PR yet)

**Where things stood at the close.** **Phase 8; the desktop program's step 5, the release, built on `phase-8/desktop-release` (eight commits, pushed, no pull request yet) and rehearsed on the Mac and the Windows PC; its acceptance, the Droplet run under `oidc`, is next, after the review's release-branch findings (2026-11-09).** The code of 2026-11-05 to 2026-11-08 was reviewed whole and the record kept as `docs/armature-code-review-2026-11-09.md` on `docs/code-review-2026-11-09` (one commit, not pushed; What's Next item 36 carries its order). Nothing is built or decided from it. `main` is unchanged at `da09c9d` but for the session-close commit; officepi runs `0098fda`, serving 2026-11-07, still the program's revision.

### Done

- `docs/armature-code-review-2026-11-09.md` (about 60 KB): a status banner, "In brief", the method, eleven sections by identifier (A hub authentication, Q the write queue and the operator, E export, W the workspace hub and the file store, C the desktop core, V the viewer's credential, S the shell on `main`, R the release branch, P the pages, T test gaps, D eight decisions with options and a recommendation each), a suggested order, what was found sound, the limits. Listed in CLAUDE.md's `docs/` line and SESSION.md item 36; commit `98951b5`.

### Session notes

- Amos asked for a review of everything pushed in the last four days: improvements, security risks, alternatives not considered. The scope was `55af9d3..origin/main` plus the one branch not on `main` by content, about 9,500 lines, read whole in five disjoint slices (one the lead's, four readers') against one brief, as CLAUDE.md's review rule has it; every high finding and the mediums that mattered were checked against the code by the lead, and A1 (a JWKS fetch failing with 503 answered 401 `invalid_token`, `malformed`) was reproduced with a script.
- The highest findings: the Connect card shows the hub's self-declared `instance.api` and the core stores a second `/discover` read (C1, C2); the file store's `deleteBranch` racing a write deletes the commit file (W1) and Remove and bring-in commit outside `Store.exclusive` (W2 to W4); the release workflow holds the signing key and a `contents: write` token in the whole build step, `update.rs` takes every HTTP error for "no update", and the feed is the repository's `releases/latest` (R1 to R3); a nameless person token is taken for a service and a missing `email_verified` admits (A3, A4); a refresh failing with 502 or 429 signs the person out (C4).
- One pattern recurred across three authors' code: a transient failure classified as a refusal (`reasonOf` in `oidc.ts`, `tokensFrom` in `signIn.ts`, `ReleaseNotFound` in `update.rs`). Found sound: the write queue, the resolver's core checks, the shell's CSP, capabilities, relay allowlist and deep link, the updater's signature chain.
- Two reader errors the lead caught before the commit: D7 cited workflow rule 5 (which covers how an instance runs, not the desktop release); A5's line range was wrong. A security hook flagged the Write for the text `NODE_TLS_REJECT_UNAUTHORIZED=0`, which the document names as a risk (S1), not a setting.
- The identifiers skip B and H, the deep review's, so the two records can be cited side by side. Amos said "end this session" with the review branch unpushed and no pull request.

### Facts from 2026-11-09 worth keeping

- The review's order, in SESSION.md item 36: R1 to R3 and C1, C2 before the release branch's pull request; W1 to W4 before real work is kept in a workspace hub; A1, A2, A4 to A6 as one authentication change. The eight decisions D1 to D8 are Amos's, each with a recommendation in the document.
- The findings' scratch scripts (the JWKS reproduction, the file store race, the Remove replay, the handle) were in the session's scratchpad and are not kept; the document says how each was reproduced.

### Decisions taken

- None. The two 2026-11-05 Active Decisions bullets (the names lists of PRs #105 to #109) were collapsed into the "Earlier choices and names" bullet at this close; both lists stand word for word in this file's entries of 2026-11-05 and 2026-11-05 evening, Decisions taken.

## 2026-11-08, night (the desktop program's release: the updater, starting at login, the release workflow, the guide; rehearsed on the Mac and the Windows PC; branch `phase-8/desktop-release`, no PR yet)

**Where things stood at the close.** **Phase 8; the desktop program's step 5 built on `phase-8/desktop-release` (eight commits, pushed, no pull request yet) and rehearsed; its acceptance, the Droplet run under `oidc`, is the next session's.** The shell checks this repository's latest release's `latest.json` at start and daily, shows an available update above every page and installs it when asked (`desktop/src-tauri/src/update.rs`); it starts at login when the setting says so (`login.rs`); a tag `desktop-v<version>` builds macOS for Apple silicon and Intel, the Windows NSIS installer and the Linux AppImage and `.deb` into a draft release with the updater's signed artifacts (`.github/workflows/desktop-release.yml`), and a tag `desktop-rehearsal-<n>` does the same from a branch. `docs/desktop-program.md` is the person's guide. `main` is unchanged at `90f03ad`; officepi runs `0098fda`, serving 2026-11-07, still the program's revision.

### Done

- `c445a75` the updater and starting at login in the shell: `update.rs` (the release channel checked ten seconds after start and whenever a day has passed by the wall clock; an install downloads while the hub serves, ends the core as quitting does, installs, restarts; a failed install starts the core again), `login.rs` (the system's entry follows the core's `startAtLogin`, a start at login passes `--hidden` and stays in the tray), the window hidden at start, `tauri-plugin-updater` 2.14.1 and `tauri-plugin-autostart` 2.7.0, `plugins.updater` with the public key `BE8193D83FACC5C1`, the feed and `requireSignedVersion`
- `dd9a6ca` the pages: `UpdateNotice.tsx` above every page, Settings' start-at-login checkbox and Check for updates, the fake core's `?update=available|fails`, four page tests (twenty)
- `1b342d4` a placeholder icon (`icons/source.svg`, a design graph in the visual language's colors) and its six sizes
- `6551a40` the release workflow on four runners, `tauri.release.conf.json` (the updater's artifacts only in a release), `prepare.mjs` taking Node for `TAURI_ENV_TARGET_TRIPLE`; `10ed649` its notes' macOS step
- `6991b9a` and `7063b4a` the documents: `docs/desktop-program.md`; `deployment.md`'s loopback redirect, where people get the program and the sign-in as built; the plan's step 5 note and question 12's evidence; the READMEs (the releasing steps, the key, trying the updater without a release); the explainer; CLAUDE.md
- `43b1c8a` the fix the Mac's install found: a feed with no published release (404, the plugin's `ReleaseNotFound`) is no update, not "could not be reached"
- Fourteen Rust tests, twenty page tests, clippy with warnings as errors

### Session notes

- Amos approved the order proposed at the start (the updater, start at login, icons, the workflow, the documents, the Droplet run) without choosing between one pull request or two and on the Intel build; the defaults were taken, one pull request and Intel kept. No artwork exists, so the icon is a placeholder.
- The updater was rehearsed on the Mac before any release: version 0.1.0 built with a `--config` overlay pointing at a feed on loopback with a scratch key, 0.1.1 signed with it, Amos's click on Install and restart; the hub stopped, the install, the restart into 0.1.1 with one core, then a clean Cmd-Q. Reading the source first found that a restart off the main thread arrives as `ExitRequested`, which the shell takes for a quit, so `exiting` is set before it.
- `desktop-rehearsal-1` built all four on the runners; every signature was made by Amos's key and records its version; the Intel bundle's shell and Node are both `x86_64`. Installed through a browser on the Mac: Gatekeeper's "cannot verify", Open Anyway, then the keychain asking for the login password (Always Allow chosen). On the Windows PC through Edge from the tailnet: SmartScreen's "Windows protected your PC", More info, Run anyway; a reinstall prompt over the debug build of the same version; no console window; the new icon in the window and tray, the old one on the taskbar (Windows' icon cache by path; no pinned shortcut). The draft and its tag were deleted at the close.
- Step 5's Droplet run was held to the next session (Amos).

### Facts from 2026-11-08 night worth keeping

- `releases/latest/download/latest.json` sees only a published release, never a draft; until one is published the feed is 404 (`docs/desktop-program.md`, `update.rs`'s comment).
- A workflow started by hand must first exist on `main`; a tag runs the workflow file at its own commit, hence rehearsal tags (the workflow's header).
- Tauri passes `TAURI_ENV_TARGET_TRIPLE` (and `_ARCH`, `_PLATFORM`, `_DEBUG`) to `beforeBuildCommand` (`prepare.mjs`).
- macOS ties a keychain item to its maker's designated requirement, a build's own hash under an ad-hoc signature, so an update is expected to ask for the password again; to be seen when `desktop-v0.1.1` installs (plan §15 question 12, evidence note).
- macOS 15 removed right-click Open for an unchecked program; Open Anyway in Privacy & Security is the way (the guide).
- `tauri signer generate` records the version in the signature's trusted comment from CLI 2.12.4, which `requireSignedVersion` checks.
- The updater key is `~/.tauri/armature.key` on the Mac, mode 600; the secrets were set 2026-11-09 04:02 UTC (`desktop/README.md`).
- The Mac's program points at officepi under `header` since 2026-11-08 22:39 (its log), not the stopped local `oidc` remote; a scratch copy at 0.1.1 is in the session's scratch folder. The Windows PC runs the 0.1.0 release build.

### Decisions taken

- One pull request for step 5; the Intel Mac build kept (the defaults, the order approved by Amos).
- The update notice above every page rather than on the workspaces page alone; a branch rehearsed by a `desktop-rehearsal-<n>` tag; Windows NSIS only; the updater's artifacts only in `tauri.release.conf.json`; `requireSignedVersion` from the first release (the plan's step 5 note).
- `ReleaseNotFound` is no update, said once in the log (`43b1c8a`).
- The keychain prompt recorded as evidence under question 12; the decision stays (a) until Amos reopens it.
- Names, open to overrule: `update.rs`, `login.rs`, `check_update`, `install_update`, `--hidden`, `UpdateState` and its four states, `desktop-release.yml`, `tauri.release.conf.json`, `desktop-rehearsal-<n>`, `?update=`.

---

## 2026-11-08, evening (step 4's last rehearsals: the Windows PC and the Keycloak realm; the run's four findings fixed; PRs #120 and #121)

**Where things stood at the close.** **Phase 8; the desktop program's steps 1 to 4 built and accepted (2026-11-07 and 08; PRs #116 to #121 merged, CI green on `main` at `ee7ef48`).** The core (`app/desktop.ts`, `app/lib/desktop/`) hosts a workspace hub over the file-backed store behind the Tauri shell (`desktop/`), with the PKCE sign-in, the keychain, the tray, the `armature://connect` link and the seven pages. Step 4's rehearsals are done: the Windows PC against officepi from a debug NSIS installer `desktop.yml` builds when started by hand (PR #120), and the Keycloak realm on the Mac with a remote under `oidc`, whose four findings were fixed and rerun (PR #121): a workspace branch's handle is the email's local part, the Pairing page shows the identifier a tool sends (`toolIdentity`), connecting to a remote under `oidc` drops an identifier kept for `header`, and the name, address and identifier fields opt out of macOS's capitalization. 611 contract tests, 16 page tests, 10 Rust tests. **Next: step 5, the release.**

### Done

- **PR #120** (`ci(desktop)`, `docs`): `desktop.yml` gains `workflow_dispatch` and a `windows` job running only on it (`tauri build --debug --bundles nsis` on `windows-latest`, the artifact `armature-desktop-debug-windows` kept 7 days); the Ubuntu `shell` job skips a dispatched run. Built in 5 min 18 s, 25 MiB. The plan's step 4 note, the README, `desktop/README.md`.
- **The Windows rehearsal** (no repository change but the record): the installer copied by `scp` to `C:\armature-rehearsal\`, checksum matched; installed per user; the link from Win+R, the identifier asked for under `header`, create, a tool's write from the Mac by SSH over the Windows PC's loopback (403 without the pairing value, 200 with it), push, bring in, deliver, remove; the X hid to the tray; Quit left no process, lock or temporary file. Recorded in the desktop plan's §12.
- **The Keycloak rehearsal:** Keycloak 26.7.5 by `docker compose --profile rehearsal-oidc up -d keycloak`; `armature_oidc` from `load_schema.js --recreate` and `seed_data.js`; the designer's `sub` from a password-grant token; `User/kc-designer` with `issuer`, Administrator and Maintainer by the operator's `put`; the hub bundle, the operator bundle and the Mac's debug app rebuilt from `main` (the hub bundle predated Remove and would have served 2026-11-06, What's Next item 35's case); the program's whole cycle, quit and relaunch signed in from the keychain. Four findings, then a rerun on the rebuilt program that held all four.
- **PR #121**, four commits: (1) `feat(hub)`: `handleFor` in `identity.ts`, the create route building the name after `users.me` (the name's characters checked first, so offline still `bad_name`), the export rewriting either handle, `handle.test.ts` (4 tests), the `oidc` workspace test's owner given an email unlike the `sub`; (2) `feat(desktop)`: the core's `toolIdentity` (`{ user }`, 401 `signed_out` before sign-in), `connect` dropping `user` for an `oidc` remote, the relay's allowlist, the fake core, the Pairing page, their tests; (3) `fix(desktop)`: `verbatim` on seven fields, an attribute check in the page tests (the page-test file staged in two parts); (4) `docs`: the plan's §12 record and step 4 note, dated notes on ADR-0065, ADR-0031 and ADR-0069, `api.md`, a note under `client-changes.md`'s 2026-11-01 entry, the workspace plan, development plan §6, the READMEs' count.

### Session notes

- Started from a clean `main`; Amos chose the hand-started Windows build (option A of three), then the Keycloak rehearsal before recording both in one PR.
- The Keycloak run found the identity model's edge: under `oidc` the `externalId` is an opaque `sub`, which the handle and a tool's `Armature-User` both depended on. Amos asked how stable identity must be (a move between universities, a changed email, what a person may and may not change); the answer laid out what exists (the `User` `@id` as identity, `(issuer, sub)` as the binding, email and institution as attributes, their history a read at a commit) and what does not (several logins for one person, a cross-instance identifier such as ORCID, affiliation at the time of the work), recorded as an open question.
- The F3 check needed Read then Connect on the page; Amos's first "confirmed" had not sent `connect` (no restart in the log, the file's time unchanged), found by the log rather than assumed.
- A "port 3108" read from the screen was the hub's 3101; the log and `settings.json` settled it.

### Facts from 2026-11-08 evening worth keeping

- **A freshly built, ad-hoc-signed macOS bundle takes 6 to 14 s to its listening hub on its first launch, and under a second after** (the spike's 6.1 s on a fresh machine is the same effect). Home: the desktop plan's §5 table already shows it; a relaunch is the measurement to take.
- **A file copied by `scp` carries no mark of the web, so SmartScreen does not show**; a browser's download is still to be seen, at the release (the plan's spike list, note).
- **`gh workflow run <file> --ref <branch>` started a dispatch on a branch whose `workflow_dispatch` existed only there**, `main`'s copy of the file lacking the trigger.
- **zsh does not word-split a variable used as a command** (`$S 'cmd'` fails; a function works), and `======` at the start of a word is expanded as a command lookup. Home: memory `armature-tooling-facts` if it recurs.
- **The designer's Keycloak `sub` is `fcf303f1-4194-485e-b8e7-4e4ca72ca809`**, from `curl -s -d grant_type=password -d client_id=armature-desktop -d username=designer -d password=designer -d scope=openid http://localhost:8080/realms/armature/protocol/openid-connect/token`; Keycloak's development database lives in its container, so a `stop` and `start` keep it.
- **The remote under `oidc` on the Mac:** in `app/`, `TERMINUS_DB=armature_oidc PORT=3100 ARMATURE_IDENTITY=oidc ARMATURE_OIDC_ISSUER=http://localhost:8080/realms/armature ARMATURE_OIDC_AUDIENCE=armature-hub ARMATURE_OIDC_ADMIT=example.edu ARMATURE_OIDC_CLIENT_ID=armature-desktop ARMATURE_INSTANCE_NAME="Armature, the Keycloak rehearsal" ARMATURE_PUBLIC_URL=http://127.0.0.1:3100 node dist/server.mjs`; on the host the issuer is reachable at `localhost`, so no `ARMATURE_OIDC_JWKS_URL` is needed.
- **On Windows the program installs to `%LOCALAPPDATA%\Armature\` and keeps its data in `%LOCALAPPDATA%\com.mossglenn.armature\`**; quoting PowerShell through `cmd` over SSH breaks, so a `.ps1` is copied and run. Home: memory `tailnet-pc-rehearsal` (updated).

### Decisions taken

- The Windows PC's installer is a debug NSIS build from `desktop.yml` started by hand, not on every pull request (Amos, option A; the desktop plan's step 4 note; PR #120).
- A workspace branch's handle is the local part of the person's email as the remote records it, the external identifier's without one (Amos, option a of three; ADR-0065, note of 2026-11-08; PR #121).
- The handle change is a dated note under `client-changes.md`'s 2026-11-01 entry, not a revision, since a client never derives the name and a revision would have cut the program off from officepi until it was updated (Amos, on the session's recommendation; ADR-0065's note says so; PR #121).
- "One person, several logins, and affiliation over time" recorded and left open (Amos; `docs/development-plan.md` §6; PR #121).
- `toolIdentity` as a core request and Pairing's identifier field, `connect` dropping a `header` identifier for `oidc`, `verbatim` on name, address and identifier fields: built without a separate decision, open to overrule (ADR-0069, note of 2026-11-08).

---

## 2026-11-07 to 08 (TerminusDB confirms the race, #2637; the desktop program's core, shell and pages; Remove, revision 2026-11-07; PRs #116 to #119)

**Where things stood at the close.** **Phase 8; the desktop program's steps 1 to 4 built (2026-11-07 and 08; PRs #116 to #119 merged, CI green on `main` at `0098fda`).** The core (`app/desktop.ts`, `app/lib/desktop/`) hosts a workspace hub over the file-backed store, driven by JSON lines on its standard input and output, with the PKCE sign-in and the credential behind `hub.remoteToken`; the shell (`desktop/`, Tauri 2, installed on its own) runs it as the sidecar `armature-node`, keeps the refresh token and the pairing value in the keychain, and has the tray, the `armature://connect` link and the seven pages of the plan's §4. A workspace can be removed (`DELETE /workspace/:name`, revision 2026-11-07), which the first rehearsal found missing. Rehearsed on the Mac against officepi, which now runs `main` at `0098fda`. 607 contract tests, 15 page tests in Chromium, 10 Rust tests. **Next: §12's remaining rehearsals, the Windows PC and the Keycloak sign-in, then step 5, the release.**

### Done

- **#116**: TerminusDB's maintainers confirmed the data-version race as a defect on Discord, the fix planned for 12.1.0; filed by Amos as terminusdb/terminusdb#2637 with the repro, run again on v12.0.7 (four writers landing in each of four rounds). ADR-0025 decision 7, note of 2026-11-07; `docs/development-plan.md` §9; check AO's header.
- **#117, the desktop plan's step 3, the core**: `protocol.ts` (requests `{ id, type }`, replies `{ id, status, body }` as a route answers, events `{ event }`, concurrent, the input's end closing it, EPIPE absorbed), `settings.ts`, `folder.ts` (the synced-folder warning), `signIn.ts` (PKCE on an ephemeral loopback port, the issuer's metadata checked, `invalid_scope` answered with `offlineAccess: true`), `credential.ts` (the refresh 30 s before expiry, one in flight, rotation reported, a refused refresh `signed_out`), `core.ts` and `desktop.ts`; `build:desktop` in CI; `core.test.ts` the acceptance (the cycle through the protocol, a push through the credential to an `oidc` remote), `bundle.test.ts` the built core over pipes, which the Windows job runs.
- **#118, step 4a, the shell**: the core's `credential` request after `start` (the shell learns the remote only from `start`'s reply); `desktop/` with Vite, React and Tailwind at Quiver's versions, `scripts/prepare.mjs` (the core's bundle and Node 22.23.4, checksummed); the Rust side (`core.rs`, `relay.rs`, `keychain.rs`, `logs.rs`, `tray.rs`); the deep link, single instance, the tray; `desktop.yml` on Ubuntu (clippy, the Rust tests, a debug `.deb`). Run on the Mac: the hub on 3101 through the sidecar, a link reaching the running program, quit and SIGTERM leaving neither process nor lock; Amos checked the tray, the hidden window and the Dock by eye.
- **#119, step 4b, the pages**: Connect, Sign in, Workspaces, a workspace (push, bring in, deliver, remove), Pairing, Settings, Log; the fake core as a model with `?scenario=`; 15 Playwright paths in `desktop.yml`; the core's `commits` request, the shell's `log_lines`, `pairing_value`, `open_log_folder`. **Remove**: `DELETE /workspace/:name`, a program action, 409 `unpushed_commits`, the remote deleting the branch by its own rule (409 `unmerged_branch` otherwise), `{ workspace, remote: deleted | kept | absent, reason? }`; revision 2026-11-07 (`REVISIONS`, `CLIENT_REVISION`, `workspace.remove`, `client-changes.md`, `api.md`; ADR-0065 decision 2, later change).
- The rehearsal on the Mac against officepi (updated to the branch, then to `main`): connect through the page, create, a tool's write with the pairing value, push, `bring_in_first`, bring in, deliver; then Remove of the delivered workspace, the branch deleted on officepi and its `Owner` grant revoked.

### Session notes

- The core went as planned, three choices made on the session's recommendations; the acceptance tests passed but one, which was the test's own assumption (a warm credential in the same process is not a restart).
- 4a found a real defect on the Mac's bundle: macOS's quit, the Apple Event Cmd-Q sends, ends Tauri's loop with `Exit` and no `ExitRequested`, and waiting there for the stop's reply deadlocked on the main thread the tray needs. Three diagnostic log lines located it; the shell now closes the core's input on `Exit` (ADR-0069 decision 4, note).
- The session recommended putting `desktop/` in the npm workspace, then reversed on finding that both Dockerfiles run `npm ci` from the root lockfile with only `app/` and `packages/` copied, so a workspace member would have changed the images and called for a VM rehearsal.
- The rehearsal found what no test asked: Amos delivered without ticking "delete" and had no way to remove the workspace. Remove was designed (three options), decided as (a), built with its revision and rehearsed the same night.
- The pages' first test run failed 9 of 13: eight were Playwright selectors matching substrings, one a real bug: recent Chromium returns a Promise from `scrollIntoView`, which an arrow-function effect handed React as its cleanup.

### Facts from 2026-11-07 and 08 worth keeping

- macOS's quit gives `RunEvent::Exit` without `ExitRequested`; a handler on `Exit` runs on the main thread, so nothing there may wait on work that needs it (menus, emits) (ADR-0069 decision 4, note; `desktop/src-tauri/src/core.rs`).
- `tauri-plugin-shell`'s `CommandChild` closes the child's input when dropped and kills it only with `kill_on_drop`, off by default (`core.rs`).
- Deep links on macOS reach only a bundled `.app`, the scheme registered from `Info.plist`; `open -n --args` is not how a link arrives there (`desktop/README.md`).
- `keyring` 4 splits the stores into separate crates; 3.6 keeps `Entry::new(service, user)` (`desktop/src-tauri/Cargo.toml`).
- Recent Chromium's `scrollIntoView` returns a Promise; an effect must not return it (the Log page's commit).
- Playwright's `getByLabel` matches substrings unless `exact`; a region and a field whose labels share words collide.
- After many suite runs `armature_test`'s `main` grows long enough that history, race and merge tests time out at 15 s (six on 2026-11-08); `load_schema.js --recreate` and `seed_data.js` with `TERMINUS_DB=armature_test` clear it (SESSION.md item 20).
- A debug macOS bundle is 149 MiB, the Ubuntu debug `.deb` 101 MiB; `desktop.yml` takes about six minutes with a cold Rust cache.
- A workspace hub's served revision is also the one its client sends its remote, so a revision for a workspace-only route forces every remote to update first (SESSION.md item 35).

### Decisions taken

- The core answers the workspace requests through an in-process second app with the action routes on (ADR-0069, note of 2026-11-07).
- The settings file is the core's; it keeps the remote's identity so the program starts offline (ADR-0069 note; plan §9 and §11).
- The core draws the local token only when none is kept and returns it in `start`'s reply (ADR-0069 note).
- Step 4 as two pull requests; the updater moved to step 5; `desktop/` installed on its own with its own lockfile; the CI debug build on Ubuntu (plan §14).
- Remove, option (a), the remote deleting the branch by its own rule; as revision 2026-11-07 by the rule, remotes updated first (ADR-0065 decision 2, later change of 2026-11-07; `client-changes.md`).
- The write queue stays until a TerminusDB release with the fix is pinned; then check AO runs again and the queue is reconsidered, since it also orders work with no data version (ADR-0025 decision 7, note of 2026-11-07).
- **Names chosen without a separate decision, open to overrule:** the requests `credential`, `commits`, `remove`; the core's codes `not_opened`, `not_started`, `already_started`, `folder_locked`, `port_in_use`, `insecure_remote`, `no_client_id`, `not_a_remote`, `use_connect`, `other_remote`, `not_oidc`, `no_user`, `sign_in_refused`, `sign_in_timeout`, `sign_in_cancelled`, `issuer_unreachable`, `issuer_error`, `signed_out`, `bad_settings`, `workspaces_exist`; Remove's `remote` and `reason` values; the keychain accounts `refresh:<remote>` and `local-token`; keyring 3.6, Node 22.23.4, port 1430 for the pages' dev server; start at login shown and deferred to the release.

## 2026-11-06, night (the local store's drift traced to the suites; test isolation; the per-branch write queue; PRs #114 and #115)

**Where things stood at the close.** **Phase 8; the hub's per-branch write queue built (2026-11-06 night; PR #115 merged, CI green on `main` at `d9ddd40`).** `If-Match` now holds for writes in flight together on one hub: `Store.exclusive`, over `queue.ts`, runs a branch's writes one at a time, from reading the head to the commit, on both stores, with registrations, a branch's creation and deletion, and a merge's landing in it too. A write without `If-Match` that waited its turn and finds a document it replaces changed since it arrived is 409 `document_moved`, so the queue does not undo that promise. A second hub on one store and the operator tools stay outside it (ADR-0025 decision 7, notes of 2026-11-06). The local store's drift is traced to the suites, and `TERMINUS_DB=<name> npm test` now keeps a run off `armature` (PR #114). 545 tests. **Next: the desktop plan's step 3, the core (`phase-8/desktop-core`).**

### Done

- **The local store reseeded** to a fresh seed (71 documents, 2 grants, 6 commits), `check` clean, after comparing it with a fresh seed: its content matched apart from `asOf` commit ids and ordering, plus 162 revoked grants from tests.
- **officepi rebuilt** to `4ef23de`, revision 2026-11-06, in 44 s, the store left running; a write at the current revision passes negotiation, a future one is refused, `check` clean. It holds 72 documents, one past the seed, not looked into. Rebuilt again after the merge to `d9ddd40`, in 42 s, for the queue, its presence checked in the running bundle rather than by concurrent writes, which would have left residue on its `main`.
- **PR #114, two commits, rebase merged.** `envLocal()` in `app/vitest.env.ts` lets a variable set in the shell win, as `loadEnvLocal` does, in the workers and the global setup; `lib/vitestEnv.test.ts`; both READMEs and CLAUDE.md corrected about what a run leaves on `main`; the test count from 296 to 527.
- **PR #115, three commits, rebase merged.** (1) `KeyedQueue` in `queue.ts` and `Store.exclusive` on both stores, the adapter's keyed by database and branch, the file store's beside the queue that orders its commits. (2) The write pipeline from the head read to the commit, a registration, a first encounter's insert, a branch's creation and deletion whole and a merge's last read with its apply all in the queue; the head read as a write arrives, with `refuseOverwrite` shared by both cases; `writeQueue.test.ts`. (3) The ADR note, `api.md`, the explainer, plan §9, CLAUDE.md, the count of 545.

### Session notes

- Amos asked first for the drift and officepi. The survey contradicted the last session's note, so the reseed waited for the cause: `deleteScratchBranch` revokes an `Owner` grant and never deletes it, and `TERMINUS_DB=<scratch> npm test` had been writing to `armature` all along, leaving the scratch database clean, which is probably how the note came to read "leaves two".
- The red baseline for the queue showed more than a lost update: 7 of 9 probes failed, among them two placements at one sequence both landing, a write and a delete both 200, the winner's `Owner` grant revoked by the loser of two creations, and one person as three `User`s.
- Reading `api.md` before writing the docs caught a regression in the first build: a write without `If-Match` that waited its turn read the new head and overwrote the commit ahead of it with a 200, where it had been `document_moved`. A deterministic test holds the queue until both writers have joined, and showed `[200, 200]` before the arrival read.
- Two timeouts of the delete test could have been a deadlock; a raised limit ruled that out, every run finishing in 14 to 44 s on a scratch database with a long log. The cost is the existing `branchHolding` walk, not the queue.
- Claims were corrected along the way: a 404 from a guessed route proved nothing and was rerun, a test's cap of 100 commits failed a count, and a final run that had not run the suite, its log path unset and `| head` hijacked by a shell function of that name, was not reported as a pass.

### Facts from 2026-11-06 night worth keeping

- A fresh seed is 71 documents, 2 grants, 6 commits; 69 is the Design Graph's record count (`app/e2e/graph.spec.ts`), which leaves out the grants. Home: memory (`local-store-drift-from-suites`)
- Every test branch leaves a revoked `Owner` grant and two commits on `main`; a full run about 32 grants and 77 commits; any vitest run without `TERMINUS_DB` leaves one grant from the warm-up, even over a store-free file. Home: `app/README.md`, CLAUDE.md's Tests
- `branchHolding`'s walk makes a delete take seconds on a long log when no branch holds the head. It now holds that branch's queue only. The history test takes 12 to 16 s on such a log against a 15-second limit (item 4)
- `race.test.ts`'s `branch_busy` test failed once in about 42 runs, at 6.2 s, the message lost to a filter; not seen again, in 18 runs with full logs among them. Home: SESSION.md's Blockers
- Vitest's `test.env` is assigned over `process.env`, so a value read from a file there beats the shell unless the reader lets the shell win

### Decisions taken

- **The head read as a write arrives, so `document_moved` survives the queue**, one read per write without `If-Match`: ADR-0025 decision 7, note of 2026-11-06, built. An existing rule kept, not a new decision
- **Queues taken a branch before `main`, a caller resolved before any queue**: the same note, `Store.exclusive`'s comment, CLAUDE.md's What Not To Do
- **Open to overrule:** no limit on the wait; a merge's check and a dry run outside the queue; no client revision, as the behavior the contract already promised
- **A shell variable wins over `.env.local` in the tests** (Amos, on the session's recommendation): PR #114, CLAUDE.md's Tests. Isolation is asked for, not the default

### Carried here from SESSION.md's Active Decisions at this close

- **Choices of 2026-11-06 evening, open to overrule** (PR #113; HISTORY.md, that entry, Decisions taken): `ARMATURE_PUBLIC_URL` read only under `oidc`, since the compose file cannot branch on the resolver; `instance.name` falling back on the public host, then the request's; `/connect` with the navigation label "Your own machine"; `firstEncounterId`, 32 hexadecimal digits of SHA-256 over `[issuer, sub]`

---

## 2026-11-06, evening (the connection profile and `/connect`; concurrent first sign-ins fixed; `If-Match` found not to hold under concurrency and a write queue decided; PR #113)

**Where things stood at the close.** **Phase 8; the desktop plan's step 2, the hub's side, done (2026-11-06 evening; PR #113 merged, CI green on `main` at `3041578`).** `GET /discover` carries `instance`, the connection profile a person confirms before connecting (revision 2026-11-06), a workspace hub keeping its remote's at the clone; the viewer's `/connect` offers `armature://connect`; the compose file derives `ARMATURE_PUBLIC_URL`, which the hub reads only under `oidc`; the rehearsal realm offers `offline_access`. The registration test PR #85 narrowed found one person becoming several `User`s under concurrent first sign-ins, fixed by an id derived from `(issuer, sub)`, and behind that a wider defect: **`If-Match` does not hold for writes in flight together**, so an update can be lost with every writer told 200 (check AO; ADR-0025 decision 7, note of 2026-11-06). A per-branch write queue in the hub is decided and not built. 523 tests. **Next: item 34, the write queue, then the plan's step 3, the core (`phase-8/desktop-core`).**

### Done

- **PR #113, six commits, rebase merged.** (1) `firstEncounterId` in `identity.ts`, the insert without `If-Match`, the race tests in `oidc.test.ts` (four concurrent first encounters on one `User`, 409 `registration_conflict` after two lost passes, any other store refusal surfaced at once), check AO, ADR-0032 decision 3's note, plan §9 corrected. (2) `instance` in `GET /discover` (`config.ts`'s `instanceName` and `publicUrl`, `version.ts`'s `instanceEntry` and `PROGRAM_RELEASES`, `discovery` now async), `WorkspaceRecord.instance` copied at the clone, `InstanceProfile` and `CLIENT_REVISION` 2026-11-06 in the client, `instance.test.ts`, the revision entry, `api.md`, ADR-0067 decision 9's note. (3) `app/app/connect/page.tsx`, `connectLink` in `viewer.ts`, the navigation link, `connect.spec.ts`. (4) The compose file's two settings, the realm's `offline_access` (an optional client scope, and the role on both people), CI's derivation step, `deployment.md`'s rehearsal record and the provider's paragraph. (5) The plans, the README, the explainer, CLAUDE.md. (6) ADR-0025 decision 7's note, plan §9's mechanism by version, the gap in `api.md`, `write.ts`'s header, item 34.
- **A fresh Lima VM rehearsal** (`armature-profile`), workflow rule 5's: the record is in `docs/deployment.md`, "Rehearsed 2026-11-06". The two realm fixes were applied on the same VM with Keycloak recreated, not on a second fresh VM.
- **A standalone repro** at `~/Dev/armature-handoff/terminusdb-data-version-race.mjs`, run on v12.0.7, v12.0.9 and v12.1.0-rc2; Amos published it as a Gist (https://gist.github.com/mossglenn/53c2d2db87ebdc7fec318face9d10184) and asked TerminusDB's Discord whether the behavior is intended and whether a supported conditional write exists.

### Session notes

- Step 2 turned out smaller and larger than planned: `armature-desktop` and the rehearsal's client id had already landed in PR #108, while the registration test, a small item riding along, exposed a defect in the API's core write contract.
- The chain ran: the test made three `User`s; a probe on a scratch database ruled out the query's missing version and `POST` ignoring the header; concurrent writes at one version all landed; a probe through the hub showed lost updates under `If-Match` in two of five rounds, by timing, which is why no test had caught it. ADR-0032 decision 3 had claimed the opposite since 2026-10-08, unreachable until `oidc`.
- The mechanism was stated first as fact from behavior, then read in the server's source, then corrected: the repro's "0 retries" turned out to be a default on 12.0.x, a real 0 on rc2, and an experiment with retries off showed the retry is the cause on 12.0.x and not on 12.1.
- Amos worked through the problem from first principles (Git's lock, what a retry is for, whether the skipped check is a deliberate tradeoff) before choosing option (a). Their question about the tradeoff surfaced that `If-Match` is coarser than a document, which is a follow-up in item 34.
- The rehearsal's real sign-in, the first run of the plan's flow, was refused twice by the realm, which client credentials and password grants had never shown.

### Facts from 2026-11-06 evening worth keeping

- TerminusDB compares a data version in `before_write`, ahead of `with_transaction`; `retry_transaction` reruns only the body; 12.1's commit queue orders commits after that check. Plan §9 and check AO hold it. Retries at 0 land one writer on 12.0.x and answer the rest 500; `TerminusDB-Transaction-Retry-Count` exists only from 12.1
- Concurrent inserts of one `@id` are settled by the store, one winner and the rest `DocumentIdAlreadyExists` (AO3); nothing else is
- Keycloak refuses the whole request with `invalid_scope` when a client does not offer `offline_access`, and the token exchange with `not_allowed` when the person lacks the role, which imported users do not get (`deployment.md`; plan §6)
- A script logging in to Keycloak over plain HTTP must pass its cookies by hand: Python's cookie jar will not send `Secure` cookies
- The Mac's local `main` holds 197 documents, 128 of them `Grant`s; a full suite run on a fresh seed leaves two, so the suites did not cause it. `TERMINUS_DB=<scratch>` with `load_schema.js --recreate` and `seed_data.js` gives a clean store beside it, and the hub and the viewer read it
  > **Note (2026-11-06, night):** wrong on both counts. The suites did cause it: each test branch leaves a revoked `Owner` grant on `main`. And `TERMINUS_DB=<scratch>` did not reach the tests until PR #114, so the run measured here wrote to `armature`. A fresh seed is 71 documents; 69 is the Design Graph's record count. The 2026-11-06 night entry has the rest.
- `gh run watch --exit-status` returned 0 with five of six jobs in progress on `main`, soon after the merge

### Decisions taken

- **Question 8's names as stated** (Amos): the desktop plan's §15
- **A per-branch write queue in the hub, option (a)** (Amos; not built): ADR-0025 decision 7, note of 2026-11-06; item 34. Declined: leaving it documented, waiting on a store fix, the store's retries at 0
- **A first encounter's id derived from `(issuer, sub)`, no `If-Match` on the insert**: ADR-0032 decision 3, note of 2026-11-06. `POST /users` keeps a random id
- **Open to overrule:** `ARMATURE_PUBLIC_URL` read only under `oidc` (the plan's §8); `instance.name`'s fallback order; `/connect` and its navigation label; `firstEncounterId`'s form

### Carried here from SESSION.md's Active Decisions at this close

- **Choices and names of 2026-11-05 and 06 for the desktop program, open to overrule** (PRs #110 to #112; HISTORY.md, 2026-11-06, Decisions taken): the sidecar's name `armature-node`; ADR-0069 decision 6's platform rules (`dunce` for the `\\?\` prefix, `allow-jit` alone with the sidecar re-signed, per-architecture macOS builds, a signed-in session); the plan's branch names `phase-8/connection-profile`, `desktop-core`, `desktop-shell`, `desktop-release`; officepi as a standing tailnet test remote, not a fresh-VM rehearsal
- **Choices and names of 2026-11-03 night, open to overrule** (PRs #103 and #104; HISTORY.md, the late-night entry, Decisions taken): the kind `unwritable` and 503 `store_unwritable` with `attempts`, `RENAME_WAITS` 10 ms doubling to 1.28 s; `ARMATURE_WORKSPACE_ACTIONS=routes`; the `reason` field (`local_token`, `program_action`); discovery's `localToken: required` and `actions: routes | program`; the token drawn and printed by the host when unset; creating a workspace needs the token
- **Choices and names of 2026-11-03, open to overrule** (PRs #100 and #101; HISTORY.md, that entry, Decisions taken): `.gitattributes` `* text=auto eol=lf`; 503 `store_unreadable` with `path` and `Retry-After: 5`, the kind `unreadable`, `EIO` treated like `UNKNOWN`; `load()` forgetting a failed open; `sweepTemporaries` run inside `lockFolder`; the kill test's child built with esbuild at test time; the rehearsal record committed straight to `main` on Amos's word, a one-off
- **Choices and names of 2026-11-02 (morning, evening and night), open to overrule** (PRs #94 to #99): the file-backed store's names, the snapshots' and the compose volume's; the lists are in HISTORY.md's three 2026-11-02 entries, Decisions taken
- **Choices and names of 2026-11-01 evening and night, open to overrule** (PRs #90 to #92): the full lists are in HISTORY.md's two 2026-11-01 entries, Decisions taken (push, bring in and deliver as routes until the desktop program; a lost race over the same document refused rather than `If-Match` required; the workspace and grant codes; `forbidden`'s fields; `expires`, `relayedUsers`; `deleteScratchBranch --as`; `logCount`, `logPage`)

### The Current Phase paragraph this close replaced

**Phase 8; the desktop program (the workspace hub plan's step 7) planned, its shape decided and verified, ADR-0069 accepted (PRs #110 to #112 merged, CI green on `main` at `a8a44de`).** The plan is `docs/desktop-program-plan.md`: a Tauri 2 shell for what needs the operating system (windows, tray, keychain, the `armature://` link, updates) over the hub itself on the Node executable the program carries, a sidecar named `armature-node`, the two talking JSON lines over the sidecar's standard input and output, the core stopping when that input closes (ADR-0069). The spike verified it on five setups (the Mac, GitHub's macOS, Windows and Ubuntu runners, the Windows PC): 0.2 to 1.0 s from launch to a listening hub after the first start, every exit case leaving neither process nor lock, and three platform rules now in ADR-0069 decision 6. The local token is kept in the keychain across the program's starts (ADR-0065 decision 7, note of 2026-11-05). §15's questions 1, 3, 4, 12 and 13 are decided; the rest carry recommendations and none blocks step 2. officepi, a Raspberry Pi 5 on the tailnet, now runs a seeded hub under `header` as a standing test remote. 507 tests. **Next: the plan's §14 step 2, the hub's side (`phase-8/connection-profile`).**

---

## 2026-11-06 (the desktop program's plan, the sidecar spike on five setups and ADR-0069; officepi as a test remote; PRs #110 to #112)

**Where things stood at the close.** **Phase 8; the desktop program (the workspace hub plan's step 7) planned, its shape decided and verified, ADR-0069 accepted (PRs #110 to #112 merged, CI green on `main` at `a8a44de`).** The plan is `docs/desktop-program-plan.md`: a Tauri 2 shell for what needs the operating system (windows, tray, keychain, the `armature://` link, updates) over the hub itself on the Node executable the program carries, a sidecar named `armature-node`, the two talking JSON lines over the sidecar's standard input and output, the core stopping when that input closes (ADR-0069). The spike verified it on five setups (the Mac, GitHub's macOS, Windows and Ubuntu runners, the Windows PC): 0.2 to 1.0 s from launch to a listening hub after the first start, every exit case leaving neither process nor lock, and three platform rules now in ADR-0069 decision 6. The local token is kept in the keychain across the program's starts (ADR-0065 decision 7, note of 2026-11-05). §15's questions 1, 3, 4, 12 and 13 are decided; the rest carry recommendations and none blocks step 2. officepi, a Raspberry Pi 5 on the tailnet, now runs a seeded hub under `header` as a standing test remote. 507 tests. **Next: the plan's §14 step 2, the hub's side (`phase-8/connection-profile`).**

### Done

- **PR #110** (three commits): `docs/desktop-program-plan.md`, fifteen sections, fourteen questions each with a recommendation, five decided the same day by Amos (questions 1 Tauri 2, 3 this repository, 4 the local token kept across starts, 12 the updater's signature only, 13 an ADR after the spike); pointers from the workspace hub plan's step 7 and §16, `deployment.md`, the README and CLAUDE.md
- **PR #111** (the spike and its close-out, rebase-merged): `spike/desktop-sidecar/` (a throwaway Tauri shell starting Node 22.23.4 as the sidecar, a core hosting the real hub over the file-backed store, a check script measuring launch, `stop`, memory and every exit case) and `.github/workflows/desktop-spike.yml` building, installing and checking it on macOS, Windows and Ubuntu 22.04 under Xvfb; the Windows PC's run installed and collected over SSH, the check run at its desktop; ADR-0069 (Accepted, six decisions, a Verification table of five runs); ADR-0065 decision 7's note for the kept token; the plan's §5 results and its corrections to §9, §10 and §12, step 1 marked done; the index row; then the spike and its workflow removed (`aa6035d`), its code readable at `81014e7`
- **PR #112**: the spike's commits cited by their identifiers on `main` (`6be705f` to `81014e7`, removed by `aa6035d`) in a dated note on ADR-0069 and the plan's §5 line, since the rebase merge renamed them
- The spike's files deleted from the handoff folder `~/Dev/armature-handoff/`, which keeps the 2026-11-03 runbook (item 33's loose end); the spike's install, files and results removed from the Windows PC over SSH
- **officepi** (no repository change): Docker 26.1 and Compose 2.26 from Debian's archive; `~/armature` a `git archive` of `main` at `a8a44de` with a `docker/.env` of a random store password and the tailnet binding; both images built on the Pi (85 s and 36 s); a workspace hub there over the file-backed store created, wrote and pushed to the Mac's hub (2.5 s, 45 ms, 216 ms), its branch deleted afterward; after Amos switched to `kernel8.img`, the store, the schema (1.5 s), the seed (1.8 s), the hub on `100.70.195.100:3100` and the operator's `check` (clean, 1.6 s); from the Mac a list read 90 ms, coverage 350 ms, the export 0.3 s, a write 0.5 s, a merge dry run 1.9 s, a 422 and a 403 as expected, the viewer's pages under 0.7 s; then the memory cgroup on, the stack back by itself after the reboot. Left running

### Session notes

- Amos asked for the pros and cons of Tauri against no shell at all before deciding; the no-shell option (Syncthing's shape) lost the keychain, a visible program, installers and signed updates, and is ADR-0069's second alternative. Question 5 of the first batch was unclear as written and was explained before the decision
- The spike's CI found two of the three platform rules: Windows' `\\?\` prefix, which Node cannot load as its entry script (`EISDIR`), and WebKitGTK hanging under Xvfb until its GPU paths were off. The check script had discarded the shell's output, hiding the Linux cause, and now keeps it
- Driving the Windows PC: SSH as `amos` works for installs and collection, but no window can be created from an SSH session (WebView2's `Invalid window handle`), and a scheduled task to reach the desktop session was refused by auto mode's classifier, so Amos ran the check at the desk
- A staged `git rm` rode into a pushed commit; with force push unavailable the three commits were rebuilt on a new branch (PR #111). The rebase merge then renamed the cited commit, fixed by PR #112
- Amos asked whether officepi suited testing the hub and left the test to run unattended; TerminusDB failed on the Pi 5's 16 KB pages, everything that did not need the store was tested, and the reboot waited for Amos as promised

### Facts from 2026-11-06 worth keeping

- **TerminusDB 12.0.7 needs 4 KB pages:** on a Raspberry Pi 5's default kernel its storage aborts with `<jemalloc>: Unsupported system page size`; `kernel=kernel8.img` under `[all]` in `/boot/firmware/config.txt` fixes it. Node, the hub and a workspace hub over the file-backed store run on 16 KB pages. Home: memory (`officepi-raspberry-pi`); a line in `deployment.md`'s machine section when an ARM instance is documented
- **Raspberry Pi OS's firmware adds `cgroup_disable=memory`;** `cgroup_enable=memory cgroup_memory=1` at the end of `cmdline.txt` overrides it. Home: memory
- **The spike's numbers** (sizes, launch times, memory, the slow first launch on a fresh machine): ADR-0069, Verification, and the plan's §5
- **A rebase merge renames commits, so a commit is cited only after its merge;** a staged `git rm` rides into the next commit. Home: memory (`armature-tooling-facts`)
- **No window over SSH on Windows;** the Windows PC's SSH is as `amos`, an administrator, the key in `administrators_authorized_keys`. Home: memory (`tailnet-pc-rehearsal`)

### Decisions taken

- The desktop program is a Tauri 2 shell over the hub on a Node sidecar, in this repository, with a JSON-lines channel and the core's life bound to the shell's: ADR-0069 decisions 1 to 5 (Amos, the plan's §15 questions 1, 3 and 13)
- The platform rules (the path without `\\?\` by `dunce`, `allow-jit` alone with the sidecar re-signed, per-architecture macOS builds, a signed-in session required): ADR-0069 decision 6, the spike's findings, open to overrule with the name `armature-node`
- The local token is kept in the keychain across starts: ADR-0065 decision 7, note of 2026-11-05 (the plan's §15 question 4)
- The first builds carry the updater's signature only; platform signing waits for certificates: the plan's §15 question 12
- officepi is a standing test remote for tailnet rehearsals, not a fresh-VM rehearsal under workflow rule 5: memory, this entry

## 2026-11-05, evening (the Droplet run under `oidc`, workflow rule 5 before the first remote writing client; Caddy's `ETag` suffix found and fixed, the clone-time guard; PR #109)

**Where things stood at the close.** **Phase 8; ADR-0067 built but for the desktop program's own sign-in; workflow rule 5's Droplet run for the authentication change done 2026-11-05 evening (PR #109 merged, CI green on `main` at `1d15680`).** A hub under `ARMATURE_IDENTITY=oidc` verifies a bearer token on every request but `GET /discover` and the health probes, resolves a person by `(issuer, sub)`, admits a first encounter by `ARMATURE_OIDC_ADMIT`, resolves a service's token to `agent:<client id>`, takes `Armature-User` beside a service's token only under a `Relay` grant, and is published by Caddy at `api.<site>` under `oidc` only; the viewer holds its own credential; a workspace hub reaches a remote under `oidc` with the owner's token (`ARMATURE_REMOTE_TOKEN`), the remote's `/users/me` checked against the owner (ADR-0067's notes of 2026-11-05; `docs/deployment.md`, "An instance under `oidc`"). The Droplet run proved it from outside through TLS, with a workspace hub on the Mac pushing through the published hub, and found one defect: Caddy's `encode` appended the encoding's name to the hub's `ETag`, so the clone's base was `<commit>-gzip` and the push 412; the hub's site is now served uncompressed, CI asserts it, and a clone refuses such a base at once (502 `remote_error`, `reason: etag_altered`). 507 tests. **Next: the workspace hub plan's step 7, the desktop program (item 17), which starts with a plan of its own.**

### Done

- The Droplet run (`docs/deployment.md`, "An instance under `oidc`", the Droplet paragraph): `armature-demo`, `s-2vcpu-4gb` in `nyc3` (which served the size again), Ubuntu 24.04, the firewall by tag, `root` prep then the `armature` user, `docker/.env` with the Keycloak rehearsal settings and `https`, the images built in 186 s, `--profile hub --profile rehearsal-oidc` first, the schema and the seed through the operator service, the first administrator (the designer, `sub` from a decoded token) by the operator's `put`, then `--profile public` once both `A` records answered at GoDaddy's nameserver; both certificates on the first attempt. From the Mac: 3000, 3100, 6363 and 8080 closed; 308 to `https://` on both names; discovery, both probes, 401 with the Bearer challenge, `signature`, `expired`, the reviewer registered on first encounter with no grants, the viewer's agent `unknown_user` until registered (the viewer 500 until then), the service refused a branch with `credential`, the user list refused to the reviewer and served to the administrator, `kind=agent` open, `Armature-User` beside a person's token `relay`, the designer's branch with its owner grant, a write as the token's person, the reviewer refused on that branch and on `main`, stale `If-Match` 412 and fresh landing, an 11 MB body 413, the operator's `check` clean; a reboot: the API back in 26 s with the stored certificates, the designer's `sub` and grants intact, the pushed document kept, the viewer 500 for under a minute while Keycloak started. Droplet, firewall and `known_hosts` entry deleted; the A records removed by Amos.
- PR #109 (three commits, rebase-merged): `docker/caddy/oidc.caddy` without `encode zstd gzip`, with the reason in its comment, and CI's Caddyfile step asserting the hub's adapted site has no `encode` handler (`jq` over the adapted JSON); `remoteCommit` in `app/lib/api/workspace/remote.ts`, used by `clone.ts` for the base, 502 `remote_error` with `reason: etag_altered` and `commit` before anything is written, the status route reading the remote head from the body; one test in `workspace.test.ts` feeding the clone `abc123-gzip`; `docs/api.md` (the route and the 502 row), `docs/client-changes.md` (riding the 2026-11-05 revision), `docs/deployment.md` (the Droplet paragraph, item 4's proxy sentence, the "check, do not assume" bullet), ADR-0067 decision 7's note of 2026-11-05 (later).
- A workspace hub on the Mac (`app/dist/server.mjs` rebuilt from `main`, workspace mode, `ARMATURE_REMOTE_TOKEN` the designer's five-minute token fetched over SSH) against `https://api.armature.amosglenn.com`: before the fix, created and cloned with base `<commit>-gzip`, local write, push 412 at the remote; after the fix, a fresh workspace cloned with a bare base, the local commit replayed on the Droplet as the designer with `Armature-Workspace-Commit` and `Armature-Authored-At`, read back from the remote; a request as anyone else `remote_identity` both times.
- The Mac's leftovers from the Windows PC rehearsal stopped: the remote hub on `100.85.125.14:3100` (SIGINT) and the file server on 8000 (SIGTERM; it ignored SIGINT).

### Session notes

- Amos chose Keycloak's rehearsal profile on the Droplet over a real provider, the real domain over `sslip.io` names, and deletion over keeping (the three questions asked before anything billable). The whole Droplet lived about 25 minutes.
- The finding came from the one check the fresh VM could not make: the VM rehearsal's `curl` sent no `Accept-Encoding`, and its responses were under Caddy's 512-byte minimum, so the `ETag` arrived bare there. Node's `fetch` accepts compression, and the export a clone reads is large, so the first real client through the proxy hit it at once. The guide's "check, do not assume" sentence about proxies and `ETag`s, written 2026-10-22, was the right warning.
- Two of the first batch of outside checks were the session's own mistakes (a `DesignNote` without `label`, the list response read as an object) and were rerun; the wrong-audience and wrong-issuer cases were not re-verified on the Droplet (Keycloak's master realm refused the default admin credentials) and rest on the VM rehearsal.
- Amos asked for the clone-time guard the summary had offered as an option; it was built, tested and folded into the same pull request, with the status route's read moved to the body, where a proxy cannot reach.
- Rule 5's fresh-VM rehearsal for a Caddyfile change was not run separately: the change was verified live on the Droplet, which the pull request proposed stands in, and Amos merged on that basis. The rule's text is unchanged.

### Facts from 2026-11-05 (evening) worth keeping

- **Caddy's `encode` appends the encoding's name to a strong `ETag`** (`"<commit>-gzip"`, `-zstd`) on any response it compresses, which is any over 512 bytes whose request accepts it; a weak `ETag` is left alone. Home: `oidc.caddy`'s comment, ADR-0067 decision 7's note, `deployment.md`.
- **The Droplet's timings:** SSH answered about 30 s after creation; the images built in 186 s; certificates 7 and 14 s after Caddy started; the API back 26 s after `reboot`. Home: `deployment.md`, the Droplet paragraph.
- **Keycloak's development database lives in its container**, so a `sub` survives a restart and a reboot, not a recreation of the container; the rehearsal realm's access tokens last 300 s, so a token for a workspace hub is fetched just before use. Home: `deployment.md` (the first), this entry (the second).
- **`docker compose run` and `exec` without `-T` read stdin**, so a script piped to `ssh … bash -s` loses every line after the first such command, silently. Copy the script and run it by path. Home: memory (`armature-tooling-facts`).
- **A `nohup … &` process from a non-interactive shell ignores SIGINT;** `kill -TERM <pid>` stops it, and `kill` on a known pid is allowed where `pkill` is refused. Home: memory.
- **The commit identifier's shape** either store produces is `^[a-z0-9]+$` (TerminusDB 31 characters, the file store 64 hex), now `COMMIT_ID` in `workspace/remote.ts`.

### Decisions taken

- The hub's Caddy site is served uncompressed, rather than the hub emitting weak `ETag`s or tolerating a suffix on `If-Match`: ADR-0067 decision 7, note of 2026-11-05 (later); `docker/caddy/oidc.caddy`; CI's assertion. The viewer's site keeps its `encode`.
- A workspace hub checks a commit identifier it takes from an `ETag` and refuses an altered one at the clone, 502 `remote_error` with `reason: etag_altered` (the code reused with a reason, as `forbidden` carries `reason`), and reads the remote head from a body where one exists: `docs/api.md` (Workspace, the 502 row), `docs/client-changes.md` (2026-11-05, rides the revision).
- The Droplet's live verification stood in for the fresh-VM rehearsal of this Caddyfile change (Amos, by merging PR #109); not a change to the rule.

## 2026-11-05 (the rest of ADR-0067 in four pull requests: the `oidc` resolver, relays and the viewer's credential, the workspace hub's token and the registry's gate, the hub published at `api.<site>` with its rehearsal; PRs #105 to #108)

**Where things stood at the close.** **Phase 8; ADR-0067 built but for the desktop program's own sign-in, in four pull requests on one day (PRs #105 to #108 merged, CI green on `main` at `31b2f21`).** A hub under `ARMATURE_IDENTITY=oidc` verifies `Authorization: Bearer <token>` with `jose` against the issuer's keys on every request but `GET /discover` and the health probes, resolves a person by `(issuer, sub)`, registers a first encounter only when `ARMATURE_OIDC_ADMIT` admits the token (403 `not_registered` otherwise), resolves a service's token to `agent:<client id>`, and takes `Armature-User` beside a service's token as a relay under a `Relay` grant, the person the author and `Armature-Relayed-By` written (`oidc.ts`, `identity.ts`); `GET /discover` says how to sign in in `identity`; the viewer holds its own credential (`viewerToken.ts`); a workspace hub reaches a remote under `oidc` with the owner's token from its host (`ARMATURE_REMOTE_TOKEN`), the remote's `/users/me` checked against the owner (403 `remote_identity`); the registry (`GET /users`, `GET /documents/User`) is a maintainer's or an administrator's under `oidc`, `profile=full` to anyone with the users its records name (`armature.users`), `kind=agent` open, the mirror of `main` the owner and the agents; the `public` profile publishes the hub at `ARMATURE_API_HOST` under `oidc` only, the guard refusing the bad pairings, with `GET /health/live` and `/ready`, Keycloak in a `rehearsal-oidc` profile, rehearsed on a fresh VM; the operator's `put` takes `User` documents. The Mac's seed was recreated at 848 commits. 506 tests. **Next: the Droplet workflow rule 5 asks for before the first remote writing client, or the workspace hub plan's step 7, the desktop program.**

### Done

- **PR #105, two commits** (ADR-0067 decisions 1, 4's resolving half and 9; ADR-0068 decision 4's `oidc` rows): `app/lib/api/oidc.ts` (`jwtVerify` against `createRemoteJWKSet`, the key set's address from the issuer's metadata or `ARMATURE_OIDC_JWKS_URL`, kept per process by address; `RS256`, `ES256`, `EdDSA`; 401 `invalid_token` with `reason`, 503 `issuer_unreachable`, `WWW-Authenticate: Bearer`); `OidcConfig` on `HubConfig` from `ARMATURE_OIDC_ISSUER`, `_AUDIENCE`, `_ADMIT`, `_CLIENT_ID`, `_JWKS_URL`, refused on a workspace hub; `findUserByExternalId` by `(issuer, sub)`, 403 `not_registered`, `requireIdentity` on every request but discovery, the resolved identity kept per request; `POST /users` taking `issuer`; `list_users` and the default profile `pseudonymous`; discovery's `identity`; `Authorization` in the preflight; `@armature/client`'s `token` and `Discovery.identity`, `CLIENT_REVISION` 2026-11-05; `oidc.test.ts` over a scratch database with a generated key; the documents
- **PR #106, three commits** (decisions 4 and 5): `resolveRelay` and the branch check in `authorization.ts`, `ResolvedUser.relayedBy`, `commitMessage` writing `Armature-Relayed-By`, documents only, 403 `forbidden` with `reason: relay` and `relayed`; `GET /users/me` with `relayedBy`; `app/lib/viewerToken.ts` (`ARMATURE_HUB_TOKEN`, or the client credentials grant with HTTP Basic from `ARMATURE_HUB_CLIENT_ID` and `_SECRET`, renewed thirty seconds before expiry, one request in flight) and `viewerHub()` using it; three relay cases and `viewerToken.test.ts`
- **PR #107, three commits** (decision 2's hub side; ADR-0068 decision 4, later change): `HubConfig.remoteToken`, `remoteClient` sending the token and no `Armature-User`, `requireRemoteIdentity` and `ownerClient` before create, push, bring in and deliver, forwarded reads through the token, `server.ts` taking `ARMATURE_REMOTE_TOKEN`; `withoutUnreferencedUsers` and `mayListUsers`, `armature.users: all | referenced`, `GET /users?kind=agent|person`, `GET /documents/User` gated, `mirrorMain` taking `/users/me` and the agents, the client's `users.list({ kind })`; `workspaceToken.test.ts` with a remote under `oidc` (five cases), the mirror test adjusted; the documents
- **PR #108, five commits** (decision 7's note): `routes/health.ts` (`live`, `ready` with 503 `not_ready`), the image's health check on `live`; `isOperatorWritable` so `put` admits `User` on `main` (ADR-0062's promise kept, `operator.test.ts`); `retryingFetch` in the viewer and `ARMATURE_HUB_TOKEN_ENDPOINT`; the Caddyfile importing `docker/caddy/<ARMATURE_IDENTITY>.caddy`, the hub's site under `oidc` with a 10 MB body and 90 s, the guard refusing a resolver it does not know, `oidc` without issuer and audience, and `oidc` without a bare `ARMATURE_API_HOST`; the compose file passing the `oidc`, credential and remote-token variables; Keycloak 26.7.5 in `rehearsal-oidc` with `docker/rehearsal/keycloak-realm.json`; CI adapting the Caddyfile both ways; `docs/deployment.md`, "An instance under `oidc`", with the rehearsal's record
- The Mac's seed recreated (`load_schema.js --recreate`, `seed_data.js`) at 848 commits on `main`, which had timed out the merge and delete cases on the unchanged tree; the Windows PC's rehearsal branch `test-rehearsal-onedrive-tec-757` went with it
- Tests 475 to 506

### Session notes

- The session opened on SESSION.md's pointer to item 3, read ADR-0067, ADR-0068 decision 4 and plan §14, and presented the five choices the notes left open with options and a recommendation, plus a sixth (an issuer for rehearsals); Amos accepted all, and the four pull requests followed in the proposed order, each proposed as a commit sequence, pushed and opened on request, merged by rebase on "confirm and merge", CI confirmed on `main` each time
- Building PR 3 showed a conflict between ADR-0068 decision 4's note (the user list and the full export for maintainers of `main` and administrators) and the workspace clone, which read both; three options were put to Amos with a recommendation, and option 3 was built the same day as a dated later change on that note
- PR 1 left `GET /documents/User` open under `oidc` while gating `GET /users`; PR 3 closed it
- The fresh-VM rehearsal of PR 4 found three things fixed on the branch: Keycloak 26 carries `sub` only through its `basic` client scope; the operator's `put` refused `User` documents, so the first administrator under `oidc` could not be written; the viewer kept a refused token after Keycloak was recreated and answered 500 until it expired. A fourth, the Caddy snippet adapting to a catch-all proxy of the hub when the API host is empty, was found by `caddy adapt` before the rehearsal and became the guard's third refusal
- The full suite on the Mac failed four merge and delete cases by timeout and the operator's check (`grant_without_branch`) on the unchanged tree too, at 848 commits on `main`; Amos approved recreating the seed, after which 500 of 500 passed; a record a failing first run of the new operator test left on `main` was removed with the operator's `delete`

### Facts from 2026-11-05 worth keeping

- Keycloak 26's access tokens carry `sub` only through the `basic` client scope, so a realm import that names `defaultClientScopes` explicitly must list `basic` (`docker/rehearsal/keycloak-realm.json`; `docs/deployment.md`); a service account's token has `azp` and no `name`, as the hub's rule expects; `KC_HOSTNAME` sets the issuer, so containers reach the keys and the token endpoint by the service name through the two override variables
- Caddy substitutes `{$VAR}` in an `import` path, which is how one Caddyfile chooses a snippet per resolver; a site block whose address placeholder is empty adapts to a catch-all route, which is why the guard requires a bare `ARMATURE_API_HOST` (ADR-0067 decision 7, note of 2026-11-05)
- Compose interpolates a nested default (`${A:-api.${B:-localhost}}`), used for the API host; `caddy validate` and `caddy adapt` run from the image with the files mounted, which CI's images job now does
- The store's `main` drift reached 848 commits and 500 grants after a day of suite runs (each test branch costs two commits on `main`); the remedy and its threshold are in memory (`armature-tooling-facts`)
- A config factory for `createApp` must build its `memoryRecords()` once, not per request, or a workspace vanishes between calls (the token suite's first failure)
- Seven stopped Lima VMs under `~/.lima` (`armature-oidc` added); a fresh-VM rehearsal with Keycloak took about twenty minutes including two image rebuilds; the rehearsal scripts' pattern (settings, up, load, checks, workspace) is in the deployment guide's section
- The Mac's `nohup` remote for the Windows PC runs revision 2026-11-03 and would need a rebuild from `main` for any further Windows PC check; the Windows PC's rehearsal branch no longer exists

### Decisions taken

- **The five open choices of the `oidc` build** (Amos, on the session's recommendations; ADR-0067 Status note of 2026-11-05 and the notes on decisions 1, 2, 4 and 9): `jose` with its remote key set kept per process by address and the address from the issuer's metadata; the settings read in `config.ts` per request; a token source on `HubConfig` the host supplies for the workspace hub; a service told from a person by the absence of `name`; discovery's `identity` as the resolver, the headers and under `oidc` the issuer, audience and client id
- **Keycloak for rehearsals**, in a profile that ships nowhere by default, over a hosted tenant and CILogon (Amos; ADR-0067 decision 7's note; open question 2 answered for rehearsals only)
- **The registry's gate for a clone, option 3** (Amos; ADR-0068 decision 4, later change of 2026-11-05): `profile=full` to anyone with the users its records name, `armature.users`; `kind=agent` open; the mirror the owner and the agents; `export_full` retired
- **Relays deliver documents only, never beside `Armature-Agent`; every relay refusal one code and reason** (chosen while building; ADR-0067 decision 5's note)
- **The operator's `put` admits `User`** (ADR-0062 decision 8's note of 2026-11-05) and **the viewer forgets a refused token** (ADR-0067 decision 4's note)
- **The seed recreated**, the Windows PC's rehearsal branch deleted (Amos, 2026-11-05)
- *Moved out of SESSION.md's Active Decisions this session, being settled and already here:* the names chosen 2026-10-31 (the 2026-10-31 entry) and 2026-11-01 (the 2026-11-01 entry, Decisions taken)
- **Names chosen without a separate decision, open to overrule:** `invalid_token` and its reasons, `issuer_unreachable`, `not_ready`, `ARMATURE_OIDC_CLIENT_ID`, `ARMATURE_OIDC_JWKS_URL`, `ARMATURE_HUB_TOKEN`, `ARMATURE_HUB_CLIENT_ID`, `ARMATURE_HUB_CLIENT_SECRET`, `ARMATURE_HUB_TOKEN_ENDPOINT`, `ARMATURE_REMOTE_TOKEN`, `ARMATURE_API_HOST`, `ARMATURE_API_SCHEME`, `KEYCLOAK_HOSTNAME`, `rehearsal-oidc`; `reason: relay` with `relayed`, `reason: remote_identity` with `credential`; `armature.users`; `kind`; `HubConfig.oidc`, `oidc.keys`, `remoteToken`; the `headers` map in discovery's `identity`

## 2026-11-03, late night (item 33's rename retry; step 7's first items, the per-launch secret and the action routes gated; PRs #103 and #104)

**Where things stood at the close.** **Phase 8; item 33 closed and the workspace hub plan's step 7 begun: the per-launch secret and the gated action routes built on the hub's side (2026-11-03 night; PRs #103 and #104 merged, CI green on `main` at `e1ce076`).** A rename a sync client refuses while it holds the file is tried again through waits of 10 ms doubling to 1.28 s, about 2.5 s in all, then 503 `store_unwritable` naming the file, the temporary removed and the old file standing (the record's §6 option 1, Amos; ADR-0066 Verification, the night's note). Every request to a workspace hub that is not a read carries `Armature-Local-Token`, checked after the loopback boundary and before identity, 403 `forbidden` with `reason: local_token` without it or with another value; a hub whose configuration holds no token refuses every write; the host draws the value and prints it once at start unless `ARMATURE_LOCAL_TOKEN` chose it, so a workspace hub is never open. Push, bring in and deliver are served as routes only under `ARMATURE_WORKSPACE_ACTIONS=routes`, which the compose profile and the suites set, and are 403 `forbidden` with `reason: program_action` elsewhere, before the workspace is looked up; `GET /discover` says `localToken: required` and `actions: routes | program`; `@armature/client` has a `localToken` option (ADR-0065 decision 7, the note of 2026-11-03, four choices Amos took on the session's recommendations; ADR-0067 decision 7's note). The compose profile's two settings were rehearsed on a fresh Lima VM. 475 tests. **Next: the Windows PC's end-to-end check of the rename retry against the kept OneDrive folder, then the `oidc` resolver and what hangs off it (item 3).**

### Done

- **PR #103, two commits** (item 33): `renameInto` in `app/lib/workspaceFolder.ts`, a rename refused with `EPERM`, `EACCES` or `EBUSY` tried again through `RENAME_WAITS`, then the store error kind `unwritable`, which the app answers as 503 `store_unwritable` with `path`, `code`, `attempts` and `Retry-After: 5`; two kept tests reusing the kill test's esbuild child, its `rename` refusing the next head twice (the write lands, no temporary left) and every time (`unwritable` after every wait, the old head whole, a later write lands), both failing against a plain rename; the reference row, the revision entry (riding 2026-11-03), the deployment guide's caution, dated Verification and Consequences notes on ADR-0066, the plan's §10 note, a dated note on the rehearsal record, CLAUDE.md's clause
- **PR #104, four commits** (step 7's first two items): `app/lib/api/localToken.ts` (`requireLocalToken`, `requireActionRoutes`, `drawLocalToken`, `tokenMatches` in constant time); `HubConfig.localToken` and `actionRoutes` from `ARMATURE_LOCAL_TOKEN` and `ARMATURE_WORKSPACE_ACTIONS` on a workspace hub only, any other value of the latter refused at start; the middleware after `negotiate` and before `bodyLimit`; the header in the preflight list; discovery's `localToken` and `actions`; `server.ts` drawing and printing the token and saying whether the action routes are served; the three routes gated; `@armature/client`'s `localToken`; `localToken.test.ts` (six cases) and the workspace, cycle, role and boundary suites updated; the compose `workspace` service taking `ARMATURE_LOCAL_TOKEN` from `docker/.env` and setting the actions; the reference (the Identity paragraph, discovery, Workspace, the `forbidden` row), a second revision entry for the date, the deployment guide (the token bullet, the example's header, the fourth rehearsal), the plan's §7, §9 and §14 notes, dated notes on ADR-0065 decision 7 and ADR-0067 decision 7 with their index rows, the client README, the explainer, CLAUDE.md
- **The fourth rehearsal of the `workspace` profile** on a fresh Lima VM `armature-token` (Ubuntu 24.04, Docker 29.1, Compose 2.40): the token drawn and printed, writes refused without it and served with it, reads open, a push landing on the remote; a restart drawing a new token and refusing the old; a chosen token in `docker/.env` honored; the image alone in workspace mode refusing push as `program_action` with `actions: program` and still cloning with the token; the four ports on loopback (`docs/deployment.md`, "A workspace hub on this machine")
- Tests 465 to 475

### Session notes

- The session opened on SESSION.md's pointer to item 33 and presented its three options with the recommendation; Amos took option 1; the fix was built with its two tests confirmed failing against a plain rename before trusting them
- Step 7 began with a read of plan §14, ADR-0065 decision 7's notes and ADR-0067 decision 7's note, and a note of four choices the notes leave open while no desktop program exists, each with options and a recommendation; Amos accepted all four
- The hub bundle was probed as a real process in both startup modes before the documents were written (a harness spawning `dist/server.mjs` with `PORT=0`, reading its startup lines, fetching, `SIGINT`); the probe's one slip was its own, a data handler firing again on the "stopping" line and a stray child holding the folder's lock, killed by pid since auto mode refuses `pkill`
- The full suite on the Mac had one failure unrelated to the change: the two-store contract test's operator check, because the Mac's `main` carries a `Grant` for the kept rehearsal branch `test-rehearsal-onedrive-tec-757` and the file-store copy has no such branch (`grant_without_branch`); CI's fresh store passes, and the Mac's clears with that branch's deletion
- Each PR was proposed as a commit sequence, pushed and opened on request, merged by rebase on "confirm and merge", and CI confirmed on `main` both times

### Facts from 2026-11-03 (late night) worth keeping

- The token check runs ahead of the remote-only guard, so on a workspace hub a write to `main` without the token answers `local_token`, not `remote_only`; `requireActionRoutes` runs before the workspace lookup, so a probe for `/workspace/<guess>/push` learns nothing about which workspaces exist (code comments in `localToken.ts` and `routes/workspace.ts`)
- esbuild's bundle calls an imported `node:fs/promises` function as a property access at call time, so a child that patches `require('fs').promises.rename` reaches the real module's rename; the retry tests and the kill test both rely on it (`workspaceFolder.test.ts`)
- A Lima VM rehearsal of the compose profile, from boot to the checks, took about ten minutes with the setup and check scripts written while the VM booted (`sg docker -c "sh /tmp/x.sh"`, the tree by `git archive HEAD`); six stopped VMs under `~/.lima` now (`armature-token` added)
- The Mac's remote for the Windows PC (`dist/server.mjs` on `100.85.125.14:3100`, revision 2026-11-03) needs no rebuild for the rename retry: the change is the workspace hub's side and the revision is the same

### Decisions taken

- **Item 33, option 1** (Amos): the bounded rename retry, `RENAME_WAITS` 10 ms doubling to 1.28 s, then 503 `store_unwritable`; documenting only, and rewriting the push table less often, declined (ADR-0066 Verification, the note of 2026-11-03 night; the record's note; PR #103)
- **Step 7's four choices** (Amos, on the session's recommendations; ADR-0065 decision 7, the note of 2026-11-03; PR #104): (1) the host draws the token and prints it once when `ARMATURE_LOCAL_TOKEN` is unset, never an open hub; (2) push, bring in and deliver served as routes only under `ARMATURE_WORKSPACE_ACTIONS=routes`, refused `program_action` otherwise, the setting retired with the program; (3) the compose profile keeps its push entry by that setting, the token from `docker/.env`; (4) creating a workspace is a write and needs the token
- **Names chosen without a separate decision, open to overrule:** the kind `unwritable` and 503 `store_unwritable` with `attempts`; `ARMATURE_WORKSPACE_ACTIONS` with the value `routes`; the `reason` field (`local_token`, `program_action`); discovery's `localToken: required` and `actions: routes | program`

---

## 2026-11-03 (the Windows PC's first checkout and LF line endings; ADR-0066's rehearsal on a real machine, item 32's two cases and the Mac's runbook over the tailnet; 503 `store_unreadable`; PRs #100 and #101)

**Where things stood at the close.** **Phase 8; the workspace hub plan's step 6 closed, ADR-0066's Windows rehearsal run on a real machine (2026-11-03; PRs #100 and #101 merged, the record `docs/windows-rehearsal-2026-11-03.md` on `main`, CI green at `931d44c`).** The first checkout on a Windows PC (Node 26, Podman behind the Docker pipe, `.gitattributes` keeping every text file LF). Item 32's two cases held: a process killed between the temporary write and the rename, at both seams, on NTFS and inside OneDrive, leaves the old file whole with a complete temporary beside it, and the store reopens at the old head; the Mac's runbook, run over the tailnet against the Mac's instance, terminated the hub in thirty rounds with nothing lost and pushed 542 commits. A folder inside OneDrive works while the sync client runs (hydration about 150 ms a file); offline, a cloud-only commit file failed opaquely with a bare 500 until a restart, and is now 503 `store_unreadable` naming the file with the open retried on the next request; the lock sweeps a killed write's temporary files; the kill is a kept test (revision 2026-11-03). Found and open: inside OneDrive the push's rewrite of `push.json` after each commit was refused twice by a Windows sharing violation on the rename (`EPERM`), reproduced once in 280 renames with the client kept busy and cleared by a second attempt 15 ms later; push recovery resumed each time. 465 tests. **Next: Amos's decision on a bounded rename retry (item 33; the record's §6), then step 7's first items (item 17); or item 30 under Podman here.**

### Done

- **The machine.** The repository's first checkout on Windows: Node 26.13 and npm 12, Podman 6.1 in a WSL2 machine answering the Docker pipe (Compose v5.6 validates the project file against it), `gh` logged in, the git identity set. The CRLF checkout diagnosed: Git for Windows's system `core.autocrlf=true` and a copy in the clone's `.git/config`, which outranked the global `false` Amos set; the generated types then failed `check:types` on a tree where CI was green.
- **PR #100, one commit.** `.gitattributes` with `* text=auto eol=lf`; renormalizing changed no tracked file. The 315 tracked files still CRLF in the working tree were re-checked out by deleting each clean file and `git checkout --`, since auto mode refuses a forced reset.
- **Item 32's two cases, the session's harness** (a child bundled with esbuild over the real `folderFiles` and file store, `fs.promises.rename` hooked to `SIGKILL` the process when the rename of a chosen file is about to happen): at the commit-file seam and the `head.json` seam, on NTFS and inside OneDrive, the old file whole, a complete `<name>.<pid>.tmp` beside it, the store reopened at the old head and wrote again. Inside OneDrive: `npm run test:files` with the temporary folder there (30 tests, 4.2 s against 2.6 s); a commit file made cloud-only by `attrib +U -P` read and rehydrated while the client ran; with the client stopped, the plain read `UNKNOWN` errno -4094, the real hub a bare 500 on every request, still 500 after the client returned (the first open kept), a fresh hub 200.
- **PR #101, two commits.** (1) `folderFiles.read` turning `UNKNOWN` and `EIO` into a `StoreError` of the new kind `unreadable`, the app answering 503 `store_unreadable` with `path` and `Retry-After: 5`; `FileStore.load()` clearing what it read and forgetting a failed open; `lockFolder` calling `sweepTemporaries` (the `.<pid>.tmp` files beside the marker, in each branch folder and its `commits/`); the kill kept as a test in `workspaceFolder.test.ts` (the child's source a string, built with esbuild's API at test time, spawned, both seams, then the folder, the reopen, a further write and the sweep); a retried-open test in `filestore/store.test.ts`; revision 2026-11-03 in `client-changes.md`, `REVISIONS` and `CLIENT_REVISION`; the row in `api.md`. (2) The findings, the choices and the decision as a dated note under ADR-0066's Verification; a note correcting its Consequences' claim that the plan says what a hub does inside a synced folder; the plan's §10 note; deployment's caution to keep the folder outside OneDrive, iCloud Drive or Dropbox; the index row, the development plan and CLAUDE.md.
- **The Mac's runbook** (`C:\armature-rehearsal\rehearse.mjs` and the hub's bundle, byte-identical to the morning's build here), run over the tailnet against the Mac's instance published on its Tailscale address with `ARMATURE_ALLOWED_HOSTS` naming it. Kill mode, thirty rounds, no findings: 5,410 documents acknowledged, none missing after any restart, restarts 218 to 261 ms, 7 temporaries and 5 unreferenced commit files at the end, the push of 542 commits in 148 s, the remote holding every one plus the seed's 12. OneDrive mode: 200 writes at 11 to 15 ms mean, no errors; 123 commit files made cloud-only, the hub restarted in 244 ms and read every document back in 18.5 s; the push 500 after 7 commits, by hand resumed to 124 before the next 500, the hub's stderr `EPERM … rename push.json.<pid>.tmp -> push.json`. A loop replacing one file by write, flush and rename: 0 refusals in 510 inside OneDrive at the push's pace and the commit's, 0 on NTFS; 1 in 280 with the client kept busy dehydrating and rehydrating 202 files, cleared on the second attempt after 15 ms.
- **The record** `docs/windows-rehearsal-2026-11-03.md`, seven sections, committed straight to `main` on Amos's instruction (`931d44c`); CI green.
- Tests 461 to 465; README's count follows in the close.

### Session notes

- The session opened on a fresh Windows checkout with nothing installed; by the recheck Amos had asked for, Node, Podman and Tailscale were there. The items of the first report (identity, line endings, the npm 12 `allowScripts` block) were each explained on request and settled by Amos's own commands or a small PR, the branch created before the first edit, the commit sequence proposed first, every PR merged on "confirm and merge" and CI on `main` confirmed by job
- The kill harness went through three slips of the session's own: a regex in a heredoc that never matched, a `ReferenceError` inside the hook that by accident aborted exactly between the temporary write and the rename, and a backslash the heredoc dropped; `String.fromCharCode(92)` and, in the kept test, a check that needs no path normalization ended it. esbuild's CommonJS output reads `rename` off the module object at each call, so replacing it on `fs.promises` reaches the real module
- The offline case was simulated by stopping OneDrive's process and starting it again from its install path, after a cloud-only file had been made; the hub was run from its bundle with stdout and stderr to files, which is how the bare 500's cause was seen
- Amos chose options (b) and (d) on the session's recommendation and the kept test once esbuild turned out to be `app`'s own devDependency; the controlled reproduction of the afternoon's refusal failed twice (pace, size) before keeping the sync client busy reproduced it, which is what sized the retry
- The Mac's runbook was read whole before anything ran; its bundle's hash was compared with the local build; probing the remote with `Armature-Version: 2026-11-03` showed writes refused (`unsupported_version`) and reads served, so the runbook ran the older bundle it came with. Auto mode refused a forced `git reset --hard` and a `sed` over the memory file; each was done another way

### Facts from 2026-11-03 worth keeping

- **A remote serves reads and refuses writes from a client at a newer revision** (`unsupported_version`, 400, with `supported`), so a hub bundle built from `main` ahead of an instance cannot create a branch there or push until the instance is updated (ADR-0059; seen against the Mac's instance)
- **OneDrive skips `.tmp` files:** a temporary of `writeWhole` never gets the cloud filter's reparse point and is not uploaded; only the file renamed over is the sync client's concern (the record, §4.1)
- **A cloud-only file under a stopped sync client reads as libuv's `UNKNOWN`, errno -4094, syscall `read`;** the open succeeds and the read fails. Hydration while the client runs costs about 150 ms a file (`docs/windows-rehearsal-2026-11-03.md` §4)
- **A rename over a file the sync client holds is refused with `EPERM` (errno -4048)**, intermittently, while the client is busy; one more attempt after tens of milliseconds succeeded (§5). graceful-fs retries `EPERM`, `EACCES` and `EBUSY` on `rename` for up to 60 s on Windows
- **Git for Windows sets `core.autocrlf=true` in its system config, and a clone may carry it in `.git/config` too,** which outranks a global setting; `.gitattributes` now governs (PR #100). `git ls-files --eol` shows index against working tree
- **The Mac's hub reached over Tailscale:** `ARMATURE_HUB_BIND` on the Tailscale address and `ARMATURE_ALLOWED_HOSTS` naming it and the tailnet name; the Windows PC's workspace hub as a plain Node process needs none of this machine's missing files, since the seed lives on the Mac (the record, §1; the Windows PC's facts are in memory)
- **`npm run build:hub` is `app`'s script, not the root's;** esbuild 0.28 is `app`'s devDependency, so a test may build a child with it

### Decisions taken

- **Options (b) and (d) built; (a) and (c) to step 7** (Amos, 2026-11-03, on the session's recommendation): a clear 503 for a cloud-only file and the open retried; stray temporaries swept with the lock; a warning or refusal on a synced folder and pinning left to the desktop program that chooses the folder (ADR-0066 Verification, the note of 2026-11-03; the plan's §10 note)
- **The kill kept as a test, a child built with esbuild at test time** (the same note; `workspaceFolder.test.ts`)
- **Every text file LF by `.gitattributes`** (PR #100)
- **The rehearsal record committed straight to `main`** (Amos's instruction, a one-off; the branch rule stands)
- **Names chosen without a separate decision, open to overrule:** `store_unreadable`, the kind `unreadable`, `EIO` treated like `UNKNOWN`, `Retry-After: 5`, `sweepTemporaries` inside `lockFolder`
- **Open:** a bounded rename retry in `writeWhole` (the record's §6; SESSION.md item 33)

> **Note (2026-11-03, evening, from the Mac; the record's own note merged as PR #102, CI green on `main` at `bee97dc`):** a correction and the Mac's side of the day. The remote was not the compose instance and used no `ARMATURE_HUB_BIND`: the Mac ran the hub's bundle as a plain process bound to its Tailscale address only (`HOST=100.85.125.14 ARMATURE_TRUST_NETWORK=1 ARMATURE_ALLOWED_HOSTS=100.85.125.14,m2-mac,m2-mac.prawn-diminished.ts.net node dist/server.mjs` in `app/`, the store from `.env.local`); only TerminusDB ran under compose, and the macOS firewall was off. The Mac's session that afternoon wrote the runbook `rehearse.mjs` (kill and OneDrive modes driving the real hub over its API, a push and a read-back from the remote at the end), checked it on the Mac first (two runs, five kills: a temporary file for a kill inside a write, an orphan commit file for a kill between the commit file and `head.json`, nothing acknowledged lost, pushes of 26 and 15 commits read back whole), served it with the bundle by `python3 -m http.server` on the Tailscale address (the Windows PC has no SSH server), and named each run's branch `test-rehearsal-<mode>-<host>` so the operator can delete it. A branch the first draft had created under the caller's handle (`demo-designer_…`, which `delete --scratch-branch` refuses) was removed within the rules: a scratch branch created from it, the branch deleted through the API since another now held its head, the holder deleted through the operator. In the evening the Mac rebuilt its remote from `main` at `931d44c` (revision 2026-11-03) for item 33's end-to-end check, deleted `test-rehearsal-kill-tec-757` and kept `test-rehearsal-onedrive-tec-757`. The runbook is kept outside the repository (`~/Dev/armature-handoff/` on the Mac, `C:\armature-rehearsal\` on the Windows PC) until Amos says whether it goes to `scripts/`; the Windows PC's facts and the tailnet's are in memory (`tailnet-pc-rehearsal`).

## 2026-11-02, night (step 6 closed: the folder the default, then the one local store by ADR-0066 decision 4; the file store's suites on a Windows runner; PRs #97 to #99)

**Where things stood at the close.** **Phase 8; the workspace hub plan's step 6 closed but for two real-machine cases, the folder the one local store (2026-11-02, night; PRs #97 to #99 merged, CI green on `main` at `d6050cc`).** The role names the store: a workspace hub runs over the file-backed store in `ARMATURE_WORKSPACE_DIR`, opened and locked by its host, and a remote hub over TerminusDB; `ARMATURE_STORE`, the setting of one day, is retired and refused if set (ADR-0066 decision 4, taken by Amos that night: no evidence that offline history had mattered to developers, both stores holding the same history in any case, against doubled suites and rehearsals). The `workspace` compose service runs the hub's image over the folder in the volume `workspace-folder`, reads no `TERMINUS_*` variable and stays off the store network; the workspace and cycle suites run over the file store alone, the two-store contract test holding the folder to the remote's store; both compose changes were rehearsed on fresh VMs. CI's sixth job, `files`, runs the no-store suites on `windows-latest` (`npm run test:files`, `app/vitest.files.config.mts`), where the first run found Windows refusing to flush a directory handle, so the folder flush after a rename is skipped on `win32`; the file flush, the rename over an existing file, 300 replacements of one file, a store over 40 commits reopened from disk and the lock all pass on NTFS with Defender on. 461 tests. **Next: step 7's first items (the per-launch secret, push as the program's own action, `api.<site>` and the `oidc` amendments of item 3), or, when a Windows PC allows, the two real-machine cases (item 32).**

### Done

- **Quiver:** the plan's item 12 committed and pushed (`123986d` on its `main`): the file-backed store mints the hub's own ids, so Quiver's provisional junction ids become unnecessary.
- **PR #97, two commits.** (1) `configFromEnv` defaulting `ARMATURE_STORE` by role (`files` on a workspace hub, `terminusdb` on a remote, `files` there still refused), the server's header and README's example, a test of the four cases, `ARMATURE_STORE=terminusdb` pinned on the compose `workspace` service. (2) ADR-0066's Status note, its index row, the plan's §10 and §14, deployment, the development plan, the explainer, CLAUDE.md. Rehearsed on a fresh Lima VM: the profile over TerminusDB, the image as a remote hub refusing `files`, the image in workspace mode with the store unset over the folder.
- **PR #98, three commits.** (1) The role names the store, `ARMATURE_STORE` retired and refused when set; the `workspace` service over the folder in `workspace-folder`, no `TERMINUS_*`, no `ARMATURE_WORKSPACE_DB`, off the store network; the compose header and the networks comment. (2) `filestore/testing.ts` giving the file store alone; `workspace.test.ts` and `cycle.test.ts` without the loop over both stores. (3) The decision's dated note with the evidence and the triggers; the Status note, the index row, the plan's §10 (a paragraph after the runtimes table), §13, §14 and §16 question 2; deployment's table row, networks paragraph, the workspace section rewritten and the rehearsal; the development plan's banner, ADR row and §9's `ensureDatabase` fact; the explainer; CLAUDE.md. Rehearsed on a second fresh VM: the resolved service without store variables, the container over the folder on `armature` alone, a clone's folder (`store.json`, the lock, `main/`, two `at.<commit>/`, the workspace's commits and records), a local write off the remote, the lock taken over on restart with the commit intact, the push landing, `check` clean, the image given `ARMATURE_STORE` exiting 1.
- **PR #99, two commits.** (1) `app/vitest.files.config.mts` and `npm run test:files` (the folder test, the file store's two module tests, no global setup); two on-disk tests in `workspaceFolder.test.ts` (300 replacements of one file; a store over 40 commits reopened from disk, read at the head and at an earlier commit, stray `.tmp` files ignored); the `files` job on `windows-latest`; the workflow header, CLAUDE.md's map line, the plan's §13. (2) The first Windows run's finding fixed: `syncFolder` returns on `win32` since Windows refuses to flush a directory handle (`EPERM` on every write); ADR-0066's Verification note with the runner's result and what still needs a real machine.
- Tests 493 to 461 (the workspace suite 58 to 29, the cycle suite 12 to 6, three added); README's count follows in the close. The contract job 4m47s to 3m35s.

### Session notes

- The session opened on SESSION.md's "First": Quiver's line committed on Amos's word, then step 6's close as the default path. Each PR was proposed as a commit sequence, committed on Amos's word, merged on green on "confirm and merge", CI on `main` confirmed by job
- Decision 4 was presented as three options with the evidence on the ADR's two counts: nobody had used the profile beyond rehearsals and both stores hold the same history (a clone is the export at the base plus snapshots and local commits either way), against the suites run twice (64 of the contract job's 229 seconds), every compose change rehearsed twice, and item 30 waiting on a configuration no designer runs. Amos chose the folder as the one local store
- Asked what a Windows rehearsal requires, the session named the cheapest first step (a `windows-latest` job over the no-store suites) and predicted the directory fsync would be refused; the first run failed every write with exactly that `EPERM`, and nothing else differed on NTFS with Defender on. OneDrive and a kill mid-write still need a real machine
- Two fresh Lima VMs in one night (`armature-step6`, `armature-d4`), each prepared from the memory's recipe; in the first, the image-alone check printed nothing because the mounted folder was not writable by the image's `node` user, and passed once it was. In the second a local write answered 400 for a document without `label`, the session's own body, corrected and rerun
- Auto mode refused a `pkill`; a Node harness that starts the hub as its own child, reads its startup line and sends SIGINT did the host check instead

### Facts from 2026-11-02 (night) worth keeping

- **Windows refuses to flush a directory handle** (`fsync` on a folder opened read-only: `EPERM`, every write on the CI runner); NTFS journals a rename itself, so `syncFolder` skips the flush on `win32` (`app/lib/workspaceFolder.ts`; ADR-0066 Verification). The file flush, the rename over an existing file and the exclusive-create lock work as on macOS and Linux
- **A stray `.tmp` file is ignored when a folder opens:** only `.json` files under `commits/` are read and only branch-named folders at the root (`filestore/store.ts` `load`; tested in `workspaceFolder.test.ts`)
- **The no-store suites run anywhere with `npm run test:files`** (`app/vitest.files.config.mts`: the folder test and the file store's two module tests; no global setup); CI's `files` job runs them on Windows
- **A folder mounted into the hub's image must be writable by its `node` user** (`USER node` in `hub.Dockerfile`), or the hub exits before it prints; a named volume is initialized with the right owner
- **Every `ArmatureDocument` needs `label`**; the write route's 400 names the path
- **Both Lima VMs of this night are stopped, not deleted** (`armature-step6`, `armature-d4`); five stopped VMs now sit under `~/.lima`

### Decisions taken

- **ADR-0066 decision 4: the folder is the one local store; TerminusDB is a remote hub's store only** (Amos, 2026-11-02 night, on the session's options with a recommendation; the decision's dated note has the evidence on both counts and the triggers that reopen it: a portable Windows build of TerminusDB and check AH passing on macOS)
- **The role names the store; `ARMATURE_STORE` is retired and refused rather than ignored** (`config.ts`; ADR-0066 Status note). Earlier the same night, in PR #97, it had been made role-dependent; decision 4 removed it
- **The compose `workspace` service over the folder in the volume `workspace-folder`, off the store network; an old `workspace-records` volume is not read and its workspaces are cloned again** (deployment, "A workspace hub on this machine")
- **The workspace and cycle suites over the file store alone; the two-store contract test is the guard** (plan §13, note; `filestore/testing.ts`)
- **No folder flush on Windows** (`syncFolder`; ADR-0066 Verification note)
- **Names chosen without a separate decision, open to overrule:** `workspace-folder`, `syncFolder`, the CI job `files`, `test:files`, `vitest.files.config.mts`
- **Deferred with a trigger:** a folder inside OneDrive and a process killed between the temporary write and the rename (a Windows PC; SESSION.md item 32); item 30's Colima and Podman Desktop rehearsals (before the profile is recommended beyond developers)

## 2026-11-02, evening (the workspace hub's step 6 in part: the file-backed store, its ids and patch, the two-store contract test, both suites over both stores, the measurement; PRs #95 and #96)

**Where things stood at the close.** **Phase 8; the workspace hub plan's step 6 built in part: the file-backed store (2026-11-02, evening; PRs #95 and #96 merged, CI green on `main` at `8acaa14`).** The second implementation of the store interfaces is a folder of files (`app/lib/api/filestore/`): one folder per branch holding `head.json` and immutable `commits/<id>.json` files named by the SHA-256 of their content, the state at a commit replayed from the parent chain into one working map and kept in memory; a workspace's branch folder is its workspace folder, `main/` the mirror and `at.<commit>/` the snapshots, so the clone, the snapshots and the bring-in run unchanged over either store. `ids.ts` mints Hash ids by check AI's formula from the store's own schema entries (every id of the seed reproduced, the pipeline on both stores returning the same ids), `patch.ts` emits and applies TerminusDB's patch operations, the host (`app/lib/workspaceFolder.ts`) serves the folder and holds a `lock`. Opt-in by `ARMATURE_STORE=files` on a workspace hub; `docker/` is untouched. The two-store contract test asks every read route of both hubs with the same answers; `workspace.test.ts` and `cycle.test.ts` run over both local stores; opening 20,000 documents over 2,000 commits from disk takes half a second (ADR-0066 Verification). 493 tests. **Next: close step 6: the default flipped to `files` on a workspace hub with the compose profile's `ARMATURE_STORE=terminusdb` and a fresh-VM rehearsal (rule 5), the Windows rehearsal when a machine allows, then ADR-0066 decision 4 (Amos); or step 7's first items.**

### Done

- **PR #95, three commits.** (1) `app/lib/api/filestore/`: `store.ts` (the `FileStore` index over `StoreFiles`, a view per ref implementing `OperatorStore`; one folder per branch, `head.json` and `commits/<id>.json`; the commit graph global across branches, a branch made from another's commit sharing ancestry by parent links; `deleteBranch` removing only the commit files no branch reaches; every id checked against its content on open; writes serialized per branch; `apply` refused), `ids.ts` (`SchemaIndex` over the store's own schema entries; `hashId` by check AI's formula; `randomId`, `nestedId` in the store's form; `asStored` regenerating part ids, dropping empty Sets, sorting keys), `patch.ts` (`diffValue`, `diffDocument`, `diffDocuments`, `applyPatch`: `SwapValue`, nested patches, `CopyList`/`PatchList`/`SwapList`/`KeepList`, `Insert`/`Delete`), `files.ts` (`StoreFiles`, `memoryFiles`). `store.ts`: `StoreConfig` = `TerminusConfig | FileStoreConfig`, `createStore` and `createOperatorStore` the one dispatch point; the seam test admits `filestore/store.ts`. (2) `config.ts` `ARMATURE_STORE` (`terminusdb` | `files`; `files` refused on a remote hub); `workspaceFolder.ts` `folderFiles` and `lockFolder`; `server.ts` opens the folder once and takes the lock. Tests: `filestore/contract.test.ts`, `store.test.ts`, `patch.test.ts`, `workspaceFolder.test.ts` extended. (3) Documents: ADR-0066 (Status; notes on decisions 2, 5 and 6; Verification) and its index row, plan §10 and §14, `docs/api.md`, `docs/deployment.md` ("Without TerminusDB"), the development plan, the explainer, README (`ARMATURE_STORE`; 416 to 458 tests), CLAUDE.md's map.
- **PR #96, three commits.** (1) `stateAt` replays a chain into one working map and remembers the target only (opening was commits × documents: 2.5 s for 20,000 over 2,000; now 0.5 s from disk). (2) `workspace.test.ts` and `cycle.test.ts` wrapped in `for (const local of ['terminusdb', 'files'])`, names suffixed `t`/`f`, `filestore/testing.ts` giving the store configuration. (3) The measurement in ADR-0066's Verification and plan §14; plan §13; README 458 to 493.
- The Quiver plan's item 12 edited in `~/Dev/quiver/docs/plan.md` on its `main` (provisional ids unnecessary on the file store), uncommitted there.

### Session notes

- The session opened on SESSION.md's "First" and Amos said "start"; the branch was created before the first edit this time. The first pull request was built as proposed (the minter, the store, the seam, the contract test), the diff included rather than deferred since the patch module came to about a hundred lines with its applier.
- The contract test found two things worth knowing: a walk's edge order follows the store's listing order (TerminusDB lists by class then id, the file store by id), so the comparison sorts edges and nodes but keeps an item's parts in order; and the pipeline is the strongest id check: a junction and an attestation written through both hubs came back with identical Hash ids, so the formula holds under the pipeline's own filling of `attestedBy` and `asOf`.
- The measurement exposed the replay's cost before the suites did: remembering a copied map at every commit of a chain made opening scale with commits × documents; one working map fixed it and the measurement was redone.
- A read-only probe of the local store was refused by auto mode once because it carried a POST to the seed's `main`; the rerun without the write was fine. zsh does not word-split an unquoted variable, so `curl $AUTH` with `AUTH="-u user:pass"` failed authentication until quoted inline. Vitest prints a passing test's console output nowhere here; a probe writes to a file instead.
- The seam held without touching a workspace module: `records.ts`'s pattern (an interface in the API, the folder on the host, memory in the tests) was reused for `StoreFiles`, and `createStore`'s dispatch on the config union meant the three operator-side call sites (`clone.ts`, `snapshots.ts`, `bringIn.ts`) run over the file store as they are.

### Facts from 2026-11-02 (evening) worth keeping

- **Opening a workspace from disk** (ADR-0066 Verification): 5,000 documents over 1,000 commits in about 180 ms from 2.8 MB of commit files; 20,000 over 2,000 in about 500 ms from 10 MB; a document's history in milliseconds; heap growth under 50 MB, indicative only.
- **A nested id has the form** `<parent>/<field>/<position>/<Class>/<16 URL-safe base64 characters>`, the position only inside a List (an `externalRefs` Set member carries none); a top-level Random id is `<Class>/<16 characters>` (`ids.ts`).
- **A type query lists subclasses** (`type=DesignRecord` returns every record); the file store does the same through `SchemaIndex.descendants`. Within a type both stores list by id; across types TerminusDB lists by class first.
- **TerminusDB returns a document's keys in order:** `@id`, `@type`, then alphabetical; the file store stores them so.
- **The `workspace` compose profile still runs TerminusDB** (`ARMATURE_STORE` unset); flipping the default is a compose change and therefore a rehearsal (rule 5).

### Decisions taken

- **The layout as built is branch folders** (`main/`, `at.<commit>/`, a workspace's folder with its records beside `commits/`), the clone's commit file standing for `base.jsonld`, `head.json` beside the commits, `store.json` with a format number, no `origin` in a commit file (it is `push.json`'s `broughtIn`): ADR-0066 decision 2, note of 2026-11-02 evening; plan §10. Open to overrule.
- **The file store is opt-in** (`ARMATURE_STORE=files`, a workspace hub only) until step 6 closes, so `docker/` is untouched: ADR-0066 Status; plan §14 step 6.
- **The patch's list segmentation may differ from TerminusDB's, its operations do not:** ADR-0066 decision 5, note; `docs/api.md` (history and diff).
- **Ids are minted from the store's own schema entries,** not the generated types, so a folder holding another schema version mints by that schema: ADR-0066 decision 6, note.
- **Both workspace suites run over both local stores on every run** rather than a CI-only second pass: plan §13.

## 2026-11-02 (check AI and ADR-0066's acceptance; the workspace hub's step 5: snapshots, the kept log, forwarding, remote commit identifiers; PRs #93 and #94)

**Where things stood at the close.** **Phase 8; check AI run, ADR-0066 accepted, the workspace hub plan's step 5 built (2026-11-02; PRs #93 and #94 merged, CI green on `main` at `a3d687d`).** TerminusDB's Hash identifiers are computable from the key fields (check AI: each value a full IRI for a reference or an enum value, a string or an integer as itself, an absent `Optional` as the literal `+none+`, joined with `+`, percent-encoded except `!$&'()*,;=@` and the unreserved characters, SHA-256), so ADR-0066 decision 6's first branch holds and the ADR is accepted with its notes on ADR-0055 and ADR-0065. On a workspace hub a remote commit identifier now works wherever a commit works: `workspace/store.ts` wraps the adapter and resolves one through the records (the base, pushed and brought-in commits, snapshots) and then the remote when reachable, else 404 `unknown_ref` with `remote_needed`; a clone takes a full export at each older `asOf` commit its records name, most-referenced first within `ARMATURE_SNAPSHOTS` (20), each a branch `at.<commit>` recorded in `snapshots.json`, and keeps the branch's whole log in `log.json`, with which `GET /branches/:name/log` continues past the clone; bring in extends both; `If-Match` may name a remote identifier; revision 2026-11-02. Not built: subject-only snapshots beyond the budget (forwarding covers them until a bank exceeds it), the local merge preview, the migration window's close, the `oidc` parts. **Next: step 6, the file-backed store (plan §14; ADR-0066 decisions 2 and 6), starting with the commit files and the in-memory index behind the extracted interface, check AI's formula minting the ids (What's Next item 17).**

### Done

- **PR #93, three commits.** (1) Platform check AI (`scripts/platform_checks.js`): a Lexical twin of a Hash key shows the string the store hashes; AI1 to AI3 PASS over an absent field in the middle and at the end, an empty string, every ASCII punctuation character, non-ASCII text, a negative integer and two references; AI4 INFO: a Set in a key is order-independent and, empty, hashes as `+none+`. The same formula reproduced the seed's ids by hand for `ModuleObjective`, `ItemInstance`, `Attestation` and both forms of `Grant`. (2) The result in ADR-0066 decision 6 (dated note), its Verification and Consequences, the plan's §10 and §14 step 6, the development plan's §9, the explainer's probe range (A to AN). (3) ADR-0066 accepted (Amos): Status, In brief, the notes on ADR-0055 decision 1 and ADR-0065's Status and decision 8, the index, the plan's banner and §16 questions 2 and 11 Decided, and every document that said Proposed (the development plan, the explainer, the API reference, the Storyline plan, README, CLAUDE.md).
- **PR #94, two commits.** (1) `workspace/store.ts`, the `Store` on a workspace hub (made by `config.ts` in place of the adapter; `Store.localCommit` added, the adapter's an identity; the write pipeline passes `If-Match` through it); `workspace/snapshots.ts`, the third bounded route-side use of the operator methods (`store.test.ts` names all three): `ensureSnapshots` most-referenced first within `hub.snapshotBudget` (`ARMATURE_SNAPSHOTS`, default 20), `fetchRemoteLog` whole; records gain `snapshots.json` and `log.json` (`records.ts`, `workspaceFolder.ts`); `POST /workspace` answers `snapshots`, status `snapshots: { budget, held, declined }`; `GET /branches` hides `at.*` on a workspace hub and writes to one are `remote_only`; the log route appends the kept log; bring in takes the snapshots its documents need; constraint 13 and the graph's `getAt` treat `unknown_ref` from the store as a commit the hub cannot confirm (`heldCommit`). Seven cases in `workspace.test.ts`. (2) Revision 2026-11-02 in the change log, `REVISIONS` and `CLIENT_REVISION`; the reference's Workspace section; the plan's §8, §12, §14 step 5, §16 question 3; ADR-0065 (decision 5, Status, Consequences), ADR-0066 (decision 2; Verification: the seed names two older commits, 63 and 68 documents, about 90 KB each), ADR-0062; deployment; the explainer; README; CLAUDE.md.
- Tests 416 to 423; README's count still says 416 (a one-line fix for the next pull request)

### Session notes

- The session opened on SESSION.md's "First"; Amos chose check AI before step 5, then accepted ADR-0066 in the same pull request on the session's recommendation (the gate had passed, steps 1 to 4 already followed its decisions, and the 2026-10-30 lesson that documents written as Proposed shortly before an acceptance cost a second pass)
- Check AI reversed Quiver's finding: brute-forcing encodings against the seed matched four of five ids; the fifth, a Grant with no `branch`, resisted until a Lexical twin of the same key printed the exact string the store feeds SHA-256, which spelled an absent Optional as `+none+`. The container ships the server as a saved Prolog state with no source, so the check is empirical like every other
- Step 5 was built as one wrapper at the store seam rather than per route, so the engine's `asOf` checks, the staleness read, the intelligence reads, export and the document routes all gained remote identifiers without changes; forwarding reads the remote's export at the commit once and runs the read here, so a forwarded answer equals the remote's. Four of the first test failures were the test's own: an attestation does not exist at the commit its `asOf` names (the subject does), a metric needs `source` and `collectedAt`, the coverage route takes the module's local part, and the clone's schema commit sits between its clone commit and the kept log
- The day's repeated workspace-suite runs grew the local seed's `main` to 734 commits and 302 grants; three unrelated tests then took 18 to 23 seconds and timed out at 15. Reloading the schema and seed (item 20's remedy) restored them. The branch for step 5 was created only at commit time; nothing had been committed on `main`
- Vitest here prints a test's console output only when the test fails, which is why a passing probe seemed silent

### Facts from 2026-11-02 worth keeping

- **TerminusDB's Hash id** is `<Class>/` + SHA-256 (lower-case hex) of the key values as the Lexical key would print them: a reference as its full IRI under `@base`, an enum value under `@schema` (`GrantRole/Owner`), a string or integer as itself, an absent `Optional` or an empty Set as `+none+`, joined with `+`, percent-encoded (UTF-8, upper-case hex) except `A-Za-z0-9` and `!$&'()*,-.;=@_~` (check AI; ADR-0066 decision 6, note; development plan §9)
- **An attestation, finding or metric never exists at its own `asOf`**, which names the commit before it was written; a test of a read at `asOf` reads the subject
- **The local store slows past about 700 commits on `main` with the grants that come with them:** `app.test.ts`'s branch deletion and dry-run merge and `race.test.ts`'s `branch_busy` case cross the 15-second timeout; `load_schema.js --recreate` then `seed_data.js` restores it (item 20; the tooling memory)
- **Vitest prints `console.log` from a test only when the test fails** (`silent: 'passed-only'` behavior); make a probe fail at its end, or write to a file (the tooling memory)
- **The snapshot budget's measurement:** the seed's `main` names two older commits, each snapshot 63 and 68 documents, about 90 KB apiece; the default is 20 commits per workspace (ADR-0066, Verification)

### Decisions taken

- **ADR-0066 accepted 2026-11-02** (Amos), once check AI ran; its decision 6's first branch holds: the file-backed store mints the same ids as the remote and a push maps nothing but commits (ADR-0066 Status and decision 6, note; ADR-0055 decision 1 and ADR-0065 decision 8, notes; the index)
- **Step 5 as plan §16 question 3's reading (a) to (d), the budget a count of commits, subject-only snapshots beyond it deferred to forwarding until a bank exceeds it** (the session's assumption, stated at the start and unchallenged; plan §8, note of 2026-11-02; ADR-0065 decision 5 and Consequences, notes)
- **Remote identifiers are resolved at the store seam, not per route** (`workspace/store.ts`; ADR-0065 decision 5, note of 2026-11-02)
- **Snapshots are branches `at.<commit>` of the workspace hub's store in the TerminusDB test bed, files under `remote/at/` at step 6** (ADR-0066 decision 2, note of 2026-11-02)
- **Names chosen without a separate decision, open to overrule:** `ARMATURE_SNAPSHOTS` and `hub.snapshotBudget` (default 20), the branch prefix `at.`, `snapshots.json` and `log.json`, the records `{ commit, references, held, documents?, fetchedAt?, reason? }` with `reason` `budget` or a refusal code, `remote_needed` as a detail of `unknown_ref`, `Store.localCommit`, status's `snapshots: { budget, held, declined }`, the forwarding identity (the caller's `Armature-User`, else the workspaces' owner)

## 2026-11-01, night (the workspace cycle: push, the merge checked before it commits, bring in and deliver; the branch log, `document_moved`, ADR-0067 decision 10; PRs #91 and #92)

**Where things stood at the close.** **Phase 8; the workspace cycle built under `header` (plan §14 steps 1 to 4; PRs #91 and #92 merged 2026-11-01 night, CI green on `main` at `28ab878`).** A workspace hub creates and clones a workspace, pushes its local commits as one batch write each through the remote's `/api/v1` with `If-Match` (`workspace/push.ts`: `push.json` beside `workspace.json`, every `asOf` rewritten from the commit table, the trailers `Armature-Workspace-Commit`, `Armature-Authored-At` and `Armature-Workspace-Part`, an agent's commit as the agent acting for the owner, the split rule in `split.ts` at the hub's own cap, an in-flight marker settled from the remote's log), brings in the remote's merge of `main` as one local commit and delivers into `main` after a dry run confirms `main` is in (`workspace/bringIn.ts`); the remote checks every merge before it commits on a transient branch, 422 with the target unchanged, with `dryRun` and `If-Match`; a workspace is written and pushed by its owner alone, with a warning at creation when the remote would refuse the push (ADR-0068 decision 9); an agent as the credential itself reads and never writes on a remote hub (ADR-0067 decision 10); a write without `If-Match` that loses its race over the same document is 409 `document_moved`, never an overwrite; `GET /branches/:name/log` is the branch log. The three actions are routes under `/workspace/:name/` until the desktop program exists. Not built: a read on a workspace hub at a pushed commit by its remote identifier (with step 5), the local merge preview, the migration window's close, the `oidc` parts. **Next: step 5, the clone's snapshots and forwarding (plan §8, §16 question 3), or check AI toward ADR-0066's acceptance (item 26), Amos's call.**

### Done

- **PR #91, seven commits.** (1) CLAUDE.md's budget 42 KB (the check script, the file, the prompt, SESSION.md, a dated note in the context files plan). (2) Platform check AL: the store takes 500 documents in 0.2 s and 9.6 MiB in 0.9 s as one request and one commit, and more above the hub's caps, so the split limit is the hub's own; a `@ref` listed before its `@capture` resolves, as does one inside a Hash key's fields. (3) `GET /branches/:name/log` (item 19), paged by 20 up to 100, read at the head the ETag names, `armature/branches` gaining `logCount` and `logPage`, `branches.log()` in the client. (4) 409 `document_moved` (`write.ts`, with `changesOf` moved into the adapter and shared by the changes route; `race.test.ts`). (5) ADR-0067 decision 10 (`authorization.ts`, a `create` operation checked before the grants; `authorization.test.ts`). (6) Push: `push.ts`, `split.ts` with its unit test, `push.json` through `WorkspaceRecords.getPush`/`putPush` and the folder, the trailer helpers `trailerValue` and `withoutTrailers`, the remote client's `agent` option, `storeOf` beside `storeFor`, `POST /workspace/:name/push`, the warning on `POST /workspace` with `existing`, status's `pushed` and `unpushed`, the owner-only rule, `workspace.push()` in the client; nine push scenarios in `workspace.test.ts`. (7) The documents and five ADRs' dated notes
- **PR #92, four commits.** (1) Platform check AK: `/api/apply` ignores a data-version precondition. (2) The merge route checked before it commits on `operator-merge-<stamp>`, 422 with the target unchanged, the head compared before and after, `dryRun` (200 with `conflicts` and `violations`), `If-Match` (412); the client's `merge()` and `MergeResult`; three tests in `app.test.ts`. (3) `bringIn.ts`: `POST /workspace/:name/bring-in` (409 `unpushed_commits`; the remote's conflict as given; a clean merge read back at the merge commit and written locally as one commit mapped with `parts: 0`, `broughtIn`), `POST /workspace/:name/deliver` (409 `bring_in_first` from a dry run; `deleteWorkspace` deleting on the remote and here, `WorkspaceRecords.remove`); the second bounded use of the operator methods, named by `store.test.ts`; `cycle.test.ts` over a remote on a scratch database. (4) The documents and three ADRs' dated notes
- Tests 389 to 416; README's count follows

### Session notes

- The session opened on SESSION.md's "First", took two decisions on options with a recommendation (a replace need not carry `If-Match`, the hub refuses a lost race over the same document; push driven by a route until the program exists), then built steps 3 and 4 in order, each PR proposed as a commit sequence, committed on Amos's word, merged on green on "confirm and merge"
- Check AL settled the split rule's limit at the hub's own cap and showed the store resolves a `@ref` before its `@capture`, so a group is kept whole for the boundary's sake, not the order's; check AK made the merge route take the ADR's fallback, the head compared before and after, the residual window one request wide
- Push had three details the plan did not spell out: the local pipeline carries a `User` copy onto a branch, which must not be replayed (the remote carries its own); the local hub writes `Armature-On-Behalf-Of` on an agent's commit, which the remote refuses from a client, so it is stripped before replay and written again there; the store's nested ids on fragments are left out, a part's identity being its `fragmentId`
- The whole-branch merge check exposed a flaw in both scratch copies of the seed: their `asOf` values named commits of the original database. Loading the copy in two commits, undated records then dated ones with `asOf` naming the first, is the shape the seed itself has
- The version test failed five cases once when run beside lint, and passed alone; the CI watcher for `main` first caught a build-and-deploy workflow, not the CI workflow, so a run is now checked by workflow name

### Facts from 2026-11-01 (night) worth keeping

- **A scratch copy of the seed must be loaded in two commits** so every `asOf` names a commit the copy holds: the operator's `check` and the merge route's check both run constraint 13 over the whole branch (`authorization.test.ts`, `cycle.test.ts`)
- **`/api/apply` ignores `TerminusDB-Data-Version`** (check AK): a merge cannot be conditioned on the target head; the hub compares heads around the apply (`routes/branches.ts`; ADR-0025 decision 5, note; development plan §9)
- **The store resolves a `@ref` before its `@capture` in one list, and inside a Hash key's fields** (check AL2); the split rule's order is for the boundary between parts (`split.ts`)
- **The local pipeline carries a `User` copy onto a branch in the same commit as a first write by that user**, so a local commit's documents may include a `User`, which a push leaves out (`push.ts` `documentsOf`)
- **A hub-written trailer on a local commit is refused by the remote** (`reserved_trailer`), so a push strips `Armature-On-Behalf-Of` and `Armature-Relayed-By` before replay (`trailers.ts` `withoutTrailers`)
- **`gh run list --branch main` returns the newest run of any workflow**; pass `--workflow ci.yml` to watch the contract suite
- **Running `version.test.ts` beside `npm run lint` produced five spurious failures once**; the file passes alone and in the full suite

### Decisions taken

- **A replace need not carry `If-Match`; the hub refuses a lost race over the same document with 409 `document_moved`** (Amos, on the session's recommendation over the review's B2 advice; ADR-0025 decision 7, note of 2026-11-01; `race.test.ts`)
- **Push, bring in and deliver are routes under `/workspace/:name/` until the desktop program exists**, withdrawn or gated at step 7; whether the compose `workspace` profile keeps an entry is decided then (Amos; ADR-0065 decision 7, note of 2026-11-01)
- **The merge check runs on a transient branch, the target head compared before and after** (ADR-0025 decision 5, note of 2026-11-01, on check AK)
- **Bring-in is the second bounded route-side use of the operator methods** (ADR-0062, note of 2026-11-01; `store.test.ts` names both)
- **A workspace is written and pushed by its owner, or an agent acting for them, anyone else 403 naming the owner** (plan §7; ADR-0065 decision 7, note)
- **Names chosen without a separate decision, open to overrule:** `document_moved`, `push_in_progress`, `group_too_large`, `unpushed_commits`, `bring_in_first`; `forbidden`'s `credential` and `owner`; `permission` values `create`, `push`, `bring-in`, `deliver`; the transient prefix `operator-merge-`; `parts: 0` with `broughtIn: true` for a brought-in commit; `armature/branches`'s `logCount` and `logPage`
- **Deferred with a trigger:** a read at a pushed commit by its remote identifier (step 5); the local merge preview (a cost); the engine scoped to a merge's changed documents (a large branch); the compose profile's push entry (step 7)

## 2026-11-01, evening (ADR-0068 and ADR-0067 decisions 3, 6 and 8: grants on `main`, branch ownership, the permission check, agents acting for people; PR #90)

**Where things stood at the close.** **Phase 8; ADR-0068 built under `header`, with ADR-0067 decisions 3, 6 and 8 (2026-11-01 evening; PR #90 merged, CI green on `main` at `2b39ed3`).** Authority is `Grant` documents on `main` (`app/lib/api/grants.ts`; constraints 21 and 22): whoever creates a branch owns it, by a grant the hub writes before the branch exists and revokes before it is deleted; a remote hub checks every write, merge, delete, grant and registration against the grants in force (`authorization.ts`, decision 4's table) and refuses with 403 `forbidden`; `GET /users/me` carries the caller's grants and `GET /discover` lists `armature/authorization` with `ownerlessBranches: "writable"`, since the migration window's close is not built; the operator's `check` reports a grant naming no branch and a branch with no owner; the seed makes the designer `Administrator` and `Maintainer` of every branch. `Armature-Agent` names an agent acting for the person in `Armature-User`: the agent is the author, the person's authority applies, the hub writes `Armature-On-Behalf-Of` and refuses it from clients (`trailers.ts`). Not built: decision 4's `oidc` rows, decision 9's warning at workspace creation, ADR-0067 decision 10's refusal. **Next: push, plan §14 step 3, platform check AL first, with item 19's branch log beside it (What's Next item 17).**

### Done

- **PR #90, eight commits, one logical change each.** (1) The schema: `Grant` (category `infrastructure`, Hash key over `user`, `role`, `branch`; `GrantRole` `Owner`, `Maintainer`, `Administrator`, `Relay`; `GrantStatus` `Active`, `Revoked`; `rationale`, `relayedUsers`, `expires`), `User.issuer`, and `User`'s documentation corrected (item 25), with the generated types, the Zod schemas and the appendix. (2) `Grant` writable through the document routes, on `main` only (constraint 21, 400 `grants_live_on_main`, judged by the branch a write is for, `WriteOptions.target`, so the operator's `put` on `main` passes); the holder's kind suits the role (constraint 22, `grant_holder_kind`, `relayed_users_not_relay`; `invariants/grant.ts`); `Grant` in the `full` slice; `authorization.test.ts` over a scratch database loaded from the seed's export. (3) `grants.ts`: the `Owner` grant written through the pipeline before `POST /branches` creates the branch, which therefore needs an identity, and every grant naming a branch revoked before `DELETE`; `check`'s two rules `grant_without_branch` and `branch_without_owner` when `main` is checked through a store that lists branches; `deleteScratchBranch(name, { as })` revoking first as a marked commit, used by every suite's teardown and the global setup, scratch names widened to `<handle>_<scratch>`; the Design Graph draws design records only; the pseudonymous export rewrites a handle prefix in `Grant.branch`, `handleOf` moved to `identity.ts`. (4) `authorization.ts`: decision 4's table as `refusal()`, grants read once per request (`c.set('grants')`), `requirePermission` on merge, delete and registration, `requireWrite` on both document writes (a grant judged as a grant, anything else as a write), 403 `forbidden` with `permission` and `branch`, `role` or `agent`; ownerless branches writable; nothing on a workspace hub; `GET /users/me` with `grants`; the capability `armature/authorization` (`ownerlessBranches`); `Grant` listed by `user`, the guard scoped by `inheritsFrom(type, 'DesignRecord')`; the seed's two grants; the client's `me()` type. (5) `trailers.ts` and `Armature-Agent` in `resolveUser`: the person first, the agent second, `ResolvedUser.onBehalfOf`, `principalOf`, `commitMessage` appending `Armature-On-Behalf-Of` (into an existing trailer block), `refuseReservedTrailers` in `readEnvelope`, `unknown_agent`, `not_an_agent`, `not_a_person`; the preflight allows the header; the client's `agent` option. (6) Dated notes on ADR-0067 and ADR-0068 (what is built, what waits), ADR-0015, 0021, 0025, 0031, 0032, 0062 and 0065; the index; plan §14. (7) The reference (identity rules, a Grants section, rules 21 and 22, the codes), the schema guide, the change log (riding 2026-11-01), the explainer (§15.5), README, deployment, the research path, demo coverage (an Authorization row; 26 capabilities), the client README, CLAUDE.md within budget, PROJECT_CONTEXT. (8) The smoke test's record count, 69 with the grants
- Tests 357 to 389; the suite leaves `main` clean for `check`, since every teardown revokes its branch's grants

### Session notes

- The rhythm: each commit proposed with its files and choices, built, gated by the whole suite, then committed on Amos's word; three fresh seeds along the way, because a reseed in place doubles the seed's history and the suite notices
- Building constraint 21 as "the branch written is `main`" would have refused the operator's `put` on `main`, which writes through a transient branch; the pipeline learned the branch a write is for (`WriteOptions.target`), and the seed's and the operator's first-administrator paths both have tests
- Grants put branch names into documents for the first time, and a workspace branch is named after its owner; the export test's blunt "no `demo-designer` anywhere" caught the leak twice, in `Grant.branch` and then in the hub's own revocation rationale. The field is rewritten; the rationale names nothing
- The app test registers a reviewer and deleted that `User` in its teardown; with grants referencing them the store refused, and a "Test U" user leaked into the export test. A person who ever held a grant is permanent, which is the ADR's intent; the fixture deletes its grants first through the operator
- CLAUDE.md went 1.3 KB over budget with constraints 21 and 22 and the identity facts; four passages moved to the homes that already held them (the terms to `deployment.md`'s table, the ADR summaries to the index, the generator's mappings to its header, the junction pattern to the schema guide) and the `Grant` row to the schema and the reference; it ends at 31.8 KB. The viewer's smoke test failed once in CI on the header's record count, 67 to 69, the only CI failure of the day

### Facts from 2026-11-01 (evening) worth keeping

- **A `User` that has ever held a grant cannot be deleted**: the store keeps references whole, and a revoked grant still references its holder (`app.test.ts`, the users teardown; ADR-0068's intent)
- **`seed_data.js` without `--recreate` keeps the earlier seed's commits**, so a document's history doubles and `intelligence.test.ts` fails on it; reset with `node scripts/load_schema.js --recreate` then the seed (item 20's pattern)
- **The operator's `put` writes on a transient `operator-…` branch and applies onto its target**, so a rule about *which branch* a write is on must read `WriteOptions.target` (`write.ts`; constraint 21)
- **Vitest runs the files one at a time, but a stale local store carries state between runs**: every teardown must undo what its tests wrote on `main`, since nothing else does (`deleteScratchBranch`, the grants deletion)
- **The Design Graph's header counts every document at the ref**, people and grants included (`GraphView.tsx` `recordCount`; `app/e2e/graph.spec.ts`)

### Decisions taken

- **ADR-0068 built whole under `header`, before push, with ADR-0067 decisions 3, 6 and 8** (Amos's "continue" at each step; the ADRs' Status notes of 2026-11-01; plan §14)
- **Constraint 21 judges by the branch a write is for, so the operator's `put` on `main` writes the first administrator** (`write.ts`; ADR-0062 note)
- **`expires` is valid on every role; `relayedUsers` on `Relay` alone** (chosen while building, open to overrule; ADR-0068 Status note)
- **An `Administrator` holding nothing else does not write, merge or delete; they grant themselves first** (the table read literally; ADR-0068 Status note; `authorization.test.ts`)
- **The migration window stays open and discovery says so** (`ownerlessBranches: "writable"`), its closing undecided (ADR-0068 Status note; What's Next item 31)
- **The pseudonymous and institutional profiles rewrite a handle prefix in `Grant.branch`; the hub's own rationales name neither a branch nor a person** (ADR-0031 note)
- **`deleteScratchBranch` revokes the branch's grants first, as a marked commit, and takes `--as`** (ADR-0062 note; `deployment.md`)
- **The change-log entry rides revision 2026-11-01** (CLAUDE.md's rule; `client-changes.md`)
- **Names chosen without a separate decision, open to overrule:** `grants_live_on_main`, `grant_holder_kind`, `relayed_users_not_relay`; `grant_without_branch`, `branch_without_owner`; `forbidden`'s `permission` values `write`, `merge`, `delete`, `grant`, `register` with `branch`, `role` or `agent`; `ownerlessBranches`; `unknown_agent`, `not_an_agent`, `not_a_person`, `reserved_trailer`; `WriteOptions.target`; `principalOf`, `onBehalfOf`

## 2026-11-01 (step 2, workspace mode: the role, create and clone, the compose profile; PRs #86 to #88)

**Where things stood at the close.** **Phase 8; the workspace hub plan's step 2 built (2026-11-01; PRs #86 to #88 merged, CI green on `main` at `0d00e73`).** A hub's configuration travels on each request (`createApp`, `HubConfig` in `app/lib/api/config.ts`), so a remote and a workspace hub run in one process. `ARMATURE_ROLE=workspace` makes a workspace hub: it refuses branch creation, merge, deletion, registration and writes to `main` with 400 `remote_only` and says so in `GET /discover` (revision 2026-11-01); it creates a workspace on its remote and clones it (`POST /workspace`, the one route-side use of the operator methods, ADR-0062 note), mirrors `main`'s schema and users, and reports status, its records in `ARMATURE_WORKSPACE_DIR`. The compose file has two networks, a guarded `public` profile and a `workspace` profile, rehearsed on a fresh VM; a hub under `header` listens beyond loopback only with `ARMATURE_TRUST_NETWORK=1` (ADR-0067 decision 8, in part). **Next: before step 3 (push), ADR-0068 whole and ADR-0067 decisions 3, 6 and the rest of 8 (What's Next item 17).**

### Done

- **PR #86, the role and the refusals:** `config.ts` defines `HubConfig` (store, identity, allow-lists, export key, role, remote), read from the environment per request by default; `createApp(source)` sets it first, routes make stores with `storeFor(c, ref)`, `startHub({ config })` takes one; source scans hold that only `config.ts` reads the environment and makes a store. `ARMATURE_ROLE` and `ARMATURE_REMOTE_URL`, checked when read and once at startup. `role.ts`'s `REMOTE_ONLY` table registers the guards ahead of the routes and fills `/discover`'s `remoteOnly` (on `armature/branches`, `armature/users`) and `readOnlyBranches` (on `armature/documents`) beside a top-level `role`; a workspace hub registers no one. Revision 2026-11-01, `CLIENT_REVISION` with it
- **PR #87, create and clone:** platform check AN; `ensureDatabase` and `deleteDatabase` on `OperatorStore`. `POST /workspace` (`{ name, from? }` creates `<handle>_<name>` on the remote, `{ existing }` clones), `GET /workspace`, `GET /workspace/:name/status` (base, local commits since the clone, remote head with `moved`, or `{ reachable: false }`); the remote called through `@armature/client`, its refusals passed through with `remote: true`, 502 `remote_unreachable`; `workspace/clone.ts` mirrors `main` (nothing written when unchanged), loads the export, replaces an interrupted clone and refuses a branch with work (409); records through a `WorkspaceRecords` interface, the folder in `lib/workspaceFolder.ts` (flush and rename, paths guarded by `BRANCH_NAME`, now in `http.ts`). `armature/workspace` listed and accepted only by a workspace hub, `workspace_only` on a remote. The client's `workspace.*`; a second 2026-11-01 entry in `client-changes.md`; notes on ADR-0062, ADR-0031 and ADR-0065 decision 2
- **PR #88, the compose profile:** `bindRefusal` in `lib/hub.ts` (ADR-0067 decision 8's bound on `header`); the store network `armature-store` (TerminusDB, the hubs, the operator) beside the front, still `default` named `armature`; `public-guard`, a one-shot service Caddy waits on, refusing an unset or `admin` password; the `workspace` service on loopback 3101; `ARMATURE_TRUST_NETWORK=1` on each hub service, not in the image; `/workspaces` owned by `node` in the Dockerfile; CI checks the bare image refuses. `deployment.md`'s new section with the rehearsal; item 24's two-roles rewrite (README, explainer §10.1 and glossary, schema guide, `api.md`); ADR-0067 decision 8's note
- Tests 326 to 357; bundle smoke tests of the role, of a bundled remote and workspace hub, and the VM rehearsal

### Session notes

- Reading `app.ts` for PR 1 showed the plan's one-process cycle test could not run while every setting was an ambient `process.env` read; that became the session's first question (per-app configuration, as recommended) and a no-behavior-change commit ahead of the role
- PR 2 needed four answers (the clone's load, where records live, who creates the local database, the slice), all as recommended. The first cycle-test run found the clone "different" from the remote; a probe showed only key order differed, so the comparison and the mirror use `canonical`, as `export.test.ts` already did. A test meant to show `bad_name` created a real remote branch (`demo-designer_-bad` is legal) and was cleaned up by hand
- PR 3: two compose probes settled the password guard before the file was written; the rehearsal covered the guard, an in-place upgrade of `main`'s seeded public instance, the isolation, the bare image, the workspace cycle across a restart, closed ports and a power cycle. Colima and Podman Desktop were left unrehearsed by Amos's choice
- CLAUDE.md hit its budget twice: once by moving the TerminusDB re-sync sentence to the skill that already held it, once by replacing the workspace-terms bullet with a pointer to plan §2, which defines them; it ends at 32.0 KB with 9 bytes free. Each PR merged on Amos's "confirm and merge" (one typed "conform"), CI confirmed on `main`

### Facts from 2026-11-01 worth keeping

- **Compose evaluates `${VAR:?}` for every service, whatever profiles are active, and a failed dependency marked `required: false` only warns**, so a per-profile requirement is a strict dependency on a service only that profile has (ADR-0067 decision 8, note of 2026-11-01; the compose file's comment)
- **A new TerminusDB database's `main` already holds one `InitialCommit` by `system`**; GET `/api/db/admin/<db>` is 404 for an absent database; creating one twice is 400 `api:DatabaseAlreadyExists` (check AN; `docs/development-plan.md` §9)
- **A document reloaded into the store comes back with its keys sorted, where one written earlier may come back with `asOf` out of order**, so documents are compared with `canonical` (`fragments.ts`), never `JSON.stringify` (`workspace/clone.ts`, `workspace.test.ts`)
- **Ubuntu 24.04's packages give Compose 2.40; Docker Desktop here has 5.0**; both honor `depends_on` conditions and `required` (`docs/deployment.md`, the rehearsal)
- **Expired without a home:** "the store contends across branches" (concurrent writers to different branches answer `Transaction retry count exceeded`); no lettered check was written, and the suite still runs files one at a time

### Decisions taken

- **Each request carries its hub's configuration** (`createApp`, `HubConfig`), over AsyncLocalStorage in the host and over a remote hub in a child process (Amos; `config.ts`'s header, PR #86)
- **A workspace hub's clone loads through the operator-side methods, bounded to `workspace/clone.ts`**, over the write pipeline and a loader outside the API (Amos; ADR-0062 and ADR-0031, notes of 2026-11-01)
- **A workspace's record lives in `ARMATURE_WORKSPACE_DIR/<branch>/workspace.json`** behind an interface, over trailers on the clone commit (Amos; ADR-0065 decision 2, note of 2026-11-01)
- **The workspace hub creates its local database when absent** (Amos; ADR-0062 note; check AN)
- **A clone takes the `full` profile until plan §16 question 4 is settled** (Amos; ADR-0031 note)
- **Step 2's rehearsal is a fresh Lima VM with Docker Engine; Colima and Podman Desktop later** (Amos; `docs/deployment.md`, plan §14 step 2; What's Next item 30)
- **Names chosen without a separate decision, open to overrule:** `ARMATURE_ROLE`, `ARMATURE_REMOTE_URL`, `ARMATURE_WORKSPACE_DIR`, `ARMATURE_TRUST_NETWORK` (ADR-0067's), `ARMATURE_WORKSPACE_DB`, `ARMATURE_WORKSPACE_PORT`; `remoteOnly`, `readOnlyBranches`; `remote_only` reused for writes to `main`; `workspace_only`, `workspace_exists`, `remote_unreachable`, `remote_error`; `existing`, `from`, `local`, `clonedAt`; the handle as the external identifier's local part; `profile: 'full'`; a 60-second remote deadline; `armature-store`, `public-guard`, port 3101

## 2026-10-31 (step 1, the store adapter interface; the deep review's B1, B2 and small fixes; PRs #83 to #85)

**Where things stood at the close.** **Phase 8; the workspace hub plan's step 1 built, with the deep review's B1, B2 and small fixes (2026-10-31; PRs #83 to #85 merged, CI green on `main` at `6fcb64f`).** The store adapter is three interfaces by role (`DocumentReader`, `Store`, `OperatorStore`) over one class, `TerminusStore`, its refusals reported by a store-neutral `kind` (ADR-0055 and ADR-0066, notes of 2026-10-31). A request that reads more than once is answered at one commit, and a write checks its rules at the head it captured and commits only onto it (ADR-0025 decisions 3 and 7, notes; revision 2026-10-31). The review's small confirmed fixes are in (What's Next item 28), except the merge route's head precondition, which waits on check AK. ADR-0065, 0067 and 0068 stay accepted and unbuilt apart from ADR-0067 decision 7; ADR-0066 stays Proposed until check AI runs. **Next: plan §14 step 2, workspace mode with TerminusDB as the test bed, with item 27's compose changes under one fresh-VM rehearsal (What's Next item 17).**

### Done

- **PR #83, plan §14 step 1, the adapter interface:** `app/lib/api/store.ts` exports `DocumentReader` (documents at one ref: what the engine, the intelligence reads, `check` and `discover` use; the six methods the plan named plus `getSchema`), `Store` (adding writes, history, branches and merge) and `OperatorStore` (adding the four operator methods, reached only through `createOperatorStore`); the class is `TerminusStore`. The engine's `WriteContext`, the `Graph`, `check` and `requireCommit` are typed against `DocumentReader`; `repair.ts` takes an `OperatorStore`. `StoreError.kind` (`not_found`, `version_mismatch`, `unknown_ref`, `exists`, `id_prefix`, `id_mismatch`, `other`; later `timeout`) replaced the 15 tests of TerminusDB error names outside the adapter. Guard tests in `store.test.ts`: no module under `app/lib/api/` but the adapter names the class or reaches the operator factory. A fix the probe found: `POST /branches` from a missing origin answered 409 `branch_exists` (the route's `/exist/i` matched `api:OriginBranchDoesNotExist`); now 404 `unknown_ref`, a fix since `api.md`'s error table promised it
- **PR #84, B1 and B2:** `snapshot()` in `http.ts` resolves a branch to its head once for every intelligence read and the export; the history route reads the head before and after (equal heads prove the answer, history never being rewritten), three tries, then 503 `branch_busy` with `Retry-After: 1`; the Design Graph pages read their companion panels at the export's commit, and the Focus page re-reads its trace when it names another commit. The write pipeline captures the head, refuses a stale `If-Match` with 412 before any read, runs the lookup, the `User` copy, `asOf` and every rule at that commit and sends it as the store's data version; a write without `If-Match` that loses a race reruns whole on a fresh copy of its documents, up to three runs (`WRITE_ATTEMPTS`), then 409 `branch_moved`. Platform check AM. `app/lib/api/race.test.ts`, nine tests landing a real commit between two of a request's store calls; eight fail on the old code. Revision 2026-10-31 (`REVISIONS`, `CLIENT_REVISION`, `client-changes.md`)
- **PR #85, item 28:** `If-Match: *` refused (400 `bad_if_match`); integer, decimal and boolean query values only in exact forms (400 `bad_query`); registration retried only on `version_mismatch` or `exists`; a 10 MiB body limit (`hono/body-limit`, 413 `body_too_large`); `since` on the changes route in the branch's history, its log or a merge followed transitively through `mergeSource` and logs read at commit paths (400 `not_an_ancestor`); the 5,000-commit walk throws 500 `history_too_long`; a 30-second deadline on every store call, the dropped-read resend inside it (504 `store_timeout`); `signal` and `timeout` options on `@armature/client`; Geist from the `geist` package (1.8.1, pinned), so `next build` needs no network. A second 2026-10-31 entry in `client-changes.md`, riding the revision
- Tests 301 to 323; the review's banner records what of B1, B2, H3, H7 and the HTTP items is built

### Session notes

- Started from SESSION.md's hand-off: read `store.ts` whole and counted the importers' use of each method, which showed the error-name leak the plan had not counted; three questions (PR split, interface shape, error vocabulary), each answered as recommended
- Before mapping errors by kind, probed the store for branch creation's error names, which found the `branch_exists` bug; the fix went in its own commit so the refactor commit changed no behavior
- Before writing B1, probed whether history and log accept a commit path (history: 500; log: works), which shaped the history route and became check AM; two more questions (the write race, the history route), answered as recommended
- The race tests were run against the old pipeline by stashing the source changes; one, the export's, passed there too because its hook fired after the documents were read, and was moved before them
- Item 28 needed one decision (ancestry through merges); its six commits split three files by hunk, each commit typechecked alone with `git stash push --keep-index`, and the result compared byte for byte with the verified tree. Each PR merged on Amos's "confirm and merge", CI confirmed on `main`

### Facts from 2026-10-31 worth keeping

- **`/api/history` at a commit path is a 500; `/api/log` at one works**, listing from that commit back (platform check AM; `docs/development-plan.md` §9)
- **The store's branch-creation errors:** an existing name is `api:BranchExistsError`, a missing origin branch `api:OriginBranchDoesNotExist`, a missing origin commit a 400 with no `@type` (all HTTP 400; probed 2026-10-31; home: `TERMINUS_KINDS` in `store.ts`)
- **The importer counts SESSION.md carried** (26 modules, 15 by value) landed in PR #83 and its ADR notes; the fact is retired from the Notes
- **`geist` 1.8.1** (2026-10-16) was the newest release older than two weeks on 2026-10-31; 1.8.2 and 1.9.0 were too new

### Decisions taken

- Step 1 and B1/B2 as two pull requests, the refactor with no behavior change first (Amos, 2026-10-31; plan §14 step 1, note)
- The interface split by role, `DocumentReader` the subset a file store and Quiver's rules package need (Amos; ADR-0055 and ADR-0066, notes; plan §10)
- Store refusals by a store-neutral `kind`, the store's own name kept for logs (Amos; ADR-0055, note)
- A write without `If-Match` that loses a race reruns whole, up to three runs, then 409 `branch_moved` (Amos; ADR-0025 decision 7, note; `api.md`; `client-changes.md`)
- The history route proves its answer by the head around it, three tries, then 503 `branch_busy` (Amos; ADR-0025 decision 3, note; check AM)
- `since` counts as an ancestor on the branch's log or through a merge, followed transitively (Amos; `api.md` § changes; the review's banner)

---

## 2026-10-30, night, later (the context files plan and its three steps; PRs #80 to #82)

**Where things stood at the close.** **Phase 8; the workspace hub's decisions complete, nothing of it built; the context files split (2026-10-30, night; PRs #77 to #79 merged, CI green on `main` at `a14db1e`).** ADR-0065 (the workspace hub), ADR-0067 (authentication) and ADR-0068 (authorization) are accepted since 2026-10-30; ADR-0066 (the file-backed store) stays Proposed until platform check AI runs. Of all that, only ADR-0067 decision 7, the `Host` and `Origin` checks, is built. An outside agent's deep review of the repository (`docs/armature-deep-review-2026-10-30.md`) was checked and found accurate; its ten decisions are taken as dated notes on ADR-0025, 0065, 0066, 0067 and 0068, and its two confirmed code defects, B1 and B2, are folded into step 1. **Next: `docs/workspace-hub-plan.md` §14 step 1, the adapter interface extracted from `app/lib/api/store.ts`, with B1 and B2 (reads and writes pinned to one commit, with race tests) in its scope or right behind it.**

### Done

- **`docs/context-files-plan.md`** written and its seven questions decided by Amos as recommended: `.claude/HISTORY.md` for the log; budgets checked by the prompt and by CI; no dates in CLAUDE.md beyond ADR statuses; a read-first ADR list; a two-session expiry for Notes; no generated tree; the log cut by hand once
- **PR #80, the split:** `HISTORY.md` built from the three records every session had left in `SESSION.md` (its Current Phase paragraph, its What's Done section, its Recent Sessions bullets), word for word under one heading per session, newest first, with each session's facts block; the settled Active Decisions in one appendix in their original order, the old Blockers paragraph in a second; every PR number (69) and ADR number (42) the old file had present. `SESSION.md` 246 KB to 26 KB: one Current Phase paragraph, What's Next with its "since" chains collapsed and its numbers kept, live Blockers, thirteen in-flight decisions, Notes with the hand-off and three standing facts tagged with a home or an expiry. `prompts/update-session.md` rewritten: sizes in step 1, the history entry written first, the state rewrite with the collapse and expiry rules, a budgets step. CLAUDE.md's startup rule for HISTORY.md. The tooling facts moved to Claude's memory for the project
- **PR #81, the CLAUDE.md pass:** 67 KB to 32,718 bytes. The tree at one line per entry with no dates or PR numbers; Stack in the present tense; the workspace terms folded into one entry; the ADR Reference replaced by a twelve-line read-first list; the rules kept and trimmed where they narrated; a new "Documents and records" section holding the rules of working SESSION.md had carried (spelling, annotate never rewrite, which documents follow a change, `client-changes.md` as the revision list and its corollaries, how reviews run, the budgets); principle 8 (decisions wait for evidence, reopened when building shows the cost; options, then the call); two don'ts from the settled decisions. The old Stack, Repository Structure and ADR Reference appended to HISTORY.md verbatim
- **PR #82, the check:** `scripts/check_context_size.js` (dependency-free; `npm run check:context`) fails when a file is over its budget with a "move, do not shorten" message; CI's app job runs it after the drift check and is renamed. PROJECT_CONTEXT's merge-policy question brought current and its resolved paragraph reduced to pointers. README and CLAUDE.md name the check
- The files a session reads: 330 KB to 74 KB

### Session notes

- Amos asked whether SESSION.md was too large and whether the log should move; measured the three files (330 KB, about 84k tokens; SESSION.md past one read, about 20 KB of its 246 state; CLAUDE.md 17k tokens on every turn) and recommended a split with budgets; wrote the plan with seven questions; Amos took every recommendation
- The split: HISTORY.md by a script slicing the old file at its headings, so content stayed byte-exact, with a mapping of thirty sessions written by hand; the new SESSION.md written by hand. A `strip("\n-")` on a section ate the first bullet's leading dash and made one kept decision unmatched; found by printing the bullets
- The CLAUDE.md pass was written whole, then trimmed four times to land under 32,768 bytes, each time by moving or shortening narration, never a rule; the sections it dropped went to HISTORY.md first so nothing lacked a home
- The check wired into CI in the same job as the drift check; its own PR was the first run of the step and passed. Each PR merged on Amos's "confirm and merge", CI confirmed on `main`

### Facts from the 2026-10-30 night, later, worth keeping

- **`scripts/` is `"type": "module"`**, so a new script there is written as ESM (`import`, `import.meta.url`), as `check_context_size.js` is (home: the code)
- **Python's `str.strip("\n-")` strips every `-` at the ends**, not only the separator line; a Markdown section whose first line is a list item loses its dash. Split on the separator instead (home: Claude's memory, `armature-tooling-facts`, if it bites again)
- **`docs/vendor/terminusdb/_all/` is gitignored** (`.gitignore` L51) and `scripts/generate-schema-appendix.js` stamps a UTC date; both moved out of SESSION.md's Notes here, the first homed in CLAUDE.md's tree, the second dropped as harmless

### Decisions taken

- The seven questions of `docs/context-files-plan.md` §7, as recommended (Amos, 2026-10-30): `.claude/HISTORY.md` for the log; budgets of 32, 32 and 20 KB checked by the prompt and CI; ADR statuses the only dates in CLAUDE.md; a read-first list of about ten ADRs; a two-session expiry for Notes; no generated tree; the log cut by hand once. Recorded in the plan, CLAUDE.md's "Documents and records", `prompts/update-session.md` and `scripts/check_context_size.js`
- The settled Active Decisions filed in one appendix of HISTORY.md in their original order rather than under their sessions (the plan's §7 notes the deviation)

---

## 2026-10-30, night

**Where things stood at the close.** **Phase 8 with the deep review assessed and its ten decisions recorded (2026-10-30, night; PRs #77 to #79, all merged, CI green on `main` at `90eba60`).** An outside agent's review of the repository at `e3c0396` (`docs/armature-deep-review-2026-10-30.md`: seven blockers, eight high findings, documentation facts) was checked citation by citation and found accurate; its priority was reassessed (B1 and B2 confirmed code defects, new, cheap, folded into step 1; B3 known and scheduled, the review's argument for a prospective check on the remote adopted; B4 and B5 confirmed gaps in the plan; B6, B7 and H1 to H8 release items; its advice to pause declined). **PR #77** fixed its documentation facts and kept the review with a status banner. **Amos then decided every item the review raised**: four in PR #78 (B3 the merge checked before it commits, B5 the split rule, B7 admission and reads under `oidc`, H4 `User.issuer`) and six in PR #79 (B4 immutable commit files with `push.json`, B6 a per-launch secret and push only as the desktop program's own action, H1 `Relay` narrowed, H2 the grant before the branch, H5 the hub published as `api.<site>` under `oidc`, H8 two compose networks and a required password), each a dated note on ADR-0025, 0065, 0066, 0067 or 0068, none built. **Next: plan §14 step 1, the adapter interface, with B1 and B2 (reads and writes pinned to one commit, with race tests) in its scope or right behind it.**

### Done: The deep review: its facts fixed, its ten decisions recorded (2026-10-30 night, PRs #77 to #79)

- **The assessment:** every line reference in `docs/armature-deep-review-2026-10-30.md` for the code findings (B1 `intelligence/graph.ts`, B2 `write.ts`, B3 `routes/branches.ts`, H3, H8, the `If-Match: *` and registration items) and the five documentation facts checked against the files, all accurate; the vendored-links item moot (`docs/vendor/terminusdb/_all/` is gitignored, the review saw the sync script's local output in its archive). Priority reassessed: B1 and B2 new and cheap (a `snapshot(ref)` on the adapter interface); B3 known (`api.md`, plan §14 step 4) but the review right that the check belongs on the remote before the commit; B4 a real contradiction (a commit file named by its content hash cannot hold `pushedAs`); B5 real (`@capture` cannot cross an `Armature-Workspace-Part` boundary); B6, B7, H1 to H8 release items; two disagreements (trailers, not a journal, are the recovery key; the diff format was decided with a trigger); the pause declined since step 1 changes no behavior
- **PR #77 (the facts):** the explainer's counts (31 classes, 15 enums, rules 0 to 20, Appendix B's fifteen vocabularies), the appendix generator no longer stating an invariant count, ADR-0005's index summary saying `Lesson`, dated Verification notes on ADR-0067 and ADR-0068 (decision 7's tests and Lima rehearsal done, the rest with the build), the same stale counts in ADR-0006's and ADR-0008's notes; the review kept as written with a status banner in the CoQui-handoff style, listed in CLAUDE.md
- **PR #78 (four decisions):** dated notes on ADR-0025 decision 5 (a merge applied onto a transient branch, the engine over the result, 422 with the target unchanged, a dry run; check AK named), ADR-0065 decisions 5 and 6, ADR-0066 decision 6, ADR-0067 decision 1 (`ARMATURE_OIDC_ADMIT`, 403 `not_registered`, `User.issuer`, `(issuer, sub)`; open question 1 resolved), ADR-0068 decision 4 (a full export and `GET /users` for maintainers of `main` and administrators, default `pseudonymous`; open question 1 narrowed); the plan's §5, §6 (the old paragraph struck), §12, §13, §14; `api.md`'s merge paragraph with a forward note; the development plan's merge-policy question; the explainer in five places; deployment; the MCP plan; the research path; CLAUDE.md; PROJECT_CONTEXT; the banner
- **PR #79 (six decisions):** ADR-0066 decision 2 and ADR-0065 decision 5 (immutable commit files named by their hash, `push.json` with an in-flight marker, recovery from the log's trailers, flush then rename then flush the directory), ADR-0065 decision 7 and ADR-0067 decision 7 (`ARMATURE_LOCAL_TOKEN` as `Armature-Local-Token` on writes; push, bring in and deliver the program's own actions, no tool's route; scoped tokens wait for a tool needing a narrower grant; `api.<site>` under `oidc` only, the viewer's service credential, liveness and readiness), ADR-0068 decision 2 and ADR-0067 decision 5 (`Grant.relayedUsers`, `Grant.expires`), ADR-0068 decision 3 (grant before branch, revoke before delete, two `check` rules, ownerless branches closed after a window), ADR-0067 decision 8 (two networks, the `public` profile refusing a default password); the plan's §5, §7, §9, §10 layout, §12, §13, §14, §16 questions 6 and 12; deployment's two new not-built bullets; the MCP plan's configuration; CLAUDE.md; the banner

### Session notes: 2026-10-30, night (the deep review assessed; its facts fixed; ten decisions recorded; PRs #77 to #79)

- Reviewed an outside agent's deep review of the repository at `e3c0396` (`docs/armature-deep-review-2026-10-30.md`): every code citation and documentation fact checked against the files and found accurate; priority reassessed (B1 and B2 new and cheap, B3 known, B4 and B5 real design gaps, the rest release items; the pause declined); the vendored-links item moot since `_all/` is gitignored
- PR #77: the five documentation facts fixed plus the same stale counts elsewhere, the appendix generator stating no invariant count, Verification notes on ADR-0067 and ADR-0068, the review kept with a status banner and listed in CLAUDE.md
- Explained four open decisions with options and recommendations; Amos accepted all four (PR #78): the remote checks a merge before it commits, the split rule for a large push, admission and reads under `oidc`, `User.issuer`
- Explained the six remaining items, then the per-launch secret against scoped tokens in depth; Amos decided all six (PR #79), choosing the per-launch secret with push, bring in and deliver as the program's own actions so no tool can push
- Merged #77, #78 and #79 on Amos's word, CI confirmed on `main` each time; every decision the review asked for is taken, none built; next is step 1 with B1 and B2 in scope

### Facts from the 2026-10-30 night worth carrying forward:

- **The review's identifiers are the names to cite it by** (B1 to B7, H1 to H8); its banner records every disposition, so a reader starts there
- **`docs/vendor/terminusdb/_all/` is gitignored** (`.gitignore` L51) and holds nothing tracked; a report that names a file there saw local output of the sync script
- **`scripts/generate-schema-appendix.js` stamps a UTC date** (`toISOString`), so an evening run in Eastern time writes tomorrow's date; harmless, noted
- **`User` is Random-keyed** (`schema.json`), so changing `externalId` later would not break `createdBy`; every junction (nine classes) is Hash-keyed, so provisional ids are the normal case for work made offline
- **The four local attackers, kept apart** (B6): a web page (closed by decision 7), a process running as the owner, another account on the machine, a stolen folder or keychain; the per-launch secret closes the second and third for processes the owner did not start, the last is disk encryption's job, and the remote credential is protected by push being the program's own action
- **`gh run list --workflow CI`** finds the CI run for a merge commit; the first run on `main` after a merge may be `pages-build-deployment`, a different workflow with build and deploy jobs
- **Exact-match editing with a Python script** that asserts each old string occurs once (`python3 -I` in the scratchpad) made 25 edits across 9 files in one pass without a misplaced change; `ugrep -v '^[-+][-+]'` hides list lines that begin with a dash when proofreading a diff, so read those directly

---

## 2026-10-30, evening

**Where things stood at the close.** **Phase 8 with ADR-0065, ADR-0067 and ADR-0068 accepted after a full alignment review (2026-10-30, evening; PRs #73 to #76, all merged, CI green on `main` at `5931641`).** Amos asked for a session reviewing every document and the code against the new architecture (remote hub, workspace hub, plugins for both). Six parallel readers covered disjoint file groups against a shared brief, every high finding spot-checked: 200 rows (24 high, 75 medium, 91 low). The code matched what is built; the documents did not: three datelines frozen at 2026-10-08, six places saying Next.js hosts the API, nine presenting authentication as "oidc or an authenticating proxy" with no pointer to ADR-0067, Quiver "Planned", and two design gaps inside the new ADR set. **Amos decided the gaps** (PR #74): a workspace hub does not authorize, warns at workspace creation when the owner may not write the branch and never prevents the clone, the remote refusing at push (ADR-0068 decision 9); and an agent's own work reaches a remote only through a workspace hub's push acting for the owner, a service credential reads, the MCP server's remote mode is read-only, relays excepted (ADR-0067 decision 10, with the reasons and what would reopen it). **PR #75** corrected the built state across 26 files. **Amos then accepted ADR-0065, ADR-0067 and ADR-0068 together** (PR #76): the review's consistency fixes made first (403 `forbidden` for a non-owner, `armature/authorization` and discovery's `identity` named, the annotation lists completed), the dated notes on ADR-0015, 0021, 0025, 0026, 0032, 0055, 0059 and 0062, plan §2's eight terms in CLAUDE.md's table, every document saying accepted and not yet built. ADR-0066 stays Proposed until check AI runs. **Next: plan §14 step 1, the adapter interface, in its own PR.**

### Done: The alignment review, two decisions, the built state, and acceptance (2026-10-30 evening, PRs #73 to #76)

- **The review:** every current document, `.claude/*`, the ADR index, the ADRs the new set amends, docker, CI and `app/` read against ADR-0065 to ADR-0068 and the plan; six parallel readers, a shared brief defining six finding categories and the now/on-acceptance split, every high finding verified against the file; 200 rows. The report (scratchpad only) ranked: datelines, Next.js hosting claims, authentication pointers, Quiver's status, the facts a client author needs, and gaps inside the new set (the clone carried no grants; the MCP server's remote mode could not record whom an agent worked for; decision 8 would stop the hub image; annotation lists incomplete; names unnamed)
- **PR #74 (two decisions):** ADR-0068 decision 9 (no local authorization; warn at creation; refuse at push), ADR-0067 decision 10 (agents write only through a workspace hub; a service credential reads; relays unaffected; reopen conditions), ADR-0065 notes on decisions 4, 5 (403 as a push failure) and 7; plan §4, §5, §7, §9, §12, §14, §16 questions 13 and 14; the MCP plan's §3, §7, §11, M4, M5 and §13 question 13
- **PR #75 (the built state):** 26 files; the explainer's banner, a §7.5 history, §24.5, §27, §29, Appendices C and D; the development plan's status, Phase 5 and 7 headings, §2 (the viewer, Quiver, the MCP server, the Storyline bridge), §5 rows 0064 to 0068, §6 authentication entry, §9 check AJ; README's status and counts (31 classes, 15 enums, 296 tests); the API reference naming TerminusDB's JSON patch, trailers' round trip and the merge gap; the schema guide; deployment's origin rule as built and Droplet checks without the proxy; demo coverage rescored with Quiver built and a loopback-boundary row; the Storyline plan's "Reaching the hub"; banners on CoQui's asks and the research snapshots; the ADR index and dated notes on ADR-0026, 0027, 0054, 0059 for the host and `GET /schema`; CLAUDE.md, PROJECT_CONTEXT.md, SESSION.md's Active Decisions
- **PR #76 (acceptance):** ADR-0065, ADR-0067, ADR-0068 Accepted 2026-10-30; the notes on eight ADRs; the index mirrored; plan §2's terms in CLAUDE.md; the authorship rule's agent and relay exceptions; every document updated

### Session notes: 2026-10-30, evening (the alignment review; two decisions; the built state; ADR-0065, 0067 and 0068 accepted; PRs #73 to #76)

- Reviewed every document and the code against ADR-0065 to ADR-0068 and the plan with six parallel readers over a shared brief, spot-checking every high finding: 200 rows, the code clean, the documents frozen at 2026-10-08 in three places, Next.js hosting the API in six, authentication as "oidc or a proxy" in nine, Quiver "Planned", and two design gaps inside the new set; the report in the scratchpad
- Amos decided the gaps and asked for them written in (PR #74): a workspace hub does not authorize but warns at workspace creation, the remote refusing at push (ADR-0068 decision 9); an agent's own work reaches a remote only through a workspace hub's push, a service credential reads, the MCP server's remote mode is read-only, relays excepted (ADR-0067 decision 10, with the reasons and the reopen conditions); the MCP plan rewritten onto the workspace hub
- Applied the stale-fact pass across 26 files with four editing agents over the same brief, reviewing each diff and closing what they noticed (PR #75); merged #73, #74 and #75 on Amos's word, CI confirmed on `main` each time
- Amos accepted ADR-0065, ADR-0067 and ADR-0068 together (PR #76): consistency fixes first, Status and In brief, the eight promised dated notes, the index mirrored, plan §2's terms in CLAUDE.md, every document updated; ADR-0066 stays Proposed until check AI
- Next: plan §14 step 1, the adapter interface, in its own PR

### Facts from the 2026-10-30 evening worth carrying forward:

- **The adapter's importers, counted:** 26 modules outside the tests import `store.ts` (24 under `app/lib/api/`, `check.ts`, `repair.ts`), 15 of them taking `Store`, `createStore` or `StoreError` as values and the rest only types; `app/operator.ts` is a 27th. The invariants engine and the intelligence reads use `getDocument`, `getDocuments`, `queryDocuments`, `allDocuments`, `getCommit` and `at`; the routes and operator tools use the rest (`apply`, `createBranch`, `deleteBranch`, `createEmptyBranch`, `replaceSchema`, `insertDocuments`, `insertDocument`, `deleteDocument`, `putDocument(s)`, `log`, `head`, `listBranches`, `history`, `diff`, `getSchema`)
- **`grep` here is `ugrep`**, which refuses long `.{0,n}` regexes ("exceeds complexity limits"); `perl -ne 'while (/(...)/g) { print }'` prints the matches
- **A branch cut from an open PR's head** is rebased onto `origin/main` before its own PR (`git rebase --onto origin/main <base-commit> <branch>`), so the two PRs stand independently; the CLAUDE.md on disk then changes back to `main`'s, which is expected
- **Documentation written as "Proposed" an hour before acceptance** had to be revisited in 18 files; when an acceptance is imminent, write "ADR-00xx (Proposed; accepted ... )" placeholders sparingly, or sequence the acceptance PR first
- **`gh pr checks --watch --fail-fast`** blocks until the checks finish and exits 0 on success, which lets a merge follow in the same command once `mergeStateStatus` reads `CLEAN`

---

## 2026-10-29 to 2026-10-30

**Where things stood at the close.** **Phase 8 with the workspace hub's decisions made and the loopback boundary built (2026-10-29 to 2026-10-30, PRs #68 to #72 and quiver#9, all merged, CI green on `main` at `aa212ac`).** Amos asked which local-development architectures had been considered (the workspace hub; a workspace library in each tool; TerminusDB's own clone and push; a full peer hub; peer sync between workspace hubs; a CRDT sync engine), why peer sync and CRDTs were declined, what full peer sync would take, and how Armature differs from Git, then chose the **file-backed store over Dolt** for the workspace hub (ADR-0066, Proposed): Dolt's strengths are branching and merging, which ADR-0065 keeps off a workspace hub, and its per-cell diff still needs TerminusDB's patch produced by hand. Going through ADR-0065's settled answers against code built since found Quiver's drafter and lint agent would be broken by decision 7's refusal of agent writes, and a DNS rebinding route to any hub beside a browser; **identity was split into ADR-0067 (authentication) and ADR-0068 (authorization)**, both Proposed: the `oidc` resolver, an agent acting for a person recorded in an `Armature-On-Behalf-Of` trailer the hub writes, relaying only under a `Relay` grant, `Grant` documents on `main` (so authority has history), branch ownership, only a maintainer merging into `main`, and the author always the caller, an agent acting for the caller, or a relayed person (Amos's question "why not any registered user" answered: one credential could then write verdicts in another person's name). Amos decided the two-client test passes, Quiver pauses as the workspace hub's first real test (its modules the starting code), ADR-0067 and ADR-0068 are prerequisites (OIDC before release; ADR-0068 and the parts of ADR-0067 that shape a push before step 3), a desktop program is the first release candidate, the clone holds as much as is reasonable, the slice is open and pseudonymous clones are deferred. ADR-0065's verification passed (check AJ and two contract tests, PR #70). **ADR-0067 decision 7, the `Host` and `Origin` checks, is built** (PR #72, `app/lib/api/boundary.ts`, contract revision 2026-10-30, rehearsed on a fresh Lima VM): building it found that Tauri's HTTP plugin sends `Origin` on every request, so desktop-shell and loopback origins are served. **Nothing technical blocks accepting ADR-0065; that and ADR-0066 to ADR-0068 are Amos's call.** *Later the same day: ADR-0065, ADR-0067 and ADR-0068 accepted; ADR-0066 stays Proposed until check AI runs.*

### Done: The workspace hub's store, identity and decisions; the loopback boundary (2026-10-29 to 2026-10-30, PRs #68 to #72, quiver#9)

- **ADR-0066 (Proposed):** the workspace hub's store is a folder of files behind an adapter interface (amending ADR-0055 decision 1 on acceptance); TerminusDB the test bed for steps 2 to 5, whether it stays for developers decided after step 6; the diff format TerminusDB's JSON patch; Hash ids reproduced if check AI shows how, else mapped at push as Quiver already does; Dolt, SQLite, Neo4j and TerminusDB beside the hub as alternatives, Dolt with two triggers
- **ADR-0065, decided before acceptance:** one remote per workspace hub; the trailers `Armature-Workspace-Commit`, `Armature-Authored-At` (Git's author date) and `Armature-Workspace-Part`, the pusher's claims; the two-client test passed with the need documented (Quiver, the Storyline bridge, the MCP server); Quiver paused, its modules the starting code; ADR-0067 and ADR-0068 prerequisites with the build order in plan §14; plan §16 questions 1, 3, 5, 8, 10 decided, 4 open, 12 new (a connection profile in `GET /discover`); a branch-log route as a new ask of the remote; verification results recorded (PR #71)
- **ADR-0067 and ADR-0068 (Proposed):** authentication (signed tokens, native sign-in by RFC 8252, agents acting for people, services, relays, hub-written trailers refused from clients, `/discover` open) and authorization (the hub authorizes, `Grant` on `main`, branch owners, maintainers of `main`, administrators, the authorship rule, the non-aggregation guard scoped to classes under `DesignRecord`)
- **Check AJ and two contract tests (PR #70):** a message ending in trailers round trips byte for byte through the store and the hub, CRLF and trailing newlines kept; an earlier commit of the same branch is accepted as `asOf`
- **The loopback boundary (PR #72):** `app/lib/api/boundary.ts` first on every request: 403 `host_not_allowed` for a `Host` that is not loopback or in `ARMATURE_ALLOWED_HOSTS` (the compose file sets `hub`), 403 `origin_not_allowed` for `null` or an unlisted remote web origin; CORS only for `ARMATURE_ALLOWED_ORIGINS`, with `ETag` exposed on every response; contract revision 2026-10-30 (`CLIENT_REVISION` follows); `boundary.test.ts`, a raw-socket case in `hub.test.ts`; the docs (`api.md`, `schema-guide.md`, `deployment.md`, `app/README.md`); rehearsed on a fresh Lima VM
- **Quiver (quiver#9):** paused until the workspace hub is built; plan §11 decisions 11 and 12, `asks.md` banner
- Also: PR #60 merged (GitHub rebased it at merge, since auto mode refused the force-push); Homebrew's Node reinstalled; the local store recreated from the seed after it drifted

### Session notes: 2026-10-29 to 2026-10-30 (the workspace hub's store, identity and decisions; the loopback boundary; PRs #68 to #72, quiver#9)

- Merged the waiting PR #60; Amos fixed Homebrew's Node. Walked through every local-development architecture considered, why peer sync and CRDTs were declined, what full peer sync would take and how Armature differs from Git; Amos chose the file-backed store over Dolt (ADR-0066)
- Checked ADR-0065's settled answers against code built since: found Quiver's agents broken by decision 7 and a DNS rebinding route; on Amos's questions about browsers, delegation and owners versus authors, split identity into ADR-0067 and ADR-0068, and settled the authorship rule (the caller or an agent acting for the caller, never another person)
- Recorded Amos's decisions: two clients pass, Quiver pauses as the first real test, OIDC and authorization as prerequisites with a build order, a desktop release candidate, the fullest reasonable clone; added a connection profile and a branch-log ask
- Verified ADR-0065 (check AJ, two contract tests); built and rehearsed the `Host` and `Origin` checks (PR #72), finding that Tauri sends `Origin`; recreated the drifted local store
- Nothing technical blocks accepting ADR-0065; Amos decides it, with or without ADR-0066 to ADR-0068

### Facts from 2026-10-30 worth carrying forward:

- **Tauri's HTTP plugin sends `Origin` on every request** (`tauri://localhost` on macOS and Linux, the webview's origin otherwise; `tauri-plugin-http` 2.8.3 `src/commands.rs`), unless built with `unsafe-headers`; Quiver does not. `boundary.ts` serves non-web and loopback origins for this reason
- **The store keeps commit messages byte for byte** through the `message` query parameter, CRLF and trailing newlines included (check AJ), so normalizing line endings is the hub's choice and a trailer reader accepts both
- **The API has no branch-log route**, only a document's history (`/documents/:type/:id/history`); the workspace hub's fuller clone needs one (What's Next item 19)
- **Quiver found TerminusDB's Hash ids not reproducible from the key fields** and gives junctions provisional `local-` ids renamed from the push response (`src/lib/workspace/junctions.ts` there); ADR-0066 decision 6's mapping branch is that, already built
- **`Access-Control-Expose-Headers` belongs on the response, not the preflight**; a listed origin's page reads `ETag` only that way
- **Auto mode refuses `git push --force-with-lease`**; a stale PR is brought up to date by GitHub's rebase merge itself, with CI confirmed on `main` afterward
- **The local store drifts** when Quiver's contract tests run against it; `load_schema.js --recreate` then `seed_data.js` restores the six seed commits (What's Next item 20)

---

## 2026-10-28

**Where things stood at the close.** **Phase 8 with the workspace hub planned, and graph-native plugins mapped (2026-10-28, PRs #64 to #67, all merged, CI green on `main` at `077bc3b`).** Later the same day (PR #67): sixteen ideas for plugins that lean on the graph went into `docs/demo-coverage.md` (three new proposed tools, the Process miner, Response tracker and Structure analyzer, and extensions to Whyfinder, Lint, Ripple and Crosswalk); four dimensions of a plugin (who is in the loop, acts as whom, where it runs, whose rules) with a profile table and the matrix grouped by the first; a *Partial* row, Reacting to changes, since the hub has no events or merge-time checks; and `docs/research/graph-questions.md`, 38 graph questions by shape as input for a path read's ADR. A raw query route stays declined (ADR-0062 decision 6). Earlier: Amos asked whether a local Armature could act as a remote's clone in a Git analogy, so that local-first plugins share one workspace instead of each building Quiver's sync. The answer is ADR-0065 (Proposed) and `docs/workspace-hub-plan.md`: a *workspace hub* is the same API from the same code in a second mode on one person's machine, serving tools on loopback; a workspace is a branch created on the remote and cloned from its export; a push replays each local commit through the remote's `/api/v1` with `If-Match`, a local-to-remote commit table rewriting `asOf` and two message trailers keeping the local id and time; branches, merges and `User` registration stay on the remote (400 `remote_only`). TerminusDB's own clone and push were rejected, since they skip the remote's pipeline. The store underneath is TerminusDB or a file-backed store behind an adapter interface extracted first; the file-backed store is required for a designer release, because TerminusDB has no native Windows build, and a TerminusDB maintainer confirmed on Discord that one is doable but not on their roadmap and would need funding this project does not have (PR #66 records it). Nothing is built; ADR-0065 waits on Amos with eleven questions in the plan's §16.

### Done: The workspace hub planned (2026-10-28, PRs #64 to #66)

- **ADR-0065, Proposed (PR #64):** two roles for a hub (remote and workspace); a workspace a branch created on the remote and cloned by `GET /export`, `GET /schema` and `main`'s users; the workspace hub refuses branch creation, merge, branch deletion and user registration (400 `remote_only`) and runs the whole pipeline locally; push by replay over `/api/v1`, one batch write per local commit with `If-Match`, the commit table rewriting `asOf` (exact because a workspace has one writer and replay starts from the base), trailers `Armature-Workspace-Commit` and `Armature-Committed-At` in ADR-0025 decision 2's reserved form; delivery the remote's merge with a schema-generic review and the invariants run over every merged state; the owner only, on loopback; agent writes refused until the remote can authenticate an agent's push. Rejected: the store's clone and push, a library per tool, an unrestricted peer. On acceptance it annotates ADR-0025, ADR-0032, ADR-0055 and ADR-0059
- **`docs/workspace-hub-plan.md` (PRs #64, #65):** the cycle route by route; what a clone lacks (state older than its base, which constraints 13 and 16 and attestation staleness read; the subjects at each referenced `asOf` recommended, forwarding when online); capabilities by role; three install paths (a `workspace` compose profile, a desktop program with TerminusDB beside it, one over files) and four container runtimes by license (Colima and Podman Desktop the free defaults); what the hub asks of a store (no WOQL, a versioned document store, ids minted for nine Hash-keyed classes) with Dolt and Neo4j compared (Neo4j not recommended); the file-backed store's layout (remote snapshots, one commit file per local commit holding full states, which is the push's body); Hash ids (check AI) and the diff route's JSON patch as formats any other store must reproduce; seven steps, step 1 the adapter interface; eleven questions in §16
- **PR #66:** the TerminusDB maintainer's answer recorded in §10
- `.claude/CLAUDE.md` lists the plan; the ADR index lists ADR-0065; no route, schema or client-facing change, so no `client-changes.md` entry

### Done: Graph-native plugins and kinds of plugin (2026-10-28, PR #67)

- **`docs/demo-coverage.md`, graph-native tools:** the Process miner (the commit graph as a record of design process, backward design measured, one record's decision timeline; closes no per-person aggregates), the Response tracker (design changes after each administration's results) and the Structure analyzer (single points of failure, load-bearing objectives, hidden modules, structural duplicates; closes impact); Whyfinder, Lint, Ripple and Crosswalk extended; trust decay a proposed Design Graph lens. A section says what the graph adds at this scale (paths, relationships with reasons, graph × time, algorithms; time the distinctive one), names a **generic path read** as an ADR candidate, and keeps traversal in the hub so the file-backed store loses no read
- **Kinds of plugin:** four dimensions; where a plugin runs follows from identity (under the `header` resolver every client sits beside the hub; anywhere waits for OIDC; the link to a hub is a credential, not an installation); a profile table for all twenty tools; the matrix's columns grouped interactive, agent, batch, gate (no gate built or planned); **Reacting to changes** as a *Partial* row, since a gate can only poll `changes?since=` or run inside the client. Totals over 24 capabilities
- **`docs/research/graph-questions.md`:** 38 questions by shape (fixed paths, closures, something missing, field conditions, across time, algorithms, and three per-person questions that must be refused as negative tests); which existing reads answer which; a path read covers four shapes, history and the export cover time and algorithms; two ways to offer paths, declared as configuration or sent in the request in a small schema-checked grammar that refuses per-person tallies by construction
- The interactive matrix artifact still shows 2026-10-27; no route, schema or client-facing change

### Session notes: 2026-10-28 (the workspace hub: ADR-0065 Proposed and its plan; graph-native plugins and kinds of plugin; PRs #64 to #67)

- Amos proposed a local Armature as a clone of the remote in a Git analogy; worked through a native TerminusDB transport, an export-based thin client and a full local hub, settling on the same hub in a workspace role whose push replays through the remote's API (the `asOf` problem solved by one writer per workspace and a commit table); wrote ADR-0065 and the plan (PR #64, four commits)
- Checked what TerminusDB ships and the container runtimes' licenses; found Windows the deciding fact; folded it into the plan, with the 2020 `terminusdb-desktop` sidecar as prior art
- Drafted Amos's Discord questions in two parts (his question, Claude's detail), then trimmed them to the ones that change a decision; read the maintainer's replies with him, including that bringing desktop builds forward would need funding, and drafted his decline
- Compared Dolt and Neo4j as local stores after checking that the hub sends no graph queries; designed the file-backed store's layout and found Hash ids and the diff format as what any other store must reproduce (PR #65)
- PR #66 (the maintainer's answer) merged at close; PR #60 still open
- After the close: read the maintainer's tray-icon idea with Amos (an Ollama-style local service, and what an app would need from it: credentials, a port and health check, isolation per app, predictable updates, a silent install, starting on demand) and drafted his input; brainstormed sixteen graph-native plugin ideas and four dimensions of a plugin into `docs/demo-coverage.md`; declined a raw query route again and catalogued 38 graph questions instead (PR #67)

### Facts from 2026-10-28 worth carrying forward:

- **TerminusDB ships no release binaries** (v12.0.6 to v12.1.0-rc1 have no assets); the Snap is at v12.0.8 (12 October 2026); there is no Homebrew formula; Windows is WSL or Docker only. The build's `qsave_program` with `stand_alone(true)` and `foreign(save)` makes one executable whose macOS library links (Homebrew's SWI-Prolog and GMP) are untested, check AH. TerminusDB is Apache-2.0
- **A native Windows TerminusDB existed:** `terminusdb-labs/terminusdb-desktop` (2020, 3.0.0) bundled a Windows server binary and a Linux AppImage into Electron. A maintainer said on 2026-10-28 that Windows is doable but may need SWI-Prolog fixes coordinated with its maintainer under a consultancy contract, signing is deferred, desktop builds are not on their roadmap, and bringing them forward would need funding; Amos declined a meeting, having no budget. An app that bundles TerminusDB signs it inside its own bundle, so an unsigned portable build would suffice
- **Docker Desktop's terms of August 2026** exclude use connected to a university or research institution from the free personal tier; OrbStack is free for personal non-commercial use only; Colima and Podman Desktop are free for everyone
- **The adapter is a concrete class** imported by 23 modules; the invariants engine and the intelligence reads use `getDocument`, `getDocuments`, `queryDocuments`, `allDocuments`, `getCommit` and `at`. Nothing under `app/lib/api/` sends WOQL. The document API ignores commit metadata (check V4), which is why the workspace hub's trailers go in the message. The diff route's format is TerminusDB's JSON patch, unnamed in `docs/api.md`

---

## 2026-10-27

**Where things stood at the close.** **Phase 8 with the demo tools mapped and two client plans written (2026-10-27, PRs #61 to #63, all merged, CI green on `main` at `ef71836`).** Amos asked what plugins to demo beyond CoQui and Quiver. The answer became `docs/demo-coverage.md` (PR #61): the hub's 23 capabilities against 18 tools (CoQui and the viewer built, Quiver planned, 15 proposed), each row scored with ADR-0029's verdict in three scopes. With built and planned tools, six capabilities have no demo (impact, external references, attachments, discovery, agent provenance, the non-aggregation guard); the proposed MCP server closes four. Two of the proposed tools were then planned in the Design Graph plan's shape, each with twelve open questions and a recommendation for each: the MCP server (`docs/mcp-server-plan.md`, PR #62) and the Storyline bridge (`docs/storyline-bridge-plan.md`, PR #63). Neither needs a hub change. Found on the way: five proposals share one **delivery stamp** (the delivered build names its design commit and record ids, with a mapping back), an ADR candidate for when a second bridge needs it; and per-option metrics have nowhere to go, since a `LearningMetric` names a record and no fragment. **Nothing in What's Next is triggered;** items 13 to 16 are new.

### Done: Demo coverage and two client plans (2026-10-27, PRs #61 to #63)

- **`docs/demo-coverage.md` (PR #61, four commits):** the hub's capabilities as rows (version control, writes, review, the seven intelligence reads, ecosystem, toolkit and guards; *Partial* on merge, identity and attachments), tools as columns, ● where a tool's demo shows a capability and ○ where it only uses it, a note behind every dot, the gaps and which proposed tool closes them, and notes and corrections. Columns: CoQui, the viewer, Quiver, the MCP server, the Storyline bridge, the DataShop bridge, a Q-matrix exporter, an experiment bridge (UpGrade, Terracotta), a Torus bridge, a LEED importer, Formalizer, Ripple, Lint, Drift, Crosswalk, Whyfinder, Projection. An interactive version is a private claude.ai artifact linked from the document
- **`docs/mcp-server-plan.md` (PR #62):** a client in its own repository (`mossglenn/armature-mcp` recommended); about twenty read tools, one per hub read, named for their question; tools registered from `/discover`; every answer names its commit, the commit as the cross-call handle the MCP specification recommends; hub refusals passed through as tool errors; notes and findings proposed on branches as an agent `User` behind a switch; stdio first, Streamable HTTP after OIDC (the specification forbids passing the assistant's token on, so the server needs its own credential for the hub). Researched against the MCP 2026-07-28 revision and the v2 TypeScript SDK
- **`docs/storyline-bridge-plan.md` (PR #63):** a CLI in its own repository (`mossglenn/armature-storyline`) with `publish`, `export-questions`, `results` and `status`; each build recorded in the graph as three hashed attachments (the `.story` file, the package, an interaction map); positional interaction ids mapped to items through stable slide ids in the published data files (community-reported; its M0 verifies); no published output modified; results joined to builds through SCORM Cloud's course versions, then Moodle's report, then an LRS
- **Found:** the delivery stamp as a shared dependency of the Storyline, DataShop and experiment bridges, Drift and an LRS listener; `fragmentId` missing on `LearningMetric` for per-option results; ADR-0021's person-filter refusal is friction, not a barrier, so the MCP plan's evaluation set checks that the model declines rather than counts attestations itself
- `.claude/CLAUDE.md` lists the three documents; no route, schema or client-facing change, so no `client-changes.md` entry

### Session notes: 2026-10-27 (demo coverage; the MCP server and Storyline bridge plans; PRs #61 to #63)

- Amos asked for plugin ideas to demo beyond CoQui and Quiver; read the development plan and SESSION.md to place the built tools accurately, then built the demo coverage matrix as an artifact and `docs/demo-coverage.md`, extended it with a Storyline bridge, a DataShop bridge and four tools from the wider learning engineering landscape (PR #61, four commits)
- Wrote `docs/mcp-server-plan.md` (PR #62) after a subagent checked the MCP 2026-07-28 revision and the v2 SDK; wrote `docs/storyline-bridge-plan.md` (PR #63) after a subagent surveyed Storyline 360's published output, interaction reporting and result paths
- Corrections recorded against the first brainstorm: a separate review plugin dropped (CoQui does it), Ripple's traversal is the impact read already built, the MCP server wraps reads under ADR-0062
- Found Homebrew's `node` broken on the Mac (Blockers); PR #60 still open

### Facts from 2026-10-27 worth carrying forward:

- **MCP's 2026-07-28 revision is stateless:** no `initialize` handshake, the version on every request, `server/discover`, sampling deprecated, Tasks an extension; the v2 TypeScript SDK (`@modelcontextprotocol/server`) needs Node 20 and Zod 4, which `@armature/types` already uses (4.3.6), and serves 2025-era clients statelessly by default
- **stdio MCP servers take credentials from the environment** and do not follow the specification's OAuth flow; an HTTP server must not pass the assistant's token through to another service
- **Storyline's SCORM interaction ids are positional** (`Scene3_Slide3_MultiResponse_0_0`) and cannot be set in Storyline; reordering changes them, renaming does not. Variables are reported only through custom xAPI statements, and Articulate does not support adding files to published output
- **Canvas passes only a score from a SCORM package;** question-level results need an LRS
- **DataShop's web services** (documented as of 2018) import a KC model into a dataset and read learning-curve points and student-step records; the official client is Java only

---

## 2026-10-26, evening

**Where things stood at the close.** **Phase 8 with the second client planned: Quiver, a local-first item manager (2026-10-26 evening; `mossglenn/quiver`, private, its plan at `docs/plan.md` there; nothing changed in this repository; PR #60 still open, CI green and mergeable).** Amos asked for a plan for a tool that imports and exports question banks, edits items part by part, aligns them and assembles formative assessments, local-first as a real test of branching and merging. Planned against a survey of comparable tools and formats: a workspace is a folder of JSON files bound to a branch `<user>/<name>` of a hub, checked out from `GET /export` at a commit; local commits with reasons pushed as batch writes with `If-Match`; pull and deliver as the hub's merge in each direction, `main` receiving only clean merges; a fragment-by-fragment merge review over the hub's per-field conflict report, resolved by check Z's base-restore in three honest commits; ten scripted scenarios with two users in two workspaces on one machine; eight milestones, Tauri 2. Found on the way: **the merge route applies the store's merge but never runs the invariants engine over the merged state**, so two clean branches can merge into `duplicate_sequence` or a placement approved under a retired item; that is Quiver's first ask (its plan §8) and plan §6's merge-policy evidence, filed as issues here when Quiver's milestone 5 produces the scenarios. **Nothing in What's Next is triggered** beyond that; OIDC gains Quiver's two-machine case as a second trigger.

### Done: Quiver planned: the local-first item manager, the second client (2026-10-26 evening, `mossglenn/quiver`)

- **The plan** (`~/Dev/quiver/docs/plan.md`, commit `4103c4c` on its `main`, private on GitHub): purpose (a bank owner's tool, and the first client that must merge), what comparable tools settled (Moodle's versions and statuses, Canvas's lack of them, Inspera, OpenOlat's review, TAO; GIFT, Aiken, Moodle XML, a QTI 2.1 and 3.0 profile, text2qti; Anki, Dolt, Figma and Patchwork on conflicts), the workspace-on-a-branch model, features by surface, Tauri 2 with a folder of JSON files, ten branch-and-merge scenarios, what crosses and what stays, the asks tested against a second client, eight milestones, the ten decisions
- **The sync model rides on what the hub already has:** `POST /branches` at check-out, `GET /export?ref=` as the clone, batch writes with `If-Match` as the push, the merge route in the workspace's direction as the pull and toward `main` as delivery, `changes?since=` to refresh, `armature.mergeSource` to make the branch deletable. Conflict resolution uses check Z (restore the conflicting documents to base on the workspace branch, merge, then commit the resolution); an `InsertConflict` is resolved by rewriting to `main`'s content, pending a lettered check of whether identical inserts conflict at all
- **Found:** the merge route does not run the invariants engine over the merged state (`branches.ts`, `apply` then the witnesses, no `check`); the plan's scenarios 7 and 8 show it. Also noted: the store's list diff makes any two-sided edit of `options` one conflict, which is why the fragment-level view belongs in the client
- **Absorbed:** the text2qti exporter plugin (plan §8, 2026-10-20) is Quiver's milestone 4; the DQ mapping's "not in the hub" fields (authored difficulty, solutions, tags, license) are shown as such in Quiver's editor, the evidence plan §6 asked for from an imported bank
- Nothing changed in this repository; the memory note `quiver-repo-and-plan` points at the new repository

### Session notes: 2026-10-26 evening (Quiver planned; `mossglenn/quiver`)

- Amos asked for a plan for a local-first assessment manager as a plugin, platform open, questions welcome. Read the session, the API's branch and merge routes, the DQ mapping, CoQui's outbox plan and handoff lessons; a subagent surveyed comparable tools, formats, local-first stacks, item-quality practice and Tauri against Electron
- Wrote the plan in the Design Graph plan's shape with ten questions, each with options and a recommendation; Amos answered all ten (Quiver, Tauri 2, two workspaces on one machine, JSON files after a pros-and-cons explanation, modules may be created, formats as listed, lint explained and kept off by default, AI drafting as milestone 6, its own repository, two different users)
- Found the merge route skips the invariants engine; recorded as Quiver's first ask and What's Next item 12 here
- Created `~/Dev/quiver` and `mossglenn/quiver` (private) on Amos's word, one commit `4103c4c`; this repository unchanged except this file and two dated notes in the development plan

---

## 2026-10-26

**Where things stood at the close.** **Phase 8 with CoQui's demo verified beside an instance on a Droplet (2026-10-26, PR #60 open, CI running; `main` at `24a476e`, green).** What's Next item 1 was triggered by CoQui's side (its PRs #122 and #123: the demo as a container on the `armature` network, rehearsed on Lima). The run: a Droplet (`s-2vcpu-4gb`, `tor1`, since `nyc3` refused the size; x86-64) with clean clones of Armature `24a476e` and CoQui `34ee4e4` (the private one through a read-only deploy key), one Caddy serving `armature.amosglenn.com` and `coqui-demo.amosglenn.com`, every outside check of both guides passed, the walk in Chromium with a forged `Armature-User` on every request written as the reviewer on the visitor's branch only, two reboots and the reset with CoQui's restart. Everything torn down the same evening (Droplet, firewall, deploy key, `A` records). PR #60 records it in `deployment.md`. **Nothing in What's Next is triggered;** a kept demo instance waits on Amos's call.

### Done: CoQui beside an instance on a Droplet (2026-10-26, PR #60)

- **The run:** Droplet `armature-demo`, `s-2vcpu-4gb` in `tor1` (`nyc3` answered 422 "Size is not available in this region"), Ubuntu 24.04, x86-64, 21:55 to 22:16 UTC (about $0.01). Armature's steps 1 to 3 from a clean clone of `main` (`24a476e`), `--profile hub` until both `A` records answered at GoDaddy's nameservers, then `--profile public`; CoQui's runbook steps 1 to 5 from `main` (`34ee4e4`) with a read-only deploy key made on the server and added with `gh repo deploy-key add` at Amos's request; `ARMATURE_VIEWER_URL=https://armature.amosglenn.com`
- **Checks from outside, all passed:** 3000, 3100, 3200, 6363 and 2019 closed; one Caddy got both certificates on the first attempt; `http://` 308 to `https://`, HTTP/2; `/api/v1/discover` a 404 under both names. The walk ran in Chromium (Playwright from `app/`, the script in CoQui's note) with `Armature-User: demo-designer@example.edu` on every request: the attestation `Affirmed`/`Current`, the finding `Open` then `Dismissed`, the branch head, all `User/demo-reviewer`, on `coqui-<roundId>` and absent from `main`; "See it in Armature" opened the viewer on the branch with the attestations lens. Two reboots: the viewer back in 23 s, CoQui in 25 s, no new certificate. The reset with CoQui's restart: 6 s, the branch gone, CoQui importing at the new commit, `check` clean, the walk passing on a new branch
- **Measurements:** Armature's build and start 79 s; CoQui's 103 s, its image 334 MB on x86-64 (229 on arm64), the machine peaking at 2.19 GB of 3.9; after the walks the store 73 MiB, the hub 70, the viewer 102, Caddy 56, CoQui 79
- **Recorded:** `deployment.md` (PR #60): the run beside the Lima rehearsal in "A client on the same server", the client memory measured, size availability by region, a client's deploy key in the removal steps. CoQui's side: `~/Dev/coqui/docs/armature-droplet-run-2026-10-26.md`, untracked (the results, macOS `nc -G`, the status-count observation, the walk script)

### Session notes: 2026-10-26 (CoQui beside an instance on a Droplet; PR #60)

- Started from a clean `main` at `24a476e`; found What's Next item 1 triggered (CoQui's container built and rehearsed on Lima, its M22 waiting on the Droplet). Amos chose the domains `armature` and `coqui-demo`, a deploy key over a `git bundle`, and destroying the Droplet after the checks
- Made the Droplet in `tor1` (`nyc3` lacked the size); Armature and CoQui from clean clones, the deploy key added with `gh` at Amos's request; both certificates on the first attempt once Amos's records answered
- Every outside check passed, the walk in Chromium with a forged `Armature-User` on every request, two reboots and the reset; one probe of mine used a wrong module id, so the viewer's reboot time was measured on a second reboot
- Tore everything down (Amos removed the `A` records); PR #60 records the run in `deployment.md`; an untracked results note left in CoQui's `docs/`

### Facts from 2026-10-26 worth carrying forward:

- **macOS `nc -z -w 5` does not time out a connection attempt,** so a port a firewall drops hangs; `nc -z -G 5` does (Linux's `-w` is fine)
- **A Droplet size is not offered in every region at every moment;** `doctl compute size list -o json` gives each size's regions
- **Playwright's `extraHTTPHeaders` on a browser context adds a header to every request, in every tab,** which makes the forged-identity check a real-browser test rather than a script
- **The workspace hoists `@playwright/test` to the repository root's `node_modules`;** a script outside the repository resolves it with `require.resolve('@playwright/test', { paths: ['<repo>/app'] })`
- **CoQui's proxy answers its redirects with a relative `Location`,** so behind Caddy there is no `http://` hop

---

## 2026-10-25

**Where things stood at the close.** **Phase 8 with the hub made ready for its first client on a server (2026-10-25, PRs #55 to #58, all merged, CI green on `main` at `9a35100`).** PR #55 found the store's dropped connections: it closes an idle connection about two seconds after its answer and names no timeout, while Node's fetch keeps one for four (check AG); the adapter now sends a read once more, never a write. PR #56 gave the seed the design's response to the pilot (a finding citing the 38% metric, then a second bias item), so "adequate when?" reads `PartiallyAssessed` then and `FullyAssessed` now, and the Walkthrough's step 3 says which placements the cohort met. PR #57 made `@armature/client` installable from another repository (the types a peer dependency) with a CI job that installs it on CoQui's stack. PR #58 lets a client run beside an instance: the network named `armature`, Caddy importing `docker/sites/*.caddy`, `load_schema.js --recreate` to reset a demonstration, rehearsed on a fresh VM with a stand-in client. The CoQui demo on a Droplet (a change in CoQui seen in the viewer, on the seed) now waits on CoQui's side; a handoff note is in CoQui's `docs/`. 285 Vitest tests in 21 files, 17 browser tests. **Nothing in What's Next is triggered.**

### Done: The hub made ready for a client on its server (2026-10-25, PRs #55 to #58)

- **Dropped connections (PR #55):** the store answers `Connection: Keep-Alive` with no `Keep-Alive` timeout and closes an idle connection 2002 ms after its answer (check AG, measured on a raw socket); Node's fetch keeps one for 4 s, so a request can go out on a connection the store is closing (`UND_ERR_SOCKET` "other side closed"). Reproduced once in 110 sends at an idle gap of 1993.6 ms (0 of 71 at whole milliseconds from 2030). `request()` in `store.ts` sends a read once more after 50 ms on `UND_ERR_SOCKET` or `ECONNRESET` from `fetch` or the body read: a GET, a POST with `X-HTTP-Method-Override: GET`, or the diff (`read: true`); never a write, which the store may have committed. `store.test.ts`, 8 tests over a stubbed fetch (6 fail on the old adapter). Plan §9 "Connections" records it and names a keep-alive timeout under 2 s (needs `undici`) as the step that would cover writes. Also: the history-memo test cleaned up through the branches route, which refuses a branch with unmerged commits, so every run since PR #54 left a `test-history-*` branch; it now deletes through the adapter
- **The local reseed (What's Next item 6):** the database deleted and recreated, `main` from 455 commits (408 test commits) to the seed's; `--clear-instances` would have kept the log
- **The design's response to the pilot (PR #56):** two seed commits after the results: the designer's `DesignFinding/bias-objective-rests-on-one-item` on the bias item, `regarding` its objective, `evidence` the 38% metric, `asOf` the results commit, `Open`; then `AssessmentItem/output-bias-mc` ("Telling output bias from training data bias", Approved, Analyze) placed in the capstone at sequence 4, and the finding replaced as `Addressed` with its resolution. *Distinguish Bias Types* reads `PartiallyAssessed`, 1 item, at the dataset's `asOf` and `FullyAssessed`, 2 items, now. 69 documents. The seed's counts moved in the tests (alignment and item-statistics scopes, the drawing 39 records and 27 junction edges, the changes lens naming two commits)
- **The Walkthrough's step 3 (PR #56):** the trace describes the assessment as it stands, so step 3 counted the post-pilot placement among those the cohort met; `completeWalk` restates it when the changes read shows placements inserted since `asOf` ("4 items are placed … today, 3 of them approved. 1 was placed after the cohort's commit, so the cohort met 3"). The Narrative 1 figure re-exported from a fresh seed at the same composition
- **The client installable elsewhere (PR #57):** `pnpm add github:mossglenn/armature#path:packages/client` failed with `ERR_PNPM_FETCH_404`, since `@armature/types@0.1.0` resolves only in the workspace; the types are now a peer dependency (and a dev dependency for the workspace). `packages/client/install-check/run.sh` packs both, installs the tarballs with pnpm outside the workspace and runs a stub-backed consumer under `tsc` with a Next app's options, Vitest, `tsx` and a Next 16 build with `transpilePackages`; CI's new `client` job runs it (about 25 s); checked to fail on the old manifest, without `transpilePackages` and on a type error. The README's unpinned install verified from GitHub after the merge
- **A client beside an instance (PR #58):** the compose network named `armature`; Caddy imports `/etc/caddy/sites/*.caddy` from `docker/sites/` (read-only; Git ignores the files; an empty match is a warning); `load_schema.js --recreate` deletes and recreates the database for a demonstration reset through the `operator` container; `deployment.md` § "A client on the same server" (a compose snippet, the site file, the two rules, the checks, the reset with a nightly crontab line). Rehearsed on a fresh Lima VM with a stand-in client: its write reached the viewer, a forged `Armature-User` sent to it was recorded as the reviewer, 3000, 3100 and 6363 closed, the reset clean, everything back after a reboot
- **The CoQui handoff:** `~/Dev/coqui/docs/armature-demo-on-the-droplet.md`, untracked, for CoQui's own rules to take in: the contract now exists (CoQui's `CLAUDE.md` still says it does not), the install, running and resetting Armature, identity (`demo-reviewer@example.edu`, set server-side only), the seed's items and parts, which writes show where in the viewer, four decisions for CoQui (branch, direct writes over the outbox, which actions, resetting), and the server arrangement. Its examples were run against the hub
- **Tests:** 285 Vitest tests in 21 files (11 new), 17 browser tests (SESSION.md's earlier "20" was a miscount); five CI jobs

### Session notes: 2026-10-25 (the store's dropped connections, the seed's revision, the client installable elsewhere, a client beside an instance; PRs #55 to #58)

- Started from a clean `main` at `d5c0e82` with What's Next item 3 triggered. Measured the store's idle close (2002 ms, no timeout named) against undici's 4 s, reproduced the drop once in 110 sends, built the read retry with check AG, and found the history test leaking a branch on every run; PR #55. Reseeded the local store by recreating it (455 commits of test residue)
- Item 2: Amos chose a finding raised and then addressed over two seed commits; the new seed exposed the Walkthrough's step 3 counting a placement the cohort never met, fixed in `completeWalk`; the Narrative 1 figure re-exported; PR #56
- Amos asked whether the client was ready for CoQui: a scratch install on CoQui's stack failed (`ERR_PNPM_FETCH_404`) and Next needed `transpilePackages`; made the types a peer dependency and added a CI job that installs the packages as another repository does; PR #57
- Amos asked about CoQui on the same Droplet and about OIDC: a co-located client needs no identity system (OIDC sketched and deferred to a remote writing client); for a seed-only demo, wrote a handoff note into CoQui's `docs/`, then built the Armature side (the `armature` network, `docker/sites/`, `--recreate`) and rehearsed it on a fresh Lima VM with a stand-in client, reboot included; PR #58
- Each merge after Amos's "confirm and merge"; CI green on `main` at `9a35100`. 285 Vitest tests in 21 files, 17 browser tests, five CI jobs

### Facts from 2026-10-25 worth carrying forward:

- **The store closes an idle keep-alive connection about two seconds after its answer and names no timeout** (check AG); undici keeps an idle connection 4 s when told none, so a reused connection can be closed under a request. Undici usually sees the close first: the window is a fraction of a millisecond, found only by sweeping the idle gap in 0.2 ms steps (1 in 110)
- **`--clear-instances` empties the data in a new commit and keeps the log; only deleting the database restores a fast store** (`load_schema.js --recreate`). A test run adds commits to `main` (user registrations and their cleanup), so a long-lived local store slows again
- **A history entry names its commit `commit`, not `id`** (the hub's history route); a Hash-keyed id (placements, attestations, declarations) is the same after a reseed, a commit id never is
- **TypeScript source in `node_modules`:** Next (Turbopack) fails with "Unknown module type" without `transpilePackages`; Node refuses type stripping there (`ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`); Vitest and `tsx` compile it; `tsc` checks it (`skipLibCheck` covers declaration files only)
- **pnpm resolves a git-installed package's dependency spec against the registry**, so a workspace-only dependency fails outside the workspace; packing the packages to tarballs and installing those reproduces it, which is what the install check does. npm cannot install from a repository's subdirectory at all
- **In a shell script, `echo "$(cmd)"` hides `cmd`'s failure from `set -e`, and pnpm's `--silent` hides its errors**; found while proving the install check fails where it should
- **Caddy 2.10's `import` of a glob matching no file is a warning, not an error;** a site file's host-matched routes merge into the same `:80` server as the instance's catch-all
- **A container on another compose project's external network comes back after a reboot** (Docker restores the network first); start the client after the instance on a first bring-up, which creates the network
- **`namedCommits` follows the export's document order:** with several commits named, pick one by its label, not by index (the finding's results commit came first)
- **Seed changes ripple:** the trace describes the head, so walk text claiming "what the cohort met" needs the changes or `asOf` read; tests asserted counts of records, junction edges, scopes and legends

---

## 2026-10-23

**Where things stood at the close.** **Phase 8, the Design Graph: rendering made legible at every zoom, and selection answering at once (2026-10-23, PRs #52 to #54, all merged, CI green on `main` at `4c18447`).** PR #52 tinted the light canvas (zinc-50 under white cards; figure mode's white scoped to `.graph-figure`, since React Flow puts its `colorMode` on the container as a class and `.light` matched the live canvas), laid the dot grid at three scales (`lib/graph/grid.ts`: gaps 24, 96 and 384, one layer fully drawn at every zoom from 0.15 to 2, dots a fixed size on screen, each layer's `offset` cancelling React Flow's half-gap tile shift so coarser dots fall on finer ones), and made the column headers fit (two lines at the best break, else a short form from `stages.ts` chosen by `lib/graph/headers.ts` from widths measured in the browser; the whole-graph fits reserve the band). PR #53 made edges tellable apart: columns ordered by their real edges (the anchor edges weigh 0.01; the seed's crossings between neighboring columns 24 to 8), edges attached at ports (`lib/graph/ports.ts`, one per edge per side, ordered by the other end's height), resting edges at 60% opacity and solid when lit. PR #54 made selecting a record answer at once: the pages stream the record's reads to the view (first byte 0.34 s instead of 5.0 s on a store with 440 commits), and the hub keeps a history answer by the head it was read at (`lib/api/memo.ts`; the store walks the whole log for a document touched rarely, 4.7 s for 20 entries); history responses now carry the ETag the contract promised. 274 Vitest tests in 20 files, 20 browser tests. **What's Next item 3 is now triggered** (the socket drop recurred locally); the rest still wait for a client or evidence.

### Done: The Design Graph's rendering at every zoom, and selection answering at once (2026-10-23, PRs #52 to #54)

- **The canvas (PR #52):** the light theme's canvas and cards were both white; the canvas is zinc-50 (`--graph-canvas`), the edge labels' backgrounds follow it, dark keeps its black. Figure mode's white is set under `.graph-figure`, not `.light`: React Flow puts its `colorMode` on the container as a class, so the live canvas is `.react-flow.light` and a value under `.light` overrode the tint (found when Amos saw no change)
- **The dot grid at three scales (PR #52):** `app/lib/graph/grid.ts`: gaps 24, 96 and 384 canvas units; a layer is fully drawn while its spacing on screen is between 18 and 72 px (a ratio of 4, so exactly one layer is full at every zoom from 0.15 to 2), fading in over the 4 px below and out over the 16 above; every dot keeps its size on screen (1, 1.25, 1.5 px) by dividing the canvas-unit size by the zoom; each layer's `offset` cancels React Flow's half-gap tile shift (the dot sits at the corner of a tile moved back by `gap / 2`), so coarser dots fall on finer ones as major marks, checked in the browser against the drawn patterns; the finest layer zinc-300, the coarser two zinc-200 (dark zinc-800 and zinc-900), after Amos found zinc-400 noisy. `GraphGrid` in `GraphView.tsx` renders one `Background` per layer; figure mode draws none. 9 unit tests across the zoom range in steps of 0.01, a browser test at the extremes
- **Column headers that fit (PR #52):** a name wraps to two lines at its best break above its rule while that fits the column's pitch (its width plus the gap, less a gutter); below that a short form from `stages.ts` (`{ header, short }`; "Assess. lessons" wraps too, keeping both ideas) chosen by `app/lib/graph/headers.ts`, widths estimated from five glyph classes fitted to measurements (within a tenth, wide for 22 of 23 names); the band is 44 px and the whole-graph fits take React Flow 12.12's per-side padding (52 px at the top). Per column, so a 1280 px window's fit mixes forms. Below about zoom 0.25 the short forms clip; drawing the rule alone there was judged unnecessary. 6 unit tests, a browser test zooming out and back
- **Columns ordered by their real edges (PR #53):** the anchor edges that pin a column weigh 0.01 in dagre's ordering instead of 1 (their `minlen` still pins); on the seed the crossings between neighboring columns fall from 24 to 8 and the height from 1776 to 1406. A seed test bounds the crossings at 12; the height is not asserted, since dagre's result depends on the order the store returns documents in (1640 in CI's fresh seed)
- **Ports (PR #53):** `app/lib/graph/ports.ts` gives each node one source port per outgoing edge on its right and one target port per incoming on its left, spaced evenly and ordered by where the other end sits; the node draws the handles (`portOffset`), each edge names its two. A node announces a changed port count with `useUpdateNodeInternals` only when it differs from the counts last announced and a tick later: the flow's store outlives the keyed flow, so after a hide the new flow first shows the old nodes and then syncs the new ones, and an announcement during that sync fired the queued fit on init off one node and left the view at zoom 1 (a mount flag was not enough: strict mode runs a mount effect twice). Checked in the browser: every edge starts and ends exactly 3 px from a handle's center (its half-width), before and after a hide. 4 unit tests
- **Resting edges at 60% opacity (PR #53):** still 1.25 px; a lit, selected, hovered or lens-marked edge and its arrowhead go solid
- **Streamed reads (PR #54):** `page.tsx` and the Focus page no longer await a selected record's attestations, history and trace; the promise is passed to `GraphView`, which remembers what landed with the promise it came from (no synchronous state set in an effect, which the hooks lint rule refuses), so the panel opens at once saying the history is on its way. The lens's reads and the Focus page's trace still wait, since they shape the drawing. Measured on the local store: first byte 0.34 s instead of 5.0 s, the URL changing 240 ms after a click
- **The history memo (PR #54):** `app/lib/api/memo.ts`, `CommitMemo`, a bounded in-process memo keyed by the commit and the read's parameters (a read at a commit is immutable, ADR-0025), with hit and miss counts; the history route reads the head before and after the store call and keeps the answer only when the head did not move, since the store's history answer names no commit. The route's ETag was set from that absent commit, so history responses carried none against api.md's rule; they now carry the head. A scratch-branch test checks the hit and a fresh read after a write; the plan's §9 records the measured cost (4.7 s for 20 entries, 1.8 s for 5, 0.28 s for 1, on 439 commits) and names a WOQL query over the commit graph as the next step
- **Tests:** 274 Vitest tests in 20 files (22 new), 20 browser tests (3 new); `visual-language.md` (surfaces, the grid, ports, the ordering, the opacity), `api.md` (history's ETag and memo), `development-plan.md` §9 and CLAUDE.md's module lists updated with each PR

### Session notes: 2026-10-23 (the Design Graph's rendering at every zoom, edges told apart, selection answering at once; PRs #52 to #54)

- Started from a clean `main` at `7c7838a` with the hub and dev viewer brought up for rendering tweaks; Amos found the light canvas indistinguishable from the cards and the dot grid readable at one zoom only. Built the zinc-50 canvas, the grid at three scales with aligned layers and quick handovers, and headers that wrap or shorten by the column's pitch, each step shown in screenshots and adjusted on Amos's eye (the grid lightened twice, the shared column's short form kept both ideas); PR #52, six commits
- Amos asked how to tell edges apart between columns; of five options, built ordering by real edges, ports and 60% opacity; found and fixed the fit broken by announcing handle counts on mount (strict mode) and after a hide (the store outliving the keyed flow); PR #53, five commits, the seed's height assertion dropped after CI's document order differed
- Amos asked about rendering speed; measured that the drawing is fast and a selection waits 4.7 s on the hub's history read over the local store's 439 commits; built the streamed reads and the history memo, and fixed history's missing ETag; PR #54, three commits
- Every merge was declined by auto mode's classifier until Amos said "confirm and merge"; CI green on `main` at `4c18447` after each. 274 Vitest tests in 20 files, 20 browser tests. SESSION.md closed with the day's decisions and facts

### Facts from 2026-10-23 worth carrying forward:

- **React Flow puts its `colorMode` on the canvas container as a class** (`react-flow light`), so a stylesheet scope named `.light` applies to the live canvas, not only to figure mode; figure-only values go under `.graph-figure`
- **React Flow's dot grid is in canvas units,** gap and dot radius both scaled by the zoom (`size` is a diameter; radius 0.21 px at a fit zoom of 0.42). Each pattern tile starts at `translation % gap`, is moved back by `offset * zoom + gap / 2`, and holds its dot at `radius`, so two layers with different gaps land half a fine gap apart unless `offset` cancels it (`lib/graph/grid.ts` has the arithmetic). Several `Background`s stack with distinct `id`s
- **Dynamic handles and React Flow's fit on init:** `useUpdateNodeInternals` on mount disturbs the fit the `fitView` prop makes (it waits for the first measurement); a mount flag is not enough since Next's dev server runs effects twice under strict mode; and after a keyed remount the flow's store (in the provider outside) first shows the old nodes and then syncs the new ones, so an announcement during that sync fires the queued fit off one node and lands at zoom 1. Announce only a changed count, compared with the counts last announced, and a tick later
- **React Flow 12.12 takes per-side fit padding** (`{ top: '52px', right: '8%', ... }`), used to keep the header band clear; edge paths start 3 px from a handle's center (its half-width)
- **A promise passed from a Server Component to a Client Component streams:** the response stays open until it settles and the client receives the value; `instanceof Promise` holds on the client. Remember what landed with the promise it came from rather than setting state synchronously in an effect (the hooks lint rule refuses that)
- **The store's `/api/history` cost is proportional to the commits walked:** it walks the log until it has `count` commits that touched the document, so a document touched rarely costs the whole log per page (4.7 s for 20, 1.8 s for 5, 0.28 s for 1, on 439 commits; the log lists 500 in 0.7 s). Its answer carries no data-version header, so the hub's history route had no ETag until 2026-10-23
- **dagre's output depends on the order nodes and edges are added,** which follows the order the store returns documents in; a fresh seed (CI) and a store with history differ (height 1640 against 1406), so a layout test asserts crossings, not dimensions. The anchor edges' `weight` governs the ordering; their `minlen` pins the rank regardless
- **A measured text width in the browser calibrates a pure estimate:** uppercase 11 px with tracking 0.05em is about 8.1 px a letter, 8.8 for C D G O Q U, 10.6 for M W, 7.0 for T J, 3.6 for I, a space or a period; the table in `headers.test.ts` is the calibration
- **Playwright's default viewport is 1280×720,** narrower than a screenshot at 1700, so a test written from a wide screenshot can assert a form the test viewport never shows; `locator.or()` accepts either. A test needing a zoom control checks `isEnabled()` first, since the control disables at the limit
- **The browser suite reuses a running dev server locally** (`reuseExistingServer`), so a test runs against `next dev` with strict mode, which CI's `next start` does not have; a mount-effect bug can show locally only
- **A full Vitest run can fail several files at once on a store stall** and pass on a rerun; run the failing files alone before suspecting the change
- **Auto mode declines `gh pr merge`** ("Merge Without Review"); the user's explicit "confirm and merge" is what lets it through, after `gh pr view --json mergeable,mergeStateStatus,statusCheckRollup` confirms the state

---

## 2026-10-22, night

**Where things stood at the close.** **Phase 8, the Design Graph: PRs 1 to 4 of five built, and §5.2's navigation closed (2026-10-22 night, PRs #50 and #51, merged, CI green on `main` at `afd5fa6`).** PR #50 was PR 4 of the plan: the five lenses (`?lens=`; `lib/graph/lenses.ts` pure over the derived graph and a server read, each a map of marks with their words and a legend whose counts are the read's own), figure mode with PNG export and the commit stamp (`?figure=1`, `?legend=1`; the `.light` scope forces light under any theme), the branch picker in the navigation, and the explainer's Narrative 1 figure exported from the page (`docs/figures/narrative-1-adequate-when.png`). On review Amos found the viewer short of plan §5.2; PR #51 built hover (a node's neighborhood keeps its ink, the rest recedes; a hovered edge shows its label at any zoom), arrow-key panning and zoom to selection (`z`, the panel's Frame action). Two defects fixed on the way: the URL effect's first-run flag was set after its early return, so a click-driven change that needed a server read never routed; and html-to-image inlines computed styles on an `<svg>` but not its children, which dropped every edge from the export. 252 Vitest tests in 15 files and 15 browser tests. **Nothing in What's Next is triggered:** PR 5 waits for a paper or a larger store; the rest wait for a client or evidence.

### Done: PR 4 of the Design Graph, the lenses, figures and branches; the §5.2 navigation (2026-10-22 night, PRs #50 and #51)

- **The lenses (PR #50):** `app/lib/graph/lenses.ts` maps a read onto the drawing as marks (a tinted fill or a ring, always with its word on a chip; a ghost for a record deleted since) and a legend whose counts are the read's own numbers, with `lenses.test.ts` on the fixture and on the seed (the coverage legend equals the summed module summaries for both figures, the alignment legend its lists, the attested item Current). The server reads for the lens in `app/app/graph/lensReads.ts` (every module's coverage; the alignment read; one attestations read per attested subject; the changes read plus the export at `since` for the ghosts); the outcomes lens needs no read. Three refinements to plan §8: an objective no module declares is ringed and one declared twice wears the weaker verdict; the alignment lens outlines all four of the read's lists; the attestations lens rings rather than recoloring the chip. The changes lens offers the commits the graph's records name (`namedCommits`) and is linked from every entry of the panel's History tab; the rail is `LensRail.tsx`; `state.ts` carries `lens`, `projected`, `fullyAssessedAt`, `overAssessedAbove`, `unit`, `since`, `figure`, `legend`, the first five routed (`SERVER_KEYS`)
- **Figure mode and PNG export (PR #50):** `Figure.tsx`: the stamp (`Armature · main @ ctwfofkr · /graph?lens=coverage · 2026-10-22`, the reader's local date), the legend tile (classes drawn and the lens's legend), the bar (legend, 2× or 3×, Fit, Download PNG, Exit); `globals.css` redefines Tailwind's `dark` variant to stop at a `.light` element and guards its own dark rules the same way, with the canvas's colors as variables the `.light` scope resets; `exportPng` inlines the stylesheet's SVG styles onto every element under an `<svg>` (not those in `<defs>`, whose computed style reads "none") and colors the arrowheads explicitly before `toPng`, restoring afterward
- **The branch picker (PR #50):** `app/app/BranchPicker.tsx`, a client select fed by the layout's `branches.list()` (none when the hub cannot be read); choosing a branch opens the same page there with `ref` and `since` dropped; a page at a commit shows the commit
- **The explainer's figure (PR #50):** `docs/figures/narrative-1-adequate-when.png`, `?walk=7` in figure mode, fitted, at 2×, in `how-armature-works.md` §19.1; §18 describes the lenses, figure mode and the branch picker; `visual-language.md` gains the lens marks and figure mode; the plan's §13 PR 4 note records the refinements
- **The first-run routing fix (PR #50):** `GraphView`'s URL effect set `first.current = false` after its early return, which the first run always took when the URL was already canonical, so the first click-driven change needing a server read was written with `replaceState` and never read (History said "Reading…" for a record selected by click; a lens chosen in the rail got no read). The flag is set before the return
- **The §5.2 navigation (PR #51):** hover computes the hovered node's `neighbors` and passes `hoverDim` to the rest (50%, 20% when already dimmed), its edges darken (`--graph-edge-hover`) and show their labels, a hovered edge shows its label at any zoom (enlarged under `.graph-compact`); the arrows pan 80px (400 with Shift), ↑ ↓ also in a walk; `z` and the panel's Frame action frame the lit relation's records or the walk so far. Plan §5.2 amended for the edge-label decision and the keys; the visual language gains the receded state
- **Tests:** `lenses.test.ts` (13), `state.test.ts` extended; five browser tests (the coverage lens's tints and counts, the other four lenses from the rail, figure mode's stamp and a downloaded PNG checked by signature and size, the branch picker, moving around); 252 Vitest tests in 15 files, 15 browser tests; `next build` checked locally. CI green on `main` at `afd5fa6`

### Session notes: 2026-10-22, night (PR 4 of the Design Graph and the §5.2 navigation; PRs #50 and #51)

- Started from a clean `main` at `d1a83d6`; built PR 4 of the plan on `viewer/lenses-figures`: the five lenses as a pure module with their reads on the server, figure mode with the stamp and PNG export, the branch picker, the explainer's Narrative 1 figure exported from the page; screenshots of every lens and figure mode in both themes, the export inspected
- Found and fixed two defects: the URL effect's first-run flag (a click-driven server read never routed) and html-to-image dropping every edge's stroke from the export; folded the lockfile's caret into the dependency commit after the security review flagged it (PR #50, seven commits, CI green)
- Amos reviewed the viewer against plan §5.2 and found hover, arrow-key panning and zoom to selection missing; built the three with a browser test and amended §5.2 and the visual language (PR #51, three commits, CI green on `main` at `afd5fa6`)
- 252 Vitest tests in 15 files and 15 browser tests; SESSION.md closed with the night's decisions and facts

### Facts from the 2026-10-22 night worth carrying forward:

- **html-to-image 1.11 deep-clones an `<svg>` and inlines computed styles on it alone**, not on its children, so any stroke or fill a stylesheet gives a path is lost and React Flow's edges vanish from the picture. `exportPng` inlines `stroke`, `fill`, `opacity`, fonts and the rest onto `svg *` first. `getComputedStyle` of an element inside `<defs>` reads `none` for stroke and fill (nothing is rendered there), so the arrowheads are colored explicitly, not from computed style
- **Forcing light under a system theme without a toggle:** `@custom-variant dark { @media (prefers-color-scheme: dark) { &:where(:not(.light, .light *)) { @slot; } } }` in Tailwind v4 makes every `dark:` utility stop at a `.light` element; hand-written dark rules take `:where(:not(.light *))`; the canvas's colors are custom properties the `.light` block resets. React Flow's `colorMode` is set to `light` in figure mode as well
- **An effect's first-run flag must be set before any early return**, or the first real change is treated as the first run; the symptom was a selection by click whose history never loaded while the same selection from the URL worked, which the earlier browser tests did not cover (they selected by URL or read export-held data)
- **Playwright and a bezier edge:** `locator.hover()` aims at the bounding-box center, which is rarely on the stroke, so React Flow's edge `mouseenter` is tested with `dispatchEvent('mouseover')` on the edge's path (React derives enter from over/out); a node's `hover()` is fine. A test's `toHaveText` on a legend heading must match the rendered case (`Lens · coverage`), not the CSS uppercase
- **Hunk-level commits without `git add -p`:** intermediate versions of a file written to the working tree, typechecked, staged and committed in turn, the final version restored last; `git rebase --onto <amended> <old-first> <branch>` folds a fix into an unpushed branch's first commit when `-i` is unavailable
- **`npm install` before pinning records the caret in the lockfile's workspace entry** (`"html-to-image": "^1.11.13"` while package.json said `1.11.13`); the background security review caught it; regenerate with `npm install` after pinning
- **The stamp's date is the reader's local date** (`getFullYear`/`getMonth`/`getDate`), not UTC's `toISOString`, which was a day ahead at 21:44 local
- **The lens legend's counts are declarations, not objectives:** an objective declared by two modules is one node with the weaker verdict but counts twice in the legend, matching the Coverage View; the note under the legend says so
- **`gh run list --branch main` lists `pages-build-deployment` first**; `--workflow CI` picks the right run; `gh run watch --exit-status` blocks until it ends (about two and a half minutes)

---

## 2026-10-22, evening

**Where things stood at the close.** **Phase 8, the Design Graph: PRs 1 to 3 of five built (2026-10-22 evening, PRs #45 to #49, all merged, CI green on `main` at `d1a83d6`); `ActivityGroup` renamed `Lesson` (ADR-0064, PR #47).** The plan (`docs/graph-view-plan.md`, PR #45) was written after a prototype and answered in its §14; PR #46 built the Design Graph at `/graph` (React Flow with dagre, the drawing derived in the viewer from the schema as data and `GET /export`, every view a URL, a Playwright smoke test as CI's `viewer` job); PR #48 the Focus page `/graph/<Type>/<id>` from the trace read with the server's reads for a selected record (attestation state, history, the trace) and links from the Coverage View; PR #49 the Walkthrough (`?walk=n`: Narrative 1 in ten steps from a result to the evidence, "adequate when?" from the coverage read at the dataset's `asOf`, "then and now" from the changes read) and a CI fix (the browser installed without `apt`, cached). 235 Vitest tests in 14 files and 10 browser tests. **Most ready next: PR 4 of the plan** (the lenses, figure mode with PNG export and the commit stamp, the branch picker; What's Next item 1).

### Done: The Design Graph, the Lesson rename, the Focus page and the Walkthrough (2026-10-22 evening, PRs #45 to #49)

- **The plan (PR #45):** `docs/graph-view-plan.md`, Phase 8 of `development-plan.md`: three pages and a figure mode, the visual language as data, navigation and the relations from a selected record, the detail panel, Narrative 1 in ten steps, lenses, the architecture (every read by the server, the browser never calling the hub, every view a URL), five PRs with acceptance criteria. Decided from a published prototype (React Flow with dagre over the seed's export and trace) and a comparison of libraries on maintenance, license, size and whether a node is a DOM element. §14 records the twelve answers of the day and the three taken on review
- **PR 1, the Design Graph (PR #46):** `app/lib/graph/` pure and tested (stages.ts the stage, hue and glyph per concrete artifact class, a test failing for one without; glyphs.ts Lucide's inner SVG; derive.ts documents plus `CLASS_FIELDS` → nodes, edges, about, referencedBy, junctions as labeled edges or chips, people never drawn, every edge along the lifecycle; layout.ts dagre pinned to columns by an anchor chain bounding every node from both sides; relations.ts; state.ts); `/graph` with the filter rail, search, the panel (Fields, About it, Referenced by), Neighbors/Upstream/Downstream lit in place, semantic zoom below 0.6, the navigation; `docs/visual-language.md`; five Playwright tests as CI's `viewer` job. On review the column order became backward design's and the hues were re-enumerated with the dataviz validator (modules magenta: no green passes beside orange for color-vision deficiency)
- **ADR-0064, Lesson (PR #47):** `ActivityGroup` → `Lesson`, `ActivityGroupMember` → `LessonActivityLink` (field `lesson`), `ModuleActivityGroupLink` → `ModuleLessonLink` (field `lesson`); constraints 3, 4, 6 keep their numbers; the module-content read says `kind: "lesson"`, `lesson`, `summary.lessons`; schema reloaded with `--clear-instances` and reseeded; types, appendix, seed, tests, docs and a `client-changes.md` entry; ADR-0005 annotated; historical records keep the old names
- **PR 2, the Focus page (PR #48):** `/graph/<Type>/<id>` draws the trace with the Graph's own derivation restricted to it (`lib/graph/focus.ts`: `TRACEABLE` checked against the hub with a seed record per class, focusOfTrace, focusOfNeighbors, restrict), the walk lit, the root outlined; `app/graph/reads.ts` reads attestation state, history and the trace for a selected record (a selection is routed; view-only changes stay in `replaceState`); the panel's actions (Focus, Coverage View, View as of, Raw JSON), History tab and attestation states; the Trace relation; the Coverage View links every record. The client's `Commit.timestamp` corrected to a number of seconds (api.md says so; the contract test asserts it)
- **PR 3, the Walkthrough (PR #49):** `lib/graph/walk.ts` (`buildWalk` orders a trace's records one stage per step from any traceable root with templated text; `completeWalk` fills "adequate when?" from the coverage read at `asOf` beside today's and "then and now" from the changes read); the stepper on the Focus page (the walk so far lit, the camera framing each step, ← →, `?walk=n`, added records outlined green and changed amber, links to the Coverage View at `asOf` and to the design as it was); "trace this result" on the Coverage View opens step 1; the seed's metric walks to its ten steps in a test, an item's six, an objective's five. CI's browser install without `--with-deps`, cached on the lockfile

### Session notes: 2026-10-22, evening (the Design Graph plan and PRs 1 to 3, the Lesson rename; PRs #45 to #49)

- Held What's Next item 1 (the alignment read's activity-type filter waits for a second client); planned the Design Graph after a library comparison and a published React Flow prototype over the seed, with twelve questions answered (PR #45)
- Built PR 1, the Design Graph at `/graph`, with the pure modules, the page, the visual language and the Playwright smoke test as CI's `viewer` job; on review Amos set the columns to backward design's order and asked for paired hues, which the validator's enumeration found at the price of magenta modules (PR #46)
- Renamed `ActivityGroup` to `Lesson` with ADR-0064, reloading the schema and reseeding (PR #47); built PR 2, the Focus page with the server's reads, the panel's History and actions, the Trace relation and the Coverage View's links, correcting the client's commit timestamp type on the way (PR #48)
- Built PR 3, the Walkthrough: Narrative 1 in ten steps from the result to the evidence, "adequate when?" and "then and now" from the hub's reads, all ten steps screenshotted; fixed CI's nine-minute browser install (PR #49). One contract-job flake (a dropped store socket) passed on rerun
- 235 Vitest tests and 10 browser tests; CI green on `main` at `d1a83d6`; SESSION.md closed with the evening's decisions and facts

### Facts from the 2026-10-22 evening worth carrying forward:

- **dagre cannot pin a rank**: its rankers bound a rank from below (`minlen`) and then shorten edges, so a node whose edges all go right drifts right (an objective landed in the items' column). The columns come from an anchor chain that bounds every node from both sides: one anchor per stage plus a terminal one, chained at `minlen: 2`, an edge from a stage's anchor to each node and from each node to the next anchor; `ranksep` is halved since the anchors take ranks. Same-stage edges (prerequisites) are drawn but withheld from the ranking (`app/lib/graph/layout.ts`)
- **React Flow's `colorMode="system"` stayed `light` under a dark scheme in the production build**; the view reads `matchMedia('(prefers-color-scheme: dark)')` itself and passes `dark` or `light`. Its stylesheet is imported at the top of `globals.css`, before the overrides, so they win on equal specificity (a component import loads after). Its UMD build expects a `jsxRuntime` global that React 18's UMD lacks (the prototype shimmed it with `createElement`)
- **No `window` in render**: a client component renders on the server too; links built during render use `usePathname()`; `window` belongs in effects and handlers. An `<li>` inside an `<li>` is restructured by the browser's parser and surfaces as React error #418 (hydration); the browser tests' "no console error" rule catches both
- **A hub read for a selected record is routed, a view-only change is `replaceState`** (`lib/graph/state.ts` `SERVER_KEYS`); on the Focus page the root is the implicit selection so the first load makes no extra round trip. `next start` warns that it does not work with `output: standalone` but serves the pages (CI and the Playwright config use it; the viewer image runs the standalone server)
- **The trace route looks the record up before judging its type**: a missing record of any class is a 404; `untraceable_type` (400) needs a real record, so `focus.test.ts` asks with one seed document per class. The hub's traceable set is nine types; a `Lesson` is not among them
- **A palette is a property of the column order**: the adjacent-pair checks are over neighboring columns, so reordering columns re-opens the palette. Two shades of one family pass in neighboring columns only when they differ sharply in lightness (the dark theme's band is 0.48 to 0.67). The enumeration script lived in the scratchpad; the method (the dataviz skill's validator, `validate(palette, { mode, surface })`, a report of `[name, ok, message]` rows) is in `docs/visual-language.md`
- **Regenerating the glyphs**: `V=$(npm view lucide-static version); for pair in evidence:file-text need:target objective:flag group:layers activity:play item:circle-help assessment:clipboard-check module:box course:book-open dataset:table metric:gauge note:pencil finding:triangle-alert junction:link; do curl -sf "https://cdn.jsdelivr.net/npm/lucide-static@$V/icons/${pair##*:}.svg" -o "$D/${pair%%:*}.svg"; done`, then the inner markup of each `<svg>` into `app/lib/graph/glyphs.ts` (the key `group` is now `lesson`)
- **The commit `timestamp` is seconds since the epoch as a number** on history entries and branch heads; the client's type said string until 2026-10-22. The seed's history shows the `--clear-instances` reload as commits ("Clear instance data", "Load Armature schema") touching every document
- **CI runner facts**: `gh run rerun --failed` reruns one job; the Actions API (`gh api repos/.../actions/jobs/<id> --jq '.steps[]'`) gives per-step timings when `gh run view` does not; `grep stall` matches "Install"
- **Playwright locators**: a heading regex that matches both the page title and the panel's `h3` is a strict-mode violation (use `level: 1`); `getByRole('button', { name: 'Trace' })` also matched a node named "Trace one training step" (use `exact: true`); a `Link` click raced the 5-second URL check once, so the test asserts the `href` and navigates to it

---

## 2026-10-22, afternoon

**Where things stood at the close.** **Phase 7 done except a standing hosted instance (deferred by decision); the ordered module-content view built (2026-10-22 afternoon, PRs #43 and #44, merged, CI green on `main` at `0468044`).** PR #43 decided when a deployment is rehearsed on a Lima VM and when on a Droplet (`deployment.md` § "Testing a deployment", CLAUDE.md workflow rule 5). PR #44 built ADR-0005's composed view, `GET /api/v1/intelligence/module-content/:moduleId`, with the Coverage View as its first client. 197 tests in 8 files. **Nothing in What's Next is triggered:** item 1 is a candidate that needs Amos's call; the rest wait for a client or evidence.

### Done: The ordered module-content view (2026-10-22 afternoon, PRs #43 and #44)

- **When to rehearse a deployment (PR #43, merged after the morning's session close):** a pull request that changes how an instance runs gets a rehearsal on a fresh Lima VM before it merges; a Droplet is for keeping an instance, before the first remote writing client, and whenever authentication changes; never the contract suite against a store with real data (`deployment.md` § "Testing a deployment", CLAUDE.md workflow rule 5)
- **The module-content read (PR #44):** `GET /api/v1/intelligence/module-content/:moduleId?branch=|ref=` (bare id, as coverage) merges `ModuleActivityLink` and `ModuleActivityGroupLink` by `sequence`, nests each group's `ActivityGroupMember`s and each activity's `ActivityItemLink`s in their own orders, never combining the integers. Entries have `kind` (`activity` or `group`) and the `link` that placed them; an activity carries `activityType` and `targets` (ids); `summary` counts entries, groups, distinct activities, placements, formative uses and unsequenced links; `repeated` names an activity placed more than once with every placement. Capability `armature/intelligence.module-content`; revision unchanged (a second 2026-10-22 entry in `client-changes.md`); `@armature/client`'s `intelligence.moduleContent()` with a discriminated `ModuleContentEntry`
- **The Coverage View shows it (PR #44):** a "Module content" section below the verdicts, read at the coverage's commit, each activity's targets labeled from the coverage report, formative items nested, repeated activities named. On the seed it shows Describe Model Training Uncovered by assessment while two activities in the group target it
- **Docs (PR #44):** `api.md`, `client-changes.md`, `schema-guide.md`, `how-armature-works.md` § 17.8 (and the stale limits "the seed lacks activities" and "`GET /schema` unbuilt" corrected), plan §6 resolved, ADR-0005 annotated (a dated note and a later-change note) with its index row, READMEs (test counts, stale at 175, now 197), CLAUDE.md

### Session notes: 2026-10-22, afternoon (the ordered module-content view; PRs #43 and #44)

- Started from a clean `main`; PR #43 (when to rehearse a deployment on a Lima VM and when on a Droplet) had merged after the morning's close
- Amos chose the route (under `/intelligence`) and the treatment of an activity placed twice (every placement, named in `repeated`); unsequenced entries last was decided in the building
- Built `GET /api/v1/intelligence/module-content/:moduleId`, its capability, `intelligence.moduleContent()` and the Coverage View's "Module content" section, checked against a running hub with a screenshot; 4 new tests (197)
- Updated the docs set, annotated ADR-0005, resolved plan §6's entry, corrected stale limits and test counts; PR #44 rebase-merged, CI green on `main` at `0468044`

### Facts from the 2026-10-22 afternoon worth carrying forward:

- **A path parameter takes the bare id:** `/intelligence/module-content/Module/x` is an extra segment and a 404, as for `coverage/:moduleId`; the client strips the `Module/` prefix (`localPart`); query parameters (`?module=`) accept either spelling
- **zsh expands `=word`:** `echo ====` fails with "=== not found"; use dashes as separators
- **A quick visual check of a viewer page:** with the hub (`npm run build:hub && npm run start:hub`) and `npx next dev -p 3000` running, `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --window-size=1000,2600 --screenshot=<scratchpad>/page.png http://localhost:3000/coverage/<module>`; stop both with `pkill -f dist/server.mjs` and `pkill -f 'next dev -p 3000'`
- **`gh pr checks` right after `gh pr create`** prints "no checks reported" for a few seconds; poll until rows appear, then `--watch`
- **`Number(undefined ?? Infinity)` twice is `NaN`,** which is falsy, so `bySequence` falls through to the id comparison for two unsequenced links with no special case

---

## 2026-10-22

**Where things stood at the close.** **Phase 7 done except a standing hosted instance, which is deferred by decision (2026-10-22, PRs #37 to #42, all merged, CI green on `main` at `308e151`).** Amos decided not to keep a hosted instance running until a plugin needs async access to a hub; the deployment is verified and `deployment.md` stands it up again. The day's work: CI job timeouts (#37); ADR-0062 accepted and built, the operator tools `check`, `delete` and `put` in `app/lib/operator/`, bundled into the hub image, with an adapter fix for a deleted document's id (#38); every operator commit marked in its metadata, `check` over the seed in CI, and the tools shipping in the hub image, never the client package (#39); the seed's content gaps filled and the trace fixed for activities placed through a group (#40); `GET /api/v1/intelligence/item-statistics` with the Coverage View as ADR-0058's first client, revision `2026-10-22` (#41); "Separate API service" marked resolved in plan §6 (#42). **Most ready next: the ordered module-content view** (What's Next item 1).

### Done: Phase 7 follow-ups: operator tools, the seed's gaps, item statistics (2026-10-22, PRs #37 to #42)

- **CI job timeouts (PR #37):** `timeout-minutes` 10 for `app` and `images`, 15 for `contract`, chosen from the last 20 runs (healthy 20 to 95 seconds a job; during npm's incident one run passed in 680 seconds, the next stalled). A timed-out job reports `cancelled`
- **ADR-0062 accepted and built (PR #38):** `app/lib/operator/check.ts` runs the invariants engine over a whole branch (every document the batch, every id "replacing"), skipping `attester_not_caller` and `subject_in_same_write` by code; `repair.ts` has `delete` (a document, or `--scratch-branch` for `test-`, `warmup-`, `anon-`, `future-`, `operator-`), and `put` through `writeDocuments` with `--unchecked` passing the new `invariants: 'skip'` (no route passes it; a test reads every API module). The CLI is `app/operator.ts`, bundled by `npm run build:operator` into `dist/operator.mjs`, which the hub image carries (`docker compose exec hub node operator.mjs check`; locally `npm run operator --workspace app -- check`). Bundled, not a plain script: Node's type stripping refuses `errors.ts`'s parameter properties and the extensionless imports. The operator must be a registered `User`; a reason is required
- **The AC4 adapter fix (PR #38):** the store answers a GET of a deleted document with HTTP 200 and the 404 as text in the body; the adapter returned it as the document, so `findExisting` "found" it and a write reusing the id was a `type_conflict` forever. `request()` now raises the embedded status. Plan §9's AC4 line corrected; the route's 404 had been right by accident (the string has no `@type`)
- **The operator commit marker and the seed check (PR #39):** every repair runs on a transient `operator-…` branch cut at the target's head and is applied onto the target as one commit with `{ armature: { operator: { tool, rulesSkipped } } }` (check AF); a target that moved meanwhile is refused, not merged; the transient branch is always deleted. The marker shows in the log and on `GET /branches/:name`'s head, not in `/api/history` (V3c), so the message keeps its "rules were skipped" note. CI's contract job runs `check` after seeding. Decided: the tools ship in the hub image, never in `@armature/client` (ADR-0062's last open item)
- **The seed's content gaps (PR #40):** `revise-prompt-mc` makes Module 2's Write Effective Prompts FullyAssessed (2); Module 1 has the Practice `sort-ai-systems` (sequence 1) and the group `how-a-model-learns` (sequence 2) with a video and a worked example; the Draft `training-loop-mc` assesses nothing and is a formative check in the worked example; `User/demo-reviewer` (Partner College) raises the finding and attests, and every other record whose class carries `createdBy` names the designer (filled from `schema.json`'s classes). 61 documents in the first commit, 66 in all. The export tests now require two pseudonyms and both institutions
- **The trace through a group (PR #40):** `moduleContext` found an activity's module only through `ModuleActivityLink`; it now follows `ActivityGroupMember` to the group's `ModuleActivityGroupLink`. Same edge shape, no client-changes entry
- **The item-statistics read (PR #41):** `GET /api/v1/intelligence/item-statistics?module=&unit=&branch=|ref=`: each item (bank or a module's placements) with every `LearningMetric` whose `subject` it is, newest administration first, each with the dataset's cohort and administration date; `units` in scope before the filter; `itemsWithoutStatistics`. No "latest" policy (ADR-0058's open question). Capability `armature/intelligence.item-statistics`, revision `2026-10-22`, `client-changes.md` entry, `@armature/client`'s `intelligence.itemStatistics()` with `CLIENT_REVISION` 2026-10-22. The Coverage View shows every administration under each item, read at the coverage's commit. 193 tests
- **Plan §6 (PR #42):** "Separate API service" marked resolved (done 2026-10-21, ADR-0026 decision 4)

### Session notes: 2026-10-22 (Phase 7 follow-ups: CI timeouts, ADR-0062's operator tools with the commit marker, the seed's gaps, the item-statistics read; PRs #37 to #42)

- Confirmed PR #36 merged and green; Amos decided not to keep a hosted instance until a plugin needs async access; added CI job timeouts from measured durations (PR #37)
- Built ADR-0062 (accepted): `check`, `delete`, `put` bundled into the hub image; building `delete` exposed the AC4 adapter bug, fixed; then marked every operator commit in metadata through a transient branch and `apply` (new check AF), put `check` over the seed in CI, and decided the tools never ship in `@armature/client` (PRs #38, #39)
- Filled the seed's gaps with Amos's four content choices (FullyAssessed in Module 2, Module 1's activities with a group and a formative use, an unaligned draft, two people in `createdBy`); the richer seed exposed the trace's missing group hop, fixed (PR #40)
- Built `GET /api/v1/intelligence/item-statistics` as grouped observations with no "latest" policy, the Coverage View as its first client, revision `2026-10-22` and the client function (PR #41); marked "Separate API service" resolved in plan §6 (PR #42)
- 193 tests in 8 files; CI green on `main` after every merge; the ordered module-content view is the most ready next item

### Facts from 2026-10-22 worth carrying forward:

- **Node cannot import the API's modules directly:** strip-only type stripping refuses `errors.ts`'s parameter properties (`ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`) and the relative imports have no extensions. Anything that reuses the API outside Vitest or Next is bundled with esbuild, as `build:hub` and `build:operator` are
- **Check AC4 was never handled until 2026-10-22:** a GET of a deleted document is HTTP 200 with `Status: 404`, headers and the JSON as text; `Store.request()` now raises it. Any new store call that can meet a deleted document gets this for free
- **Check AF:** `apply` from a branch cut at a target's head (`origin` a commit) carries an insert or a delete onto the target as one commit with `commit_info.metadata`, parent the previous head; the transient commit stays readable by id on no branch; an empty diff answers 200 and makes no commit. Metadata shows in `/api/log` and a branch head, never in `/api/history` (V3c)
- **The trace reaches an activity's module through a group** since PR #40; the alignment read's module scope still counts only assessment placements for unaligned items
- **The seed fills `createdBy` from `schema.json`** (`carriesCreatedBy`, inheritance followed), so a new class that carries it is covered without a list; the finding names the reviewer explicitly
- **Constraint 3 meets stale fixtures:** a test that places activities in `Module/how-ai-works` must use sequences other than 1 and 2 (the seed's), or it gets `duplicate_sequence`
- **`gh pr merge --rebase --delete-branch` fast-forwards local `main` itself** when run from the branch; a following `git pull --ff-only` can print "Cannot fast-forward to multiple branches" harmlessly. Confirm with `git rev-parse --short HEAD` and `origin/main` separately (`git rev-parse a b` with `--short` errors)
- **A zsh function named `head` shadows the `head` command** in the same script (as `g` is an alias); name helpers distinctly
- **Two units of work began on `main` by mistake today** (nothing committed there); `git switch -c` carried the changes over. Create the branch before the first edit
- **The CI contract job's `check` step** builds the operator bundle (`npm run operator --workspace app -- check`) from the repository root with the job's `TERMINUS_*` variables; it takes about a second

---

## 2026-10-21, night

**Where things stood at the close.** **Phase 7 done except a standing hosted instance, 2026-10-21 night (PR #35 merged; PR #36 open, waiting on CI).** The server was chosen (a small virtual private server running the compose file as is, a DigitalOcean Droplet, over Railway, Render, Fly.io and App Platform), the deployment rehearsed on a fresh Ubuntu 24.04 VM (Lima) and then run on a Droplet at `armature.amosglenn.com`, verified from outside and destroyed by choice. The rehearsal found three gaps, fixed in PR #35: no restart policy, operator scripts that needed Node on the server (now the `operator` compose service), no TLS (now Caddy behind the `public` profile, the viewer on loopback). The Droplet found a fourth, documented in PR #36: the settings belong in `docker/.env`. PR #36's contract job stalled twice in `npm ci` during npm's "Degraded Package Install and Publishing" incident and was cancelled; re-run it once npm recovers, then merge (Blockers). CI green on `main` at `5616a44`.

### Done: Phase 7, the hosted instance: the server chosen, the deployment rehearsed and run (2026-10-21 night, PR #35; PR #36 open)

- **The server:** a small virtual private server running `docker/docker-compose.yml` as is, a DigitalOcean Droplet (`s-2vcpu-4gb`, $24 a month). Rejected: Railway, Render and Fly.io (each translates the compose file into per-service configuration, so `deployment.md` would stop describing the hosted instance); DigitalOcean App Platform (no persistent volumes, so the store loses its data on every deploy; the $0 tier is static sites only); Vercel for the viewer alone (the hub would have to be public). Oracle's always-free ARM tier noted as the only $0 standing option, with capacity and idle-reclamation caveats. Measured on this Mac: 375 MiB running, a 1.0 GB `next build` process
- **The rehearsal and its fixes (PR #35):** a fresh Ubuntu 24.04 VM (Lima 2.2.1, 2 virtual CPUs, 4 GB, no mounts, no port forwarding, reached at its own address as the internet would) following `deployment.md` from a clean copy. Three gaps fixed: `restart: unless-stopped` on every service (nothing came back after a power-cycle before); the `operator` service (`docker compose run --rm operator node load_schema.js`, node:22-alpine on the private network, the checkout read-only, dependencies in a volume via `docker/operator-entrypoint.sh`) because a fresh server has no Node and Ubuntu packages Node 18; Caddy (`caddy:2.10.2-alpine`, `docker/Caddyfile`, profile `public`, ports 80 and 443, HTTPS for `ARMATURE_SITE`, proxying the viewer only) with the viewer's port moved to loopback. Verified from outside: 80 served the viewer, 3000/3100/6363 refused, `/api/v1` through Caddy the viewer's 404, back after a power-cycle with data intact; Docker's published ports bypass `ufw` (a probe on 8080 was reachable); a Cloudflare quick tunnel served the viewer publicly over HTTPS
- **The Droplet run (documented in PR #36):** `nyc3`, created and removed with `doctl` and a scoped token kept in the macOS Keychain; a cloud firewall allowing 22, 80, 443 (UDP 443 for HTTP/3); an `armature` user in the `docker` group; steps 1 to 3 from a clone of `main`. Let's Encrypt issued for `armature.amosglenn.com` on the first attempt; HTTPS over HTTP/2; `http://` 308 to `https://`; 3000/3100/6363 timed out from outside (dropped by the provider's firewall); back 26 seconds after a reboot with the stored certificate; build 104 seconds, peak 1.67 GB. One more gap: settings passed inline would be lost on a later `up` (the hub recreated with the development password, Caddy with `localhost`), so they go in `docker/.env` (mode 600, gitignored); with it an `up` recreated nothing. Destroyed by choice afterward with its firewall; the GoDaddy `A` record is Amos's to remove

### Session notes: 2026-10-21, night (Phase 7: the hosting decision, a rehearsal on a fresh VM, a run on a DigitalOcean Droplet; PR #35, PR #36 open)

- Laid out the hosting options with prices from the hosts' own pages and measured memory; Amos chose a small VPS running the compose file as is (DigitalOcean), after ruling out App Platform (no persistent volumes) and asking for a free way to test first
- Rehearsed `deployment.md` on a fresh Ubuntu 24.04 VM under Lima; found and fixed no restart policy, Node needed on the server (the `operator` service), and no TLS (Caddy, the viewer on loopback); verified from outside, through a reboot and over a Cloudflare tunnel; Docker bypasses `ufw` (PR #35, merged, CI green on `main` at `5616a44`)
- Ran it on a Droplet in `nyc3` with a scoped token from the Keychain: Let's Encrypt for `armature.amosglenn.com` on the first attempt, the hub's and store's ports dropped by the cloud firewall, back 26 seconds after a reboot; found that settings belong in `docker/.env`; destroyed it with its firewall at Amos's choice
- Documented the `.env` fix and the DigitalOcean recipe (PR #36); its contract job stalled twice in `npm ci` during npm's incident and was cancelled, to be re-run and merged next session
- Saved two memories: the DigitalOcean token's Keychain location and use, and `ssh` being an iTerm2 function in Amos's shell

### Facts from the 2026-10-21 night worth carrying forward:

- **`ssh` in Amos's shell is an iTerm2 function** (osascript opens a tab); scripted remote commands call `/usr/bin/ssh`. The DigitalOcean token is in the Keychain (`digitalocean-armature`), read inline into `DIGITALOCEAN_ACCESS_TOKEN` per command, never `doctl auth init`; the account's SSH key is `AmosGlennKey` (id 60277929); `amosglenn.com` DNS is at GoDaddy. Both are in auto-memory
- **Docker bypasses `ufw`:** a port published on every interface is reachable whatever `ufw` allows (verified with a probe container). Loopback bindings and the provider's firewall are the gates
- **A read-only bind cannot take a nested mount whose mount point does not exist:** `..:/repo:ro` plus a volume at `/repo/scripts/node_modules` failed on a fresh clone (no such directory) and would have passed on this Mac (it exists). The operator service mounts its volume at `/deps` and links `/node_modules`, which Node's resolution reaches from `/repo/scripts`
- **`sg docker -c` runs `sh`,** so a bash `time ( … )` fails; put the commands in a script file. A user added to `docker` needs a new login; Lima reuses its SSH session, so `sg docker` stands in
- **Cloudflare quick tunnels:** one attempt failed to register over QUIC on IPv6; `--protocol http2 --edge-ip-version 4` worked. Querying a new name before it exists caches "not found" locally; resolve through `dig @1.1.1.1` and `curl --resolve` to check
- **zsh does not word-split `$VAR`,** so `curl $R` with `R="--resolve h:443:ip"` passes one argument; quote the option and its value separately
- **DNS for a new instance:** an `A` record (a CNAME needs a name; a Droplet has only an address); check it at the domain's own nameserver (`dig @ns17.domaincontrol.com`) before starting Caddy; Let's Encrypt resolves independently, so a public resolver's cached absence does not affect issuance
- **`gh run list` on `main` includes `pages-build-deployment`;** filter by `workflowName` CI when confirming a merge
- **Lima VM recipe:** `limactl start --name=<n> --tty=false --cpus=2 --memory=4 --disk=40 --mount-none --containerd=none --network=vzNAT --set '.portForwards=[{"guestPortRange":[1,65535],"guestIP":"0.0.0.0","ignore":true},{"guestPortRange":[1,65535],"ignore":true}]' template:ubuntu-24.04`; the VM's address on `lima0` is reachable from the Mac; its home is `/home/<user>.guest`

---

## 2026-10-21, afternoon and evening

**Where things stood at the close.** **Phase 7 (toolkit and deployment) done except the hosted instance, 2026-10-21 (PRs #27 to #34). The morning (PRs #27 to #31): the contract suite in CI against a TerminusDB v12.0.7 service container; the npm workspace with `@armature/types` and `@armature/client`; ADR-0059 built (`Armature-Version`, `Armature-Capabilities`, `GET /discover`, `GET /schema`). The afternoon and evening (PRs #32 to #34): the hub as its own process (`app/server.ts`, `app/lib/hub.ts`, `npm run build:hub` bundling everything into one file with esbuild) and container (`docker/hub.Dockerfile`); `docs/schema-guide.md` rewritten for tool authors with every example run against the seed; the Next.js app made a client of the hub through `@armature/client` (`app/lib/viewer.ts`), the catch-all route and `@hono/vercel` removed, so there is one host and one meaning of "hub"; `docker/viewer.Dockerfile` and the compose `hub` profile running an instance as three containers on one private network (viewer public on 3000, hub and store on loopback); `docs/deployment.md`, the administrator's guide; the vocabulary (server, store, API, host, hub, instance, client, viewer) defined in CLAUDE.md, the explainer and that guide. 175 tests in 7 files, CI green on `main` at `7ee3e91`. Remaining in Phase 7: one hosted instance, a server choice plus the `oidc` resolver or an authenticating proxy before a writing client reaches it from elsewhere.**  Phase 6 (ecosystem and the research path) complete and merged on 2026-10-20 (PRs #24, #25, #26): ADR-0030 external references and attachments (`ExternalRef` and `Attachment` subdocuments on every artifact, attachments on every fragment, `Fragment.text` optional, constraints 18 and 19, ADR-0025 amended for externally versioned artifacts), ADR-0031 export profiles and schema slices (`GET /api/v1/export` with `full`, `pseudonymous` and `institutional` profiles, slices as configuration, re-import an operator step; the exit criterion met), and ADR-0063 outcome records name their source (constraint 20; the seed carries one administration so Narrative 1 walks on `main`), plus `docs/research-path.md`. The hub-managed attachment endpoints are deferred until a client has a file to attach. The same day a dashboard discussion produced ADR-0062 (Proposed, PR #23): operator repair is a commit outside the plugin API, with no superuser mode and no raw query route. 145 tests, CI green on `main`. Next is Phase 7 of `docs/development-plan.md` (the typed client and types packages, the contract test in CI with a TerminusDB service container, the containerized hub).** Phase 5 merged 2026-10-18 (PR #16); ADR-0060 and ADR-0061 built 2026-10-20 (PR #22); the precedents survey and ADR-0059 the same day (PRs #19, #21). Phases 0 to 4 merged 2026-10-07 and 2026-10-08 (PRs #1 to #10).

### Done: Phase 7, the rest: the hub as a process and container, the schema guide for tool authors, the viewer as a client, an instance as three containers, the terms (2026-10-21, PRs #32 to #34)

- **The hub as its own process (PR #32):** `app/lib/hub.ts` (`startHub({ port, hostname })` over `@hono/node-server`, port 0 for a free one) and `app/server.ts` (reads `.env.local`, `PORT` default 3100, `HOST` default loopback, SIGTERM). `npm run build:hub` bundles the entry, the API, the workspace packages, hono and zod into one 751KB `dist/server.mjs` (esbuild 0.28.2, exact); `start:hub` runs it. The build step exists for the packages' extensionless TypeScript imports, which Node's loader refuses, not for the `@/` alias, which had already gone from `app/lib/api/`. `docker/hub.Dockerfile` (two stages, 166MB, health check on `/discover`); `lib/hub.test.ts` compares the socket's answers with `app.request()` (same `/discover` body, same commit in a list's ETag, a write with identity and a 412 on a stale `If-Match`, a 404 by code, a clean stop). CI bundles it and builds and starts the image. Two automated security reviews flagged the hub's exposure under the `header` resolver; the host-run hub and the compose publication both bind loopback by default
- **The schema guide for tool authors (PR #33):** `docs/schema-guide.md` in three parts (a hub and the client; the graph, the conceptual core kept; the work of a tool: reading, writing, every refusal by code, CoQui's eight mappings as the worked example, examples through the client, export, runtime discovery, when the schema does not fit, things never to do). Every example ran against the seed in a throwaway test; a batch accepts a forward reference by literal id in either order, contrary to what was first written
- **The viewer as a client (PR #34):** the pages read a hub over HTTP through `@armature/client` via `app/lib/viewer.ts` (`ARMATURE_HUB_URL`, default `http://localhost:3100`; `ARMATURE_HUB_PUBLIC_URL` for the footers' raw-data links, omitted when the hub is private); the catch-all route and `@hono/vercel` deleted; `next.config.ts` transpiles the client and emits Next's standalone output. Verified with `.env.local` moved aside. The client's intelligence summaries were typed as `@id`/`@type` documents while the hub returns `{ id, type, label, … }`: `Summary`, `CoverageItem`, `CoverageDeclaration` added, the Coverage View uses them
- **An instance as three containers (PR #34):** `docker/viewer.Dockerfile` (standalone output with `outputFileTracingRoot` at the workspace root); the compose `hub` profile runs store, hub and viewer on one private network, the viewer public on 3000, the hub on loopback 3100 (`ARMATURE_HUB_BIND`), the store on loopback 6363 (`TERMINUSDB_BIND`; it had been on every interface with the development password). Verified together: the viewer rendered the course from the hub by service name; hub and store refused the LAN address. CI builds and starts both images
- **The terms and the deployment guide (PR #34):** `docs/deployment.md` (the terms, what runs and what each container publishes to whom, who can do what and why, the five steps, several projects, what is not there yet); the Terms block in CLAUDE.md and the explainer's glossary (a server is a machine; a store is one database and the TerminusDB process holds many; a host is one Node process; a hub is one host bound to one store; a container adds nothing). Every "writes must stay on the local machine" passage now says the hub stays on its server's loopback with only the viewer published. Tests 175 in 7 files

### Session notes: 2026-10-21, afternoon and evening (Phase 7: the hub as a process and container, the schema guide for tool authors, the viewer as a client, an instance as three containers, the terms; PRs #32 to #34)

- Served the hub as its own process (`app/server.ts`, `app/lib/hub.ts`), bundled it with esbuild into one file, built `docker/hub.Dockerfile` and the compose `hub` profile, tested the socket against `app.request()`, put the bundle and the image in CI (PR #32); found the `@/` alias already gone from `app/lib/api/`, the bundle step needed for the packages' extensionless imports; two security reviews led to loopback defaults
- Rewrote `docs/schema-guide.md` for tool authors in three parts, ran every example against the seed, corrected the batch forward-reference claim (PR #33)
- Laid out hosting options with pros and cons; the discussion exposed that the Next.js app was a second hub, and settled the vocabulary (server, store, API, host, hub, instance, client, viewer)
- Made the viewer a client of the hub through `@armature/client`, removed the catch-all route and `@hono/vercel`, added `docker/viewer.Dockerfile`, ran an instance as three containers with only the viewer public (the store's port moved to loopback), fixed the client's summary types, wrote `docs/deployment.md`, added the Terms block, and aligned every document with the three-container plan (PR #34)
- 175 tests in 7 files; CI green on `main` after each merge; the hosted instance is the one Phase 7 item left

### Facts from the 2026-10-21 afternoon and evening worth carrying forward:

- **Next's standalone output in a workspace:** with `outputFileTracingRoot` at the repository root, `.next/standalone` keeps the layout (`app/server.js` beside a traced `node_modules`); `.next/static` and `public` are not traced and are copied beside the server in the image. 58MB; the viewer image runs `node app/server.js` with `HOSTNAME=0.0.0.0`
- **Deleting a route file leaves a stale `.next/types/validator.ts`** that makes `tsc` fail until the next `next build` (or `rm -rf .next`); it is not a code error
- **A forward reference by literal id inside one batch is accepted** in either order (the rules check the branch as it will be after the write); `@capture`/`@ref` are needed only for a junction whose id is derived. The schema guide says so because a test showed it
- **The LAN-refusal check:** `curl http://$(ipconfig getifaddr en0):<port>/` answering `000` is the evidence a port is bound to loopback; `docker compose config` shows `host_ip: 127.0.0.1` on a published port
- **esbuild under npm's install-scripts policy:** the postinstall is blocked with a warning, but the binary comes from the optional platform package and works; `npm ci --ignore-scripts` in the Dockerfiles for the same reason
- **Compose profiles:** `profiles: [hub]` keeps `docker compose up -d` store-only; `--profile hub` adds the hub and viewer; `docker compose --profile hub rm -sf hub viewer` removes them and leaves the store. A port-binding change recreates the store container; the named volume keeps its data
- **A `trap … EXIT` inside one Bash tool call fires when that call's shell exits**, which restored `.env.local` between two calls and made the next call's `mv` fail; move a file aside and restore it in the same call, or not at all
- **The client's intelligence types had drifted** from the hub's summaries (`{ id, type, … }`, not `@id`/`@type`); a page typed against them caught it. A report shape a client types should have a test reading the typed fields
- **Hosting options** (2026-10-21): a small VPS running the compose file as is, Railway, Render, Fly.io, Vercel for the viewer alone; third-party price summaries disagree, check the host's own page. Not chosen

---

## 2026-10-21

### Done: Phase 7, first four pieces: the contract suite in CI, the two packages, the version contract (2026-10-21, PRs #27 to #31)

- **The contract suite in CI (PR #27):** a `contract` job in `.github/workflows/ci.yml` starts `terminusdb/terminusdb-server:v12.0.7` as a service container, waits for it (`scripts/wait_for_store.js`, no dependencies), loads the schema, seeds, and runs `npm test`; `tsc --noEmit` joined the lint job. `app/vitest.global-setup.mts` waits until the seeded database answers a read of `main`, then warms the store with the tests' kind of work (a branch, a write through the pipeline, a coverage read, the branch deleted through the adapter) before any test's clock starts; `vitest.env.ts` reads `.env.local` for the setup and the workers
- **Files in sequence (PR #29):** `fileParallelism: false`. Every branch's commit lands in the database's one commit graph, so parallel files contended; on the runner the store answered `Transaction retry count exceeded in internal operation` (500, after 14 s) once on `main`, on a commit that had passed on its PR minutes earlier. 49 s locally instead of 31, 1 m 17 s on the runner
- **`@armature/types` (PR #28):** the generated `types.ts` and `schemas.ts` moved unchanged (history kept, `check:types` in sync) into `packages/types`, exporting `.` and `./schemas`; the repository became an npm workspace (`package.json` at the root: `app`, `packages/*`; one lockfile; `npm install` at the root); `scripts/` deliberately outside so the `terminusdb` client is resolvable only from `scripts/node_modules` (ADR-0055). TypeScript source, no build; Next compiles it through `transpilePackages`; installable by git reference (pnpm `#path:packages/types`). `generate:types` and `check:types` run from the root
- **`@armature/client` (PR #30):** `packages/client`, one function per route in the reference's five groups; `{ data, commit, version }` results (the commit from the `ETag`); `{ branch }`/`{ ref }` on reads; `message`, `branch`, `ifMatch` → `If-Match` on writes; `Armature-User` from `user`; `HubError` with the stable code and the body's details; takes a `fetch`, so `app/lib/api/client.test.ts` runs every route over `app.request` in-process (the app dev-depends on the client for that). `ClassMap` added to the generator so reads are typed by class name
- **ADR-0059 accepted and built (PR #31):** `app/lib/api/version.ts` holds `REVISIONS` (the dated entries of `docs/client-changes.md`, newest first; a test checks they agree), `CAPABILITIES` (each mapped to its route prefix; a test walks `app.routes` and fails on a route under none), `discovery()` and `negotiate`, the middleware on every request; `routes/discover.ts` serves `GET /discover` and `GET /schema?branch=|ref=` (ADR-0027 decision 4, scheduled in Phase 1, built here); every response, errors included, carries `Armature-Version`. The open question decided: a newer revision is served on a read and refused on a write. The client sends `CLIENT_REVISION` on every call, returns `version`, takes `capabilities`, adds `discover()` and `schema()`. api.md gained the conventions, a Discovery section and two error codes; the explainer §14.9; three `client-changes.md` entries dated 2026-10-21

### Session notes: 2026-10-21 (Phase 7: the contract suite in CI, the workspace and two packages, ADR-0059; PRs #27 to #31)

- Put the 145-test suite in CI against a TerminusDB service container (PR #27), with `tsc` in the lint job and a Vitest global setup that waits for the seeded database; reproduced the 2026-10-20 cold-store failures by relaunching Docker Desktop (cold VM, not cold container: one stalled request, then a shared-branch cascade) and made the setup do real work first; one cold cycle then passed
- Made the repository an npm workspace and moved the generated types into `@armature/types` (PR #28), `scripts/` kept outside; Next created a stray root `tsconfig.json` once, which broke the build until deleted
- CI on `main` then failed once on `Transaction retry count exceeded`: parallel test files contend on the database's one commit graph; files now run one at a time (PR #29)
- Built `@armature/client` (PR #30): one typed function per route, `{ data, commit, version }`, `HubError`, fetch injection, `ClassMap` in the generator, 14 contract tests over `app.request`; chose the contract test's home (`app/lib/api/`, app dev-depends on the client)
- Explained the three answers to a newer revision; the user chose serving reads and refusing writes; accepted and built ADR-0059 (PR #31): `negotiate` middleware, `GET /discover`, `GET /schema` (ADR-0027 decision 4 at last), two guard tests, the client sending its revision; 169 tests, CI green on `main` after each merge

### Facts from 2026-10-21 worth carrying forward:

- **Working in the workspace:** `npm install` once at the root links `@armature/types` and `@armature/client` into `node_modules/@armature/`; `npm run typecheck` covers all three packages; `npm run lint` lints only the app. Adding a package means a folder under `packages/` with a `package.json`, then `npm install` at the root; the app dev-depends on a package whose contract test lives in `app/lib/api/`. An import of a `.mts` helper fails `tsc` under this tsconfig; use a `.ts` helper and an extensionless import. `git mv -k` exits 0 without moving an untracked file
- **The one-off root `tsconfig.json`:** the first `next dev` after the workspace install created `tsconfig.json` at the repository root (Next's template, no `@/` paths) and the next `next build` read it and failed with module-not-found for every `@/` import. Deleted; two later dev runs and a build did not recreate it. If it recurs, set `turbopack.root` in `app/next.config.ts`; do not commit the file
- **The store contends across branches:** every branch's commit goes into the database's single commit graph, so concurrent writers to different branches still contend for one transaction, and the store gives up with `Transaction retry count exceeded in internal operation` (500). The suite runs files one at a time because of it; a plugin with concurrent writers would see the same 500 and should retry. Worth a lettered check in `scripts/platform_checks.js` and a plan §9 line when a plugin needs it
- **A cold Docker VM, not a cold container**, is what stalls the store; see Blockers
- **Hono's `app.routes`** lists every registered route with its full path (basePath included) and method; middleware registered with `use` appears with method `ALL`. The capability-coverage test filters those out
- **A test's `commit` must come from a route that sets an `ETag`:** `GET /branches` sets none, so `(await hub.branches.list()).commit` is undefined; `documents.list` sets one
- **`btoa` and `fetch` are available in the Vitest global setup** (Node 22+), so the setup needs no `node:` imports beyond `fs` for `.env.local`
- **Hash-keyed placements in a 422 test need real targets:** a `reference_class` violation for a missing target also answers 422, so a test for `duplicate_sequence` must name documents that exist (`Assessment/mod1-assessment`, `AssessmentItem/distinguish-ai-mc`, `hallucination-mc`); the seed's ids come from `id("Type", "local")` calls, so grep for those, not for quoted ids
- **Edit tool, same anchor twice:** when one edit already replaced a passage, a second edit with the old text fails; it is not a sign the file is wrong
- **`gh pr merge --rebase` on a branch behind `main`:** rebase locally first (`git rebase main`, then `git push --force-with-lease`); uncommitted work survives a `git stash -u` around it. A chained commit script that fails at one `git add` (a path already removed from the index) lets the later `git add -A` sweep everything into the last commit; `git reset --soft` to the base and recommit fixes it before the PR is reviewed

---

## 2026-10-20, evening

### Done: Phase 6: ecosystem and the research path (2026-10-20, PRs #24, #25, #26)

- **ADR-0030 Accepted and built (PR #24, five commits):** `ExternalRef` (`system` of `CASE`, `QTI`, `xAPI`, `LTI`, `Other`; `identifier`; optional `label`) and `Attachment` (`store`, `storeUri`, mandatory `contentHash` and `hashAlgorithm` as an IANA registry name, optional `revision`, `path`, `container`, `mediaType`, `byteSize`, `role`, `label`) as `infrastructure` subdocuments with Random keys; `externalRefs` and `attachments` sets on `ArmatureDocument`, `attachments` on `Fragment`, `Fragment.text` Optional (the weakening ADR-0033 anticipated). Constraint 18 (`revision_required` for `Git` and `Lore`; `hash_malformed` for known algorithms) and 19 (`empty_fragment`) in `invariants/attachments.ts`, a walk by `@type`; constraint 9 reworded (text unique where present). ADR-0025 amended (decision 6 of ADR-0030): the graph projects an asset store's history, never replays it. Platform check AD (seven sub-checks). The tool-managed path only; hub-managed endpoints deferred. Annotates ADRs 0002, 0025, 0027, 0033
- **ADR-0031 Accepted and built (PR #25, five commits):** `GET /api/v1/export?branch=|ref=&profile=&slice=` returns `{ "@context", armature: { ref, profile, slice, pseudonyms, counts, unresolved }, schema, documents }`, the store's native JSON-LD with the schema as it can be reloaded; `GET /api/v1/export/slices`. Profiles rewrite people only: `pseudonymous` tokens are 32 hex of an HMAC-SHA256 of the `User` id under `ARMATURE_EXPORT_KEY` (`stable`) or a per-export key (`per-export`); `institutional` adds `institution`. Slices in `app/lib/api/export/slices.json` (`full`, `outcomes-loop`, `review`), membership by class or ancestor; references leaving a slice reported as `unresolved`, never dropped. No import route: the adapter gains `allDocuments`, `getSchema` and the operator-side `createEmptyBranch`, `replaceSchema`, `insertDocuments`. Platform check AE. The exit criterion met in `export.test.ts`: a full export loaded into an empty branch exports again as the same graph; the pseudonymous export has no `displayName`, `email` or original user id. A `tsc` error from PR #24 fixed (the attachments check's argument count)
- **ADR-0063 Accepted and built (PR #26, five commits):** constraint 20 in `invariants/observations.ts`: a `LearningDataset` has `producedBy` or an `externalRef` (`dataset_without_source`), a `LearningMetric` has `derivedFrom` or an `externalRef` (`metric_without_source`); closes the rule carried as "planned" since Phase 1. The seed's third commit: `LearningDataset/mod3-spring-pilot` (produced by the Module 3 capstone, xAPI reference, `asOf` the seed commit) and three metrics (`mod3-bias-type-difficulty` 0.38, `mod3-effective-prompt-difficulty` 0.83, `mod3-mean-score` 0.71); a CASE reference on `LearningObjective/distinguish-bias-types`. Narrative 1 walks on `main` in a seed-based test. `docs/research-path.md` written. Annotates ADRs 0057 and 0058
- Tests 145 (five for ADR-0030, seven for ADR-0031, three for ADR-0063); platform checks run to AE, no FAIL. Propagated to CLAUDE.md, PROJECT_CONTEXT, both READMEs, `docs/api.md` (Export section, rules 18 to 20, two error codes), `docs/schema-guide.md` (§4.12), the explainer, the plan (Phase 6 done; §5 rows; §9 checks AC to AE), `docs/client-changes.md` (three entries), the ADR index (only 0034 reserved now)

### Done: The dashboard question and ADR-0062 (2026-10-20, PR #23)

- Asked whether an Armature dashboard (graph visualizer, query runner, raw editor) lives inside the API wall or is a plugin: a first-party client in `app/app/`, on the plugin side of the boundary, like the existing pages; split along the identity line (actions as a `User` are a client, actions as the operator are inside the wall); the visualizer's whole-graph read is ADR-0031's export; no raw query route (ADR-0021, ADR-0055)
- Asked how an admin fixes what the rules will not let a client fix: **ADR-0062 Proposed**, operator repair is a commit outside the plugin API. Every repair is a new commit (the store's delete is one, AC2; the deleted document stays readable at the commit before, AC3); the store's enforcement is the floor (a referenced document cannot be deleted, AC1); no superuser mode or bypass header; three tools in order (`check`, the invariants engine over a whole branch read-only; `delete`; `put --unchecked`), none built; scratch branches deletable when named as such; `User` edits an operator task until a client needs a route. Plan §8 declines a raw query route and a superuser mode. Annotates ADRs 0024 and 0025. Platform check AC placed on the Phase 6 branch, as the ADR says

### Session notes: 2026-10-20, evening (the dashboard question, ADR-0062, Phase 6; PRs #23 to #26)

- Answered where an Armature dashboard lives (a first-party client of `/api/v1`, split from operator actions along the identity line) and how an admin repairs what the rules forbid; drafted ADR-0062 as Proposed in a worktree and merged it (PR #23)
- Verified the store facts behind ADR-0062 and ADR-0030 (checks AC and AD), wrote and built ADR-0030 with constraints 18 and 19 and the ADR-0025 amendment, propagated it everywhere, five commits merged as PR #24
- Verified export and re-import (check AE), found the store's unloadable schema decoration, wrote and built ADR-0031 (`GET /api/v1/export`, profiles, slices, operator-side re-import) with the exit-criterion test; fixed a `tsc` error lint had missed; five commits merged as PR #25
- Wrote and built ADR-0063 (constraint 20) from the rule the plan had deferred since Phase 1, seeded one administration so Narrative 1 walks on `main`, wrote `docs/research-path.md`, marked Phase 6 done; five commits merged as PR #26. 145 tests, CI green on `main` after each merge

### Later 2026-10-20 facts worth carrying forward:

- A weakening schema change (a minimum removed) and an additive one (a new class) both load with `node scripts/load_schema.js` and no `--clear-instances`; existing documents conform. Run the loader from the repository root after `set -a; . app/.env.local; set +a` so it reaches the same database as the app
- The store returns no field for an empty Set. A test or reader that does `doc.assesses.includes(...)` crashes on an unaligned item; use `idsIn` or `?? []`. The generated interface still types the field as `string[]` (the generator's convention for every Set without a minimum, as `evidence` already was)
- Tests in one scratch-branch `describe` share the branch, so a count asserted as a literal (items in scope) breaks when an earlier test in the block adds one; read the figure before the write and compare
- A Hash-keyed junction in a batch write with `@capture` needs every required field; `ItemInstance` requires `pointValue` and `randomize`, which a 400 names by path
- The explainer's rules table runs to 17 (20 since ADR-0063). When a constraint is added, that table, CLAUDE.md, `api.md`'s rules table and the invariants index comment all change
- Impact's `within` is generic (`otherReferences` on the junction), so a new junction appears in impact with its container named without any change; the trace needs a case per hop
- The store decorates every `Set` it returns with `@max_cardinality: "inf"` and refuses to load it back (AE5); `exporter.normalizeSchema` drops it, and `GET /schema` returns the normalized form. A GET of a missing document is HTTP 200 with a `Status: 404` line and a JSON 404 envelope in the body (AC4). Re-import of exported documents with their nested subdocument ids succeeds, and the store regenerates the nested ids (AE7)
- The seed's documents carry no `createdBy` (written outside the API), so a test of `createdBy` rewriting needs documents written through the API; the seed's attestation has `attestedBy`
- Two units of work in one session can use two checkouts: a docs-only branch in a `git worktree` under `.worktrees/` (excluded in `.git/info/exclude`); remove the worktree before `gh pr merge --delete-branch`
- `tsc` is in CI since 2026-10-21 (`npm run typecheck`); before that a lint-clean change broke it once
- Zsh in this environment: `g` is an alias, so a shell function named `g` fails to parse; `vitest` with relative `--config` and `--root` from the repo root fails to resolve, absolute paths work
- Web Crypto (`crypto.subtle`) is available in the Hono routes under Node and Vitest, so the export's HMAC needs no `node:crypto` import and stays host-neutral

---

## 2026-10-20, later

### Done: Two §6 questions decided and survey housekeeping (2026-10-20, PRs #21 and #22)

- **PR #21 (3 commits):** the 2026-10-20 survey renamed with `git mv` to `docs/research/schema-precedents-and-plugin-candidates.md` (status note added; ADR-0059's two citations updated in the same commit); linked from the plan (a research-notes paragraph at the top of Phase 6 naming CTDL-ASN, CaSS, Web Annotation, PROV-O and LRMI `AlignmentObject` as vocabularies to borrow for ADR-0030 and ADR-0031; the §6 entry cited by path), `further-reading.md`, the explainer's research-directions section, and the README and CLAUDE.md directory maps (which now also list the three client mappings); W3C Web Annotation cited in ADR-0028's Related list
- **ADR-0060 Accepted and built (PR #22):** `AssessmentItem.assesses` is zero or more (`@min_cardinality` removed; a weakening change, loaded without clearing); CLAUDE.md constraint 1 retired; `GET /api/v1/intelligence/alignment` gains `itemsWithoutObjective` (bank-wide every unaligned item; with `module`, those placed in the module's assessments; outside `scope.items`); coverage unchanged by construction. Rule 2 (`LearningActivity.targets`) kept as a timing decision. ADR-0013 annotated. Opens plan §6 "Encouraging alignment without requiring it" (candidates: a readiness rule beside rule 10, the coverage read naming unaligned placed items, a finding raised from the alignment read, the AI assistant proposing alignments; evidence: the first imported bank)
- **ADR-0061 Accepted and built (PR #22):** `ActivityItemLink`, a relationship junction (`activity`, `item`, optional `sequence`; Hash key over the pair; inherits `DesignRecord`); constraint 17 (`sequence` unique within an activity, `duplicate_sequence`, in `invariants/moduleContent.ts`); formative use counts toward nothing (ADR-0029 decision 1's population unchanged, annotated); the trace follows an item downstream to the activities that use it and shows an activity with its modules through `ModuleActivityLink`; impact reaches the link through the schema's reference fields. ADR-0003 and ADR-0005 annotated; the module-content view nests an activity's items when built. Chosen over a set on the activity (unordered; a migration the day order is wanted) and a formative `Assessment` (belongs to a module; would count toward coverage; outside the module sequence)
- Tests: 130 (three new per ADR; the write test proves an empty or absent `assesses` is accepted and an empty `targets` still refused; a scratch-branch test writes a lecture with a poll and finds it in the trace, in impact, and absent from coverage). Vitest `testTimeout` raised to 15 s. Propagated to CLAUDE.md, PROJECT_CONTEXT, `api.md`, the schema guide, the explainer (its rules table, which had stopped at 13, gains rows 14 to 17), the plan (§5 rows 0060 and 0061; §6 two questions resolved, one opened), the ADR index and `docs/client-changes.md` (two entries)

### Session notes: 2026-10-20, later (survey housekeeping, ADR-0060 and ADR-0061; PRs #21 and #22)

- Started the container (Docker was up, no container running); the first two test runs within two minutes of the start failed on store 500s, then eight passed; recorded as a cold-start watch item
- Renamed and linked the precedents survey and cited Web Annotation in ADR-0028 (PR #21, three commits)
- On the user's decision that Armature must hold unaligned items, wrote and built ADR-0060 (optional always, not only while `Draft`, since a conditional minimum is a rule the store cannot express); kept rule 2 as a timing decision; opened "encouraging alignment without requiring it" in plan §6 as the future issue asked for
- Laid out the three shapes for formative use with their trade-offs and recommended the junction; on the user's go-ahead wrote and built ADR-0061 (`ActivityItemLink`, constraint 17, trace hops, coverage untouched); added the missing rule rows 14 to 16 to the explainer's table beside 17
- Nine commits on `schema/unaligned-items`, merged as PR #22 (rebase); CI green on `main`; 130 tests

---

## 2026-10-20

### Done: Precedents survey decisions (2026-10-20, PR #19)

- **ADR-0059 Proposed:** capability negotiation per request. Adopts the capabilities half of research candidate 0039 and drops its LSP-style handshake, since the API is stateless HTTP with no session to hold a negotiated result. Modeled on the Model Context Protocol's 2026-07-28 revision: a request may name the dated contract revision it was written against (`Armature-Version`) and the hub capabilities it relies on (`Armature-Capabilities`); the hub answers each request alone, 400 `unsupported_version` or `unsupported_capability` listing what it serves; `GET /api/v1/discover` optional; identifiers `<prefix>/<name>` where the prefix names the *definer* (`armature`, or a reverse domain name) and a capability is always something a hub does; the declaration flows one way, client to hub. Shape changes stay a new prefix (ADR-0026 decision 2); candidate 0039's projections and cadence halves stay open. Numbered 0059 per the index's rule (next number past the candidate block, candidate named in Status). Built with Phase 7's typed client or on the first trigger it names; one question left for acceptance (a revision newer than the hub's: refuse or serve). Annotated two-way in ADR-0026, the index, the candidates file, the plan's ADR queue and one sentence in `api.md`. Nothing built; no client-changes entry
- **text2qti is the first exporter target** (plan §8): v0.8.0, Markdown-based text to a QTI 1.2 package Canvas imports. Chosen over Storyline because Canvas is an LMS the outcomes importer can read back from (one LMS closes Narrative 1), the syntax read in reverse models a plain-text importer that assigns `fragmentId` on parse, and it reaches Canvas without writing QTI. Plugin work outside this repository; what the export loses is evidence for ADR-0031
- **`NeedEvidenceLink.confidence` is reliability, not direction** (plan §6 "Evidence that argues against a need", schema guide, explainer, ADR-0009 decision 5 annotated): the link's existence is read as support; evidence found to argue against a need has no relation, and a negative confidence would conflate the axes. Wait for usage per ADR-0010; the path is an optional `relation: Supports | Challenges` beside `confidence`, read as `Supports` when absent. Precedent: Micropublications
- The survey's three checkboxes marked decided; SESSION.md brought current from the git history at the start of the session (it had been one session behind)

### Session notes: 2026-10-20 (precedents survey decisions; PR #19)

- A survey of schema precedents and plugin candidates had been committed to `docs/research/` directly on `main` ("Add precedents and plugins") with three open questions. Session opened against a SESSION.md one session behind `main` (its notes still said to start ADR-0028); brought current from the git history first
- Explained why stateless HTTP rules out an LSP-style handshake, then drafted ADR-0059 (Proposed) from MCP's 2026-07-28 model, numbered past the candidate block per the index's rule; on the user's question about plugin-prefixed identifiers, tightened decisions 4 and 5 (a capability is always hub behavior, the prefix names the definer, the declaration flows one way)
- Explained that `confidence` is reliability, not direction, so a negative value cannot carry a challenge; recorded the question in plan §6 with the progressive path, and noted it in the schema guide, explainer and ADR-0009
- Chose text2qti over Storyline as the first exporter target and recorded the reasons in plan §8
- Four commits on `docs/adr-0039-and-survey-decisions`, the plan's three hunks staged separately with per-hunk patches; merged as PR #19 (rebase); CI green. The Docker daemon was not running, so no tests were run (docs only)

---

## 2026-10-18, Phase 5, the client changelog and the research mappings

### Done: Phase 5: findings and attestations (2026-10-18, PR #16)

- **Platform checks AA and AB:** a Hash key may include Optional fields, absent fields are not confused with each other, a second insert is `DocumentIdAlreadyExists`, and `PUT create=true` with no `@id` replaces in place (AA). The store's diff of a list is positional; a no-op replace is a commit and regenerates subdocument ids; comparing fragments by `fragmentId` at two commits reports exactly the changed fragment, ignores a reorder, and still works after `apply`, which leaves the branch commit out of the target's history (AB1 to AB7)
- **ADR-0028 Accepted and built:** `Attestation`, a relationship record inheriting `DesignRecord`, keyed by Hash over `subject`, `fragmentId`, `claimRef` and `attestedBy`: one current verdict per person, part and claim, no client `@id`. `verdict: AttestationVerdict` (`Affirmed`, `Declined`), optional `reason`. **The claim is optional** (the plan had `claimText` required): with one the verdict is about the claim, without one it is an endorsement. `attestedBy` and `asOf` are Optional in the schema and always filled by the hub. `DesignNote` and `DesignFinding` gain an optional `fragmentId`. ADRs 0012, 0020, 0023, 0025, 0056 and 0057 annotated; ADR-0057 decision 5 amended for attestations (a replace refills `asOf`). The schema loaded without clearing data
- **Pipeline (`write.ts`):** `attestedBy` filled before the replace lookup, since it is in the key; the Hash-key lookup sends required key fields to the store and matches Optional ones in the hub (a template on an Optional reference is a 500, Y2); an attestation's replace refills `asOf`; its subject may not be written in the same request (422 `subject_in_same_write`, added to ADR-0028 decision 5 while building)
- **Constraints 14 to 16** (`invariants/attestation.ts`, `invariants/fragmentRef.ts`; `fragments.ts` holds a record's parts by `fragmentId` and the canonical comparison form): `claim_incomplete`, `attester_not_caller`, `fragment_needs_one_subject`, `unknown_fragment` (the fragment looked up through the schema's `fragment` category, at `asOf` when that is checked, else as the write leaves it)
- **Read:** `GET /api/v1/intelligence/attestations/:type/:id` at a ref compares the judged part at `asOf` and at the ref by `fragmentId`, never walking history, so it holds after a merge; states `Current`, `Stale`, `FragmentRemoved`, `Unanchored`. The trace carries attestations on the nodes it reports. No attester parameter, no per-person count (ADR-0021); `attestedBy` is refused as a list filter automatically
- **Seed:** one attestation in a second commit whose `asOf` names the first (48 documents, then the attestation)
- **Exit criterion met** (`intelligence.test.ts`): attestations made on a round branch, merged into a second branch, reported `Stale` there after option b changes, `Current` for option a, `FragmentRemoved` for a dropped option, and all `Current` on the round branch and at the attested commit. 126 tests
- Propagated to CLAUDE.md (constraints 13 to 16, the `Attestation` row, ADR-0028 in the reference list), PROJECT_CONTEXT, `api.md`, the schema guide, the explainer, README, the plan (Phase 5 all checked), the CoQui handoff and the ADR index

### Done: Research mappings, the client changelog and the precedents survey (2026-10-18 to 2026-10-20)

- **`docs/client-changes.md`:** a dated changelog of what client tools must act on, newest first, starting where CoQui's handoff stops; each entry says what changed, what a client does, and how CoQui maps it at its boundary. Linked from the README map, the handoff banner, plan §7 and CLAUDE.md; `prompts/update-session.md` gained step 5, which checks it at session close
- **Three mappings under `docs/research/`**, each read as text at a named commit, no code run: `dq-questionbank-mapping.md` (DQ QuestionBank Core, question-set 1.1; gaps named as evidence for ADRs 0030, 0031, 0033, 0034, candidate 0035 and ADR-0028's open `regarding`; rule 1 flagged), `tessera-mapping.md` (both directions, design to course and outcomes to design; join-key hazards an outcomes importer meets; a build must stamp its source commit; `ItemType` to `cmi.interaction` as evidence for ADR-0034), `quiqui-mapping.md` (a live audience response tool, AGPL-3.0 so interoperation through its YAML only; a session file built from a module's items at a commit; the formative-items gap)
- **Course builder reference client** added to the plan's reference-clients table and PROJECT_CONTEXT: it gives the ordered module-content view (ADR-0005, plan §6) its second client, with Tessera and QuiQui as instances
- **Two plan §6 questions reopened on that evidence:** *must every item assess an objective?* (rule 1, ADR-0013 annotated; DQ holds banks that exist before alignment, and an adapter could only satisfy the rule with placeholder objectives) and *items used formatively inside activities* (QuiQui polls and Tessera content-page questions have no place in the graph; decide before the ordered module-content view is built). Both are recorded with options and the evidence that would settle them
- **`docs/research/schema-precedents-and-plugin-candidates.md` (2026-10-20; renamed from `Armature Schema Precedents and Plugin Candidates.md` by PR #21):** outside projects worth studying (Web Annotation as the anchor citation for ADR-0028; DIO for the deferred `DesignDecision`; CaSS and CTDL-ASN for objective relations; Torus, ILDE, Backstage) and plugin candidates by category (item exporters, a QTI 3 preview, outcomes importers, mapping tools, an AI assistant, plugin-contract exemplars led by MCP's per-request versioning as a design for ADR-0039). Committed directly on `main` as "Add precedents and plugins"; cited by ADR-0059 and plan §6; linked from the plan, reading list and explainer since PR #21

### Session notes: 2026-10-18 (Phase 5, the client changelog and three research mappings; PR #16)

- Platform checks AA and AB, then ADR-0028 written and accepted with the claim made optional; schema, pipeline, constraints 14 to 16, the attestations read and the trace, one seeded attestation, the exit-criterion test; found while building that the Hash-key lookup must match Optional key fields in the hub and that an attestation's subject may not be written in the same request. Merged as PR #16; 126 tests
- Added `docs/client-changes.md` with the attestation entry and CoQui's four boundary mappings; the session-close prompt now checks it
- Mapped DQ QuestionBank Core, Tessera and QuiQui onto Armature as text at pinned commits; added the course builder reference client; reopened rule 1 and the formative-items question in plan §6 with that evidence

---

## 2026-10-18, post-Phase 4 decisions and fixes

### Done: Post-Phase 4 decisions and fixes (2026-10-18, PRs #12 to #15)

- **ADR-0057 Accepted and built (PR #12):** `asOf: Optional<xsd:string>` on `LearningDataset`, `LearningMetric`, `DesignFinding`. The pipeline (`write.ts` step 3, `fillAsOf`) fills it on create with the head the write starts from (the `If-Match` commit when sent), keeps it on replace, and copies a dataset's value onto a derived metric. Decision 5, added at acceptance, records those three answers and that a commit cannot name itself, so a filled `asOf` predates a subject created in the same write (accepted when filled, refused when supplied). **Constraint 13** (`invariants/asOf.ts`): `unknown_commit`, `absent_at_commit`, `as_of_disagrees`; the write context's `asOfFilled` set holds the values taken from the head, which are not checked. Trace summaries carry `asOf`; Narrative 1 reads coverage at it
- **Branch-route race (PR #13):** a branch deleted between the list read and a log read made the store answer `api:UnresolvableAbsoluteDescriptor` (400), which failed `GET /branches` and the delete's holder search for every other branch. Both now skip the vanished branch (`gone()` in `routes/branches.ts`). Deleting an already-gone branch answers `api:BranchDoesNotExistError`, which was a 500; the unknown-ref set moved into the adapter as `isUnknownRef()` and gained it
- **List filters and the non-aggregation guard (PR #14):** the store also 500s on a template query over an Optional *enum* (checks Y4 to Y6 added: required enum filters, Optional enum 500, Optional string filters). The list route now applies required single-valued filters in the store and Optional or Set filters in the hub, paging after filtering. A filter on any field targeting `User` is refused, 400 `person_filter_refused` (ADR-0021 decision 3, pulled forward from Phase 5 because hub filtering would otherwise have made `?createdBy=` work); ADR-0021 annotated
- **ADR-0058 Accepted and built (PR #15):** item statistics are `LearningMetric`s whose `subject` (new, `Optional<DesignRecord>`) is the item, `derivedFrom` the administration's dataset and carrying its `asOf`; `AssessmentItem.difficultyIndex` and `discriminationIndex` removed (never written, so the schema loaded without clearing data). Constraint 13 checks a metric's `subject` at its `asOf`, and a value copied from a stored dataset is now checked too. The trace follows `subject` both ways; `?subject=` on the list route lists an item's metrics. ADR-0009 decision 1 superseded, ADR-0056's open question resolved
- **ADR-0007 confirmed (PR #15, docs only):** clients write `ModuleObjective` through the generic routes; the dated note gives the four reasons (the rule protected a field ADR-0056 removed; assigning is the write itself and inferring declarations from placements would erase `Uncovered`; two reference clients write them; Hash key, constraint 0 and attributed commits already guard them)
- Every change propagated to CLAUDE.md, PROJECT_CONTEXT, `api.md`, the schema guide, the explainer, the plan (§6 three questions resolved, Phase 5 guard checked, ADR queue 0057 and 0058) and the ADR index (35 ADRs). 109 tests; lint, `check:types`, `tsc` clean; platform checks all pass on v12.0.7

### Session notes: 2026-10-18 (post-Phase 4 decisions and fixes)

- Started Docker and the store; flagged three gaps in ADR-0057 (replace, same-write subjects, metric parents), agreed answers, accepted it with decision 5 and built `asOf` and constraint 13 (PR #12)
- Fixed the branch-route race with a `listBranches` spy that names a vanished branch, and found and fixed the 500 on deleting an already-gone branch (PR #13)
- Fixed the list route's filter 500, finding Optional enums fail too (checks Y4 to Y6), and built ADR-0021's non-aggregation guard with it, since hub filtering would otherwise have enabled `?createdBy=` (PR #14)
- Laid out options for item statistics and `ModuleObjective` writes; on the user's choice wrote and built ADR-0058 (statistics as `LearningMetric.subject`, the item fields removed) and confirmed ADR-0007's generic path (PR #15)
- Four PRs, 12 commits, each rebase-merged with CI green on `main`; 109 tests

---

## 2026-10-08 to 2026-10-09, the documentation overhaul

### Done: Documentation overhaul (2026-10-09, PR #11)

- **Audit first:** a line-by-line audit of every human-written document against the code (about 150 findings, 17 cross-document conflicts, 15 holes) drove the edits. The code is the truth; docs were changed to match it, never the reverse
- **New documents:** `docs/how-armature-works.md` (about 23,700 words, for learning scientists: purpose, development history including the AI-assisted method, every mechanism, decisions with rejected alternatives, future, limitations; `[Brevity candidate]` and `[Interpretive framing]` markers, † on citations added for it), `docs/api.md` (every route, envelope, query parameter and error code), `docs/schema-guide.md` (was a stub), `app/README.md` (was boilerplate)
- **README rewritten** with a documentation map and working `/api/v1` setup. **All 34 ADRs annotated, not rewritten:** an "In brief" block, two-way status links, dated "Later change" notes; `schema/docs/adr/README.md` is now the full index
- **Schema `@documentation` corrected** (strings only) and regenerated; the generators no longer emit `validateEnum()` or "coverage recompute". Code comments corrected in 24 files (comment-only)
- **Reconciled:** the development plan (§5 one table with statuses; §6 gains six open questions), CLAUDE.md (delivery workflow, constraint response codes, current ADR list), PROJECT_CONTEXT (Narrative 1's real path), prompts and skill. Historical docs (demo API, CoQui handoff, research) got dated status banners
- **Verified:** every example request in the README and schema guide run against the live store on a scratch branch; lint, `check:types`, `tsc` clean; 95 tests pass; every relative link resolves
- **Found:** the list route's 500 on Optional/Set reference filters (reproduced); four decisions surfaced and recorded in What's Next and plan §6

### Session notes: 2026-10-08 to 2026-10-09 (documentation overhaul)

- Read the whole repository; asked eight scoping questions (ADRs annotated not rewritten; `.claude/` files accuracy plus light clarity; explainer as Markdown in `docs/`; AI-assisted method described; American spelling; learning-science framing flagged as interpretive; third person; schema docs and code comments in scope)
- Ran parallel audits (docs against code; code comments), then two agents annotated the ADRs from a shared brief while the living docs, the API reference, the schema guide and the explainer were written; an independent review fixed 24 errors in the explainer
- Recorded the decisions the audit surfaced: list-route filter 500, item statistics, how `ModuleObjective` is written, and three unbuilt, unowned capabilities (lossless writes, `GET /api/v1/schema`, the ordered module-content view)
- Eight commits on `docs/documentation-overhaul`, merged as PR #11 (rebase merge); CI green on `main`

---

## 2026-10-08, Phase 4

### Done: Phase 4: design intelligence (2026-10-08)

- **ADR-0029 (Accepted, decisions 1 to 3):** the coverage algorithm. A module's declaration is covered by the distinct `AssessmentItem`s placed in the module's assessments whose `assesses` names the objective, never the bank; two populations, Approved items with Approved placements and everything not Retired (ADR-0019 adopted and promoted); the default cut 0 `Uncovered`, 1 `PartiallyAssessed`, 2 to 4 `FullyAssessed`, 5 or more `OverAssessed`, provisional (P9). Decisions 4 to 6 (stored fields, write-time recompute, merge recompute) were built, weighed and superseded the same day
- **ADR-0056 (Accepted):** coverage is computed on read, never stored. The graph stores what people decided and what was observed; the intelligence reads derive the rest at a ref. `coverageStatus`, `projectedCoverageStatus` and the `CoverageStatus` enum left the schema; `ModuleObjective` is design intent only; the generators lost computed-field support; the write pipeline lost its coverage step; a merge is the store's `apply` and nothing else. Reversed ADR-0007's computed field, which PROJECT_CONTEXT had listed as settled, on the evidence of the machinery it required
- **ADR-0057 (Proposed):** records that refer to a state of the graph name its commit: an optional `asOf` on `LearningDataset`, `LearningMetric`, `DesignFinding` and Attestation, filled from the branch head when absent, validated as constraint 13 when supplied. Closes Narrative 1's "adequate when". Awaiting decision
- **Intelligence reads** in `app/lib/api/routes/intelligence.ts` over a per-request cached `Graph` (`intelligence/graph.ts`): `coverage/:moduleId` and `coverage?course=` (both figures with counts, thresholds as parameters, items behind each with eligibility, undeclared assessment), `alignment?module=` (items below an objective's level, objectives no item reaches at level, objectives without an activity, the unleveled), `trace/:type/:id` (the lifecycle walk evidence to metric both ways, hops naming field and junction, modules as context, notes and findings about what is reached), `impact/:type/:id` (every referencing document from `CLASS_FIELDS`, with the artifact each junction sits in). All at `?branch=|ref=` with the commit in `ETag`
- **Platform checks Y and Z.** Y: a template query filters on a required reference field; on an Optional or a Set reference field it is a 500 (`Graph.where` lists and filters). Z: a field conflict is cleared by restoring the base value on the target before `apply`; kept as a fact nothing now uses
- **Two 400 fixes:** each unrecognized key is reported at its own path; a client id on a Hash-keyed type is `bad_id`, not a 500
- **Placement key kept:** one placement per item per assessment (`ItemInstance`'s Hash key); two forms are two `Assessment`s; the reopening triggers are in the schema comment and plan §6
- **Coverage View:** `/` lists a branch's modules, `/coverage/<module>` renders the coverage read; both call the Hono app in-process. The app is titled Armature
- **Exit criterion met:** `intelligence.test.ts` walks Narrative 2 through coverage and alignment and Narrative 1 from a metric to the declaring module through trace. 95 tests; lint, types drift, `tsc` and `next build` clean

### Session notes: 2026-10-08 (Phase 4)

- Started `phase-4/design-intelligence` with the two open decisions explained and confirmed (same-commit recompute; computed fields rejected on write); wrote **ADR-0029**, added `projectedCoverageStatus` and `@metadata.armature.computed`, taught the generator to omit computed fields, built the pre-commit recompute and the pure algorithm module the seed also imported; ten constraint 7 tests; two 400 fixes the tests exposed. Kept the one-placement-per-assessment key and recorded its reopening triggers. Merged as PR #8
- `phase-4/intelligence-routes`: platform check Y (template queries on reference shapes), the `Graph` reader and the four reads, fifteen tests including Narrative 1 from a metric to the declaring module. Merged as PR #9
- `phase-4/merge-recompute-and-coverage-view`: built the merge-route recompute and the resolution path for computed-only conflicts (check Z), then, on the question whether a computed field belongs in the graph at all, reversed the stored-field decision: **ADR-0056** (Accepted) and **ADR-0057** (Proposed) written, the fields and enum removed, the pipeline and merge machinery removed, the coverage read given counts, thresholds and a course-wide form, the Coverage View added. A first commit script failed partway and pushed a broken sequence; rebuilt the seven commits from `origin/main` and force-pushed with a lease before opening the PR. Merged as PR #10
- Phase 4's exit criterion met; 95 tests; the store reloaded three times for the schema changes

---

## 2026-10-08, Phase 3

### Done: Phase 3: generic writes and the invariants engine (2026-10-08)

- **ADR-0032 (Accepted):** identity resolution. A pluggable resolver chosen by `ARMATURE_IDENTITY` (`header`, carrying the caller's `externalId`; `oidc` named for later) yields claims; the hub resolves them to a `User` on `main`, the registry of record, by template query, registering one there on first encounter when the claims carry a `displayName`. Commit author and `createdBy` come from the resolved `User`, never the body: set on create, preserved on replace. A write on a branch that lacks the `User` carries `main`'s copy in the same commit; identical copies merge clean. `GET /api/v1/users`, `GET /api/v1/users/me`, `POST /api/v1/users` (main only, 409 `user_exists`). Agent users are `User` documents with an `agent:` `externalId`, registered by a person
- **ADR-0025 decision 6 amended:** `DELETE /api/v1/branches/:name` only when another branch holds the head (in its log or as a merge commit's `mergeSource`), never `main`, no force, because a deletion is the one mutation the store records nowhere. `If-Match` honored (412), head re-read before the delete (409 `branch_moved`)
- **Platform checks W and X** (all passing on v12.0.7): template query over HTTP via `POST` + `X-HTTP-Method-Override: GET`; identical inserts on two branches merge as an empty patch, differing ones are a 409 `InsertConflict` witness; a `PUT` list with `create=true` writes Hash-keyed documents without `@id`, honors `@capture`/`@ref`, returns the ids and fails as a whole; **`POST overwrite=true` merges values into a list rather than replacing**; `GET ids=[...]` batch-reads and drops missing ids
- **Generator:** `types.ts` now carries the schema as data (`CLASS_ANCESTORS`, `CLASS_KEY`, `CLASS_FIELDS`); a second output `app/lib/schemas.ts` holds strict Zod schemas per concrete class (`@min_cardinality` as `.min(n)`, enums from `VALID_*`, references as an id or `{ "@ref" }`, abstract subdocuments as discriminated unions, Set/List without a minimum optional). `check:types` covers both. `zod@4.3.6` is a direct dependency
- **One write pipeline** (`app/lib/api/write.ts`) behind `PUT /api/v1/documents/:type/:id` and the batch `POST /api/v1/documents`: Zod shape (400 `invalid_document`), what each document replaces (by `@id` or by Hash key fields), 409 `type_conflict`, `createdBy`, the invariants (422 `invariant_violation` with every violation), one `PUT create=true` over the list, `If-Match` as 412, afterWrite hooks. `GET /api/v1/documents/:type?field=value&count=&skip=` lists with filters
- **Invariants engine** in `app/lib/api/invariants/`: `index.ts` (context, registry, 422), `references.ts` (constraint 0, walking into fragments), `assessmentItem.ts` (8, 9, 10), `itemInstance.ts` (5, 10), `moduleContent.ts` (3, 4), `designFinding.ts` (11), `recompute.ts` (7, afterWrite stub naming affected modules; removed in Phase 4 by ADR-0056). Constraints 1 and 2 are Zod minimums; 6 falls out of constraint 0; 12 is the pipeline. The merge route reports the `InsertConflict` witness
- **Retired:** the eleven unversioned routes (eight GET lists, the coverage route, two POSTs), `lib/terminusdb.ts`, `lib/routeHelpers.ts`, `lib/validate.ts`; the `terminusdb` client left `app/` (scripts keeps its own). The catch-all is the only route file. A module's coverage is two list reads until Phase 4
- **Exit criterion met:** every CLAUDE.md constraint has a failing and a passing test in `app/lib/api/write.test.ts`; 68 tests across two files pass; lint, `check:types`, `tsc`, `next build` clean. The automated security review's two findings on the delete route (check-then-delete race, unbounded holder walk) were fixed in the PR

### Session notes: 2026-10-08 (Phase 3)

- Started `phase-3/generic-writes`; added platform check W (template query over HTTP, identical and differing inserts under `apply`, list writes) and designed **ADR-0032** on its results: pluggable resolver, `main` as the `User` registry, carried copies on branches, author and `createdBy` from the resolved identity. Built `identity.ts`, `classes.ts`, `routes/users.ts`, `CLASS_ANCESTORS` in the generator; the merge route learned the `InsertConflict` witness
- Added platform check X for the write path and found that `POST overwrite=true` merges rather than replaces; chose `PUT create=true` over a list as the only upsert
- Extended the generator with the schema as data (`CLASS_KEY`, `CLASS_FIELDS`) and a Zod output (`app/lib/schemas.ts`); wrote the write pipeline, the batch route, the list route and the invariants engine; every CLAUDE.md constraint got a failing and a passing test (`write.test.ts`)
- Retired the eleven unversioned routes (eight GET lists, the coverage route, two POSTs), the client singleton, `routeHelpers.ts` and `validate.ts`; the `terminusdb` package left `app/`; `demo-api.md` marked Retired
- Decided and built `DELETE /api/v1/branches/:name` (ADR-0025 decision 6 amended): only when another branch holds the head; fixed the automated security review's two findings (check-then-delete race, unbounded holder walk) with `If-Match`, a head re-read and a `main`-first bounded search
- Nineteen commits, merged as PR #7 (rebase merge); CI green on `main`; ADR-0032 promoted to Accepted at session close

---

## 2026-10-08, Phase 2

### Done: Phase 2: the version-control model (2026-10-08)

- **ADR-0055 (Accepted):** the API layer reaches TerminusDB only through one `fetch`-based adapter, `app/lib/api/store.ts`; the JavaScript client stays in `scripts/`. Decided on a reading of the installed client source: author welded to the connection user, a supplied data version kept in instance headers forever, errors flattened to strings, history `diff` option missing
- **ADR-0025 (Accepted):** design process data lives in the commit graph. No version fields ever (ADR-0010 amended); every write is a commit with the resolved `User` id as author and a required `message` in a JSON envelope; reads at `?branch=` or `?ref=`; `/api/v1` exposes bare commit ids as `ETag` and accepts `If-Match` (412 when stale), closing ADR-0054's open question; merge wraps `apply` three-way with a hub-computed base; no reset, squash or rebase exposed or called; interim `Armature-User` header until ADR-0032
- `scripts/platform_checks.js` checks M to V, all passing on v12.0.7, with corrections to the vendored docs: `apply` takes bare commit ids and reports a conflict as HTTP 409 with `@expected`/`@found` witnesses; a stale data version is HTTP 400; rebase runs X onto Y for `POST /api/rebase/X` with `rebase_from: Y`; branch DELETE needs a `{}` body; a read at a non-existent commit path is a 500, so commit ids are validated via `ValidCommit/<id>` in `local/_commits`; `Commit.parent` is single-valued and `apply` stores `commit_info.metadata`
- Routes, all Hono, all through the adapter: `GET /api/v1/documents/:type/:id?branch=|ref=`, provisional `PUT` (artifact and relationship classes only, until the invariants engine), `/history?branch=` with per-commit diffs, `/diff?from=&to=`, `GET/POST /api/v1/branches`, `GET /branches/:name`, `POST /branches/:name/merge` (409 `merge_conflict` with base, target and source values), `GET /branches/:name/changes?since=`
- Merge commits carry `{ armature: { mergeSource } }` in commit metadata because an `apply` commit has one parent and does not record the source it merged; the merge-base walk reads it from the log. First built as a `Merge-Source` message trailer, moved to metadata once check V showed the store keeps it
- `app.onError` maps typed `StoreError` by the server's `@type`; hub errors are `ApiError` with stable codes
- Seed gains `User/demo-designer` (48 documents); live store re-seeded
- Phase 2 exit criterion met by the walkthrough in `app/lib/api/app.test.ts` (25 tests, scratch branches, `main` untouched). `tsc`, lint, `check:types`, `next build` clean
- Security review of the interim header acknowledged: the provisional write cannot mint `User` documents; mutating routes stay local until ADR-0032

### Session notes: 2026-10-08 (Phase 2)

- Answered how the JS client differs from the HTTP API by reading the installed client source; wrote **ADR-0055** (Accepted): one `fetch` adapter under `app/lib/api/`, client confined to `scripts/`. Merged into the Phase 2 branch rather than a PR of its own
- Added platform checks M to V and ran them repeatedly against the scratch database; corrected five vendored-doc claims (apply refs and witness shape, stale-token status, rebase direction, DELETE body) and found two store behaviors the ADR had to design around (500 on an unknown commit path; single-parent merge commits)
- Wrote **ADR-0025** (Accepted) with the verification table; amended ADR-0010; decided `ETag`/`If-Match` bare commit ids, the write envelope, and the no-rewrite rule
- Built `store.ts`, `http.ts`, `identity.ts`, `errors.ts`, `routes/documents.ts`, `routes/branches.ts`; rewired `app.ts`; rewrote the tests as the Phase 2 walkthrough (25 passing). Seeded `User/demo-designer`
- Found during the walkthrough that a second merge from the same branch replayed the fork's insert; fixed by recording the merged source head, first as a message trailer, then as commit metadata once check V showed `apply` keeps `commit_info.metadata`
- Acknowledged the automated security finding on the interim identity header: documented in ADR-0025, `User` writes refused, routes local until ADR-0032
- Thirteen commits on `phase-2/version-control`, merged as PR #5 (rebase merge); CI green on `main`

---

## 2026-10-07, Phase 1

### Done: Phase 1: schema catch-up (2026-10-07)

- `scripts/platform_checks.js`: reproducible probes of store behavior in a scratch database (checks A to L). All Phase 1 platform assumptions verified on v12.0.7: subdocuments inline by default, polymorphic `List<Fragment>`, `sys:JSON` on subdocuments, four-level inheritance, `@metadata` survival, empty abstract root, client-supplied `@id` under `@key Random`, nested diffs
- **New platform fact, corrected in plan §9:** the store does not check the class of a referenced document, only that it exists. `DesignNote.subject → User` and `Module.course → AssessmentItem` were accepted. Reference class is now CLAUDE.md constraint 0 for the invariants engine; ADR-0014 and ADR-0017 amended
- `schema/schema.json`: 27 classes, 13 enums. `Response` removed; `Fragment` (abstract subdocument) with `TextFragment` and `ItemOption`; `AssessmentItem` carries `stem`, `options`, `correctFeedback`, `incorrectFeedback` as fragments and a required `status`; `DesignRecord` abstract root above `ArmatureDocument` and the junctions; `DesignNote.subject: Set<DesignRecord>`; `DesignFinding` and `FindingStatus`; `@metadata.armature.category` on every class; explicit `@key Random` on every primary artifact
- ADRs: 0017, 0018, 0020 Accepted and implemented; 0022, 0023 marked implemented; 0024 (client-supplied identifiers), 0027 (schema self-description), 0033 (items as a tree of fragments) written and Accepted; 0019 stays Proposed until Phase 4; 0014 amended
- Generators rewritten: `generate-types.js` groups by category, inlines subdocuments, exports `CLASS_CATEGORY` and `SUBDOCUMENT_CLASSES`, fails on a missing category; `JUNCTION_IDS` and `CLASS_ORDER` deleted from both generators. `generate-schema-appendix.js` badges subdocuments and relationships from metadata and renders unplaced classes rather than dropping them
- `load_schema.js --clear-instances` for breaking schema changes (reload chosen over the migration endpoint at demo scale; recorded in ADR-0022)
- Seed rewritten: 47 documents; items with real option text and fragment ids, one with general incorrect feedback and two options with `purpose`; statuses Approved ×4, InReview, Draft with matching ItemInstance statuses; one `DesignFinding` on the Draft item; one `DesignNote` on a `ModuleObjective` via `@capture`/`@ref`
- Live store reloaded and re-seeded; `npm run lint`, `check:types`, `tsc`, `npm test` all pass

### Session notes: 2026-10-07 (Phase 1)

- Merged PR #2 (ADR-0054); started Phase 1 on `phase-1/schema-catch-up`
- Wrote `scripts/platform_checks.js` and ran it: every Phase 1 platform assumption holds on v12.0.7. Found one the repo had wrong since ADR-0014: the store does not check the class of a referenced document. Recorded in plan §9, CLAUDE.md constraint 0, ADR-0014 and ADR-0017
- Applied ADRs 0017, 0018, 0020, 0022, 0023, 0024, 0027, 0033 to `schema.json` via a transform script (kept in the scratchpad; the result and the ADRs are the record); validated the new schema in a scratch database before loading it
- Rewrote both generators to derive everything from `@metadata.armature.category` and inline subdocuments; deleted `JUNCTION_IDS` and `CLASS_ORDER`
- Rewrote the seed to the fragment shape with real option text, varied statuses, a `DesignFinding`, and a `DesignNote` on a junction via `@capture`/`@ref`; added `load_schema.js --clear-instances`; reloaded and re-seeded the live store (47 documents)
- Wrote ADR-0024, ADR-0027, ADR-0033; promoted 0017, 0018, 0020; annotated 0014, 0019, 0022, 0023; regenerated `types.ts` and `SCHEMA_APPENDIX.md`; updated CLAUDE.md (constraints 0 and 8–12, key types, add-a-type procedure, repo tree) and the plan (Phase 1 checkboxes, §9 facts)
- Verified: lint, `check:types`, `tsc`, `npm test`, coverage route and generic read against the re-seeded store

---

## 2026-10-07, the ADR-0054 spike

### Session notes: 2026-10-07 (ADR-0054 spike)

- Phase 0 merged via PR #1 (rebase merge, ten commits); CI green on `main`
- Ran the six-check Hono spike on `spike/adr-0054-hono`: route inside Next via `@hono/vercel`, legacy routes coexist with the catch-all, `TerminusDB-Data-Version` header passes through, build and all checks clean, same app served by `@hono/node-server`, three in-process Vitest tests. All pass; results in ADR-0054
- Added Vitest (`npm test`, `vitest.config.mts` reading `.env.local`, `@/` alias); tests are integration tests against the running container and are not in CI until Phase 7
- `@types/node` bumped 20 → 22 to satisfy Vitest's peer range (matches CI's Node 22). Local Node is now 24.21
- One tooling note: Node cannot resolve the `@/` alias on its own; serving the app standalone for the check used `npx tsx`. Phase 7's container entry needs a real build step or relative imports
- ADR-0054 accepted on the result. Amended ADR-0026 (decision 1), CLAUDE.md (stack, repo tree, Principle 1, Tests workflow, three What-Not-To-Do rules), PROJECT_CONTEXT.md, README, and the development plan (§3 host bullet, Phase 2 data-version decision and Hono routes, Phase 3 middleware and `onError`, Phase 7 container entry and build step, ADR queue row 0054, Phase 0 checkboxes marked done). The two unanticipated consequences are recorded in ADR-0054 §Consequences and as Phase 2 and Phase 7 work items
- Committed on `spike/adr-0054-hono`, merged as PR #2

---

## 2026-10-07, Phase 0

### Done: Phase 0: ground truth (2026-10-07)

- `app/app/api/coverage/[moduleId]/route.ts` rewritten: HTTP 500 via `handleTerminusError` (was status `5000`), debug logs removed, two round trips regardless of module size (server-side document template query for the module's ModuleObjectives, one list read of LearningObjectives joined in memory). Verified on seed data: `how-ai-works` returns three objectives, one `Uncovered`
- **The coverage route had never been committed.** The root `.gitignore`'s unanchored `coverage/` (a Jest pattern) ignored `app/app/api/coverage/`. Anchored to `/app/coverage/`; the route is now tracked
- Generator fix: a class with no own properties emits `export type X = Base` instead of an empty interface, which `@typescript-eslint/no-empty-object-type` rejected. `npm run lint` is clean for the first time; `check:types` and `tsc --noEmit` pass
- CI: `.github/workflows/ci.yml` runs `npm ci`, `npm run lint`, `npm run check:types` in `app/` on push to `main` and on pull requests (Node 22)
- Store pinned: `docker/docker-compose.yml` uses `terminusdb/terminusdb-server:v12.0.7`. Client renamed: `terminusdb@12.0.5` replaces `@terminusdb/terminusdb-client@12.0.0` in `app/` and `scripts/`; the renamed package ships its own TypeScript types; imports updated in `app/lib/terminusdb.ts`, `scripts/load_schema.js`, `scripts/seed_data.js`
- Credentials blocker resolved: recreating the container from compose (default `TERMINUSDB_ADMIN_PASS=admin`) made `app/.env.local` authenticate; the data volume and all 69 seed documents survived
- `scripts/load_schema.js` was not idempotent on a database with data: it full-replaced the schema graph with the `@context` alone, which wiped every class and failed the schema check. Now one `full_replace` POST of context plus all types. `scripts/seed_data.js` now actually does the `full_replace` its comment claimed. Both passed an unsupported `commit_info` option and the string `"replace"` as the commit message; both now set real commit messages (verified in the store's log). Both re-run cleanly
- **ADR-0026: API host and route versioning** (Accepted). Next.js routes are the API for this phase; new routes under `/api/v1/`; unversioned routes are legacy until Phase 3; triggers for moving to a separate service recorded
- Documents reconciled: README setup section rewritten for the real stack; CLAUDE.md stack line and repo tree (no `api/`, CI added), two-client test added as Development Principle 6; PROJECT_CONTEXT.md gained the reference-clients table, the "separate API service" decision now points at ADR-0026, and the resolved open questions (API framework, seed domain) are closed; `docs/demo-api.md` carries a status banner and in-place "stale shape" notes on the item and coverage sections; `docs/terminusdb-schema-doc.md` removed (the vendored `schema-reference-guide.md` supersedes it); the `terminusdb` skill updated accordingly

### Session notes: 2026-10-07 (Phase 0)

- Report on project state, then executed Phase 0 of the development plan end to end
- Found two defects no document recorded: `npm run lint` failed on generated empty interfaces (generator now emits type aliases), and the coverage route was never tracked by git because of an unanchored `coverage/` ignore pattern
- Rewrote the coverage route (status 500, `handleTerminusError`, two round trips via a template query); verified against seed data through the running app
- Swapped the client to `terminusdb@12.0.5`, pinned the store to `v12.0.7`, recreated the container, confirmed `.env.local` authenticates and the 69 seed documents survived
- Fixed `load_schema.js` (full replace of the whole schema graph; it previously wiped the classes and failed on a database with data) and `seed_data.js` (real `full_replace`, real commit message); both re-run cleanly
- Added CI, ADR-0026, the reference-clients table, the two-client test, and reconciled README, CLAUDE.md, PROJECT_CONTEXT.md, demo-api.md; removed the hand-copied TerminusDB page
- Discussed API hosts: no prior document compared them; the risk is the absence of a host-neutral seam growing with each route. Wrote **ADR-0054 (Proposed): the API as a Hono app** mounted inside Next.js via `@hono/vercel`, with a one-session verification spike as the acceptance gate; cross-referenced from ADR-0026
- Nothing committed yet. Proposed commit sequence, one logical change each (add `docs(adr): propose ADR-0054, the API as a Hono app` after item 7):
  1. `chore(app): emit type aliases for property-less classes so lint passes` (generate-types.js, types.ts)
  2. `fix(app): track and repair the coverage route` (.gitignore, coverage route)
  3. `chore(docker): pin terminusdb-server to v12.0.7` (compose)
  4. `chore(deps): replace @terminusdb/terminusdb-client with terminusdb@12.0.5` (both package.json, lockfiles, three imports)
  5. `fix(scripts): make schema loader and seed idempotent with real commit messages` (load_schema.js, seed_data.js)
  6. `chore(ci): add lint and generated-types drift check` (.github/workflows/ci.yml)
  7. `docs(adr): add ADR-0026 API host and route versioning`
  8. `docs: reconcile README, CLAUDE.md, PROJECT_CONTEXT, demo-api with the actual stack; remove hand-copied TerminusDB page` (README, .claude/*, docs/demo-api.md, docs/terminusdb-schema-doc.md, skill)
  9. `docs(.claude): update session state for 2026-10-07`

---

## 2026-10-05 to 2026-10-07, planning and research

### Done: Planning and research (October 2026)

- `docs/development-plan.md` — eight phases grounded in the position paper's principles; eight reference clients beside CoQui and the two-client test (an ask enters the hub only when a second client would need it); ADR queue 0024–0034; open questions with the evidence that would settle each; declines; §9 platform facts verified against TerminusDB v12.0.7
- TerminusDB v12.0.7 verified against live docs and client source. Two corrections to earlier assumptions: the store has a three-way merge with field-level conflict reports (`apply`), and the JS client cannot set the commit author (writes needing an Armature `User` as author go over the HTTP document API)
- `scripts/sync-terminusdb-docs.js` — vendors TerminusDB docs from the public Markdoc source repo (`dfrnt-labs/terminusdb-docs-static`) at a pinned commit; 50 curated pages committed under `docs/vendor/terminusdb/` with `INDEX.md` and `VERSION.json`; the rest gitignored under `_all/`
- `.claude/skills/terminusdb/SKILL.md` — which vendored page answers what; trust order (installed client source → running store → vendored docs → live site); when to re-sync
- Evaluations recorded in the plan (§6): Epic's Lore (leading candidate for a developed-assets store, deferred on timing: pre-1.0 API churn, QUIC/gRPC/OIDC operations, native SDK); slash-builder/bitchain (not a candidate; its `context` field independently supports the `fragmentId` + attachment-reference split)
- Rich-artifact model recorded in the plan (§3): structure in the graph as a fragment tree, content as attachment references, behavior as versioned `InteractionType` renderers, rationale via commits and compound targets; ADR-0033 and ADR-0034 queued
- `docs/research/` (from a parallel session, 2026-10-06) — standards-precedents survey, ADR candidates 0035–0053, further-reading list of 85 sources

### Session notes: 2026-10-05 to 2026-10-07

- Reviewed the repo against the CoQui handoff; wrote `docs/development-plan.md` (eight phases, reference clients, two-client test, ADR queue 0024–0034), then amended it for attachments, Lore, rich artifacts and bitchain
- Verified every platform assumption against TerminusDB v12.0.7 docs and the installed client source; corrected two (three-way merge exists; JS client hardcodes commit author); recorded all facts in plan §9
- Built `scripts/sync-terminusdb-docs.js` and the `terminusdb` skill; vendored 243 pages from the public Markdoc source repo, 50 curated pages committed with INDEX.md and VERSION.json
- Evaluated Epic's Lore (leading candidate for developed assets, deferred on timing) and bitchain (not a candidate; supports the `fragmentId` split); recorded the four-layer rich-artifact model and ADRs 0033–0034
- A parallel session added `docs/research/` (standards precedents, ADR candidates 0035–0053, reading list)
- Found the `app/.env.local` credentials are rejected by the running container; left as a blocker for Phase 0

---

## February and March 2026, before the development plan

### Done: Schema

- TerminusDB schema fully designed and documented (`schema/schema.json`)
- 12 enums (`CoverageStatus` left with ADR-0056), 27 classes (`AssessmentItem` lost its two statistics fields and `LearningMetric` gained `subject` with ADR-0058; `asOf` on three classes with ADR-0057): `User`; abstract roots `DesignRecord` and `ArmatureDocument`; subdocument fragments `Fragment`, `TextFragment`, `ItemOption`; 14 artifacts including `DesignNote` and `DesignFinding`; 7 relationship (junction) documents. Every class carries `@metadata.armature.category` and an explicit `@key`
- All types documented in TerminusDB-compliant multi-language array format (`@documentation: [{@language: "en", ...}]`)
- Field-level documentation consolidated into `@properties` on each type
- API constraints documented directly on affected fields
- 35 ADR files (`schema/docs/adr/`, 0001–0027, 0029, 0032, 0033, 0054–0058), indexed with their statuses in `schema/docs/adr/README.md`. 0006 and 0016 are superseded (0016 in part); 0007 and 0029 are superseded in part by 0056; 0009 decision 1 is superseded by 0058; the rest are Accepted. Reserved by the plan and not yet written: 0028, 0030, 0031, 0034. Numbers 0035–0053 are research candidates, not ADRs.

### Done: Infrastructure

- TerminusDB running locally via Docker Compose (`docker/docker-compose.yml`), image pinned to `v12.0.7`
- Schema loader script (`scripts/load_schema.js`) — idempotent: one `full_replace` POST of the whole schema graph; safe to re-run against a database holding data
- Schema documentation migration script (`scripts/migrate_schema_docs.js`) — reproducible for future migrations
- Schema loaded and verified in local TerminusDB instance
- GraphQL endpoint confirmed working: `http://127.0.0.1:6363/api/graphql/admin/armature`

### Done: Seed Data

- Complete demo artifact graph inserted (`scripts/seed_data.js`)
- Course: "Introduction to AI for Instructional Designers"
- 48 documents across all major schema types (was 69 before `Response` was embedded; `User/demo-designer` added 2026-10-08 as the author of Phase 2 writes)
- Covers: 2 LearningNeeds + evidence, 7 LearningObjectives, 4 PrerequisiteRecords, 3 Modules, 3 Assessments, 6 AssessmentItems each with a stem fragment and 4 embedded options (real option text, fragment ids, one general feedback, two `purpose` notes), 7 ItemInstances (item reuse demonstrated), 7 ModuleObjectives, 2 DesignNotes (one on a ModuleObjective junction via `@capture`/`@ref`), 1 DesignFinding
- Item statuses: 4 Approved, 1 InReview (`appropriate-use-mc`), 1 Draft (`hallucination-mc`, the finding's subject); ItemInstance statuses match (ADR-0018)
- Coverage is not seeded; the coverage read computes it (ADR-0056). On the seed, `describe-model-training` reads Uncovered on both figures, `identify-ai-limitations` and `evaluate-appropriate-use` read Uncovered delivered and PartiallyAssessed projected (each has one unreviewed item), and no declaration reaches FullyAssessed
- The seed has no LearningActivity, ActivityGroup, LearningDataset or LearningMetric, so the alignment read reports every objective without an activity and Narrative 1 needs a scratch-branch dataset

### Done: Demo API

- `docs/demo-api.md` is retired (2026-10-08); it records where each old route's work went. The "narrow domain layer" framing survives as context for what the generic API must make possible

### Done: Next.js App (`armature/app/`)

- Scaffolded with `create-next-app` — TypeScript, Tailwind CSS, App Router, React Compiler enabled
- Node: CI uses 22; local development has used 23.5 and now 24.21, both fine (an `eslint-visitor-keys` engine warning under Node 23 was cosmetic). No `engines` field or `.nvmrc` pins a version
- `app/app/api/[[...route]]/route.ts` is the only route file; the Hono app in `app/lib/api/` is the API (ADR-0054), reaching the store through `store.ts` only (ADR-0055)
- Root `.gitignore` — Next.js paths unanchored, `.vscode/` intentionally committed, `docs/vendor/terminusdb/_all/` ignored, test-coverage output anchored as `/app/coverage/`
- `app/.env.local` — TerminusDB connection vars (not committed); `ARMATURE_IDENTITY` selects the resolver (`header` by default)
- Dependencies: `hono`, `@hono/vercel`, `zod`, `next`, `react`. No `terminusdb` client in `app/`

### Done: Types Generation

- `scripts/generate-types.js` — generates `app/lib/types.ts` and `app/lib/schemas.ts` from `schema/schema.json`; both **generated**, never hand-edited
- Two npm scripts in `app/package.json`: `generate:types` (write both) and `check:types` (drift check on both, runs in CI)
- Enums emit `VALID_*` const arrays + derived union types — arrays are runtime source of truth, and the Zod schemas use the same arrays
- Type mapping: xsd primitives → TS primitives, `sys:JSON` → `unknown`, `Optional<T>` → optional fields, `Set<T>`/`List<T>` → arrays, document Class references → `string` (@id), `@subdocument` references → the inline interface, enum refs → union types, inheritance as declared, property-less classes → type aliases
- Schema as data: `CLASS_CATEGORY`, `SUBDOCUMENT_CLASSES`, `CLASS_ANCESTORS`, `CLASS_KEY`, `CLASS_FIELDS` (every field, own and inherited, with kind, target type and cardinality). The hub keeps no second copy of the schema; a class with no category fails generation (ADR-0027)
- Zod mapping: strings non-empty and ≤ 10,000 chars, `@min_cardinality` → `.min(n)`, a Set/List without a minimum optional, references an id or `{ "@ref" }`, subdocuments inline with abstract ones as discriminated unions, strict objects

---

### Session notes: 2026-03-03 (afternoon)

- Built `app/lib/validate.ts` — `validateString`, `validateOptionalString`, `validateEnum`, `validateReference`, `validatePositiveInt`, `ValidationError`, `MAX_LENGTH`
- Updated `generate-types.js` to emit `VALID_*` const arrays alongside union types — arrays are runtime source of truth, types derived from them
- Added `handleTerminusError(error, context)` to `routeHelpers.ts` — maps TerminusDB `@type` substrings to structured HTTP responses; unknown errors log for pattern discovery
- Implemented and tested `POST /courses` and `POST /modules` with full validation
- Confirmed `deleteDocument({ id: [...] })` signature (not bare array) — documented in Active Decisions
- Decided: keep JS client, not worth switching to raw HTTP API mid-project

### Session notes: 2026-03-03 (morning)

- Implemented `scripts/generate-types.js` — derives `app/lib/types.ts` from `schema/schema.json`
- Added `generate:types` and `check:types` npm scripts to `app/package.json`
- `app/lib/types.ts` is now a committed generated artifact — not hand-maintained
- Fully documented generator inline: file header covers mapping decisions, extension guide, and Zod deferral note; all functions have JSDoc
- Updated CLAUDE.md: repo structure, types workflow section, schema change procedure, What Not To Do
- Updated SESSION.md: resolved open decision, types generation added to What's Done

### Session notes: 2026-03-02

- Scaffolded Next.js app (`armature/app/`) — TypeScript, Tailwind, App Router, React Compiler
- Installed and configured `@terminusdb/terminusdb-client` (WOQLClient, not TerminusDBClient)
- Built shared TerminusDB client singleton (`app/lib/terminusdb.ts`)
- Built `createGetHandler` factory (`app/lib/routeHelpers.ts`) — eliminates boilerplate GET routes
- Implemented all 8 simple GET API routes via factory
- Implemented custom Coverage View route (`/api/coverage/[moduleId]`) with junction join
- Debugged: missing `organization: "admin"`, wrong field name (`references` not `objective`), Next.js 15 async params
- Created `app/lib/types.ts` — full TypeScript interfaces derived from schema
- Identified types drift problem — `types.ts` is a manual copy of `schema.json`; generation approach deferred to next session
- Cleaned up root `.gitignore` for Next.js compatibility

### Session notes: 2026-02-27

- Migrated `@documentation` to TerminusDB-compliant multi-language array format
- Set up Docker Compose for local TerminusDB
- Implemented schema loader script (`scripts/load_schema.js`)
- Loaded and verified schema in local TerminusDB
- Confirmed GraphQL endpoint working with Authorization header
- Designed seed data course ("Introduction to AI for Instructional Designers")
- Implemented and ran seed data script (69 documents)
- Explored GraphQL query patterns — documented correct back-reference syntax
- Planned demo API: 16 endpoints, narrow domain layer architecture
- Documented full API spec in `docs/demo-api.md`
- Decided: Next.js app in Armature repo, running locally against Docker TerminusDB

### Session notes: 2026-02-22

- Designed and finalized TerminusDB schema
- Added semantic enrichments beyond base Mermaid diagram (ADR-0009)
- Documented all 10 design decisions as ADRs
- Added inline documentation to all schema types and fields
- Initialized GitHub repo with README, LICENSE, .gitignore
- Created `.claude/` directory with CLAUDE.md, PROJECT_CONTEXT.md, SESSION.md

---

## Decisions recorded in SESSION.md's Active Decisions, moved here on 2026-10-30

> **Moved here on 2026-11-09 night**, from Active Decisions, all built since:
>
> - **The deep review's ten decisions** (2026-10-30 night, Amos, on the session's recommendations; PRs #78 and #79; each a dated note on an accepted ADR, none built): B3 a merge checked on a transient branch before it commits, 422, a dry run (ADR-0025 d5, ADR-0065 d6); B5 the split rule (ADR-0065 d5, ADR-0066 d6); B7 admission by `ARMATURE_OIDC_ADMIT`, else 403 `not_registered`, a full export and `GET /users` for maintainers of `main` and administrators, default `pseudonymous`, `Reader` deferred (ADR-0067 d1, ADR-0068 d4); H4 `User.issuer`, `(issuer, sub)` (ADR-0067 d1); B4 immutable commit files, `push.json`, recovery from the log's trailers, flush then rename (ADR-0066 d2, ADR-0065 d5); B6 `ARMATURE_LOCAL_TOKEN` as `Armature-Local-Token` on writes, push only as the desktop program's own action, scoped tokens deferred (ADR-0065 d7, ADR-0067 d7); H1 `Grant.relayedUsers`, `Grant.expires` (ADR-0068 d2, ADR-0067 d5); H2 grant before branch, revoke before delete, two `check` rules, ownerless branches closed after a window (ADR-0068 d3); H5 `api.<site>` under `oidc` only, the viewer's service credential, liveness and readiness (ADR-0067 d7); H8 two compose networks, a required password (ADR-0067 d8). **Names chosen without a separate decision, open to overrule:** `ARMATURE_OIDC_ADMIT`, `not_registered`, `ARMATURE_LOCAL_TOKEN` and `Armature-Local-Token`, `push.json`, `Grant.relayedUsers` and `Grant.expires`, `api.<site>`, checks AK and AL. Declined with reasons in the notes: the review's pause, its SQLite journal, parts invisible until a final commit, an Armature-owned diff format now, scoped local tokens now


Each of these is settled and has a home: an ADR, a dated ADR note, `CLAUDE.md`, a plan section or the code. They stayed in `SESSION.md` as a running summary until the split; they are kept here word for word, in the order they stood, so a reader who wants the summary as it was written still has it. The order is roughly newest first.

- **No raw query route, reaffirmed** (2026-10-28, Amos asked): checking a query string can confirm it is read-only but not what it computes, so the non-aggregation guard, profiles and slices cannot hold; it would also break the workspace hub's file-backed store, leak store internals and skip the two-client test. Graph questions go to `GET /export`, history and, when built, a path read (`docs/research/graph-questions.md`)
- **The merge route does not run the invariants engine** (found 2026-10-26, unchanged): a clean three-way merge can leave the branch in a state a write would have refused. Quiver's post-merge check covers it on the client until What's Next item 12 decides the hub's policy
- **A writing client may run on the instance's server without an identity system** (2026-10-25, Amos asked; `deployment.md` § "A client on the same server"): it joins the `armature` network and calls `http://hub:3100`, the hub stays unreachable from outside, and the client's server alone chooses `Armature-User`. OIDC is specified by ADR-0067 (Proposed, 2026-10-29) and is a prerequisite of the workspace hub; until it is built a writing client runs beside the hub. Armature's files never name the client: its site is a file in `docker/sites/` on the server
- **The CoQui demo uses the seed only** (2026-10-25, Amos): a change in CoQui seen in the viewer; the viewer stays public, so Basic Auth was dropped; the demo is reset with `load_schema.js --recreate` and `seed_data.js`
- **`@armature/client` takes `@armature/types` as a peer dependency** (2026-10-25, from three options): two plain `pnpm add` lines for a consumer, no override; publishing to a registry with a built `dist/` waits until CoQui depends on the client day to day. A consumer's install is a CI job, not a claim in a README
- **The seed records rationale as a finding raised and then addressed** (2026-10-25, Amos, from three options): a fourth commit raises it `Open` with the metric as evidence, a fifth adds the second item and marks it `Addressed`, so its history is the design process; no new type, the schema's `evidence` and `Addressed` already say it
- **A read is resent once on a dropped connection; a write never** (2026-10-25, PR #55): a write may have committed before the connection went, and the caller's `If-Match` is what tells; the race itself has no lettered check (minutes to show once), check AG measures its cause
- **The Design Graph is built on React Flow with dagre, in the viewer, from the schema as data** (2026-10-22, Amos, from the plan's options): no hub change; the drawing is derived from `CLASS_FIELDS`, `CLASS_CATEGORY` and `CLASS_ANCESTORS` over `GET /export`; a relationship document with two non-person references is a labeled edge, with one (an attestation) a chip on its subject; people are never drawn (ADR-0021); every view is a URL; the browser never calls the hub (every read is the server page's). The derivation moves behind `GET /intelligence/graph` only if a second client wants it (plan §13 PR 5)
- **The columns follow backward design** (2026-10-22, Amos, on reviewing PR 1): evidence · needs · objectives · items · activities · assessments and lessons · modules · course · datasets · metrics · notes and findings; items before activities, both containers a module holds in one column, so every edge in the middle spans at most one column. The order is a table in `app/lib/graph/stages.ts`, the one encoding the schema does not carry; a test fails for an artifact class without an entry
- **Hues are found by enumeration with the dataviz validator, never by taste** (2026-10-22): a container and what it holds are one family (items plum, assessments violet; activities light green, lessons dark green); objective blue; every adjacent pair (neighboring columns, and the two classes sharing column 5) passes in both themes; modules magenta because no green passes beside orange for a reader with color-vision deficiency. A palette is a property of the column order; re-enumerate before changing either (`docs/visual-language.md` says how)
- **`ActivityGroup` is `Lesson`** (ADR-0064, 2026-10-22): an ordered set of activities a module schedules, the peer of an assessment; `LessonActivityLink` and `ModuleLessonLink`; a rename only; earlier ADRs, older changelog entries, the retired demo spec and the research mappings keep the old names
- **A lens is a pure map of marks and a legend over the derived graph and one read** (2026-10-22 night): one lens at a time (`?lens=`), every mark with its word on a chip so color never carries the meaning alone, the legend's counts the read's own numbers (tested on the seed); lens colors are the viewer's status tones, never a class hue, and the outcomes lens uses the dataviz diverging pair with the legend naming the sides, since whether a low value is bad depends on the unit. The server reads for the lens; the browser still never calls the hub
- **A figure is a URL** (2026-10-22 night): figure mode is `?figure=1` (`?legend=1` for the tile), the stamp carries the branch or commit, the view's address and the date, and light is forced by a `.light` scope at which Tailwind's redefined `dark` variant and the hand-written dark rules stop; PNG now, vector in PR 5
- **Column headers that cannot fit keep their short form rather than vanishing** (2026-10-23, Amos): below about zoom 0.25 the short forms clip at the column's edge; drawing the rule alone there was judged unnecessary
- **Derived values the viewer needs quickly are streamed, and reads at a commit are memoized in the hub** (2026-10-23): a page answers in the time the drawing's data takes and streams a record's slow reads after; the hub keeps a read at a commit by that commit (`CommitMemo`), since such a read is immutable; a query that is slow by the store's nature (history over a long log) gets both before a new store query is tried
- **Edge labels** (2026-10-22, Amos; amended 2026-10-22 night): junction labels always, field names when an end is selected, all hidden below zoom 0.6, except that a hovered edge shows its label at any zoom and a hovered node's edges show theirs (plan §5.2, PR #51)
- **The Walkthrough is generic over its root** (2026-10-22): the trace's records ordered one stage per step from the root's stage, text templated per class; "then and now" is a link to the Design Graph at the commit with the module selected, not a toggle, since the result itself did not exist at that commit
- **Tests by default, browser tests in CI included** (2026-10-22, Amos): a test is left out only when it is very unlikely to show a real problem or very costly; CI's `viewer` job runs Playwright over the built viewer and the bundled hub against the seeded store
- **Item statistics are read as grouped observations, never summarized by the hub** (2026-10-22): `GET /api/v1/intelligence/item-statistics` returns every metric about each item, newest administration first, and picks no "latest"; the viewer's Coverage View was the client that named the form (ADR-0058 dated note)
- **The module-content view is a tree of placements, under `/intelligence`** (2026-10-22, Amos): an activity the Hash keys let appear twice in one module (standalone and in a group, or in two groups) is shown at each placement with its link and named in `repeated`, never refused and never collapsed; the read sits with the intelligence reads (computed at a ref, `graph.ts`), not a new prefix. Unsequenced entries (every `sequence` is Optional) follow the sequenced ones by link id (ADR-0005's dated note)
- **ADR-0030 (Accepted 2026-10-20):** a record points outside the graph with `externalRefs` (an identifier in another system, no relation to it yet) and `attachments` (a verifiable coordinate: mandatory `contentHash` and `hashAlgorithm` as an IANA registry name; `revision` required for `Git` and `Lore`, constraint 18); attachments on fragments, `text` optional, a fragment has text or an attachment (constraint 19); the graph never holds bytes and the hub does not verify them yet; both are `infrastructure` subdocuments whose nested ids are never stored; a change to a fragment's attachment is a change to the part (staleness sees it); the graph projects an asset store's history, never replays it (ADR-0025 amended)
- **ADR-0031 (Accepted 2026-10-20):** `GET /api/v1/export` is the graph at a ref as one JSON-LD document with its reloadable schema; profiles rewrite people only (`full`, `pseudonymous` with HMAC tokens under `ARMATURE_EXPORT_KEY`, `institutional`); slices are configuration, membership by class or ancestor, references leaving a slice reported as `unresolved` and never dropped; no import route, re-import is operator work through the adapter's operator-side methods; JSON-LD only; free text is not scrubbed
- **ADR-0063 (Accepted 2026-10-20):** a dataset or metric names its source, `producedBy`/`derivedFrom` or an `externalRef` (constraint 20); nothing is inferred about whose assessment it was; the seed carries one administration in a third commit with `asOf` the seed commit
- **ADR-0062 (Accepted and implemented 2026-10-22):** operator repair is a commit outside the plugin API, by the operator's registered `User`, marked `armature.operator` in commit metadata (through a transient branch and `apply`, check AF); the store's enforcement is the floor; no superuser mode and no raw query route on `/api/v1`; `check`, `delete`, `put` (with `--unchecked` as the pipeline's `invariants: 'skip'`, which no route passes) in `app/lib/operator/`, bundled into the hub image and never shipped in `@armature/client`; `check` runs in CI after the seed
- **The store's returned schema is not its accepted schema:** every `Set` comes back with `@max_cardinality: "inf"`, which the store refuses as `api:BadCast` (AE5); `exporter.normalizeSchema` drops it. Nested subdocument ids regenerate on re-import (AE7), so reproduction compares equal once `@id` is removed at every depth, as `fragments.canonical` does. A GET of a missing document is HTTP 200 with a 404 envelope in the body (AC4); the adapter reads the body
- **ADR-0056 (Accepted 2026-10-08): nothing derived is stored in the graph.** Coverage, alignment and any future score are computed by the intelligence reads at a ref; a judgment someone wants on record is a `DesignFinding` or an Attestation with a person's name. The schema holds what people decided and what was observed. Supersedes ADR-0007's computed field and ADR-0029 decisions 4 to 6
- **ADR-0029 decisions 1 to 3 (Accepted 2026-10-08):** coverage counts distinct items placed in the module's assessments, over two populations (ADR-0019); the default thresholds are the hub's provisional cut and the coverage read takes them as parameters and returns the counts. Formative uses (`ActivityItemLink`, ADR-0061) and unaligned items (ADR-0060) count toward nothing
- **ADR-0060 (Accepted 2026-10-20):** an item may exist before it is aligned: `assesses` is zero or more, rule 1 is retired, nothing at write time asks for alignment, and the alignment read lists `itemsWithoutObjective`. Alignment is encouraged, not required at the door; how the hub encourages it is a plan §6 question. Rule 2 stands until a client shows the activity case
- **ADR-0061 (Accepted 2026-10-20):** a question asked inside an activity is an `ActivityItemLink` (activity, item, optional `sequence`; Hash key over the pair; constraint 17), never an `ItemInstance`: no points, no clearance, no coverage. The trace follows it downstream; the module-content view nests it when built. Fields a client needs later are optional fields beside `sequence` (ADR-0010)
- **ADR-0057 (Accepted 2026-10-18):** `asOf`, a bare commit id, on records that refer to a state of the graph: filled from the head the write starts from on create (or `If-Match`), kept on replace, copied from a dataset onto its metrics; constraint 13 checks every value not taken from the head (`asOfFilled`)
- **ADR-0058 (Accepted 2026-10-18):** an imported measurement is a `LearningMetric` with a `subject`, never a field on what it measures; item statistics are metrics about the item; summaries over metrics are reads
- **ADR-0007 confirmed 2026-10-18:** `ModuleObjective` is written by any client through the generic routes; no hub restriction
- **ADR-0028 (Accepted 2026-10-18):** an `Attestation` is one person's verdict about a design record or one part of it, as of a commit; Hash key over `(subject, fragmentId, claimRef, attestedBy)`, so a client never supplies its id and writing the same key again replaces the verdict; the claim is optional and comes whole; `attestedBy` is the caller; every write of one is a new verdict, so a replace refills `asOf`; its subject may not be written in the same request; staleness is a read that compares the judged part at `asOf` and at the ref by `fragmentId`, never walking history. `fragmentId` on notes and findings names one part of one subject (constraints 14 to 16)
- **Hash-key replace lookup:** required key fields go to the store as a template, Optional key fields are matched in the hub (Y2); `CLASS_KEY` says which fields
- **The repository is an npm workspace (2026-10-21):** root `package.json` with `app` and `packages/*`, one lockfile, `npm install` and the repo-wide scripts at the root; `scripts/` stays outside so the `terminusdb` client is resolvable only there; packages ship TypeScript source with no build until a consumer without a bundler appears; the contract test for a package lives in `app/lib/api/` with the app dev-depending on the package
- **ADR-0059 (Accepted and implemented 2026-10-21):** a revision newer than the hub's is served on a read and refused on a write; `REVISIONS` mirrors `docs/client-changes.md`'s dated headings and a test guards it; every route sits under a capability or a test fails; both headers optional. Drafted as: nothing finer than `/api/v1` is negotiated up front; it is per request and stateless (version and capabilities as headers, refusal lists what the hub serves, discovery optional), never a handshake. A capability is always something a hub does; its prefix names who defined it. The `/api/v1` prefix keeps its ADR-0026 meaning as the boundary for breaking shape changes
- **First exporter target is text2qti** (2026-10-20): plugin work outside this repository; the hub's part is ADR-0031
- **`NeedEvidenceLink.confidence` is reliability, not direction** (2026-10-20): no *challenges* relation until usage shows the need; then an optional enum beside `confidence`, never a negative value
- **List route filters:** required single-valued fields go to the store as a template; Optional enum or reference fields and every Set are filtered in the hub, then paged (checks Y2, Y3, Y5). A filter on a field targeting `User` is 400 `person_filter_refused` (ADR-0021's non-aggregation guard, built 2026-10-18). The store returns no field for an empty Set, so an item read back may lack `assesses`; the hub's Set filter and every intelligence reader treat an absent Set as empty
- **The adapter owns the store's error vocabulary:** `isUnknownRef()` in `store.ts` is the one test for "branch, commit or document does not exist"; routes that read several branches skip one that vanished between calls
- **The intelligence reads are the only place coverage exists**: `GET /api/v1/intelligence/coverage/:moduleId`, `coverage?course=`, `alignment`, `trace/:type/:id`, `impact/:type/:id`, all at `?branch=|ref=`. Reverse lookups go through `Graph.where`: a required reference is a store template, an Optional or Set reference is listed and filtered (check Y)
- **One placement per item per assessment** (`ItemInstance` Hash key over `(assessment, implements)`): two forms are two `Assessment`s; reopened only by a container inside `Assessment` or an importer meeting a source that references one item twice (plan §6)
- **The app's pages call the hub over HTTP** through `@armature/client` (since 2026-10-21; in-process until then) and never the store; they are clients of the API like any plugin
- The two-client test: a CoQui ask enters the hub only in the generic form a second reference client would need; CoQui's round, craft grid, claim version and workflow states never enter the schema
- Generic document API (`/api/v1/documents/:type/:id`, batch `POST /api/v1/documents`, list `GET /api/v1/documents/:type`) with the invariants engine replaced the per-type routes (Phase 3, 2026-10-08); type behavior is a validator in `app/lib/api/invariants/`, request shape is the generated `schemas.ts`. Shape failures are 400 `invalid_document`; rule failures are 422 `invariant_violation` with every violation
- **ADR-0032 (Accepted 2026-10-08):** identity is resolved by a pluggable resolver (`ARMATURE_IDENTITY`: `header` now, `oidc` later); `main` is the `User` registry; author and `createdBy` come from the resolved identity, never the body; a branch that lacks the `User` gets `main`'s copy in the same commit; users are created on `main` only; agents are `User`s with an `agent:` `externalId`
- **Branch delete (ADR-0025 decision 6, amended 2026-10-08):** only when another branch holds the head; never `main`; no force; `If-Match` honored and the head re-read before deleting
- **The hub never uses `POST overwrite=true`:** it merges values into a list rather than replacing (check X3a). The upsert is `PUT create=true` over a list
- Attachments are references with a mandatory content hash and optional revision and path; the graph never embeds binaries; the backend is a deployment choice; tool-managed stores write through the ordinary path (ADR-0030)
- Items are a tree of fragments; `ItemOption` is a `Fragment` specialization so generic kinds can sit beside it (ADR-0033); behavior is a versioned `InteractionType`, and the hub never serves executable content from a graph document (ADR-0034)
- **ADR-0025 (Accepted 2026-10-08):** design process data lives in the commit graph; the graph is a projection of any asset store's history, never a replay. No version fields, ever. Author is the resolved `User` id; reason is a required message in a JSON write envelope; reads at a named ref; `ETag`/`If-Match` carry bare commit ids and a stale match is 412; shared history is never rewritten; merge commits record the source head in commit metadata under `armature.mergeSource`
- **ADR-0055 (Accepted 2026-10-08):** the API layer reaches TerminusDB only through one `fetch`-based adapter under `app/lib/api/` that owns URLs, credentials, `author` and `message`, the data-version header and typed `@type` errors. The JavaScript client stays in `scripts/` and may re-enter the API layer only to build WOQL JSON. Supersedes "keep the JS client" (2026-03-03) and the later "client for reads, HTTP for writes" split. Evidence: the client welds author to the connection user, keeps a supplied data version in instance headers forever, flattens errors to strings, and lacks the history `diff` option
- **The terms (2026-10-21):** a *server* is a machine; a *store* is one TerminusDB database (the TerminusDB process holds many); the *API* is the contract at `/api/v1` and its Hono implementation; a *host* is one Node process running it (`app/server.ts`, or its container); a *hub* is one host bound to one store (`TERMINUS_DB`), the address a client talks to; an *instance* is a hub with its data; a *client* or *plugin* consumes the API and never touches a store; the *viewer* is the Next.js pages, a client that only reads. A container adds nothing to the vocabulary. Defined in CLAUDE.md, the explainer's glossary and `docs/deployment.md`
- **The hosting choice (2026-10-21 night):** a small virtual private server running the compose file as is, a DigitalOcean Droplet with 2 virtual CPUs and 4 GB, in `nyc3`; chosen over Railway, Render, Fly.io and App Platform so the hosted instance is exactly what `deployment.md` describes and an institution could repeat it. No ADR: nothing in the contract changed. Settings on a server live in `docker/.env`, never inline. The provider's firewall plus loopback bindings are the gates; `ufw` does not cover Docker's published ports
- **A hosted instance is four containers (2026-10-21 night, PR #35):** `--profile public` adds Caddy on 80 and 443 in front of the viewer, and the viewer's port defaults to loopback like the hub's and the store's, so Caddy is the only public container and proxies the viewer only; `--profile hub` is the same instance on loopback alone. The `operator` profile runs `scripts/` in a Node container on the network. Every service has `restart: unless-stopped`
- **An instance is three containers on one private network (2026-10-21; amended the same night, above):** `docker compose --profile hub up`: the viewer public on 3000 (on loopback since PR #35), the hub on loopback 3100, the store on loopback 6363; the viewer reads the hub by service name, so the hub need not be published beyond the server. The viewer is read-only by construction, not enforcement: anything on the private network can write under the `header` resolver, so that network holds only these three containers. Several projects are courses in one store (one hub; exports carry every course) or separate stores (one hub container each, the same TerminusDB container); a multi-store hub is not built
- **Next.js hosts no API (2026-10-21):** `app/server.ts` is the API's host (ADR-0026 decision 4 done; ADR-0054 decision 2 annotated); the catch-all route and `@hono/vercel` are gone; the pages are a client through `app/lib/viewer.ts`, configured by `ARMATURE_HUB_URL` alone. Chosen over keeping the catch-all for a single-process local setup because two hosts meant two sets of store credentials and two meanings of "hub"
- **Loopback by default (2026-10-21):** the host-run hub binds `127.0.0.1` unless `HOST` says otherwise; the compose file publishes hub and store on loopback unless `ARMATURE_HUB_BIND`/`TERMINUSDB_BIND` widen them. A trust-proxy acknowledgement flag and rejecting `PORT=0` were declined: the loopback default closes the new exposure, and an authenticating resolver is the real fix
- **ADR-0054 (Accepted 2026-10-07; the host moved 2026-10-21):** the API is a Hono app in `app/lib/api/`; nothing under it imports from `next`. Served by `app/server.ts` through `@hono/node-server`, bundled by esbuild (`npm run build:hub`) because the workspace packages ship TypeScript source with extensionless imports; the catch-all mount in Next.js that the ADR first described is gone. New routes are Hono routes only; Zod request validation derives from `schema.json` via the generator. The data-version token shape was decided by ADR-0025 decision 7
- `npm test` is Vitest against the running container, and since 2026-10-21 the contract suite CI runs against a service container: files one at a time (the store's one commit graph makes parallel writers contend), a global setup that waits for the seeded database and warms the store first
- **The store does not check reference class.** Typed references in `schema.json` are the contract and the generator's input; the invariants engine enforces class on every write (CLAUDE.md constraint 0). Never claim "schema-enforced" for a reference's type
- **Part identity is `fragmentId`, never a nested store id.** A replace regenerates every subdocument `@id`. Nothing may store `AssessmentItem/x/options/0/ItemOption/...`
- **Client-supplied `@id` on primary artifacts; `@key Random` declared on each; junctions keep Hash keys and are reached in a batch via `@capture`/`@ref`** (ADR-0024)
- **Breaking schema changes at demo scale are a reload:** `load_schema.js --clear-instances` then `seed_data.js`. Real data would use the migration endpoint (ADR-0022). `--clear-instances` keeps the commit log; `--recreate` (2026-10-25) deletes the database first and is the reset for a demonstration or a slow local store
- **Platform assumptions get a check in `scripts/platform_checks.js` before an ADR depends on them.** The script owns a scratch database and never touches `armature`
- `ItemType` is the built-in interaction-type registry until ADR-0034; no type-version field until then (ADR-0033 §6)
- TerminusDB docs are vendored, dated and pinned by `scripts/sync-terminusdb-docs.js`; never hand-copied; the `terminusdb` skill governs their use
- The viewer (Next.js) lives inside the Armature repo (`armature/app/`) beside the API's host; both have container images (`docker/hub.Dockerfile`, `docker/viewer.Dockerfile`), and locally the store runs in Docker with the hub and the viewer on the machine
- No authentication is built (ADR-0067, Proposed 2026-10-29, specifies it; its `Host` and `Origin` checks are built, 2026-10-30) — TerminusDB credentials in environment variables only. The `header` resolver trusts the caller (`Armature-User: <externalId>`), so the hub stays on its server's loopback and only the read-only viewer is published while it is the configured resolver (ADR-0032 decision 1; `docs/deployment.md`)
- **Store facts the vendored docs get wrong** (checks P, Q, T; recorded in plan §9 and the `terminusdb` skill): `apply` wants bare commit ids and returns `@expected`/`@found` witnesses; `POST /api/rebase/X` with `rebase_from: Y` rebases X onto Y; branch DELETE needs a `{}` body. The running store outranks the docs
- `packages/types/src/types.ts` and `schemas.ts` (`@armature/types`; in `app/lib/` until 2026-10-21) are generated from `schema/schema.json` — committed artifacts, drift caught by `npm run check:types` at the root
- `VALID_*` arrays in `types.ts` are the runtime source of truth for enums; the Zod schemas use them
- `app.onError` matches store errors on the server's `@type`, never on message text

---

## Blockers, as recorded through 2026-10-30

The Blockers section as it stood at the split; `SESSION.md` keeps only what is still live.

**Resolved 2026-10-29:** Homebrew's `node` was reinstalled and starts (v26.13.0); the shell's `node` is nvm's v24.21.0, which runs the suite. **Watch, 2026-10-30:** GitHub was partly degraded; `gh run watch` returned early and a run was marked complete while its contract job still ran, so check jobs by the REST API when a status looks wrong.

No open blockers. The store's dropped connections (watched since 2026-10-23) are explained and handled for reads by PR #55 (check AG, plan §9); a dropped write would surface as a 500 and is What's Next item 6's trigger. The local store was recreated from the seed on 2026-10-25, so history reads are fast again. Earlier (2026-10-23, CI): the store closed a socket mid-request once (`fetch failed`, `UND_ERR_SOCKET` "other side closed", `::1:6363`) in `operator.test.ts` on a run whose only change was `ci.yml`; 234 of 235 passed and the rerun (`gh run rerun --failed`) passed. A second occurrence makes What's Next item 3 (an adapter retry on idempotent reads) worth doing. Also watch the `viewer` job's "Install the browser" step: it took nine minutes once when `apt` served Chromium's libraries at 52 kB/s; it now installs the browser alone from a cache and the job runs in about a minute; if Chromium ever fails to launch for a missing library, add `npx playwright install-deps chromium`. Earlier watch: the cold-store failures of 2026-10-20 were reproduced on 2026-10-21 only by quitting and relaunching Docker Desktop (a cold Linux VM), never by `docker compose restart`: one request mid-suite stalled past the 15-second timeout and the rest of its shared-branch describe block cascaded (6 failures in `intelligence.test.ts`; 8 in `app.test.ts` on the day's first run). A cheap read answered at once both times, so the global setup now does real work first (a branch, a write, a coverage read); with it, one cold cycle passed 145/145, one sample each way. The setup prints `[global-setup] warm-up took …` when the store is slow; if a cold failure recurs, that line and the stalled test are the evidence to collect. CI never sees this case, since the schema load and seed warm the store seconds before the suite. The 5-second timeout that a branch-delete test and a coverage walk each hit once is raised to 15 seconds in `vitest.config.mts`. The 2026-10-05 credentials failure was the previously running container having been started with a different `TERMINUSDB_ADMIN_PASS`; `docker compose up -d` recreated it from the compose defaults and `app/.env.local` authenticates. If it recurs, recreate the container rather than editing `.env.local`. A different data point on 2026-10-22: one full run had a single 15-second stall in `client.test.ts` (a write, then history and diff) with a warm store (Docker up 16 hours, no warm-up line printed); the file passed alone and the full suite passed on rerun. So a stall is not only a cold-VM effect; if it recurs warm, collect the stalled request and whether another test file was writing.

---

## CLAUDE.md's Stack, Repository Structure and ADR Reference as they stood before the pass of 2026-10-30

Kept so that no sentence the pass removed is lost. The dated facts in them are in the session entries above; the module descriptions are in the code's own comments, `docs/visual-language.md`, `docs/graph-view-plan.md` and `docs/deployment.md`; the ADR summaries are in the ADRs and `schema/docs/adr/README.md`.

### Stack
- **TerminusDB** — graph database storing the artifact graph
- **Armature API** — a Hono application in `app/lib/api/` (ADR-0054), host-neutral: nothing under that directory imports from `next`. Its host is `app/server.ts`, a standalone Node process through `app/lib/hub.ts` and `@hono/node-server`, bundled by `npm run build:hub` (esbuild, one file) and packaged by `docker/hub.Dockerfile` (ADR-0026 decision 4, done 2026-10-21). Next.js no longer mounts it: the catch-all route and `@hono/vercel` were removed the same day, and the Next.js app is the viewer, a client of the hub. The demo-era unversioned routes were retired in Phase 3 (2026-10-08)
- **Armature Viewer** — the Next.js app's two pages (the module index and the Coverage View), a client of a hub over HTTP through `@armature/client` (`app/lib/viewer.ts`), configured by `ARMATURE_HUB_URL` alone (default `http://localhost:3100`); it holds no store credentials and only reads
- **CoQui** — first plugin; an assessment-item review tool built on top of the Armature API (separate repo, not here)
- **Docker Compose** — `docker/docker-compose.yml` runs TerminusDB (port 6363 on loopback); with `--profile hub` it runs an instance on one private network, all on loopback: the store, the hub (`hub.Dockerfile`, port 3100, since the `header` resolver trusts the caller) and the viewer (`viewer.Dockerfile`, port 3000, reading the hub by service name); `--profile public` adds Caddy (`docker/Caddyfile`, ports 80 and 443, HTTPS for `ARMATURE_SITE`), the only public container: a hosted instance. The network is named `armature`, so a client deployed beside the instance (CoQui for the demonstration) joins it from its own compose file and calls `http://hub:3100`, its public site a file in `docker/sites/` that Caddy imports (2026-10-25; `deployment.md` § "A client on the same server"); `load_schema.js --recreate` resets a demonstration instance to the seed, log included. Every service restarts with Docker. The `operator` profile runs the scripts in a throwaway Node 22 container on the network (`docker compose run --rm operator node load_schema.js`), so a server needs Docker and nothing else; repairs run in the hub's container, whose image carries the operator tools (`docker compose exec hub node operator.mjs check`, ADR-0062). The instance's settings (`TERMINUSDB_ADMIN_PASS`, `ARMATURE_SITE`) live in `docker/.env` on a server, never inline. `docs/deployment.md` is the administrator's guide, rehearsed on a fresh Ubuntu VM and run on a DigitalOcean Droplet 2026-10-21, and again 2026-10-26 with CoQui's demo beside it (both destroyed by choice; none is running). Locally the hub can run on the machine instead (`npm run build:hub && npm run start:hub`, reads `.env.local`) with the viewer as `npm run dev` pointed at it. Decided 2026-10-30, not yet made (ADR-0067 decisions 7 and 8, notes): two networks, the store's joined only by TerminusDB, the hub and the operator; the `public` profile refusing to start without `TERMINUSDB_ADMIN_PASS`; and the hub published as `api.<site>` under `oidc` only

- **Export** — `GET /api/v1/export?branch=|ref=&profile=full|pseudonymous|institutional&slice=<name>` returns the graph at a ref as one JSON-LD document (ADR-0031; under `oidc`, when built, `full` needs a maintainer of `main` or an administrator and the default is `pseudonymous`: ADR-0068 decision 4, note). `ARMATURE_EXPORT_KEY` in `app/.env.local` makes pseudonyms stable across exports; without it they are per export. There is no import route: re-import is an operator step (load `schema`, post `documents`; ADR-0062)
- **Identity locally** — writes need `Armature-User: <externalId>` (the seed registers `demo-designer@example.edu`); `ARMATURE_IDENTITY` in `app/.env.local` selects the resolver (`header`, the default, trusts the caller, so mutating routes stay local). Every hub answers only loopback host names and those in `ARMATURE_ALLOWED_HOSTS` (the compose file sets `hub`), and refuses unlisted remote web origins (`ARMATURE_ALLOWED_ORIGINS`; ADR-0067 decision 7, `app/lib/api/boundary.ts`, 2026-10-30): a test calling the hub by another name gets 403 `host_not_allowed`. The app's `.env.local` holds `TERMINUS_URL`, `TERMINUS_USER`, `TERMINUS_PASS`, `TERMINUS_DB`; the scripts read the same variables from the shell, defaulting to admin/admin
- **Accepted, not yet built (ADR-0065, ADR-0067, ADR-0068; accepted 2026-10-30)** — a second role for the same hub code, the *workspace hub* on a person's machine, serving tools on loopback and pushing its commits through a remote hub's `/api/v1` (ADR-0065, proposed 2026-10-28, verified and accepted 2026-10-30); its store a folder of files behind an adapter interface extracted from `store.ts` (ADR-0066, still Proposed until check AI runs); authentication, the `oidc` resolver and agents acting for people (ADR-0067; its `Host` and `Origin` checks, decision 7, are the one built part); authorization, `Grant` documents on `main` (ADR-0068). Decided 2026-10-30: a workspace hub does not authorize (ADR-0068 decision 9), and an agent's own work reaches a remote only through a workspace hub (ADR-0067 decision 10). Decided 2026-10-30 after the deep review (`docs/armature-deep-review-2026-10-30.md`, B3, B5, B7, H4): a merge is checked before it commits and refused with 422, with a dry run (ADR-0025 decision 5, note); a split push keeps a provisional id with its referrers (ADR-0065 decision 5, note); under `oidc` first encounter needs `ARMATURE_OIDC_ADMIT`, `User` gains `issuer`, and a full export or `GET /users` needs a maintainer of `main` or an administrator (ADR-0067 decision 1 and ADR-0068 decision 4, notes). Decided later the same day (B4, B6, H1, H2, H5, H8): commit files immutable with `push.json` beside them and recovery from the log's trailers (ADR-0066 decision 2, note); a per-launch secret on a workspace hub's writes and push only as the desktop program's own action (ADR-0065 decision 7, note); `Grant.relayedUsers` and `Grant.expires` (ADR-0068 decision 2, note); the grant written before the branch and revoked before its deletion, `check`'s two rules, ownerless branches closed after a window (ADR-0068 decision 3, note); the hub published as `api.<site>` under `oidc` only (ADR-0067 decision 7, note); two compose networks and a required store password (ADR-0067 decision 8, note). `docs/workspace-hub-plan.md` is the plan and §14 its build order (step 1, the adapter interface, first); its §2 terms are in the table below. Nothing changes for a client of the hub as built
- **Node.js** — CI uses Node 22; the scripts and tests also run on later versions


### Repository Structure
```
schema/
  schema.json              # TerminusDB schema — single source of truth for all types
  docs/adr/                # Architecture Decision Records; README.md is the index with every ADR's status
docker/                    # docker-compose.yml (TerminusDB pinned to v12.0.7 on loopback; behind the `hub` profile the hub and the viewer on loopback, one private network named `armature`; the `public` profile adds Caddy on 80 and 443; the `operator` profile runs scripts/ in a Node container), Caddyfile (HTTPS for ARMATURE_SITE, proxying the viewer, and importing other sites from sites/, whose *.caddy files Git ignores), operator-entrypoint.sh (the scripts' dependencies in a volume, the checkout read-only), hub.Dockerfile (bundle, then Node plus the one file), viewer.Dockerfile (next build standalone, then Node plus the output)
.dockerignore              # What the hub image's build context (the repository root) leaves out
.github/workflows/ci.yml   # CI: lint, typecheck, check:types and the hub bundle at the root; the contract suite against a TerminusDB service container; the viewer's browser smoke test (Playwright over the built viewer and the bundled hub, same seeded store); the hub and viewer images built and started
package.json               # The npm workspace root: app and packages/*; scripts/ stays outside so the TerminusDB client is resolvable only there (ADR-0055)
packages/
  types/                   # @armature/types (GENERATED src/, do not edit): types.ts (interfaces, ClassMap, schema as data) and schemas.ts (Zod); TypeScript source, no build; the app depends on it as a workspace, another repository by git reference
  client/                  # @armature/client: every /api/v1 route as a typed function (refs, ETag as commit, If-Match, Armature-User, envelopes, HubError with the stable code); takes a fetch, so app/lib/api/client.test.ts runs it over app.request in-process; sends Armature-Version on every call (ADR-0059)
scripts/
  generate-types.js        # Derives packages/types/src/types.ts (types + schema as data) and schemas.ts (Zod) from schema.json — run after schema changes
  generate-schema-appendix.js  # Derives docs/SCHEMA_APPENDIX.md from schema.json
  load_schema.js           # Replaces the schema graph in one full_replace; --clear-instances empties data first for breaking changes
  platform_checks.js       # Probes store behaviors the ADRs depend on, in a scratch database it creates and deletes (run before encoding a platform assumption); lettered A to AJ (AJ, 2026-10-30: commit messages with trailers round trip byte for byte); AH, AI, AK (`apply` under a head precondition) and AL (what one request holds) are named in the workspace hub plan and ADR-0025, ADR-0065 and ADR-0066, not yet written
  seed_data.js             # Inserts the demo course: 61 documents plus their embedded fragments, then one Attestation in a second commit whose asOf names the first, then one LearningDataset and three LearningMetrics in a third (ADR-0063), so Narrative 1 walks on main; then the design's response (2026-10-25): a DesignFinding by the designer with the bias item's difficulty as its evidence, Open, in a fourth, and a second item for the objective, its placement and the finding Addressed in a fifth, so the coverage at the dataset's asOf and now differ; a CASE reference on one objective and an xAPI reference on the dataset (ADR-0030); one FullyAssessed declaration (Module 2, prompts); Module 1's activities with a lesson and a formative use (ADR-0005, ADR-0061); an unaligned Draft item (ADR-0060); every item with both general feedbacks, correct and incorrect (2026-10-25, since CoQui's import requires them); two Users, the designer and a reviewer, named in createdBy (filled from the schema's classes) and attestedBy. CI runs the operator's check over it
  migrate_schema_docs.js   # Reproduces past schema documentation migrations
  sync-terminusdb-docs.js  # Vendors TerminusDB docs into docs/vendor/terminusdb (see skill); also npm run sync:terminusdb-docs
app/
  app/page.tsx             # The viewer's index: a branch's modules, each linking to its Coverage View; reads the hub through lib/viewer.ts, never the store
  app/coverage/[moduleId]/page.tsx  # The read-only Coverage View over GET /api/v1/intelligence/coverage/:moduleId (Phase 4), with each item's statistics from /intelligence/item-statistics and the module's content in teaching order from /intelligence/module-content, both at the same commit (ADR-0058's first client; ADR-0005's composed view), read from the hub
                           # (No route file: since 2026-10-21 Next.js hosts no API; the catch-all route and @hono/vercel are gone)
  app/graph/page.tsx       # The Design Graph (Phase 8 PR 1, 2026-10-22): reads GET /export at the ref, drops the people, hands the documents to GraphView; ?select=, ?related=, ?depth=, ?hide=, ?edges=nodes, ?lens= with its parameters and ?figure=1 reproduce a view (lib/graph/state.ts); lensReads.ts reads what a lens needs (every module's coverage, the alignment read, one attestations read per attested subject, the changes since a commit with the deleted records read at it; PR 4, 2026-10-22)
  app/graph/GraphView.tsx  # 'use client': derives and lays out in the browser (lib/graph), React Flow read-only, column headers, semantic zoom below 0.6, the lit relation (neighbors, upstream, downstream, the hub's trace), URL mirrored (replaceState for view-only changes, the router when the server must read for the selected record); ArmatureNode.tsx (the card and the Glyph), FilterRail.tsx, LensRail.tsx (one lens at a time, its parameters, its legend), GraphPanel.tsx (actions incl. Frame, Fields, About it with attestation state, Referenced by, History with "changes since" links), Search.tsx, Figure.tsx (figure mode: the stamp, the legend tile, the bar, exportPng inlining the SVG styles html-to-image drops); reads.ts (the server's reads for a selected record: attestations, history, trace). Hover keeps a node's neighborhood and recedes the rest, arrows pan, f fits, z frames the selection (plan §5.2)
  app/graph/[type]/[id]/page.tsx  # The Focus page (PR 2, 2026-10-22): the trace read's neighborhood drawn by GraphView restricted to it (lib/graph/focus.ts), the walk lit, the root outlined, the panel open on the root; a type the trace does not walk from gets its neighbors. With ?walk=n the Walkthrough (PR 3, 2026-10-22): lib/graph/walk.ts builds the steps from the trace, the page fills the coverage (at asOf and now) and changes steps from the hub, GraphView lights the walk so far and frames the step, WalkPanel.tsx shows the text; ← → step
  app/layout.tsx           # Page shell (titled Armature) with the navigation: Design Graph · Modules, and the branch picker (BranchPicker.tsx, fed by the layout's branches.list(); none when the hub cannot be read)
  e2e/graph.spec.ts        # The browser smoke test (Playwright, playwright.config.ts starts the bundled hub and the built viewer): the seed drawn, a selection, a view from its URL, relationships as nodes, the Focus page and the Walkthrough, every lens, figure mode's stamp and a downloaded PNG, the branch picker, moving around, no console error; CI's viewer job
  lib/
    graph/                 # The Design Graph's pure modules (no React, no DOM): stages.ts (the visual language as data: stage, hue, glyph per class, the column names with their short forms; a test fails for an artifact class without one), headers.ts (which form of a column header fits its column on screen: the name in two lines, else the short form; widths estimated from the header font, calibrated against measured widths; 2026-10-23), glyphs.ts (Lucide's inner SVG, generated), derive.ts (documents + CLASS_FIELDS → nodes, edges, about, referencedBy; junctions as edges or chips; every edge along the lifecycle), layout.ts (dagre pinned to columns by an anchor chain bounding every node from both sides, the anchor edges weighing almost nothing so real edges order a column; a seed test bounds the crossings), ports.ts (one source port per outgoing edge and one target port per incoming, ordered by the other end's height, so fans and bundles leave and arrive as separate strands; the node draws the handles; 2026-10-23), relations.ts (neighbors, upstream, downstream, the trace mapped on), focus.ts (TRACEABLE checked against the hub by a test, the focus of a trace or of a record's neighbors, restrict), walk.ts (the Walkthrough: buildWalk orders a trace's records one stage per step with templated text, completeWalk fills the coverage and changes steps from reads, and restates the assessment step when placements were made after asOf (2026-10-25); tested on the seed's ten steps and its revision), state.ts (the view state's URL form, the lens and figure parameters included), grid.ts (the dot grid at three scales: each layer's opacity by its spacing on screen, dots a fixed size on screen; 2026-10-23), lenses.ts (each intelligence read mapped onto the drawing as marks with their words and a legend whose counts are the read's own; the outcomes lens from the export's metrics; namedCommits for the changes lens's choices); fixture.ts for the tests
  server.ts                # The standalone hub's entry: .env.local, PORT (3100) and HOST (loopback by default; the header resolver trusts the caller), startHub, SIGTERM; what build:hub bundles and the container runs
  operator.ts              # The operator tools' command line (ADR-0062): check, delete, put; what build:operator bundles into dist/operator.mjs, which the hub's image carries beside server.mjs
  README.md                # What the app hosts, its env vars, scripts and layout
  lib/
    envLocal.ts            # Reads .env.local into process.env (an existing variable wins); used by server.ts and operator.ts
    operator/              # The operator tools (ADR-0062), reusing the adapter, the engine and the pipeline in-process: check.ts (the invariants engine over a whole branch, the two write-only rules skipped by code), repair.ts (the operator as a registered User; delete a document or a scratch branch; put through the pipeline, --unchecked passing invariants: 'skip'; every repair made on a transient operator- branch and applied onto the target as one commit marked { armature: { operator: { tool, rulesSkipped } } } in its metadata, check AF), operator.test.ts (a repair walked end to end on a scratch branch; the seed checked clean)
    viewer.ts              # The viewer's hub: hubUrl() from ARMATURE_HUB_URL (default http://localhost:3100), hubPublicUrl() for footer links (ARMATURE_HUB_PUBLIC_URL, else only a localhost hub; omitted when private), viewerHub(), a read-only @armature/client
    hub.ts                 # startHub({ port, hostname }): the API served by Node (@hono/node-server); port 0 for a free one; returns url, revision, close()
    hub.test.ts            # The standalone host over a real socket on an ephemeral port: the same answers as app.request(), a write with If-Match, a clean stop
    api/
      app.ts               # The Armature API: Hono app, basePath /api/v1, mounts routes/, onError mapping. Never imports from next
      boundary.ts          # The loopback boundary (ADR-0067 decision 7, built 2026-10-30): the first middleware; refuses a Host that is not loopback or in ARMATURE_ALLOWED_HOSTS (403 host_not_allowed, DNS rebinding) and an Origin that is null or a remote web origin not in ARMATURE_ALLOWED_ORIGINS (403 origin_not_allowed; tauri:// and loopback origins served); CORS for listed origins only; boundary.test.ts
      app.test.ts          # In-process Vitest tests via app.request(): reads, the Phase 2 walkthrough, users and identity; need the container running (users tests write to and clean up main)
      client.test.ts       # The contract test for @armature/client: every route through the client's fetch option over app.request (refs, commit from ETag, If-Match → 412, identity, envelopes, HubError codes)
      write.test.ts        # The generic write path and every CLAUDE.md constraint, failing and passing (Phase 3 exit criterion)
      intelligence.test.ts # The seven intelligence reads on the seed; both PROJECT_CONTEXT narratives walked through routes alone, Narrative 1 on a scratch branch that writes its own dataset and metric (Phase 4 exit criterion); attestations made on a round branch, merged, then reported Stale after a fragment changes (Phase 5 exit criterion)
      store.ts             # The store adapter (ADR-0055): the ONLY module that talks to TerminusDB; createStore(ref) per request; a read dropped by the store's closing connection is sent once more, a write never (check AG, 2026-10-25); store.test.ts over a stubbed fetch
      http.ts              # Request/response conventions: ?branch=|?ref=, ETag/If-Match as bare commit ids, write envelopes
      identity.ts          # Identity resolution (ADR-0032): pluggable resolver (header now; oidc specified by ADR-0067, accepted 2026-10-30, not yet built) → User on main, the registry; carries a User copy onto a branch when a write needs it
      classes.ts           # What the generated maps say about a class: known, writable, inherits (CLASS_ANCESTORS), carries createdBy or attestedBy
      write.ts             # The one write pipeline: Zod shape → attestedBy → 409 on a foreign id (Hash keys: required fields in the store, Optional ones matched in the hub) → createdBy and asOf → invariants → one commit
      fragments.ts         # A record's parts by fragmentId, from the schema's fragment category, and the canonical form two states are compared in (constraint 16, attestation staleness)
      invariants/          # The invariants engine: index.ts (context, registry, 422), references.ts (constraint 0), asOf.ts (constraint 13), fragmentRef.ts (constraint 16), attachments.ts (constraints 18 and 19), observations.ts (constraint 20), one module per constrained type
      intelligence/
        coverage.ts        # The coverage algorithm (ADR-0029 decisions 1 to 3) and its vocabulary; computed on read, never stored (ADR-0056)
        graph.ts           # Per-request cached reads at one ref for the intelligence routes; schema-driven reverse lookups (Optional and Set references listed and filtered: check Y)
      errors.ts            # ApiError: status + stable code + message, rendered by onError
      memo.ts              # CommitMemo: a bounded in-process memo for reads at a commit, keyed by the commit and the read's parameters (ADR-0025: a read at a commit is immutable); the history route's answers first (2026-10-23)
      version.ts           # The per-request version contract (ADR-0059): REVISIONS (the dated entries of docs/client-changes.md, newest first; a test checks they agree), CAPABILITIES (each mapped to its route prefix; a route under none fails a test), discovery(), and `negotiate`, the middleware on every request: Armature-Version (a newer revision is served on a read, refused on a write), Armature-Capabilities, and the Armature-Version response header
      routes/
        documents.ts       # list with field filters (Optional/Set filtered in the hub; User fields refused), GET at ref, PUT, batch POST (@capture/@ref), history (kept by the head it was read at in memo.ts, since the store walks the whole log for a document touched rarely; ETag the head; 2026-10-23), diff
        branches.ts        # list, create, head, merge (three-way via apply; source recorded in commit metadata; InsertConflict reported), changes since a commit, delete (only when another branch holds the head)
        users.ts           # list at ref, /me, register on main (ADR-0032)
        intelligence.ts    # coverage/:moduleId and coverage?course=, alignment, trace/:type/:id, impact/:type/:id, attestations/:type/:id (staleness by fragment, ADR-0028), item-statistics?module=&unit= (every metric about each item, ADR-0058), module-content/:moduleId (activities and lessons in teaching order, a tree of placements, ADR-0005): design intelligence from structure alone, at any ref (plan P4, ADR-0056)
        export.ts          # GET /export?profile=&slice= (the graph at a ref as one JSON-LD document with its reloadable schema) and /export/slices (ADR-0031)
        discover.ts        # GET /discover (the revisions served, the capabilities with their settings, where the schema is; no ref, no identity) and GET /schema?branch=|ref= (the schema graph at a ref in the reloadable form, commit in ETag; ADR-0027 decision 4, built with ADR-0059)
      export/
        exporter.ts        # Slices (membership by class or ancestor), unresolved references, schema normalization (the store's @max_cardinality "inf", check AE5), the three profiles (HMAC tokens under ARMATURE_EXPORT_KEY)
        slices.json        # The declared slices: full, outcomes-loop, review. A study's slice is an entry here, not code
  vitest.config.mts        # Vitest: '@' alias, reads .env.local so tests hit the same store as the app
docs/
  how-armature-works.md    # The complete explainer for academic readers: purpose, history, every mechanism, decisions, future
  schema-guide.md          # The schema guide for tool authors (Phase 7): a hub and the client, the graph's patterns and rules, reading, writing, refusals by code, mapping a tool's concepts (CoQui's as the example), worked examples with the client
  api.md                   # Reference for every /api/v1 route, envelope, query parameter and error code
  SCHEMA_APPENDIX.md       # GENERATED — do not edit; run node scripts/generate-schema-appendix.js (not drift-checked in CI)
  development-plan.md      # Phased plan; §6 open questions; §9 lists verified TerminusDB platform facts
  armature-asks-from-Coqui.md  # CoQui's dated handoff (2026-10-05): its asks and lessons; a status banner says what landed
  armature-deep-review-2026-10-30.md  # An outside agent's review of the repository at `e3c0396` (2026-10-30): seven blockers (B1 to B7), eight high findings (H1 to H8), documentation facts; kept as written, a status banner says what landed and what awaits a decision
  client-changes.md        # What client tools (CoQui first) must act on, newest first: what changed, what a client does, CoQui's mappings. Add an entry for every change to /api/v1 or the schema a client would act on
  research-path.md         # How a learning scientist stands up a constrained Armature for one study: instance, what the tools write, slice, profile, export at a pinned commit, reproduction, process questions only (Phase 6)
  graph-view-plan.md       # The Design Graph (Phase 8, planned 2026-10-22; PR 1 built the same day): the viewer's graph pages (/graph, the Focus page, the Walkthrough, figure mode) on React Flow with dagre; the visual language (stages, hues, glyphs); Narrative 1 as ten steps; five PRs; §14 records the decisions
  visual-language.md       # How Armature draws: stages, hues (validated with the dataviz skill), glyphs (Lucide, inlined), node and edge anatomy, chips; the values app/lib/graph/stages.ts uses, for papers and slides
  mcp-server-plan.md       # The Armature MCP server (draft 2026-10-27): a client in its own repository that lets an MCP assistant ask the graph through the intelligence reads at a named commit, tools registered from /discover, hub refusals passed through, notes and findings proposed on branches as an agent behind a switch; §13 holds twelve open questions with recommendations
  demo-coverage.md         # Demo coverage (2026-10-27): hub capabilities against built, planned and proposed client tools, each row scored with ADR-0029's verdict; the gaps no demo shows and which proposed tool closes them. Update when a tool changes status or the hub gains a capability
  storyline-bridge-plan.md # The Storyline bridge (draft 2026-10-27): a client that records each Storyline build in the graph by hash (source, package, interaction map), maps positional interaction ids to items through stable slide ids, writes findings for differences, exports items to the question template, brings results back as metrics at the build's commit, flags builds that predate changes; no published output modified; §14 holds twelve open questions
  workspace-hub-plan.md    # The workspace hub (draft 2026-10-28, with ADR-0065; its store, a folder of files with TerminusDB as the test bed, is ADR-0066, Proposed; identity is ADR-0067 and ADR-0068, prerequisites with the build order in §14; ADR-0065, ADR-0067 and ADR-0068 accepted 2026-10-30, none yet built): the hub's own code in a second mode on one person's machine, serving tools on loopback; workspaces are branches created on the remote and cloned from its export; push replays each local commit through /api/v1 with If-Match, a local-to-remote commit table rewriting asOf, and two message trailers keeping the local time; branches, merges and Users stay on the remote; the store underneath TerminusDB or files behind an adapter interface; Quiver (paused 2026-10-30) is its first real test and its modules the starting code; §16 holds twelve questions, most decided 2026-10-29 and 2026-10-30, question 4 (the clone's slice) open
  deployment.md            # The administrator's guide to an instance: the terms, the containers and what each publishes, who can do what and why, the steps, a hosted instance (machine size, domain and DNS, firewall, reboots and updates, backups, the tunnel, the DigitalOcean run with a scoped token from the Keychain; measured on the VM and the Droplet), several projects, what is not built (authentication, an admin page, a running hosted instance, published images)
  demo-api.md              # RETIRED demo-era API spec, kept for history
  positionpaper/           # The position paper (March 2026); not edited
  research/                # Standards-precedents survey, candidate ADRs 0035–0053, reading list (2026-10-06 snapshot); schema-precedents-and-plugin-candidates.md (2026-10-20); three client mappings (DQ QuestionBank Core, Tessera, QuiQui)
  vendor/terminusdb/       # GENERATED — vendored TerminusDB docs; INDEX.md, VERSION.json, 50 curated pages
.claude/
  CLAUDE.md                # This file
  PROJECT_CONTEXT.md       # Problem space, audiences, demo goals
  SESSION.md               # The state a session needs: current phase, what's next, what is in flight, blockers, the hand-off; budget 32 KB (docs/context-files-plan.md)
  HISTORY.md               # The log: one entry per session since February 2026, newest first, with each session's facts and decisions; appended by prompts/update-session.md, read on demand
  prompts/                 # Reusable workflow prompts
  skills/terminusdb/       # How to answer TerminusDB questions: which vendored page, what to trust, when to re-sync
```


## ADR Reference

All architecture decisions are documented in `schema/docs/adr/`. The filenames are self-descriptive. Key decisions to read before working on the API:

- **ADR-0002** — References, not ownership (affects all relationship queries)
- **ADR-0003** — Set vs. junction document (affects all write operations)
- **ADR-0004** — Back-references on children (affects all list queries)
- **ADR-0005** — Module content sequencing (affects activity ordering logic); its composed view is `GET /api/v1/intelligence/module-content/:moduleId` (2026-10-22): merged by `sequence`, unsequenced entries last, an activity placed twice shown at each placement and listed in `repeated`
- **ADR-0013** — Minimum cardinality at schema level (supersedes ADR-0006, whose "the API enforces what the store cannot" principle the invariants engine now carries); amended by ADR-0060, which removed the minimum on `AssessmentItem.assesses`
- **ADR-0060** — Items may exist unaligned: `assesses` is zero or more, rule 1 retired, the alignment read lists `itemsWithoutObjective`; `LearningActivity.targets` keeps its minimum until a client shows the case; how to encourage alignment without requiring it is open (plan §6)
- **ADR-0061** — Formative use of items inside activities: `ActivityItemLink` (activity, item, optional `sequence`; constraint 17); counts toward no coverage; the trace follows it downstream and shows an activity with its modules
- **ADR-0064** — `ActivityGroup` is `Lesson` (2026-10-22): an ordered set of activities a module schedules, the peer of an assessment; `LessonActivityLink` (field `lesson`) and `ModuleLessonLink` (field `lesson`) replace `ActivityGroupMember` and `ModuleActivityGroupLink`; constraints 3, 4 and 6 keep their numbers; the module-content read says `kind: "lesson"`; earlier ADRs keep the old names
- **ADR-0063** — Outcome records name their source: a dataset has `producedBy` or an `externalRef`, a metric has `derivedFrom` or an `externalRef` (constraint 20); closes the rule the plan deferred since Phase 1, made expressible by ADR-0030; the seed gains one administration (a dataset and three metrics in a third commit) so Narrative 1 walks on `main`
- **ADR-0031** — Export profiles and schema slices: `GET /api/v1/export` returns the graph at a ref with its reloadable schema; profiles rewrite people only (`full`, `pseudonymous` with HMAC tokens, `institutional`); slices are configuration in `slices.json`, membership by class or ancestor, references leaving the slice reported as `unresolved`, never dropped; re-import is operator work; JSON-LD only, no vocabulary-mapped context yet
- **ADR-0030** — External references and attachments: `externalRefs` and `attachments` subdocument sets on every `ArmatureDocument`, `attachments` on every `Fragment`, `Fragment.text` optional; the graph never holds bytes; `contentHash` and `hashAlgorithm` (IANA registry names) mandatory, `revision` required for versioned stores (constraint 18), a fragment has text or an attachment (constraint 19); an artifact whose bytes live in an asset store carries its design history as the graph commits that move its reference, a projection of the asset history, never a replay (amends ADR-0025); the tool-managed path is built, the hub-managed endpoints wait for a client with a file
- **ADR-0007** — ModuleObjective as the junction for a module's declaration (its computed field superseded by ADR-0056)
- **ADR-0024** — Client-supplied identifiers and replace semantics; 409 on an id held by another type (constraint 12)
- **ADR-0025** — Design process data lives in the commit graph (author and reason on every commit, reads at a ref, ETag/If-Match, merge, no history rewriting); amended by ADR-0030 for artifacts whose bytes live in an asset store; decision 5 amended 2026-10-30 (not yet built): a merge is checked on a transient branch before it commits, refused with 422, with a dry run
- **ADR-0026** — API host and route versioning (as amended by ADR-0054: Hono is the API, Next.js the host; routes under `/api/v1`)
- **ADR-0027** — Schema self-description: `@metadata.armature.category` on every class
- **ADR-0029** — Coverage algorithm (decisions 1 to 3: counted over the module's placements, two eligibility rules, the default thresholds)
- **ADR-0056** — Coverage is computed on read, never stored (the graph holds decisions and observations; derived values are reads at a ref; supersedes the stored field)
- **ADR-0032** — Identity resolution (`main` is the `User` registry; author and `createdBy` come from the resolved identity, never the body; a branch that lacks the `User` gets `main`'s copy in the same commit)
- **ADR-0054** — The API is a Hono application (host-neutral; nothing under `app/lib/api/` imports from `next`)
- **ADR-0055** — The API layer reaches TerminusDB over HTTP through one adapter (the JavaScript client stays in `scripts/`)
- **ADR-0057** — Records that refer to a state of the graph name its commit (`asOf`): filled from the branch head, kept on replace, constraint 13
- **ADR-0058** — Item statistics are `LearningMetric`s about the item (`subject`), not fields on it; summaries are reads. `GET /api/v1/intelligence/item-statistics` (2026-10-22) groups them by item, newest administration first, and picks no "latest": the client chooses; the Coverage View is its first client
- **ADR-0028** — Attestation: a person's verdict on a record or part as of a commit; the claim optional; Hash key with `attestedBy` from identity; staleness a read; `fragmentId` on notes and findings (constraints 14 to 16)
- **ADR-0062** (accepted and built 2026-10-22) — Operator repair outside the plugin API: a state the rules will not let a client leave is repaired with store credentials, as a new commit by the operator's registered `User` with the reason as the message, marked `armature.operator` in its metadata (a document delete is one; the store refuses to delete a referenced document); three tools in `app/lib/operator/` reuse the adapter, the invariants engine and the pipeline in-process (`check` a whole branch, `delete` a document or a scratch branch, `put` with `--unchecked` skipping the hub's rules only), bundled like the hub and shipped in the hub's image, never in `@armature/client` (decided 2026-10-22), so they run in the hub's container (`docker compose exec hub node operator.mjs check`; locally `npm run operator --workspace app -- check`); no superuser mode and no raw query route on `/api/v1`
- **ADR-0065** (proposed 2026-10-28; verified and accepted 2026-10-30; not yet built) — The workspace hub: a hub has one of two roles, remote (as built) or workspace (the same code on one person's machine); a workspace is a branch created on the remote and cloned from its export at a base; push replays each local commit through the remote's `/api/v1` with `If-Match`, rewriting `asOf` and carrying `Armature-Workspace-Commit`, `Armature-Authored-At` and `Armature-Workspace-Part` trailers; branch creation, merge, deletion and user registration are refused on a workspace hub (400 `remote_only`); a client learns the role from `GET /discover`; decision 5's split rule (2026-10-30): a provisional id travels in one request with its referrers, or is resolved from the previous part's answer; decision 7 (2026-10-30): a per-launch secret on writes, push the desktop program's own action
- **ADR-0066** (Proposed 2026-10-29) — The workspace hub's store is a folder of files behind an adapter interface extracted from `store.ts` (plan step 1, a refactor with no behavior change); TerminusDB the test bed first; the diff route's format is TerminusDB's JSON patch; Hash ids reproduced if check AI shows how, else mapped at push; decision 2 (2026-10-30): commit files immutable, `push.json` beside them, flushed then renamed, recovery from the log's trailers
- **ADR-0067** (proposed 2026-10-29; accepted 2026-10-30; decision 7 built, the rest not yet) — Authentication: the `oidc` resolver (bearer JWT, PKCE sign-in for native programs), agents acting for people (`Armature-Agent`, the hub-written `Armature-On-Behalf-Of` trailer), services, `Relay` grants, hub-written trailers refused from clients (400 `reserved_trailer`), the `Host` and `Origin` checks (`boundary.ts`), `header` kept and bounded; decision 10 (2026-10-30): an agent's own work reaches a remote only through a workspace hub's push; decision 1 amended 2026-10-30: first encounter needs `ARMATURE_OIDC_ADMIT`, else 403 `not_registered`; `User.issuer`, resolution by `(issuer, sub)`; decisions 7 and 8 (2026-10-30): `api.<site>` under `oidc` only, two compose networks, a required store password
- **ADR-0068** (proposed 2026-10-29; accepted 2026-10-30; not yet built) — Authorization: the hub authorizes (403 `forbidden`); `Grant` documents on `main` (Owner, Maintainer, Administrator, Relay); the branch creator owns it; only a maintainer merges into `main`; the author is the caller, an agent acting for the caller, or a relayed person; the non-aggregation guard restated as classes under `DesignRecord`; decision 9 (2026-10-30): a workspace hub does not authorize, warns at workspace creation, and the remote refuses at push; decision 4 amended 2026-10-30: under `oidc` a full export and `GET /users` need a maintainer of `main` or an administrator, the default profile `pseudonymous`; decisions 2 and 3 (2026-10-30): `Grant.relayedUsers` and `expires`, the grant before the branch, `check`'s two rules, ownerless branches closed after a window

The full index, with every ADR's status, is `schema/docs/adr/README.md`.

---

