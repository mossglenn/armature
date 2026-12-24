# ADR-0025: Design process data lives in the commit graph

> **In brief.** This decision answered: how does Armature keep the history of a design, meaning who
> changed what, when and why? It decided that the database's own version history is that record: every
> change is a commit carrying its author and a required reason, every read names the branch or past
> commit it reads from, branches hold parallel work and are combined with the database's three-way
> merge, and shared history is never rewritten or deleted. It still holds and is implemented in the
> application programming interface (API) under `/api/v1`, which reports the commit behind each
> response in the standard HyperText Transfer Protocol (HTTP) `ETag` (entity tag) header.

## Status

Accepted (2026-10-08). Verified against TerminusDB v12.0.7 by `scripts/platform_checks.js`
checks M to T, results in §Verification. Decision 6 amended 2026-10-08 with the branch-delete
rule Phase 3 was to decide. Makes ADR-0010's versioning deferral a decision; resolves
the data-version token question ADR-0054 left open; absorbs research candidate 0036's no-rewrite
rule. Research candidates 0037 (release pointers), 0046 (change feed) and the delegation trailers
proposed for this ADR are deferred, with the reason for each in §Consequences. Amended
2026-10-20 by ADR-0030 decision 6: for an artifact whose bytes live in an asset store, the design
process data this ADR promises is carried by the graph commits that move its `Attachment.revision`
or `contentHash`, with author and reason, plus the asset store's own log reached through the
reference; the graph is a projection of the asset history, never a replay.

**Corrected 2026-10-08:** the verification table covers checks M to V (with S), not M to T.
Amends ADR-0010 (its versioning deferral is now decided) and confirms ADR-0015's commit-level
history. The interim `Armature-User` header (decision 2) and the provisional document write
(§Consequences) were replaced in Phase 3 by ADR-0032 and the generic write path. ADR-0028
(Attestation), cited below, is planned in `docs/development-plan.md` Phase 5 and not yet written.

