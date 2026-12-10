# ADR-0085: How a Record Ends: One Mark for Things and Links, Left Out of Reads Unless Asked For

> **In brief.** Designers move modules, drop lessons and change their minds about what a course
> takes on. Armature's tools cannot delete a record; they change its status instead, so that notes
> and sign-offs about it still point at something. But most kinds of record have no status to
> change, so a tool can place an activity in a module and never take it out. The units proposed in
> ADR-0080 would make this worse: a module's course, which is a field anyone can edit today,
> becomes a link that nobody could end. This record proposes one answer. A thing (a unit, an
> activity, an assessment, a topic) may say it is a draft, accepted or ended. A link may say it has
> ended. The hub leaves ended records out of its reads and lists unless a tool asks for them, so a
> tool that has never heard of the mark still sees the current design. Nothing is lost: an ended
> record keeps its notes, its sign-offs and its identifier, and can be put back. Proposed on
> 8 December 2026, as Amos settled it in conversation that day. In question since 10 December, when
> Amos set a new direction, to be written in: a correction removes the record and what exists only
> because of it, with the reason on the commit, and a decision keeps a state of its own class
> (Status). (ADR stands
> for Architecture Decision Record.)

## Status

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

On acceptance it would:

- **amend ADR-0024** decision 5: the rule stands (a tool changes a status and deletes nothing), and
  the classes of decision 1 gain the status it assumed;
- **annotate ADR-0028** decision 7 (what a sign-off reports when its subject has ended, decision 6),
  **ADR-0031** (an export carries ended records, decision 5), **ADR-0005** (which links an order
  counts, decision 7) and **ADR-0074** (a path passes over ended records, decision 4).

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

### Moving is not deleting

| | What ends | The unit itself |
|---|---|---|
| A module is moved to another course | Its placement in the first course | Current, in the second course |
| A module is dropped from the design | The module | Ended |

Ending the placement alone cannot drop a module: a unit placed nowhere is the top of a design of
its own (ADR-0080 decision 3). So the unit needs a mark as well as the link.

## Decision

### 1. Things carry a state, and links may be marked ended

```json
"DesignState": ["Draft", "Accepted", "Ended"],
"LinkState": ["InForce", "Ended"]
```

| Class | Field | Absent means |
|---|---|---|
| `Unit` (ADR-0080), `LearningActivity`, `Assessment`, `GenericTarget` (ADR-0082) | `state`: `Optional<DesignState>` | Current, and the design does not say whether it is settled |
| `SubunitLink`, `UnitActivityLink` (ADR-0080), `Declaration` (ADR-0077) | `state`: `Optional<LinkState>` | In force |

- **`Draft`**: still being worked out.
- **`Accepted`**: the people designing it consider it settled.
- **`Ended`**: no longer part of the design.

The classes that have a status keep it unchanged: `AssessmentItem`, `ItemInstance`,
`LearningObjective` and `DesignFinding`. A `TargetAlignment` has a status of its own, whose last
value is also `Ended` (ADR-0071 decision 6). An `ExternalTarget` has none, since its publisher
decides when a standard ends.

### 2. The hub acts on `Ended` alone

`Draft` and `Accepted` are recorded. No rule and no figure depends on them, and a state speaks for
its own record only: an accepted module may hold a draft lesson. A client may show them and filter
by them.

Three things say that something is settled, and they are different claims:

| Claim | Where it is recorded |
|---|---|
| It is part of the shared design | It is merged into `main` (ADR-0068) |
| This person agreed, about this exact version | An `Attestation` (ADR-0028) |
| The people designing it consider it settled | `Accepted` |

An absent state is never read as `Accepted`. An imported course would otherwise look approved by
someone. `Accepted` does not expire when the record is edited, as a sign-off does.

### 3. What ending does, and does not do

- **Moving** a unit is one commit with two changes: the old placement is marked ended and the new
  one is added.
- **Dropping** a unit marks the unit. Its placements are not touched. A link is passed over when it
  has ended or when either of its ends has, so clearing the mark puts the unit back where it was.
- **Nothing cascades.** A lesson used only in a module that has ended drops out of the course with
  it, and one also placed elsewhere stays there. Its questions remain in the bank.
- **A field that names an ended record is left as it is.** A question whose `assesses` names an
  ended topic is not changed or refused. The reads treat the topic as not there, and the impact read
  lists what still names it.
- **Writing an ended link again without the mark puts it in force.** Its identifier comes from its
  ends, so the write finds the same record, and a tool that places a lesson back in a module need not
  know that it was there before.

`Declined` on a declaration is not an ending. It says the unit considered the target and chose not
to address it (ADR-0077 decision 3). An ended declaration is one the unit no longer makes.

