# ADR-0076: Alignment Targets: A Parent Type Above the Learning Objective

> **In brief.** Armature's schema puts the learning objective at the center of every design: an
> activity must name at least one, questions assess them, modules declare them, and coverage is
> counted over them. Four real course designs written out by hand showed that designs also point at
> other things: standards, professional activities, topics, essential questions. Designs written out
> since add the actions of a job and knowledge components. The two designs tested against this schema
> could not be saved without inventing objectives. This record proposes a parent type, the *alignment
> target*: anything a design points at to say what its activities and questions are for or about.
> The learning objective becomes the first kind of alignment target instead of the center, and the
> fields that pointed at objectives point at the parent. Topics are named as the next kind. How
> the other kinds are typed was left to a later record, with the test that would decide it
> stated here; ADR-0082 is that record. This is a breaking change: a tool may no longer assume that
> what it finds in one of these fields is an objective. Proposed on 7 December 2026, on the core Amos
> affirmed that day, and revised that day and the next; one open question since the review of 9 December.
> Accepted on 11 December 2026 with the rest of the core release; not yet built. (ADR stands for
> Architecture Decision Record.)

## Status

Accepted (2026-12-11, Amos), with ADR-0076, ADR-0077, ADR-0079, ADR-0080, ADR-0082 and ADR-0085,
as the core of one breaking release (ADR-0080 decision 9; ADR-0086, accepted the day before, is built
in it too). Accepted after a consistency review of the six that day, its fixes made while Proposed.
Nothing is built: no schema change, route or client revision has been made. Its open questions stay
open, each waiting for the case it names. The paragraphs below record how it was proposed and revised.

Proposed (2026-12-07), drafted at Amos's request. On that day he affirmed the shared core this
record carries (rows 2 and 6 of §6.1 in `intents-scope-restatement.md`; the documents cited here
by file name alone are the dated snapshots in `docs/research/alignment-targets/`), chose the name
"alignment target", and allowed the demonstration to break, so this record replaces where it
could have widened. No schema change, route or client revision has been made; nothing is built
on it.

