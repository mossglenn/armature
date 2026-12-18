# Armature — Session State

The state a session needs: where things stand, what is next, what is in flight. Updated at the end of every session by the shared close (`armature-practice/claude/update-session.md`, with the steps CLAUDE.md § Sessions adds), which also prepends the session's record to `HISTORY.md`, the log; read that as the shared practice's Sessions section says. Budget: 32 KB.

---

## Current Phase

**Phase 8, 2026-12-18, later; `main` at `869bab7`, client revision 2026-12-16.** Armature's own development still waits for TerminusDB 12.1.0 (`rc9` out 2026-12-15, no final; GitHub issues #270 to #275); tools meanwhile. Armature holds information about itself only. The Ledger, Lint and A4L plans are stubs with their asks of the hub, their designs in their own repositories (GitHub issue #313). The Design Graph gained its design systems, a way of designing the drawing's columns follow: `docs/graph-view-plan.md` §15 defines Backward design and Action mapping, built after the breaking release (item 65). Armature's sessions are where effort is balanced across the eight repos: the start adds the `github-issues` skill's cross-repo view. **Next: Amos's choice**, the planning step for GitHub issue #329, which is unblocked, or the parallel-work proposal (Active Decisions).

---

## What's Next

Numbered items keep their numbers, since documents cite them. A done item keeps its number with a pointer to `HISTORY.md`.