### 4. The hub leaves ended records out unless asked

| Read | Ended records |
|---|---|
| Unit content, coverage, alignment, the trace, the path read | Left out |
| The list route, for the classes of decision 1 and `TargetAlignment` | Left out, unless the request says `ended=include` or filters on the state itself |
| One record by its identifier; its history; the impact read | Returned, with the mark |

The default is the hub's because a tool reaches the graph only through it. If each tool had to
remember the mark, one that forgot would show a moved module in both courses.

The list route does not do this for a `Retired` question or an `Archived` objective, and that does
not change here (open question 2).

### 5. An export carries everything

An export holds ended records with their marks, in every profile. Without them a note about an ended
link would point at nothing, and the export would not reload. Whoever analyzes one has to read the
mark, and the export's documentation says so.

### 6. A note or a sign-off about an ended record says so

A note, a finding or a sign-off about an ended record is kept as written. The reads that report one
(the attestations read, and the trace when asked to include ended records) add that its subject has
ended, beside the staleness they already report. This is what `FragmentRemoved` does for a part of a
question (ADR-0028 decision 7).

### 7. Rules count what is in force

The order of a unit's contents (constraint 3 as ADR-0080 restates it) and the refusal of a unit that
contains itself look only at links in force. A lesson may take the position of one that has ended.
Putting a link back in force is a write like any other, so if its position has been taken since, it
is refused until it is given another.

### 8. Contract

Optional fields and two enums, in the dated entry and the revision of the release they are built
with. `ended` joins `branch`, `ref`, `count` and `skip` as a word the list route keeps for itself.

## Alternatives considered

- **A route that deletes links.** Readers would stay simple, and history would still hold the old
  link. Turned down for three reasons. The store refuses to delete a record another record names
  (check AC1), so a link someone had signed off could not be removed: a sign-off's subject is part of
  its identifier and cannot be pointed elsewhere. A workspace refuses a deletion on its way out and
  on its way in (`workspace/push.ts`, `workspace/merged.ts`), so one deletion on an instance would
  stop other people's updates until that was rebuilt. And it reverses ADR-0024 decision 5, where this
  record completes it.
- **Removal, with notes and sign-offs pointing at the record as it was at a commit.** Coherent, and
  close to how a Git commit leaves a file out. A note records no commit today, the store would no
  longer check those references, and workspaces would need the same rebuilding.
- **Leaving it open.** Moving a module between courses would become operator work, which is less than
  the schema allows today.
- **The objective's four states for everything** (`Draft`, `Active`, `Deprecated`, `Archived`).
  `Active` is documented as "in use by one or more Modules", which the graph already says, and not as
  "accepted".
- **`Ended` alone, with no draft or accepted.** Smaller. A branch shows what is not merged yet and not
  which parts of the merged design are still rough, so the two values were kept (Amos).
- **Rules that act on `Draft` and `Accepted`,** as a placement may not be `Approved` while its
  question is a draft (constraint 10). That rule guards what learners are given. No design written
  out so far asks for one on a unit or a topic.
- **One state on `DesignRecord`, for every class.** Uniform, and it would give questions, objectives
  and findings a second way to end.

## Open questions

1. **The classes still without a way to end:** needs, evidence, datasets, metrics, notes, and the
   links `PrerequisiteRecord`, `NeedEvidenceLink` and `ActivityItemLink`. *Recommendation:* add the
   field when a client needs it. It is an optional field, so waiting costs nothing. Held since
   2026-12-10 with question 5: if records are removed and not marked, this question goes away. One
   case has been seen since: a need the project chose not to pursue has nowhere to say so
   (`trial-encoding-round-seven.md`).
2. **Whether lists also leave out `Retired` questions and placements and `Archived` objectives.**
   Closed on 2026-12-09 by Amos's decision: no. Each carries its state in a field of its own, so the
   API returns them and a tool tells them apart. The recommendation was the same, for now: A retired question is still something a person looks up, and clients
   read those lists. The cost is a list that behaves differently by class.
3. **Whether a change of state makes a sign-off stale.** The attestations read compares the whole
   record, so marking a unit `Accepted` would make an expert's sign-off on it read `Stale`.
   *Closed on 2026-12-09 by Amos's decision, as recommended:* leave `state` out of the comparison for the classes of decision 1, since the
   state is not what the expert judged, and report an ending by decision 6.
4. **The names.** *Closed on 2026-12-09 by Amos's decision, as recommended:* `state`, as on the objective, with `DesignState` and `LinkState`.
   `status` is the word on questions, placements, findings and alignments; the schema already uses
   both.
