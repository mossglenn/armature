# ADR-0089: The Order of a Merge's Refusals

> **In brief.** When someone asks the hub to merge one branch into another, the hub can refuse for
> about a dozen reasons: the person may not merge there, the merge has to go through a merge
> request, the branch is linked to another computer, the two branches conflict, the result would
> break a rule, or a required check has not passed. Which reason a person hears first matters,
> because it tells them what to do next. Until now the order could be read only by putting together
> one decision and many dated notes across three records, and some of them disagreed. This record
> makes no new decision. It states in one place every refusal a merge can meet, in the order the hub
> checks them, for a merge made directly and for one made through a merge request; where check
> results and overrides go now that work leaves a person's computer by a merge request; and how the
> check before a push on a person's own computer differs. Accepted on 11 December 2026; it restates
> rules accepted and built, one gap in the code fixed that day, and holds. (ADR stands for Architecture Decision Record.)

## Status

Accepted (2026-12-11, Amos, with ADR-0087 and ADR-0088, after reading the three records' lists of
where the records and the code differed): items 1 to 4 and 6 settled as
built, and item 5 decided as the records have it, only an override the merge uses spares step 10, and
fixed the same day (the item says how). The dated notes it promised are on ADR-0025, ADR-0070 and
ADR-0072 (2026-12-11).

> **Note (2026-12-23, Amos; GitHub issue #277):** step 11 gains a conflict that no store reports. On
> TerminusDB 12.0.7, when one side changes the length of a document's list of parts (an item's options)
> and the other side changes the same document, apply answers success and leaves the document as the
> target had it (terminusdb/terminusdb#2675; platform check BF). So after the source is applied onto the
> transient branch, each document both sides changed since the base is compared field by field with what
> landed (`lostChanges`, `app/lib/api/lostChanges.ts`), and a field that does not hold what the sides
> wrote is 409 `merge_conflict`, in the shape of the store's own conflicts, before the merged state's
> rules are checked. Chosen over a code of its own, a repair by the hub and a release note alone, so that
> every client handles it as it handles any conflict, the dry run included; kept after 12.1.0 as a check
> that a merge took what it says it took. No step moves and no client revision follows.

> **Note (2026-12-23, Amos; ADR-0095, GitHub issue #278):** steps 11 and 13 each write a schema first
> when the source's schema only adds to the target's: step 11 on its transient branch before the
> source is applied there, step 13 on the target in its write queue, after the head is read again and
> before the apply. A schema the store refuses at either step's apply is 409 `schema_differs`, the
> target unchanged, where it was 500. The two schemas are read after step 8, so a branch already up
> to date reads none and writes none. No step moves; the new code rides the client revision of that
> date.

Proposed (2026-12-11), drafted at Amos's request after the review of 2026-12-08 (step 6, pattern 1;
findings G6-02, G6-03 and G6-11). No schema change, route or client revision: it restates rules
accepted and built.

Accepted, it supersedes in part, each to gain a dated note pointing here:

- **ADR-0070 decision 6**, as to where the gate falls in the merge route and the order of its
  answers: its opening words "After the merge route's existing check of the merged state (ADR-0025
  decision 5) and before it commits", the order of steps 2 and 3, and step 1's "must already contain
  the target's head" and "the code a workspace hub's deliver already answers"; with the Status notes
  of 2026-11-15 (later) items (a) to (d), of 2026-11-19 and of 2026-11-20 as the statement of that
  order. The three steps, the overrides, the dry run and the exemptions of 2026-11-15 and 2026-12-08
  stand as decided.
- **ADR-0070 decision 8**, its third bullet (the remote's verdicts carried by deliver's dry run) and its
  second bullet's trailer name; with the Status notes of 2026-11-15 (night) item (d) and of
  2026-12-11 (its first half, G6-03) as the statement of where verdicts and overrides travel.
- **ADR-0025 decision 5**, as to where the gate falls among the merge route's work and which merges
  need a request: its notes of 2026-11-12, 2026-11-19 and 2026-11-20.