It would supersede ADR-0075 (*Kinds of Learning Intent*, Proposed 2026-12-03) before that record's
acceptance: ADR-0075's decision 3 is decision 3 here, and its decisions 1 and 2 are left to the
objectives tool's own records (decision 7). It takes up the rest of research candidate ADR-0050
(*Stating the schema's pedagogical assumptions*, `docs/research/adr-candidates.md`).

Five records depend on it: ADR-0077 (declarations at every unit), ADR-0079 (coverage over a target
set), ADR-0082 (the kinds of target), ADR-0071 as revised (outside targets as records) and ADR-0081
(links between a design's own targets). Two stand beside it: the note of 2026-12-07 on ADR-0060 (an
activity may target nothing) and ADR-0080 (one unit of design, which overtook ADR-0078). It is built
in one breaking release with ADR-0077, ADR-0079, ADR-0080, ADR-0082, ADR-0085 and ADR-0086 (ADR-0080
decision 9).

**Revised (2026-12-07, with ADR-0082 and ADR-0083).** The question decision 7 left open is
settled by ADR-0082, as Amos decided that day after the hand encodings the decision asked for.
Decision 5 names the home ADR-0082 gives topics, decision 6 is reworded, decision 7 keeps its
test as stated and points at the result, and open question 5 moves to ADR-0082.

**Revised (2026-12-08), after the review of that date** (`docs/armature-adr-review-2026-12-08.md`).
The list below is completed; decision 4 says how a path over a widened field is written and renames
one field; decision 8 follows ADR-0084; open question 2 is closed.

The rename of `PrerequisiteRecord.objective` to `target` (decision 4) is Amos's decision of
2026-12-08.

Accepted, it (each a dated note of 2026-12-11 on the record named, unless marked for the build):

- supersedes ADR-0075 (above), whose status becomes Superseded;
- amends ADR-0011 (a prerequisite record's two ends are alignment targets, and a placeholder for one
  that is not an objective is a generic target in `Draft`, ADR-0085) and ADR-0060 (decision 1's field
  holds alignment targets);
- amends ADR-0013, whose minimum on `LearningActivity.targets` goes by the note on ADR-0060;
- annotates the records that state the old types or the old inheritance: ADR-0003, ADR-0014, ADR-0017
  and ADR-0027 (the category of the new class, open question 1);
- annotates ADR-0074, whose first worked path gains a class and a renamed field, and whose second now
  reaches any target's need (decision 4);
- annotates ADR-0004 and ADR-0009 (decision 7), whose `LearningObjective.generatedBy` becomes a field
  of `AlignmentTarget` (decision 1).

**Open questions reviewed (2026-12-09, Amos).** Questions 1 and 3 are closed as recommended and question 5
is closed by moving `generatedBy` to this class (decision 1). Question 4 stays open, with a note.

## Context

### What the schema assumes today

`LearningObjective` is documented as "a measurable statement of intended learning outcome" and
"the central node in the Armature artifact graph". Five fields in four classes point at it by
type: `LearningActivity.targets` (at least one, ADR-0013), `AssessmentItem.assesses`,
`ModuleObjective.references`, and both ends of `PrerequisiteRecord`. Coverage (ADR-0029), the
alignment read, the trace and both demonstration narratives walk from objectives. The position
paper already concedes that the schema puts the learning objective at the center, and says so as
a choice it made.

### What the review found

The literature review for the objectives tool (`docs/research/learning-objectives-literature.md`,
205 claims) found that measurability is contested as the definition of an objective, that the
objectives model suits training better than education, that objectives imposed on designers who
think in other terms are resisted, and that accreditors nonetheless require outcome statements.
Its first open question was whether statements that are not behavioral objectives are first-class.
ADR-0075 answered with a kind field on the objective and named a parent type as the later
direction.

### The evidence

Four real designs were written out by hand on 2026-12-05, each against two candidate models and
the last two against this schema as well (`fixture-corpus-examples.md`,
`trial-encoding-two-fixtures.md`, `trial-encoding-round-two.md`): a psychiatry
clerkship's table of objectives, graduation competencies and entrustable professional activities;
a grade 8 unit in Understanding by Design form that cites four state standards; a content-first
pharmacology syllabus; and an architecture studio syllabus. What they showed:

- **Topics appear in four of four.** In the pharmacology course, 46 topics are the only structure
  that ties sessions, lectures and cases together.
- **Neither design tested against this schema could be saved.** The pharmacology course has about
  85 activities and states no objective for any of them to name. The studio states three
  objectives and maps none of its exercises to them, so saving means inventing links.
- **Designs point straight at items owned elsewhere.** The unit lists four standards among its
  goals. The clerkship cites twelve professional activities and 21 competency subdomains by code.
- **A design's working structure is not always its objectives.** All 18 links the unit states
  between its sessions and its desired results go to essential questions. The pharmacology course
  is organized by topics, the studio by a sequence of exercises.
- **Not yet seen** when this was drafted: a hypothesis owned by someone else, such as a
  published knowledge-component model. Decision 7 said what waited on it, and the tutor design
  has since supplied one (`trial-encoding-round-three.md`).

### How the question was worked

ADR-0075 (3 December) proposed a kind field. A deeper analysis and Amos's challenges to it
(4 December, `intent-frameworks-review.md`) produced fifteen decisions in conversation:
that identity, not only computation, earns a record; that the abstraction comes before the
objectives tool; that objectives are the first kind able to act as a design's spine; and a model
of three kinds of framework. A review of those decisions and the hand encodings (4 and 5 December)
found that the three-kind model, with five amendments, and a simpler one fit the four designs
equally well, and that they share a core. `intents-scope-restatement.md` sets the core out
in §6.1; this record is its rows 2 and 6.

### The name

"Intent" was set aside by Amos because the type holds things that are not aims (topics,
misconceptions, outside standards), and "statement" as too generic. "Alignment target" extends
three words Armature already uses: the `targets` field, the term "alignment", and "declared
objective", which becomes "declared target" (ADR-0077 decision 8). It also has precedent across kinds: the
Learning Resource Metadata Initiative's alignment object names the far end of an alignment
`targetName` and `targetUrl` whether it is a standard, a subject or a reading level, and Open
Badges does the same. §Alternatives lists the names turned down.

## Decision

### 1. `AlignmentTarget` is an abstract class above the objective

```json
"AlignmentTarget": {
  "@type": "Class", "@abstract": [],
  "@inherits": "ArmatureDocument",
  "@metadata": { "armature": { "category": "artifact" } },
  "generatedBy": { "@type": "Optional", "@class": "Need" }
}
```

An alignment target is anything a design points at to say what an artifact is for or about, and
that a unit of design may declare it takes on (ADR-0077). It adds one field, `generatedBy`, the need
a target was derived from, moved up from the objective on 2026-12-09 (Amos; open question 5): an
action in an action map is derived from its goal as an objective is from its need, and the goal is a
need (ADR-0082 decision 11, which also renames the class `Need`). It is optional, and a target owned
elsewhere will seldom carry it. `label`,
`description`, `createdBy`, `externalRefs` and `attachments` come from `ArmatureDocument`. A
target written in this design is a designed thing, so it keeps the `artifact` category (open
question 1).

### 2. `LearningObjective` is the first kind of alignment target

`LearningObjective` inherits `AlignmentTarget` in place of `ArmatureDocument`. Its name, key and
fields do not change, but `generatedBy` is now inherited (decision 1), which leaves `bloomsLevel` and
`state` as its own. It is the first kind because it is
the one the schema, the seed and every client already hold, not because the others depend on it.

### 3. The objective's definition softens

The `LearningObjective` documentation changes from "a measurable statement of intended learning
outcome" to "a statement of intended learning", and no longer calls it the central node.
Measurability becomes something a tool may critique, not part of the definition. This is
ADR-0075's decision 3, carried.

### 4. The fields that pointed at objectives point at the parent

| Field | Today | Under this record |
|---|---|---|
| `LearningActivity.targets` | `Set<LearningObjective>`, at least one | `Set<AlignmentTarget>`, no minimum (the note of 2026-12-07 on ADR-0060) |
| `AssessmentItem.assesses` | `Set<LearningObjective>` | `Set<AlignmentTarget>` |
| `PrerequisiteRecord.objective` | `LearningObjective` | `PrerequisiteRecord.target`, an `AlignmentTarget` |
| `PrerequisiteRecord.prerequisite` | `LearningObjective` | `AlignmentTarget` |
| `ModuleObjective.references` | `LearningObjective` | Replaced by ADR-0077's declaration |

A reference's class is checked by the invariants engine, which accepts a subclass (constraint 0),
so every objective in the seed remains a valid value of each field. A reader may no longer assume
that what it finds in one of these fields is a `LearningObjective`.

**The renamed field.** A field called `objective` that may hold a topic misleads from the first day.
The first draft kept the name until a second kind had a prerequisite written. With every breaking
change made in one release (ADR-0080 decision 9), waiting would mean a second one.

**Paths over a widened field.** The path read checks each step against the class the walk is at, and a
repetition must end at the class it starts from (ADR-0074). After `>prerequisite` the walk is now at
`AlignmentTarget`, and the field is renamed, so that record's first worked path is refused as written.
Its grammar already has the answer, a step that names the class to continue from. The second path is
accepted as written, since `generatedBy` is now on `AlignmentTarget` (decision 1), and it now reaches
the need behind any target:

| Path | Written as |
|---|---|
| Every objective's prerequisites, which Lint's three prerequisite rules use | `(<PrerequisiteRecord.target >prerequisite:LearningObjective){1,10}` |
| From a question to the evidence behind it | `>assesses >generatedBy <NeedEvidenceLink.need >evidence`, unchanged |

The hub needs no change for either. The first follows objectives only: a chain that passes through a
topic stops there.

### 5. A topic is an alignment target

A topic is what an activity, a reading or a question is about: pharmacokinetics, a class of
disorders, a model for resolving conflict. It is subject matter, not material. A reading or a case
is already in the graph as a `LearningActivity` with its file as an `Attachment` (ADR-0030); the
topic it covers has had no home but `label` and `description` text. Topics are alignment targets:
they are referred to from many places, selected into a course's scope, revised, and in a
content-first course they are the only thing an activity can be said to serve.

This record decides that the home exists and what it is a home for. The class was left to the
record that settles decision 7, because the same choice types every kind after the objective:
a topic is a generic target whose `kindName` is the design's word for it, such as "topic" (ADR-0082
decisions 2 and 5).

