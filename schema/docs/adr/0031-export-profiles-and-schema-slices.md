# ADR-0031: Export Profiles and Schema Slices

> **In brief.** This decision answers: how does a whole design, or a chosen part of it, leave
> Armature as one file that another system or a researcher can use? The answer is an export route
> that returns the graph exactly as it stood at one commit, together with the schema it obeys, in
> the database's own JSON-LD shape (JSON for Linked Data). A *profile* says what happens to the
> people in it: kept as they are, replaced by stable opaque tokens, or reduced to their
> institution. A *slice* says which kinds of record are included, and slices are a small
> configuration file rather than code. A full export loaded into an empty database reproduces the
> graph. It still holds. Since November 2026, on an instance where people sign in, the default is
> the pseudonymous profile, and a full export lists everyone registered only for the people who run
> the instance; anyone else gets the people its records name (Status, note of 2026-12-11).

## Status

Accepted and implemented (2026-10-20). Written in Phase 6 of `docs/development-plan.md`, which
reserved the number. Implements the export-time anonymization ADR-0021's deferred section
anticipated; ADR-0021 carries a dated note. Verified by `scripts/platform_checks.js` check AE
(§Verification). Formats beyond JSON-LD are not offered (§Alternatives).

> **Note (2026-11-01):** decision 4 holds for every client: there is still no import route. A
> workspace hub's clone is the one place a route loads an export, its own remote's at a branch's
> head into its own store, through the operator-side methods decision 4 names (ADR-0062, note of
> the same date; `docs/workspace-hub-plan.md` §4). It takes the `full` profile and the whole
> graph until the clone's slice is settled (plan §16 question 4).

> **Note (2026-11-01, authorization):** grants (ADR-0068) are documents on `main` and in the
> `full` slice. The `pseudonymous` and `institutional` profiles rewrite `Grant.user` and
> `Grant.relayedUsers` as every reference to a person, and one thing more: a `Grant.branch` that
> begins with a registered person's handle (`<handle>_<name>`, a workspace branch, ADR-0065) has
> the handle replaced by the person's token, since the handle is the external identifier's local
> part. Free text is never rewritten, so the hub's own grant rationales name neither a branch
> nor a person.

> **Note (2026-11-15, checks):** check requirements (ADR-0070 decision 5) are documents on `main`
> like grants, and since this date they are in the `full` slice too; between 2026-11-12 and this
> date an export left them out, which the documents pass of 2026-11-15 found. The profiles treat
> one as they treat a grant: `reporter` is rewritten as every reference to a person is, and a
> `branch` or a `fromPrefix` that begins with a registered person's handle has the handle
> replaced by the person's token. `params` is a plugin's settings, opaque to the hub (ADR-0070
> decision 1), and is left as stored, as free text is.

> **Note (2026-11-08):** since that date a workspace branch's handle is the local part of the
> person's email, and the external identifier's only for a record without one (ADR-0065, note of
> that date), so the profiles rewrite a branch that begins with either handle; a branch made
> before, under `oidc`, begins with the identifier's.

