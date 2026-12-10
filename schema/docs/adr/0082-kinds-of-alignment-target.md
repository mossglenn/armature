# ADR-0082: Kinds of Alignment Target: A Generic Target With a Kind, and a Class When Earned

> **In brief.** ADR-0076 put a parent type, the alignment target, above the learning objective,
> and left one question to a later record: how every kind of target after the objective is typed.
> Two shapes were on the table. One split the targets a design holds into families by what gives
> them authority, a designer's decision or evidence. The other held them as one type with the
> kind as a field. Three more designs written out by hand tested the two, and Amos settled the
> question on 7 December 2026. Where a target's authority comes from is recorded as findings and
> measurements about it, never as its type. A target that is not an objective is a *generic
> target*: one class, carrying the design's own word for its kind and, optionally, one of a short
> list of kinds the schema knows. A kind gets a class of its own only when it gains a field no
> other kind has, or when another record needs a reference that only it may fill. Topics and
> actions are the first kinds the schema knows. Whether the knowledge component earns a class is
> decided in the knowledge-components plan. A measured goal is a need, and `LearningNeed` is renamed
> `Need`. Proposed, and revised on 8 and 9 December; six open questions.
> (ADR stands for Architecture Decision Record.)

## Status

Proposed (2026-12-07). Amos settled the choice in conversation that day, after the hand
encodings ADR-0076 decision 7 asked for (three rounds in all) and a statement of the options
that remained. No schema change, route or client revision has been made; nothing is built on
it. The documents cited here by file name alone are the dated snapshots in
`docs/research/alignment-targets/`.

