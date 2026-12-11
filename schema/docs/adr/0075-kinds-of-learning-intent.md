# ADR-0075: Kinds of Learning Intent, and Which Are First-Class

> **In brief.** Armature puts the learning objective at the centre of the graph and defines it as
> "a measurable statement of intended learning outcome". But instructional design has many other ways
> of stating what learning is for: expressive outcomes that are discovered rather than specified,
> capabilities, enduring understandings, whole-task classes, entrustable professional activities,
> rubrics that define the target, knowledge components inferred from data. The literature review for
> the objectives tool (`docs/research/learning-objectives-literature.md`) found that the objectives
> model fits training better than education, and that a tool forcing every goal into behavioural form
> will be resisted. This record asks which kinds of intent the schema treats as first-class. It
> proposes, for now, one kind field on `LearningObjective` with a small set of values, critique and
> coverage rules that depend on the kind, and a softer definition of an objective; it names a family
> of intent types as the direction if a second client needs it. Proposed on 3 December 2026; seven
> open questions await Amos.
>
> **Overtaken on 7 December 2026**, before acceptance, by ADR-0076 (Status).

## Status

**Superseded (2026-12-11) by ADR-0076**, accepted that day with the rest of the core release, as the
note of 2026-12-07 below foresaw: its decision 3, the softened definition of an objective, is ADR-0076
decision 3, and its decisions 1 and 2 are left to the objectives tool's own records. Its text below is
kept as written.

Proposed (2026-12-03), drafted at Amos's request after the literature review's first draft. Takes up
part of research candidate ADR-0050 (*Stating the schema's pedagogical assumptions*,
`docs/research/adr-candidates.md`): the part that asks whether objectives as the central node is an
assumption to state or a choice to widen. It is candidate O8 in the review's ADR table. No schema
change, route or client revision has been made; nothing is built on it. Annotates no ADR yet; if
accepted, it amends the `LearningObjective` documentation in `schema/schema.json` (decision 3) and
bears on ADR-0071 (external alignment) and `docs/knowledge-components-plan.md`.

**Note (2026-12-07): overtaken before acceptance.** ADR-0076 (*Alignment Targets*, Proposed
2026-12-07) takes up this record's question with a different answer: a parent type above the
objective, the direction decision 5 below names, instead of a kind field on it. Amos set the kind
field aside on 2026-12-04 and affirmed the parent type on 2026-12-07. If ADR-0076 is accepted,
this record's status becomes Superseded by ADR-0076. Decision 3 below (the softer definition) is
carried there; decisions 1 and 2 (the kind field, and critique and coverage by kind) are left to
the objectives tool's own records. The text below is kept as written.

## Context

**What the schema assumes today.** `LearningObjective` is "a measurable statement of intended learning
outcome" and "the central node in the Armature artifact graph": needs generate it, items assess it,
activities target it, modules declare it. It carries an optional `bloomsLevel`, whose documentation
says items "should assess at the same or higher cognitive level". Competencies and standards from
outside frameworks reach the graph only through `ExternalAlignment` (ADR-0071); knowledge components
are planned separately (`docs/knowledge-components-plan.md`).

