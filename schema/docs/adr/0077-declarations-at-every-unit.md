# ADR-0077: Declarations at Every Unit: What a Unit of Design Takes On, Declines or Hands Elsewhere

> **In brief.** Curriculum's oldest pairing is scope and sequence. Armature records sequence at
> every level, but scope at only one: a module declares the objectives it teaches. A course that
> works from a standards framework still has to choose which standards it takes on, a lesson
> serves some of its unit's goals and not others, and what a design leaves out, and why, is the
> decision most often lost. This record proposes one record for that choice at every level, the
> *declaration*: any unit of design, from a program to a group of activities inside a lesson, says it
> takes on an alignment target, and may say how far it takes it, on a scale the design names. It may
> say instead that it declines the target or hands it elsewhere, with the reason. It replaces the
> module-only record, which is a breaking change. Declaring is never required, and a reader can still
> derive what a unit's activities and questions reach. Proposed on 7 December 2026, on the core Amos
> affirmed that day, and revised that day and the next; three open questions since the review of 9 December.
> Accepted on 11 December 2026 with the rest of the core release; not yet built. (ADR stands for
> Architecture Decision Record.)

## Status

Accepted (2026-12-11, Amos), with ADR-0076, ADR-0077, ADR-0079, ADR-0080, ADR-0082 and ADR-0085,
as the core of one breaking release (ADR-0080 decision 9; ADR-0086, accepted the day before, is built
in it too). Accepted after a consistency review of the six that day, its fixes made while Proposed.
Nothing is built: no schema change, route or client revision has been made. Its open questions stay
open, each waiting for the case it names. The paragraphs below record how it was proposed and revised.

Proposed (2026-12-07), drafted at Amos's request with ADR-0076, on which it depends. On that day
he affirmed the shared core this record carries (row 3 of §6.1 in `intents-scope-restatement.md`;
the documents cited here by file name alone are the dated snapshots in
`docs/research/alignment-targets/`) and allowed the demonstration to break, so this record
replaces `ModuleObjective` instead of widening it. No schema change, route or client revision has
been made; nothing is built on it.

**Revised (2026-12-07, with ADR-0080).** `unit` is typed `Unit`, the one class of container that
ADR-0080 proposes, and decision 2 is reworded to match. Nothing else changes. If ADR-0080 is not
accepted, the field is typed `ArmatureDocument` and names a program (ADR-0078), a course, a
module or a lesson, as first drafted.

**Revised again (2026-12-07), by Amos's decision after the paper test of ADR-0080 and ADR-0081.**
A declaration gains `depth`, as values of a scale the design names, with `depthScale`, and
`assessedHere`, said apart from depth. Decision 7 is rewritten and open question 1 is closed.

**Revised a third time (2026-12-07, with ADR-0082 and ADR-0083).** Decision 3 says that a
target met by something other than training is not delegated. Decision 5 drops its reservation
about one target adopting another, which ADR-0082 settles.

**Revised a fourth time (2026-12-08), after the review of that date**
(`docs/armature-adr-review-2026-12-08.md`) **and by Amos's decisions that day.** `assessedHere` is
taken out until a second design shows the need (decision 7, open question 1). "Declared" and "taken
on" are told apart (decision 4). A declaration can end (ADR-0085). The rules the engine enforces are
listed once (decision 9), decision 8 follows ADR-0084, and the list below is completed.

It is built in one breaking release with ADR-0076, ADR-0079, ADR-0080, ADR-0082, ADR-0085 and ADR-0086
(ADR-0080 decision 9). Accepted, it (each a dated note of 2026-12-11 on the record named, unless marked for the build):

- supersedes ADR-0007, whose class goes. Its decision of 2026-10-18, that any client writes declarations
  through the generic routes, is carried as decision 6, and nothing else of it stays binding;
