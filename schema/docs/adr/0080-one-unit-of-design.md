# ADR-0080: One Unit of Design at Every Level

> **In brief.** Armature names four levels of container, each with a class of its own: a program
> (proposed this morning), a course, a module and a lesson. Seven designs written out by hand use
> other levels, skip some of these, or call them by other names, and three of the seven needed an
> invented module or course before they could be saved. This record proposes one class in their
> place, the *unit*: a named container of design work that holds other units, activities and
> assessments, to any depth, under whatever name its design uses. A unit may also say which of the
> four standard levels it is nearest to, so that a tool or an export can still find "the module".
> A unit is placed in another by a link, since designs reuse lessons and share courses. What a
> unit takes on stays as ADR-0077 drafted it; with units nested freely, the scope of one level
> can be read against the scope of the level above (ADR-0079, ADR-0081). This is a breaking change:
> every tool that names a course, a module or a lesson has to change. Proposed on 7 December
> 2026 at Amos's suggestion and revised the next day; seven open questions. It would replace
> ADR-0078 and the classes `Course`, `Module` and `Lesson`. (ADR stands for Architecture Decision
> Record.)

## Status

Proposed (2026-12-07). Amos proposed the idea in conversation that day, after five rounds of
writing real designs out by hand, and asked for it to be drafted and tested on two designs not
yet read: a course map and a curriculum map with levels. The test is stated under Verification
and was written before either source was opened. No schema change, route or client revision has
been made; nothing is built on it. The documents cited here by file name alone are in
`docs/research/alignment-targets/`.

**Revised (2026-12-08), after the review of that date** (`docs/armature-adr-review-2026-12-08.md`)
**and by Amos's decisions that day.** A unit and its links can end (ADR-0085), without which a unit
could be placed and never moved. Decision 6 gives every numbered constraint its fate, decision 9
follows ADR-0084 and says that the core is one release, and decision 10 says what becomes of the
other reads that took a module. `level` keeps its name, and the vocabulary's word for coverage
changes instead.

On acceptance it would:

- replace ADR-0078 (Proposed; marked overtaken), whose `Program` becomes a unit;
- supersede ADR-0064 decisions 1 to 5 (the class `Lesson`, its two junctions, constraints 4 and 6,
  and the names in the module-content response). Its decision 6 stays binding: an assessment is not
  content in ADR-0005's sense, and coverage and formative use are untouched;
- amend ADR-0005 (one sequence namespace per module and one per lesson become one per unit) and
  ADR-0004 (`Module.course` becomes a link, and `Assessment.module` becomes `Assessment.unit`);
- annotate the records whose lists and examples name what it replaces: ADR-0003, ADR-0014, ADR-0016,
  ADR-0017, ADR-0061 and ADR-0066. One note in each says that this record is the key to the older
  names, as ADR-0064 did for its own;
- change the documentation of `Course`, `Module` and `Lesson` in `schema/schema.json`, which go.

ADR-0077 and ADR-0079 are revised with it. ADR-0081 is drafted with it.

## Context

### What the schema has

A `Course` has no fields. A `Module` names its course, and must. A `Lesson` is placed in a module
by a `ModuleLessonLink`. An activity is placed in a module by a `ModuleActivityLink` or in a
lesson by a `LessonActivityLink`. An `Assessment` names its module, and must. ADR-0064 chose the
name "lesson" because it names a container by its role, and kept lessons flat. ADR-0078 proposed
`Program` above the course and declined general containment, "an abstraction over levels before
any design needs a level that is not one of these four".

### What the designs show

| Design | Its levels, in its own words | What today's classes force |
|---|---|---|
| Clerkship table | School, clerkship | A level above the course (ADR-0078) |
| Studio syllabus | Sequence of studios, studio | The same |
| Unit of 18 sessions | Unit, session | Nothing, once the unit is called a module and a session a lesson |
| Content-first course | Course, session | One placeholder module |
| Tutor | Course, lesson; one lesson in two courses under two names | Three placeholder modules; the second name has no field |
| Action-map example | A project with no course | A placeholder course and a placeholder module |
| Action-map case | Series, micro-credential, micro-learning, lesson, practice opportunity | Four fit exactly; the fifth, a group inside a lesson, has no record |

(`trial-encoding-two-fixtures.md` and the rounds that follow it, to
`trial-encoding-round-five.md`.)