### 6. What earns a kind its place

A kind of thing becomes an alignment target when artifacts are aimed at it or units take it on,
and designers need to refer to the same thing from more than one place, revise it, and attach
its source or a reason to it. Computing something over it is one reason among several, not a
requirement. A misconception a subject-matter expert reports qualifies, since several
distractors target it and the claim has a source that may be that expert's blind spot. A theme
that runs across a program qualifies. A property of one record and nothing else stays a field
(open question 4).

Identity is necessary and not sufficient (reworded 2026-12-07, after the two action maps were
written out). A business goal that is measured and evidenced has an identity, and it is a
`LearningNeed`. A cause found by analysis has one too. But an activity built to answer a cause
is still aimed at the action the cause blocks, and no unit takes a cause on, so it is not a target.
ADR-0083 proposed that it is a finding; its check failed on 2026-12-09, and that record now proposes a
class of its own, `Diagnosis`.

### 7. What this record leaves open

> **Settled (2026-12-07) by ADR-0082.** Neither shape is adopted whole. Where a target's
> authority comes from is not its type; a target that is not an objective is a generic target
> with a kind; a kind earns a class by structure; and no set of targets is a record yet. The
> text below is kept as the test was stated.

**How kinds other than the objective are typed, and how sets of targets are held.** Two shapes
fit the four designs equally well:

