# ADR-0096: One Unit Requires Another

> **In brief.** A curriculum says which courses come before which, and Armature cannot hold it:
> `PrerequisiteRecord` joins two objectives, and nothing joins two courses, modules or units. The
> unit of ADR-0080 does not add it, since its link says one unit is *inside* another, not that one
> comes *before* another. This record proposes a relationship record for that claim, the *unit
> prerequisite*: one unit requires another, with the catalog's own words for the rule and, where
> the source gives one, a reason. It is a claim of its own: it never creates or implies a
> prerequisite between objectives, and coverage never counts it. Either-or rules stay as the
> source's text until a tool has to evaluate them. Proposed on 29 December 2026 from GitHub
> issue #415; built first on a branch that is never merged, typed to today's `Course`, so the
> design could be tried on a real curriculum before the breaking release (GitHub issue #275)
> brings `Unit`. (ADR stands for Architecture Decision Record.)

## Status

Proposed (2026-12-29, from GitHub issue #415, at Amos's request that day for a working version
before GitHub issue #275). Additive: one class, built on `Unit` after the breaking release
(ADR-0080), with a dated client revision then. Before that it exists only on the branch
`spike/adr-0096-unit-prerequisite`, which is never merged (§ "The spike").

Relates to ADR-0003 (a link that carries data is a record), ADR-0010 (no structure before real use
shows it), ADR-0011 (`PrerequisiteRecord`'s two real ends), ADR-0076 (`PrerequisiteRecord`'s ends
become alignment targets), ADR-0080 (the unit, and prerequisite cycles left to the linter) and
ADR-0085 (how a record ends).

## Context

A curriculum of 125 courses was mapped onto the schema by hand; 68 of its courses name another
course of the curriculum as a prerequisite or corequisite, and 29 of those 68 have at least one
either-or rule ("Course A, or Courses B and C"): options within one requirement, or more than one
route, as the source's own structured form of the rule defines alternatives. Nothing of it has been loaded into a hub. A trial
set of 37 of those courses has 244 course outcomes and 41 links between courses, no cycle, a
longest chain of five links, and one corequisite.

What a person loses without a record for the link:

- **Nobody can ask which courses a course requires** and get the catalog's answer.
- **Objectives do not give that answer.** Links between objectives show that two courses are
  related, not that the catalog requires one, nor under what rule.
- **Going through objectives is indirect and heavy.** From the last course of the trial set's
  longest chain, the 332 suggested links between objectives give 473 paths† back; if every outcome
  were linked to every outcome of each prerequisite it would be about 305,000†, against the path
  read's limit of 5,000 (ADR-0074). Through direct links between courses it is five courses.
- **The workaround has no direction.** A `DesignNote` about both courses names them in `subject`,
  an unordered set.

The figures marked † are calculated from the source data, not measured on a hub; the rest are
counts of it. They were checked against the source on 2026-12-29: GitHub issue #415 gave 28 for
the either-or rules and about 569,000 paths, neither reproduced. The source is not named here and
is not in this repository.

`Course`, `Module` and `Lesson` are replaced by `Unit` in the breaking release (ADR-0080, GitHub
issue #275), and a course's outcomes become `Declaration`s on its unit (ADR-0077). A record built on
`Course` now would be renamed then, so this record is decided for `Unit` and tried first on a branch
(§ "The spike").

## Decision

1. **A relationship record, `UnitPrerequisite`:**

   ```json
   {
     "@type": "Class",
     "@id": "UnitPrerequisite",
     "@inherits": "ArmatureDocument",
     "@key": { "@type": "Hash", "@fields": ["unit", "prerequisite"] },
     "@metadata": { "armature": { "category": "relationship" } },
     "unit": "Unit",
     "prerequisite": "Unit",
     "prerequisiteType": { "@type": "Optional", "@class": "PrerequisiteType" },
     "statedRule": { "@type": "Optional", "@class": "xsd:string" },
     "rationale": { "@type": "Optional", "@class": "xsd:string" }
   }
   ```

   `unit` has the requirement; `prerequisite` comes first, or alongside for `Corequisite`, as on
   `PrerequisiteRecord`. It is a record, not a field on the unit, because the link carries data
   (ADR-0003). `ArmatureDocument` gives it a label and `externalRefs`, so a link can cite the
   catalog page it came from. Its key makes one link per ordered pair, and a client never supplies
   the identifier (ADR-0024).

2. **`statedRule` holds the source's own words,** such as "Prereq: Course A (C- or better), or
   Courses B and C". **`rationale` is optional,** though `PrerequisiteRecord` requires it: a
   catalog states a rule and rarely a reason, and a required field would invite invented ones.

3. **A separate claim.** A unit prerequisite and an objective prerequisite say different things,
   and neither creates nor implies the other. Coverage (ADR-0029, ADR-0056) does not change: a
   prerequisite unit's declarations never count toward the unit that requires it.

4. **Either-or rules stay text** (open question 1 of GitHub issue #415). A set of pair links cannot
   say which of them are alternatives, so the exact rule stays in `statedRule` and no read claims a
   learner is eligible. Structure is added when a tool must evaluate rules (ADR-0010). The source
   data already shows a workable shape for that day: the options within a requirement are
   alternatives, every requirement of a route is needed, and the routes are alternatives.

5. **`prerequisiteType` is optional, and left out for one of several alternatives** (question 2).
   `Hard` says a learner cannot reasonably succeed without the unit, which is wrong for one option
   among several; `Soft` means "recommended", which is wrong too.

6. **"Prerequisite or concurrent" takes no new value** (question 3). The type is left out and the
   rule's text says it. A value added to `PrerequisiteType` would reach `PrerequisiteRecord` as
   well, whose readers would meet it unannounced; a value is added when a tool has to tell this
   case apart.

7. **Conditions that are not units stay in `statedRule`** (question 4): minimum grades, placement
   levels, class standing, permission of the instructor, and courses outside the design. No
   placeholder unit is made for another department's course.

8. **A unit does not require itself; a longer loop is the linter's** (question 5). The engine
   refuses a link whose two ends are one unit, under a constraint number taken when it is built.
   A cycle through other units is a mistake in a design that still reads, as ADR-0080 decided for
   prerequisites; the path read stops at a node it has visited (ADR-0074), so no read hangs on one.

9. **Nothing is inherited through nesting** (question 6). A course's prerequisite is not its
   modules' prerequisite; reads report the links as written.

10. **A course's catalog number goes in `label` and `externalRefs`** (`system: "Other"`; question
    7). Credit hours wait for ADR-0080's open question 6, fields that belong to one level.

11. **It ends as `PrerequisiteRecord` does** (ADR-0085's table): no ending state; a link written by
    mistake, or one the design no longer makes, is removed as a correction.

12. **The reads.** The path read works from the schema and needs no change:
    `(<UnitPrerequisite.unit >prerequisite){1,10}` from a unit gives every unit before it. The
    trace read (the path from a result back to the design) does not follow the link, which is not on the path from a
    result back to the design. The `full` export carries it, as it does every `DesignRecord`; the
    `outcomes-loop` slice does not.

13. **The Design Graph draws a prerequisite from what comes first to what requires it,** for this
    record and for `PrerequisiteRecord` alike: the order a learner meets them. Today a link between
    two records of one column is drawn in the order of the schema's fields, which would point from a
    course to its prerequisite. Within its column a record is ranked by such links: it sits in the
    sub-column of its depth, the longest chain of them ending at it, under the column's one header,
    so a chain reads left to right (open question 2). A link that closes a cycle has no depth and
    is drawn unranked, as every such link was before.

## The spike

Built on `spike/adr-0096-unit-prerequisite` (from `main` at `f105e92`) so that one curriculum can be
read in the Design Graph on a server before the breaking release. The branch is never merged and
is dropped when `UnitPrerequisite` is built on `Unit`. It differs from the decision in four ways,
each because `Unit` and `Declaration` do not exist yet:

| On the branch | After the breaking release |
|---|---|
| `CoursePrerequisite` (`course`, `prerequisite`), both `Course` | `UnitPrerequisite` (`unit`, `prerequisite`), both `Unit` |
| `CourseObjective` (`course`, `target`, optional `sequence` and `rationale`), a `Course` declaring a `LearningObjective` | A `Declaration` on the unit (ADR-0077) |
| `PrerequisiteRecord.prerequisiteType` optional, so the suggested links between objectives need not claim a strength | Required, unless this record's open question 1 decides otherwise |
| The self-link refusal as constraint 36 | The number free when it is built |

Neither class of the branch reaches `main`, so no client revision names them and the breaking
release has nothing of them to rename. The data loaded through the branch is reproducible from its
source by a script that can be rerun after a schema change; the script and the data are kept
outside this repository.

> **Note (2026-12-30): the full set.** The source's whole worksheet was loaded the same way on
> 2026-12-29, first on a local hub, then in place of the trial set on the server:
>
> - **What it holds:** 83 courses, 510 objectives, and 170 course links on `main`. 45 of the links join a course with no objectives recorded: the catalog states them, but nothing could be suggested under them. 968 suggested links between objectives are on their own branch. `check` found no violations. The longest chain is seven links, both for courses and for objectives, and neither has a cycle.
> - **Decision 6:** the worksheet adds one listing, "one of several options, taken before or at the same time", which took no type, as decision 6 says, with the rule's text carrying it. No tool has yet had to tell it apart (open question 3).
> - **Open question 1:** all 968 suggested links carry a confidence (345 High, 497 Medium, 126 Low) and no type. Leaving it out is what kept them honest, but the question stays open.
> - **The trace read:** for each of the 510 objectives, on both branches, the lifecycle walk returned the objective alone, since it follows neither prerequisite record nor a course's declaration. The Focus page's additions of 2026-12-29 are what draw anything for them.
> - **The view:** on the server's two shared CPUs, the whole branch of about 2,200 records took 44 to 49 seconds a request. The viewer lays the graph out while rendering on the server, then again in the browser, on every request (recorded on `main` by PR #419, `docs/deployment.md`, § "The DigitalOcean run"). A Focus page took about 3.5 seconds. A static copy of the viewer, outside this repository, now serves the curriculum with its layouts computed once, ahead of time. At 510 objectives the full view is still too small to read when fitted to the window.

## Alternatives considered

- **Widen `PrerequisiteRecord` to units.** After ADR-0076 its ends are alignment targets, and a unit
  is not one. Widening it, by a parent of both classes or a union, would mix the two claims decision
  3 keeps apart, and Lint's three prerequisite rules and every read of objective prerequisites would
  start meeting units. Rejected.
- **Derive the unit's prerequisites from its objectives' prerequisites.** That gives relatedness,
  not the catalog's rule; a pair of courses whose outcomes nobody has linked would have none, and
  the walk takes hundreds of paths† where the direct links take five. Rejected.
- **A `DesignNote` about both units.** It has no direction and no rule. Rejected.
- **Structure for either-or rules now** (requirements, options and routes as records). The source
  shows the shape, but no tool evaluates a rule yet, and ADR-0010 waits for one. Deferred, with the
  shape recorded in decision 4.
- **Build it on `main` typed to `Course` before the breaking release.** It costs a client revision
  now, a 0.3 release, a renamed class and fields in the breaking release for any client that took
  it, and course outcomes would still wait for `Declaration`. Rejected for the spike branch, which
  holds the case at no cost to `main`.

## Verification

This record is accepted when:

1. the trial set's 41 links are written to a hub on the spike branch, and each reads back with its
   direction and its stated rule; *done 2026-12-29* on a local hub, all 41 with their rule;
2. one path read from the last course of the longest chain returns all five courses before it;
   *done 2026-12-29*;
3. a test shows that writing a unit link changes no objective link and no coverage result;
   *done 2026-12-29* (`coursePrerequisite.test.ts`, with its control);
4. the engine refuses a unit that requires itself, with a failing and a passing test; *done
   2026-12-29*;
5. the Design Graph draws a unit link with its direction readable, and either a ranked view is
   built or it has an issue of its own; *done 2026-12-29:* ranked within its column (decision 13);
6. the figures in Context are checked against the source data; any that differ are corrected here
   before the Status changes. *Done 2026-12-29:* two corrected (Context, last paragraph).

## Consequences

- One class and one constraint after the breaking release, additive, with a dated entry in
  `docs/client-changes.md`.
- `PrerequisiteType`'s documentation names both records; "prerequisite" in
  `packages/vocabulary/vocabulary.json` and `docs/naming-vocabulary.md` §12 covers both.
- Lint gains two rules to consider in its own repository: a cycle between units, and a unit link
  with no objective links under it (or the reverse). The MCP server gains the record in its own.
- The Design Graph's arrow for `PrerequisiteRecord` turns around (decision 13).

## Open questions

1. **Whether `PrerequisiteRecord.prerequisiteType` becomes optional too.** Links between
   objectives suggested by a model carry a confidence, not a strength, and the spike leaves the type
   out for them. *Recommendation:* decide from what the spike's suggested links show.
2. **A view that ranks units by prerequisite.** The Design Graph's columns are lifecycle stages, so
   every course is one column and the links run inside it, outside the layout's ranking. A
   curriculum map needs units in columns by prerequisite depth. *Answered 2026-12-29 by trying it
   on the trial set:* the full graph drew 37 courses in one column with the links as loops beside
   it, and the Focus page drew a course's one step only. The layout now ranks a column's own
   records (decision 13): the courses spread over six sub-columns, the longest chain reads left to
   right, and an upstream selection from the last course lights it whole. An objective's Focus
   page was the lifecycle walk alone, which follows neither kind of prerequisite, so it drew the
   objective by itself; a Focus page now adds what a relationship joins its record to directly and
   its lineage, every record a chain of prerequisites leads to it from or from it to, so a
   course's page draws its whole chain and an objective's its course and its chain. One limit
   remains: with every record shown, 244 objectives fit the window too small to read, so at that
   size the view is for following a selection.
3. **"Prerequisite or concurrent" as a value,** when a tool has to tell it from either alone
   (decision 6).

## Related

ADR-0003, ADR-0010, ADR-0011, ADR-0024, ADR-0029, ADR-0056, ADR-0057, ADR-0074, ADR-0076, ADR-0077,
ADR-0080, ADR-0085; GitHub issues #275 and #415.
