# ADR-0093: Design Decisions

> **In brief.** Designers make decisions all through a project: drop the pretest, use scenarios for
> Module 3's checks, keep the weekly structure the instructor asked for. Armature records why a record
> is as it is only in the commit that changed it, or in a free-text note. Neither can be linked to the
> evidence a decision rests on, revisited, or replaced by a later decision. Learning engineering teams
> keep such decisions in a tracker, the Learning Engineering Evidence and Decision (LEED) tracker,
> one row per decision. This record adds a small record for one decision, about the size of a row in
> such a tracker: the decision in a sentence, why, what it concerns, what it rests on, and the
> decision it replaces. It stores no status. Whether a decision is in force, proposed, declined or
> replaced, whether it was revisited and what it changed are read from other records and from the
> history. It turns ADR-0010's deferral of a structured decision type into a decision, with the
> published LEED corpus as the evidence that deferral waited for. Proposed on 14 December 2026, its
> five open questions answered the same day; a prototype comes before acceptance. Not built. (ADR stands
> for Architecture Decision Record.)

## Status

Proposed (2026-12-14), drafted by Claude at Amos's request, after he answered the questions of
`docs/ledger-plan.md` §12 that day. He set the direction: a decision is an Armature record of its own,
not text inside a note; it links to other records as references, "the more links, the better"; it
names the person responsible apart from whoever wrote it; it carries no influence codes, since those
are analysis of decisions, not part of them; and it is closer in size to a tracker's row than to an
ADR. His four questions of the same day shaped decisions 1 to 4, and he answered the draft's five open
questions that evening (§The five questions): `rationale` required, `responsible` as text, an outside
change recorded on the decision, anchoring left to tools, and a prototype before acceptance. Later that
evening he corrected the draft's reading of the tracker's revisit columns and chose how a revisit is
recorded: as a decision of its own (decision 4).

**Acceptance waits on a prototype.** Amos means to show the decision record to the authors of the LEED
tracker (Totino and Kessler) before it is accepted, and a draft alone will not show it well: a small
demonstration, or visuals at least. What the prototype is, what it must show and what would change this
record is §Verification, "The prototype". It follows the practice of ADR-0054, accepted after a spike
on a branch of its own, and ADR-0069, checked by one.

When accepted, it, each with a dated note on the record named:

- **supersedes ADR-0010's section** "DesignDecision structured type": the deferral becomes this record;
- **amends ADR-0012**: the reserved `relatesToDecision` is withdrawn (decision 8);
- **annotates ADR-0085**: one more class in its table of what a removal does (decision 5), and for a
  decision, what became of it is said by the records that came after it (decision 3);
- **annotates ADR-0025**: the `Decision:` trailer a client may put on a commit (decision 4).

## Context

**What exists.** Three places hold the reasons for a design today:

- **A commit's message** says why that change was made. It is the right place for the reason behind an
  edit ("reworded the stem for clarity") and stays so.
- **A `DesignNote`** (ADR-0012) holds free-text rationale about one or more records, with an optional
  category. It cannot say what the decision rests on except in its text, it cannot be replaced by a
  later decision except by another note saying so, and a note whose only subject is removed goes with
  it (ADR-0085).
- **The dedicated rationale fields** of some classes (`PrerequisiteRecord.rationale`,
  `LearningNeed.rationale`) hold a reason in a fixed slot.

**What was deferred.** ADR-0012 left a structured decision type for later, and ADR-0010 named it
`DesignDecision`, "the intended second layer when real usage patterns in `DesignNote.category`
indicate what structure is needed". The development plan's deferral gave a second trigger: "a
needs-analysis tool modeling the LEED tracker's columns" (`docs/development-plan.md` §6). Ledger is that
tool (`docs/ledger-plan.md`).

**The evidence that has arrived.** The usage the deferral waited for came from outside Armature.
Totino and Kessler (2025) coded 283 decisions recorded in LEED trackers across 18 projects at MIT,
2021 to 2024. What they show about the shape of a decision:

- Practitioners write a decision in a sentence, a justification, and the source of it (a person's goal,
  a platform, data, research), in their own words. The codes the paper uses were applied afterwards by
  its authors, who agreed only moderately on influences (κ = 0.42). So the text is the record, and the
  codes are analysis.
