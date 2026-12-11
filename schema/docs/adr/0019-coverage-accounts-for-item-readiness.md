# ADR-0019: Coverage Semantics Account for Item Readiness

> **In brief.** This decision answered: when Armature reports whether a module's learning objectives
> are adequately assessed ("coverage"), should test questions that nobody has reviewed yet count? It
> decided to report two figures: coverage counting only approved questions, and a "projected" coverage
> counting every question not retired, so the gap between the two shows the review backlog. The two
> figures still stand, but since ADR-0056 (an Architecture Decision Record, or ADR, made the same day)
> they are calculated each time someone asks rather than stored in the database, so the stored fields,
> the `CoverageStatus` list of values and the recalculation rule described below are history.

## Status
Accepted (2026-10-08), with ADR-0029, which defines the algorithm this ADR left open, adopts its
eligibility rule as its decision 2, and specifies the population counted and the verdict
thresholds. **Amended by ADR-0056 the same day:** the two figures are two outputs of the coverage
read, computed at the requested commit, not two stored fields; decision 2's `projectedCoverageStatus`
is the read's `projected` figure, and decision 4's recompute trigger has nothing to trigger. Its dependency, ADR-0018, was accepted and implemented on
2026-10-07. The seed no longer hand-writes coverage; on the seed this rule reads
`identify-ai-limitations` in `how-ai-works` as `Uncovered` with `PartiallyAssessed` projected,
because its only item, `hallucination-mc`, is `Draft`.

Amends ADR-0007 (decision 4 adds `AssessmentItem.status` to its recompute triggers; moot under
ADR-0056). **Note 2026-10-08:** no `coverageStatus` or `projectedCoverageStatus` field and no `CoverageStatus`
enum remain in the schema. The coverage read, `GET /api/v1/intelligence/coverage/:moduleId`, returns
the two figures as `coverageStatus` and `projectedCoverageStatus` in its response, with the items
counted for each (`app/lib/api/intelligence/coverage.ts`). Decision 4 and its tech-debt remark are
moot: nothing is recomputed on write.

**Annotated by ADR-0077 and ADR-0079** (2026-12-11, accepted, not yet built): eligibility and the two populations stand for
the `assessed` relation of the coverage read by unit (ADR-0079), and "declared" means a `Declaration`
(ADR-0077 decision 4).

**Amended by ADR-0029** (2026-10-08, the same day; noted 2026-12-11 after the review of 2026-12-08,
G2-02): besides decision 4's triggers, which ADR-0029 decision 6 amended and ADR-0056 then made moot,
ADR-0029 decision 2 adds a condition to decisions 1 and 2. An item counts through its placement, and
the placement's own `status` counts too: for the first figure the placement and the item are both
`Approved`, for the projected figure neither is `Retired`. An approved question in a placement not yet
cleared counts only toward the projected figure. The later change under decision 2 calls the rules
unchanged; they are as ADR-0029 decision 2 states them (`app/lib/api/intelligence/coverage.ts`).

## Context

ADR-0007 makes `ModuleObjective.coverageStatus` a computed field, recomputed after "any change that affects the coverage calculation: modifications to `AssessmentItem.assesses`, `ItemInstance` additions/removals, or `ModuleObjective` role changes."

`CoverageStatus` is documented as reflecting "whether the module's AssessmentItems adequately cover a declared objective" — `Uncovered`, `PartiallyAssessed`, `FullyAssessed`, `OverAssessed`.

**Readiness is absent from that calculation.** An objective assessed only by unreviewed draft items reports as covered.

This fails in the worst available direction. Coverage is Armature's headline intelligence output and the payoff of the demo narrative; as specified it produces confidently wrong output rather than an error, and it does so in every workflow that has a review step — which is every real workflow. A course could report full coverage on the strength of questions no subject expert has ever seen.

### Scope

PROJECT_CONTEXT records an open question: "What exactly makes a `CoverageStatus` value FullyAssessed vs. PartiallyAssessed? Needs definition before the API can implement it."

That remains open and is **not** settled here. Two separable questions:

- *What counts as adequate coverage?* — open, out of scope
- *Do unapproved items count toward it?* — this ADR

## Decision

### 1. `coverageStatus` counts only items whose readiness is `Approved`