5. **Whether a record may name a record as it was at another commit** (added 2026-12-10, Amos). A
   field would hold, in place of the record itself, a pointer to the commit where the named record
   was last found. A note, a design issue or a sign-off about a removed unit would then still point
   at something, and the unit could be left out of the next commit. Three records already carry
   `asOf`, the commit at which their subject was judged (ADR-0057); a note does not. What is not known:
   whether the store can hold such a reference without checking that its target exists at the head
   (it refuses to delete a record another names, check AC1), and what the reads, an export and a
   workspace do with one. *Recommendation:* find those out, with a lettered platform check, before the
   choice between the mark and removal is made. This question decides it.

   *Checked (2026-12-10, check BB, on 12.0.7 and 12.1.0-rc7; `docs/development-plan.md` §9).* The
   store can hold such a pointer, and the store's part of a removal works, with three limits:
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
6. **A removal says why** (added 2026-12-10, Amos). If a record is removed, that is, not carried into
   the next commit, the removal is refused without a design note giving the reason. The note's subject
   is the removed record, so it depends on question 5: it names the record as it last was. The message
   of the commit already holds a reason for every change (ADR-0025 decision 2), but as text that
   nothing can be asked of. *Recommendation:* make it a rule of the engine if removal is chosen, and
   decide then whether an ending under the mark should ask for the same.

   *Revised (2026-12-10, Amos).* The reason belongs to the change, so it is held on the removal
   commit, not by a note in the design: the head needs no note about a record it no longer holds, and
   the last commit holding the record cannot be written to. A removal is refused without a reason for
   each record the person named, and may name the finding that led to it. The hub writes the
   entries, refuses them from clients as it refuses its trailers, and carries them into a merge
   commit (the Direction under Status). A note on a record that stays, such as the parent a unit was
   taken out of, is the tool's to write.

## Verification

Under the mark, none run. Ending a record is a replace, which the store, a merge, a push and an update
already carry. The statements about deletion rest on checks AC1 to AC3 and on the two modules named
under Alternatives, read on 2026-12-08.

For removal (open question 5), check BB was run on 2026-12-10 on 12.0.7 and on 12.1.0-rc7: BB1 to
BB3 and BB7 to BB10 pass on both. BB4, BB5 and BB13 fail on both, BB11 and BB12 fail on 12.0.7 and
pass on rc7, and BB6 is information. Question 5 says what each means here.

Check BC, run the same day on both releases with the same results, takes BB13 by the kind of
reference and both ways round. A record naming the removed unit, merged into a `main` that removed
it, is refused for every kind (BC2, PASS). A removal merged into a `main` where such a record was
written meanwhile is refused for a required reference, a sign-off's included, and strips an
`Optional` or a `Set` reference without a conflict (BC1, FAIL). The merge route's own check is needed
for those two kinds alone, and the store's refusals (`instance_not_cardinality_one`,
`references_untyped_object`) are new codes for it to translate.

**Tests the build would add:** a unit moved and a unit dropped, each read through content, coverage,
the trace, a path and a list; a dropped unit put back where it was; a lesson in two units, one of them
ended; an ended link's position reused, and then the link put back; a sign-off about an ended link; an
export with ended records reloaded; a link ended on one branch and reordered on another, then merged;
a link ended in a workspace and pushed.

## Consequences

**Positive**

- A design can be rearranged. Moving a module, dropping a lesson and withdrawing a declaration are
  each an ordinary write.
- Why something was once there stays findable, with its notes, without searching old commits.
- A tool that ignores the mark still reads the current design.
- Topics and units can be held as drafts, as objectives can.

**Negative**

- Every read in the hub has to apply the rule, and one that forgets shows what has ended.
- Whoever reads an export has to apply it too.
- A list behaves one way for an ended unit and another for a retired question (open question 2).
- `Accepted` is a third way to say that something is settled, and it can disagree with the other two.

**Neutral**

- No record in the seed changes: an absent state is current.
- An ended record still counts toward the size of the store.

## Related

- ADR-0005 — the order of a unit's contents; annotated on acceptance
- ADR-0024 — tools change a status and delete nothing; amended on acceptance
- ADR-0025, ADR-0062 — history, and what only an operator does
- ADR-0028 — staleness, and a part that was removed
- ADR-0031 — exports
- ADR-0071 — an alignment's status
- ADR-0074 — the path read
- ADR-0076, ADR-0079 — alignment targets and coverage, built in the same release
- ADR-0077, ADR-0080, ADR-0082 — the classes this record marks, with the two that exist
- ADR-0084 — how the release they are built in is made
- `docs/armature-adr-review-2026-12-08.md` — question 5 and findings G2-16, G7-18, G1-24