**Note 2026-10-18:** ADR-0028 (Attestation) is written, accepted and implemented. The notes
below that call it planned predate it. It adopts no content hash beside the commit id (candidate
0036's pin), relying on decision 6: a commit id stays valid because history is never rewritten.

**Note 2026-10-20:** ADR-0062 (Proposed) extends decision 6 to operators: a repair made outside
the plugin API is a new commit too, and the store's document delete is one (check AC). Scratch
branches left by tests and probes may be deleted by an operator who names them as scratch; a branch
holding design work follows the rule below.

**Note 2026-10-22:** ADR-0062 is accepted and built: the operator's `delete --scratch-branch` takes
only a name starting `test-`, `warmup-`, `anon-` or `future-`, and every other repair is a commit.

**Annotated by ADR-0065, ADR-0067 and ADR-0068** (accepted 2026-10-30, not yet built). Decision 2's
reserved trailers gain their first definitions: a workspace hub's push carries
`Armature-Workspace-Commit`, `Armature-Authored-At` and `Armature-Workspace-Part` as the pusher's
claims (ADR-0065 decision 5), and the hub itself writes `Armature-On-Behalf-Of` and
`Armature-Relayed-By`, refusing them from clients (ADR-0067 decisions 3, 5 and 6). Decision 4's
branch creation gains a commit on `main`, the creator's `Owner` grant (ADR-0068 decision 3), and
branch names still carry no hub meaning. Decision 5's open "who may merge" is answered: the
branch's owner or a maintainer; only a maintainer of `main` merges into it (ADR-0068 decision 4).
Decision 6's branch deletion is the owner's or a maintainer's, revokes the branch's grants
(ADR-0068), and is refused on a workspace hub with 400 `remote_only` (ADR-0065 decision 3).

**Amended by ADR-0068** (2026-10-30; noted 2026-12-11, Amos's choice of that day after the review of 2026-12-08, G3-06 and G6-14): the paragraph above names it an annotation, but it changes
decisions 4 to 6: creating a branch commits an `Owner` grant on `main`, only a maintainer merges into
`main`, and a branch is deleted by its owner or a maintainer, its grants revoked (ADR-0068 decisions 3
and 4). ADR-0065 and ADR-0067 still annotate this record.

> **Note (2026-11-01):** built: creating a branch writes the creator's `Owner` grant on `main` as a commit of its own, so `POST /branches` needs an identity; who may write, merge and delete is checked (ADR-0068 decisions 3 and 4, Status note of 2026-11-01); the hub's first trailer, `Armature-On-Behalf-Of`, is written and refused from clients (ADR-0067 decisions 3 and 6).

> **Note (2026-11-12):** ADR-0070 is accepted, not yet built. Decision 2's reserved trailers gain
> two the hub writes and refuses from clients with 400 `reserved_trailer`: `Armature-Check`, one per
> requirement a merge was held to, and `Armature-Check-Override`, one per override with its reason
> (ADR-0070 decision 7). Decision 5's merge gains a step after its check of the merged state, for a
> merge that `CheckRequirement` records on `main` apply to: the source must already contain the
> target's head (409 `bring_in_first`), and each required check must have a run by its reporter at
> the source's head, with the current `paramsHash`, concluding `pass` or `neutral` (409
> `checks_pending`, 422 `checks_failed`), unless someone who may merge overrides it with a reason
> (ADR-0070 decision 6). A merge no requirement applies to is unchanged. Decision 6's deletion of a
> branch also revokes its requirements (ADR-0068 decision 3, note of this date).

> **Note (2026-11-19):** ADR-0072 is accepted, not yet built. Decision 2's reserved trailers gain
> one, `Armature-Merge-Request: <id>`, written by the hub on the merge commit of a merge request and
> refused from clients (ADR-0072 decision 5). Decision 5's merge is refused outside a request when
> it is from a workspace or into `main` (409 `request_required`); between other branches, and into a
> workspace from its parent, it stays direct.
>
> **Note (2026-11-20):** built. `Armature-Merge-Request: <MergeRequest id>` is written on a merge
> made through a request and refused from clients. Decision 5's merge route refuses a merge into
> `main`, or from a workspace, made directly (409 `request_required`), a dry run excepted; the same
> merge runs for a request (`mergeBranches`). Decision 6: deleting a branch also closes its workspace
> record and the open requests naming it.

> **Note (2026-12-10, Amos):** a rule for decision 2's structured facts, from ADR-0085's direction of
> this date. **A commit's data is about the change, never about the design:** why it was made, by
> whom, through which tool, under which request, what a removal took and why. Anything a tool or a
> person would ask about the design itself is a record in the graph, which the reads, the lists and
> an export reach; facts held only in commits are reached by history alone, and no export carries
> them. Tools may add facts of their own, as they add trailers today, under their own names and kept
> as their claims; the hub's names are refused from clients.
>
> Where those facts go is to be checked when 12.1.0 is pinned (check BD, not yet written): whether a
> document write or `POST /api/patch` then takes the commit's JSON `metadata`, which on 12.0.7 only
> `apply` does (check V). The reason: a removal's entries (ADR-0085), one per record a person
> removed with its reason and the finding that led to it, are structured, and so are the trailers
> the hub writes now. Trailers in a message a person reads in every log are the fallback; JSON in the
> message is not, since it makes the message unreadable and has to survive a workspace's replay. If
> 12.1.0 takes metadata on a write, the hub's facts move there, under `armature`, as decision 2
> intended; if not, they stay trailers, or a removal's entries are written through the transient
> branch and `apply` the merge route already uses (check AF).

**Annotated by ADR-0085** (2026-12-11, accepted, not yet built): a removal's entries, one per record a person removed with its
reason and the design issue that led to it, are among decision 2's facts about a change, and a merge
commit carries those of the removals it brings (ADR-0085 decision 6; where they live waits on check
BD, the note of 2026-12-10). Before a merge applies (decision 5), it also compares the two sides'
removals: a record written on one side that names a record removed on the other is a conflict, and,
until 12.1.0 is pinned, so is a record removed on one side and changed on the other (ADR-0085
decision 7).

**Annotated by ADR-0071** (2026-12-11, accepted, not yet built): under decision 5 and its note of 2026-12-01, a merge also sets
`retrievedAt` aside when both sides made the same `ExternalTarget`, as it does `createdBy` and `asOf`,
and keeps the target branch's copy. Any other difference is a conflict, and two copies that carry an
`ExternalRef` or an `Attachment` still stop the merge (ADR-0071 decision 12).

**Annotated by ADR-0070** (2026-11-12, built on the hub's side 2026-11-15; noted 2026-12-11 after the
review of 2026-12-08, G2-10, G2-11): the note of 2026-11-12 above calls it not yet built. The merge
gate and its trailers were built on 2026-11-15 (`app/lib/api/routes/branches.ts`), so a merge that a
`CheckRequirement` applies to is gated today. ADR-0070's event feed (its decision 2, built the same
day) is the change feed §Consequences defers as candidate 0046, though ADR-0070 does not name the
candidate: `GET /api/v1/events`, pulled by long-poll, its cursor the head of each branch, its first
consumers the plugins that post check runs. An event names commits and branches, never documents; the
rest of the candidate, entries per document (upserts, status-change tombstones, identity remaps), is
not built.

> **Note (2026-12-11), from the review of 2026-12-08 (G2-03, G2-12):** two statements are out of
> date. The note of 2026-10-22 lists four scratch prefixes; ADR-0062 added a fifth, `operator-`, the
> transient branch of a repair (`SCRATCH_PREFIXES` in `app/lib/operator/repair.ts`). And decision 4's
> "branch names ... carry no hub meaning", repeated in the note of 2026-10-30: four later rules read a
> branch's name. The operator deletes only a scratch name (ADR-0062); a workspace's branch is created
> as `<handle>_<name>` (ADR-0065 decision 2, note of 2026-11-01); the pseudonymous and institutional
> export profiles rewrite a name that begins with a person's handle (ADR-0031, notes of 2026-11-01 to
> 2026-11-16); and a `CheckRequirement`'s `fromPrefix` binds merges by the beginning of the source's
> name (ADR-0070 decision 5). Who owns a branch still comes from its `Owner` grant, never from its name
> (ADR-0068 decision 3).

**Superseded in part by ADR-0087 and ADR-0089** (2026-12-11, accepted; both restate rules built): decision 7
and its eight notes by ADR-0087, and the merge gate's place in decision 5, with that decision's notes of
2026-11-12, 2026-11-19 and 2026-11-20, by ADR-0089. Each decision has a note at its head.

**Choices open to overrule, closed** (2026-12-11, Amos, the review of 2026-12-08, step 7, G5-15 and
G6-27): every choice made in building that this record left open to overrule stands as built, and none
is overruled. Its three are confirmed.

## Context

The position paper's third principle (plan §1 P3) promises version control modeled on Git:
immutable history, branches for parallel work, and merges "inscribed with its author, the time,
and the reason for the change". It also describes a "new version of" relation between artifact
versions. The paper's first principle counts the history of how artifacts and relations changed as
one of the three parts of design data. The schema models the other two and exposes none of the
third: no route returns a commit, a branch, a history or a diff.