1. **A kept demo instance, when Amos wants the demo running** (verified on a Droplet 2026-10-26 and deleted): `deployment.md`'s DigitalOcean run, the client's side being CoQui GitHub issues #136 and #137; two `A` records, the nightly reset in cron; $24 a month at `s-2vcpu-4gb`. `docker/.env` needs `ARMATURE_VIEWER_PUBLIC=1` (CoQui's "See it in Armature" opens `/graph`), `ARMATURE_INSTANCE_NAME` and the tool list, `docker/start/tools.json`. Before it is kept, the guide's other Droplet items apply (a backup and its restore rehearsed). Cost decides where (2026-12-08): AWS was tried and rejected as too expensive, so it is not proposed again; the cheap candidates are officepi published through Tailscale Funnel, or a 4 GB VPS (OVHcloud's from about $4.50 a month), since the store passed 1 GB on officepi after four weeks, which rules out 1 GB servers. Also checked then: Oracle Always Free (2 OCPU, 12 GB), Hugging Face Docker Spaces now paid only; the images build on a 2 GB arm64 VM with 4 GB swap. Prices are rechecked before quoting
2. **PR 5 of the Design Graph plan** → GitHub issue #302. Smaller refinements if wanted: the arrowhead of a lens-marked edge keeps the edge's gray on the live canvas, the changes lens's ghosts are drawn on the Focus page only when the neighborhood held them, and step 7 of the Walkthrough could light today's second item; the changes lens and the Walkthrough's changes step bounded by the export's commit, B1's one residual in the viewer (`GET /branches/:name/changes` takes no upper bound)
3. *Done 2026-11-05 (PRs #105 to #108).*
4. → GitHub issue #301
5. **Edge legibility, if ports, ordering and opacity prove insufficient:** wider column gaps (`rankSeparation` 64 to 96) and edges tinted by their source column's hue (changes the visual language's gray edges); held 2026-10-23
6. **A keep-alive timeout under two seconds on the hub's fetch, if a dropped write is ever seen** (plan §9 "Connections"): closes the race for writes too, at the cost of `undici` as a dependency. The adapter's 30-second deadline is built (PR #85); passing an inbound request's abort through to the store is the remaining step (review H7)
7. **Toolkit follow-ups, when a consumer asks:** publishing the packages and an OpenAPI document → GitHub issue #303; a check-reporting helper → GitHub issue #320; linting `packages/*`; a scheduled `check` over a kept instance's `main` (ADR-0062). For `@armature/vocabulary` (built 2026-11-19): a way for a tool to exempt its own words, needed before CoQui adopts it, where "note" is CoQui's own (35 findings); a command line when a second tool asks; the rest of the guide's refusal codes as terms
8. **Deferred from Phase 6:** the hub-managed attachments → GitHub issue #299; ADR-0031's open items → GitHub issue #305; hash verification as a read; a `relation` enum on `ExternalRef` (CTDL-ASN) when the curriculum mapper writes one; a shared `Asset` record when a scan by `contentHash` is too slow
9. **Plan §6 questions with evidence named:** the activity designer's "which objectives have no Practice activity" (a client derives it from the module-content read; an `activityType` filter on the alignment read waits for a second client); *encouraging alignment without requiring it* (GitHub issue #295); ADR-0061's open items (a `purpose` on a formative use, a "practiced" coverage figure, the same item twice in one activity, whether the alignment read's module scope should list unaligned items used only in the module's activities); whether rule 2 follows rule 1; the operator surface's deployment questions; per-option feedback as an addressable fragment (CoQui's handoff's open divergence); one person, several logins, and affiliation over time (GitHub issue #298)
10. **ADR-0028's open items:** a revision count for "two revisions ago" (a merge breaks the order), and `regarding` on attestations
11. **Carried, not blocking:** the course tree at one commit (GitHub issue #300), assessments in the module-content view, candidate 0039's projections, lossless writes across schema versions, the rest of merge policy (GitHub issue #296), `If-None-Match`, the review's medium items set aside under the evidence rule, hub-filtered reads over whole types (GitHub issue #276), a `measure` enum on `LearningMetric.unit` (GitHub issue #287), `User` edits by the operator's `put` and the rest; the full list as it stood on 2026-11-13 is in HISTORY.md, that entry, "Moved from SESSION.md"; each reopened when a client shows the case
12. → GitHub issues #317, #318 and #319 (Quiver's asks still held). Answered 2026-12-01: `InsertConflict` built in part (ADR-0025 decision 5, note); `createdBy` on a replace and constraint 10 for `Retired` unchanged (`docs/workspace-hub-plan.md` §12)
13. **The MCP server:** `mossglenn/armature-mcp`. *The DataShop bridge's plan, `docs/datashop-bridge-plan.md` (no repo yet), holds its own questions*
14. **The Storyline bridge (`docs/storyline-bridge-plan.md`, revised 2026-11-09 night by PR #128, another session: a stamp in the package, a launched tool, a service beside the hub), when Amos answers its questions and has a Storyline license (none as of 2026-12-14):** then the M0 spike on real packages, which needs Storyline 360 on Windows: whether slide ids in `html5/data/js/data.js` survive a reorder and where interaction ids can be predicted from the data files. If not, the plan's matching falls back to text
15. → GitHub issue #288
16. → GitHub issue #287
17. **The workspace hub (ADR-0065; `docs/workspace-hub-plan.md` §14 is the build order).** *Built and released through 0.2.2 (HISTORY.md, 2026-10-31 to 2026-12-03); Quiver's handoff asks decided 2026-12-01, four built (PRs #216 to #218; the plan's §12.1 says each row), GitHub issues #172 and #176's first half released in 0.2.2 (PRs #219, #220; HISTORY.md, 2026-12-03).* **Left, when a second case shows it:** a tool that pairs rather than being launched has no Tools row, so its agent is registered from a placeholder row; the agent's display name, left empty, defaults to the row's name. Held: GitHub issues #171, #173 and #176's app-to-tool half (the two-client test, 2026-12-01), the unfiled linked-elsewhere refusal. The plan's §15 questions 9 to 11 and 14 are built as recommended, not formally decided; plan §16 is decided except question 4 (the clone's slice; `full` until then). Deferred with a trigger: the local merge preview (a cost), the merge engine scoped to the changed documents (a large branch)
18. *Done 2026-11-30, night (PR #212).* Deferred in it until a client asks: a "no such step" condition and nested repetitions (its open question 6)
19. *Done 2026-11-01 night (PR #91).*
20. → GitHub issue #280. `armature_test` is the database kept for runs off `armature` (`app/README.md` § Tests): recreated with `load_schema.js --recreate` then `seed_data.js` when the history, race and merge tests time out at 15 s, last 2026-12-16
21. *Done 2026-10-30 (PR #75).*
22. *Done 2026-11-22, later (PR #201).*
23. *Done 2026-11-06 evening (PR #113).*
24. *Done 2026-11-01 (PRs #87 and #88).*
25. *Done 2026-11-01 evening (PR #90).*
26. *Done 2026-11-02 (PR #93).*
27. *Done 2026-11-01 (PR #88).*
28. *Done 2026-10-31 (PR #85).*
29. *Done 2026-10-30 night (PRs #80 to #82).*
31. *Done 2026-12-12 (PR #244).* officepi is closed; the local `armature` is open, its schema loaded. **Left:** the upgrade rehearsed under `oidc`, when an instance under it is next updated; a branch-scoped `Reader` grant → GitHub issue #304
30. → GitHub issue #307
32. *Done 2026-11-03 (PRs #100 and #101; `docs/windows-rehearsal-2026-11-03.md`).* What it left open is item 33.
33. *Done 2026-11-03 night (PR #103).* **Left** → GitHub issue #285; the loose ends are in HISTORY.md, 2026-11-13, "Moved from SESSION.md"
34. → GitHub issues #270 to #275 (milestone TerminusDB 12.1.0) and #277. **Left, each when its case arrives:** a per-document check if 412 proves too coarse on a busy shared branch; a limit on the wait if a long line is seen
35. *Done 2026-11-20, later (PR #194).* A second such route would be the case for separating what a workspace hub serves from what it speaks to its remote
36. *Done but Q2, 2026-11-22, later (PRs #200 to #202; the banner of `docs/armature-code-review-2026-11-09.md`).* Q2 → GitHub issue #274
37. → GitHub issue #284
38. *Done 2026-11-16 evening (PRs #163 and #164).*
39. **Ledger:** `mossglenn/armature-ledger`, worked in a session started there. Its plan moved there 2026-12-17 (its GitHub issue #3); `docs/ledger-plan.md` is a stub, its asks of the hub (2026-12-17, GitHub issue #313). **Owed here on his word:** a note on the review's retyped Fig. 5 row (HISTORY.md, 2026-12-15, later)
40. **CI's follow-ups, each when wanted** (PR #144; HISTORY.md, 2026-11-12 evening): C, skipping the run after a merge whose tree equals the tested pull request's head; a sequencer balanced by measured duration (shards 1 and 3 run 155 to 165 s, Vitest slicing by count); the Actions still on v4 → GitHub issue #281; if Docker Hub refuses the runners again (it did for about 20 minutes on 2026-12-16), the TerminusDB image mirrored to GitHub's registry and pinned by digest, as a PR of its own (no public mirror holds it; HISTORY.md, 2026-12-16, later). *The favicon done 2026-11-22, later (PR #201)*
41. **ADR-0071 (target alignment) and `docs/crosswalk-plan.md`** (PR #146; revised 2026-12-08, PR #226): accepted 2026-12-11 (PR #237), built after the breaking release with ADR-0081. *Checks AR and AS written and run 2026-12-09, all six pass (PR #227; HISTORY.md, 2026-12-09).* The Crosswalk plan describes its first draft (its note of 2026-12-08). *Constraints 25 and 26 and the letters fixed 2026-11-12 (PR #148)*
42. **The event feed's limits, each when its case arrives:** commits on a branch deleted between two requests, the cursor's size in the query, a commit by a second hub or the operator waking no held request, one read of the heads per woken request; each with its trigger in ADR-0070's notes of 2026-11-15 and 2026-11-25 (`events.ts`). *Moved to that pointer 2026-12-14, evening.*
43. *Done 2026-11-16 night (PRs #165 and #166).*
44. *Done 2026-11-19 (PR #181).*
45. *Done 2026-11-19 (PR #180).*
46. *Done 2026-11-20 (PRs #185 to #187).*
47. *Done 2026-11-20 (PRs #188 to #191).*
48. **After ADR-0072:** *GitHub issues #169 and #170 done 2026-11-21 (PR #195; HISTORY.md, 2026-11-21); #171 held 2026-12-01 (item 17).* `User` is not among the records `brings` leaves out, so a person registered on `main` counts as something to update from; the dry run's `violations` are not yet in the status's `remote.parent` beside its conflicts (only the count of conflicts and their list), when a tool asks
49. *Done 2026-11-25 (HISTORY.md, 2026-11-25).* What a later take finds still goes to item 13's evaluation set. `seed_data.js` still authors every commit as admin, for when the main seed is next reworked
50. *Done 2026-11-30 (PRs #209 and #210).* **Left, when a second case shows it:** a tool that exits 2 ("could not start") shown as Could not start rather than restarted every minute
51. **Lint:** `mossglenn/armature-lint`. `docs/lint-plan.md` §12 and §13 moved there 2026-12-17 (its GitHub issue #10) and are pointers (2026-12-17, GitHub issue #313); the rest stays, the hub's checks design
52. **The A4L bridge:** `mossglenn/armature-a4l`. Its design moved there 2026-12-17 (its GitHub issue #6); `docs/a4l-bridge-plan.md` is a stub, its asks of the hub (2026-12-17, GitHub issue #313). A `measure` enum (GitHub issue #287) gains its evidence there
53. **The ADR review's findings (`docs/armature-adr-review-2026-12-08.md`; its banner says what is settled).** *Steps 1 to 7 and every decision item done 2026-12-09 to 12 (PRs #229 to #246; HISTORY.md, 2026-12-11, later, to 2026-12-12, night).* **Left:** a test for ADR-0074's wider backward step → GitHub issue #282; the relay's two faults kept as built (ADR-0067's note, cards 0067-16 and 17), if a client meets them
54. **Building ADR-0084** → GitHub issue #275, the core breaking release. Open in it: whether the history read joins the two sides of a rename
55. → GitHub issues #289 (the classification record, the next schema question after the breaking release), #291 (level and kind names), #286 (how an activity says it is practice), #292 (whether a misconception is a diagnosis)
56. **Repair and administration in the browser (`docs/browser-repair-plan.md`, accepted 2026-12-12; its §6 is the order).** *Step 2, ADR-0092's end and restore, done 2026-12-13 (PR #251), its desktop side 2026-12-14 (PRs #253, #254; HISTORY.md, those entries).* *Step 1, the operator's `check` as a read, done 2026-12-14, evening (PR #255; HISTORY.md, that entry).* Step 3, `PUT /users/:id` → GitHub issue #279. Sign-in and the pages wait for the breaking release, and the start page's tool list in a record waits for them and an ADR. The app showing that list is in the desktop plan's §8, for later. *Possible, not decided (its §3, item 3's note):* ending a registration also unlinks the person's workspaces and deletes the unmerged ones; the second half goes against ADR-0025 decision 6
57. *Done 2026-12-13 (PR #251).*
58. → GitHub issue #278. Also, before an instance holds a project's work to keep: a Droplet rehearsal of ending a registration, done so far on a virtual machine only
59. → GitHub issue #308
60. **Low priority, unfinished: report the single-instance plugin's macOS socket to Tauri** (the 2026-11-09 review's S9; the desktop plan's §5 note). Checked again 2026-12-14: still so upstream, nothing sent. It goes as a private security report, as Tauri's policy asks, not the public issue drafted 2026-11-22. **Left:** a try with two real accounts on one Mac, the draft rewritten (its text is in Claude's memory), then Amos's word to send it
61. → GitHub issue #314 (ADR-0093, proposed; acceptance waits on its Verification, the readers' answers kept in Ledger's repo). Open until the AI-partner milestone: its three endorsement rules
62. *Done 2026-12-16, later (PRs #269, #309; HISTORY.md, that entry).* **Left, each when its case arrives:** the scan per write behind the read (GitHub issue #276); the memo keyed by commit, not database, as the history memo is; no test of an update from a parent other than `main`; `/code-review` not run on the last change (`namedUsers`)
63. *Done 2026-12-16 to 17: the shared practice made and all seven repositories moved onto it, Armature last; its in-use check, memory removals and issue switchover (PRs #310, #311; `armature-practice` PRs #3, #12, #16 to #18; GitHub issue #2 there closed; HISTORY.md, 2026-12-17, both entries).* **Left:** the desktop plan's §15 question 12 and the explainer's §29 to name GitHub issues #306 and #283, when either is next edited
64. *Done 2026-12-17, evening (PR #312; `armature-practice` PR #21; HISTORY.md, that entry): Armature keeps only its own work; the sibling repos' issues filed.* *GitHub issue #313, the three plans cut, done 2026-12-17, night (PRs #323 and #324; HISTORY.md, that entry).*
65. → GitHub issue #329, the Design Graph's design systems, blocked by #275 and planned now; `docs/graph-view-plan.md` §15 is the definition and holds the ten decisions of 2026-12-18. Beside it: GitHub issues #332 (the Walkthrough narrated by the system, blocked by #329) and #331 (§9.2's module paths, which predate the built tree)

---

## Active Decisions

In flight, or rules of working not yet in CLAUDE.md. A decision taken moves to its ADR, or to `HISTORY.md` with its pull request. The summaries of settled decisions that used to live here are in `HISTORY.md`'s appendix.

- `docs/development-plan.md` is the roadmap; SESSION.md tracks state against it
- **Working in parallel, waiting for Amos's word (proposed 2026-12-18; HISTORY.md, that entry):** sessions each in a git worktree, this one the conductor (start, close, merges). Two layers: a slot allocator shared by every repo, as an `armature-practice` PR (ports are the machine's: CoQui's `next dev` takes 3000, the viewer's port); each repo's own setup behind Claude Code's `WorktreeCreate` hook, in Armature its own test database and hub and viewer ports, `app/playwright.config.ts` reading its ports from the environment (covers most of GitHub issue #280), CoQui's written in a session started there. Beside it: a notification hook on a session stopping or asking, and whether to use GitHub's auto-merge (changes `practice.md` § Branches, item 5). If adopted, the Claude Code facts go to `tooling.md`
- **Armature's own development waits for TerminusDB 12.1.0** (Amos, 2026-12-14): tools meanwhile, Ledger first (item 39); a change to the hub only where a tool's need shows it, or a fix
- **No one depends on Armature yet** (Amos, 2026-12-13): every instance is a test, so an upgrade or migration defect costs little, and updating or recreating a whole instance, officepi included, is preferred to machinery. Deleting an instance's data still needs his word. Until an instance holds a project's work to keep (item 58)
- *The choices of 2026-12-08, later, to 2026-12-11, later (the cluster's decisions; `DesignIssue`; the `Diagnosis`, `Need`; `level` and `kind` dropped; ADR-0085's removal and its settled questions; the core release accepted) are in the records and in HISTORY.md under each entry's "Decisions taken"; ADR-0071, 0081 and 0083 accepted 2026-12-11, night, and ADR-0087 to 0089 with them*
- *The choices of 2026-11-22, late, to 2026-12-01, evening (Lint's L2, L3, prerequisite rules and answers 16 to 19; the A4L bridge's thirteen; the Tools list and the signed-out wait; the personal event; ADR-0074's building choices; Quiver's asks, `InsertConflict` as "Report + junctions", #172 and #176) are in HISTORY.md under each entry's "Decisions taken", with the homes named there; closed as built 2026-12-11 where their records list them (review step 7, PR #242)*
- *The choices of 2026-11-01 to 2026-11-22, later (PRs #105 to #202 and `armature-mcp` #1 and #2) are in HISTORY.md, under each entry's "Decisions taken" or "Moved from SESSION.md", ADR-0072's Status note and ADR-0065 decision 5's note (PR #194's declared constant); closed as built 2026-12-11 where their records list them (review step 7). The latest: S10 as one ordered keychain thread, V1 with no fallback to the hub's issuer, the main seed's authors left as they are, the S9 issue unfiled (2026-11-22, later); the pinned-commit instruction left until a take shows it (2026-11-22)*
- *The deep review's ten decisions (2026-10-30 night; PRs #78 and #79), all built since, moved to HISTORY.md's appendix of moved decisions on 2026-11-09 night, with the names chosen without a separate decision*
- **ADR-0065, ADR-0067 and ADR-0068 accepted** (2026-10-30, Amos, after the alignment review): the workspace hub, authentication and authorization; the build order is the plan's §14. *Built since: steps 1 to 6 and step 7's hub side, ADR-0068 whole (its window's close 2026-12-12, ADR-0090), and ADR-0067 whole but the program's own sign-in (2026-10-31 to 2026-11-05).* ADR-0066 (the file-backed store) was accepted 2026-11-02. Two names chosen in the acceptance PR without a separate decision, open to overrule: 403 `forbidden` for a workspace hub's owner-only refusal (ADR-0068's code, not a new one) and `armature/authorization` and discovery's `identity` entry
- **No standing hosted instance until a plugin needs async access to a hub** (2026-10-22, Amos, to save cost): the deployment is verified and documented; standing one up is `deployment.md`'s steps. Since 2026-10-25 the CoQui demo is that plugin; its container is built and was rehearsed on a Droplet (2026-10-26), and when and where it runs is CoQui's GitHub issue #136, Armature's side What's Next item 1

---

## Blockers

None. **Watch:** a 0.1.5 app cannot merge into `main` on an instance at revision 2026-11-20; an instance is updated with the app only when `REMOTE_REVISION` moves (0.2.1 and 0.2.2 did not).

---

## Notes for Next Session

The conventions every session applies are the shared practice's Writing section and CLAUDE.md's "Documents that follow a change" (which documents follow a change, `client-changes.md` as the revision list); `CLIENT_REVISION` is 2026-12-16 on `main`.

**First:** check CI on `main` by workflow (`869bab7`'s run was not waited for), then report the cross-repo view (`CLAUDE.md` § Sessions). **Then Amos chooses where effort goes:** the planning step for GitHub issue #329 is ready and needs no release (item 65; read `docs/graph-view-plan.md` §15 whole first, since it settles ten decisions a plan must not reopen); here, #277 (the 12.0.7 merge check) is the one bug; CoQui had 21 ready issues and nine of his questions on 2026-12-18; or planning the parallel-work setup (Active Decisions), whose first step is the shared allocator and Armature's own setup. Both machines run the 0.2.2 release on `desktop-channel`, so the next release reaches them through the updater, unless a rehearsal build is installed again.

**Also waiting on Amos:** the rehearsal's leftovers, harmless (the drafter and an Open merge request on `armature_oidc`); starting Armature on the PC from the Start menu if not yet done; the Tauri report, low priority (item 60).

**Standing facts awaiting a home:** `CLAUDE.md` is 41.6 of 42 KB: move something out before adding to it (expires when a move frees room).

The facts about the Mac and the tools every repo uses (`ugrep`, zsh, `gh`, auto mode's refusals) are `armature-practice/claude/tooling.md`; Armature's own (the Lima recipe, the desktop toolchain) and the other machines' (the Windows PC, officepi) are in Claude's memory for this project; the facts from past sessions are under their sessions in `HISTORY.md`.