- **ADR-0072 decision 5**, as to when `request_required` is answered, and its sentence that the record
  becomes `Merged` "in the same marked commit on `main`"; with its Status note's items 2 and 6.

Where the records disagree with each other or with the code, this record states the rule as built
and lists the disagreement under "Where the records and the code differed" for Amos to settle on
acceptance. One of them (item 5) looks like a gap in the code and is not stated as the rule.

## Context

A merge on a remote hub is refused by four mechanisms decided at four times: authorization (ADR-0068),
the check of the merged state (ADR-0025 decision 5, built 2026-11-01), the gate of required checks
(ADR-0070 decision 6, built 2026-11-15) and merge requests (ADR-0072, built 2026-11-20). Each record
places its refusal among what existed when it was written, and each build moved something. The
review of 2026-12-08 found the order stated four ways: ADR-0070 decision 6,
ADR-0025's note of 2026-11-12 and `.claude/CLAUDE.md` put the whole gate after the check; ADR-0070's
build note puts `bring_in_first` before it and `checks_failed` before `checks_pending`; and no record
places `request_required` (G6-02). Decision 8 and three notes still send the remote's verdicts and a
person's overrides through deliver, which ADR-0072 removed (G6-03). None of ADR-0070's twelve
decisions has a note beneath it (G6-11).

The review offered a "rule now in force" passage under ADR-0070 decision 6, or a short record; Amos
chose the record (2026-12-11). The evidence for what is built is `app/lib/api/routes/branches.ts`
(`mergeBranches`, the route `POST /branches/:name/merge`), `routes/mergeRequests.ts`, `checks.ts`,
`workspaces.ts`, `routes/workspace.ts`, `workspace/requests.ts` and `workspace/push.ts`, read on
2026-12-11. Who may merge, override or open a request is ADR-0088's table (accepted the same day);
this record says only where each permission is asked.

Out of scope, accepted and not built: ADR-0085 decision 7 adds conflicts at step 11 below (a record
removed on one side and named or changed on the other), and ADR-0071 decision 12 sets `retrievedAt`
aside at the same step. Neither moves a step.

## Decision