- **Three families.** Targets a design holds split by what gives them authority: intents, decided
  by the designer, and model elements, hypotheses resting on evidence. Outside targets are the
  third family, and sets split the same three ways.
- **One type with kind fields.** Targets a design holds are one class, with their kind and their
  basis as fields; an outside target carries the same kind field; a set is either held here or
  referenced.

Both sit on decisions 1 to 6. The choice is made by a later record after two more designs are
written out by hand, with the test stated now so that the result decides it:

- The tutor design already in `docs/research/tutor-fixtures/oatutor/`, whose lessons take on
  knowledge components and whose skill model is a published hypothesis shared across courses. If
  an outside target must say that it is a knowledge component, or carry evidence status, or the
  skill model must be both a domain model and a reference framework, choose one type with kind
  fields.
- An action map. If goals, actions and diagnosed barriers must sit in one set and be handled
  differently, choose one type with kind fields.
- If both fit the three families with nothing a designer would ask left unphrasable, keep three
  families.

**Left to other records:** what a unit takes on (ADR-0077); units of design (ADR-0080, which
overtakes ADR-0078); what coverage counts (ADR-0079); targets owned elsewhere (ADR-0071, revised);
the approach a set follows, such as learning objectives or action mapping, before the second tool;
the kinds of objective and critique by kind that ADR-0075 proposed, and classification schemes in
place of the single `bloomsLevel` (review candidates O2 and O3), with the objectives tool.

### 8. Names and contract

- **The vocabulary.** "Alignment target" enters `docs/naming-vocabulary.md` §12 and
  `packages/vocabulary/vocabulary.json` in the pull request that builds this record (ADR-0073).
  People mostly meet a target by its kind: objective, topic, standard (open question 3).
- **The contract.** A breaking change, made in the release ADR-0080 decision 9 describes and as
  ADR-0084 says. No new capability: the generic document routes carry the change (ADR-0059).
- **What a client must change.** `targets`, `assesses` and a prerequisite record's ends may hold any
  alignment target, so a client that reads an objective there checks the class first. `targets` may
  be empty. A path over one of these fields names its class (decision 4).
- **The rename table.** One entry: `PrerequisiteRecord.objective` becomes
  `PrerequisiteRecord.target`.
- **The migration route.** None is built; each database is recreated and seeded again (ADR-0080
  decision 9).
- **The constraints.** 0 is kept, and does the checking these fields need. 1 stays retired, and its
  text says "target" for "objective". 2 is withdrawn (the note on ADR-0060).

## Alternatives considered

- **A kind field on `LearningObjective`** (ADR-0075). Lowest cost, and it keeps every read. Turned
  down on 2026-12-04: it widens the assumption that everything is an objective without removing
  it, and the objectives tool would harden around it.
- **The objective stays the one first-class record, with everything else a claim about it**, and
  the abstraction added later through prepared seams. Turned down the same day: the seams are the
  later model written as promises, so the cost is deferred, not avoided.
- **A class for each tradition** (objectives, understandings, actions, knowledge components, each
  with its own relations). Nothing would be computed in common, and the schema would fill with
  types before any client asked.
- **Deciding the whole model now**, three families with profiles held as data, as agreed in
  conversation on 2026-12-04. Not taken as a whole: it needed five amendments after four designs,
  its rule that coverage runs only over one role hid the working structure of two of them, and
  its split by authority is untested. Its parts that the evidence supports are this record and
  the four beside it; the rest was decision 7, where ADR-0082 has since turned the split by
  authority down.
- **Other names.** "Intent" and "statement", for the reasons under Context. "Anchor": assessment
  people already say anchor items, anchor papers and anchor standards, and
  `docs/ledger-plan.md` uses the word for the record a decision attaches to. "Referent": neutral,
  but one letter from "reference", beside "external reference". "Focus" is the viewer's Focus
  page; "concern" is how a design issue is defined (ADR-0086).

> **Note (2026-12-15):** `docs/ledger-plan.md` no longer uses "anchor". Since its rewrite of that day a
> decision belongs to a decision log, and the records it is about are its optional `subject` (ADR-0093,
> proposed).

## Open questions

1. **The category of an alignment target.** *Closed on 2026-12-09 by Amos's decision, as recommended:* `artifact` for every kind. A target
   written here is authored. An `ExternalTarget` is not, and takes the category for a different
   reason: it is a record a design cites, comments on and signs off, where `infrastructure` holds what
   no note or sign-off can be about (ADR-0071 decision 12). Alternative: a fifth category, `target`, so
   the Design Graph can head a column with it; ADR-0030 declined a fifth category until a reader needs
   one.
