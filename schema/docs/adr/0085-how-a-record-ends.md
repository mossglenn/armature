# ADR-0085: How a Record Ends: A Correction Is Removed, a Decision Keeps Its State

> **In brief.** Designers move modules, drop lessons and change their minds about what a course
> takes on. Armature's tools cannot delete a record; they change its status instead, so that notes
> and sign-offs about it still point at something. But most kinds of record have no status to
> change, so a tool can place an activity in a module and never take it out. This record separates
> two kinds of ending. A *correction* (a wrong placement, a unit moved, a duplicate, a lesson a
> revision drops) takes the record out of the design: it is removed from the next commit, and the
> history keeps it, as a Git commit leaves out a file. A *decision* (a question retired, a design
> issue dismissed, a target declined) is part of the design's rationale, so the record stays and
> its own class says what became of it. A removal goes through one process of the hub. The person
> names the records and says why. The hub plans what else goes with them (their links, the
> sign-offs on them, the notes about them alone), what is rewritten to drop them, and what refuses
> the removal. It shows the plan, then commits it, with the reasons on the commit. Records of what
> happened to learners are never removed. Proposed on 8 December 2026 with a mark for ended
> records; rewritten on 11 December to the direction Amos gave on 10 December, and accepted that day with the
> rest of the core release; not yet built. (ADR stands for
> Architecture Decision Record.)

## Status

Accepted (2026-12-11, Amos), with ADR-0076, ADR-0077, ADR-0079, ADR-0080, ADR-0082 and ADR-0085,
as the core of one breaking release (ADR-0080 decision 9; ADR-0086, accepted the day before, is built
in it too). Accepted after a consistency review of the six that day, its fixes made while Proposed.
Nothing is built: no schema change, route or client revision has been made. Its open questions stay
open, each waiting for the case it names. The paragraphs below record how it was proposed and revised.

Proposed (2026-12-08), drafted from decisions Amos made that day while the records ADR-0071 and
ADR-0076 to ADR-0083 were revised. No schema change, route or client revision has been made;
nothing is built on it.

