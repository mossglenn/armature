# ADR-0087: Write Concurrency: What a Write Meets When Others Write the Same Branch

> **In brief.** This record answers one question: what happens when two people, or two tools, change
> the same branch at about the same moment? Armature answered it long ago, but the answer was spread
> over one decision and eight notes added to it later, each changing the one before. This record
> states the rule as it stands, in one place, and decides nothing new. Changes to one branch are taken
> one at a time, in the order they reach the hub. A tool may say which commit it last read; if anyone
> has committed to the branch since, its change is refused, and the tool reads again and decides. A
> tool that says nothing has its change committed, unless someone changed one of the same records
> after the change reached the hub: then it is refused, never written over the other person's work.
> Accepted on 11 December 2026: where the older records and the code differed, the code as built is
> the rule, and the one fault found in the code was fixed the same day. As of that date the record is
> built and holds.
> (ADR stands for Architecture Decision Record.)

## Status

Accepted (2026-12-11, Amos, with ADR-0088 and ADR-0089, after reading the three records' lists of
where the records and the code differed): items 1 to 3 and 5 settled as built, and item 4, a fault
in the code, fixed the same day as Amos chose (the item says how). The dated notes it promised are on
ADR-0025, ADR-0065 and ADR-0072 (2026-12-11).

Proposed (2026-12-11), drafted at Amos's request after the review of 2026-12-08 (step 6, pattern 1;
finding G2-13). No schema change, route or client revision: it restates rules accepted and built.

Accepted, it **supersedes in part ADR-0025 decision 7**: the decision's first paragraph keeps its
reasoning, and its eight notes (2026-10-31, 2026-11-01, 2026-11-06, 2026-11-06 built, 2026-11-07,
2026-11-11, 2026-11-16 on Q3, 2026-11-16 on D3 and Q1) stay as the history of how the rule was
reached, but the rule in force is read here. It also **annotates ADR-0065 decision 6** (its note of
2026-11-11, "the three actions hold the workspace's write queue") and **ADR-0072 §Context** (the
sentence on a write that loses a race), each of which states the rule otherwise than it is built
(items 1 and 3 below). On acceptance each gets a dated note pointing here, and the items below are
settled as each says.

## Context

ADR-0025 decision 7 put the commit in `ETag` and `If-Match` (2026-10-08). Eight notes followed from
31 October to 16 November 2026: every write conditioned on the head (2026-10-31), the rerun stopped
short of an overwrite (2026-11-01), the store found not to hold a data version for writers in
flight together (check AO) and a per-branch queue built in the hub (2026-11-06), the store's
maintainers confirming the defect (2026-11-07), a workspace hub's own actions put in the queue
(2026-11-11), the head a write "arrived at" read earlier (2026-11-16), and one hub per store stated,
not enforced (2026-11-16). Each revises the one before, so the rule could be learned only by
reading all eight in order (the review of 2026-12-08, G2-13, `docs/armature-adr-review-2026-12-08.md`
§"Patterns", 1). The code that carries the rule out is `write.ts`, `queue.ts`, `store.ts`,
`http.ts`, `notifier.ts`, `filestore/store.ts`, `routes/branches.ts`, `routes/users.ts`,
`identity.ts` and `workspace/`, all under `app/lib/api/`.

## Decision

The rule in force, as the records decide it and the hub builds it.

1. **The commit travels in standard headers.** A response that read from or wrote to the store carries
   `ETag: "<commit-id>"`, the commit it was served from or made (`setEtag`, `http.ts`); a branch's
   deletion answers with the deleted head in its body instead. A write may send
   `If-Match: "<commit-id>"`, quoted or weak, read as a bare id; `If-Match: *` is 400 `bad_if_match`
   (`ifMatchFrom`). The token is the branch head, not one document's. The store's
   `TerminusDB-Data-Version` and its `branch:` and `commit:` prefixes never appear in `/api/v1`
   (`dataVersionHeader`, `commitFromDataVersion`, `store.ts`). On a workspace hub `If-Match` may name
   the remote identifier of the head's local counterpart (`localCommit`, `workspace/store.ts`; ADR-0065
   decision 5, note of 2026-11-01). Source: decision 7 and its note of 2026-10-31.