1. **One merge, two routes, one order.** `POST /branches/:name/merge` (a direct merge) and
   `POST /merge-requests/:id/merge` (a request's merge) each judge the caller, then call
   `mergeBranches`, which does the rest for both; `GET /merge-requests/:id` calls it as a dry run for
   a request's health. A workspace hub merges nothing: both routes answer 400 `remote_only` ahead of
   the route, which resolves no one (`guardRemoteOnly` in `role.ts`; ADR-0065 decision 3).

2. **A direct merge**, in the order the hub answers. A step that refuses ends the request; nothing
   is written to the target before step 13.

   | Step | What is checked | Answer when it fails | Decided by | Built in |
   |---|---|---|---|---|
   | 0 | The request reaches a route: host and origin, revision, a token under `oidc`, size | 403 `host_not_allowed`, `origin_not_allowed`; 400 `unsupported_version`, `unsupported_capability`; 401 `invalid_token`; 413 `body_too_large`. Under `oidc` the caller is resolved here, so step 2's answers come before step 1's | ADR-0067 decisions 1 and 7; ADR-0059 | `createApp` (`app.ts`), `boundary.ts`, `version.ts`, `requireIdentity` (`identity.ts`) |
   | 1 | The body | 400 `message_required`, `reserved_trailer`; 400 `bad_request` for no `from`, a branch into itself, a `dryRun` that is not a boolean, `overrides` not `[{ check, reason }]` | ADR-0025 decision 2; ADR-0070 decisions 6 and 7 | `readEnvelope` (`http.ts`), `parseOverrides` (`checks.ts`) |
   | 2 | Who is asking | 401 `identity_required`, `unknown_user`, `unknown_agent`; 403 `not_registered`; 403 `forbidden` with `reason: relay` | ADR-0032; ADR-0067 decisions 1, 3 and 5 | `resolveUser` (`identity.ts`) |
   | 3 | May the caller merge into the target | 403 `forbidden`, `permission: "merge"`; always for an agent's own credential and for a relay | ADR-0068 decision 4 (ADR-0088); ADR-0067 decisions 5 and 10 | `requirePermission` (`authorization.ts`) |
   | 4 | A merge into `main`, or from a workspace, goes through a request | 409 `request_required`, `reason` `into_main` or `from_workspace` | ADR-0072 decision 5 | `requestRequired` |
   | 5 | A merge into a workspace carries its link | 400 `bad_link`; 409 `held_elsewhere`, `not_linked` | ADR-0072 decision 3 | `requireLink` (`workspaces.ts`) |
   | 6 | Both branches have a latest commit | 404 `unknown_ref` or `not_found` | ADR-0025 decision 5 | `mergeBranches` |
   | 7 | `If-Match` names the target's latest commit | 400 `bad_if_match`; 412 `precondition_failed` | ADR-0025 decision 5, note of 2026-11-01 | `ifMatchFrom` (`http.ts`), `mergeBranches` |
   | 8 | A common ancestor, and something to merge | 409 `no_common_ancestor`; 500 `history_too_long`; already merged, 200 with `upToDate: true`, nothing committed, nothing gated | ADR-0025 decision 5 | `mergeBase`, `fullLog` |
   | 9 | Each override names a `Required` check of this merge; a locked one is an administrator's | 400 `bad_request`; 403 `forbidden`, `permission: "override_check"` | ADR-0070 decision 6 and note of 2026-11-15 (later) (d) | `mergeBranches`, `refusal` |
   | 10 | Gate step 1: the source holds the target's design | 409 `bring_in_first`, with `checks` | ADR-0070 decision 6; notes of 2026-11-15 (later) (b) and 2026-11-20 | `designMoved` |
   | 11 | The merged state, on a transient branch cut at the target's latest commit | 409 `merge_conflict`; 422 `invariant_violation`, the target unchanged | ADR-0025 decision 5, later change of 2026-10-30, notes of 2026-11-01 and 2026-12-01 | `mergeBranches`, `checkBranch` |
   | 12 | Gate step 3, then step 2: each `Required` check has a run that counts, concluding `pass` or `neutral` | 422 `checks_failed`; then 409 `checks_pending` | ADR-0070 decision 6; note of 2026-11-15 (later) (c) | `verdictsOf`, `blocks` (`checks.ts`) |
   | 13 | In the target's write queue: the target has not moved since step 6; then the store's apply | 409 `branch_moved`; 409 `merge_conflict` when a second hub or the operator tools landed a commit in between | ADR-0025 decision 7, note of 2026-11-06; check AK | `Store.exclusive`, `mergeBranches` |

   Success is 200 with `commit`, `base`, `source`, `target`, `upToDate: false` and, when
   requirements applied, `checks`; the merge commit's identifier is the `ETag`.

   **A dry run** (`dryRun: true`) is answered by steps 0 to 3 and 6 to 11 alike, skips steps 4 and 5
   (`branches.ts`, the route), and does not refuse at step 10: it reports `bringInFirst` and goes on.
   It answers 200 after step 11 with `conflicts`, `violations`, `brings` and, when requirements
   apply, `checks` and `bringInFirst`; it commits nothing and does not join the queue. Its
   conflicts and violations are kept by the three commits it was run at (`DRY_RUNS`).

3. **A request's merge** (`POST /merge-requests/:id/merge`) asks, in order: the body (400
   `bad_request` for `overrides`); who is asking (step 2); the request exists (404 `not_found`);
   the caller may merge into its target (403 `forbidden`, `permission: "merge"`); it is `Open` (409
   `request_decided`); both its branches exist (409 `branch_gone`); then steps 6 to 13 of decision 2.
   It has no step 4, being the request, and no step 5: a request's target is never a workspace
   (constraint 32, 409 `target_is_workspace` at opening), and a merge from a workspace reads it and
   needs no link (ADR-0072 decision 3). At step 8, nothing to merge is not a 200: the hub looks for
   the merge commit by its `Armature-Merge-Request` trailer in the target's newest 100 commits and
   records it, or answers 409 `nothing_to_merge` (ADR-0072, Status note item 6). The record becomes
   `Merged` in a commit on `main` of its own, after the merge commit.

   **A request's health** (`GET /merge-requests/:id`, any resolved identity, while `Open`) is steps
   6 to 11 as a dry run, without overrides, at both branches' latest commits: `conflicts`,
   `violations`, `checks`, `bringInFirst`, `upToDate`, `mergeable`, and `missing` when a branch is
   gone (`healthOf`). It does not ask steps 3 to 5, so it says what the merge would meet, not
   whether the reader may make it. Nothing of it is stored (ADR-0056; ADR-0072 decision 5).