- amends ADR-0009 decision 4 (`roleRationale` becomes `rationale`, says more than why a role was given,
  and is required for two dispositions) and ADR-0029 (what "declared" means to the coverage read, with
  ADR-0079);
- settles the question ADR-0017 deferred, whether `roleRationale` is redundant once a declaration can
  carry notes: it is kept, since a reason given with the choice is the part worth keeping;
- annotates the records whose lists and examples name the class or its enum: ADR-0003, ADR-0004,
  ADR-0008, ADR-0012, ADR-0014, ADR-0016, ADR-0019, ADR-0024, ADR-0030, ADR-0056 and ADR-0066.

**Open questions reviewed (2026-12-09 to 10, Amos).** Question 4, the names, is closed as recommended.
Questions 1 to 3 stay open, each waiting for the case it names.

**Revised (2026-12-11), to ADR-0085 as rewritten that day.** A declaration no longer ends: one that
was a mistake, or that a revision of the design drops, is removed, a correction with its reason on
the commit, so `state` goes (decisions 1 and 3) and "declared" means a declaration there is
(decision 4). `Declined` and `Delegated` are unchanged: they are decisions, which keep a state of
their own class.

## Context

### What the schema records today

`ModuleObjective` is a module's declaration that it teaches an objective, with a `role`
(`Primary`, `Supporting`, `Prerequisite`), a `roleRationale` and a `sequence`; its key is a Hash
over `module` and `references` (ADR-0007). Coverage is counted per declaration (ADR-0029), and
the coverage read lists what a module's questions assess but the module never declared. Nothing
above or below a module can declare anything. A scope decision made anywhere else is a
`DesignNote` with the category `ScopeDecision`: text, which no read can count against.

### Where the idea came from

Amos, on 2026-12-04: a course that uses a standards framework still needs a scope selected from
that framework. The selection is the designer's own act even when every statement selected is
someone else's. Most design traditions have an instrument for it: priority standards, the
curriculum map, the exam blueprint, action mapping's question of whether training is the answer
at all.

### The evidence

From the four designs written out by hand (ADR-0076, Context, "The evidence"):

- **A unit selects from a framework.** The Understanding by Design unit lists four state
  standards among its goals. Without a record of the selection, a model can only say that the
  unit uses the framework, not which four standards.
- **Lessons select too.** Each of the unit's 18 sessions names one of its four essential
  questions and states an objective. Those are the only links the unit states between its
  sessions and its desired results.
- **Scope is sometimes derived, not declared.** The clerkship never says which professional
  activities it takes on. Its objectives reach twelve of thirteen, and nothing says whether the
  thirteenth was left out on purpose.
- **Reasons for leaving something out are rare but real.** One source of four states one: the
  pharmacology course says it emphasizes mechanisms over detail about individual drugs. The
  studio leaves each student's design position open, which reads as handing an aim to the
  learner. The other two sources say nothing about what was declined.
- **Depth did not appear.** No design marked a target as introduced, reinforced or mastered, or
  gave a level of any kind on what it takes on.

## Decision

### 1. `Declaration` replaces `ModuleObjective`

```json
"Declaration": {
  "@type": "Class",
  "@inherits": "DesignRecord",
  "@key": { "@type": "Hash", "@fields": ["unit", "target"] },
  "@metadata": { "armature": { "category": "relationship" } },
  "unit": "Unit",
  "target": "AlignmentTarget",
  "disposition": { "@type": "Optional", "@class": "Disposition" },
  "role": { "@type": "Optional", "@class": "DeclarationRole" },
  "sequence": { "@type": "Optional", "@class": "xsd:integer" },
  "depth": { "@type": "Set", "@class": "xsd:string" },
  "depthScale": { "@type": "Optional", "@class": "xsd:string" },
  "rationale": { "@type": "Optional", "@class": "xsd:string" }
}
```

