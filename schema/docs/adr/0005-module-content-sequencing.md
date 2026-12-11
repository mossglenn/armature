# ADR-0005: Module Content Sequencing via Shared Integer Space

> **In brief.** A module mixes standalone activities and groups of activities in a teaching order.
> This decision gave each level its own plain whole-number position (1, 2, 3 and so on) instead of
> combined codes like "2.1", which become ambiguous. It still holds. Armature's application
> programming interface (API) now rejects a write that gives two items in one module, or two
> activities in one group, the same position.

> **Annotation (2026-10-22, ADR-0064).** The classes this record names were renamed: `ActivityGroup`
> is `Lesson`, `ActivityGroupMember` is `LessonActivityLink` (its `group` field is `lesson`), and
> `ModuleActivityGroupLink` is `ModuleLessonLink` (its `group` field is `lesson`). The two
> sequence namespaces, the constraints and the composed view decided here are unchanged; the
> text below keeps the names it was written with.

## Status
Accepted

**Note (2026-10-08):** the uniqueness rules this ADR assigns to the API are enforced since Phase 3
as constraints 3 and 4; see the note under Consequences.

**Note (2026-10-20):** ADR-0061 adds a third independent sequence, `ActivityItemLink.sequence`,
ordering the items an activity uses formatively (constraint 17). The composed module-content view
this ADR assigns to the API, still unbuilt, nests an activity's items under the activity when it
is built.

**Note (2026-10-22):** the composed view is built: `GET /api/v1/intelligence/module-content/:moduleId`
(capability `armature/intelligence.module-content`). Decided with it: the read sits with the
intelligence reads (computed at a ref, like coverage); an entry without a `sequence`, which the
schema allows at every level, follows those with one, by link id; and the view is a tree of
placements, so an activity the keys let appear twice in one module (standalone and in a group, or
in two groups) is shown at each place with the link that put it there and named in `repeated`,
never refused. See the note under Consequences.

**Amended by ADR-0080** (2026-12-11, accepted, not yet built): the sequence namespaces of a module and of a lesson become one
per unit, across its subunits and activities (`SubunitLink.sequence`, `UnitActivityLink.sequence`;
ADR-0080 decision 5). Constraint 3 is restated over units and constraint 4 is folded into it (ADR-0080
decision 6). The module-content read becomes `GET /intelligence/content/:unitId`, to any depth
(ADR-0080 decision 10).

**Annotated by ADR-0064** (2026-10-22; named in Status 2026-12-11 after the review of 2026-12-08,
L-04): the annotation under the In brief gives the renames of the classes this record names.

## Context
A module's content is heterogeneous — it can contain standalone LearningActivities and ActivityGroups, interleaved in a pedagogically meaningful order. These are stored in two separate junction document types: `ModuleActivityLink` and `ModuleActivityGroupLink`.

Within an ActivityGroup, activities also have a pedagogical order, represented by `ActivityGroupMember.sequence`.

The question is how to represent the full two-level hierarchy: position of items/groups within the module, and position of activities within a group.

One option is a composite key — encoding both levels into a single value like "2.1" (group 2, activity 1). This is compact but introduces ambiguity: "2.10" and "2.1" are the same decimal, and the separator is fragile.

Another option is two independent integers: one for module-level position, one for group-level position. These are never combined.

## Decision
Module-level sequence is stored as a plain integer on both `ModuleActivityLink.sequence` and `ModuleActivityGroupLink.sequence`. These two fields share the same integer namespace — they are sorted together to produce the module's ordered content list.

Group-level sequence is stored as a plain integer on `ActivityGroupMember.sequence`. It is entirely independent of module-level sequence — a sub-sequence within the group only.

The two integers are never combined, concatenated, or compared across levels.

```
Module
  ModuleActivityLink:      sequence=1  → standalone LearningActivity
  ModuleActivityGroupLink: sequence=2  → ActivityGroup
    ActivityGroupMember:   sequence=1  → first activity in group
    ActivityGroupMember:   sequence=2  → second activity in group
    ActivityGroupMember:   sequence=10 → tenth activity in group (unambiguous)
  ModuleActivityLink:      sequence=3  → standalone LearningActivity
```

## Consequences
- Sequencing is unambiguous at both levels — 10 means 10, not "after 9 but before 11 at some fractional position."
- Gaps are permitted (1, 2, 10 is valid) to allow insertion without full renumbering. The schema does not enforce uniqueness or contiguity — that is the API's responsibility.
- The API is responsible for merging `ModuleActivityLink` and `ModuleActivityGroupLink` records, sorting by `sequence`, and composing the hierarchical view.
- A standalone activity and a group at the same sequence value is a data error — the API must prevent it.

  > **Later change (2026-10-08):** Uniqueness is enforced on every write as constraint 3 (one
  > namespace across both link types per module) and constraint 4 (unique within a group), in
  > `app/lib/api/invariants/moduleContent.ts`, answered with 422 `invariant_violation`. Contiguity
  > is not required. A composed, ordered view of a module's content is not yet an API route: clients
  > read the link documents through `GET /api/v1/documents/:type` and sort them.

  > **Later change (2026-10-22):** The composed view is the read
  > `GET /api/v1/intelligence/module-content/:moduleId`, which merges the two link types by
  > `sequence`, nests each group's members and each activity's formative items (ADR-0061) in their
  > own orders, and never combines the integers. Clients no longer sort the links themselves.