It settles decision 7 of ADR-0076 and names the home that record's decision 5 left unnamed. It
is drafted with ADR-0083 (a diagnosed cause is a finding). ADR-0076, ADR-0077, ADR-0079 and
ADR-0071, all Proposed, are revised to point at it. The class
it adds takes the category ADR-0076 gives an alignment target (that record's open question 1).

**Revised (2026-12-08), after the review of that date** (`docs/armature-adr-review-2026-12-08.md`)
**and by Amos's decisions that day.** A generic target has a state (ADR-0085). Decision 2 says that the
hub does nothing by kind but filter. Verification counts the departures from the tested shape in full
and says what would reopen decision 1.

**Revised (2026-12-09), by Amos's decision that day** while ADR-0083 was revised: an action map's measured
goal is a need, with no class or kind of its own, and `LearningNeed` is renamed `Need` (decision 11).
Decision 8 points at ADR-0083's `Diagnosis`. The rename is a breaking change, which the rest of this record
is not.

It is built in one breaking release with ADR-0076, ADR-0077, ADR-0079, ADR-0080 and ADR-0085 (ADR-0080
decision 9), though what it adds is additive. On acceptance it would annotate ADR-0010, whose section
on knowledge components left them "not modeled until the use case is concrete": decision 6 says where
that is decided, and that a class is one possible answer. It would also amend ADR-0001 and ADR-0009, where
`LearningNeed` and its link to evidence are named: the class is `Need` (decision 11).

## Context

### What was left open

ADR-0076 decision 7 named two shapes that fit four designs equally well:

- **Three families.** Targets a design holds split by what gives them authority: intents,
  decided by the designer, and model elements, hypotheses resting on evidence. Targets owned
  elsewhere are the third family.
- **One type with kind fields.** Targets a design holds are one class, with their kind and
  their basis (decided, or evidenced) as fields.

It stated the test before the next designs were opened: a tutor whose lessons take on knowledge
components, and an action map. If either needed what the families could not give, choose one
type with kind fields. If both fit the families with nothing left unphrasable, keep them.

### What the three rounds showed

| Design | What it holds | On the stated test |
|---|---|---|
| A tutor and its skill model (`trial-encoding-round-three.md`) | 16 knowledge components, taken on by two lessons | One condition of three met, on a reading partly constructed: for a course that adopts the content, the skill model is a hypothesis and is held by reference, and the families must file it as one or the other |
| An action map, the method's own example (`trial-encoding-round-four.md`) | One goal, five actions, five diagnosed causes | Not met. The goal is a need and the causes are findings, so the set of targets holds one kind |
| An action map, a published case (`trial-encoding-round-five.md`) | One goal, six behaviors, eight practice opportunities | Not met. The three kinds differ only by tier and carry no fields of their own |

Five things followed.

- **The basis field failed on its first real case.** A skill an author asserted and nobody has
  fitted is neither decided nor evidenced. In the published action map every value was the same.
- **Evidence was carried by other records in every round:** a finding or a measurement about
  the target.
- **Ownership held as a class boundary** (ADR-0071). With the `framework` an outside target
  names, it was all the tutor needed to tell an adopted skill from a section of a textbook.
- **Wrappers went.** A unit declares any target directly (ADR-0077). Under the families the
  tutor's two lessons needed 16 wrapper records, or a sixth amendment to the model.
- **No kind after the objective showed a field of its own.** The published case's designer also
  added four kinds of element that the method does not have.

### What the question became

By the rule as written, one met condition chooses one type with kind fields. The result was not
the clear one the rule was written to give: the met condition rests on a partly constructed
reading of a three-problem excerpt, and the families had their best case in the action-map
example. What the rounds agreed on was narrower than either shape. It left two things to decide:
how kinds after the objective are typed, and what a diagnosed cause is (ADR-0083). Tiers among a
design's own targets, the other question the rounds raised, had been answered the same day by
units that nest and by alignments between two targets a design holds (ADR-0080, ADR-0081). The
options were set out for Amos on 2026-12-07 (`intents-scope-restatement.md`, §9.9), and this
record carries his choice.

## Decision

### 1. Where a target's authority comes from is not its type

No class separates a target a designer decided on from one that rests on evidence, and no field
says which a target is. The split into `Intent` and `ModelElement` is not adopted, and neither
is a `basis` field.

What a design holds is the decision to hold it. A skill model fitted from learner data enters a
design when a person adopts it (`docs/knowledge-components-plan.md`, §1), and from then on it is
a target of the design like any other. What is known about its standing is a separate fact, and
it changes: asserted, then fitted, then perhaps refuted. That fact is carried by records about
the target: a `DesignFinding` with its evidence, a `LearningMetric` whose `subject` is the
target (ADR-0058), an `Attestation` (ADR-0028).

Ownership stays a class boundary. A target owned elsewhere is an `ExternalTarget` (ADR-0071).

### 2. A target that is not an objective is a generic target

```json
"GenericTarget": {
  "@type": "Class",
  "@inherits": "AlignmentTarget",
  "@key": { "@type": "Random" },
  "@metadata": { "armature": { "category": "artifact" } },
  "kind": { "@type": "Optional", "@class": "TargetKind" },
  "kindName": { "@type": "Optional", "@class": "xsd:string" },
  "state": { "@type": "Optional", "@class": "DesignState" }
}

"TargetKind": ["Topic", "Action"]
```

A generic target is an alignment target the design holds whose kind has no class of its own. Its
inherited `label` and `description` carry what it says.

- `kindName` is the design's own word for this sort of target: "topic", "essential question",
  "behavior", "big idea". Free text (ADR-0010).
- `kind` is the nearest kind the schema knows. It is optional. A target that fits none carries
  none, and nothing is refused for that.
- `state` says whether the target is a draft, accepted or ended (ADR-0085). A topic can so be held as a
  placeholder, as a draft objective is (ADR-0011), and dropped without being deleted.

`kind` exists for readers that are not the designer, as a unit's `level` does (ADR-0080
decision 2). A tool for action maps finds the actions whether a design calls them behaviors or
tasks, and a coverage read can be narrowed to topics (ADR-0079 decision 3). A designer sees
`kindName`. The hub filters by `kind` and groups by it, and does nothing else: no rule, default or
figure depends on it. A rule that did would be a decision record of its own.

| A target in a design | `kind` | `kindName` |
|---|---|---|
| A topic of a content-first course, such as pharmacokinetics | `Topic` | topic |
| A behavior in an action map | `Action` | behavior |
| An essential question of a unit | none | essential question |

### 3. The learning objective keeps its class, and a kind earns one by structure

`LearningObjective` stays a class (ADR-0076 decision 2). A kind moves from a value to a class
when either of these holds:

- it carries a field no other kind carries, as the objective carries `bloomsLevel` and
  `generatedBy`; or
- another record needs a reference that only this kind may fill, which is the test ADR-0017 used for
  when a type is worth having.

Being common, being computed over, or having a tool of its own is not the test. Each such move
is a decision record of its own.

### 4. What a move to a class costs