| Field | Meaning | In `ModuleObjective` |
|---|---|---|
| `unit` | The unit of design that declares (decision 2) | `module` |
| `target` | The alignment target declared (decision 5) | `references` |
| `disposition` | What the unit does with it (decision 3) | New |
| `role` | `Primary`, `Supporting` or `Prerequisite`, as today, under the enum name `DeclarationRole`; now optional | `role`, required |
| `sequence` | Its order among the unit's declarations | `sequence` |
| `depth` | How far the unit takes the target, as one or more values of a scale the design names (decision 7) | New |
| `depthScale` | The name of that scale | New |
| `rationale` | Why it is taken on, in this role, or why not; free text (ADR-0010) | `roleRationale` |

One declaration per unit per target: a second write with the same two values is a replace
(ADR-0024 decision 3), and a client never supplies the id.

### 2. Any unit may declare

`unit` names a `Unit` (ADR-0080): a program, a course, a module, a lesson, or a unit at any other
level a design has, such as a group of activities inside a lesson. Units answer to one another
through their placements, so what one takes on can be read against what the units above it take
on (ADR-0081; ADR-0079, the `anchored` relation).

### 3. A declaration may say no

```json
"Disposition": ["TakenOn", "Declined", "Delegated"]
```

An absent `disposition` reads as `TakenOn`, so an ordinary declaration carries nothing extra.
`Declined` records that the unit considered the target and does not address it. `Delegated`
records that it is addressed elsewhere: by another course, by the workplace, by the learner. Where it
went is said in `rationale` until a client needs to follow it.

The test between `Delegated` and `TakenOn` is whether the target is still this design's to meet, and
not whether it is met by training. A fact left to a reference the workplace already keeps is
delegated. An action the design means to bring about with a job aid it makes is taken on, and what was
made for it can be named as the response to a diagnosis of why it is not yet met (`addressedBy`),
where that response is a record in the graph (ADR-0083).

A `Declined` or `Delegated` declaration carries a `rationale`; the engine refuses one without, as
it refuses a dismissed design issue without a resolution (constraint 11). Recording that something was
left out is a claim that a decision was made, and the reason is the part worth keeping. A design
that only fails to mention a target records nothing about it.

`role` belongs to a target taken on; a declined or delegated declaration has none.

A declaration that was a mistake, or that a revision of the design drops, is removed, with its
reason on the commit, and not declined (ADR-0085 decisions 1 and 5). `Declined` is a decision the
design still holds.

### 4. Declaring is never required, and scope can be derived

No rule asks a unit to declare anything, and no rule asks for a declaration before an activity
or a question may point at a target. Three words keep what a unit says apart from what it does:

- **Declared:** the unit has a declaration for the target, whatever its disposition.
- **Taken on:** the unit has declared the target and neither declined it nor handed it elsewhere.
- **Reached:** the unit's activities or questions point at the target, declared or not.

The differences between them are information:

| The target is | Which means |
|---|---|
| Taken on and not reached | A gap |
| Reached and not declared | What the coverage read already lists as undeclared |
| Declined or delegated, and still reached | The decision or the artifact is out of date. The coverage read lists these apart (ADR-0079 decision 7) |

All of them are reads at a commit and none is stored (ADR-0056). ADR-0079 says how coverage uses them,
including whether the units inside a unit together take on everything it has taken on.

### 5. A declaration names any alignment target

`target` is typed `AlignmentTarget` (ADR-0076): an objective, a generic target of any kind
(ADR-0082), or a target owned elsewhere (ADR-0071, revised). A course that takes on four
standards has four declarations that name them, and restates nothing.

No target of the design adopts an outside target on a unit's behalf. Adoption was how the model of
three families (ADR-0076 decision 7) let a design take on an outside item, and ADR-0082 does not take
that model: the unit declares the outside target itself.

### 6. Any client writes declarations, with the target when it creates both

Declarations are written through the generic document routes by any client, and the hub does not
restrict who writes them (ADR-0007, later change of 2026-10-18, carried). A tool in which a
designer writes a new objective inside a module writes the objective and its declaration in one
request, the declaration reaching the objective by `@capture` and `@ref`, so the designer never
takes two steps. That is the tool's work, not a rule of the hub.