4. **Which merges the gate binds.** The requirements in force (`status: Active`) that name the
   target, or are `locked`, filtered by `fromPrefix` against the source (`requirementsFor`;
   ADR-0070 decision 5). Two merges are not gated: one whose source is `main` (decided 2026-11-15),
   and one into a workspace from its parent, whatever the parent (decided 2026-12-08); a merge into
   a workspace from any other branch is (`branches.ts`, `update`). Step 10 is asked only when a
   `Required` requirement applies; an `Advisory` one has a result and a trailer and never refuses
   (note (e)). Step 10 counts only commits on the target that changed something other than the
   classes kept on `main` alone (`Grant`, `CheckRequirement`, `User`, `Workspace`, `MergeRequest`;
   note of 2026-11-20). Step 12 reads the runs after step 11, so a run posted during the check
   counts; a run counts by its commit, reporter and `paramsHash`, whatever branch it names (note
   (f)). An override is used only where its requirement is not satisfied, and one that is used
   spares its requirement step 10 as well (note (d); built so since 2026-12-11, item 5).

5. **What the merge commit carries**, in this order after the message: `Armature-On-Behalf-Of` when
   an agent acts for a person (`commitMessage`; ADR-0067 decision 3); one `Armature-Check` per
   requirement that applied, `Advisory` ones marked `advisory`; one `Armature-Check-Override` per
   override used; and `Armature-Merge-Request: <id>` on a request's merge (`checkTrailers`;
   ADR-0070 decision 7; ADR-0072 decision 5). Its metadata names the merged source commit
   (`armature.mergeSource`; ADR-0025 decision 5, check V). All four names are refused from clients
   on every write, 400 `reserved_trailer` (`RESERVED_TRAILERS` in `trailers.ts`).

6. **A workspace's work, and where check results and overrides travel** (G6-03). Deliver is gone
   (ADR-0072 decisions 5 and 7). A workspace takes its parent's work by a direct merge into it on
   the remote, made by its desktop hub with the link and `If-Match` naming its last pushed commit:
   not gated (decision 4), not through a request, refused first on the desktop hub with 409
   `unpushed_commits` (`workspace/bringIn.ts`). Its work leaves by a merge request into its parent. The
   remote's check results on that work are the request's health, `checks`, on every read.
   Overrides go with merging the request: on the remote, or through the desktop hub's
   `POST /workspace/:name/merge-request/merge`, which refuses first on its own, in order: 403
   `program_action` outside the routes mode, 403 `forbidden` to anyone but the owner, 409
   `other_remote`, 409 `held_elsewhere` or `not_linked` from the hub itself (ADR-0072, Status note
   item 13), 400 `bad_request` for the body; then, holding the workspace's queue, 409
   `unpushed_commits` and 409 `no_request`; and then passes the overrides on and returns the
   remote's refusals as given, with `remote: true` (`workspace/requests.ts`). The remote's
   requirements are mirrored into the desktop hub's `main` before a push, an opening and a merge
   (`mirrorMain`), to be shown there, never enforced there.