The store keeps one document per id and versions it inside a commit graph. ADR-0010 deferred
`version`, `createdAt` and `updatedAt` fields on the grounds that the commit graph might make them
unnecessary; ADR-0015 chose `createdBy` only and left change history to the commit level. Both
were waiting for this decision.

What the store does, reproduced on 2026-10-08 in a scratch database (check letters refer to
`scripts/platform_checks.js`):

- Every write is a commit with `author`, `message`, `timestamp` and an `identifier` (S). The
  author is a free string the store records without checking (plan §9; the vendored
  `commit-message-howto.md` calls it logical responsibility, distinct from the HTTP user).
- **A commit has one parent.** The commit graph (`local/_commits`) is an ordinary document graph
  whose schema, read from the running store, declares `Commit.parent` as `Optional<Commit>`.
  There is no second parent, so no commit can record that it joined two histories. `apply` is
  patch-based: the CLI reference describes it as "apply a diff to path which is obtained from
  the differences between two commits". It adds one commit to the target, authored by whoever
  merged, and does not link the source branch's commits. Its three-way character is the conflict
  check against the target (`@expected` versus `@found`), not the graph shape. The docs'
  "merge" vocabulary describes the conflict check, not a Git merge commit. This is a property of
  the store, the same trade-off rebase-only Git workflows make, and it is why decision 5 records
  the merged source commit itself. The commit schema also carries `metadata: Optional<sys:JSON>`,
  documented as user-supplied JSON. `apply` stores what `commit_info.metadata` carries and the
  log returns it; the history endpoint does not, and a `metadata` query parameter on a document
  write is ignored (V1 to V4). So the merge source has a structured home on exactly the commits
  that need it.
- A document read on a branch returns `TerminusDB-Data-Version: branch:<commit-id>`, where the
  id is the branch head in the log (M1, M2). A read at `local/commit/<id>` returns
  `commit:<id>` (M3) and rejects writes with `api:DocumentAccessImpossible` (O5).
- A write carrying the current `branch:<id>` token succeeds; a stale token is rejected with
  HTTP 400 and `api:DataVersionMismatch`; a bare commit id is rejected with `api:BadDataVersion`
  (M4 to M6).
- `/api/history?id=<doc>&diff=true` returns the commits that touched one document, newest first,
  each with author, message, timestamp, identifier and the structural diff that commit made to
  the document; `start` and `count` page it (N1 to N5).
- A branch created from `local/commit/<id>` starts at that commit with the same identifier, and
  reads on it return the state at that commit (O1 to O4). `/api/db/<org>/<db>?branches=true`
  lists branch names (O6).
- `apply` is a three-way merge. It takes `before_commit` and `after_commit` as bare commit ids
  (commit paths are rejected with `api:NotValidRefError`), applies the diff between them to the
  target branch, and leaves the target's unrelated changes intact (P1, P3b). The merge commit
  carries the `commit_info` author and message (P2). A conflicting field change returns HTTP 409
  with `api:status: api:conflict` and witnesses of the form
  `{ "@id", "<field>": { "@op": "Conflict", "@expected": <base value>, "@found": <target value> } }`
  and leaves the target head unchanged (P4, P5). The vendored docs describe the witness as
  `@before`, `@after_left`, `@after_right`; the store does not return that shape.
- `rebase` replays a branch's commits onto another and gives them new identifiers; the original
  commit remains readable at its old id (Q1 to Q4). The request `POST /api/rebase/<X>` with
  `rebase_from: <Y>` rebases X onto Y and leaves Y's head unchanged (Q3); the vendored page reads
  the other way round.
- `/api/diff` between two data versions with no `document_id` returns one entry per changed
  document; inserts and deletes carry the id inside `@insert` or `@delete`, field changes carry
  it as `@id`. It accepts bare commit ids, branch names and `branch:<id>` tokens (R1 to R3).
- Deleting a branch keeps its commits readable at `local/commit/<id>` (T2). The DELETE needs a
  JSON body (`{}`) when it carries a JSON content type; with the content type and no body the
  server returns 500 (T1).
- A commit's existence is checked by reading `ValidCommit/<id>` from the commit graph
  (`local/_commits`), which returns the commit or `api:DocumentNotFound`. A document read at a
  commit path that does not exist is a server 500 with no distinguishing type, so the hub
  validates caller-supplied commit ids first (U1 to U3).

Two downstream facts shape the decision. Attestations and findings will store commit ids
(research candidate 0036; ADR-0028), so the ids must stay valid. And CoQui's `httpHub` will
round-trip whatever concurrency token the API exposes, so the token's shape has to be fixed before
Phase 2's routes land (ADR-0054 consequences).

> **Later change (2026-10-08):** ADR-0028 is planned (`docs/development-plan.md` Phase 5) and not
> yet written. ADR-0057 (Proposed) would add the same commit-id field, `asOf`, to findings.

> **Later change (2026-10-18):** ADR-0057 is Accepted and implemented: `LearningDataset`,
> `LearningMetric` and `DesignFinding` store bare commit ids in `asOf`, which is why decision 6's
> no-rewrite rule now protects stored data, not only clients.

## Decision

1. **The commit is the unit of design process data.** No `version`, `createdAt`, `updatedAt`,
   `updatedBy` or "new version of" field is added to any type. ADR-0010's deferral of these
   becomes permanent for them. The history of a document is the sequence of commits that touched
   it, and its previous version is the same id read at the previous commit in that sequence.