**What the review found** (claim IDs are rows in the evidence matrix's Claims tab):

- Whether measurability defines an objective is contested in the scholarly literature itself [C101]
  [C094]; critiques hold that the objectives model suits training but not education [C100], frames
  learners too narrowly [C112], or serves management more than teaching [C010] [C104].
- Objective text does not carry its meaning alone: teachers sharing one plan taught different things,
  and outcome statements read differently across programmes [C042] [C102] [C108].
- Accreditors and course-review standards nonetheless require outcome statements and their
  alignment [C201] [C203] [C204], so the behavioural objective will remain the most common kind.
- Some legitimate goals are activity-bound and should not enter the formal list [C037]; affective
  goals could not be written at lesson grain [C036].

**The kinds of intent in use** (a summary; the review did not search for these systematically, so
the list rests on the wider field as much as on the claims):

| Kind | Unit of intent | Example sources |
| --- | --- | --- |
| Performance objective | Observable behaviour, optionally with condition and criterion | Mager; IPI criteria [C005]; QM Standard 2 [C201] |
| Understanding | Big idea or enduring understanding, often with an essential question | Wiggins & McTighe; threshold concepts (Meyer & Land) |
| Expressive outcome | An encounter whose result is not fixed in advance | Eisner; Stenhouse's process model [C100] |
| Capability | What learners are able to be and do, with conversion conditions | Capability approach [C112] |
| Whole task / task class | A class of authentic tasks from simple to complex | 4C/ID; "work models" papers |
| Entrustable activity | A unit of professional work entrusted at levels of supervision | ten Cate (health professions) |
| Rubric-defined outcome | Criteria and performance descriptors | AAC&U VALUE [C205] |
| Knowledge component | A unit of knowledge inferred from performance data | KLI; DataShop KC models; [C013] |

Most of these coexist with objectives in practice; the question is what the graph treats as a unit
of intent, and whether the objectives tool serves all intent or only behavioural objectives.

## Decision (proposed, pending the open questions)

1. **One kind field on `LearningObjective`.** Add `intentKind`, an optional enum (questions 1 and 2)
   with a small first set: `Performance` (the default when absent), `Understanding`, `Expressive`,
   `Capability`. The type keeps its name; a migration is not needed because absence means
   `Performance`.
2. **Rules depend on the kind.** Critique findings that assume a behavioural objective
   (measurability, action verb, condition, criterion) apply to `Performance` only; other kinds get
   kind-appropriate findings or none (question 3). Coverage keeps counting every kind, but an
   `Expressive` or `Capability` objective evidenced by activities rather than items is reported as
   such, not as uncovered (question 4).
3. **A softer definition.** The `LearningObjective` documentation changes from "a measurable
   statement of intended learning outcome" to "a statement of intended learning"; measurability
   becomes a critique dimension for performance objectives (question 5).
4. **Neighbouring kinds stay where they are.** Outside competencies and standards stay
   `ExternalAlignment` targets (ADR-0071); knowledge components stay with the KC plan and link to
   objectives there; rubrics stay linked records (question 6). Whole tasks and entrustable
   activities are not added now.
5. **The direction, not the step.** If a second client needs non-objective intents to take part in
   coverage and alignment (the two-client test), a later ADR may introduce an abstract
   `LearningIntent` parent with `LearningObjective`, task classes and other kinds beneath it
   (question 7). This record does not take that step.

## Alternatives considered

- **A. Kind field on `LearningObjective`** (proposed). Lowest cost; keeps every existing read; lets
  the objectives tool stop forcing behavioural form. It keeps objectives as the centre, so it widens
  the assumption ADR-0050 names rather than removing it.
- **B. A family of intent types under one abstract parent.** The most honest model of the field;
  coverage and alignment could work across kinds. It changes the schema's central class, every read
  that walks from objectives, and the toolkit's vocabulary (ADR-0073), before any client has asked
  for a second kind of intent.
- **C. Objectives plus attached structures.** Task classes, rubrics, threshold concepts as records
  linked to objectives. Least schema change, but it keeps every other kind subordinate to an
  objective, which is the bias in question.
- **D. Leave other kinds to sibling tools.** Competencies to Crosswalk, KCs to the KC plan, rubrics to
  CoQui. Clean boundaries, but no view of intent as a whole, and the objectives tool would still
  treat every objective as behavioural.

## Open questions

1. **Which kinds are first-class at all.** *Recommendation:* the four in decision 1. Alternatives:
   `Performance` and one catch-all `Other` (simplest, but tells critique nothing), or the full table
   above (premature without clients).
2. **Field or scheme.** *Recommendation:* a plain enum field now. Alternative: treat intent kind as one
   more classification scheme under candidate O2 (pluggable schemes), which is more flexible but
   waits on that decision.
3. **Critique by kind.** *Recommendation:* behavioural checks for `Performance` only; for other kinds,
   only kind-neutral checks (vague wording, compound statements, missing rationale).
4. **Coverage by kind.** *Recommendation:* count every kind; report objectives evidenced only by
   activities as "evidenced by activity", not "uncovered". Alternative: exclude non-performance kinds
   from coverage, which hides them.
5. **The definition.** *Recommendation:* "a statement of intended learning", amending the
   `@documentation` comment only. Alternative: keep "measurable" and treat other kinds as drafts
   that critique keeps flagging (the review's open question 1).
6. **Knowledge components.** *Recommendation:* not an intent kind; they stay with the KC plan and
   link to objectives. Alternative: an `intentKind` of `KnowledgeComponent`, which would blur the
   line between stated intent and inferred structure.
7. **What triggers option B.** *Recommendation:* the two-client test: when two clients need a
   non-objective intent (for example task classes) to take part in coverage or alignment, write the
   `LearningIntent` ADR.

## Verification

None needed for this proposal: it relies on no database behaviour. If accepted, the schema change
(one optional enum field and a documentation edit) follows the usual path: `schema/schema.json`,
the schema checks in CI, and the vocabulary entries for the new terms (ADR-0073).

## Consequences

- **The objectives tool can serve designers who do not write behavioural objectives** without
  flagging their work as defective, which the review found is a main source of resistance.
- **Critique becomes kind-aware**, so its rules can stay strict for performance objectives, where
  accreditation and course-review standards apply.
- **Coverage stays comparable** across modules, with kind shown rather than hidden.
- **The central-node assumption is widened, not removed.** ADR-0050's statement of pedagogical
  assumptions, when written, should say so.
- **A later move to a family of intent types stays open** and has a stated trigger.