7. **The push gate**, where it differs (ADR-0070 decision 8, later change of 2026-11-15). A push is
   answered, in order: the route's refusals as in decision 6 (403 `program_action`, 403
   `forbidden`, 409 `other_remote`, 409 `held_elsewhere` or `not_linked`, 400 `bad_request`); 409
   `push_in_progress`; then, only when something is unpushed and before the remote is asked
   anything (`gateOf`), 422 `personal_checks_invalid`, 400 `bad_request` for an override naming no
   personal `Required` check, 422 `checks_failed`, then 409 `checks_pending`; then 403 `forbidden`
   with `reason: remote_identity`, and each replayed commit's refusals from the remote (403, 412,
   422, 409 `held_elsewhere`, 502 `remote_unreachable`). It has no step 10, since it replays commits
   rather than merging states; its requirements are the owner's `checks.json` and name no reporter,
   so any run on the computer counts; and an override is written as `Armature-Local-Check-Override`
   on the first commit replayed, the pusher's claim, which the remote keeps and does not refuse. The
   remote's own requirements do not bind a push: they meet the work at the request's merge.

   > **Note (2026-12-12):** "before the remote is asked anything" is true of the gate, not of the route
   > around it. Before the gate the route asks the remote where the workspace is linked
   > (`requireLinkedHere`, whose 409s are listed above), so a push made offline is 502 `remote_unreachable`
   > and its gate is not reached. Nothing is written to the remote before the gate has passed, except that
   > a workspace made before 2026-11-20 is first recorded there as one (ADR-0072 decision 7).

## Where the records and the code differed

ADR-0070's gate steps 1, 2 and 3 are steps 10 and 12 of decision 2 here.

1. **Where the gate falls.** ADR-0070 decision 6 runs the whole gate "after the merge route's
   existing check of the merged state" (0070:466-467), as do ADR-0025's note of 2026-11-12
   ("gains a step after its check", 0025:63) and `.claude/CLAUDE.md` (line 176). The build asks
   step 1 before the check (`branches.ts:436-444`) and steps 2 and 3 after it (`branches.ts:511-521`),
   as ADR-0070's note of 2026-11-15 (later) item (b) records (0070:143-145). Accepting this record
   settles it as built (decision 2, steps 10 to 12).
2. **Failed before pending.** Decision 6 numbers "a run must exist" (409 `checks_pending`) before "it
   must pass" (422 `checks_failed`) (0070:477-481). The build answers `checks_failed` first when both
   hold (`branches.ts:514-521`), as note (c) records (0070:146). Settled as built.
3. **What step 1 asks.** Decision 6 asks that the source "already contain the target's head"
   (0070:473-476). Since 2026-11-20 the build counts only commits that changed design
   (`designMoved`, `branches.ts:560-562`), as the Status note of that date records (0070:274-282),
   and no note stands beneath the step. Settled as built (decision 4).
4. **Deliver.** Decision 8's third bullet sends the remote's verdicts through "deliver's existing
   dry run" (0070:515-518), and the note of 2026-11-15 (night) has deliver pass `overrides` and take
   a `dryRun` (0070:193-195, 206-208); decision 6 step 1 calls `bring_in_first` deliver's code
   (0070:475-476). ADR-0072 replaced deliver with the merge request (built 2026-11-20); the note of
   2026-12-11 says so in Status (0070:306-314), not under decision 8. Settled as built (decision 6).
   Decision 8's second bullet still names `Armature-Check-Override` (0070:511-513), changed by the
   later change of 2026-11-15 in Status (0070:174-184); settled the same way (decision 7).