Four things follow.

- **Levels are skipped.** Three designs needed a container nobody designed.
- **Levels are added.** One design groups activities inside a lesson, and that group takes on a
  target of its own. Without a record for it, the design's practice opportunity had to be written
  either as an activity or as a target, and each reading lost a question
  (`trial-encoding-round-five.md`, Section 3).
- **Levels are named locally.** Clerkship, studio, session, micro-learning.
- **Containers are reused.** One lesson sits in two courses under two names.

The schema has also been growing by a class per level: `Program` was proposed in December, above
three that exist. And the simpler of the two candidate models of 5 December already wrote these designs
out as a unit with sub-units ("Unit HST.151; sub-units: 17 sessions").

### What changed since ADR-0078

That record declined this shape for want of a design that needed a fifth level. Three rounds
later one design needs a fifth, three need fewer than four, and none of the names is fixed.

## Decision

### 1. `Unit` is the one container of design work

```json
"Unit": {
  "@type": "Class",
  "@inherits": "ArmatureDocument",
  "@key": { "@type": "Random" },
  "@metadata": { "armature": { "category": "artifact" } },
  "level": { "@type": "Optional", "@class": "UnitLevel" },
  "levelName": { "@type": "Optional", "@class": "xsd:string" },
  "state": { "@type": "Optional", "@class": "DesignState" }
}
```

A unit is a named part of a design that holds other units, activities and assessments, and that
can say what it takes on (ADR-0077). Its inherited `label` is its own name ("HST.151", "Module 3",
"Curious conversations"). It replaces `Course`, `Module`, `Lesson` and the proposed `Program`.
`state` says whether it is a draft, accepted or ended (ADR-0085).

### 2. A unit says what its design calls it, and may say which standard level it is nearest

```json
"UnitLevel": ["Program", "Course", "Module", "Lesson"]
```

- `levelName` is the design's own word for this sort of unit: "clerkship", "micro-learning",
  "session", "period". Free text (ADR-0010).
- `level` is the nearest of the four levels the schema has named until now. It is optional. A
  unit that fits none carries none, and nothing is refused for that.

`level` exists for readers that are not the designer. A question-authoring tool asks for coverage
of "the module"; an export to a delivery platform needs a course and its modules; a comparison of
practice across institutions needs like set beside like. A designer sees `levelName`.

### 3. A unit is placed in another by a link

```json
"SubunitLink": {
  "@type": "Class",
  "@inherits": "DesignRecord",
  "@key": { "@type": "Hash", "@fields": ["unit", "subunit"] },
  "@metadata": { "armature": { "category": "relationship" } },
  "unit": "Unit",
  "subunit": "Unit",
  "sequence": { "@type": "Optional", "@class": "xsd:integer" },
  "placedAs": { "@type": "Optional", "@class": "xsd:string" },
  "state": { "@type": "Optional", "@class": "LinkState" }
}
```

| Field | Meaning |
|---|---|
| `unit` | The containing unit |
| `subunit` | The unit placed in it |
| `sequence` | Its order among what the containing unit holds (decision 5). Absent means unordered |
| `placedAs` | The name the subunit goes by in this place, where that differs from its own `label` |
| `state` | `Ended` when the subunit is no longer placed here (ADR-0085). Absent means in force |

A unit may be placed in several units: a lesson two courses use, a course two programs share.
A unit placed nowhere is the top of its design. Moving a unit ends one link and adds another, in one
commit; dropping a unit from the design ends the unit (ADR-0085 decision 3).

The engine refuses a link that would make a unit its own ancestor, and refuses nothing else about
shape. It is the first rule on a write that walks the graph. A cycle of prerequisites is left to the
linter, because it is a mistake in a design that still reads. A unit inside itself has no top, no
content that ends and no coverage, so every read that goes down through units depends on there being
none. The rule looks only at links in force, and takes a constraint number when it is built.

The link is a record and not a field on the child, because placement carries order and a local
name, and because one child has several parents (ADR-0003's rule for when a set becomes a
relationship record).

### 4. Activities and assessments belong to units