An identifier belongs to one class for the life of a database, and a write whose identifier
exists under another class is refused (ADR-0024 decision 4; constraint 12). So moving a kind to
a class gives every record of that kind a new identifier and rewrites every reference to it.
That is free while no records of the kind are kept, and operator work afterward (ADR-0062). Two
rules follow:

- A kind likely to earn a class is decided before designs of that kind are kept.
- A kind that has a class is not a value of `TargetKind`.

### 5. Topics and actions are the first kinds the schema knows

- **`Topic`:** what an activity, a reading or a question is about. This is the home ADR-0076
  decision 5 left unnamed.
- **`Action`:** something a person does on the job that can be observed. Both action maps hold
  them, one under the name "behavior", and the second tool is for action maps.

Every other kind seen so far goes by `kindName` alone until a reader needs to find it across
designs (open question 2).

### 6. The knowledge component is decided in its own plan

Two documents give two answers to how a question points at a knowledge component.

- `docs/knowledge-components-plan.md` (§4) gives a question a field of its own, `exercises`,
  typed to a `KnowledgeComponent` class. That keeps `assesses` meaning what coverage has made
  it mean, and lets an export to DataShop find the components without guessing. By decision 3
  that makes the knowledge component a class.
- ADR-0076 decision 4 lets `assesses` hold any alignment target, and the tutor was written out
  that way. It needs no class.

The plan's stage 3 chooses, with its stage 1 study as the evidence, before any design with
knowledge components is kept (decision 4). `KnowledgeComponent` is not a value of `TargetKind`
in the meantime. A note of this date on the plan lists what else it has to settle against the
records drafted since it was written.

### 7. A misconception waits for its trigger

No design written out so far holds a misconception. Today one is text in `ItemOption.purpose`,
and the knowledge-components plan (§9) makes it a record when that text repeats across
questions. When it does, it is a generic target, unless the link from an option to it needs a
reference of its own, which decision 3 would then judge.

### 8. A diagnosed cause is not an alignment target

A cause found by analysis (something in the work environment, a missing skill, a consequence
nobody sees) has an identity, a source and a history, and work is built to answer it. But an
activity built to answer a cause is still aimed at the action the cause blocks, and no unit
takes a cause on. So it is not a target, whatever else it is. ADR-0083 proposed that it is a finding;
its check failed on 2026-12-09, and that record now proposes a class of its own, `Diagnosis`, with a link
to what was built in answer. Its open question asks whether decision 7's misconception is one too, since
the reason given here seems to reach it. ADR-0076
decision 6 is reworded to say that identity is necessary and not sufficient.

### 9. Sets of targets are not typed by authority, and no set is a record yet

With decision 1, the three classes of set fall with the three families. What is left is whether
a set of the design's own targets is a record at all. Most are already something else:

- what a unit takes on is its declarations (ADR-0077), at any level (ADR-0080);
- an outside set is the `framework` named on its outside targets. A manifest of what else that
  framework holds is undecided, and is in ADR-0071's Open list;
- a skill model is the mappings at a commit, until two must be held together
  (`docs/knowledge-components-plan.md`, stage 9).

No record is added here (open question 5).

### 10. Reads, names and contract

- **Reads.** No new read. The list route filters generic targets by `kind` and `kindName`. A
  coverage read may be narrowed to one kind (ADR-0079 decision 3, revised) and breaks its
  summary out by kind as well as by class (ADR-0079 open question 5).
- **The vocabulary.** "Generic target" and the kinds enter `docs/naming-vocabulary.md` §12 and
  `packages/vocabulary/vocabulary.json` in the pull request that builds this record (ADR-0073).
  People meet a target by its kind, so the class name is mostly for developers.
- **The contract.** One class and one enum arrive in the release ADR-0080 decision 9 describes, in
  the same dated entry in `docs/client-changes.md` and the same revision.

### 11. A measured goal is a need, and the class is `Need`

The need and the action map's goal are the two records that serve similar purposes in the two
approaches: the gap a design starts from, with its evidence (ADR-0083, Context). Amos decided on
2026-12-09 that they are one class, with no common parent and no kind.

- **A goal that is measured and evidenced is a `LearningNeed`.** The method's own example was
  written out as one and lost only a target value, a date and an owner
  (`trial-encoding-round-four.md`). Those are optional fields, added with the first record for the
  action-map tool.