5. **An override that is not used still spares step 1** (looks like a gap in the code). ADR-0070's
   note (d) says an override "that is used spares its requirement step 1 as well" (0070:147-149),
   and `docs/api.md` (line 229) that one is used "only where its requirement is not satisfied, and
   then spares that requirement all three steps". The build decides step 1 by whether a requirement
   is named in `overrides` (`branches.ts:437`), before the runs are read, and records an override
   only where the run did not pass (`checks.ts:183`). So when the target has moved and a check
   named in `overrides` passed at the source's latest commit, the merge skips step 1, lands, and
   records `Armature-Check: <check> pass` with no `overridden` and no `Armature-Check-Override`: a
   pass on a state other than what landed, and no trace of the person's reason. No test covers it
   (the test "an override given where the check passes is not used: the commit records the pass"
   moves no target). This record
   states the rule as the records do (decision 4); Amos decides on acceptance whether the code
   should ask step 1 of an override not used, or record such an override as used.
   **Decided (2026-12-11, Amos), and fixed the same day:** step 10 is asked unless every `Required`
   requirement left is overridden and not satisfied, so a passing check named in `overrides` spares
   nothing (`branches.ts`, `gated` read from the verdicts). `authorization.test.ts` "an override the
   merge does not use spares nothing: with the target moved, a passing check named in overrides is
   still 409 bring_in_first" asks it, and failed before the fix.
6. **The request's record and its merge.** ADR-0072 decision 5 says the record becomes `Merged`
   "in the same marked commit on `main`" (0072:353-354); the build writes it in a commit of its own
   after the merge commit (`mergeRequests.ts:217-234`), which the Status note's item 6 reads into
   the decision (0072:57-63). Settled as built (decision 3).

Line numbers are those of 2026-12-11.

## Alternatives considered

- **A "rule now in force" passage at the head of ADR-0070 decision 6** (the review's suggestion for
  G6-02). The rule would stay beside its decision. Not chosen: the order runs through ADR-0025
  decision 5 and ADR-0072 decisions 3 and 5 as much as ADR-0070, and decision 8 would need a second.
- **Leave the notes as they are.** Not chosen: a reader who opens ADR-0070's decisions reads text
  wrong in at least five places (G6-11), and `CLAUDE.md` repeats one of them.
