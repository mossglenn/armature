# ADR-0093: Design Decisions

> **In brief.** Designers make decisions all through a project: drop the pretest, use scenarios for
> Module 3's checks, send a second round of email to the departments most likely to enroll. Armature
> records why a record is as it is only in the commit that changed it, or in a free-text note. Neither
> can be linked to the evidence a decision rests on, looked at again, or replaced by a later decision.
> Learning engineering teams keep such decisions in a tracker, the Learning Engineering Evidence and
> Decision (LEED) tracker, one row per decision. This record adds two classes. A *design decision* is
> one decision, about the size of a row in such a tracker: the decision in a sentence, why, what it
> rests on, what evidence will show whether it worked, and, where there are records for them, what it
> is about, what it changed, and the earlier decisions it looks at again or replaces. A *decision log*
> holds a project's decisions, as a tracker does, so a decision about something the graph has no
> record of still has a home. Neither stores a status. Whether a decision is in force or superseded,
> whether it was revisited, and whether an agent's proposal was accepted are reads. It turns
> ADR-0010's deferral of a structured decision type into a decision, with the published LEED corpus as
> the evidence that deferral waited for. Proposed on 14 December 2026 and revised the next day after a
> review; a prototype comes before acceptance. Not built. (ADR stands for Architecture Decision
> Record.)

## Status

Proposed (2026-12-14), drafted by Claude at Amos's request, after he answered the questions of
`docs/ledger-plan.md` §12 that day. He set the direction: a decision is an Armature record of its own,
not text inside a note; it links to other records as references, "the more links, the better"; it
names the person responsible apart from whoever wrote it; it carries no influence codes, since those
are analysis of decisions, not part of them; and it is closer in size to a tracker's row than to an
ADR. That evening he corrected the draft's reading of the tracker's revisit columns: a revisit is a
decision of its own.

**Revised 2026-12-15,** after a review of this record and the plan
(`docs/ledger-and-adr-0093-review-2026-12-15.md`, whose identifiers are cited here) and Amos's
decisions in conversation that day. What changed:

- **A decision log** (decision 10). The first draft required every decision to name a design record,
  and left tools to anchor a decision about nothing in the graph to a unit. Amos: a tracker's
  decisions are not all about design artifacts, so a decision belongs to a log, and its links to
  design records are optional.
- **Revisiting and replacing are two links** (decision 4): `revisits`, about the process, and
  `supersedes`, about what is in force. The first draft said a revisit by naming the earlier decision
  in `subject`.
- **`resultedIn`** (decision 4), the records created or changed because of a decision, replaces
  "carried out by" and its commit trailer, which a merge dropped (R1-02, R2-01).
- **`evidenceNeeded`, `asOf` and `decidedOn`** (decision 2); `fragmentId`; `responsible` asked for as
  a role.
- **Where a decision stands is defined in an order,** and is a read the hub gives (decision 3).
- **Three statements about the source are corrected** (§Context; L-01).

**Acceptance waits on a prototype.** Amos means to show the decision record to the authors of the LEED
tracker (Totino and Kessler) before it is accepted, and a draft alone will not show it well.
§Verification, "The prototype", says what it is and what would change this record. It follows the
practice of ADR-0054, accepted after a spike on a branch of its own, and ADR-0069, checked by one.

When accepted, it, each with a dated note on the record named:

- **supersedes ADR-0010's section** "DesignDecision structured type": the deferral becomes this record;
- **amends ADR-0012**, and annotates ADR-0020: the reserved `relatesToDecision` is withdrawn
  (decision 8), and a note is said apart from a decision (decision 1);
- **amends ADR-0085**: a decision that ends keeps no state of its own class, and its table gains the
  rows of decision 5;
- **annotates ADR-0057** (`asOf` on a fifth class), **ADR-0028** (a claimless attestation as the
  acceptance of an agent's decision), **ADR-0083** (where an issue's answer is read from),
  **ADR-0021** (a text field that names a person) and **ADR-0031** (what the pseudonymous profile
  keeps about an author).

The note the first draft owed ADR-0025 is not owed: there is no commit trailer.

## Context

**What exists.** Three places hold the reasons for a design today:

- **A commit's message** says why that change was made. It is the right place for the reason behind an
  edit ("reworded the stem for clarity") and stays so.
- **A `DesignNote`** (ADR-0012) holds free-text rationale about one or more records, with an optional
  category. It cannot say what a decision rests on except in its text, it cannot be replaced by a
  later decision except by another note saying so, and a note whose only subject is removed goes with
  it (ADR-0085).
- **The dedicated rationale fields** of some classes (`PrerequisiteRecord.rationale`,
  `LearningNeed.rationale`) hold a reason in a fixed slot.

**What was deferred.** ADR-0012 left a structured decision type for later, and ADR-0010 named it
`DesignDecision`, "the intended second layer when real usage patterns in `DesignNote.category`
indicate what structure is needed". The development plan's deferral gave a second trigger: "a
needs-analysis tool modeling the LEED tracker's columns" (`docs/development-plan.md` §6). Ledger is that
tool (`docs/ledger-plan.md`).

**The tracker.** Totino and Kessler (2024) describe it and suggest six columns in two groups (their
Fig. 2); there is no template, and every team in the papers' figures used a layout of its own.

| Column | Heading | Written |
|---|---|---|
| A | Design Decision | when deciding: "Decisions that get enacted in a design are recorded" |
| B | Influence or Source of Decision | when deciding |
| C | Justification | when deciding |
| D | Revisited Decision? | at a revisit |
| E | Source (i.e., data collected) | at a revisit; and as a plan, when deciding |
| F | Resulted in Iteration? | at a revisit |