- Three quarters of the decisions were new, most made while a design was first taking shape: often
  about something not built yet.
- Revisions came mostly in projects that ran several cycles, and were prompted far more by stakeholders
  and platforms than by data. A revision is recorded against the decision it revises.
- Half the decisions influenced by data cited no data source, because the data was still to be
  collected. In one CIF (Canvas Innovation Fund) project the team recorded the alternatives considered,
  which the instructor meant to use "as entry points to future iteration".
- The person who wrote a decision down was often not the one who made it.

**The size it should be.** An ADR is a considered argument: context, decision, alternatives,
consequences, kept for good. A tracker's row is a log entry written in seconds during the work. A
decision record that asked for an ADR's sections would not be kept up; the paper's one external project
logged five decisions at the start and nothing after. So the record's required part is a row, and what
an ADR adds is optional.

**What changed since the deferral.** ADR-0028 gave a person's endorsement of a record as a claimless
attestation, and the development plan settled on it as the way a person accepts what an agent proposed
(§6, "AI provenance beyond `createdBy`"). ADR-0083 gave a design issue `addressedBy`, a set of design
records that answered it. ADR-0085 separated ending a record by correction (it is removed) from ending
it by decision (it stays).

## Decision

### 1. A class of its own: `DesignDecision`

A `DesignDecision` is one decision about the design: an artifact (ADR-0027), under `ArmatureDocument`,
beside `DesignNote` and `DesignIssue`. It does not inherit from `DesignNote`.

**The name.** *Design decision*, not *LEED record*:

- *Record* is taken. A design record is any artifact or relationship (`DesignRecord`, ADR-0017), so
  "a LEED record" would read as "a design record from LEED".
- LEED is a tracker and a practice that MIT's learning engineering group named. The class has to serve
  tools that never mention LEED: Ledger is the first, the MCP server's proposals (`propose_decision`)
  and a review tool's resolutions are the second and third (the two-client rule, Development Principle
  6). LEED stays the name of Ledger's import and export format.
- It completes a family: a *design note* says something about a record, a *design issue* says
  something is wrong with one (ADR-0086), a *design decision* says what was chosen and why.
- ADR-0010 and ADR-0012 reserved the name.

**Not a subclass of `DesignNote`.** A subclass is accepted wherever its parent is named (constraint 0),
so a tool reading notes would meet decisions as notes. Its `subject` would carry the note's removal rule
(ADR-0085), which decision 5 changes for decisions. And it would inherit `DesignNoteCategory`, which
decision 7 leaves out. ADR-0012 planned a pointer between the two, not inheritance. The two classes share
field names on purpose (`rationale`, `subject`), so a tool reads both alike.

### 2. Its fields