- **A goal that stands where an outcome stood is a target,** as the published case's was
  (`trial-encoding-round-five.md`): a generic target whose kind is waiting (open question 2), or an
  objective (open question 6). It is not a need.
- **No kind on the need.** A kind earns a class by structure (decision 3), and a stored word that
  changes nothing the hub does is not structure. A tool for action maps says "goal" from its own
  knowledge of the method.

Why the gap exists is neither a need nor a target. It is a `Diagnosis` (ADR-0083).

**`LearningNeed` is renamed `Need`** (Amos, 2026-12-09). The old name supposes the diagnosis: that
what is missing is knowledge or skill, so that learning is the answer. A measured goal is the gap
before that judgment, and a design that cannot say "this is not a training problem" finds only
training problems.

- The class is `Need`. Its key, category, parent and fields are unchanged. `NeedEvidenceLink`,
  `NeedPriority` and the field `NeedEvidenceLink.need` already say "need" alone and keep their
  names, as does `LearningObjective.generatedBy`.
- Its documentation says a gap between how people perform and how they should, grounded in
  evidence, and no longer "learner performance".
- It is a breaking change, made in the release of ADR-0080 decision 9, where the schema loads into
  a recreated database (ADR-0076, Verification). In place it would not go on the pinned store:
  `MoveClass` of a class a field is typed to is refused on 12.0.7 (check AY2), and two fields are
  typed to this one.
- The vocabulary's term stays "need". The identifier in its entry changes with the build.

## Alternatives considered

- **Three families** (the model of 2026-12-04, with six amendments by the end). Its split by
  authority is the part no design supported. The basis field, its field form, had no value for
  an asserted skill. The tutor paid for its class form in wrappers, or in a set filed under one
  of two true descriptions. Its best case, the action-map example, fits the schema as well
  without it, because a need, a target and a finding are already separate classes.
- **One type with kind and basis fields for every target a design holds,** the objective
  included. The objective has fields, a seed and every client, and ADR-0076 decision 2 keeps
  its class. The basis field is dropped for the reason above.
- **A class per kind** (`Topic`, `Action`, `KnowledgeComponent`, each under the parent). A field
  could require one kind, and the schema would list the kinds. But each kind needs a decision
  record, none after the objective has a field of its own, and a designer could not add one,
  where the published action map's designer added four.
- **A free name with no `kind`.** Simplest, and every tool guesses which targets are the topics.
- **A fixed list with no free name.** It trades the designer's word for ours, the trade ADR-0080
  turned down for levels.
- **`kind` and `kindName` on the parent,** so that an objective and an outside target carry them
  too. An objective's kind is its class, and what kind of thing an outside target points at is
  open question 4.

## Open questions

1. **The class name.** *Recommendation:* `GenericTarget`. Alternatives: `DesignTarget`, which
   pairs with `ExternalTarget` but also describes an objective; `Target`, plain as `Unit` is,
   but one word from the parent's short form (ADR-0076 open question 3).
2. **The values of `TargetKind`.** *Recommendation:* the two, added to when a reader needs to
   find a kind across designs. Seen and waiting: essential question (the unit of 18 sessions) and
   goal (the published action map). An enduring understanding is not waiting: by question 6's line
   it is a `LearningObjective`.
3. **Whether a generic target names the need that generated it,** as an objective does with
   `generatedBy` (ADR-0076 open question 5, moved here). The action-map example derives each of
   its five actions from a measured goal; the published case has no need behind its goal.
   *Recommendation:* not in this record. Add it with the first record for the action-map tool,
   whose method requires the link.
4. **Whether an outside target says what kind of thing it is.** The tutor did not force it: each
   lesson took on only knowledge components, and `framework` told them from a book's sections.
   *Recommendation:* not yet. Give `ExternalTarget` the same two fields the day a unit takes on
   outside targets of two kinds from one framework, or a bridge must find outside knowledge
   components.
5. **A record for a set of the design's own targets.** *Recommendation:* none until the
   trigger of the knowledge-components plan's stage 9 arrives, or a design names a set that is
   no unit's scope.
6. **Where an objective ends and a generic target begins.** An enduring understanding is a
   statement of intended learning. An essential question and a topic are not. A goal that
   stands where an outcome stood could be either. *Recommendation:* ADR-0076 decision 3 is the
   line: a statement of intended learning is a `LearningObjective`, whatever its tradition
   calls it, and the hub does not check. The kinds of objective stay with the objectives tool's
   records (ADR-0075 decisions 1 and 2).