```json
"UnitActivityLink": {
  "@type": "Class",
  "@inherits": "DesignRecord",
  "@key": { "@type": "Hash", "@fields": ["unit", "activity"] },
  "@metadata": { "armature": { "category": "relationship" } },
  "unit": "Unit",
  "activity": "LearningActivity",
  "sequence": { "@type": "Optional", "@class": "xsd:integer" },
  "state": { "@type": "Optional", "@class": "LinkState" }
}
```

`Assessment.module` becomes `Assessment.unit`, typed `Unit`, still required. An activity or an
assessment may sit in a unit at any level: an exam directly in a course, a practice activity in a
project that has no course.

### 5. One order per unit

A unit's subunits and its activities share one sequence, as a module's lessons and activities do
today: `SubunitLink.sequence` and `UnitActivityLink.sequence` are unique across both within a
unit, among links in force (ADR-0005, constraint 3). The rule is the same; it applies at every unit.
For a course that is new: `Module.sequence` was never checked, and the modules of one course will now
each need a position of their own or none. An assessment has no place in that order today and gains
none here.

### 6. What is replaced

| Today, or in ADR-0078 | Under this record |
|---|---|
| `Program`, `Course`, `Module`, `Lesson` | `Unit`, with `level` set to match |
| `Course.programs`, `Module.course`, `ModuleLessonLink` | `SubunitLink` |
| `Module.sequence` | `SubunitLink.sequence` |
| `ModuleActivityLink`, `LessonActivityLink` | `UnitActivityLink` |
| `Assessment.module` | `Assessment.unit` |

`ActivityItemLink` and `ItemInstance` are unchanged: an activity still holds its formative
questions and an assessment its placed ones.

Every numbered constraint that names something replaced here:

| Constraint | Its fate |
|---|---|
| 0, a reference's class | Kept. Its example, `Module.course`, goes |
| 3, one order across a module's activities and lessons | Restated: one order across a unit's subunits and activities, among links in force |
| 4, one order within a lesson | Folded into 3, since a lesson is a unit |
| 6, a lesson contains no lesson | Withdrawn |
| 7, coverage is never stored | Kept; restated by ADR-0079 decision 9, since it names `ModuleObjective` |
| New: a unit is not its own ancestor | Numbered when built (decision 3) |

Constraints 1 and 2 are ADR-0076's to state. The rest name nothing that changes.

### 7. Nothing is required of a design's shape

No unit needs a parent, a child or a level. The hub does not check that a module sits under a
course or that levels descend in order. A design with one unit and three activities is complete.
What today's schema enforced (a module has a course, an assessment has a module) becomes, at
most, something a read reports.

### 8. What a unit can do

It can be the `unit` of a declaration (ADR-0077) and of a coverage read (ADR-0079), and the
subject of a design note, a finding or a sign-off, like any design record. Because units nest,
what one unit takes on can be read against what the units above it take on (ADR-0081).

### 9. The name, the vocabulary and the contract

- **The name.** ADR-0064 set "unit" aside as a name for the lesson level, because the word
  usually means a level above a module. Here it names no level. The vocabulary already defines a
  module as "a unit of a course".
- **Two collisions with "unit".** `LearningMetric.unit` is a unit of measure, and `?unit=` on the
  item-statistics read filters by it. Both keep their names. No read takes a unit of design as a
  parameter called `unit`: coverage and content take it in the path, alignment as `scope`
  (decision 10).
- **The word "level".** The vocabulary holds "level" for how well one objective is covered
  (`coverage-level`; `docs/naming-vocabulary.md` §12). Amos decided on 2026-12-08 that the unit keeps
  the word, which is the natural one for a curriculum, and that the coverage term changes to
  **degree of coverage**. The viewer does not show the old term, so the change is to the entry, its
  table row and the avoided word that points at it ("verdict").
- **The word "program".** The vocabulary avoids it on pages, where it meant the desktop app. A unit's
  level is an allowed use, as ADR-0078 arranged.
- **The vocabulary.** "Unit" enters `docs/naming-vocabulary.md` §12 in the pull request that
  builds this record, and "module", "lesson" and "course" become values of `level` (ADR-0073).
- **The contract.** A breaking change, made as ADR-0084 says: a dated entry in
  `docs/client-changes.md` headed **Breaking**, and a marked revision before which nothing is served.