2. **The field names on `PrerequisiteRecord`.** Closed on 2026-12-08 by Amos's decision: `objective`
   becomes `target` (decision 4).
3. **The short form "target".** *Closed on 2026-12-09 by Amos's decision, as recommended:* "alignment target" in documents and in the
   vocabulary; the kind's own name on pages; "target" alone only beside "alignment" or
   "taken on". Two risks. One is drift toward meaning an aim: schools say "learning target" for an
   objective, and designers say "target audience". The other is the word's use for a branch: a merge
   request and a check requirement each have a `target` (ADR-0070, ADR-0072). Those are fields of
   records about branches and never sit beside a design's targets on a page.
4. **Classification values and decision 6.** A Bloom's level is referred to from hundreds of
   records and revised by its publisher, so it passes the test as worded. *Recommendation:* a
   value of a classification scheme is not an alignment target under this record; whether schemes
   become referenced sets is decided with the classification record (review candidate O2). That
   record gained weight on 2026-12-09: it would remove `bloomsLevel`, the one field of its own the
   objective has left, and so reopens whether the objective keeps a class (ADR-0082 decision 3). It
   is the next schema question after this release.
5. **Whether `LearningObjective.generatedBy` widens** to any target. Moved on 2026-12-07 to
   ADR-0082 (open question 3), after both action maps were written out: one derives its actions
   from a need, and the other has no need behind its goal. Closed on 2026-12-09 by Amos's decision:
   it does, as a field of the parent (decision 1).

## Verification

None run, and none is expected to be new. An abstract class as the class of a reference field is
what `DesignNote.subject` and `LearningMetric.subject` do with `DesignRecord` (ADR-0017), three
levels of inheritance are what `LearningMetric` has under `LearningEvidence`, and `@metadata` on
an abstract class is check C (ADR-0027). The store checks that a referenced document exists, not
its class (check L); the engine checks the class (constraint 0). Changing a loaded class's parent
is not verified and not relied on: no data is kept, so the schema loads into a recreated database
(`load_schema.js --recreate`, then the seed). If acceptance asks for loading in place, that
behavior gets a lettered check first.

## Consequences

**Positive**

- A design whose activities serve topics, standards or nothing yet can be saved as it is, and the
  gap is visible to reads instead of filled with invented objectives.
- The objectives tool is built on a schema that does not make its own subject the center of
  every other tool's.
- A second approach can be built beside objectives without translating it into objectives.
- The pedagogical assumption the paper concedes is removed from the schema, not only stated.

**Negative**

- Every read that walks from objectives changes: coverage, alignment, the trace, the path read's
  examples, the Design Graph's stages. In this repository 34 source files name
  `LearningObjective`, 25 of them tests, and six scripts; CoQui, the Model Context Protocol
  server and Lint read objective-centered routes from outside it, and other tools may. The
  demonstration breaks until they follow.
- One more level of inheritance, and a parent type whose kinds are not yet all named.
- The name may drift toward "aim" in use (open question 3).

**Neutral**

- Every objective in the seed remains valid as it is.
- The paper's sentence conceding that the objective is at the center is rewritten when this
  record is accepted.

## Related

- ADR-0003, ADR-0014 — records that state the old types; annotated on acceptance
- ADR-0004, ADR-0009 — `generatedBy` as a back-reference and as the objective's field; annotated on
  acceptance
- ADR-0010 — structure after evidence; why decision 7 waits
- ADR-0011, ADR-0013, ADR-0060 — the rules about objectives this record and its note change
- ADR-0017, ADR-0027 — abstract roots and categories
- ADR-0029, ADR-0056 — coverage, taken up by ADR-0079
- ADR-0071 (revised), ADR-0077, ADR-0079 — drafted with this record
- ADR-0073 — the vocabulary the name enters
- ADR-0074 — the path read, whose two worked paths change
- ADR-0075 — the record this one would supersede
- ADR-0080, ADR-0081 — units of design, and links between a design's own targets
- ADR-0082, ADR-0083 — the record that settles decision 7, and why a diagnosed cause is a
  `Diagnosis` and not a target
- ADR-0084, ADR-0085 — how a breaking change is made, and how a target is removed
- Candidate ADR-0050; review candidates O2, O3 and O8
- `docs/research/learning-objectives-literature.md` — the review
- `docs/knowledge-components-plan.md`, `docs/research/tutor-fixtures/` — the next kind's evidence