2. **Every write is a commit with an author and a reason.** The author is the `@id` of the
   Armature `User` the request resolved to (`User/<id>`), set by the hub and never taken from the
   body (ADR-0055 decision 3). The reason is the commit message, required and non-empty; a write
   without one is rejected with 400. The message is free text and is returned as stored.
   Structured facts about a commit go in the commit's JSON `metadata` under an `armature` key,
   the namespace the schema already uses (ADR-0027), where the store lets the hub set it
   (decision 5); where it does not, git-style trailers in the message (a blank line, then
   `Key: value` lines) remain reserved. No trailer is defined in this phase; the delegation
   trailers proposed for this ADR wait for their trigger.

   Until ADR-0032 lands in Phase 3, the hub resolves the author from an `Armature-User` request
   header holding a `User` document id, verifies the document exists and is a `User`, and
   rejects a write without one with 401. This is the interim resolution ADR-0055 anticipated; it
   keeps the route contract stable while the mechanism changes. *Done (2026-10-08):* ADR-0032
   replaced it with a pluggable resolver; the header now carries an `externalId`, resolved to a
   `User` on `main`.

3. **Every read is at a named ref.** Document reads accept `branch` (default `main`) or `ref`
   (a commit id), never both. A read at a commit is read-only by construction. The response
   carries the commit it was served from (decision 7).

   > **Note (2026-10-31):** a request that reads more than once now reads at one commit (the deep
   > review's B1): the intelligence reads and the export resolve `branch` to its head once and read
   > everything at that commit (`snapshot` in `app/lib/api/http.ts`), so a commit landing mid-request
   > changes nothing in the answer and the ETag names the one commit all of it is from. A document's
   > history cannot be read at a commit (platform check AM2), so the hub reads the head around it,
   > serves only an answer with the head standing still, and answers 503 `branch_busy` after three
   > moving reads. The viewer reads its companion panels at the export's commit.

4. **Branches are the unit of parallel work.** `main` is the shared branch. A branch is created
   from a branch head or from a commit, and the hub validates the name. Branch creation is not a
   commit and records no author in the store; the hub does not add one. Branch names are a
   plugin's choice and carry no hub meaning.

5. **Merge is the store's three-way `apply`, wrapped.** `apply` takes an explicit `before_commit`
   and does not compute one, and the commit it creates has a single parent, so the store does not
   remember which source commit a merge brought in. The hub therefore does two things. It stores
   `{ "armature": { "mergeSource": "<commit-id>" } }` as the merge commit's metadata, naming the
   source head that was merged; `apply` accepts it in `commit_info` and the log returns it
   (checks V2, V3b). And it computes the merge base by walking the target's log newest first for
   the first commit that is in the source's log, or whose merge metadata names a source commit,
   or that a source commit's merge metadata names. It then applies the diff from base to the
   source head onto the target branch with the resolved author and the caller's reason. A source
   already merged is reported as up to date without a commit. On conflict the hub returns 409
   with the base commit and one entry per
   witness: document id, field, the base value (`@expected`), the target's current value
   (`@found`), and the source branch's value, which the hub reads from the source head because
   the witness does not include it. Nothing is resolved by the hub. Who may merge, per-type
   merge filtering and a fragment-level conflict view remain the open merge-policy question in
   plan §6.

   > **Later change (2026-12-11):** where the merge gate falls among this decision's work, and which merges
   > go through a merge request, are stated in ADR-0089 (accepted that day), which supersedes the notes of
   > 2026-11-12, 2026-11-19 and 2026-11-20 below as their statement. The merge itself stands as decided.

   > **Later change (2026-10-30, decided):** when built (workspace hub plan §14, step 4), a merge is
   > checked before it commits. The hub applies the diff from base to source onto a transient
   > branch taken from the target head (the operator's repair pattern, ADR-0062), runs the
   > invariants engine over the whole result (the mode the operator's `check` has), and only then
   > applies onto the target; a result that breaks a rule is refused with 422 `invariant_violation`
   > and the violations, the target unchanged. The transient branch is deleted on every outcome.
   > Whether `apply` honors a head precondition on the target is platform check AK; if it does
   > not, the hub compares the target head before and after and records the residual race. A dry
   > run returns the conflicts and the violations without a commit (CoQui's preview, plan §12).
   > This moves onto the remote, where the authority is, the check ADR-0065 decision 6 had the
   > workspace hub run afterward, when `main` already held the violation; Quiver's scenarios 7
   > and 8 showed that a clean merge need not be a valid one. Review B3
   > (`docs/armature-deep-review-2026-10-30.md`).

   > **Note (2026-11-01), built:** `routes/branches.ts`. Platform check AK answered the open
   > question: `apply` ignores a data-version precondition (a stale token lands), so the hub
   > compares the target head before and after the check and refuses a moved target with 409
   > `branch_moved`, the residual window one request wide, as the operator's repair and a branch
   > delete already accept. The transient branch is `operator-merge-<stamp>`, under the prefix the
   > operator's scratch-branch deletion knows, deleted on every outcome. `dryRun: true` in the
   > body answers 200 with the conflicts and the violations and commits nothing; `If-Match` pins
   > the target head (the review's H3). The engine runs as the operator's `check` runs it, over
   > the whole result at the transient head, which on the seed takes under a second; a large
   > branch will want the engine scoped to the documents the merge changed, when one shows the
   > cost. `app.test.ts` and `cycle.test.ts`.

   > **Note (2026-12-01), decided (Amos, on Quiver's `docs/asks.md` §3; re-decided the same day on
   > what building it showed) and built:** a document both sides inserted. The store refuses such a
   > merge whole, naming the id only (W2d), unless the two copies are identical (W2), and through
   > the API they never are: the hub fills `createdBy` and `asOf` on create, and the store draws a
   > fresh nested id for every subdocument on every write (AB4, AE). So two people who make the same
   > placement on two branches conflicted, and two who import the same file conflict on every item.
   > **The report** now carries both copies (`target`, `source`), the fields that differ with nested
   > ids set aside, a `Set` compared as a set (`fields`), and `sameContent` when only `createdBy` or
   > `asOf` differ (`insertConflicts.ts`). **The merge** takes the target's copy of a record made
   > alike when neither copy has parts: on the transient branch the source's copy is written, so the
   > store takes the insert as identical, the apply repeated, the target's copy written back, and
   > the merge lands from the transient head as one commit, check AF's pattern, carrying
   > `mergeSource` as before; the transient branch is then kept until the landing and deleted after
   > it. A record with parts made alike still stops the merge, named as the same record: no write
   > can give its parts the other copy's nested ids, so the store cannot take it as identical. The
   > first decision that morning included it; building showed the cost, and the hub writing that
   > part of the merge itself (the target's copy deleted with what references it, the apply, the
   > copy restored with new nested ids) waits for evidence beyond Quiver's import, as an ADR then.
   > Choices made in building, open to overrule: the fix-up runs only when every conflict is such a
   > record, so a merge that stops reports everything that stops it; the commits on the transient
   > branch are the hub's own writes there, the documents being copies the pipeline already wrote on
   > their branches, and the whole result is checked by the engine before it lands, as every merge's
   > is; the schema's one `List`, `AssessmentItem.options`, is compared in order, held to the schema
   > by a test. `app.test.ts` (two people, a real conflict beside an alike one, the merge once only
   > `createdBy` differs, a record with parts) and `insertConflicts.test.ts`.

   > **Note (2026-12-23), by ADR-0095:** the store's `apply` carries instance data only, and each branch
   > keeps the schema it was made under (platform check BG). So a merge whose source's schema only adds
   > to the target's brings it: the added schema is written on the target in its write queue, a commit
   > of its own by whoever merges, just before the merge commit, its message ending in the hub's
   > trailer `Armature-Schema-For` (the document API takes no commit metadata); a dry run writes it on
   > the transient branch only. Any other difference the store refuses is 409 `schema_differs`, no
   > longer 500. The merge base is unchanged: the merge commit after the schema commit names its source.

6. **Shared history is never rewritten.** The hub exposes no reset, squash or rebase, on any
   branch, and does not call them. Rebase changes commit identifiers (Q2), and a pinned id would
   then name a commit no branch reaches. Reads at a commit id still work after a rebase or a
   branch delete (Q4, T2), so an existing pin never dangles on this store; the rule protects the
   meaning of the pin, which is "a state on a shared branch", not its readability. Content-hash
   pins beside commit ids (candidate 0036) are ADR-0028's to specify, as an integrity check
   across stores rather than a reachability check within this one.

   > **Later change (2026-10-08):** ADR-0028 is planned and not yet written.

   *Branch delete, decided 2026-10-08 (Phase 3).* `DELETE /api/v1/branches/:name` exists under
   three rules. `main` is never deleted. A branch is deleted only when another branch holds its
   head: the head commit is in another branch's log, or a commit on another branch names it as
   `armature.mergeSource`. Otherwise the hub answers 409 `unmerged_branch` with the head, and the
   caller merges first or keeps the branch. There is no force. The reason is that a branch
   deletion is the one mutation the store records nowhere: it is not a commit, so it has no
   author and no reason, and the paper's third principle does not allow design history to
   vanish without a trace. When the head is held elsewhere nothing vanishes: every commit on
   the branch is an ancestor of its head, so all of them stay reachable from the holding branch
   through the merge commit's `mergeSource` and the parent chain, and readable by id besides
   (T2). An abandoned exploration is process data (plan §1 P1, P3); a plugin that wants it out
   of the way names the branch accordingly rather than deleting it. The earlier reservation,
   "a branch whose commits another document references is not deleted", is subsumed: a pinned
   commit on an unmerged branch is protected because the branch is, and a pinned commit on a
   merged branch stays reachable. The response carries the deleted branch's head so the last
   state remains nameable. The store's branch DELETE takes no concurrency token, so the hub
   accepts `If-Match` with the head the caller inspected (412 when the branch has moved) and
   reads the head again just before deleting (409 `branch_moved`); the residual window is one
   request wide, and a commit lost from branch-reachable history in it stays readable by id.

   > **Note (2026-11-12):** this rule is a remote hub's, about history that is shared. One
   > deletion on a workspace hub removes commits no other branch holds: a discard (ADR-0065
   > decision 6, later change of this day), for local commits that were never pushed and never
   > will be, so never shared. It is not silent: the person states how many commits they give
   > up, and the hub copies the branch's files aside in its folder before deleting it, so what
   > vanishes from the hub is still on the machine. The remote's branch is not asked about.

7. **`/api/v1` exposes the bare commit id, in standard HTTP headers.** Every response that read
   from or wrote to the store carries `ETag: "<commit-id>"`: the commit the read was served from,
   or the commit the write created. Writes accept `If-Match: "<commit-id>"`; the hub forwards it
   to the store as `TerminusDB-Data-Version: branch:<commit-id>` and maps the store's
   `api:DataVersionMismatch` to 412 Precondition Failed with the current head in the body. The
   token is the branch head, so a stale `If-Match` means someone committed to the branch since
   the read, whether or not they touched this document; the client re-reads and retries. The
   store's `TerminusDB-Data-Version` header and its `branch:` and `commit:` prefixes never appear
   in `/api/v1`, which closes the question ADR-0054 raised.

   > **Later change (2026-12-11):** the rule in force for this decision is ADR-0087 (accepted that day), one
   > statement checked against the code. Its eight notes below stay as the history of how it was reached.

   > **Note (2026-10-31):** every write is now conditioned, `If-Match` or not (the deep review's
   > B2). The pipeline captures the head first; a supplied `If-Match` that is not it is a 412 before
   > anything is read; every lookup and rule of the write reads at that commit; and the store is
   > sent that commit as the write's data version. A write without `If-Match` that loses a race is
   > run again, whole, on the new head, up to three runs, then 409 `branch_moved`; one with it gets
   > the 412 it asked for. So a write's rules are checked on the state it lands on, which "every
   > write" in CLAUDE.md's constraint list always claimed. Race tests: `app/lib/api/race.test.ts`.

   > **Note (2026-11-01):** the rerun stops short of a silent overwrite. A write without
   > `If-Match` that loses its race to a commit which changed a document it replaces is answered
   > 409 `document_moved` (`documents`, `checked`, `current`) instead of run again, so a concurrent
   > edit of the same record is never undone with no one told; a race over other documents still
   > reruns. Chosen over requiring `If-Match` on every replace (the deep review's B2, last
   > sentence), which would have moved the retry the hub does into every client and taxed every
   > single-writer branch; a client wanting branch-level strictness sends the header (Amos,
   > 2026-11-01, on the session's recommendation). The diff between the two heads is the one
   > extra read, on a lost race only. `race.test.ts`.

   > **Note (2026-11-06):** the conditioning of 2026-10-31 does not hold for writes in flight
   > together. The store compares a data version ahead of what orders its commits, so concurrent
   > writes at one version all land, each answered as a success, and a replace can lose an update
   > (check AO; `docs/development-plan.md` §9 has the mechanism by version). The hub's own check
   > catches a writer arriving after a commit, not one already past it: four `PUT`s of one document
   > with one `If-Match` were all 200 in one round of five through the API, three in another. Sent
   > one at a time, the rule stands. **Decided (Amos):** a per-branch write queue in the hub, in
   > which every write to a branch runs from reading the head to its commit, so the check sees the
   > state the write lands on; merges, deletes, grants and registrations join it too. Not built;
   > it follows in its own pull request, this decision's promise being unkept until then. It lives
   > in one process, so it does not cover a second hub on one store or the operator tools.
   > Alternatives weighed: leaving it documented (a lost update told 200 is what `If-Match` exists
   > to prevent), a fix in the store (none on `main` this day, and it would be an upgrade from the
   > pinned version), and the store's retries set to 0 (`development-plan.md` §9).

   > **Note (2026-11-06), built:** `Store.exclusive` over `queue.ts`, with `writeQueue.test.ts`. The
   > probes that found the defect are kept as tests, and against the code before the queue they
   > showed more than a lost update: two placements at one `sequence` both landed, so a rule was
   > checked on a state the write did not land on; a write and a branch delete were both 200, so a
   > commit reported as saved went with its branch; the loser of two creations of one branch
   > revoked the winner's `Owner` grant; and one person became three `User`s. In the queue: the write
   > pipeline from reading the head to its commit, a registration from looking for the person to
   > the insert, a first encounter's insert, a branch's creation and its deletion whole, and a
   > merge's last read of the target with its apply. A merge's check stays outside, since it takes
   > seconds and writers should not wait on it, so a merge can lose to a write landing during it
   > (409 `branch_moved`, as before); a dry run commits nothing and does not join. Reads never join.
   >
   > The rule of 2026-11-01 needed one change to survive the queue. A write without `If-Match` that
   > waits its turn reads the new head, so it would no longer lose a race, and would overwrite the
   > commit ahead of it with a 200. So the hub reads the head as a write arrives, before the queue,
   > and a commit since then that changed a document the write replaces is 409 `document_moved`.
   > A write arriving after that commit has landed is not concurrent with it and replaces it, as
   > ever. The cost is one read per write without `If-Match`.
   >
   > A queue is held by one process and is not reentrant. Queues are taken in one order, a
   > branch's before `main`'s (a deletion revokes grants on `main`, a creation writes one), and
   > `main` is never deleted and work holding it takes no other queue, so no two writers wait on
   > each other. Resolving a caller can write to `main`, so it comes before any queue. The key is
   > the database and the branch, since one process can hold hubs on several. The file-backed store
   > keeps this queue beside the one that orders its commits, which work holding this one commits
   > through. There is no limit on the wait: every store call has a deadline, so a turn ends, and a
   > line long enough to need one has not been seen. A second hub on one store and the operator tools
   > are outside the queue; the conditional write, the rerun and the head read before a delete stay
   > for them. No client changes: this is the behavior the contract already promised.

   > **Note (2026-11-07):** TerminusDB's maintainers confirm the store's behavior as a defect: the
   > data version should be compared at transaction time, whatever the retries, and the fix is
   > planned for the 12.1.0 series (a reply on TerminusDB's Discord to the question of 2026-11-06;
   > [terminusdb/terminusdb#2637](https://github.com/terminusdb/terminusdb/issues/2637), filed
   > 2026-11-07 with the repro, which that day landed all four replaces in each of four rounds on
   > v12.0.7). Nothing here changes while the store is pinned at v12.0.7. When a release with the
   > fix is pinned, check AO runs again: AO1 and AO2 landing one writer per round would make
   > `If-Match` hold for a second hub on one store and for the operator tools, which the queue does
   > not cover. Whether the queue then stays is decided on that run, not before: it also orders work
   > that carries no data version (a branch's creation and deletion, a registration, a first
   > encounter), so the probes of `writeQueue.test.ts` are run against the new version without it
   > first.

   > **Note (2026-11-11):** a workspace hub's own actions broke this rule and now keep it (the code
   > review of 2026-11-09, its W3, W4 and T9; decided by Amos on that review's options). Bringing
   > in `main` committed what the remote merged with no queue and no head check, so a tool's write
   > landing during it was overwritten with a 200 already given; a removal and a delivery that
   > deletes checked for unpushed commits, waited on the remote, then deleted the branch, and a
   > write landing in between went with it, the defect the note of 2026-11-06 closed for the
   > remote's `DELETE /branches/:name`. Each of the three now holds the workspace's queue from its
   > check that nothing is unpushed to its last local write, the remote's answers included
   > (`workspace/bringIn.ts`). Holding it over a remote call is what the note above declined for a
   > merge's check; here it is taken, since the alternative, a head check after the remote has
   > already merged or deleted, refuses when nothing can be undone and leaves the workspace needing
   > a recovery. The cost: a tool's write to that workspace waits as long as the remote takes, then
   > lands after what was brought in (409 `document_moved` when it would replace a document the
   > bring-in changed, by the rule of 2026-11-06) or finds the workspace gone (404). The clone runs
   > in the new branch's queue from the remote's creation to the snapshots, so a second request for
   > one workspace waits and finds the record rather than replacing a clone half made; the mirror
   > of `main` and each snapshot's load take their own branch's queue. The order holds: a
   > workspace's queue before a snapshot's, the mirror's taken and left before the workspace's, and
   > work holding the mirror's or a snapshot's takes no other. A push joins only to settle a
   > bring-in that did not finish (ADR-0065 decision 6, note of this day): it reads commits and
   > writes none here. `queue.test.ts` now reads the API's modules for every call that commits, as
   > `operator.test.ts` reads them for the skip: each module is listed with its number of commits
   > and the module whose `exclusive` they run in, so a new commit fails until its queue has been
   > looked at; the proof that a call is inside stays with the tests that send a write beside each
   > action (`writeQueue.test.ts`, `cycle.test.ts`). No client changes.

   > **Note (2026-11-16), from the code review of 2026-11-09** (its Q3): the head a write without
   > `If-Match` "arrived at", which the note of 2026-11-06 has it refuse to overwrite past, is read
   > by the document routes first thing (`arrivedAt` in `write.ts`), before the caller is resolved
   > and authorized. The pipeline read it as it started, after both, which are several reads of the
   > store: a replace that committed during them was taken for the state the later write arrived
   > at and overwritten, both answered 200. A hub's own writes (a grant, a registration) still read
   > it as the pipeline starts. Authorization is still judged before the wait, as ADR-0070's note
   > of 2026-11-13 left it. The review's Q2 (a commit that times out frees the branch's turn while
   > the store may still land it) is not built: the grace it asks for has no measured length, and
   > the store's fix for the race underneath (terminusdb/terminusdb#2637) is what the note of
   > 2026-11-07 waits for. `writeQueue.test.ts` holds a request at its identity read while another
   > replace commits, and fails without the early read.

   > **Note (2026-11-16), decided** (the same review's D3 and Q1; Amos, as recommended): one hub
   > per store is stated, not enforced. `docs/deployment.md` says it, with why and what it means
   > for the operator tools, and checks AO1 and AO2 are verdicts: FAIL on the pinned 12.0.7 (four
   > of four writers landed in every round on 2026-11-16), which is the defect this queue stands
   > in for, and PASS on a release with the store's fix, which is the signal the note of 2026-11-07
   > waits for. A lease in the store that refuses a second hub is not built; it is worth its rule
   > for a hub that died only if a second hub becomes a planned arrangement.

8. **History, changes and diff are read routes over the store's endpoints.** A document's
   history returns the commits that touched it, newest first, each with commit id, author,
   message, timestamp and the structural diff. A branch's changes since a commit are the changed
   document ids with their operation, derived from the store's diff with no document filter. A
   document's diff between two commits is the store's structural diff. List fields diff
   positionally in the store, so fragment-aware diffing stays in the plugin (ADR-0023, CoQui's
   conclusion).

   > **Note (2026-11-01):** a fourth read route, `GET /branches/:name/log`: the branch's commits
   > newest first, paged, read at the head the `ETag` names (platform check AM1), messages as
   > stored with their trailers. Asked by the workspace hub plan's §12 for a clone's history, the
   > research path's process reads and push recovery, which reads it for the hub's own
   > `Armature-Workspace-Commit` trailers (ADR-0066 decision 2, note).

9. **Write requests carry the reason in a JSON envelope.** A `/api/v1` write body is an object
   with a required `message` and the operation's own fields: `{ message, document }` for a
   document write, `{ message, from }` for a merge, `{ name, from }` for a branch (no message,
   since it is not a commit). Phase 3's generic write path extends the envelope; it does not
   replace it.

## Verification

`scripts/platform_checks.js` run on 2026-10-08 against `terminusdb/terminusdb-server:v12.0.7`;
every Phase 1 check still passes.

| Check | Result | Finding |
|---|---|---|
| S | PASS | `/api/log` entries carry `author`, `message`, `timestamp`, `identifier`, `parent` |
| M1, M2 | PASS | Branch read token is `branch:<id>` and the id is the log head |
| M3 | PASS | Read at `local/commit/<id>` works; token is `commit:<id>` |
| M4 | PASS | Write with the current token succeeds and returns the new head |
| M5 | PASS | Write with a stale token: HTTP 400, `api:DataVersionMismatch` |
| M6 | INFO | A bare commit id as the token: HTTP 400, `api:BadDataVersion` |
| N1, N2 | PASS | History entries with `diff=true` carry the per-commit diff |
| N3, N4, N5 | PASS/INFO | The insert commit's diff is an `Insert`; newest first; `start`/`count` page; default-branch path works |
| O1, O2 | PASS | Branch from a commit path; head identifier equals the origin commit |
| O3, O4 | PASS | Reads at the commit and on the new branch return the state then |
| O5 | PASS | Write at a commit path rejected, `api:DocumentAccessImpossible` |
| O6 | INFO | `?branches=true` lists names |
| P1 | PASS | `apply` accepts bare commit ids; commit paths are `api:NotValidRefError` |
| P2, P3, P3b | PASS | Merge commit carries `commit_info`; merged document present; target's unrelated change intact (three-way) |
| P4, P5 | PASS | Conflict: HTTP 409, `api:conflict`, witness `@op: Conflict` with `@expected`/`@found`; target head unchanged |
| Q1 to Q4 | PASS | Rebase succeeds, rewrites the replayed commit's id, leaves the base branch's head unchanged, old id still readable |
| R1 to R3 | PASS | Diff with no document id lists changed documents; accepts bare ids, `branch:<id>` and branch names |
| T1, T1b | PASS | Branch delete works with a `{}` body; 500 with a JSON content type and no body |
| T2 | PASS | A deleted branch's commit remains readable at its id |
| U1, U2 | PASS | `ValidCommit/<id>` in `local/_commits` returns the commit, or `api:DocumentNotFound` |
| U3 | INFO | A document read at a non-existent commit path is a 500 `api:InternalServerError` |
| V1 | PASS | Commit schema: `parent` is `Optional<Commit>`, `metadata` is `Optional<sys:JSON>` |
| V2, V3, V3b | PASS | `apply` stores `commit_info.metadata`; the merge commit has one parent; `/api/log` returns the metadata |
| V3c, V4 | INFO | `/api/history` entries carry no metadata; a `metadata` query parameter on a document `PUT` is ignored |

## Consequences

- Phase 2's routes are fixed: read at ref, a provisional document write, branches (create, list,
  head), merge, history, changes since a commit, and diff, all under `/api/v1` and all through
  ADR-0055's adapter. The document write is provisional because the invariants engine arrives in
  Phase 3; until then it checks only that the body's `@type` matches the route, that the id is
  not held by another type (ADR-0024), and that author and reason are present.

  > **Later change (2026-10-08):** done. Phase 3 replaced the provisional write with the generic
  > write path (`app/lib/api/write.ts`): generated Zod shape validation, the invariants engine, and
  > one commit per request.

- Plan §9 gains the corrections above: the conflict witness shape, the 400 on a stale token, bare
  ids for `apply`, the rebase direction, the DELETE body. The vendored pages for merge and
  Git-for-Data are wrong on two of these; the running store is authoritative (`terminusdb` skill
  trust order).
- The merge base is found by walking two logs and reading merge metadata. Without it, a second
  merge from the same branch would find the original fork as its base and replay an insert the
  target already has, which the store reports as an `@id_already_exists` conflict (found while
  testing the walkthrough). At demo scale the walk is a handful of requests; at larger scale the
  commit graph (`local/_commits`) can be queried directly, which is one of the WOQL cases
  ADR-0055 decision 5 admits. The metadata is hub data in a store field, the same arrangement as
  the author string. It was first implemented as a `Merge-Source` message trailer and moved to
  commit metadata the same day once check V showed the store keeps it.
- `ETag` on a document is the branch head, not a hash of the document, so two reads of an
  unchanged document across commits get different tags. Caches treat that as a changed resource,
  which is harmless. `If-None-Match` is not supported in this phase.
- The interim `Armature-User` header trusts the caller. It is acceptable only because the demo
  has no auth (SESSION.md active decisions) and because ADR-0032 replaces the mechanism without
  changing any route. Two limits apply meanwhile: the provisional write accepts only artifact and
  relationship classes, so a caller cannot mint the `User` it then names as author, and the
  mutating routes must not be exposed beyond the local demo until ADR-0032 lands.

  > **Later change (2026-10-08):** ADR-0032 landed in Phase 3. The header now carries an
  > `externalId` resolved to a `User` on `main`; `User` documents are created only through
  > `POST /api/v1/users`, never through the document write, which refuses them. The header resolver
  > still trusts the caller, so the mutating routes still stay local while it is the configured
  > resolver.

- The hub never offers history rewriting, so a demo cannot "undo" a commit except by a new
  commit that restores the earlier state, which is the Git discipline the paper asks for.
- Deferred, each with its trigger: release pointers (candidate 0037) when the first delivered
  design state needs a stable name; a cursor-based change feed (candidate 0046) when a second
  consumer of `changes?since=` appears, since the commit id already serves as the cursor;
  delegation trailers when an agent user acts on someone's behalf (plan §1 P5); content-hash
  pins with ADR-0028.

  > **Later change (2026-10-08):** ADR-0028 is planned and not yet written.

- ADR-0010 is amended to record that the versioning deferral is now decided. ADR-0015's
  "change history is tracked at the commit level" is confirmed. ADR-0054's open data-version
  consequence is closed. CLAUDE.md's rule against forwarding store tokens becomes the positive
  rule: `ETag` and `If-Match` carry bare commit ids.
