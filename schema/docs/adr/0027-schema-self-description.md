# ADR-0027: Schema Self-Description via `@metadata`

> **In brief.** This decision answered: how can a tool learn from the schema itself which kinds of
> record are design artifacts, which are relationships between them, which are embedded parts and
> which are supporting machinery? It decided that every class in the schema carries one of four
> category labels (`infrastructure`, `fragment`, `artifact` or `relationship`) in its metadata, that
> the code generators read these labels instead of hand-kept lists, and that a class without a label
> fails the build. It still holds and is implemented; decision 4, the address `GET /api/v1/schema`
> that lets a tool read the schema from the application programming interface (API), was built on
> 2026-10-21 by ADR-0059.

## Status
Accepted (2026-10-07). Implements ADR-0017 §2.

Amends ADR-0017 §2: adds a fourth category, `fragment`, and deletes `JUNCTION_IDS` rather than
deriving it. **Decision 4 not yet built (2026-10-08):** `GET /api/v1/schema` was not built in
Phase 2 or Phase 3, and no phase of `docs/development-plan.md` currently owns it. **Decision 4
built 2026-10-21** by ADR-0059 (Phase 7): `GET /api/v1/schema?branch=|ref=` returns the schema
graph at a ref in the reloadable form, the commit in `ETag`.

**Annotated by ADR-0076** (2026-12-11, accepted, not yet built): `AlignmentTarget` and every kind of it, `GenericTarget` and
`ExternalTarget` included, are in the `artifact` category (ADR-0076 decision 1 and its open question
1, closed).

**Annotated by ADR-0071** (2026-12-11, accepted, not yet built): `TargetAlignment` is one more class in the `relationship`
category (ADR-0071 decision 1). `ExternalTarget`'s category is in ADR-0076's note above.

**Annotated by ADR-0068, ADR-0070 and ADR-0072** (2026-10-30 to 2026-11-19; noted 2026-12-11 after
the review of 2026-12-08, G3-09): each added a concrete `infrastructure` class kept on `main` that is
not a design record: `Grant` (ADR-0068 decision 2), `CheckRequirement` (ADR-0070 decision 5),
`Workspace` and `MergeRequest` (ADR-0072 decisions 2 and 5). The table under decision 1 describes
`infrastructure` as "the identity type and the abstract roots", which these four are not. The schema
now has nine classes there: `User`, `DesignRecord`, `ArmatureDocument`, `ExternalRef` and
`Attachment` (ADR-0030, the note under the table), and those four. `relationship` has nine too, the
table's seven junctions with `Attestation` (ADR-0028) and `ActivityItemLink` (ADR-0061).

**Note (2026-12-12), from the review of 2026-12-08 (G3-09, G3-10; decided by Amos):** what
`infrastructure` means is restated under decision 1's table, and the two things decision 5 puts off
are settled under it. `InstanceRule` (ADR-0090, the same day) is one more class there, so the count
of nine above is out of date; `docs/SCHEMA_APPENDIX.md` is generated and lists them as they stand.

## Context

Armature distinguished artifacts from relationships, but the distinction lived in two hand-maintained
constants: `JUNCTION_IDS` and `CLASS_ORDER` in `scripts/generate-types.js`, and a second copy in
`scripts/generate-schema-appendix.js`. CLAUDE.md instructed contributors to update both when adding a
type. CoQui's toolkit notes called deriving this from the schema "the highest-leverage change" for a
second client, because any tool that wants to treat relationships differently from artifacts (render
them, export them, exclude them from a slice) otherwise rebuilds the list by hand.

ADR-0017 decided that category is metadata, not a class, and reserved the shape
`@metadata.armature.category`. Platform behaviour verified on TerminusDB v12.0.7
(`scripts/platform_checks.js`, check C): `@metadata` survives schema load and is returned by the
schema graph's document API, including on abstract classes. The documentation recommends nesting
metadata one level, which the `armature` namespace does.

## Decision