Column E faces both ways. With a justification written down, "it is easier to know what further
evidence needs to be collected from the implementation to understand whether the solution is effective
for learning (Figure 2, Column E)". And teams "revisit the tracker on an ongoing basis as teams examine
what worked and has not worked in a design (Figure 2, Column D), refer back to why a design element was
implemented in the first place (Figure 2, Column C), and iterate while keeping the learners' needs at
the forefront (Figure 2, Column F)". The one printed example of a revisit (2024, Fig. 5) fills D with
the occasion ("Yes - prep for 2nd round of enrollment strategy implementation"), E with a data source,
and F with a sentence saying what happens next ("Now start pulling TA assignment data before, during,
and after semester to watch for dept trends").

**What a tracker holds.** Decisions "of varying 'grain size' from overall strategy to specific content
choices" (2024). Fig. 5's tracker recorded "decisions about the enrollment strategy for the optional
training and decisions about the actual training experience", and the paper's word for it is the one
this record takes: the tracker "can maintain a log of such decisions". Neither paper counts how many
decisions concern a design artifact. Some do not, and for those the graph has nothing to point at.

**The evidence that has arrived.** Totino and Kessler (2025) coded 283 decisions recorded in LEED
trackers across 18 projects at MIT, 2021 to 2024, each project keeping its own. What they show about the shape
of a decision:

- Practitioners write a decision in a sentence, a justification, and the source of it (a person's goal,
  a platform, data, research), in their own words. The codes the paper uses were applied afterwards by
  its authors, who agreed only moderately on influences (κ = 0.42). So the text is the record, and the
  codes are analysis.
- Three quarters of the decisions were new (211), most made while a design was first taking shape:
  often about something not built yet.
- 67 were coded *Revision*, "Change to something previously decided; change to existing things", and
  57 of those came from three of the four internal projects, which ran several cycles. The source
  records *that* a row revises something. It does not always record *what*: in one layout the change
  sits on the decision's own row (2025, Fig. 3), and in another a revision is a row of its own that
  names no earlier row (2025, Fig. 4). The source does not model how decisions replace one another
  over time; that part of this record is Armature's.
- 5 were coded *Maintain*, "Keeping a decision made prior to the current design project": a decision
  carried over from before the project, not a revisit of one made in it.
- 14 of the 27 decisions coded *Data* cited a data source; the others were often a plan to collect.
  In one CIF (Canvas Innovation Fund) project the team recorded the alternatives considered, which the
  instructor meant to use "as entry points to future iteration".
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

**Names.** This record is written on the schema as built: a design issue is `DesignFinding` until the
breaking release renames it (ADR-0086), and the containers are `Course`, `Module` and `Lesson` until
they become `Unit` (ADR-0080). It is meant to be built before that release (§Consequences).

## Decision

### 1. Two classes: `DesignDecision` and `DecisionLog`

A `DesignDecision` is one decision about a project's design: an artifact (ADR-0027), under
`ArmatureDocument`, beside `DesignNote` and `DesignFinding`. It does not inherit from `DesignNote`. A
`DecisionLog` holds the decisions of one project (decision 10).

**A decision is a design record by class and is placed nowhere by rule.** Being under `DesignRecord`
is what lets a person endorse an agent's decision (ADR-0028), a note be written about one, and an issue
name the decision that answered it (ADR-0083). What it does not have is a required link to a design
artifact. Its home is its log. In the Design Graph it is commentary, as a note and an issue are, drawn
beside the records it names where it names any.

**A note and a decision.** A note is a remark about a record: context, a caution, an explanation. A
decision is a choice someone is responsible for, with a reason, that can be looked at again and
replaced. The schema's documentation of `DesignNote`, which says a note "Captures design decisions
that fall outside the predefined rationale fields", changes with this class. Existing notes are not
converted.

**The name.** *Design decision*, not *LEED record*:

- *Record* is taken. A design record is any artifact or relationship (`DesignRecord`, ADR-0017), so
  "a LEED record" would read as "a design record from LEED".
- LEED is a tracker and a practice that MIT's learning engineering group named. The class has to serve
  tools that never mention LEED. Ledger is the first. The second (the two-client rule, Development
  Principle 6) is the Model Context Protocol (MCP) server's proposals, once `propose_decision` is in
  that tool's plan, which it is not yet (R4-06); the A4L bridge's refinement step is another candidate.
  LEED stays the name of Ledger's import and export format.
- It completes a family: a *design note* says something about a record, a *design issue* says
  something is wrong with one (ADR-0086), a *design decision* says what was chosen and why.
- ADR-0010 and ADR-0012 reserved the name.

**Not a subclass of `DesignNote`.** A subclass is accepted wherever its parent is named (constraint 0),
so a tool reading notes would meet decisions as notes. Its `subject` would carry the note's removal rule
(ADR-0085), which decision 5 changes for decisions. And it would inherit `DesignNoteCategory`, which
decision 7 leaves out. The classes share field names on purpose (`rationale`, `subject`, `fragmentId`),
so a tool reads them alike.

### 2. The decision's fields

| Field | Type | Holds | A tracker's column |
|---|---|---|---|
| `label` (inherited) | `xsd:string` | The decision, in one sentence | Design Decision (A); for a revisit, what it decided (F) |
| `rationale` | `xsd:string` | Why, in the author's words; for a revisit, its occasion and what the review found | Justification (C) |
| `log` | `DecisionLog` | The log it belongs to | (the tracker itself) |
| `subject` | `Set<DesignRecord>` | What it is about, said when deciding | (none; a link a row lacks) |
| `fragmentId` | `Optional<xsd:string>` | One part of an assessment item, when `subject` names exactly that item | |
| `basedOn` | `Set<DesignRecord>` | The records it rests on: evidence, datasets, metrics, design issues, earlier decisions it builds on | Influence or Source (B), where it is a record; Source (E), on a revisit |
| `source` | `Optional<xsd:string>` | What it rests on that is no record: "the director's goal", "Canvas's new home page" | Influence or Source (B), and Source (E) on a revisit, as text |
| `evidenceNeeded` | `Optional<xsd:string>` | What to collect to know whether it worked | Source, i.e. data collected (E), when deciding |
| `alternatives` | `Optional<xsd:string>` | What else was considered, with pros and cons | (CIF project 2's pros and cons) |
| `resultedIn` | `Set<DesignRecord>` | The records created or changed because of it, said after acting | Resulted in Iteration? (F), where the result is a record |
| `revisits` | `Set<DesignDecision>` | The earlier decisions this one looks at again | Revisited Decision? (D), read from the later decision |
| `supersedes` | `Set<DesignDecision>` | The earlier decisions this one replaces | (none; Armature's) |
| `decidedOn` | `Optional<xsd:string>` | When it was decided, as a year, a month or a day | A date column, where a team added one |
| `responsible` | `Optional<xsd:string>` | Who is responsible for it, as a role ("the course instructor"), where that is not the author | (the paper's limitation: who decided) |
| `asOf` | `Optional<xsd:string>` | The commit it was made against, filled by the hub | |
| `description` (inherited) | `Optional<xsd:string>` | More context, where a decision needs an ADR's length | |
| `externalRefs`, `attachments` (inherited) | | Where the decision came from: the tracker row, the source document by hash | |
| `createdBy` (inherited) | `Optional<User>` | Who wrote it, filled by the hub | |

```json
{
  "@type": "Class",
  "@id": "DesignDecision",
  "@inherits": "ArmatureDocument",
  "@key": { "@type": "Random" },
  "@metadata": { "armature": { "category": "artifact" } },
  "log": "DecisionLog",
  "rationale": "xsd:string",
  "subject": { "@type": "Set", "@class": "DesignRecord" },
  "fragmentId": { "@type": "Optional", "@class": "xsd:string" },
  "basedOn": { "@type": "Set", "@class": "DesignRecord" },
  "source": { "@type": "Optional", "@class": "xsd:string" },
  "evidenceNeeded": { "@type": "Optional", "@class": "xsd:string" },
  "alternatives": { "@type": "Optional", "@class": "xsd:string" },
  "resultedIn": { "@type": "Set", "@class": "DesignRecord" },
  "revisits": { "@type": "Set", "@class": "DesignDecision" },
  "supersedes": { "@type": "Set", "@class": "DesignDecision" },
  "decidedOn": { "@type": "Optional", "@class": "xsd:string" },
  "responsible": { "@type": "Optional", "@class": "xsd:string" },
  "asOf": { "@type": "Optional", "@class": "xsd:string" }
}
```

**Three fields are required:** the decision, why, and its log. `rationale` is required because a
decision without a reason is what a commit message already holds (Amos, 2026-12-14). The key is
random: the tool supplies the identifier (ADR-0024).

**Each link answers one question, and all are optional.**

- `subject`, what is this about? Said when deciding, before anything has changed. It is what shows a
  pending decision, or a decision to leave something alone ("no pretest in Module 3"), to someone
  about to change that record. `fragmentId` narrows it to one part of an item, under the rule notes
  and issues have: exactly one subject (constraint 16).
- `basedOn`, what does it rest on? The reasons, not the target: a tool does not put what a decision is
  about here, or the tracker's column B would list it as a source.
- `resultedIn`, what did it create or change? Said after acting, and best filled by a tool: a decision
  saved in the same commit as its change names the records that commit changed (decision 4).
- `revisits` and `supersedes`: decision 4.

**`evidenceNeeded`** holds the tracker's prompt to instrument: "what further evidence needs to be
collected". The first draft left the plan "in the decision's text", where no read can find it (L-02).
The name is this record's, from that sentence.

**`decidedOn`** is text in a checked form, `YYYY`, `YYYY-MM` or `YYYY-MM-DD`, so it holds a date at
the precision someone wrote it and sorts as text. The source's dates are months ("Aug 2023",
"January 2022"); `xsd:dateTime`, the first draft's type, accepts only a full time in UTC (R3-02), and
`xsd:date` would make a month its first day. It is not called `decidedAt`, which on a merge request is
a time the hub writes.

**`asOf`** is the commit the decision was made against, under the rule a finding has (constraint 13):
filled from the head on create, kept on replace, and a subject written in the same request is allowed.
ADR-0057 puts `asOf` on "records that refer to a state", and a decision is made about a design as it
stood. It anchors three reads that otherwise compare a commit with a date someone typed (R1-11,
R3-04): what a decision is about has changed since; data about it has arrived since; and what a later
revisit was looking at. A push rewrites it and a merge keeps it readable. For an imported decision it
is the commit of the import: the graph as it stood when the decision entered it. It is the only commit
a decision names; `basedOn` and `resultedIn` name records.

**`responsible`** is text, not a reference to a `User` (Amos, 2026-12-14). Many people take part in a
decision who have no need of an identity in the graph: an instructor, a department chair, a former
student on the team. A reference would make each of them a registration an administrator governs, for
one line of attribution. A tool asks for a role, not a name, and the list route refuses a filter on the
field (decision 6), so the API does not list decisions by a named person (ADR-0021).

**`basedOn` and an issue's `addressedBy` are different claims.** A decision made because of an issue
names it in `basedOn`: what it rests on. An issue answered by a decision names it in `addressedBy`
(ADR-0083): what resolved it. "What answered this issue?" is read from `addressedBy` alone (R1-08).

**Sets, not junctions:** a link carries no property of its own (ADR-0003). If a tool needs to say how
strongly a decision rests on a piece of evidence, a junction like `NeedEvidenceLink` replaces
`basedOn` then.

### 3. No status field: where a decision stands is a read

Nothing about a decision's standing is stored. Each part of it is a fact another record already holds,
read at a ref:

| Question | Answer | Read from |
|---|---|---|
| Was it written by a person or an agent? | | `createdBy` |
| Is it accepted? | A person's decision is, when written. An agent's is **Proposed** until a person affirms it, and **Declined** if a person declines it and none affirms it | `createdBy`; that person's claimless attestation (ADR-0028) |
| Is it in force? | **Superseded** when an accepted decision names it in `supersedes`; otherwise **In force** | later decisions' `supersedes` |
| Was it revisited? | By each accepted decision that names it in `revisits` | later decisions' `revisits` |

A decision has one standing, found in that order: an agent's decision that no person has affirmed is
Proposed or Declined, whatever names it; an accepted one is Superseded or In force.

**Accepted unless proposed.** A tracker records decisions made: "Decisions that get enacted in a design
are recorded". A decision a person writes is in force when written. A person's own proposal that the
team has not agreed needs no state: it is on a branch until a merge request brings it to `main`, and
what was considered and not chosen goes in `alternatives`.

**What "written by an agent" means.** `createdBy` is the agent when the tool sends `Armature-Agent`
(ADR-0067 decision 3), and is kept on replace, so a person who edits an agent's decision does not
become its author. A tool a person types into sends no `Armature-Agent`, a model's draft that a person
saves is the person's, and a tool that writes what a model composed sends it. An agent acting for a
person may write wherever that person may (ADR-0088).

**Only an accepted decision supersedes or revisits.** A proposal's `supersedes` says what it would
replace. It replaces nothing until a person accepts it, and a declined proposal replaces nothing (the
first draft let it; R1-01, R3-12).

**In force means not replaced.** It does not mean still followed: a one-time action ("send a second
round of email") stays in force unless someone supersedes it. Tools say what the read can say.

**No stored status.** A field the client writes could be set by the agent whose decision it describes;
an attestation cannot, since the hub fills `attestedBy` from the caller (constraint 15). A field the
hub kept in step would be a derived value rewritten on every attestation and every later decision
(ADR-0056). *Superseded* stored would duplicate the later decision's pointer and go stale when that
decision is removed.

**The hub gives the read.** Working out a standing takes the author's record, whether that author is
an agent, and the attestations of the decision: too much to leave to each tool, and impossible from a
pseudonymous export, which replaces the `externalId` that marks an agent (R3-07). So a read under
`/intelligence` returns the decisions of a log, or the decisions about a record, each with its
standing, what superseded it and what revisited it, at the ref asked for; the same request at an older
commit says how things stood then. Its rules are written once, as a module with test vectors, which
the prototype runs before the hub does (§Verification). Ledger, the MCP server, Lint and the viewer
all need the one answer. Until an agent can write decisions, every decision is accepted, and the read
has only `supersedes` and `revisits` to follow.

**ADR-0085's rule, amended for decisions.** ADR-0085 says a record that ends by decision "stays and
its own class says what became of it". A design decision has no state of its own class: what became of
it is said by a later decision or by an attestation. That is an exception, and the note on ADR-0085
says so (R1-06).

### 4. Revisiting, replacing, and what a decision resulted in

*Revised 2026-12-14 and 2026-12-15 (Amos).* The first draft read "revisited, and kept" as an
attestation and "resulted in change" as the commits that carry a decision out, which misread the
tracker: its last three columns record one step, a revisit. The second said a revisit by naming the
earlier decision in `subject` and told a kept decision from a new step by whether commits carried it
out, which a merge made unreadable, so the one printed example would have exported as "no" (R4-01).

**A revisit ends in a decision of its own.** It is a `DesignDecision` in the same log. Its `label`
says what was decided; its `rationale`, the occasion and what the review found; its `basedOn` and
`source`, what was looked at that the first decision did not have. A decision can be revisited any
number of times.

**Two links, for two questions.**

- **`revisits`** is about the process: these are the decisions we looked at again.
- **`supersedes`** is about what is in force: these are the decisions this one replaces.

They are independent, and each read follows one of them. A decision that reviews another and replaces
it names it in both; the two statements are both true.

| The team | `revisits` | `supersedes` |
|---|---|---|
| reviewed a decision and kept it | X | |
| reviewed a decision and replaced it | X | X |
| reviewed three at the end of a cycle and replaced one | A, B, C | B |
| changed platform, which made three decisions moot, reviewing none | | P, Q, R |

Superseding does not imply revisiting: a tool that means both writes both. The third row is how a
round over many decisions stays cheap, and the fourth keeps the count of revisits honest.

**`resultedIn` says what came of a decision.** The records created or changed because of it, said
by the person or the tool that made the change. It is on the decision, so a merge keeps it; it is an
authored statement, so it claims what a person claims and no more. A tool that saves a decision in the
same commit as the change it decides fills it with the records that commit changed. A tool that
updates an attachment (a new `contentHash` on a record; ADR-0030) can offer to record the decision
that the change carries out, in that commit, as Amos suggested on 14 December. A change made outside
the graph is named through the record that stands for what changed, which carries the reference or the
attachment; where there is no such record, the decision's sentence says it.

**The tracker's columns are then reads:**

- **Revisited (D):** the accepted decisions that name it in `revisits`. When: each one's `decidedOn`,
  or its commit. On what occasion: its `rationale`.
- **Source (E):** the decision's own `evidenceNeeded`, until a revisit; then the revisit's `basedOn`
  and `source`.
- **Resulted in iteration (F):** the revisit's `label`, the sentence the source has in that cell. A
  revisit resulted in iteration where it names something in `resultedIn` or `supersedes`; one that
  names neither kept the decision as it was.

The three questions Ledger asks at a revisit (was it the right decision, on the right source, for the
right justification?) are Amos's reading of columns A to C looked at again. The papers do not state
them.

**What a decision's subjects did afterwards** is a different read, "changed since": the commits that
touched a decision's `subject` after its `asOf`. It is shown apart and never as a result, since an
edit near a decision is not necessarily its consequence.

**Reads the path read already gives** (ADR-0074): the revisits of a decision are
`<DesignDecision.revisits`, and a chain of replacements is `(>supersedes){1,10}`.

An `Affirmed` attestation stays what decision 3 makes it, a person's acceptance of an agent's
decision. Agreeing with a decision is not revisiting it, which takes a finding and a reason.

### 5. What a removal does

ADR-0085's table gains these rows:

| Field | Kind | On removal of what it names |
|---|---|---|
| `DesignDecision.log` | required | **Refused** while any decision names the log, unless those decisions are named for removal too |
| `DesignDecision.subject` | `Set` | Rewritten; `fragmentId` is cleared when the item it names a part of is the record removed |
| `DesignDecision.basedOn`, `resultedIn`, `revisits`, `supersedes` | `Set` | Rewritten |
| `DecisionLog.subject` | `Set` | Rewritten |

**A decision is never taken by a removal and never blocks one.** A note whose only subject is removed
goes with it. A decision stays in its log: it should outlive what it changed. The first draft refused
the removal of a decision's last subject and relied on tools to anchor each decision to a unit; with
the log there is nothing to anchor (R3-10).

**The dry run reports what returns to force.** With Z superseding Y superseding X, removing Y as a
correction leaves Z naming nothing, and X in force again beside Z. The removal plan lists such
decisions. The hub does not point Z at X: nobody wrote that Z replaces X.

### 6. Rules the store cannot hold

Each is a validator in `invariants/` (ADR-0091), with its number assigned when built, since accepted
records not yet built take numbers too (R3-13).

- **A decision log lives on `main`** (400 `logs_live_on_main`), as a grant and a check requirement do
  (constraints 21 and 23): a write of one on any other branch is refused, on a workspace hub too. So
  only someone who may write to `main`, a maintainer (ADR-0088), creates a log, and two people cannot
  each start one for the same project on their own branches (decision 10).
- **`supersedes` has no cycle** (422 `supersedes_cycle`): a decision does not supersede itself, or a
  decision that supersedes it, directly or through others. Without the rule "in force" has no answer.
- **A decision does not name itself** in `subject`, `basedOn`, `resultedIn`, `revisits` or
  `supersedes` (422 `decision_names_itself`).
- **`decidedOn` has its form** (422 `decided_on_malformed`).
- **`asOf`** on a decision is checked and filled as constraint 13 has it for a finding.
- **`fragmentId`** on a decision is checked as constraint 16 has it for a note.
- **The list route refuses a filter on `responsible`** (400 `person_filter_refused`): the guard of
  ADR-0021 tests for a reference to a `User`, and this field names a person in text (R3-08).

Constraint 0 already checks that each reference names a record of the right class. A name written in
`responsible` leaves in every export, as a name written in `rationale` does today (§Consequences).

### 7. No codes and no categories

A decision carries no influence codes, no decision type and no category. The paper's codes (Data,
Research, Experience, Requirements, technology affordance and constraint, Context; New, Revision,
Maintain) are analysis that its authors applied to practitioners' text, and the text holds what they
coded. `DesignNoteCategory`, whose values are kinds of decision, is not reused either. This is ADR-0010's
path: text first, then a field beside it when real use shows a recurring structure. One sign to watch
for: in Totino & Kessler (2024), Fig. 3, practitioners begin a justification with its kind
("Constraint of the technology:").

### 8. A note about a decision names it

ADR-0012 reserved `relatesToDecision` on `DesignNote` for a note's pointer to a decision. It is
withdrawn: a decision is a design record, so a note about one names it in its `subject`, as for any
record. Nothing reads the reservation; it is a comment in `schema/schema.json`.

### 9. Additive to the schema, and what else it touches

The classes are new and change no other class. It is a client revision (`docs/client-changes.md`), and
a hub that serves it reads a store whose schema has it (platform check BE, ADR-0090). It is not free
elsewhere (R3-03, R3-05, R3-06, R4-08):

- **The trace read** lists its classes and its commentary by hand; a decision appears in no trace
  until both lists change. Impact and the path read are generic and follow it at once.
- **The Design Graph** needs an entry for each class, a glyph, and `docs/visual-language.md`; without
  one a decision is drawn in the Evidence column.
- **Lint** treats notes, issues and attestations as commentary in its orphan rule, and a decision and
  a log need the same.
- **Updating an instance:** a branch made before the update takes the two classes in with `main`, as
  any added class since ADR-0095 (2026-12-23; until then it could not once `main` held a log, which it
  does as soon as Ledger is set up). The guide's update gains its paragraph, and the update a rehearsal.
- **The pseudonymous export** has to keep whether an author is an agent.

### 10. The decision log

A `DecisionLog` holds the decisions of one project, as a tracker does. Its only purpose is to organize
them.

```json
{
  "@type": "Class",
  "@id": "DecisionLog",
  "@inherits": "ArmatureDocument",
  "@key": { "@type": "Random" },
  "@metadata": { "armature": { "category": "artifact" } },
  "subject": { "@type": "Set", "@class": "DesignRecord" }
}
```

- **Its `label` names the project;** `description` says more.
- **`subject` is optional:** the designs the log is about, where the graph holds them. A project can
  be wider than what it designs (Fig. 5's enrollment strategy), a team may keep a log before any of
  its design is in the graph, and one design can pass through several projects, so a log has no
  parent. From a unit, its logs are found by the impact read.
- **Every decision names one log** (decision 2). The child carries the reference (ADR-0004).
- **It is a record, not a model of what is in force.** The log stores no list of current decisions:
  that is a read over its decisions (decision 3), and because every read is at a ref, the log answers
  for any commit in its history.
- **It is created on `main`, by someone who may write there** (decision 6), when a tool is first set
  up for a project. No log is preset on an instance, and an instance can hold several.
- **A tool finds its log by listing.** With one log it uses it; with several it asks which, once; with
  none it says that a maintainer creates the first.
- **A decision may be moved to another log** by a write that changes `log`. Combining logs is that,
  for each decision, and then the removal of the emptied log; no route does it for a tool (a feature
  to remember, Amos, 2026-12-15).
- **Nothing ties `revisits`, `supersedes` or any other link to one log.** A decision may replace one
  in another log.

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

**What a decision hangs on.**
- *A required `subject`, with tools anchoring to a unit* (the first draft). No second class. But a
  decision about an enrollment strategy is then "about" a course by convention, every tool must follow
  the same anchoring, a workspace can hold more than one top unit, and removing the last subject had
  to be refused.
- *An optional `subject` and no log.* Smallest. But decisions about nothing in the graph float with
  no grouping, and a shared instance cannot tell one project's from another's.
- *A `Project` class that the log, and other records, name.* A home for needs and evidence gathered
  before a design exists. But while only the log uses it, it says what the log says. One optional
  reference on the log adds it later. Not chosen for now (Amos, 2026-12-15).
- *A project required on every record.* Separation inside one store. But it breaks every class and
  conflicts with reuse across designs; separate stores already separate (`docs/deployment.md`).
- **Chosen: a log, required on the decision, with no parent** (Amos, 2026-12-15).

**The first log.**
- *A log preset on every instance.* A tool never checks. But on a shared instance it collects every
  project's decisions, a tool that offers a second log lists them anyway, and a missed setup step
  breaks every write.
- *`log` optional, a decision without one belonging to the instance.* No check. But two kinds of
  decision, and a cleanup the day a second project arrives.
- *Anyone creates a log on a branch.* No rule. But two people setting up at once make two logs for one
  project.
- **Chosen: no preset; created on `main` by a maintainer; found by listing** (Amos, 2026-12-15).

**Status.**
- *A stored status: proposed, accepted, superseded, rejected* (Amos's first thought, 2026-12-14). Easy to
  read and to filter. But "superseded" duplicates the later decision's pointer and goes stale when that
  decision is removed, an agent could mark its own decision accepted, and "rejected" has no meaning for
  a decision a person made.
- *A status the hub keeps in step.* An agent cannot set it. But it is a derived value rewritten on
  every attestation.
- *Every state a read, left to each tool* (the first draft). No hub change. But four tools would each
  write the rule, and none could from a pseudonymous export.
- **Chosen: none stored, and one read in the hub** (Amos, 2026-12-15).

**How a revisit is recorded.**
- *An `Affirmed` attestation if kept, a superseding decision if changed, a note for why* (the first
  draft). No new record. But one step takes three kinds of record, and the case the 2024 paper shows
  (Fig. 5: the decision kept, something new done next) has no place.
- *A review record of its own* (`DecisionReview`), the decisions it leads to pointing back to it. One
  review can cover ten decisions. But it is a third class, and `revisits` as a set already lets one
  decision cover a round.
- *The earlier decision named in `subject`* (the second draft). No new field. But `subject` then means
  two things, and a kept decision and a new step were the same record.
- *One field for "revisits or replaces".* Simplest, and all the source has. But nothing says which
  decisions are still in force.
- *A tool writes `revisits` or `supersedes`, never both.* No duplicate link. But "was it revisited?"
  then reads two fields by a rule every tool must know, and a replacement with no review looks like a
  review.
- **Chosen: a revisit is a decision, with `revisits` and `supersedes` as independent links** (Amos,
  2026-12-14 and 2026-12-15).

**What came of a decision.**
- *A `Decision:` trailer on the commits that carry it out* (the first draft). No field. But a merge
  commit's message is the request's, so the trailer is not in `main`'s history; no read finds commits
  by trailer; and nothing checks it.
- *Inferred from edits to the subjects after the decision.* Nothing to write. But an edit near a
  decision is not its result; shown as "changed since", never as the answer.
- *Commits named on the decision.* Exact. But a push rewrites commit identifiers, so each such field
  needs the handling `asOf` has, and a commit touches many records.
- *A stored outcome: kept, revised, led to a change.* Countable. But it is a category on a record kept
  free of them, and `resultedIn` and `supersedes` already say it.
- **Chosen: `resultedIn`, a set of records** (Amos, 2026-12-15).

**Revisions.**
- *Edit the decision in place,* as a tracker's row is filled in. The history keeps every version. But
  "what did we decide then?" becomes a history read, and the reason for the change has no record.
- *Enforce that a decision is never edited,* as an accepted ADR is. But links are added after a quick
  capture, `resultedIn` after acting, and typos get fixed.
- **Chosen: a later decision for a change of mind, an edit for completion.**

**Who is responsible.**
- *A reference to a `User`* (the first draft). Checked, pseudonymized in exports. But every instructor
  or stakeholder named would need a registration on the instance. Not chosen (Amos, 2026-12-14).
- *A role from the paper's codebook.* Names no one. But it is analysis, which decision 7 leaves out,
  and "the instructor" says the same in words.
- **Chosen: text, asked for as a role.**

**The date.**
- *`xsd:dateTime`* (the first draft). Refuses a month. *`xsd:date`.* A month becomes its first day.
  *`xsd:gYearMonth`.* Loses the day where one is known, and the generator does not map it.
- **Chosen: text in a checked form.**

**Accepting without a prototype.** The record is short and the classes additive. But the people whose
practice it carries would see a schema, not a tool, and their reading is what acceptance waits for. Not
chosen (Amos, 2026-12-14).

**`concerns` in place of `subject`.** More precise. But `DesignNote`, `DesignFinding` and `Attestation`
say `subject`, and tools read them alike.

## The questions, and their answers

**Asked by the first draft, answered by Amos on 2026-12-14.**

1. **Is `rationale` required?** Yes, "otherwise it should be a commit message".
2. **Who can be `responsible`?** Text, not a `User`.
3. **A change made outside the graph.** A reference or an attachment says what was delivered.
   *Changed 2026-12-15:* the reference sits on the record that stands for what changed, which the
   decision names in `resultedIn`; the decision's own references say where it came from. On the
   decision itself the two could not be told apart (R3-01).
4. **Must a decision name a unit?** Left to tools. *Moot since 2026-12-15:* a decision names a log.
5. **When to build it.** A prototype first.

**Decided by Amos on 2026-12-15,** after the review: the log and how it is created (decisions 6 and
10); `subject` and `fragmentId` optional; `revisits` and `supersedes`; `resultedIn`, naming records
only; `evidenceNeeded`, `asOf`, `decidedOn`; `responsible` as a role, refused as a filter; no stored
state, and the read in the hub; no `Project` class for now; the class built on `main` after the
authors have seen the demonstration and before the breaking release.

**Still open, each waiting for the AI-partner milestone,** when an agent can first write a decision.
Recommended in each case:

1. **Does an endorsement still count once the decision is edited?** Yes, and the read says it has
   changed since; otherwise adding a link withdraws the acceptance (R1-03).
2. **If one person affirms an agent's decision and another declines it?** Accepted, with the dissent
   listed. A `Declined` on a person's own decision is likewise dissent, and changes no standing.
3. **Does a merge into `main` accept an agent's decision?** No. It stays Proposed until a person
   endorses it, and a Lint rule reports it so an instance can require the check before a merge
   (ADR-0070; R4-07).

## Verification

### The prototype

Before acceptance, a prototype to show Totino and Kessler. Two steps, smallest first.

**A demonstration:** a page with no store behind it, in a new repository (Amos, 2026-12-15;
Ledger's plan §14, in `mossglenn/armature-ledger` since 2026-12-17). One worked example from start to finish: the decision of the 2024 paper's
Fig. 5, recorded in a log, given its `evidenceNeeded`, revisited when data arrives (invented, and
labeled as invented), and exported back to the six columns as printed; then Fig. 4's two rows linked as
a replacement. The tracker's table is what a reader sees first. Rows come in by paste or as
comma-separated values, and the page loads nothing from elsewhere. It runs the rules of decision 3 as
the module the hub will later use, with its test vectors.

**Then a spike,** if the demonstration leaves questions, and as what Ledger is first built against:
the two classes on a branch of their own (`spike/adr-0093-design-decision`), a hub built from it with
its own database and port. No schema change from it merges until this record is accepted.

**What would change this record.** The prototype tests the shape, not the code. What would send it back
with changes: a field the authors expect a decision to have and this one lacks, or one they see no use
for; a reading of the revisit columns that differs from decision 4; and their answers to what this
record puts to them as questions: whether column E is written when deciding, at the revisit, or both;
whether the yes or no in column F matters apart from its sentence; what a team writes in column D;
whether a team marks a replaced decision; who revisits a decision, and for what reasons; a reason to
keep a decision's influences as codes after all (decision 7). Their answers are kept in Ledger's own
repository, which is private; a dated note here says what the record changed because of them, without
quoting them.

### Before acceptance

**Platform check BF** (to be written and run): no class in the schema yet names its own class in a
field. BF checks that the store takes a `Set` of a class's own kind (`revisits`, `supersedes`), checks
existence on it as on any reference (check L), and reports a record named in a sibling's field as
referenced, the same way ADR-0085's removal plan finds what names a record.

To be shown by tests when built:

- A decision written with its three required fields, read back whole; without `rationale` or without
  a `log`, 400; with a `log` that does not exist, refused.
- A log written on a branch other than `main` is 400 `logs_live_on_main`; on `main` by a maintainer
  it passes, and by anyone else it is 403.
- `supersedes` naming the decision itself, or one that supersedes it, is 422; a chain of three without
  a cycle passes; a cycle formed inside one batch, and one formed by merging two branches each valid
  alone, are refused.
- A decision naming itself in any link is 422. A reference naming a `User`, or `revisits` naming a
  `DesignNote`, is 422 by constraint 0.
- `decidedOn` as `2023`, `2023-08` and `2023-08-14` passes; `Aug 2023` is 422.
- `asOf` is filled on create and kept on replace; a push rewrites it.
- `fragmentId` with two subjects, or naming no part of its subject, is 422.
- `GET /documents/DesignDecision?responsible=…` is 400.
- The read of decision 3, against its vectors: a person's decision is in force; an agent's is
  Proposed, then accepted on a person's `Affirmed`; an unaccepted decision supersedes and revisits
  nothing; the four rows of decision 4's table; the same request at an older commit.
- With ADR-0085 built: removing a log that holds decisions is refused; removing a decision's subject
  rewrites it; the dry run lists a decision that returns to force.

## Consequences

**Positive.**

- A decision about anything a project decides has a home, whether or not the graph holds what it is
  about.
- A decision can be linked to what it is about, what it rests on and what it changed, and those links
  are checked, kept through removals, and followed by impact and the path read.
- A team's log can be read as it stood at any commit: which decisions were in force, and which had
  been looked at again.
- A decision can be revisited any number of times, and a tool can see which never were.
- The plan to measure is on the record, so a tool can say when what a decision was waiting for arrives.
- A design issue can name the decision that answered it (`addressedBy`, ADR-0083).
- Ledger can import a tracker's rows as records and export them back with the revisit columns filled.
- The record stays small: a sentence, a reason and a log at the moment of capture.

**Negative.**

- Two more artifact classes, seven rules, and rows in ADR-0085's table.
- A revisit that changes nothing still writes a record ("keep it, because...").
- A reviewed replacement stores the same link twice, in `revisits` and `supersedes`.
- Setting a tool up for a project needs a maintainer and a connection to the remote hub, since a log
  cannot be created on a workspace.
- `resultedIn` is as complete as people and tools make it; an empty one does not mean nothing changed.
- `responsible` is free text, so the pseudonymous and institutional exports do not replace a name
  written in it, as they do not in `rationale`.
- Where a decision stands is a read, not a filter on a field, and it needs a hub change while
  Armature's own development is paused.
- Without codes or categories, a question such as "which decisions rested on data?" is answered by
  reading text, until a field earns its place.
- The part of this record that tracks how decisions replace one another has no precedent in the
  source, and the step ADR-0010 meant to take on Armature's own usage is taken on another
  institution's corpus, recorded by practitioners of one method at one university.

**To build, when accepted.** Both classes in `schema/schema.json` with their documentation, and the
changed documentation of `DesignNote`; types, schemas and the appendix generated; the rules of
decision 6 in `invariants/`, each with a failing and a passing test; platform check BF; the read of
decision 3 and its vectors; `asOf` on a decision in a push's rewrite; the trace's lists; the Design Graph's entries and `docs/visual-language.md`;
the export's slices and what its pseudonymous profile keeps; the notes on ADR-0010, 0012, 0020, 0021,
0028, 0031, 0057, 0083 and 0085; a client revision in `docs/client-changes.md` and `REVISIONS`; the
terms in `@armatureproject/vocabulary`; `.claude/CLAUDE.md` (the types and the constraints);
`docs/schema-guide.md`, `docs/api.md`, `docs/how-armature-works.md`, and `docs/deployment.md` with a
rehearsal of the update; `propose_decision` in the MCP server's plan and the commentary rule in
Lint's.

**When.** On its own, before the breaking release (ADR-0084), which then renames what a decision's
links may name. No field here is a `Set` with a minimum, so its migration sequence gains nothing
(R1-10).

## Related

- ADR-0003 (set or junction), ADR-0004 (the child carries the reference), ADR-0010 (the deferral this
  replaces), ADR-0012 (`DesignNote`), ADR-0017 (`DesignRecord`), ADR-0021 (no per-person filters),
  ADR-0024 (client identifiers), ADR-0028 (endorsement), ADR-0030 (attachments), ADR-0056 (nothing
  derived stored), ADR-0057 (`asOf`), ADR-0067 (agents), ADR-0068 and ADR-0088 (who writes to `main`),
  ADR-0074 (the path read), ADR-0080 (units), ADR-0083 (`addressedBy`), ADR-0084 (the breaking
  release), ADR-0085 (removal), ADR-0086 (`DesignIssue`), ADR-0090 (platform check BE), ADR-0091
  (rules in the engine).
- `docs/ledger-and-adr-0093-review-2026-12-15.md`: the review this revision answers.
- Ledger's plan, `docs/plan.md` in `mossglenn/armature-ledger` (here `docs/ledger-plan.md` until
  2026-12-17, now a stub): the first tool, and §12, Amos's answers of 2026-12-14.
- `docs/research/adr-candidates.md`, candidate ADR-0049 (rationale capture conventions), which this takes
  up in part.
- Totino, L. & Kessler, A. (2024). "Why did we do that?" A systematic approach to tracking decisions in
  the design and iteration of learning experiences. *The Journal of Applied Instructional Design* 13(2),
  277–281. doi:10.59668/1269.15630.
- Totino, L. & Kessler, A. (2025). Exploring learning engineering design decision tracking: Emergent
  themes from practitioners' work. *TechTrends* 69(4), 816–831. doi:10.1007/s11528-025-01076-y.
