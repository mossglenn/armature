# ADR-0080: One Unit of Design at Every Level

> **In brief.** Armature names four levels of container, each with a class of its own: a program
> (proposed this morning), a course, a module and a lesson. Seven designs written out by hand use
> other levels, skip some of these, or call them by other names, and three of the seven needed an
> invented module or course before they could be saved. This record proposes one class in their
> place, the *unit*: a named container of design work that holds other units, activities and
> assessments, to any depth, under whatever name its design uses. The schema names no levels: a
> tool works from the unit it is given and the units inside it.
> A unit is placed in another by a link, since designs reuse lessons and share courses. What a
> unit takes on stays as ADR-0077 drafted it; with units nested freely, the scope of one level
> can be read against the scope of the level above (ADR-0079, ADR-0081). This is a breaking change:
> every tool that names a course, a module or a lesson has to change. Proposed on 7 December
> 2026 at Amos's suggestion and revised the next day, on 9 and 10 December, and on 11 December to ADR-0085 as rewritten; five open
> questions. Accepted on 11 December 2026 with the rest of the core release; not yet built. It
> replaces ADR-0078 and, when built, the classes `Course`, `Module` and `Lesson`. (ADR stands for Architecture Decision
> Record.)

## Status

Accepted (2026-12-11, Amos), with ADR-0076, ADR-0077, ADR-0079, ADR-0080, ADR-0082 and ADR-0085,
as the core of one breaking release (ADR-0080 decision 9; ADR-0086, accepted the day before, is built
in it too). Accepted after a consistency review of the six that day, its fixes made while Proposed.
Nothing is built: no schema change, route or client revision has been made. Its open questions stay
open, each waiting for the case it names. The paragraphs below record how it was proposed and revised.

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

**Revised (2026-12-09), by Amos's decision that day** while the core's open questions were reviewed: the
field `level` and its list of four are dropped (decision 2; open question 2). A unit carries only the
name its design gives its sort, `levelName`. The paper test's second condition was scored on the dropped
field and is kept as run (Verification).

Accepted, it (each a dated note of 2026-12-11 on the record named, unless marked for the build):

- replaces ADR-0078 (overtaken while Proposed; now Superseded), whose `Program` becomes a unit;
- supersedes ADR-0064 decisions 1 to 5 (the class `Lesson`, its two junctions, constraints 4 and 6,
  and the names in the module-content response). Its decision 6 stays binding: an assessment is not
  content in ADR-0005's sense, and coverage and formative use are untouched;
- amends ADR-0005 (one sequence namespace per module and one per lesson become one per unit) and
  ADR-0004 (`Module.course` becomes a link, and `Assessment.module` becomes `Assessment.unit`);
- annotates the records whose lists and examples name what it replaces: ADR-0003, ADR-0014, ADR-0016,
  ADR-0017, ADR-0061 and ADR-0066. One note in each says that this record is the key to the older
  names, as ADR-0064 did for its own;
- annotates ADR-0058, whose item-statistics read takes a module (added 2026-12-12; decision 10's
  correction of that date);
- changes, when built, the documentation of `Course`, `Module` and `Lesson` in `schema/schema.json`, which go.

ADR-0077 and ADR-0079 are revised with it. ADR-0081 is drafted with it.

**Revised (2026-12-11), to ADR-0085 as rewritten that day.** A placement no longer ends: taking a
unit or an activity out of a unit removes its placement, a correction with its reason on the commit,
so `SubunitLink.state` and `UnitActivityLink.state` go and the rules count the placements there are
(decisions 3 to 6). Moving a unit is one request that removes the old placement and writes the new
one; dropping a unit removes it with its placements and leaves what it held (decision 3). A unit
keeps `state`, `Draft` or `Accepted`, which says how settled it is and not how it ended (decision 1).
Decision 10's content read no longer lists `level`, dropped on 2026-12-09.