2. **What a document write gets** (`PUT /documents/:type/:id`, `POST /documents`; `writeDocuments`):

   | The write | What happened on the branch | Answer |
   |---|---|---|
   | With `If-Match` | nothing since that commit | committed, conditioned on that commit |
   | With `If-Match` | a commit since, before or while it waited in the queue | 412 `precondition_failed`, `expected`, `current`, before any rule is checked |
   | With `If-Match` | a commit from outside the queue between its check and its commit | 412, not run again |
   | Without | nothing since it arrived | committed, conditioned on the head it read in the queue |
   | Without | a commit since it arrived changed a document it replaces | 409 `document_moved`, `documents`, `checked`, `current` |
   | Without | a commit since it arrived changed only other documents | committed on top of it |
   | Without | commits from outside the queue land during each of three runs | 409 `branch_moved`, nothing written (`WRITE_ATTEMPTS`) |
   | Without | it arrived after the other commit had landed | committed over it: not concurrent, unconditioned as asked |

   Every lookup and rule of a run reads at the head the run captured, and the store is sent that head
   as the write's data version, so the rules are checked on the state the write lands on (`writeAt`).
   A version mismatch from the store reruns the whole write on the new head unless the commit it lost
   to changed a document it replaces (`refuseOverwrite`). Sources: the notes of 2026-10-31, 2026-11-01
   and 2026-11-06 (built).

3. **"Arrived" is read first.** The document routes read the branch head before anything else they
   await, before the caller is resolved or authorized (`arrivedAt`, `routes/documents.ts`). The hub's
   own writes through the pipeline (a grant, `grants.ts`; a `Workspace` or `MergeRequest` record,
   `writeRecords` in `workspaces.ts`) read it as the pipeline starts, before its queue. Under
   `If-Match` nothing is read. Authorization of a document write is judged before the wait, from the
   grants as read then; a grant or a requirement's lock landing during the wait is unseen (ADR-0070,
   note of 2026-11-13). Source: the note of 2026-11-16 on Q3.

4. **The write queue.** Every commit the API makes to a branch others write runs inside
   `Store.exclusive`, a `KeyedQueue` keyed by the database and the branch (`writers` in `store.ts`):
   in it, from reading the head to the commit, run the write pipeline (`write.ts`); a registration
   from looking for the person to the insert (`routes/users.ts`); a first encounter's insert, in
   `main`'s queue (`identity.ts`); a branch's creation whole, in the new branch's queue, its `Owner`
   grant written to `main` inside it (`routes/branches.ts`); a branch's deletion whole, including
   its permission check and the grants it revokes; a merge's last read of the target with its apply;
   a workspace's record created, linked or unlinked, in the workspace branch's queue around the
   record's commit on `main` (`routes/workspaces.ts`); a merge request opened, in its source's queue
   the same way; and a request's decision, through the pipeline in `main`'s queue alone
   (`routes/mergeRequests.ts`). Outside it: every read, a merge's check on its transient branch
   (seconds of work no one else writes), a dry run, and a push's replay. `queue.test.ts` lists every
   module that commits with its number of commits and the module that takes its queue, so a new
   commit fails until its queue is written down. When queued work ends, whatever it did, the event
   feed's waiting requests are woken (`committed`, `notifier.ts`). Sources: the notes of 2026-11-06
   (both) and 2026-11-11; ADR-0070, Status note on the notifier.

5. **The queue's order.** It lives in one process and is not reentrant: work never asks for its own
   branch's queue again. Queues are taken in one order, a branch's before `main`'s; `main` is never
   deleted, and work holding `main`'s queue takes no other, so no two writers wait on each other.
   Resolving a caller can write to `main` (a first encounter), so the routes call `resolveUser` before
   they take any queue. On a workspace hub, a workspace's queue comes before the mirror's (its local
   `main`) and a snapshot's (`at.<commit>`), and work holding the mirror's or a snapshot's takes no
   other (`mirrorMain`, `workspace/clone.ts`; `loadSnapshot`, `workspace/snapshots.ts`). There is no
   limit on the wait; a turn ends when its calls end (decision 8 below). Sources: the notes of
   2026-11-06 (built) and 2026-11-11.

6. **A merge and a branch's deletion.** A merge's `If-Match` is compared with the target head before
   the check, 412 when stale; a commit landing on the target during the check is 409 `branch_moved`
   (`checked`, `current`), with or without `If-Match`, from the read in the target's queue just
   before the apply, since the store's `apply` takes no precondition (check AK); a commit from outside
   the queue between that read and the apply surfaces as the apply's 409 `merge_conflict` or lands
   (`mergeBranches`). A deletion compares `If-Match` with the head in the queue (412), and reads the
   head again before deleting (409 `branch_moved`), which only a second hub can move. A registration's
   `If-Match` is sent to the store as the data version (412 when stale); without one it looks twice,
   then 409 `registration_conflict`. Sources: ADR-0025 decision 5, note of 2026-11-01; decision 6;
   the note of 2026-11-06 (built). The order of a merge's other refusals is ADR-0089's.