- **Only a pointer under each changed sentence** (G6-11's suggestion). Each superseded passage gains
  one on acceptance; alone, they leave the order to be assembled from them.
- **Fold this into ADR-0088, the permission table.** Permission is one step of fourteen here.

## Verification

No platform check is new. The rule relies on checks P (`apply` is a three-way merge), V (the merge
commit's metadata, `mergeSource`), AF (a change made on a transient branch and applied onto the
target, step 11's landing from it), AK (`apply` takes no precondition, so step 13 reads the target
again in the queue) and AO (writers sent at once, which the queue of step 13 answers), in
`scripts/platform_checks.js`. The tests that hold each part, by file and title:

- **Steps 1, 7, 11; the dry run** (`app.test.ts`): "refuses a merge whose result breaks a rule with
  422, the target unchanged and no transient branch left"; "a dry run reports the violations, or the
  conflicts, and commits nothing"; "pins the target head with If-Match (the review's H3) and refuses
  a bad dryRun".
- **Step 3** (`authorization.test.ts`): "a merge into main needs a maintainer of main: refused for
  the reviewer, taken for the designer".
- **Steps 4 and 5** (`workspaces.test.ts`): "a merge from a workspace, or into main, is refused
  outside a request (409 request_required); a dry run and a merge between two other branches are
  served"; "a merge into a workspace, its update from its parent, carries the link; a dry run needs
  none".
- **Steps 9, 10 and 12; the trailers** (`authorization.test.ts`, "the merge gate"): "with a required
  check and no run at the source head: 409 checks_pending, and the dry run says the same without
  refusing"; "the source must hold the target's head: 409 bring_in_first before anything else, until
  the target is merged in and the check runs on the result"; "a passing run by the reporter at the
  source head opens the gate; an advisory requirement is shown and recorded, and never refuses"; "an
  override given where the check passes is not used: the commit records the pass"; "a merge from
  main is not gated: it is how a branch brings main in"; "refuses the gate's trailers from a client
  (400 reserved_trailer)"; "a locked requirement binds merges into every branch, and only an
  administrator overrides it". `checks.test.ts`: "overrides are [{ check, reason }], each check once,
  each reason given".
- **Decision 4's exemption and step 10's design-only count** (`workspaces.test.ts`): "a workspace's
  update from its parent is not gated, whatever the parent: a required check on the workspace does
  not refuse it when both sides have moved"; "a gated request into main is not refused for main's
  own records: opening it is a commit on main, and only design the source lacks asks for an update
  first".
- **Decision 3** (`workspaces.test.ts`, "merge requests (decision 5)"): "merged by whoever may merge
  into the target: the commit carries the trailer, the record becomes Merged with it, and it is not
  decided twice"; "a request with nothing to merge says so: its health is upToDate, and merging it is
  409 nothing_to_merge"; "a request found merged and still Open is recorded from the trailer, and
  makes no second merge"; "the gate's refusals come through a request as through a merge: pending,
  failed, then passed with the Armature-Check trailer beside the request's"; "a request's health
  follows its branches: a conflict when the target moved against it, clean again once the source has
  updated".
- **Step 13** (`writeQueue.test.ts`): "a merge and a write pinned to one head: one lands".
- **Decision 6** (`cycle.test.ts`): "a merge request sends the work on: opened with nothing unpushed,
  its health the remote's, merged by an owner who may, the workspace deleted"; "the remote's
  requirements are mirrored for the tools here to read, and a merge request waits on the remote's
  check: its health and its refusal carry the remote's verdicts".
- **Decision 7** (`cycle.test.ts`): "with no checks.json a push is as before; with one, and nothing to
  push, nothing is gated or even read"; "a checks.json the hub cannot read stops the push (422
  personal_checks_invalid), with every problem, rather than opening the gate"; "a personal
  requirement stops the push until a run on this machine passes at the workspace's head: 409
  checks_pending, 422 checks_failed, nothing replayed"; "the owner's override opens it, and the
  reason reaches the remote as the pusher's claim on the first commit replayed"; "unlinked from the
  other computer, this one's push is refused not_linked, the status says so, and the discard is the
  way on". `role.test.ts`: "a workspace hub answers each remote_only, before identity is asked".

Of two refusals that hold at once, only step 3 before step 4 (the last lines of the
`request_required` test) and step 9 before step 12 (the locked-requirement test) are tested. The
rest of the order, `checks_failed` before `checks_pending` among it, is held by the code alone.
Item 5's case has a test since 2026-12-11 (its item).

## Consequences

- One place answers "why was my merge refused, and what do I do first", for client authors, and for
  `docs/schema-guide.md` §11 and `docs/api.md`, which can point here.
- Four statements of the order become one; each superseded passage gains a dated pointer, and
  `CLAUDE.md`'s sentence is to be corrected.
- Item 5 was decided on acceptance: the code now asks step 10 of an override the merge does not use,
  with a test. A fix, not a client revision: `docs/api.md` already said so.
- A later change to the merge route, such as ADR-0085 decision 7's at step 11, is a dated note here
  as well as on its own record.

## Related

- ADR-0025 decision 5: the merge and its check of the merged state; superseded in part
- ADR-0025 decision 7: `If-Match`, the write queue and `branch_moved` (ADR-0087, accepted the same
  day, restates it)
- ADR-0068 decision 4: who may merge and override (ADR-0088, accepted the same day, restates it)
- ADR-0065 decisions 3, 5 and 6: the workspace hub, its push and its update from the parent
- ADR-0067 decisions 3, 5, 6 and 10: agents, relays and the hub-written trailers
- ADR-0070 decisions 6 to 8: the gate, its trailers and the push gate; superseded in part
- ADR-0072 decisions 3 and 5: the link and merge requests; superseded in part
- ADR-0056: why a request's health is a read
- `docs/armature-adr-review-2026-12-08.md`: findings G6-01, G6-02, G6-03 and G6-11