**Open questions reviewed (2026-12-09 to 10, Amos).** Questions 1 to 5 are closed: an assessment is not a
unit, `level` is dropped, odd shapes are the linter's, reads answer for every parent, and the class is
`Unit`. Questions 6 and 7 stay open, and 8 and 9 were added: whether tools must tell sorts of unit apart,
and whether a project agrees a list of level names. Question 10 (whether reuse shares or copies a
unit) was added on 2026-12-10 (decision 3, note).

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
  "levelName": { "@type": "Optional", "@class": "xsd:string" },
  "state": { "@type": "Optional", "@class": "DesignState" }
}
```

A unit is a named part of a design that holds other units, activities and assessments, and that
can say what it takes on (ADR-0077). Its inherited `label` is its own name ("HST.151", "Module 3",
"Curious conversations"). It replaces `Course`, `Module`, `Lesson` and the proposed `Program`.
`state` says whether it is a draft or accepted (ADR-0085 decision 9). A unit that leaves the design
is removed (ADR-0085).

### 2. A unit says what its design calls it, and the schema names no levels

`levelName` is the design's own word for this sort of unit: "course", "module", "clerkship",
"micro-learning", "session", "period". Free text (ADR-0010), optional, and whatever the designer
chooses.

The schema holds no list of levels (Amos, 2026-12-09). The draft had an optional field, `level`, for
the nearest of program, course, module and lesson, so that a tool could still find "the module".
It is dropped, for three reasons.

- **There is no agreement on what the words mean.** A module in one institution is a unit, a week or
  a course in another. The four were in the schema because they are the words its author uses.
- **A designer should be able to name units in any way.** A list of four beside a free name asks for
  a judgment, "which is this nearest to", that nothing can check and no design needs.
- **No read needs it.** Coverage and content take a unit in the path and answer for it and the units
  inside it (ADR-0079 decision 8; decision 10 here). A tool works from the unit it is given.

So a tool can no longer ask for "the modules". It asks for a unit, or for the units placed in one.
If tools come to need a way to tell sorts of unit apart, that is a separate problem with its own
record (open question 8).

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
  "placedAs": { "@type": "Optional", "@class": "xsd:string" }
}
```

| Field | Meaning |
|---|---|
| `unit` | The containing unit |
| `subunit` | The unit placed in it |
| `sequence` | Its order among what the containing unit holds (decision 5). Absent means unordered |
| `placedAs` | The name the subunit goes by in this place, where that differs from its own `label` |

A unit may be placed in several units: a lesson two courses use, a course two programs share.
A unit placed nowhere is the top of its design. Moving a unit is one request, and one commit, that
removes its placement in the old parent, with the reason, and writes the new one. Dropping a unit
from the design removes it with its placements; the units and activities it held stay, placed
nowhere unless the person names them too (ADR-0085 decisions 3 and 5).

The engine refuses a link that would make a unit its own ancestor, and refuses nothing else about
shape. It is the first rule on a write that walks the graph. A cycle of prerequisites is left to the
linter, because it is a mistake in a design that still reads. A unit inside itself has no top, no
content that ends and no coverage, so every read that goes down through units depends on there being
none. The rule looks at the placements there are, and takes a constraint number when it is built.

> **Note (2026-12-29):** ADR-0096, proposed, adds a prerequisite between units, `UnitPrerequisite`,
> separate from placement. It keeps the line drawn here: a unit that requires itself is refused, and
> a longer cycle of unit prerequisites is the linter's.

The link is a record and not a field on the child, because placement carries order and a local
name, and because one child has several parents (ADR-0003's rule for when a set becomes a
relationship record).

> **Note (2026-12-10, Amos).** Kept as the way a unit is reused, after three others were weighed
> while ADR-0085 was in question. Any unit may be reused; the hub refuses only a unit inside itself.
> A placement is a record between the parent and the unit, as an `ItemInstance` is between an
> assessment and a question, so every placement in the schema has one shape, a placement can carry
> its own note or sign-off, and two branches placing a unit are two inserts that merge cleanly.
> Turned down: the parent holding a list of its children (against ADR-0004); a list of
> `{ parent, label, sequence }` objects on the unit, which would be subdocuments, so nothing could
> be said about one placement, against ADR-0002, and one field both branches edit; and a parent
> field on the child with placement records for reuse alone, two ways of saying one thing. Under
> ADR-0085's direction of that date, taking a unit out of a parent removes its placement, a
> correction with its reason on the commit, so the `state` field below would go. Still open: whether
> reuse shares one unit, so that an edit shows in every place it is used, or copies it into a new
> unit that names the one it came from (open question 10).

### 4. Activities and assessments belong to units

```json
"UnitActivityLink": {
  "@type": "Class",
  "@inherits": "DesignRecord",
  "@key": { "@type": "Hash", "@fields": ["unit", "activity"] },
  "@metadata": { "armature": { "category": "relationship" } },
  "unit": "Unit",
  "activity": "LearningActivity",
  "sequence": { "@type": "Optional", "@class": "xsd:integer" }
}
```

`Assessment.module` becomes `Assessment.unit`, typed `Unit`, still required. An activity or an
assessment may sit in a unit at any level: an exam directly in a course, a practice activity in a
project that has no course.

### 5. One order per unit