### 7. Depth is a value of a scale the design names

The first draft added no depth, since none of the four designs then written out carried one. A
curriculum map written out since carries one in every cell: 36 marks of introduced, developed or
mastered across 35 cells, on a scale its legend says it took from its accreditor
(`trial-encoding-round-six.md`). Amos decided the form on 2026-12-07.

- **`depth`** holds how far the unit takes the target, in the scale's own words: "Introduced",
  "Developed". It is a set because one cell of that map holds two values. Absent means the
  design does not say.
- **`depthScale`** names the scale the values come from, so that "Mastered" in one design is not
  read as "Mastered" in another. The hub does not know a scale's values or their order. When
  classification becomes a record of scheme and value (review candidate O2), depth is expected
  to become one use of it.
  A design that marks depth and names no scale is written without one, and nothing is refused for it.

**Where a target is assessed is not added** (Amos, 2026-12-08, changing the decision of the day
before). The same map writes a letter "A" beside every "mastered" mark, which probably says that the
course is where the program assesses the outcome. Its legend does not define the letter. The map has
another undefined letter, for which ADR-0080 waits (its open question 7), and this one is treated the
same way (open question 1). Whether a question in the unit in fact assesses the target is what
coverage reads (ADR-0079).

A mastery threshold on a tutor's lesson is also a depth: a number on a named scale
(`trial-encoding-round-three.md`).

**Source** (assigned from above, or chosen) is still not added. No design states it. The
literature review asks for mandated objectives that a course team cannot reword
(`docs/research/learning-objectives-literature.md`, candidate O5), which is where the need will
first be concrete (open question 2).

### 8. Names and contract

- **The vocabulary.** "Declared objective" becomes "declared target" in
  `docs/naming-vocabulary.md` §12 and `packages/vocabulary/vocabulary.json`, in the pull request
  that builds this record (ADR-0073). "Assessed but not declared" keeps its meaning.
- **What the entry covers.** "Declared target" is the record. "Taken on" enters beside it, with the
  meanings of decision 4, since coverage counts over what is taken on (ADR-0079).
- **The contract.** A breaking change, made as ADR-0084 says, in the release ADR-0080 decision 9
  describes.
- **What a client must change.** It writes and reads `Declaration` for `ModuleObjective`; `role` may
  be absent; and a declaration may say no, so a client that takes every declaration for a target
  taught has to read `disposition`.
- **The rename table:**

  | Before | After |
  |---|---|
  | `ModuleObjective` | `Declaration` |
  | `module`, `references`, `roleRationale` | `unit`, `target`, `rationale` |
  | The enum `ObjectiveRole` | `DeclarationRole`, with the same values |

- **The migration route.** None is built; each database is recreated and seeded again.
- **The constraints.** None is withdrawn. Constraint 7 names `ModuleObjective`, and ADR-0079
  decision 9 restates it.
- **The seed.** Each `ModuleObjective` becomes one `Declaration` of the same module and objective.

### 9. What the engine refuses

Each takes a constraint number when it is built.

| Rule | Enforced? |
|---|---|
| A `Declined` or `Delegated` declaration has a `rationale` (decision 3) | Refused |
| `role` and `depth` only on a target taken on (decisions 3 and 7) | Refused: a reader would otherwise count a role or a depth the unit does not have |
| `depthScale` only beside `depth` | Refused: a scale with no value says nothing |
| `depth` without `depthScale` | Allowed (decision 7) |
| A sequence unique among a unit's declarations | Not checked, as today |

## Alternatives considered

- **Adoption instead of a declaration.** A target of the design adopts an outside target, and the
  unit's own targets are its scope. It keeps today's module record, at the cost of a wrapper for
  every outside target taken on (four for the unit above), and it has no place for a target
  declined.
