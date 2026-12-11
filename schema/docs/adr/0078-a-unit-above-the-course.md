# ADR-0078: A Unit Above the Course: `Program`

> **In brief.** The largest unit of design Armature can name is a course. Two of four real
> designs written out by hand state aims above their course: a studio shares an aim with the
> sequence of studios it opens, and a clerkship answers to its school's graduation competencies.
> Declarations at every level (ADR-0077) also need a level above the course to be made at. This
> record proposes `Program`, a named unit that courses belong to, kept as minimal as `Course` is.
> A course may belong to no program, one or several, and nothing else about how courses, modules
> and lessons contain one another changes. Proposed on 7 December 2026, on the core Amos affirmed
> that day; four open questions. (ADR stands for Architecture Decision Record.)
>
> **Overtaken on 7 December 2026**, before acceptance, by ADR-0080 (Status).

## Status

**Superseded (2026-12-11) by ADR-0080**, accepted that day with the rest of the core release: a
program is a unit (ADR-0080 decision 1). The paragraph below, from when it was overtaken, and the
text after it are kept as written.

**Overtaken (2026-12-07) by ADR-0080**, proposed later the same day. That record replaces the four
classes of container with one, the unit, so a program becomes one level of it and needs no class
of its own. The general containment this record declined under Alternatives is what ADR-0080
proposes, on three more designs written out by hand since. If ADR-0080 is not accepted, this
record stands as drafted. Its text below is kept as written.

Proposed (2026-12-07), drafted at Amos's request with ADR-0076 and ADR-0077. On that day he
affirmed the shared core this record carries (row 7 of §6.1 in `intents-scope-restatement.md`;
the documents cited here by file name alone are the dated snapshots in
`docs/research/alignment-targets/`). No schema change, route or client revision has been made;
nothing is built on it.

On acceptance it would annotate ADR-0004 (a child that names several parents does so with a set)
and the `Course` documentation in `schema/schema.json`, which calls a course the top-level
container.

## Context

`Course` is documented as the "top-level container for a complete instructional design project"
and has no fields of its own (ADR-0010 deferred them). A `Module` names its course, and an
`Assessment` names its module (ADR-0004). Nothing sits above a course.

Three things ask for a level above it:

- **Designs state aims there.** Of the four designs written out by hand (ADR-0076, Context, "The
  evidence"), the studio syllabus states an aim shared across the sequence of core studios, above
  the studio itself, and the clerkship's objectives answer to graduation competencies that are
  the school's own outcomes.
- **Declarations need it.** ADR-0077 lets a unit say what it takes on. A program's outcomes, and
  the question of whether its courses together take them on, need a unit to be declared by.
- **Hubs vary.** One hub may hold a single module and another a whole program (Amos, 2026-12-04),
  so the level has to be available without being required.

The commonest program-level artifact, a curriculum map of courses against program outcomes, has
not yet been written out by hand (`fixture-corpus-examples.md`, entry 9). This record is
therefore kept to the least that the two designs and ADR-0077 need.

## Decision

### 1. `Program` is a unit of design above the course

```json
"Program": {
  "@type": "Class",
  "@inherits": "ArmatureDocument",
  "@key": { "@type": "Random" },
  "@metadata": { "armature": { "category": "artifact" } }
}
```

A program is a named body of courses designed to answer to shared aims: a degree program, a
sequence of studios, a set of micro-credentials, an onboarding program. Like `Course`, it has a
`label` and a `description` and no fields of its own until a design shows which it needs
(ADR-0010).

### 2. A course names its programs

```json
"Course": { "programs": { "@type": "Set", "@class": "Program" } }
```

The child names the parent (ADR-0004). The field is a set because one course commonly serves
several programs and the membership carries nothing of its own (ADR-0003). If membership comes to
carry something, such as required or elective, or a place in a sequence, it becomes a
relationship record by ADR-0003's rule.

### 3. A program is never required

A course with no program is complete, and no rule asks for one. A hub that holds one module of
one course is as valid as before.

### 4. Nothing else about containment changes

`Module.course` and `Assessment.module` stay required, and lessons are placed in modules as
today. A program does not contain programs, and no level above a program is modeled (open
questions 2 and 3).

### 5. What a program can do once it exists

It can be the `unit` of a declaration (ADR-0077) and of a coverage read (ADR-0079), and the
subject of a design note, a finding or a sign-off, like any design record.

### 6. The name, the vocabulary and the contract

- **The vocabulary.** "Program" is an avoided word in `packages/vocabulary/vocabulary.json`,
  because people used it for the desktop app. The avoided entry gains an allowed use, a program
  of study, as "save" has one for settings, and "program" enters as a term in
  `docs/naming-vocabulary.md` §12, in the pull request that builds this record (ADR-0073;
  open question 4).
- **The contract.** A dated entry in `docs/client-changes.md` and a revision in `REVISIONS`: a
  new type, and a new optional field on `Course`. Nothing a client reads today changes shape.

## Alternatives considered

- **General containment**: one abstract parent for every unit, with a reference to the unit it is
  part of, to any depth. It would cover a school above a program and a session below a lesson
  with no further change. Not taken: it is an abstraction over levels before any design needs a
  level that is not one of these four, and the four are different things to a designer, with
  different fields to come.
- **A text field on `Course` naming its program.** Text has no identity: it cannot declare
  anything, be the unit of a read, or be signed off.
- **The workspace or the hub as the program.** Those say who works where (ADR-0065, ADR-0072),
  not what was designed; one hub may hold several programs or part of one.
- **No level above the course**, with a program's aims written as targets a course holds. The
  aims would exist, but nothing could ask whether the courses together take them on.

## Open questions

1. **How a course belongs to a program.** *Recommendation:* a set on the course, as decided.
   Alternatives: a single optional reference, simpler and wrong for a course two programs share;
   a relationship record now, which adds a class for data no design has shown.
2. **An assessment or a lesson directly under a course.** The content-first course needed one
   placeholder module to hold its sessions and exams. *Recommendation:* not here; it belongs with
   the questions about assessments and activities the four designs raised
   (`intents-scope-restatement.md`, Problem 7).
3. **Levels above a program** (a school, an institution). *Recommendation:* wait; the clerkship's
   school can be recorded as the program until a design needs both.
4. **The name.** *Recommendation:* `Program`. Designers say "program outcomes" and "program
   level", and the vocabulary's objection is to another meaning. Alternative: `Curriculum`, which
   avoids the exception and is used as loosely for a course's content as for a program.

## Verification

None run, and none is expected to be new. A set of references on an artifact is what
`AssessmentItem.assesses` is, and a set without a minimum is absent when empty (ADR-0060
decision 1), which readers already handle.

## Consequences

**Positive**

- Aims stated above a course have a unit to belong to, and a program's declarations and its
  coverage can be asked for.
- A curriculum map becomes expressible: programs declare, courses declare, and a read compares.

**Negative**

- One more class with no fields of its own, added on two designs' evidence.
- A word the vocabulary avoids gains an exception.

**Neutral**

- Existing courses are unchanged; the seed gains a program only if a demonstration wants one.

## Related

- ADR-0003, ADR-0004 — sets, relationship records and children naming parents
- ADR-0010 — why `Program` starts with no fields
- ADR-0073 — the vocabulary and its avoided words
- ADR-0076, ADR-0077, ADR-0079 — drafted with this record