7. **A workspace hub's actions hold the workspace's queue throughout**, from the check that nothing is
   unpushed (409 `unpushed_commits`) to the last local write, the remote's answers included, so a
   tool's write sent meanwhile lands after the action, or is 409 `document_moved` against what an
   update from the parent changed, or finds the workspace gone (404): the update from the parent
   (`bringIn`), unlinking it from this computer (`unlinkHere`), removing it and discarding its unpushed
   commits (`removeWorkspace`, `workspace/bringIn.ts`), and opening and merging its merge request
   (`openRequest`, `mergeRequest`, `workspace/requests.ts`), the latter with the workspace's deletion
   when asked. The clone runs in the new branch's queue from the remote's creation or link to the
   snapshots (`routes/workspace.ts`), after the mirror's queue was taken and left. A push takes the
   queue only to settle an update from the parent that did not finish (`settleBringIn`); its replay
   reads local commits and writes none here, and a second push of one workspace is 409
   `push_in_progress`. Sources: the note of 2026-11-11; ADR-0065 decision 6, notes of 2026-11-11 and
   2026-11-12; ADR-0072 decisions 4, 5 and 7.

8. **Calls to the store.** A read that the store's closing connection drops is sent once more after
   50 ms; a write never is, since the store may have committed it (check AG; `request`, `store.ts`).
   Every call to TerminusDB, its one resend included, ends within 30 seconds (`STORE_TIMEOUT_MS`), else
   504 `store_timeout`, "a write may have landed". A write that times out frees the branch's turn while
   the store may still land it; the grace the 2026-11-09 review's Q2 asks for is not built. On a
   workspace hub each call to the remote ends within 60 seconds (`REMOTE_TIMEOUT_MS`,
   `workspace/remote.ts`), so an action holding the queue over several waits as long as they take.

   > **Later change (2027-01-01):** every call to the store goes on a fresh connection
   > (`Connection: close`), and nothing is sent twice: a read whose connection drops fails, as a write
   > does. On a kept connection TerminusDB 12.0.7 gives every chunked answer after the first, which is
   > every answer carrying documents, about 40 ms late (check BH; GitHub issue #439; the packet capture
   > in `docs/development-plan.md` §9, "Connections"), and a connection used once never meets the idle
   > close the resend answered (check AG). Amos chose removing the resend over keeping it for a store
   > restarting mid-read. The 30-second deadline stands. The tests: `store.test.ts` "is a fresh one for
   > every call, a read or a write (check BH)" and "that drops fails the call, a read included: nothing
   > is sent twice", in place of the two resend tests named under Verification.

9. **The file-backed store** (ADR-0066) keeps two lines: one for every change to the folder, whatever
   the branch (`serialized`), and the hub's write queue beside it, per branch (`exclusive`), which work
   holding it commits through. Its own `ifMatch` is compared inside its one line, so it holds for
   writers in flight together: check AO's defect is TerminusDB's. The queue still orders a workspace
   hub's actions (decision 7) and the reading of a write's head (decisions 2 and 3). A lock file
   refuses a second process on the folder (`app/lib/workspaceFolder.ts`), so one hub per folder is
   enforced. Its calls carry no deadline of their own. Sources: ADR-0066 decision 2, note of
   2026-11-11; `FileStore.write`.