| Field | Type | Holds | A tracker's column |
|---|---|---|---|
| `label` (inherited) | `xsd:string` | The decision, in one sentence | Design Decision (A) |
| `rationale` | `xsd:string` | Why, in the author's words: the justification, and the influences as the author sees them | Justification (C) |
| `subject` | `Set<DesignRecord>`, at least one | What the decision concerns; for a revisit, the decision revisited among them | (none; the anchor a row lacks) |
| `basedOn` | `Set<DesignRecord>` | The records it rests on: evidence, datasets, metrics, design issues, earlier decisions it builds on | Influence or Source (B), where it is a record; Source, i.e. data collected (E), on the revisit (decision 4) |
| `source` | `Optional<xsd:string>` | What it rests on that is no record: "the director's goal", "Canvas's new home page" | Influence or Source of Decision (B), as text |
| `alternatives` | `Optional<xsd:string>` | What else was considered, with pros and cons | (CIF project 2's pros and cons) |
| `decidedAt` | `Optional<xsd:dateTime>` | When it was decided, where that differs from when it was written | A date column, where a team added one |
| `responsible` | `Optional<xsd:string>` | Who is responsible for it, in words ("the course instructor", "the design team"), where that is not the author | (the paper's limitation: who decided) |
| `supersedes` | `Set<DesignDecision>` | The decisions this one replaces | Revisited Decision? (D) and Resulted in Iteration? (F), read from the revisit (decision 4) |
| `description` (inherited) | `Optional<xsd:string>` | More context, where a decision needs an ADR's length | |
| `externalRefs`, `attachments` (inherited) | | The tracker row it came from; the source document by hash; what was changed outside the graph (decision 4) | |
| `createdBy` (inherited) | `Optional<User>` | Who wrote it, filled by the hub | |

The key is random: the tool supplies the identifier (ADR-0024; `docs/schema-guide.md`), as Ledger plans
(`DesignDecision/ledger-<ulid>` for a capture, a deterministic one per tracker row for an import). The
required part is three fields: the decision, why, and what it concerns. `rationale` is required because a
decision without a reason is what a commit message already holds (question 1).

`responsible` is text, not a reference to a `User` (question 2). Many people take part in a decision who
have no need of an identity in the graph: an instructor, a department chair, a former student on the
team. A reference would make each of them a registration an administrator governs, for one line of
attribution. The author, who does have one, is `createdBy`.

```json
{
  "@type": "Class",
  "@id": "DesignDecision",
  "@inherits": "ArmatureDocument",
  "@key": { "@type": "Random" },
  "@metadata": { "armature": { "category": "artifact" } },
  "rationale": "xsd:string",
  "subject": { "@type": "Set", "@class": "DesignRecord", "@min_cardinality": 1 },
  "basedOn": { "@type": "Set", "@class": "DesignRecord" },
  "source": { "@type": "Optional", "@class": "xsd:string" },
  "alternatives": { "@type": "Optional", "@class": "xsd:string" },
  "decidedAt": { "@type": "Optional", "@class": "xsd:dateTime" },
  "responsible": { "@type": "Optional", "@class": "xsd:string" },
  "supersedes": { "@type": "Set", "@class": "DesignDecision" }
}
```

`subject` and `basedOn` are sets, not junctions: a link carries no property of its own (ADR-0003). If
a tool needs to say how strongly a decision rests on a piece of evidence, a junction like
`NeedEvidenceLink` replaces `basedOn` then.

### 3. No status field: where a decision stands is a read

A decision stands in one of four ways, each read from records that exist for their own reasons:

| Where it stands | Read from |
|---|---|
| **In force** | Written by a person, or endorsed by one; not declined; named by no later decision's `supersedes` |
| **Proposed** | Written by an agent (ADR-0067), with no person's endorsement yet |
| **Declined** | Written by an agent, and a person's claimless attestation of it is `Declined` (ADR-0028) |
| **Superseded** | Named in the `supersedes` of a later decision on the same branch |

**Accepted unless proposed.** A tracker records decisions made: the paper coded only decisions where "the
decision was written down, had some justification, and was part of the project work". A decision a person writes is in
force when written. Proposing is what an agent does: its writes reach a remote only through a person's
workspace (ADR-0067 decision 10), and a person accepts or declines by an endorsement (ADR-0028), the
way the development plan settled for every agent proposal. A branch already says "proposed for `main`"
for any record, decisions included, until a maintainer merges it.

**No "rejected" for a person's own decision.** A decision someone makes and later reverses is not
rejected; it is revisited. The reversal is a decision with its own reasons ("pretests are no longer
possible under the new approach to assessment"), which supersedes the first. *Declined* applies only to
a proposal a person did not accept. A declined proposal keeps its `subject` and `basedOn`: they say what
it would have concerned and why, and it stays readable as something considered and turned down, like an
alternative. The reads that answer "why is this record like this?" list the decisions in force, and the
others apart. A proposal written in error, rather than considered and declined, is removed by correction
(ADR-0085).

**Superseded is computed, not stored.** Storing it would mean editing the earlier decision each time a
later one names it: a derived value (ADR-0056). As with ADRs, the later record points back, and the
earlier one is left as it was. A superseded decision keeps its `subject` too: it is part of the history
of why the record is as it is.

**ADR-0085's rule, read for decisions.** ADR-0085 says a decision that ends "stays and its own class
says what became of it". For a design decision, what became of it is said by records of the same class
(the decision that superseded it) or by an attestation, not by a field on it. Decision 3 keeps the first
half of the rule and reads the second this way; the note on ADR-0085 says so.

### 4. A revisit is a decision; "revisited" and "resulted in iteration" are reads

*Revised 2026-12-14 (Amos):* the first draft read "revisited, and kept" as an attestation and "resulted
in change" as the commits that carry a decision out. That misread the tracker. Its last three columns
record one step: the team looks at a decision again (column D), with what has come in since (column E,
"Source (i.e., data collected)"), asks whether it was the right decision, on the right source, for the
right reason, and decides what to change in the next iteration of the learning experience (column F).
Totino & Kessler (2024) put the three in one sentence about revisiting, under the heading "Decisions
become entry points to iteration, supported by new evidence".

**A revisit ends in a decision of its own.** Its `subject` includes the decision looked at, beside
whatever design records the tool adds; its `basedOn` names the evidence looked at, where that is a record,
and its `source` says the rest; its `rationale` says what the review found against the three questions;
its `label` says what was decided. That is one of three things, and the last two can come together:

- **Keep it** ("Keep the second round: enrollment from the target departments rose"). It supersedes
  nothing.
- **Revise it.** It supersedes the decision looked at, which is then *Superseded* (decision 3).
- **Iterate:** something new to change in the learning experience. The decision looked at stays in force,
  and the new one builds on it.

A decision can be revisited any number of times, each revisit with its own date, evidence and finding.
Revisits made together, in a review meeting, can be written in one commit; nothing in the record groups
them further.

**The tracker's columns are then reads:**

- **Revisited (D):** the later decisions whose `subject` names it, each a revisit. When: that decision's
  `decidedAt`, or its commit.
- **The source of the revisit (E):** that decision's `basedOn` and `source`. Written when the decision is
  made, column E is often a plan to measure instead (the 2024 paper: "what further evidence needs to be
  collected"); this record holds the plan in the decision's text, and the data, once it is a record, in
  the revisit's `basedOn`.
- **Resulted in iteration (F):** the revisit decision, if it supersedes the earlier one or is carried
  out. A keep decision, which supersedes nothing and is carried out by nothing, answers "no".

**Carried out by.** Whether a decision, a revisit included, was carried out is read from the commits that
do it. A client marks such a commit with a trailer in its message, `Decision: DesignDecision/<id>`, one
per decision it carries out; a decision written in the same commit as the change it decides is marked by
being there. The read lists those commits and what they touched. It never infers a change from edits to
the decision's subjects after it: those are shown apart, as "changed since", since an edit near a
decision is not necessarily its result.

An `Affirmed` attestation stays what decision 3 makes it, a person's endorsement of a proposal. Agreeing
with a decision is not revisiting it, which takes evidence and a finding.

**A change made outside the graph** (in a learning management system, or a course built in an authoring
tool) leaves no commit here. The decision then carries what was changed, as an `externalRefs` entry (the
course or page in the other system) or an `Attachment` (the delivered build, by hash and revision;
ADR-0030), and the read counts that as carrying it out (question 3). How a tool fills it is the tool's
question. One way: an Armature tool that updates an attachment, which is a commit in the graph (a new
`contentHash` on a record), asks whether the change carries out a decision, and marks its commit with the
`Decision:` trailer, or offers to record one. That would make an outside change visible at the moment
it comes back into the graph.

### 5. What a removal does to a decision

ADR-0085's table gains three rows:

| Field | Kind | On removal of what it names |
|---|---|---|
| `DesignDecision.subject` | `Set`, at least one | **Rewritten** while it names another record; **refused** when it was the last, unless the decision is named for removal too |
| `DesignDecision.basedOn`, `DesignDecision.supersedes` | `Set` | Rewritten |
| Removing a decision named in another's `supersedes` | | Rewritten: the later decision no longer says what it replaced |

A note whose only subject is removed is taken with it; a decision never is. Removing what a decision
alone concerns asks the person to choose: remove the decision as well, as a correction, or give it
another subject first, because it should outlive what it changed. A tool keeps that choice rare by
anchoring each decision to its design's top unit as well (ADR-0080), as Ledger plans
(`docs/ledger-plan.md` §3.2); the hub does not require it (question 4).

### 6. One rule the store cannot hold

- **36. `supersedes` has no cycle.** A decision does not supersede itself, or a decision that supersedes
  it, directly or through others (422 `supersedes_cycle`). Without the rule "in force" has no answer.

Constraint 0 already checks that `subject`, `basedOn` and `supersedes` name records of the right class.
`responsible` is text, so neither ADR-0021's guard nor the export's pseudonymous profile reaches it: a
name written there leaves in every export, as a name written in `rationale` does today (§Consequences).

### 7. No codes and no categories

A decision carries no influence codes, no decision type and no category. The paper's codes (Data,
Research, Experience, Requirements, technology affordance and constraint, Context; New, Revision,
Maintain) are analysis that its authors applied to practitioners' text, and the text holds what they
coded. `DesignNoteCategory`, whose values are kinds of decision, is not reused either. This is ADR-0010's
path: text first, then a field beside it when real use shows a recurring structure. Ledger's records are
where that use will show.

### 8. A note about a decision names it

ADR-0012 reserved `relatesToDecision` on `DesignNote` for a note's pointer to a decision. It is
withdrawn: a decision is a design record, so a note about one names it in its `subject`, as for any
record. Nothing reads the reservation; it is a comment in `schema/schema.json`.

### 9. Additive

The class is new and changes no other class. Clients that do not know it are unaffected. It is a
client revision (`docs/client-changes.md`), and a hub that serves it reads a store whose schema has it
(platform check BE, ADR-0090).

## Alternatives considered

**The name.**
- *`LeedRecord`.* Names the practice Ledger serves. But "record" means any design record here, and a
  class named after one institution's tracker would tie the schema to it.
- *`Decision`.* Shorter. But merge requests record a decision already (`MergeRequest.decidedAt`,
  constraint 33), and the family's names begin with *design*.
- **Chosen: `DesignDecision`.**

**Where a decision lives.**
- *Trailers at the end of a `DesignNote`'s rationale* (the Ledger plan's first draft). No schema change.
  But links in text are not checked, are not rewritten on a removal, and cannot be named by a design
  issue's `addressedBy`. Not chosen (Amos, 2026-12-14).
- *New fields on `DesignNote`.* One class. But every remark would carry fields only decisions use, and
  the removal rule for notes would fit decisions badly.
- *A subclass of `DesignNote`.* Shares its fields. Decision 1 gives the reasons against.
- **Chosen: a class of its own**, beside the note.

**Status.**
- *A stored status: proposed, accepted, superseded, rejected* (Amos's first thought, 2026-12-14). Easy to
  read and to filter. But "superseded" duplicates the later decision's pointer and goes stale when that
  decision is removed, "proposed" and "accepted" duplicate who wrote it and who endorsed it, and
  "rejected" has no meaning for a decision a person made (decision 3).
- *A stored status for proposals only.* Narrower, and still a copy of the endorsement.
- **Chosen: none stored**, every state a read.

**Revisions.**
- *Edit the decision in place,* as a tracker's row is filled in. The history keeps every version. But
  "what did we decide then?" becomes a history read, and the reason for the change has no record.
- *Enforce that a decision is never edited,* as an accepted ADR is. Faithful to ADRs. But triage adds
  `subject`, `basedOn` and `alternatives` after a quick capture (the Ledger plan's §5.4), and typos get
  fixed. Not enforced: a change of mind is a new decision by convention, and an edit is a commit like any
  other.
- **Chosen: supersede for a change of mind, edit for completion.**

**Who is responsible.**
- *A reference to a `User`* (the first draft). Checked, pseudonymized in exports, and the same person
  across decisions. But every instructor or stakeholder named would need a registration on the instance.
  Not chosen (Amos, 2026-12-14).
- *A role from the paper's codebook* (SME, designer, technical expert, learner). Matches the paper and
  names no one. But it is analysis, which decision 7 leaves out, and "the instructor" says the same in
  words.
- **Chosen: text.**

**Accepting without a prototype.** The record is short and the class additive. But the people whose
practice it carries would see a schema, not a tool, and their reading is what acceptance waits for. Not
chosen (Amos, 2026-12-14).

**`supersedes` as `Optional`.** One decision replacing one. But a revision can fold two earlier decisions
into one, and a set costs nothing more.

**`concerns` in place of `subject`.** The Ledger plan's first sketch. More precise. But `DesignNote`,
`DesignIssue` and `Diagnosis` say `subject`, and tools read them alike.

**A part of a record (`fragmentId`), as notes and issues have.** A decision about one option of a
question could name the option. But constraint 16 needs exactly one subject, which the anchoring a tool
adds (decision 5) breaks. Left out: the text says which part, and a later record adds it if a tool needs
it.

**How a revisit is recorded** (Amos, 2026-12-14).
- *An `Affirmed` attestation if kept, a superseding decision if changed, a note for why* (the first
  draft). No new record. But one step takes three kinds of record, and the case the 2024 paper shows
  (Fig. 5: the decision kept, something new done next) has no place.
- *A review record of its own* (`DecisionReview`: the decisions reviewed, the evidence, the findings, the
  date), the decisions it leads to pointing back to it. One review can cover ten decisions. But it is a
  second class before any evidence asks for one, and most revisits would take two records. The path if
  reviews of many decisions at once prove common.
- **Chosen: a revisit is a decision**, as the MIT trackers recorded one: the 2025 paper coded 67 rows as
  *Revision* and 5 as *Maintain*, each a row of its own.

**"Carried out" inferred from edits to the subjects after the decision.** No trailer needed. But
an edit near a decision is not its result; shown as "changed since", never as the answer.

## The five questions

Asked by the draft and answered by Amos on 2026-12-14.

1. **Is `rationale` required?** *Recommended: yes.* **Answered: yes**, "otherwise it should be a commit
   message". A capture of one line cannot be saved until it says why; Ledger keeps a draft on the
   person's machine until it does.
2. **Who can be `responsible`?** *Recommended: a `User` only.* **Answered: text.** Many people take part
   in decisions who have no need of an identity in the graph (decision 2).
3. **A change made outside the graph.** *Recommended: an `externalRefs` entry or an `Attachment` on the
   decision for what was delivered.* **Answered: as recommended;** how a tool fills it is a separate
   question. Amos's suggestion, that a change to an attachment could prompt a decision, is in decision 4.
4. **Must a decision name a unit?** *Recommended: leave it to tools.* **Answered: as recommended.**
5. **When to build it.** *Recommended: after Totino and Kessler have seen it, then on its own, before the
   breaking release.* **Answered: a prototype first.** A draft alone will not show the record to them; a
   small demonstration, or visuals at least, comes before acceptance (§Verification). When to build the
   class follows acceptance.

## Verification

### The prototype

Before acceptance, a prototype to show Totino and Kessler. It is a spike, built to decide, not to keep:
on a branch of its own (`spike/adr-0093-design-decision`), as ADR-0054's was. No schema change from it
merges until this record is accepted. What it
shows, in the order a reader meets it:

- **A tracker row becomes a record.** One of the paper's tracker layouts (its Figs. 2 to 4), or a row of
  the suggested columns, mapped to a decision: the sentence, the justification, the source, the date.
- **The record linked into a design.** A decision on the seed's design, its `subject` an objective and a
  module, its `basedOn` a piece of evidence, shown in the graph with the records it touches.
- **A revision.** A second decision that supersedes the first, and the two read as a chain: what was
  decided, what changed it, when.
- **The reads.** For one record, "why is this like this?": the decisions in force about it, the earlier
  ones apart. For one decision, the revisit columns filled from its revisits, two of them.
- **The way back.** The same decisions exported as tracker rows, revisit columns included.

**Its form,** smallest first: a demonstration of those five, a page with no store behind it that imports
the trackers of the two papers' figures into this record's shape and exports them back
(`docs/ledger-plan.md` §14); then, if it leaves questions, a working prototype on the spike branch, with
the class added to a scratch store and a small import. Which is enough is Amos's call after the
demonstration. The letters in decision 2's table are the suggested columns of Totino & Kessler (2024),
Fig. 2. The demonstration also runs a revisiting round, with sample data that arrives after a decision
is made, so the reader revisits a decision twice (decision 4).

**What would change this record.** The prototype tests the shape, not the code. What would send it back
to Proposed with changes: a field the authors expect a decision to have and this one lacks, or one they
see no use for; a reading of *source* or of the revisit columns that differs from decision 2 or 4 (Amos's
reading, put to them as a question); a reason to keep
a decision's influences as codes after all (decision 7). Their answers go in a dated note here.

### Before acceptance

**Platform check BF** (to be written and run before acceptance): no class in the schema yet names its own
class in a field. BF checks that the store takes a `Set` of a class's own kind (`supersedes`), checks
existence on it as on any reference (check L), and reports a record named in a sibling's `supersedes` as
referenced, the same way ADR-0085's removal plan finds what names a record.

To be shown by tests when built:

- A decision written with its three required fields, read back whole; without `rationale` or without a
  `subject`, 400.
- `supersedes` naming the decision itself, or one that supersedes it, is 422 `supersedes_cycle`; a chain
  of three without a cycle passes.
- `subject`, `basedOn` or `supersedes` naming a `User`, or `supersedes` naming a `DesignNote`, is 422 by
  constraint 0.
- A decision whose change was made elsewhere, carrying an `externalRefs` entry or an `Attachment`,
  passes constraint 18's check on the attachment as any record does.
- With ADR-0085 built: removing a decision's only subject is refused unless the decision is named; with a
  second subject it is rewritten; removing a superseded decision rewrites the later one's `supersedes`.

The reads of decision 3 and 4 belong to the tools that need them (Ledger, the MCP server) until a second
tool asks for one in the hub.

## Consequences

**Positive.**

- A decision can be linked to what it concerns and what it rests on, and those links are checked, kept
  through removals, and followed by reads such as trace and impact.
- A design issue can name the decision that answered it (`addressedBy`, ADR-0083).
- A decision carried out outside the graph still has a result on record, the build or page it changed.
- A change of mind leaves both decisions and the link between them; the history of a design's reasons
  can be read without the commit log.
- A decision can be revisited any number of times, each revisit with its own date, evidence and finding,
  and a tool can see which decisions have never been revisited.
- Ledger can import a tracker's rows as records and export them back with the revisit columns filled
  from the graph.
- The record stays small: three fields at the moment of capture.

**Negative.**

- One more artifact class, with one rule and three rows in ADR-0085's table.
- A revisit that changes nothing still writes a record ("keep it, because...").
- `responsible` is free text, so the pseudonymous and institutional exports do not replace the names in
  it, as they do not in `rationale`. An export for research that needs no names reads these fields too.
- Where a decision stands takes a read of other records (its supersessors, its endorsements), not a
  field; a tool listing decisions in force does more work than a filter.
- Without codes or categories, a question such as "which decisions rested on data?" is answered by
  reading text, until a field earns its place.
- The step ADR-0010 meant to take on Armature's own usage is taken on another institution's corpus, which
  was recorded by practitioners of one method (learning engineering) at one university.

**To build, when accepted.** The class in `schema/schema.json` with its documentation; types, schemas and
the appendix generated; constraint 36 in `invariants/` with a failing and a passing test;
platform check BF; the notes on ADR-0010, ADR-0012, ADR-0025 and ADR-0085; a client revision in
`docs/client-changes.md`; the term in `@armature/vocabulary`; `docs/schema-guide.md`, `docs/api.md` and
`docs/how-armature-works.md`; the Ledger plan rewritten on the class.

## Related

- ADR-0003 (set or junction), ADR-0010 (the deferral this replaces), ADR-0012 (`DesignNote`), ADR-0017
  (`DesignRecord`), ADR-0021 (no per-person filters), ADR-0024 (client identifiers), ADR-0025 (commit
  trailers), ADR-0028 (endorsement), ADR-0056 (nothing derived stored), ADR-0067 (agents), ADR-0080
  (units), ADR-0083 (`addressedBy`), ADR-0085 (removal), ADR-0086 (`DesignIssue`), ADR-0090 (platform
  check BE).
- `docs/ledger-plan.md`: the first tool, and §12, Amos's answers of 2026-12-14.
- `docs/research/adr-candidates.md`, candidate ADR-0049 (rationale capture conventions), which this takes
  up in part.
- Totino, L. & Kessler, A. (2025). Exploring learning engineering design decision tracking: Emergent
  themes from practitioners' work. *TechTrends* 69(4), 816–831. doi:10.1007/s11528-025-01076-y.