`Draft`, `InReview`, and `Retired` items do not contribute. Retired is included in the exclusion deliberately: an objective assessed only by retired items is uncovered, not covered.

The field keeps its name and its meaning narrows. Any existing consumer therefore receives a stricter answer than before — coverage may drop, never rise. Understating is the safe direction for a field whose failure mode is false confidence.

### 2. Add `projectedCoverageStatus: CoverageStatus`, computed over all non-retired items

Both of Armature's stated demo narratives need an answer, and they need different ones:

- **Narrative 1** (outcomes to design) asks whether delivered assessment adequately covered an objective. That is `coverageStatus`.
- **Narrative 2** (graph-informed authoring) has CoQui "surface which objectives are under-assessed" *while a designer is working*. Approved-only would report a module mid-authoring as almost entirely uncovered, hiding real progress at exactly the moment the designer needs to see it. That is `projectedCoverageStatus`.

Two fields, one enum. A designer sees where the work is heading; a reviewer sees where it actually stands; the gap between them is itself informative — it is the review backlog, expressed as coverage.

> **Later change (2026-10-08):** under ADR-0056 these are two outputs of the coverage read, not two
> stored fields; the eligibility rules of decisions 1 and 2 are unchanged and are ADR-0029 decision 2.

### 3. Rejected: a new `CoverageStatus` value such as `ProvisionallyAssessed`

This keeps one field but collapses two independent dimensions — *how much coverage* and *how ready* — into a single enum. The cross-product is eight states, and every future refinement to either dimension multiplies against the other. Two fields keep the dimensions separable.

### 4. ADR-0007's recompute triggers are amended

Add: **any change to `AssessmentItem.status`.**

Approving an item now affects coverage for every objective it assesses, in every module declaring those objectives. This is a meaningful increase in recompute frequency — approval becomes a graph-wide event rather than a local one.

Acceptable at demo scale. SESSION.md already records that `ModuleObjective` filtering happens in application code rather than WOQL as known tech debt; this ADR increases the cost of that shortcut and should be cited when it is revisited.

> **Later change (2026-10-08):** this decision has nothing left to trigger, since ADR-0056 computes
> coverage on read and no write recomputes anything. SESSION.md no longer records the tech-debt item
> mentioned here.

## Consequences

**Positive**

- Coverage stops overstating itself. The demo's headline output becomes defensible under scrutiny — a reviewer asking "covered by what, reviewed by whom?" gets an answer.
- Both demo narratives are served by the same computed field family.
- The delta between the two figures is a genuinely useful signal: objectives whose coverage depends on unreviewed work.
- Retired items stop silently propping up coverage.

**Negative**

- Depends on ADR-0018; meaningless without it.
- Recompute frequency rises materially, and the trigger set is now wide enough that missing one produces silently stale data. The ADR-0007 warning that "any write that affects coverage must trigger a recompute" becomes harder to honour.
- `docs/demo-api.md`'s `GET /coverage/:moduleId` response and its `summary` block need the second figure.

  > **Later change (2026-10-08):** `docs/demo-api.md` and the unversioned coverage route are retired;
  > `GET /api/v1/intelligence/coverage/:moduleId` returns both figures.

- Seeded data will show different coverage than it does today. The demo's intentionally-`Uncovered` objective may need revisiting so the two figures tell a legible story rather than an accidental one.

**Neutral**

- No new enum. `CoverageStatus` is reused for both fields.

  > **Later change (2026-10-08):** ADR-0056 removed the `CoverageStatus` enum from the schema; its
  > four values are now the coverage read's vocabulary in `app/lib/api/intelligence/coverage.ts`.

## Open

Closed by ADR-0029: the verdict is by the number of distinct eligible items placed in the module's
assessments, with both fields using the same algorithm over the two populations this ADR defines.

## Related

- ADR-0007 — `ModuleObjective` as programmatic junction; amended by decision 4
- ADR-0029 — the coverage algorithm; adopts this ADR's eligibility rule and promotes it
- ADR-0018 — item readiness, which this depends on
- ADR-0006 — the API's responsibility for constraints and computed consistency (superseded by ADR-0013)
- ADR-0056 — coverage computed on read, never stored; amends this ADR