A unit's subunits and its activities share one sequence, as a module's lessons and activities do
today: `SubunitLink.sequence` and `UnitActivityLink.sequence` are unique across both within a
unit (ADR-0005, constraint 3). The rule is the same; it applies at every unit.
For a course that is new: `Module.sequence` was never checked, and the modules of one course will now
each need a position of their own or none. An assessment has no place in that order today and gains
none here.

### 6. What is replaced

| Today, or in ADR-0078 | Under this record |
|---|---|
| `Program`, `Course`, `Module`, `Lesson` | `Unit`, with `levelName` holding the old class's word |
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
| 3, one order across a module's activities and lessons | Restated: one order across a unit's subunits and activities |
| 4, one order within a lesson | Folded into 3, since a lesson is a unit |
| 6, a lesson contains no lesson | Withdrawn |
| 7, coverage is never stored | Kept; restated by ADR-0079 decision 9, since it names `ModuleObjective` |
| New: a unit is not its own ancestor | Numbered when built (decision 3) |

Constraints 1 and 2 are ADR-0076's to state. The rest name nothing that changes.

### 7. Nothing is required of a design's shape

No unit needs a parent, a child or a level. The hub does not check that a module sits under a
course or that levels descend in order. A design with one unit and three activities is complete.
What today's schema enforced of units (a module has a course) becomes, at most, something a read
reports. An assessment still names its unit (decision 4).

### 8. What a unit can do

It can be the `unit` of a declaration (ADR-0077) and of a coverage read (ADR-0079), and the
subject of a design note, a design issue or a sign-off, like any design record. Because units nest,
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
  the word, in `levelName`, which is the natural one for a curriculum, and that the coverage term changes to
  **degree of coverage**. The viewer does not show the old term, so the change is to the entry, its
  table row and the avoided word that points at it ("verdict").
- **The word "program".** The vocabulary avoids it on pages, where it meant the desktop app. A unit's
  `levelName` is an allowed use, as ADR-0078 arranged.
- **The vocabulary.** "Unit" enters `docs/naming-vocabulary.md` §12 in the pull request that
  builds this record. "Module", "lesson" and "course" stop being names the schema holds: a page shows
  a unit's own `levelName` (ADR-0073).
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
  | `Course`, `Module`, `Lesson` | `Unit`, with `levelName` holding the old class's word |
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

> **Added to the release (2026-12-12, Amos):** the build also makes the list of retired names that
> ADR-0027 decision 5 put off, filled from the rename table above and those of ADR-0076, ADR-0077 and
> ADR-0086, and the type generator refuses a class or a field that takes one back (ADR-0027 decision
> 5, note of this date).

### 10. The other reads that took a module

Coverage has a record (ADR-0079). The rest change as little as the unit allows:

| Read | Today | Under this record |
|---|---|---|
| Module content | `GET /intelligence/module-content/:moduleId`, two levels, entries of kind `activity` or `lesson` | `GET /intelligence/content/:unitId`, to any depth, entries of kind `activity` or `unit`, each unit with its `levelName` and `placedAs` |
| Alignment | `?module=`, or every objective | `?scope=<unitId>`, which takes in the units inside it, or every objective. It compares Bloom's levels, so it stays a read over objectives; `itemsWithoutObjective` becomes `itemsWithoutTarget`, since an item may assess any alignment target (ADR-0076 decision 4) |
| Trace | Starts at a module among others, and gives each record its modules as context | Starts at a unit, and gives each record the units it sits in, up to the top |
| Item statistics, impact, attestations, the path read | No module in the request | Unchanged, apart from the names of classes |

The field names of the responses are settled in the build and listed in the client entry.

> **Correction (2026-12-12, Amos):** the table's last row is wrong about item statistics: that read
> takes `?module=` today (ADR-0058, note of 2026-10-22). It becomes `?scope=<unitId>`, as alignment's
> does, and takes in the units inside that one. `?unit=` on the same read keeps its meaning, a unit of
> measure (decision 9, "Two collisions"). The MCP server (Model Context Protocol) passes `module` and
> changes with it.

## Alternatives considered

- **Four classes and `Program`** (ADR-0078). A fifth level, a skipped level and a local name each
  need a workaround or another class.
- **An abstract `Unit` with the four as subclasses.** Role names stay in the schema and the links
  can be typed. A group inside a lesson still needs a new class, and every pair of levels that
  may nest needs its own link or a rule.
- **An optional standard level beside the free name** (`level`, one of program, course, module and
  lesson). The draft until 2026-12-09. It let a tool find "the module", by a mark that was optional,
  approximate and unchecked, in words that institutions do not agree on (decision 2).