- **One release.** ADR-0076, ADR-0077, ADR-0079, this record, ADR-0082, ADR-0085 and ADR-0086 (added
  2026-12-09: `DesignFinding` renamed `DesignIssue`; ADR-0082 decision 11, added the same day, renames
  `LearningNeed` `Need`) are built as one
  breaking release (Amos, 2026-12-08: nobody uses Armature in production, so breaking changes are
  better made all at once, with no compatibility kept). They need one another: a declaration names a
  unit and a target, and coverage reads declarations. ADR-0071 with ADR-0081, and ADR-0083, are
  additive and follow when each is ready. The records are accepted in the same three steps.
- **What a client must change.** Three classes become `Unit`, and three links become two: six classes
  leave `schema.json` and three arrive. `Module.course` and `Module.sequence` move to a link.
  `Assessment.module` is `Assessment.unit`. The reads change as decision 10 and ADR-0079 say.
- **The rename table** (ADR-0084 decision 6):

  | Before | After |
  |---|---|
  | `Course`, `Module`, `Lesson` | `Unit`, with `level` set to match |
  | `ModuleLessonLink` (`module`, `lesson`) | `SubunitLink` (`unit`, `subunit`) |
  | `ModuleActivityLink` (`module`), `LessonActivityLink` (`lesson`) | `UnitActivityLink` (`unit`) |
  | `Assessment.module` | `Assessment.unit` |
  | `Module.course`, `Module.sequence` | No rename: each module's pair becomes a `SubunitLink` |

- **The migration route.** None is built. No instance holds work to keep, so each database is
  recreated and seeded again (ADR-0084 decision 4). If one ever had to be carried across, it would
  need both of that decision's routes: the store's operations for the renames, and an operator's
  script for `Module.course`. Three classes fold into one, so two records with the same key in
  different classes (`Course/intro` and `Module/intro`) would collide, and the script would have to
  look for that first.

### 10. The other reads that took a module

Coverage has a record (ADR-0079). The rest change as little as the unit allows:

| Read | Today | Under this record |
|---|---|---|
| Module content | `GET /intelligence/module-content/:moduleId`, two levels, entries of kind `activity` or `lesson` | `GET /intelligence/content/:unitId`, to any depth, entries of kind `activity` or `unit`, each unit with its `level`, `levelName` and `placedAs` |
| Alignment | `?module=`, or every objective | `?scope=<unitId>`, which takes in the units inside it, or every objective. It compares Bloom's levels, so it stays a read over objectives; `itemsWithoutObjective` becomes `itemsWithoutTarget` (ADR-0076) |
| Trace | Starts at a module among others, and gives each record its modules as context | Starts at a unit, and gives each record the units it sits in, up to the top |
| Item statistics, impact, attestations, the path read | No module in the request | Unchanged, apart from the names of classes |

The field names of the responses are settled in the build and listed in the client entry.

## Alternatives considered

- **Four classes and `Program`** (ADR-0078). A fifth level, a skipped level and a local name each
  need a workaround or another class.
- **An abstract `Unit` with the four as subclasses.** Role names stay in the schema and the links
  can be typed. A group inside a lesson still needs a new class, and every pair of levels that
  may nest needs its own link or a rule.
- **A free name with no `level`.** Simplest, and it leaves every tool to guess which unit is the
  module.
- **A parent field on the unit.** A tree, where two designs already show a unit with two parents,
  and nowhere to put order or a local name.
- **Unlimited depth with a fixed list of level names to choose from.** It trades the designer's
  word for ours, which is the complaint this record answers.

## Open questions

1. **Is an assessment a unit?** It is an ordered container, as ADR-0064 observed. *Recommendation:*
   not here. Coverage counts questions placed in assessments, and that meaning should not move in
   the same change.
2. **The values of `level`.** *Recommendation:* the four, added to on evidence. A design that
   needs "session" or "week" as a standard level has not been seen.
3. **Should a read report odd shapes** (a course inside a lesson, a module with no course)?
   *Recommendation:* yes, as observations in the linter, never as refusals. A unit inside itself is the
   one exception (decision 3).
4. **Defaults when a unit has several parents.** A read that looks "upward" from a reused lesson
   finds two courses. *Recommendation:* reads answer for all parents and name each; a caller may
   name one.
5. **The name.** *Recommendation:* `Unit`. Alternatives: `Segment`, which collides with nothing
   and means nothing to a designer; `Section`, which delivery platforms use for one level.
