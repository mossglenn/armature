# ADR-0018: Item Readiness Belongs on AssessmentItem, Not Only on ItemInstance

> **In brief.** This decision answered: where should the review state of a test question (Draft, In
> Review, Approved, Retired) be recorded? It gave every question in the item bank its own required
> review status, kept a separate status on each placement of that question in a particular test (is it
> cleared for use *here*?), and added a rule that a placement cannot be Approved before the question
> itself is. It still holds and is implemented; the application programming interface (API) has
> enforced the rule since 2026-10-08 as constraint 10.

## Status
Accepted and implemented (2026-10-07). `AssessmentItem.status: ItemStatus` is required in
`schema.json`; `ItemInstance.status` documentation narrowed to placement clearance. The constraint
in Decision 4 is API-enforced from Phase 3; the seed respects it (the Draft item's placement is
Draft, the InReview item's placement is InReview).

**Note 2026-10-08:** decision 4 is enforced since Phase 3 as constraint 10, checked from both sides
(`app/lib/api/invariants/itemInstance.ts` and `assessmentItem.ts`). The documentation change in
§Consequences refers to `docs/demo-api.md`, which has since been retired.

## Context

`ItemStatus` (Draft, InReview, Approved, Retired) is declared only on `ItemInstance`, and the schema is explicit that it is scoped to a placement:

> "Review lifecycle state of an ItemInstance within a specific Assessment. Draft: not yet reviewed. InReview: under SME or editorial review. Approved: cleared for administration. Retired: removed from active use."

`ItemInstance` further records that "all fields are required — there is no reasonable default for sequence, point value, or review status when placing an item in a formal assessment."

So SME review **was** anticipated. It was modelled at the delivery-configuration layer.

### Why that placement fails

`AssessmentItem` is documented as "a single reusable question or task in the item bank... exists independently of any specific Assessment." Three consequences follow:

1. **An item that has never been placed carries no review state at all.** The item bank — the thing an authoring tool operates on — has no concept of readiness. An item can be written, reviewed by a subject expert, corrected and approved, and none of that is representable until someone puts it in a test.

2. **An item reused in three assessments carries three independent states.** ADR-0002 makes reuse a first-class capability; this makes reuse fragment the review record. Nothing identifies which of the three answers "is this question correct?"

3. **Two different questions are collapsed into one field.** *"Is this item factually correct and properly aligned?"* is a property of the item and travels with it everywhere. *"Is this item cleared for use in this particular assessment?"* is a property of the placement — and is legitimately separate, since an item can be sound but inappropriate here, or embargoed because it is in use on a pre-test.

The defect is not that the field is in the wrong place. It is that **two distinct states exist and the schema has only one of them.**

## Decision

### 1. Add `status: ItemStatus` to `AssessmentItem`, required

The bank item's own review lifecycle. Required, so that every item carries a deliberate state and absence is never ambiguous. `Draft` is the state on creation.

### 2. `ItemInstance.status` is retained, with narrowed documentation

It continues to mean placement clearance — cleared for administration *in this assessment*. Its `@comment` is updated to say so, and to point at `AssessmentItem.status` for the item's own readiness.

### 3. Reuse the existing `ItemStatus` enum on both types

The four values are already correct for both. This follows the precedent set by `BloomsLevel`, whose documentation states it is "used on both LearningObjective and AssessmentItem — sharing this enum enables alignment queries between the two types."

The same benefit applies here. Sharing the enum makes a consistency check expressible as a graph query: *find ItemInstances marked Approved whose AssessmentItem is not Approved.*

### 4. API constraint: a placement may not be cleared ahead of its item

An `ItemInstance` may not be `Approved` while its `AssessmentItem.status` is `Draft` or `InReview`. A placement of an unreviewed question cannot be cleared for administration.

TerminusDB cannot express a cross-document conditional, so this is enforced by the API on write, following ADR-0006.

> **Later change (2026-10-08):** ADR-0006 has been superseded by ADR-0013; the API's responsibility
> for rules the store cannot express now lives in the invariants engine, where this rule is
> constraint 10 (`app/lib/api/invariants/index.ts`).

> **Note (2026-12-01), decided (Amos, on Quiver's `docs/asks.md` §1, its related finding;
> `docs/workspace-hub-plan.md` §12):** the rule stays as written; a `Retired` item under an
> `Approved` placement is allowed. Quiver asked whether constraint 10 should also refuse it, since
> its scenario 8 expected `instance_ahead_of_item` there. It should not: the rule binds both ways
> (an item may not drop back to `Draft` or `InReview` under an `Approved` placement), so adding
> `Retired` would stop anyone retiring an item an assessment already cleared and administered,
> and its placement's clearance is a fact about that assessment, kept as history. What retiring
> should change already does: coverage counts no `Retired` item in either figure (ADR-0029).

### 5. The hub carries the minimum vocabulary; plugins carry their own workflow

`ItemStatus`'s four values are meaningful to any tool. Finer workflow states — "revision needed", "parked pending a policy decision", "awaiting second reviewer" — are plugin concerns and are not added here. A tool with a richer lifecycle maps its states onto these four at the boundary.

This is deliberate: importing one application's workflow vocabulary into the schema is the failure mode ADR-0010's progressive-formalization stance exists to prevent. If several tools converge on the same additional state, that is evidence to revisit.

## Consequences

**Positive**

- The item bank gains a review state, which is a precondition for any authoring or review tool built on Armature.
- An item's review record survives reuse rather than fragmenting across placements.
- The item-level and placement-level questions become separately answerable.
- Enables ADR-0019 — coverage cannot account for readiness while no readiness exists.
- Item/placement inconsistency becomes a queryable condition rather than an invisible one.

**Negative**

- Schema change requiring `npm run generate:types` and a paired commit.
- Six seeded `AssessmentItem` documents need a status backfilled. Varying them (rather than setting all to `Approved`) will make the coverage demo more informative once ADR-0019 lands.
- `docs/demo-api.md` needs the field added to `GET /items` and `POST /items`.

  > **Later change (2026-10-08):** `docs/demo-api.md` is retired, `POST /items` never existed and
  > the unversioned `GET /items` was removed in Phase 3. Items are read and written through the
  > generic `/api/v1/documents` routes, which carry `status` like every other field.

- A new API-enforced invariant (decision 4) to implement and test.
- Two fields named `status` now exist on related types. Mitigated by documentation and by the fact that they are genuinely different states; the shared enum is what makes the relationship between them legible.

**Neutral**

- No existing `ItemInstance` data changes meaning.

## Related

- ADR-0002 — references not ownership; why item reuse exists and why fragmenting its review record matters
- ADR-0004 — back-references; why the item/instance split exists at all
- ADR-0006 — constraints enforced by the API
- ADR-0008 — top-level enums, shared across types
- ADR-0019 — coverage semantics, which depends on this