- **One relationship class per level** (`CourseObjective`, `LessonObjective`, and so on). Four
  classes for one relation, each to be kept alike.
- **Declaring a whole set only**: this course uses that framework. It cannot say which four
  standards. A unit naming the sets it works from may still be wanted; no set is a record yet
  (ADR-0082 decision 9), and such a field would sit beside this one.
- **Scope as design notes only**, as today. A note can explain a scope; nothing can be counted
  against it. The `ScopeDecision` category stays for reasoning about a unit's scope as a whole.
- **A disposition required for every target of an assigned set.** Paperwork: the sources rarely
  say what they left out, and a field that must be filled gets filled with guesses.

## Open questions

1. **Where a target is assessed for the level above.** Depth, the question that stood here, was closed
   on 2026-12-07 (decision 7). *Recommendation:* add an optional field when a second design marks it or
   a source defines the mark. It can be added without breaking anything.
2. **Source.** *Recommendation:* wait for the objectives tool's record on mandates, and add
   `Assigned` and `Chosen` there if it needs them on the declaration and not on the target.
3. **An assessment as a declaring unit.** An exam blueprint is a scope for an assessment.
   *Recommendation:* not yet; no design written out so far has one, and the unit's performance
   task raises a different question (rubric criteria, which have no home).
4. **The names `Declaration` and `unit`.** `LearningMetric.unit` already means a unit of
   measurement, and designers use "unit" for one level of a course. *Closed on 2026-12-09 by Amos's decision, as recommended:* keep both
   names: `Declaration` matches the word people already see, and `unit` is the plainest word for
   "whichever level this is" (ADR-0080 decision 9 keeps the two senses of "unit" apart).
   Alternatives: `TargetDeclaration`; `container`, the naming document's word for these classes.

## Verification

None run, and none is expected to be new. A Hash key over two reference fields, one of them typed
to an abstract class, is what `Attestation` has over `subject`, and `ModuleObjective` is already
found and replaced by its key fields without its id (check X1c). The store checks that a
referenced document exists, not its class (check L); the engine checks that `unit` is a `Unit` and
`target` an `AlignmentTarget` (constraint 0).

## Consequences

**Positive**

- A course's selection from a framework is recorded as the course's own decision, with nothing
  restated.
- Coverage has a denominator that means something: gaps against what a unit took on, not against
  everything a framework holds.
- What was left out, and why, has a home that reads can find.
- Whether the lessons of a module, or the courses of a program, together take on what the level
  above declared becomes a question the graph can answer.

**Negative**

- A breaking change to the record every coverage figure starts from; every client that writes or
  reads module declarations changes.
- A declaration no longer means that a target is taught. A reader has to look at `disposition`.
- `disposition` may go largely unused: the sources rarely say what they declined.

**Neutral**

- A design that declares nothing is still a valid record, and its reached scope is still
  readable.

## Related

- ADR-0003, ADR-0004, ADR-0024 — relationship records, their keys and replace
- ADR-0007 — `ModuleObjective`, superseded on acceptance
- ADR-0008, ADR-0012, ADR-0014, ADR-0016, ADR-0019, ADR-0030, ADR-0066 — records that name the class or its enum; annotated
  on acceptance
- ADR-0009, ADR-0017 — the reason beside the role; amended, and its question settled
- ADR-0010 — why the source, and where a target is assessed, wait
- ADR-0020 — the precedent for a reason required with a status (constraint 11)
- ADR-0029, ADR-0056, ADR-0079 — coverage, which reads declarations
- ADR-0071 (revised), ADR-0076 — drafted with this record
- ADR-0080, ADR-0081 — units and target links; this record revised with them
- ADR-0082, ADR-0083 — kinds of target, and diagnoses and what answered one or a design issue
- ADR-0073 — the vocabulary
- ADR-0084, ADR-0085 — how a breaking change is made, and how a declaration is removed