It takes up question 5 of the review of that date (`docs/armature-adr-review-2026-12-08.md`: "how
does a tool withdraw a record that has no status?", findings G2-16, G7-18 and G1-24) for the
classes named in decision 1, and leaves the rest open (open question 1).

It is built with ADR-0076, ADR-0077, ADR-0079, ADR-0080 and ADR-0082, in one release (ADR-0080
decision 9), since three of the classes it marks are theirs.

**In question (2026-12-10, Amos).** While its open questions were reviewed, question 2 showed the list
route treating an `Ended` unit and a `Retired` question differently, and Amos judged the ending mark a
messy compromise: it would be better to find a way to leave such records out of the new commit entirely, as
a Git commit leaves out a file. That is the second alternative below, and the first for links. Neither is
chosen yet; what each needs of the store and of a workspace is to be found out first. Open question 5,
whether a record may name a record as it was at another commit, is the way Amos proposes, and question
6 the condition he sets: a removal carries a design note saying why. Questions 2 to 4 were
closed on 2026-12-09 and stand only if the mark does.

**Direction (2026-12-10, Amos), after checks BB and BC and the reading of the workspace code.** The
decision below is to be rewritten to it; until then it stands as drafted, and Proposed.

- **Two kinds of ending differ.** A *correction* (a wrong placement, a unit moved, a duplicate) leaves
  the design: the record is removed from the next commit, and history keeps it. A *decision* (a need
  not pursued, a target declined, a question retired, a finding dismissed) is design rationale and
  stays in the design, with a state of its own class, added where a client needs one (open question
  1). The generic `Ended` serves neither well.
- **A removal takes what exists only because of the record:** its parts, the sign-offs on it or its
  parts, the notes and findings whose only subject it is, and the links that name it. No second
  reason is asked for any of them: a sign-off on a removed record is no longer needed. A record that
  names it among others is rewritten to drop it. If the parent of a removed unit needs a word about
  it, that is a note on the parent, a record still in the design.
- **Every removal goes through one process of the hub**, never a store's delete alone: the person
  names the records and why; the hub plans, by a table per class, what is taken, rewritten or
  refused; a dry run returns the plan; then it commits. The store's own references stay, and refuse a
  plan the hub got wrong (BB1, BC2). The file store checks none (question 5), and a patch and a merge
  strip an `Optional` or a `Set` reference without a conflict (BB4, BC1), so the plan is the hub's.
- **The reason is on the removal commit**, the first commit without the record: one entry per record
  the person named, with the reason and any finding that led to it, both readable at the commit's
  parent, where the record still is. The merge route carries the entries into the merge commit,
  since `main`'s history of the record shows the merge, not the branch's commit. Where the entries
  live, the commit's metadata or the hub's trailers, waits on check BD (ADR-0025, note of this date).
- **Question 5's pointer is not needed** for notes, sign-offs or reasons under this, since nothing is
  left naming a removed record. It stays open for records of what happened to learners (a metric
  about a question, a placement learners have answered), where the recommendation is to refuse the
  removal and retire the record instead.
- **A unit is placed by a record** (ADR-0080 decision 3, note of this date): taking a unit out of a
  parent is the removal of its placement, a correction, and needs no `LinkState`.

**Rewritten (2026-12-11), to the direction above.** The title, the In brief, the Decision, the
alternatives, the open questions, Verification and Consequences are new. The direction is kept as
Amos gave it, and the paragraphs above it as they stood. The ending mark, the first decision, is
summarized under Alternatives; its full text is in the history of this file. What questions 5 and 6
found is moved, unchanged, to Context ("What the store and a workspace do with a removal") and to
"Settled". The direction is Amos's. The rest was drafted by Claude for his review and is marked
where it goes beyond the direction: the test that tells the two kinds of ending apart, the rule that
sorts what names a removed record by the kind of reference, the request's shape, carrying writes in
the same request, one store commit, and what a removal does to a subunit, an assessment and learner
data. Three questions the rewrite raised (whether `Draft` and `Accepted` stay, a unit left placed
nowhere, removing learner data) were settled by Amos the same day, each as recommended ("Settled").

The first three paragraphs of this Status speak of the mark. Under the rewrite this record takes up
the review's question 5 for every design class (decision 2), and it is built in the core release
because most of the classes it sorts are that release's.

Accepted, it (each a dated note of 2026-12-11 on the record named, unless marked for the build):

- **amends ADR-0024** decision 5: a decision is still a status change, and a correction is removed,
  only through the hub's removal process (decision 5), at a person's request and with a reason; the
  hub still never deletes on a plugin's behalf otherwise;
- **annotates ADR-0002**: its consequence that a deletion does not cascade, and that the API offers
  no deletion, give way to the removal process (decisions 3 and 5);
- **annotates ADR-0025** (decision 2: a removal's entries are among a commit's facts; decision 5: a
  merge checks what a removal left named, decision 7 here), **ADR-0028** decision 7 (a sign-off goes
  with its subject, decision 3), **ADR-0031** (an export holds what its ref holds; a removal is read
  in history, decision 10), **ADR-0062** (a correction is no longer operator work),
  **ADR-0065** (a push and an update carry a removal, decision 8) and **ADR-0066** (the hub checks
  that nothing names a record the branch does not hold, since the file store does not).

## Context

### What cannot be taken back today

There is no route that deletes a document, and ADR-0024 decision 5 says why: "Lifecycle changes are
status changes ... which preserve every reference and every line of history." That assumes a status
to change. Four design classes have one: a question, its placement in an assessment, an objective
and a finding. A course, a module, a lesson, an activity, an assessment, a need and a note have
none, and neither does any link but the placement of a question.

So a tool can put an activity in a module and cannot take it out, and it can declare an objective
and cannot withdraw the declaration, except through an operator (ADR-0062).

### What ADR-0080 would take away

A module names its course in a field, `Module.course`, and moving it to another course is an edit to
the module. Under ADR-0080 the placement is a record, `SubunitLink`, whose identifier is computed
from its two ends. Moving the module then adds a second link and leaves the first, and nothing can
end the first. The module would sit in both courses for good.

### Moving is not dropping, and dropping is not deciding

| | What leaves the design | What stays |
|---|---|---|
| A module is moved to another course | Its placement in the first course | The module, in the second course |
| A revision drops a module | The module, with its placements, its declarations, and the notes and sign-offs about it alone | The lessons and activities it held, and every note that also names something else |
| A question is retired | Nothing | The question, `Retired`, with every placement, note and sign-off |

The first two are corrections and the third is a decision (decision 1).

### What the store and a workspace do with a removal

*Moved here unchanged from open question 5 on 2026-12-11. Checked (2026-12-10, check BB, on 12.0.7
and 12.1.0-rc7; `docs/development-plan.md` §9).* The store can hold such a pointer, and the store's
part of a removal works, with three limits:

- The pointer has to be a string, or a `Foreign` field holding an identifier under another base. A
  `Foreign` field holding the record's own identifier is not checked when written, but it stops the
  record's deletion, and it stops a merge that carries the deletion (BB2, BB8).
- A record and everything naming it can be removed in one commit: by one `DELETE` once nothing
  else names it (BB1), or by one patch that also rewrites what names it and adds the note (BB3).
  But a patch's `Delete` silently takes the reference out of every record that names the deleted
  one, so the hub would have to find and rewrite each of them itself. And the patch does not hold
  the data version a write sends (BB4, BB6).
- A merge carries a removal (BB10). On 12.0.7 a removal against a concurrent edit, either way
  round, loses the edit without a conflict; 12.1.0-rc7 reports it (BB11, BB12). On both, a merge
  that removes a record also strips the reference from a record written meanwhile on the other
  side, which the merge did not carry (BB13). A hub would have to find that case itself before
  merging.

*Read (2026-12-10): what the hub and a workspace need to carry a removal,* beyond the store:

- **A removal the API takes.** A push replays each local commit as a batch write through the
  remote's own `/api/v1`, and that write removes nothing; no route does (ADR-0024 decision 5). A
  removal needs an operation of the API, with its revision and capability, before a push can carry
  one; the refusal in `workspace/push.ts` follows from that.
- **A rule that nothing names a removed record.** The file store a workspace hub keeps (ADR-0066)
  checks only that a removed record exists, and the store's patch strips the references to it
  rather than refusing (BB4). The hub would check the state a write leaves, on both stores, as
  constraint 0 checks a reference's class. A file store's commit already holds written and removed
  records together.
- **Push** (`workspace/push.ts`, `workspace/split.ts`). The split rule groups records by what they
  name after the commit. A removal would also travel with every record that named it before, after
  their writes.
- **Update from the parent** (`workspace/merged.ts`). A removal the remote's merge made would be
  written here in the same commit as the documents it changed, through an operator method that
  writes and removes at once; the check that recognizes an update left unfinished, and the one
  that finds local commits overlapping it, would count removed records too.
- **Every merge on the remote** (`routes/branches.ts`), a merge request's and an update's alike, is
  checked on a transient branch by the whole-branch check, which does not see a stripped reference
  unless the field is required (BB13). Before applying, the merge would compare the two sides'
  changes since the base: a record removed on one side and changed on the other is a conflict
  (needed until 12.1.0 is pinned), and so is a record changed on one side that names a record
  removed on the other (needed on both).

The event feed, the changes read, a record's history, the `document_moved` refusal, the clone and
the export already take a removal. A pointer read at an older commit on a workspace hub goes
through a snapshot or the remote, so offline it may be 404 `remote_needed`. One choice is left to
the decision: a removal as one store commit, through the patch with BB4 and BB6 to manage, or as
two, the records naming it rewritten and then a `DELETE` the store checks.

Check BC took BB13 by the kind of reference: a merge refuses a removal against a new record that names
the removed one in a required field, and strips the reference without a conflict when the field is
`Optional` or a `Set` (BC1); a record naming a removed one, merged into the branch that removed it, is
refused for every kind (BC2). Verification has the detail.

## Decision

### 1. A correction is removed, and a decision keeps a state of its own class

Two kinds of ending differ (the direction):

- **A correction** takes a record out of the design: a placement made by mistake, a unit moved, a
  duplicate, a lesson a revision of the design drops. The record is removed from the next commit.
  History keeps it, with the reason on the commit that removed it (decision 6).
- **A decision** is part of the design's rationale: a question retired, a design issue dismissed, a
  diagnosis ruled out, a target declined, a need not pursued. The record stays, and a state of its
  own class says what became of it.

*The test (Claude's wording):* would a person reading the current design need to know about the
record? If so, it is a decision, and it stays. If what they need is only that the design changed, it
is a correction, and the commit says why. A record that learners met is the one exception: it is
never removed (decision 4).

A class may end both ways. A question that should never have been written is removed; one that is
no longer used is retired. Nothing stops a tool from removing what a person meant as a decision, or
from retiring what was a mistake. The test is the tool's and the person's, as the line between
`Declined` and an ended declaration was under the mark.

### 2. How each class ends

| Class | A decision, kept with its state | A correction, removed |
|---|---|---|
| `Unit` | None: `Draft` and `Accepted` say how settled it is, not how it ended (decision 9) | Yes |
| `SubunitLink`, `UnitActivityLink`, `ActivityItemLink` | None: a placement is a correction | Yes |
| `LearningActivity`, `Assessment` | None | Yes, but not an assessment learners took (decision 4) |
| `AssessmentItem` | `Retired` | Yes, unless learners met it (decision 4) |
| `ItemInstance` | `Retired` | Yes, unless learners met it (decision 4) |
| `LearningObjective` | `Deprecated`, `Archived` | Yes |
| `GenericTarget` | None yet (open question 1) | Yes |
| `ExternalTarget` | None: its publisher ends the item | Yes, when it was cited by mistake |
| `Declaration` | `Declined`, `Delegated` (ADR-0077 decision 3) | Yes: a declaration the unit no longer makes |
| `TargetAlignment` (ADR-0071) | `Ended`, with `replacedBy` where retargeted | Yes, when it was written by mistake |
| `PrerequisiteRecord`, `NeedEvidenceLink` | None | Yes |
| `Need` | None yet: "not pursued" (open question 1) | Yes |
| `DescriptiveEvidence` | None | Yes |
| `DesignNote` | None | Yes |
| `DesignIssue` (ADR-0086) | `Addressed`, `Dismissed` | Yes: a duplicate |
| `Diagnosis` (ADR-0083) | `Addressed`, `RuledOut` | Yes: a duplicate |
| `Attestation` | A new verdict replaces the old (ADR-0028) | Only by its attester, or with its subject (decision 3) |
| `LearningDataset`, `LearningMetric` | None | A wrong import only (decision 4) |
| `User`, `Grant`, `CheckRequirement`, `Workspace`, `MergeRequest` | Their own statuses and routes | No: refused (422 `removal_refused`, reason `not_removable`) |

The decision states are the ones the schema has or the core release adds. A class that has none
gains one when a client needs to record such a decision, not before (open question 1).

`TargetAlignment.status` keeps `Ended`. There it is a decision, the design no longer claiming an
alignment it once claimed, often with the alignment that replaced it. Ending one is a replace, as
ADR-0071 decision 6 says, and its reads count `Active` as they did; it is not an ending mark the hub
reads for every class.

### 3. What a removal takes, rewrites and refuses

For each record a person names, the hub looks at every design record that names it, in any field.
*The sorting by the kind of reference is Claude's; the direction lists what is taken.*

| A record that names the removed one | What the removal does to it |
|---|---|
| In its key: a link at either end (every placement and junction), or a sign-off whose subject it is | **Taken**, and in turn whatever names it |
| As the only member of `subject`: a note, a design issue or a diagnosis about it alone | **Taken**, and in turn whatever names it |
| As a learning metric derived from a removed dataset | **Taken** (decision 4) |
| In a `Set` among others, or in an `Optional` field | **Rewritten** to drop it: removed from the set, the field left absent |
| In a required field, outside its key | **Refused**, unless that record is also named for removal |
| Records of what happened to learners (decision 4) | **Refused** |

The parts of a question go with it, since they are inside the document (ADR-0022). A part removed
from a question that stays is an edit to the question, as now, and a sign-off on that part reads
`FragmentRemoved` (ADR-0028 decision 7).

Applied to the fields of the core release, and of ADR-0083 when it follows (`Diagnosis`, `addressedBy`;
the list the build checks against `schema.json`):

| Field | Kind | On removal of what it names |
|---|---|---|
| The ends of `SubunitLink`, `UnitActivityLink`, `ActivityItemLink`, `ItemInstance`, `Declaration`, `PrerequisiteRecord`, `NeedEvidenceLink`, `TargetAlignment` | Key | Taken |
| `Attestation.subject` | Key | Taken |
| `DesignNote.subject`, `DesignIssue.subject`, `Diagnosis.subject` | `Set`, at least one | Taken if it was the only member, rewritten otherwise |
| `LearningActivity.targets`, `AssessmentItem.assesses` | `Set` | Rewritten |
| `DesignIssue.evidence`, `Diagnosis.evidence`, `DesignIssue.addressedBy`, `Diagnosis.addressedBy` | `Set` | Rewritten |
| `AlignmentTarget.generatedBy`, `DesignIssue.regarding`, `TargetAlignment.replacedBy` | `Optional` | Rewritten |
| `Assessment.unit` | Required | Refused, unless the assessment is named too |
| `LearningMetric.subject`, `LearningDataset.producedBy` | Learner data | Refused (decision 4) |
| `LearningMetric.derivedFrom` | `Optional`, learner data | Taken: a metric goes with its dataset (decision 4) |

Three consequences, drafted by Claude and accepted by Amos on 2026-12-11 ("Settled"):

- **A removed unit's subunits and activities stay.** Its placements go, so a lesson placed only in a
  dropped module becomes the top of a design of its own (ADR-0080 decision 3). The plan lists each
  unit and activity left placed nowhere, so the person can name it too.
- **A removed unit's assessments refuse the removal** until they are named or moved: an assessment
  has exactly one unit, and the direction takes links, sign-offs and notes with a record, not the
  things it held.
- **A rewritten record is changed,** so a sign-off on it reads `Stale` (ADR-0028 decision 7): an
  activity that lost one of its targets is not the activity the expert signed off.

A rewritten record keeps its author; the removal's author is the commit's. Nothing is asked for what
is taken or rewritten beyond the named record's reason (the direction).

### 4. Records of what happened to learners are not removed

A removal is refused when it would take or rewrite what a learning metric or a learning dataset
names: anything a metric is about (its `subject`), an assessment a dataset came from (`producedBy`),
or a placement in such an assessment. The refusal names the records in the way. The record is
retired instead, where its class has a state for it (the direction; question 5's pointer stays
unneeded). The one exception is the learner data itself: a dataset removed as a wrong import takes
the metrics derived from it (Amos, 2026-12-11).

A placement in an assessment that produced a dataset is the case of "a placement learners have
answered" the hub can see; whether learners answered that very placement is not in the graph.

### 5. One process of the hub

```
POST /api/v1/removals?branch=<name>
{
  "message": "Take Module 3 out of the pilot course",
  "remove": [
    { "@id": "SubunitLink/…", "reason": "Moved to the advanced course", "issue": "DesignIssue/…" }
  ],
  "write": [ { "@type": "SubunitLink", "unit": "Unit/advanced", "subunit": "Unit/m3", "sequence": 4 } ],
  "dryRun": true
}
```

*The route and the field names are Claude's, settled in the build.*

- **`remove`** lists the records the person names, each with a `reason` (required, 400
  `reason_required`) and optionally the design issue that led to it. The issue must exist at the
  branch's head; it may be among the records removed.
- **The plan.** The hub reads the branch's head, applies decisions 3 and 4 until nothing more is
  taken, and answers the plan: what is removed (named, and taken with which named record), what is
  rewritten and how, and what refuses. A dry run returns it and commits nothing, as the merge route's
  does (200 `{ dryRun: true, plan }`).
- **`write`** carries documents written in the same commit, through the write pipeline (Zod, then
  the invariants on the state the whole commit leaves). Moving a unit is then one request and one
  commit: the old placement removed, with why, and the new one written, as ADR-0080 decision 3 asks.
  *Claude's addition.*
- **The commit.** With nothing refused, the hub commits the plan in one commit, inside
  `Store.exclusive`, with `If-Match` held against the head it planned from (412 if it moved). On
  TerminusDB that is one `POST /api/patch` (BB3): `Delete` for each removed record, `ForceValue` for
  each rewritten field (BB5), `Insert` and field patches for `write`. Since the patch strips what the
  plan missed (BB4) and does not hold the data version (BB6), the hub plans inside the queue and
  checks the head itself. The store's own refusals then catch a required reference the plan got
  wrong (BB1, BC2). *One commit, not two, is Claude's choice of the two the reading left:* the reason
  belongs on the first commit without the record, and a workspace replays a commit at a time.
- **Refused**: 422 `removal_refused`, with `problems` (ADR-0086): each `{ "@id", "reason":
  "required_reference" | "learner_data" | "not_removable" | "not_attester", "namedBy"? }`, every
  problem at once.
- **Who may.** Whoever may write to the branch (ADR-0068 decision 4): on `main`, a maintainer of
  it, as for every write there. An attestation is named directly only by its attester, as only the attester writes
  one (constraint 15); it is taken with its subject by anyone who may remove the subject.
- **Never a store's delete alone.** No other route removes a record, and the operator's tools keep
  their place for repairs the rules prevent (ADR-0062).

### 6. The reason is on the removal commit

The removal commit carries one entry per named record: its identifier, its reason, the design issue
if named, and the identifiers it took and rewrote. The record and the issue are readable at the
commit's parent, where they still are. The hub writes the entries and refuses them from clients, as
it refuses its trailers (`trailers.ts`).

- **Where.** The commit's metadata under `armature`, if check BD finds that 12.1.0 takes it on a patch;
  otherwise trailers in the message, `Armature-Removed: <id>` with the reason on the lines it governs
  (ADR-0025's note of 2026-12-10).
- **A merge carries them.** The merge route copies the entries of every removal commit the source
  brings into the merge commit's, so `main`'s history of a record shows why at the merge.
- **The history read shows them.** `GET /documents/:type/:id/history` already lists the removal
  (BB9); it adds the entry that removed the record, or the entry of the named record that took it.
- **A note on what stays** (the parent a unit was taken out of) is the tool's to write, in `write`.

What a commit holds is about the change, and a person asking about the design asks the head
(ADR-0025's note): no read but history needs the entries.

### 7. A merge checks what a removal left named

Before applying, the merge route compares the two sides' changes since their base (BB13, BC1):

- **A record written on one side that names a record removed on the other**, in an `Optional` or a
  `Set` field, is a conflict: the merge would strip the reference silently. A required reference the
  store refuses itself (BC1, BC2), and the hub reports it the same way, translating
  `instance_not_cardinality_one` and `references_untyped_object`.
- **A record removed on one side and changed on the other** is a conflict, until 12.1.0 is pinned,
  which reports it as `DeleteEditConflict` (BB11, BB12).

Both are 409 `merge_conflict`, a new entry kind beside `InsertConflict` (named in the build), with the
removed record, the record naming or changing it, and the side of each. They hold for every merge: a
merge request's, a direct merge and a workspace's update from its parent. The dry run reports them.

### 8. A workspace carries a removal

As question 5's reading found:

- **Push.** A local removal commit is replayed through the remote's removal route, with its named
  records, reasons and writes. The remote plans again; a plan that differs from the local commit's
  stops the push, as any refused replay does. The split rule sends a removal with every record that
  named the removed one before. The refusal in `workspace/push.ts` goes.
- **Update from the parent.** A removal the remote's merge made is written in the same commit as the
  documents it changed, through an operator method that writes and removes at once, and the checks of
  an unfinished update and of overlapping local commits count removed records. The refusal in
  `workspace/merged.ts` goes.
- **The file store.** It checks no reference (ADR-0066), so the hub checks, on both stores, that the
  state a write or a removal leaves names no record the branch does not hold, as constraint 0 checks
  a reference's class. Its number is given when it is built.

### 9. `LinkState` goes; things keep `Draft` and `Accepted`

No link has a state of this record's. A placement, a link between activity and question, and a
declaration the unit no longer makes are removed (decision 2).

A unit, an activity, an assessment and a generic target keep two values (Amos, 2026-12-11, as
recommended; "Settled"):

```json
"DesignState": ["Draft", "Accepted"]
```

| Class | Field | Absent means |
|---|---|---|
| `Unit` (ADR-0080), `LearningActivity`, `Assessment`, `GenericTarget` (ADR-0082) | `state`: `Optional<DesignState>` | The design does not say whether it is settled |

`Draft` and `Accepted` are recorded, and no rule and no figure depends on them; an absent state is
never read as `Accepted`; a change of state does not make a sign-off stale (settled question 3).

### 10. What the reads, the rules and an export see

- **The reads read the head.** A removed record is not in it, so nothing is filtered and no read or
  list takes an `ended` parameter. A record with a decision state is returned as today, with its
  state.
- **The rules count what is there.** The order of a unit's contents (constraint 3 as ADR-0080
  restates it) and the refusal of a unit inside itself see the links that exist. A removed
  placement's position is free.
- **An export holds what its ref holds.** A removed record is in an export of a ref before its
  removal, and not after. The removal and its reason are reached through history, which no export
  carries (ADR-0031's open item, history in exports).
- **Putting a record back** is writing it again as it was at the removal commit's parent, with the
  same identifier, so its history continues. A sign-off taken with it comes back only when its
  attester writes it again (constraint 15). No route does this yet; a tool asking for one is the
  trigger.

### 11. Contract

In the breaking release (ADR-0080 decision 9; ADR-0084): the removal route under a capability of its
own, `DesignState` and the `state` fields, the history read's entries,
the merge's new conflict kind, and the new codes (`reason_required`, and `removal_refused` with its reasons `required_reference`,
`learner_data`, `not_removable` and `not_attester`), in the release's dated entry in `docs/client-changes.md`.

## Alternatives considered

- **One mark for things and links, left out of reads unless asked for** (the decision of 2026-12-08).
  A `DesignState` of `Draft`, `Accepted` and `Ended` on units, activities, assessments and generic
  targets, a `LinkState` of `InForce` and `Ended` on placements and declarations, and every read and
  list leaving out what had ended unless asked. Nothing would be removed, so no store or workspace
  work was needed. Turned down on 2026-12-10 (Amos) as a messy compromise: every read has to apply the
  mark, and one that forgets shows a moved module in both courses; a list would treat an ended unit
  and a retired question differently; whoever reads an export has to apply it too; and `Ended`
  served neither a correction, which needs no trace in the design, nor a decision, which needs its
  own words.
- **A route that deletes links,** with the store refusing what others name (check AC1). The reason it
  was turned down on 2026-12-08, that a link someone signed off could not be removed, falls to the
  direction: the sign-off goes with it. The plan, the reason and the merge check are what this record
  adds to it.
- **Removal, with notes and sign-offs pointing at the record as it was at a commit** (open question
  5's way). The store can hold such a pointer (BB2, BB7, BB8). Not needed, since nothing is left
  naming a removed record, and it would have given each kind of reference a second meaning.
- **The reason as a design note about the removed record** (open question 6 as first written). The
  head would hold a note about a record it no longer holds. Revised by Amos on 2026-12-10: the reason
  belongs to the change.
- **Two store commits,** the records naming it rewritten and then a `DELETE` the store checks (BB1).
  The store would check the whole removal, but the first commit would carry the change without its
  reason, and a workspace would replay two commits as one removal.
- **Taking a removed unit's subunits and assessments with it.** A lesson used only there would go
  without being named. Left out: a unit and an assessment are things in their own right, and the
  direction takes only what exists because of the record ("Settled").
- **Leaving it open.** Moving a module between courses would become operator work, which is less than
  the schema allows today.

## Open questions

1. **Decision states for classes without one:** a need not pursued (seen in
   `trial-encoding-round-seven.md`), a generic target the design stops pursuing, evidence found
   unreliable. *Recommendation:* add a state to a class when a client needs to record such a
   decision, as the direction says; an optional field added later costs nothing. *Left open on
   2026-12-11 by Amos's decision, until a client needs one.*

## Settled

- **Lists and retired records** (question 2 of 2026-12-08). *Closed on 2026-12-09 by Amos's decision:*
  lists return `Retired` questions and placements and `Archived` objectives, each carrying its state.
  Under removal no list leaves anything out, so the question does not arise.
- **A change of state and a sign-off** (question 3). *Closed on 2026-12-09 by Amos's decision, as
  recommended:* `state` is left out of the comparison for the classes that carry it, since the state
  is not what the expert judged. It stands for `DesignState`.
- **The names** (question 4). *Closed on 2026-12-09 by Amos's decision, as recommended:* `state`, as on
  the objective, with `DesignState`. `LinkState` goes (decision 9).
- **A record naming a record as it was at another commit** (question 5, added 2026-12-10). Checked by
  BB and BC, read against the workspace code (Context), and not needed (the direction). It is not needed
  for records of what happened to learners either: decision 4 refuses their removal instead.
- **Whether `Draft` and `Accepted` stay without `Ended`** (raised by the rewrite). *Closed on
  2026-12-11 by Amos's decision, as recommended:* both stay, on a unit, an activity, an assessment
  and a generic target (decision 9). Amos kept both on 2026-12-08, against `Ended` alone, because a
  branch shows what is not merged yet and not which parts of the merged design are still rough, and
  that reason did not depend on `Ended`. ADR-0076 relies on `Draft`: it amends ADR-0011 so that a
  placeholder prerequisite that is not an objective is a generic target in `Draft` (finding G1-24).
  Turned down: `Draft` alone, since `Accepted` has no use a record names yet and is a third way to
  say something is settled; and neither, with ADR-0011's placeholder left to open question 1.
- **A unit left placed nowhere by a removal** (raised by the rewrite). *Closed on 2026-12-11 by
  Amos's decision, as recommended:* it stays, the top of a design of its own, and the plan lists it,
  so the person names it if it should go (decision 3). Turned down: taking it when the removed unit
  was its only parent, which would remove a thing because its container went.
- **Removing learner data itself** (raised by the rewrite). *Closed on 2026-12-11 by Amos's
  decision, as recommended:* a dataset and a metric may be removed as corrections of a wrong import,
  a dataset taking the metrics derived from it (decisions 2 to 4). The refusal protects the records
  learner data name, not the learner data.
- **A removal says why** (question 6, added 2026-12-10, revised the same day by Amos): the reason is
  held on the removal commit, one entry per record named, with the design issue that led to it; the hub
  writes the entries, refuses them from clients and carries them into a merge (decision 6).

## Verification

For removal (question 5 of 2026-12-10, now under Settled), check BB was run on 2026-12-10 on 12.0.7 and on
12.1.0-rc7: BB1 to BB3 and BB7 to BB10 pass on both. BB4, BB5 and BB13 fail on both, BB11 and BB12
fail on 12.0.7 and pass on rc7, and BB6 is information. Context says what each means here.

Check BC, run the same day on both releases with the same results, takes BB13 by the kind of
reference and both ways round. A record naming the removed unit, merged into a `main` that removed
it, is refused for every kind (BC2, PASS). A removal merged into a `main` where such a record was
written meanwhile is refused for a required reference, a sign-off's included, and strips an
`Optional` or a `Set` reference without a conflict (BC1, FAIL). The merge route's own check is needed
for those two kinds alone, and the store's refusals (`instance_not_cardinality_one`,
`references_untyped_object`) are new codes for it to translate.

**Owed before the build:** check BD on 12.1.0 (whether a patch takes commit metadata; decision 6), and,
on the release the build pins, a patch that deletes, rewrites with `ForceValue` and inserts in one
commit with a Hash-keyed insert among them (BB3 had one insert, a note).

**Tests the build would add:** each row of decision 3's field table, taken, rewritten and refused, on
both stores; a unit moved in one request; a unit dropped, its lessons left and listed; a removal
refused by an assessment and by learner data; a dry run that commits nothing; a removal against a
head that moved (412); the entries on the commit, refused from a client, carried into a merge commit
and shown by the history read; a merge refused each way decision 7 names, and its dry run; a removal
pushed from a workspace and one brought in by an update; a record put back by writing it again; the
operator's `check` passing after each.

## Consequences

**Positive**

- A design can be rearranged. Moving a module, dropping a lesson and withdrawing a declaration are
  each one request with a reason.
- The head is the current design. No read, list, rule or export has to know about a mark, and a
  tool that knows nothing of removal reads the design correctly.
- Why something left is on the commit that removed it, with the design issue that led to it, and the
  history read shows it.
- A decision says what it is in its class's own words, and only where a client needs one.

**Negative**

- The hub does more: a plan over every reference, a check of the state a write leaves on the file
  store, a merge that compares two sides' removals, and a push and an update that carry them.
- Notes and sign-offs about a removed record are removed with it. They are in history, and a sign-off
  comes back only when its attester writes it again.
- An export does not show what was removed, or why. A study that needs it reads history.
- Until 12.1.0 is pinned, the merge check also stands in for the store's own `DeleteEditConflict`.
- A person can choose the wrong kind of ending, and nothing in the hub can tell.

**Neutral**

- No record in the seed changes.
- The store keeps every removed record in its history, as it keeps every change.

## Related

- ADR-0005, ADR-0080 — the order of a unit's contents, and placement by a record
- ADR-0024 — tools change a status and delete nothing; amended on acceptance
- ADR-0025 — a commit's facts, the merge's check, history never rewritten; annotated on acceptance
- ADR-0028 — sign-offs, staleness and a part that was removed; annotated on acceptance
- ADR-0031 — exports; annotated on acceptance
- ADR-0062 — what only an operator does; annotated on acceptance
- ADR-0065, ADR-0066 — the workspace hub and its file store; annotated on acceptance
- ADR-0068 — who may write to a branch
- ADR-0071 — an alignment's status, which keeps `Ended`
- ADR-0076, ADR-0077, ADR-0079, ADR-0082 — the core release's classes and their decision states,
  revised to this record on 2026-12-11
- ADR-0083 — `Diagnosis` and `addressedBy`, revised to this record the same day
- ADR-0086 — `DesignIssue` and `problems`
- ADR-0084 — how the release they are built in is made
- `docs/armature-adr-review-2026-12-08.md` — question 5 and findings G2-16, G7-18, G1-24
- `docs/development-plan.md` §9 — checks BB and BC