1. **Every class declares `@metadata.armature.category`**, one of four values:

   | Category | Classes | Meaning |
   |---|---|---|
   | `infrastructure` | `User`, `DesignRecord`, `ArmatureDocument` | Not records of design in themselves: the identity type and the abstract roots |

   > **Later change (2026-10-20):** ADR-0030 adds `ExternalRef` and `Attachment` to
   > `infrastructure`: embedded coordinates that point out of the graph, not records of design and
   > not parts; a fifth category was declined until a reader needs the distinction.
   | `fragment` | `Fragment`, `TextFragment`, `ItemOption` | `@subdocument` classes: addressable parts of an artifact, returned inline, never referenced from outside (ADR-0033) |
   | `artifact` | the primary instructional documents, `DesignNote`, `DesignFinding` | Things a designer authors or the API computes about them |
   | `relationship` | the seven junction documents, including `PrerequisiteRecord` | Reified relationships carrying their own data |

   ADR-0017 named three categories; `fragment` is added here because a subdocument is neither an
   artifact (it has no identity) nor infrastructure, and generators must treat it differently from
   both (inline type, no `@id` reference).

   > **Later change (2026-10-08):** under ADR-0056 the API stores nothing it computes, so an
   > `artifact` is a thing a person or tool authors; "or the API computes about them" no longer
   > describes any stored record.

   > **Later change (2026-12-12, Amos):** `infrastructure` means *not part of the design*. It holds
   > the identity type, the abstract roots, the embedded references that point out of the graph
   > (`ExternalRef`, `Attachment`), and the instance's own records on `main` (`Grant`,
   > `InstanceRule`, `CheckRequirement`, `Workspace`, `MergeRequest`). A fifth category for that last
   > group is declined as ADR-0030 declined one: until something reading the schema needs the
   > distinction.

2. **Generators derive everything from the metadata.** `generate-types.js` groups output by category,
   emits inheritance as declared (`@inherits`, or `TerminusDocument`), inlines `@subdocument` types,
   and exports a `CLASS_CATEGORY` map and `SUBDOCUMENT_CLASSES` list so the app can ask the same
   question at runtime. `generate-schema-appendix.js` badges relationships and subdocuments from the
   same source. `JUNCTION_IDS` and `CLASS_ORDER` are deleted from both.

3. **A class without a category fails generation.** `npm run check:types` runs in CI, so a new
   class added without its category breaks the build rather than silently landing in the wrong
   group. This is the one place the taxonomy is enforced.

4. **`GET /api/v1/schema`** (Phase 2 or 3, with the generic routes) returns the schema graph so a
   tool discovers types and categories from the hub rather than from a copy of `schema.json`.

   > **Later change (2026-10-08):** not built. Phases 2 and 3 shipped without it, and no phase
   > currently owns it. Until it exists, a tool reads categories from `schema.json` or from the
   > generated `CLASS_CATEGORY` map in `app/lib/types.ts`.
   >
   > **Later change (2026-10-21):** built by ADR-0059 in Phase 7, beside `GET /api/v1/discover`.
   > The generated map now lives in `packages/types` (`@armature/types`).

5. **Not adopted now.** The research survey proposes extending the metadata into a relation-type
   registry (endpoints, inverse, transitivity, coverage role, maturity, export term) and a `reserved`
   list of retired property names enforced by CI. Both are recorded as the natural next use of this
   mechanism and wait for a second consumer (ADR-0027's own two-client test): the first is the
   research exporter's need to say which relations a slice includes.

   > **Later change (2026-12-12, Amos):** the two are settled apart.
   >
   > *The registry keeps waiting.* The need named above did not arise: the exporter's slices list
   > classes (ADR-0031), the path read works from the generated `CLASS_FIELDS` (ADR-0074), and the
   > coverage read planned in ADR-0079 needs none. What would call for it is the first export that
   > writes the relationships in an outside vocabulary (the `@context` ADR-0031 leaves open). Only
   > the outside names are built then, unless something has asked for the rest. ADR-0071 decision 2
   > keeps its SKOS terms (Simple Knowledge Organization System) in `@documentation` and needs no
   > registry.
   >
   > *The list of retired names is built with the breaking release* of ADR-0080 decision 9, which
   > retires more names at once than every change before it: a short list beside the schema, filled
   > from the rename tables (ADR-0076 decision 8, ADR-0077 decision 8, ADR-0080 decision 9, ADR-0086
   > decision 5). The type generator fails when a class or a field takes a retired name back.

## Consequences

- Adding a type is one edit to `schema.json` plus regeneration. CLAUDE.md's five-step procedure
  loses its two "update the generator" steps.
- The taxonomy is visible in the schema, where every tool can read it, and in the generated
  `CLASS_CATEGORY` map, where the app can.
- Every class gains a `@metadata` block; keeping it accurate is the same burden `JUNCTION_IDS`
  carried, relocated to where a mistake is visible.
- `@metadata` is free-form JSON to the store. Nothing validates the category values server-side;
  the generator does, and it is the only consumer today.

## Related
- ADR-0017 — category as metadata, not class; the decision this implements
- ADR-0033 — the `fragment` category's members
- `docs/research/adr-candidates.md` — relation-type registry and `reserved` names, deferred
- ADR-0029 — added a `@metadata.armature.computed` list; ADR-0056 removed it, so no class declares one