## Verification

**The test, stated in ADR-0076 decision 7 before the designs were opened.**

| Condition for choosing one type with kind fields | Result |
|---|---|
| Tutor: an outside target must say that it is a knowledge component | Not forced |
| Tutor: it must carry evidence status | Not forced. A finding and a metric did the work |
| Tutor: the skill model must be both a domain model and a reference framework | Met, on the reading in which a course adopts the content |
| Action map: goals, actions and diagnosed causes must sit in one set and be handled differently | Not met, in the example or in the published case |

By the rule as written, the result is one type with kind fields. This record is nearer to that shape
than to the families and does not adopt it whole, as ADR-0076's note on its decision 7 says. It departs
in five places:

1. the basis field is dropped;
2. an outside target carries no kind for now (open question 4);
3. a kind may later earn a class (decision 3);
4. the objective keeps its class and is not a kind among the others;
5. no set of targets is a record (decision 9).

The rounds produced the first three. The fourth is ADR-0076 decision 2, and the fifth follows from what
other records already hold.

**Limits.**

- The encoder leaned to this result before the rounds and wrote all three encodings.
- The one condition met rests on a partly constructed reading of an excerpt of three problems.
- No design written out holds a misconception or a skill model fitted from data. Decision 1 has
  been tested on asserted skills and on diagnosed causes only.
- A move from a kind to a class (decision 4) has not been made.
- Everything was on paper. Nothing was written to a store.

**What would reopen it.**

- *Decision 1,* that authority is never the type: a skill model fitted from data whose components
  cannot be held beside asserted ones without the hub telling them apart. Stage 1 of the
  knowledge-components plan is where that would show.
- *Decision 2,* the one class: a design in which two kinds held as generic targets must be handled
  differently by the hub, in a way a check of `kind` in the invariants engine cannot express.

**Further tests.** No further paper round is planned for this record. The knowledge component
is tested by stage 1 of the knowledge-components plan, on a store.

**Platform checks.** None new. A concrete class with optional fields under an abstract parent
is what ADR-0076 already relies on for `LearningObjective`.

## Consequences

**Positive**

- A new kind of target is data. A design is saved with the kinds its designer uses, in the
  designer's words, with no decision record.
- Topics have their home, and the action-map tool can be planned on a class that exists.
- One split fewer to explain: a target is the design's or someone else's, and an objective or
  not.
- A target's evidence is recorded once, in the records that already hold evidence, and can
  change without the target changing class.
- The path to more structure is stated in advance, with its cost.

**Negative**

- The schema says less. Kinds held as generic targets are told apart by a field value, so
  checks by kind are rules in the invariants engine, and the schema lists two kinds, not every
  kind in use.
- `kind` can be wrong or missing, and `kindName` can be spelled three ways. Tools that group by
  either inherit that.
- Two classes can hold what a designer thinks of as one sort of thing (open question 6).
- Moving a kind to a class later gives its records new identifiers (decision 4).
- "Generic target" explains less than three named families did.

**Neutral**

- Every objective in the seed remains valid as it is.
- Nothing here changes what a unit may declare, what coverage may count, or how one target is
  aligned to another.

## Related

- ADR-0010 — a term beside free text first, structure when use shows it; annotated on acceptance
- ADR-0011 — a placeholder for a prerequisite not yet written
- ADR-0017 — when a type is worth having
- ADR-0024, ADR-0062 — identifiers belong to one class; repairs are operator work
- ADR-0028, ADR-0058 — attestations and metrics, which carry what is known about a target
- ADR-0071 (revised) — targets owned elsewhere, and alignments between targets
- ADR-0075 — kinds of objective, left to the objectives tool
- ADR-0076 — the parent type; this record settles its decision 7
- ADR-0077, ADR-0079 — declarations and coverage, revised to point here
- ADR-0080, ADR-0081 — units at every level, and what relates two levels of targets
- ADR-0083 — a diagnosed cause as a finding
- ADR-0085 — the state of a target, and how one ends
- `docs/knowledge-components-plan.md` — where the knowledge component is decided
- `trial-encoding-round-three.md`, `-round-four.md`, `-round-five.md` — the three rounds