> **Note (2026-11-16), from the code review of 2026-11-09** (its E1): whose a branch is comes from
> the `Owner` grant that names it, not from the name. The profiles matched a branch's beginning
> against the handles of the people registered today, so an email corrected after a branch was made
> left the old local part in a pseudonymous export, and of two people whose emails share a local
> part the second one's branches took the first one's token, one person's work tied to another.
> Now an owner whose handle the name begins with gives `<token>_<name>` as before; a name with a
> `_` that begins with no handle its owner has now keeps none of itself, `<token>_<opaque>`, since
> where the old label ends cannot be told; with no owner on record (a branch older than ownership,
> a requirement's `fromPrefix`) the handle of exactly one person is rewritten to their token and
> anything else with a `_` is `branch-<opaque>`; a name without a `_` is no workspace's and stays.
> `<opaque>` is sixteen hexadecimal digits of the same HMAC, so one key gives one name across
> exports and every record naming a branch names it alike. The cost is that a branch named with a
> `_` by hand (`phase_2`) loses its name in these two profiles when it is not its owner's handle;
> the `full` profile is unchanged. `handle.test.ts` holds the three cases.

**Annotated by ADR-0085** (2026-12-11, accepted, not yet built): an export holds what its ref holds. A removed record is in an
export of a ref before its removal and not after, and the removal and its reason are reached through
history, which no export carries (ADR-0085 decision 10).

**Annotated by ADR-0071** (2026-12-11, accepted, not yet built): `ExternalTarget` and `TargetAlignment` are in `full` through
`DesignRecord`, and the build adds them to `outcomes-loop`. An outside target's statement text is in
an export only where the writing tool stored it (ADR-0071 decisions 3 and 8).

**Annotated by ADR-0068** (2026-12-11; the rule is ADR-0068 decision 4's notes of 2026-10-30 and
2026-11-05, built 2026-11-05; found missing here by the review of 2026-12-08, G3-02): decisions 1 and 3
describe the export under the `header` resolver, where they still hold. Under `oidc` three things
differ:

- The default profile is `pseudonymous`, not `full`.
- `full` keeps "people as stored" for every `User` only for a maintainer of `main` or an
  administrator. Anyone else, a service's credential included, gets the `User` documents the exported
  records name, their own and every agent's, but not the registry of everyone registered, which
  `GET /users` keeps. The authors of the records are readable one by one already, so naming them
  reveals nothing new. The records still reload as decision 1 says, without the people named by none.
- The response carries `armature.users` beside decision 1's keys: `referenced` in that case, `all`
  otherwise. The `pseudonymous` and `institutional` profiles carry every `User` as a token, and under
  `header` every `User` is carried, so both say `all`.

A workspace hub's clone, snapshots and forwarded reads take `full` this way. `docs/api.md` (the export
route) is the reference.

**Annotated by ADR-0072** (2026-11-19, built 2026-11-20; noted 2026-12-11 after the review of
2026-12-08, G3-03, G3-20, G3-22): `Workspace` and `MergeRequest` records live on `main` beside grants
and check requirements, and are in no slice, `full` included (ADR-0072 decisions 2 and 5;
`app/lib/api/export/slices.json`). A `full` export loaded into an empty database therefore reproduces
the design, its people, grants and requirements, but not which workspaces were linked or which merges
were requested. No record states the rule for which records outside `DesignRecord` belong in `full`.
Two smaller statements are out of date: the note of 2026-11-01 calls the clone the one place a route
loads an export, and since 2026-11-02 a workspace hub's snapshots load the remote's `full` export at
older commits too (`app/lib/api/workspace/snapshots.ts`); and §Related calls ADR-0062 Proposed, which
was accepted and built on 2026-10-22.

## Context

The position paper's §5 and §6 (plan principles P7 and P8) want learning scientists to adopt
Armature data-first: stand up a constrained instance for one study, collect, and export a
comparable, anonymized corpus. ADR-0021 decided that Armature never models practitioner
performance, and deferred the question of what a graph looks like when it leaves the deployment it
was made in: `User` documents travel with the graph for interpretability (ADR-0015), which is right
for handing a course to another institution and wrong for a research corpus. Its deferred section
named the answer, "anonymization is a property of an export mode, not of the graph", and two
candidate modes: pseudonymization with stable tokens, and institution-only attribution, "the
cheapest option" because it reuses a field that already exists.

Nothing could yet leave the hub as a whole. Every read is one document, one type, or one
intelligence question at a ref. The research exporter and the text2qti exporter plugin (plan §8,
decided 2026-10-20) both need the graph at a commit in one piece, and the exit criterion the plan
set for this phase is that an export at a commit, re-imported into an empty database, reproduces
the graph.

The precedents survey (`docs/research/schema-precedents-and-plugin-candidates.md`, Part 1 §A)
named the vocabularies an export could speak so that other tools read it: the W3C Web Annotation
Data Model for notes, findings and attestations, PROV-O for provenance, and LRMI `AlignmentObject`
for `assesses` and `targets`.