6. **Fields that belong to one level** (credit hours on a course, duration on a lesson).
   *Recommendation:* wait for a design that needs one (ADR-0010); then decide between a field on
   `Unit` and a subclass.
7. **What a placement says about membership** (required, elective). The curriculum map in the
   paper test marks 10 of its 13 rows with a letter it does not define. *Recommendation:* add an
   optional field to `SubunitLink` when a design states the meaning. ADR-0078 expected this of
   the day membership carried something.

## Verification

**The paper test, stated before either source was opened.** Two designs are written out by hand
against this record and ADR-0081: a completed course map (University of Arizona) and a curriculum
map with levels (California State University, East Bay, B.A. History), both named in
`fixture-corpus-examples.md` and neither yet read.

This record passes if:

1. every container either source names is written as a unit under the source's own name, with
   none invented and none left out;
2. each unit either takes one `level` value that a reader of the source would accept, or takes
   none;
3. nothing either source says about order or membership needs a field this record lacks.

It fails on a placeholder, on a container with no home, or on a `level` value that misdescribes.

**Result (2026-12-07; `trial-encoding-round-six.md`).** Three designs were written out: the
Arizona course map, a small instructional course map from Eastern Illinois University added
during the test, and the curriculum map.

| Condition | Result |
|---|---|
| 1. Every container is a unit, none invented | Met: 42 units. The curriculum map has four rows that are groups of courses, which take no `level` and which four fixed classes could not hold |
| 2. An acceptable `level`, or none | Met: 37 units take one; the university and the four groups take none |
| 3. Nothing about order or membership lacks a field | Not met in one place: a mark, "R", on 10 of 13 course rows, most likely "required", which the source does not define (open question 7) |

**The verdict: passed on containers and levels, not on membership.** By the rule as stated, one unmet
condition of three is not a pass. The record is proposed with that condition unmet, because the mark
has no meaning in its source to give a field (open question 7), and an optional field on the link can
be added later without breaking anything.

Two things the test adds. Both course maps also fit today's classes, apart from written
assignments that belong to lessons, so the unit was tested hard only by the curriculum map. And
"lesson" names a container in one course map and a material in the other.

**Platform checks.** A class that references itself through a junction is what
`PrerequisiteRecord` is for objectives, so the store has shown the shape. Refusing a cycle on
write is new: the engine walks upward from the containing unit. The path read already stops at a
node it has visited (ADR-0074), so a cycle that slipped in would not hang a read.

## Consequences

**Positive**

- A design is saved in the shape and the words it has. No container is invented.
- A group inside a lesson can take on a target, so a practice opportunity is one record.
- Reuse has a home: one unit, several placements, a name in each.
- One declaration record, one coverage read and one order rule apply at every level.
- The schema stops growing by a class per level.

**Negative**

- Every client changes: the question-authoring tool, the viewer, the linter, the Model Context
  Protocol server and both demonstration narratives name modules. About thirty source files name
  each of the junction classes this record replaces.
- The schema guarantees less. "A module has a course" was a type; it becomes a report.
- `level` can be wrong or missing, and tools that depend on it inherit that.
- Depth without limit invites designs no reader can follow. The hub says nothing about it.
- It reverses two choices ADR-0064 made six weeks ago.
- The modules of a course share one checked order, which they never had to (decision 5).

**Neutral**

- Nothing in an existing design is lost in the new shape, but converting one is more than a rename
  (decision 9).
- A hub that holds one module of one course is as valid as before.

## Related

- ADR-0003, ADR-0004 — relationship records, and children naming parents
- ADR-0005, ADR-0064 — sequencing in a module, and the lesson; superseded in part
- ADR-0010 — a term beside free text first
- ADR-0014, ADR-0016, ADR-0017, ADR-0066 — records that name what this one replaces; annotated on
  acceptance
- ADR-0061 — formative uses of questions inside activities; unchanged
- ADR-0073 — the vocabulary
- ADR-0074 — the path read, which names the replaced classes
- ADR-0076, ADR-0082 — alignment targets and their kinds, built in the same release
- ADR-0077, ADR-0079 — declarations and coverage, revised with this record
- ADR-0078 — the program; overtaken
- ADR-0071, ADR-0081 — links between targets, and what nesting says without them
- ADR-0084 — how a breaking change is made
- ADR-0085 — how a unit and its placements end