10. **Outside the queue.** A second hub on one store and the operator tools are not in it. For them the
    conditioned write, the rerun and the head read again before a deletion or a merge's apply remain,
    and the store does not hold a data version for writers in flight together (check AO, FAIL on the
    pinned 12.0.7, terminusdb/terminusdb#2637). One hub per store is stated in `docs/deployment.md`,
    not enforced. When a TerminusDB release passes AO1 and AO2, `writeQueue.test.ts`'s probes are run
    against it without the queue, and whether the queue stays is decided then. Sources: the notes of
    2026-11-07 and 2026-11-16 on D3 and Q1. Pointer: pinning 12.1.0, which ADR-0084's first migration
    waits for, is that occasion.

## Where the records and the code differed

1. **Which workspace actions hold the queue.** ADR-0025's note of 2026-11-11 (0025:452-455) and
   ADR-0065 decision 6's note of that day (0065:406) name three: the update from the parent, a
   removal, and "a delivery that deletes". Delivery was replaced on 2026-11-20 by the merge request
   (ADR-0072 decision 5); the code holds the queue for six: the update, unlink, removal, discard, and
   opening and merging a merge request (`workspace/bringIn.ts:158,214,233`,
   `workspace/requests.ts:77,112`). A code comment also still names delivery
   (`workspace/clone.ts:41`). Accepting this record settles it as built, decision 7 above.
2. **The mirror's place in the order.** ADR-0025's note of 2026-11-11 (0025:466) says "the mirror's
   [queue] taken and left before the workspace's". The clone does so (`routes/workspace.ts:227-234`);
   opening and merging a merge request take the mirror's queue inside the workspace's, through
   `mirrorMain` (`workspace/requests.ts:77-82,112-117`). Both are safe, since work holding the
   mirror's takes no other. Accepting this record settles the rule as decision 5 states it: a
   workspace's queue before the mirror's or a snapshot's.
3. **A lost race.** ADR-0072 §Context (0072:176) says "a write that loses a race is refused as 409
   `document_moved`, never applied over the other". Built, only a race lost to a commit that changed a
   document the write replaces is refused so; a race lost to other documents is run again and lands,
   and one under `If-Match` is 412 (`write.ts:189-196`, `refuseOverwrite`). Accepting this record
   settles it as decision 2's table.
4. **A fault in the code: a merge request from `main` never ends.** The rule (decision 5) is that work
   holding `main`'s queue takes no other and the queue is not reentrant. `POST /merge-requests` takes
   the source's queue (`routes/mergeRequests.ts:91`) and writes the `MergeRequest` record on `main`
   inside it (`:105`, through `writeDocuments`, which takes `main`'s queue, `write.ts:181`). When the
   source is `main`, which a maintainer of `main` may open (`authorization.ts:163-165`), the second
   request for `main`'s queue waits on the first, which waits on it: the request never answers, and
   every later write to `main` on that hub (grants, registrations, first encounters, other records)
   waits behind it until the process restarts. Read from the code; no test opens a request from
   `main`. The rule above is not changed for it. The fix is Amos's choice: refuse a request whose
   source is `main` (a merge from `main` is an update, made directly, `requestRequired` in
   `routes/branches.ts`), or take only `main`'s queue when the source is `main`, with a test either way.
   **Decided (2026-12-11, Amos), and fixed the same day:** a request from `main` takes `main`'s queue
   once, through the write of its record, and two openings at once are still told apart there, by
   constraint 31 (`routes/mergeRequests.ts`). The test below timed out at 60 seconds before the fix.
5. **Whether every call ends.** ADR-0025's note of 2026-11-06 (0025:431) says "every store call has a
   deadline, so a turn ends". True of TerminusDB (`STORE_TIMEOUT_MS`); the file-backed store's calls
   carry none (`filestore/store.ts` sets no timeout), and a workspace action's turn spans several
   remote calls of up to 60 seconds each, as the note of 2026-11-11 accepted. Accepting this record
   settles it as decision 8 states it.

## Alternatives considered

- **A "rule in force" passage at the head of decision 7**, which the review offered. Fewer files, and
  the reader is already in ADR-0025. Not chosen: decision 7 sits in a record about the commit graph as
  a whole, 600 lines long, and the passage would be a ninth note above eight that still read as
  current; a record of its own can be cited, superseded and indexed.
- **Leaving the notes as they are.** No work. Turned down by Amos on 2026-12-11 with the review: the
  rule can be learned only by reading eight notes in order, and items 1, 2, 3 and 5 above show that
  notes written at different times now disagree with the code and each other.
- **Rewriting decision 7 in place.** Turned down by the rule that an accepted record is annotated, never
  rewritten (`.claude/CLAUDE.md`, Documents and records).

## Verification

No new platform check. The rule relies on checks **M** (a stale data version refused; M5), **T** (a
deleted branch's commits stay readable by id), **AG** (the store closes an idle connection after about
two seconds), **AK** (`apply` ignores a data-version precondition) and **AO** (writers in flight
together at one data version all land; AO1 and AO2 FAIL on 12.0.7, the defect the queue stands in for),
in `scripts/platform_checks.js`. Tests, by file and title:

- The headers: `app.test.ts` "returns a seeded module with the commit it was read at as a bare id in
  ETag", "honours If-Match and rejects a stale one with 412", "refuses If-Match: *, which a branch head
  cannot express"; `client.test.ts` "turns a stale If-Match into a 412 precondition_failed with both
  commits"; `workspace.test.ts` "keeps the most-referenced commits within the budget, declines the rest
  and forwards reads at them; If-Match may name the base".
- Decision 2, outside the queue: `race.test.ts` "runs again on the new head when another write lands
  first, and the rule sees that write", "fills asOf with the head of the run that lands, not of the run
  that lost", "answers 409 document_moved, never an overwrite, when the commit it lost to changed a
  document it replaces (ADR-0025 decision 7, note)", "answers 409 branch_moved when the branch moves
  under each of ${WRITE_ATTEMPTS} runs, and writes nothing", "answers a stale If-Match with 412 before
  reading anything", "answers a race lost under If-Match with 412 and does not run again".
- Decisions 2 to 4, in the queue: `writeQueue.test.ts` "lands one of several replaces of a document at
  one head, the rest 412", "lands one of several writes of different documents at one head", "tells
  each loser the head that beat it", "all land, one commit each", "meet the rules on the write ahead of
  them: one placement of a sequence, the other 422", "refuses rather than overwrites a document changed
  since it arrived (409 document_moved)", "judges by the head the request arrived at, before its caller
  was resolved (the 2026-11-09 review's Q3)", "lands when what changed is another document", "a merge
  and a write pinned to one head: one lands", "a branch and a write to it: the commit is never lost to
  the delete", "two creations of one branch: one is 201, and the winner keeps its Owner grant",
  "several registrations of one person: one User"; `oidc.test.ts` "settles concurrent first encounters
  on one User, every request answered", "looks again once when the id was taken, then says to retry:
  409 registration_conflict".
- The queue itself: `queue.test.ts` "runs work under one key one at a time, in the order it arrived",
  "gives a failure to its own caller and goes on to the next", "names every module that commits, with
  its number of commits", "finds the queue taken where each module says it is"; `events.test.ts` "wakes
  a waiting request on a commit, ends at its time, and lets go when the client leaves".
- Decision 6: `app.test.ts` "pins the target head with If-Match (the review's H3) and refuses a bad
  dryRun", "refuses to delete a branch whose head no other branch holds".
- Decision 7: `cycle.test.ts` "is never answered 200 and then deleted with the workspace by a removal",
  "is never answered 200 and then deleted with the workspace by a merge that deletes it", "is never
  answered 200 and then overwritten by what a bring-in read back".
- Decision 8: `store.test.ts` "is retried once on a GET read", "is never retried on a write, which the
  store may have committed", "fails a call the store does not answer in time as a timeout".
- Decision 9: `filestore/store.test.ts` "chains commits, reads at any of them and conditions a write on
  the head", "lands two writes sent at once as two commits in a chain", "lets work holding it commit:
  it is not the queue commits go through", "runs the writers of one branch from reading the head to the
  commit, one at a time", "keeps the commit of a write in flight on another branch, and the folder
  opens again".

Not held by a test: a commit landing during a merge's check (409 `branch_moved`), the head read again
before a deletion, and the order of queues on a workspace hub beyond the actions above. Item 4 is held
by `workspaces.test.ts` "a maintainer of main may open a request from main, and main's writes go on
after it" (2026-12-11).

## Consequences

- **Positive.** The rule a client relies on for every write is in one record, with the code and tests
  that hold it; five places where the records and the code differ are named, one a fault that hung
  `main`, fixed on acceptance.
- **Negative.** One more record, and three gain notes pointing here; a later change to the rule must
  update this record as well as the code, or it drifts as the notes did.
- **Neutral.** No client changes on acceptance; item 4's fix makes the hub do what the rule says, so
  it is a fix, not a client revision.

## Related

- ADR-0025 decision 7 and its notes: the decision and the history this restates; superseded in part
- ADR-0025 decisions 5 and 6: a merge checked before it commits, and a branch's deletion
- ADR-0065 decision 6 and ADR-0072 decisions 4, 5 and 7: the workspace actions that hold the queue
- ADR-0066 decision 2: the file-backed store's two lines
- ADR-0070: the event feed woken by the queue, and the permission read before it
- ADR-0088 and ADR-0089: the permission table and the order of a merge's refusals, drafted beside this
- `docs/api.md` § "Optimistic concurrency: `If-Match`"; `docs/deployment.md`, "One hub per store"