Four store facts shape the design (check AE): the schema graph is readable at a commit (AE1);
every instance document at a commit comes back in one read when no type is given (AE2); a branch
created with no origin is empty, with an empty schema graph (AE3, AE4); and the schema the store
returns is not the schema it accepts, because it decorates every `Set` with
`@max_cardinality: "inf"` and then refuses that as a bad cast (AE5). Once that decoration is
removed, the schema loads into the empty branch and every exported document posts back in one
request with its identifiers, Hash-keyed records and nested subdocument ids included, and the two
states compare equal (AE5 to AE7).

## Decision

### 1. One route, the graph at a ref

`GET /api/v1/export?branch=|ref=&profile=&slice=` returns one JSON document:

```json
{
  "@context": { "@type": "@context", "@base": "…", "@schema": "…" },
  "armature": { "ref": "<commit>", "profile": "full", "slice": "full", "pseudonyms": "none",
                "counts": { "documents": 49, "byType": { "AssessmentItem": 6, "…": 0 } },
                "unresolved": [] },
  "schema":    [ "…the schema graph at the ref, as it can be reloaded…" ],
  "documents": [ "…every document of the slice, under the profile…" ]
}
```

The `ETag` is the commit exported, and `armature.ref` repeats it so the file carries its own pin
(ADR-0025: a commit id stays valid because history is never rewritten). The documents are the
store's native shape, unchanged: `@id`, `@type`, the fields as stored, subdocuments inline. The
schema is the schema graph at the same ref with the store's `@max_cardinality: "inf"` decoration
removed (`normalizeSchema`, AE5), so the file is self-describing and reloadable. `GET
/api/v1/export/slices` returns the slice configuration. The route reads only: an export is a
read at a ref like any other, and carries nothing about history (§Open).

### 2. Slices are configuration

A slice is a named list of class names in `app/lib/api/export/slices.json`, with a description. A
document is in a slice when its type is one of the names or inherits one (`CLASS_ANCESTORS`), so
`full` is the two names `DesignRecord` and `User`. Two more ship as examples of what a study would
declare: `outcomes-loop`, the paper's needs-to-objectives-to-outcomes path (evidence, needs,
objectives, prerequisites, items, placements, assessments, modules and their declarations, the
course, datasets, metrics, users), and `review` (items with the findings, notes and attestations
about them). A slice that a study needs is a new entry, not code.

> **Later change (2026-12-12, Amos), from the review of 2026-12-08 (G3-03):** what belongs in `full`
> has a rule, since five names are in it now (`DesignRecord`, `User`, `Grant`, `InstanceRule`,
> `CheckRequirement`) and two classes on `main` are not. `full` holds the design and whatever a
> reloaded instance needs to be governed as the first one was: its people, its grants, its rules and
> its required checks. The records of work under way, `Workspace` and `MergeRequest`, stay out: a
> workspace is linked to one computer and a request names branches, and an export carries neither.
> The test for a new class is whether the copy would let someone do the wrong thing without it. The
> cost is that an export does not say who asked for a merge, nor which requests were closed unmerged;
> a study of how design work is reviewed would declare a slice of its own.
>
> *Later the same day, by the test above:* ADR-0092 (accepted, not yet built) adds `RegistrationEnd` to
> `full`, since a copy without it would let back in someone whose registration had ended.