- **A parent field on the unit.** A tree, where two designs already show a unit with two parents,
  and nowhere to put order or a local name.
- **Unlimited depth with a fixed list of level names to choose from.** It trades the designer's
  word for ours, which is the complaint this record answers.

## Open questions

1. **Is an assessment a unit?** It is an ordered container, as ADR-0064 observed. Closed on 2026-12-10
   by Amos's decision: no. An assessment and a unit serve different roles. Making it one later would
   be a breaking change, since a record cannot change class, and that is accepted. The recommendation
   had been: not here. Coverage counts questions placed in assessments, and that meaning should not move in
   the same change.
2. **The values of `level`.** Closed on 2026-12-09 by Amos's decision, against the recommendation (the
   four, added to on evidence): there are none, and the field is dropped (decision 2).
3. **Should a read report odd shapes** (a course inside a lesson, a module with no course)?
   Closed on 2026-12-10 by Amos's decision, as overtaken. The recommendation was: yes, as observations
   in the linter, never as refusals, a unit inside itself being the one exception (decision 3). With
   `level` dropped the hub knows no course or lesson, so it can see neither example. It refuses a unit
   inside itself and knows no other odd shape; anything further is a rule of the linter over a
   project's own list of level names (open question 9).
4. **Defaults when a unit has several parents.** A read that looks "upward" from a reused lesson
   finds two courses. *Closed on 2026-12-09 by Amos's decision, as recommended:* reads answer for all parents and name each; a caller may
   name one.
   Amos accepted this as messier than he wants: a better answer is to be looked for when the reads
   are built or a design shows one.
5. **The name.** *Closed on 2026-12-09 by Amos's decision, as recommended:* `Unit`. Alternatives: `Segment`, which collides with nothing
   and means nothing to a designer; `Section`, which delivery platforms use for one level.
6. **Fields that belong to one level** (credit hours on a course, duration on a lesson).
   *Recommendation:* wait for a design that needs one (ADR-0010); then decide between a field on
   `Unit` and a subclass. Since 2026-12-09 the schema names no levels, so such a field would be an
   optional field of `Unit` that most units leave empty. One case has been seen: the published action
   map's lesson states a duration (`trial-encoding-round-five.md`).
7. **What a placement says about membership** (required, elective). The curriculum map in the
   paper test marks 10 of its 13 rows with a letter it does not define. *Recommendation:* add an
   optional field to `SubunitLink` when a design states the meaning. ADR-0078 expected this of
   the day membership carried something.
8. **Whether tools need to tell sorts of unit apart** (added 2026-12-09). An export to a delivery
   platform wants a course and its modules; a comparison across institutions wants like beside like.
   *Recommendation:* not here. It is a different problem from naming, and the terms are not agreed
   on. Take it up when a tool shows what it must distinguish, and by what.
9. **Whether a hub or a project agrees a list of level names** (added 2026-12-09, Amos), so that a
   project that says "module" says it one way. `levelName` keeps its name for now. *Recommendation:*
   not in the schema. A project's own list, held as the linter's policy, with a rule that reports a
   `levelName` off the list; the same answer as for a generic target's `kindName` (ADR-0082 open
   question 7). A list the hub enforces waits for a hub that asks for one. Amos's caution of the same
   day belongs here: making a designer name everything costs thought, and costs tools what they can
   work out, so a short list of names a tool offers, easily recognized, may be the simpler thing. The words a tool offers can come from
   `@armature/vocabulary`, as a suggested list any project may replace (ADR-0073), so that tools offer
   the same words spelled one way.
   Amos confirmed the field stays dropped: the words for levels have no agreed meaning.
10. **Whether reuse shares a unit or copies it** (added 2026-12-10). Placed in two parents, one unit
   is edited once and changes in both, and a sign-off on it counts in both. A copy is a new unit that
   names the one it came from, and each changes alone. The tutor design's lesson in two courses under
   two names could be either. *Recommendation:* none yet; the next design with a reused unit, read
   for whether its uses are meant to change together, decides it.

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
- No tool can ask for "the modules" of a store. Each works from a unit it is given, and the sorts of
  unit can be told apart only by the free text of `levelName`.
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
- ADR-0074 — the path read, whose examples speak of modules (annotated by ADR-0076)
- ADR-0076, ADR-0082 — alignment targets and their kinds, built in the same release
- ADR-0077, ADR-0079 — declarations and coverage, revised with this record
- ADR-0078 — the program; overtaken
- ADR-0071, ADR-0081 — links between targets, and what nesting says without them
- ADR-0084 — how a breaking change is made
- ADR-0085 — how a unit and its placements are removed, and a unit's `state`