A slice is not closed under references, because a `DesignRecord`-typed field (a metric's
`subject`, a note's `subject`) can name any record. The export reports every reference from a
document in it to a document not in it as `armature.unresolved` (`{ id, field, target }`), and
drops nothing: a record is exported whole or not at all. A slice with unresolved references will
not re-import, which is the correct outcome: a slice is for analysis, the full profile is for
reproduction.

### 3. Three profiles

> **Rule in force (2026-12-12), what each profile rewrites, gathering this decision and the Status
> notes of 2026-11-01 (authorization), 2026-11-08, 2026-11-15 and 2026-11-16 (the review of
> 2026-12-08, G3-21); it decides nothing new.** As built in `applyProfile`
> (`app/lib/api/export/exporter.ts`):
>
> | In the export | `full` | `pseudonymous` | `institutional` |
> |---|---|---|---|
> | A `User`, a person's or an agent's | as stored | `User/<token>`, its `externalId` the token, nothing else | the same, and `institution` where the record has one |
> | A field whose declared target is `User`: `createdBy`, `attestedBy`, `Grant.user`, `Grant.relayedUsers`, `CheckRequirement.reporter`, and any added later | as stored | the token's id | the token's id |
> | A branch name in `Grant.branch`, `CheckRequirement.branch` or `CheckRequirement.fromPrefix` | as stored | rewritten as below | rewritten as below |
> | Everything else, free text and a requirement's `params` included | as stored | as stored | as stored |
>
> `<token>` is the first 32 hexadecimal digits of the HMAC this decision describes, and `<opaque>`
> below is 16 digits of the same HMAC over the branch's name.
>
> **A branch name** is rewritten because a workspace's begins with its owner's handle,
> `<handle>_<name>`. A handle is the local part of a `User`'s email or of their external identifier;
> both are tried. The first case that fits applies:
>
> 1. An `Owner` grant names the branch, revoked or not, and the name begins with a handle its owner
>    has now: `<token>_<name>`, the owner's token.
> 2. The name has no `_`, so it is no workspace's: as stored.
> 3. An `Owner` grant names the branch, but the name begins with no handle its owner has now:
>    `<token>_<opaque>`.
> 4. No `Owner` grant names it, as for most values of `fromPrefix`: the handle becomes the token when
>    it is exactly one `User`'s, and otherwise the whole name becomes `branch-<opaque>`.
>
> This replaces the matching of a name against everyone's handles, which the notes of 2026-11-01 and
> 2026-11-08 describe. The default profile, and which `User` documents a `full` export carries, depend
> on the resolver: Status, "Annotated by ADR-0068".

- **`full`.** People as stored. For reuse by another institution, where ADR-0015's
  interpretability is the point.
- **`pseudonymous`.** Every `User` becomes `{ "@id": "User/<token>", "@type": "User",
  "externalId": "<token>" }` and nothing else; every reference to a user (`createdBy`,
  `attestedBy`, any later field whose target is `User`, found in the generated field map as
  ADR-0021's guard finds them) is rewritten to the token's id. The token is the first 32
  hexadecimal digits of an HMAC-SHA256 (a keyed hash) of the `User` id under a key.
- **`institutional`.** The pseudonymous profile plus `institution` on each `User`: "verified by an
  expert at Memorial Health" keeps the warrant and drops the person (ADR-0021).

The key is `ARMATURE_EXPORT_KEY`, a deployment setting. With it, the same person has the same token
in every export of that deployment, so a corpus can be compared across time;
`armature.pseudonyms` says `stable`. Without it, a random key is minted for the one export and
`pseudonyms` says `per-export`, so the default deployment still produces a valid anonymized file
and the reader knows the tokens do not carry over. The key never appears in an export.

The profiles rewrite `User` documents and references only. Free text (a rationale, a finding, a
commit message) is not scrubbed, and ADR-0021's caveat stands: with three designers on a course a
pseudonym is re-identifiable from context. A profile is a floor, not a guarantee.

### 4. Re-import is an operator action

The plugin API has no import route, and cannot: the write pipeline sets `createdBy` and
`attestedBy` from the caller's identity, fills or checks `asOf` against commits the target
database holds, and applies every rule, all of which a faithful reproduction must bypass.
Re-import is therefore the operator's work (ADR-0062): load the exported `schema` into an empty
database or branch, then post the exported `documents` in one request. The adapter carries the
three operator-side methods this needs (`createEmptyBranch`, `replaceSchema`, `insertDocuments`),
with no route over them, and the reproduction test uses them as the operator would. The exported
`asOf` values keep naming commits of the source deployment, which the file's `armature.ref` is one
of; a reproduced graph is a copy of a state, not a continuation of a history.

### 5. JSON-LD, the store's shape, no other format

The export is the store's JSON-LD with the store's `@context`. Turtle and RDF/XML, which the
documentation lists under enterprise pages, are not promised; nothing was verified on the
open-source build and no client has asked. The vocabulary alignments the survey named (Web
Annotation for `{ subject, fragmentId, asOf }`, PROV-O for `createdBy`, LRMI `AlignmentObject`
for `assesses` and `targets`) are recorded here as the mapping an export *reader* applies, and
not written into the `@context`: changing a field's IRI would change what the store reads back on
re-import (decision 4), and no consumer has yet validated the mapping (§Open).

## Alternatives considered

- **An import route on the plugin API.** Rejected (decision 4): it would have to skip identity,
  `asOf` and every rule, which is exactly what ADR-0062 keeps off `/api/v1`.
- **Closure of a slice under references** (follow every reference out of the slice and include
  the target). Rejected: everything in the graph connects, so closure returns the whole graph for
  any useful slice. Reporting the dangling references is honest and cheap.
- **A random token per export always.** Rejected: a research corpus compared across two exports
  of one deployment needs the same person to be the same token; the key makes that a deployment
  choice, and its absence is reported rather than silent.
- **Scrubbing free text.** Declined: no reliable way, and a false sense of safety is worse than a
  stated limit.
- **Other serializations now.** Declined until a consumer asks and the open-source build is
  verified to produce them.
- **A `@context` mapped to PROV-O, Web Annotation and LRMI.** Deferred (decision 5).

## Verification

`scripts/platform_checks.js` check AE, run 2026-10-20 against `terminusdb/terminusdb-server:v12.0.7`:

| Check | Result | Evidence |
|---|---|---|
| AE1 | PASS | The schema graph is readable at a commit path, `@context` included |
| AE2 | PASS | Every instance document at a commit comes back in one read with no type given |
| AE3, AE4 | PASS, INFO | A branch created with no origin is empty: no documents, a schema graph of one entry |
| AE5a | INFO | The schema exactly as the store returns it does not load: 400 `api:BadCast` on `@max_cardinality: "inf"` |
| AE5 | PASS | With that decoration dropped the schema loads into the empty branch |
| AE6 | PASS | Every exported document posts back in one request with its `@id`, Hash-keyed records and nested subdocument ids included |
| AE7 | PASS | The two states compare equal once nested `@id`s are removed |

The integration tests in `app/lib/api/export.test.ts` walk the exit criterion against the seed:
a full export at a commit, loaded into an empty branch through the adapter, exports again as the
same graph; the pseudonymous export contains no `displayName`, `email` or original user id, and the
same key yields the same tokens.

## Consequences

**Positive**

- The research path is structurally possible (P7, P8): one request yields a self-describing,
  pinned, anonymized corpus; a slice for a study is a configuration entry.
- A course can be handed to another institution as one file that reproduces the graph.
- Exporter plugins (text2qti first) have the whole graph at a commit to read from.
- ADR-0021's deferred question is answered as it anticipated, without touching the schema.

**Negative**

- An export reads every document in one request, which is fine at demo scale and will need paging
  or streaming at deployment scale.
- Pseudonymity is limited to people's documents and references; text is not scrubbed and small
  teams are re-identifiable. Documented in the export's shape (`pseudonyms`) and here.
- The store's returned schema is not its accepted schema; the normalization is one more place the
  hub knows a store quirk (recorded in plan §9).

**Neutral**

- History is not exported. A reproduced graph is a state; its commit log is one commit.
- `ARMATURE_EXPORT_KEY` joins the app's environment table as optional.

## Open

- **A vocabulary-mapped `@context`** (PROV-O, Web Annotation, LRMI) as an alternative
  serialization or a sidecar, once a consumer validates the mapping (decision 5).
- **History in the export** (the commit log, or a range), when the research path asks a question
  about process rather than state.
- **Paging or streaming** when a deployment's graph outgrows one response.
- **A packaging convention** (checksum, the schema revision, a citation) for a research package;
  `docs/research-path.md` is the place to start.

## Related

- ADR-0021 — no practitioner performance data; its deferred section is implemented here
- ADR-0015, ADR-0032 — `User` documents and identity; what the profiles rewrite
- ADR-0025 — the commit id as the pin an export carries
- ADR-0027 — the generated maps the slices and the `User`-field rewrite read
- ADR-0055 — the adapter gains read methods for the export and operator-side methods for re-import
- ADR-0062 (Proposed) — re-import is operator work outside the plugin API
- `docs/development-plan.md` Phase 6, §8 (no format work beyond JSON-LD), §9 (check AE)
- `docs/research/schema-precedents-and-plugin-candidates.md` Part 1 §A — the vocabularies
