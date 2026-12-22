# ADR-0084: How a Breaking Change Is Made: Revisions, Older Clients, Kept Data and Pinned Records

> **In brief.** Armature's rules say a change that breaks clients takes a new address prefix,
> and that every dated revision of the interface stays served. In practice the one breaking
> change so far, the rename of activity groups to lessons, went out as an ordinary dated
> revision, and two much larger ones are proposed. Three related questions were never answered:
> what happens when an older tool saves a record and silently drops a field it does not know;
> how a store that holds real work is carried across a change of schema; and what becomes of
> records that point at a past state of the design when the things they point at are renamed.
> This record gives one answer to all four. A breaking change is a dated revision marked as
> breaking, and the hub stops serving the revisions before it. The hub keeps fields an older
> tool could not have known. A store with real work is migrated in place, so its history
> survives, and never reloaded. Records pinned to an earlier state stay readable as they were
> stored, and reads the hub computes are refused across the boundary with a clear reason.
> Accepted by Amos on 8 December 2026, the day it was drafted, with each of its five open
> questions settled as recommended. Not built yet, and two checks of the store's behavior that
> the draft wanted before acceptance are still owed. (ADR stands for Architecture Decision
> Record.)
>
> *Later the same day:* the two checks were run, and decisions 4 and 5 were revised for what they
> showed. Only `main` is migrated; other branches are merged first and cut again afterward, or
> kept as a record. Some identifiers change whole, and the hub computes the new one from the old.
> The first migration of real work waits for TerminusDB 12.1.0. See the later change under Status.

## Status

Accepted (2026-12-08, by Amos, the day it was drafted), with the five open questions settled as
the draft recommended; they are folded into the decisions and listed under Settled at
acceptance. Drafted at Amos's request to settle four findings of the review of that date
(`docs/armature-adr-review-2026-12-08.md`): G4-01, G2-04, G4-09 and G4-11.

**Not built.** No schema change, route or client revision has been made, and `REVISIONS` still
serves every revision. The draft said the two platform checks named under Verification were to
be written and run before acceptance. It was accepted without them. They are owed before the
first build that relies on decision 4 or decision 5, and decision 5's rename table is
conditional on the first (see Verification).

> **Note (2026-12-08, later): the two checks are run, as AY and AZ in
> `scripts/platform_checks.js`, on the pinned TerminusDB 12.0.7.** The facts are in
> `docs/development-plan.md` §9, "A schema migration over kept data". A class can be renamed in
> place with its history kept, so decision 4's route stands. Four statements in this record do not
> hold as written:
>
> 1. **Decision 5, "an identifier keeps its key and changes only its class part".** True of a
>    record with a chosen or random key. Not of a Hash-keyed record that names a renamed one: its
>    key is computed from the names it refers to, so its whole identifier changes (AY6), and so
>    does that of a sign-off about it. Ten of the schema's eleven Hash-keyed classes have a
>    reference in their key. This is the condition under Verification, so decision 5's rename
>    table is not enough by itself. The new identifier can be computed from the record at the
>    earlier commit, the table and check AI's formula.
> 2. **Decision 4, `MoveClass` and `UpcastClassProperty` "with a dry run".** On 12.0.7 `MoveClass`
>    alone is refused for any class a field is typed to (AY2) or a Hash key refers to (AY3), and
>    the dry run reports success for both. No migration runs at all on Armature's schema while a
>    `Set` has a minimum and no maximum, as three fields do (AY4). `UpcastClassProperty` on a
>    reference is a 500 (AY5). A sequence around all four works (AY6).
> 3. **Decision 4, "one marked commit on each" branch.** That sequence is three commits. The store
>    also drops the metadata sent with a migration, so ADR-0062's marker is not on its commit; the
>    commit's own `migration` field holds the operations (AY7).
> 4. **Decision 4, every branch in one run.** Needed, and not sufficient. Two branches migrated
>    apart conflict on merging, on the renamed records, if either side had edited one. A branch
>    left out is worse: its merge into a migrated `main` answers 200 and loses its edits to
>    renamed records. Merging from a copy of the common ancestor migrated the same way is clean
>    (AY8).
>
> What held: the commit before a rename reads exactly as it did, under the old names and schema
> (AZ1, AZ2), so a pin stays valid. A record's history does not cross the rename (AZ3), which no
> decision here covers. TerminusDB 12.1.0-rc6 does the whole rename in one migration (AY6a) and
> refuses the merge that loses edits; its Hash identifiers change the same way. Decisions 4 and 5
> are revised for this in the later change below.

> **Later change (2026-12-08, Amos): decisions 4 and 5 revised for what the checks showed.** Three
> questions were put with options, and each was settled as recommended. Nothing is built.
>
> **1. The hub computes the identifier a record had, or has, across a boundary (decision 5).** No
> map is written.
>
> - A record with a chosen or random key keeps its key, and the rename table gives the class part,
>   as decision 5 says.
> - For a Hash-keyed record the hub reads the record on the side it has, carries each reference and
>   enum value in its key across the table, a reference to another Hash-keyed record by the same
>   rule, and computes the identifier by check AI's formula, which
>   `app/lib/api/filestore/ids.ts` already holds. The rename table therefore also lists renamed
>   enums and enum values.
> - It works in both directions, so constraint 13 can find the identifier a subject had at a
>   supplied `asOf`.
> - It does not work where a breaking change alters what a key is made of. The record proposing
>   such a change says so, and its migration writes a map for that class.
> - *Turned down:* a map written by every migration, which is a derived value to store and keep
>   true (ADR-0056).
>
> **2. The first migration of kept data waits for TerminusDB 12.1.0 (decision 4).**
>
> - It is made on a pinned release on which check AY6a passes, as 12.1.0-rc6 does. A rename is then
>   one migration request and one commit: the Hash classes with a reference in their key to
>   `Random`, `MoveClass`, then back to `Hash`.
> - `UpcastClassProperty` is not used on a reference (AY5). A field is widened to a parent class by
>   a schema write, in a commit of its own.
> - A dry run is not evidence that a migration will land (AY3). The operator tool runs the migration
>   on a transient branch cut from `main`, checks the result there, and only then runs it on `main`.
> - The store drops an operator's marker from a migration's commit (AY7). The commit's `migration`
>   field, its author and its message stand in for it.
> - If 12.1.0 is released and AY6a fails on it, this is looked at again. The three-commit sequence
>   of AY6 is the known way on 12.0.7.
> - *Turned down:* building the tool for 12.0.7 now. No instance holds work to migrate.
>
> **3. Only `main` is migrated, and no other branch is carried across (decision 4).** This replaces
> "every branch is migrated in one operator run" and the answer to settled question 4. A branch
> migrated beside `main` conflicts with it at the next edit to a renamed record, even when it had
> nothing unmerged (AY8, AY9).
>
> - Before the run, work that is wanted is merged into `main`.
> - A branch whose head `main` holds is deleted, as ADR-0025 decision 6 allows, and cut again from
>   the migrated `main` if it is still in use (AY9). A workspace is pushed and merged first, then
>   made again.
> - A branch with unmerged work nobody wants cannot be deleted (409 `unmerged_branch`), and one
>   would otherwise stop every migration. The operator names it to the tool, and it is kept as the
>   record of that work, in its old shape and readable. The hub then refuses a write to it and a
>   merge from or into it, 422 `ref_predates_revision`. On 12.0.7 the store itself would take such a
>   merge and lose its edits (AY8).
> - The tool refuses to start while any other branch holds work `main` does not.
> - *Turned down:* migrating a copy of each common ancestor and merging from that. It keeps
>   branches open across a boundary, and changes how the hub finds a merge's base.
>
> **Still open:** a record's history stops at a rename (AZ3). Whether the history read joins the two
> sides, now that the hub can compute the earlier identifier, is decided when the build reaches it.

It adds no class. Each record below carries a note dated 2026-12-08:

- **amends** ADR-0059 decision 2 and decision 7 (a breaking shape change is a marked revision,
  not a new prefix), its consequence on the prefix, projections and cadence, and its
  implementation note that every revision since the first is served;
- **amends** ADR-0026 decision 2 (what the prefix is a boundary for);
- **closes** the open consequence of ADR-0024 (fields an older client cannot see);
- **annotates** ADR-0022 and ADR-0062 (the store's migration operations are the route) and
  ADR-0064 (its export-and-reload route is the fallback, and its revision the first boundary);
- **annotates** ADR-0057 and ADR-0056 (a pin and a read at a commit across a boundary).

Proposed ADR-0077 and ADR-0080 are to cite it for their contract paragraphs when next revised.

> **Annotated by ADR-0094 (2026-12-22).** The first breaking revision made under this record is
> released as Armature 0.4.0, with a Desktop of the same number published the same day, since the
> boundary of decision 2 stops an earlier Desktop at the moment an instance is updated.

## Context

### Four statements that do not agree

| Record | What it says | What happened since |
|---|---|---|
| ADR-0059 decision 2 | "The prefix stays the boundary for a breaking shape change"; revisions within a prefix are additive | ADR-0064 renamed three classes and two fields as revision `2026-10-22`. `REVISIONS` still lists every earlier revision as served |
| ADR-0059 decision 7 and Consequences | A change needing an older shape "goes under a new prefix"; projections and cadence are "decided when the first such change is proposed" | Proposed ADR-0077 and ADR-0080 replace six classes |
| ADR-0024, Consequences | Replace is "paired with a requirement": the hub carries forward fields the writing client's schema version could not see | "Not done ... no phase currently owns it" (note of 2026-10-08). Optional fields have since been added to existing classes (`fragmentId`, `asOf`, `externalRefs`, `attachments`), and a client now states its revision |
| ADR-0062 and ADR-0064 | For real data: "the store's migration endpoint is the real path"; and, accepted the same day, export, rewrite, load into an empty branch, post | Neither route has been exercised. The migration operations have no platform check |

A fifth thing no record addresses. `asOf` on a dataset, a metric, a finding and a sign-off names
a commit, and coverage "at any past commit is the same read with `ref=`" (ADR-0056). An
identifier belongs to one class (ADR-0024 decision 4), so renaming a class changes the
identifier of every record of it. Nothing says what a pin or a read at an earlier commit means
after that.

### What constrains the answer

- **Shape is not negotiated** (ADR-0059 decision 7), and nothing derived is stored (ADR-0056).
  A hub has one schema at the head of a branch.
- **History is the design record** (ADR-0025). It is never rewritten, and a mistake is undone
  by a new commit.
- **The store keeps the schema with each commit** (platform check AE: the schema graph is
  readable at a commit). So a past commit can still be read in the shape it had.
- **No instance holds work that must be kept yet.** Amos decided on 2026-12-04 that the schema
  may change without migrating data, and on 2026-12-07 that the demonstration may break. The
  rules below bind from the first instance that is kept.

## Decision

### 1. Two kinds of change

A change is **additive** when every request that was valid stays valid and every response
keeps what it had: a new class, a new optional field, a new route, a new capability, a rule
relaxed. Anything else is **breaking**: a class or field renamed, removed or retyped more
narrowly; a field made required; an enum value removed; a route removed or its response
reshaped; a rule that newly refuses what was accepted.

### 2. A breaking change is a marked revision, and the hub stops serving what came before

- A breaking change rides a dated revision, as ADR-0064's did. Its entry in
  `docs/client-changes.md` is headed **Breaking** and lists what a client must change.
- From that revision the hub no longer serves earlier ones. A request whose `Armature-Version`
  is earlier is answered 400 `unsupported_version` with `supported`, which ADR-0059 decision 3
  already defines for a revision "older than the oldest it serves". `REVISIONS` keeps the
  whole list for the record and gains the boundary.
- There is no period in which both are served. The boundary is the day a hub is upgraded.
- ADR-0064's revision `2026-10-22` was such a change, so it is the first boundary when this is
  built.
- A request with no header proceeds under the current revision, as today, and may fail in
  whatever way the change causes. Clients are asked to send the header for this reason.
- The prefix `/api/v1` changes only if the interface's own conventions change (the envelope,
  `ETag` and `If-Match`, how errors are shaped). No such change is planned.
- A hub never serves two shapes of one graph. Projections are not built.

### 3. The hub keeps what an older client could not have known

Each revision that adds a field to an existing class records it as data beside `REVISIONS`
(the revision, the class, the field). On a replace:

- if the request names a revision earlier than the one that added a field, and its body omits
  that field, the stored value is kept;
- if the request names the current revision, or names none, omission removes the field, as
  replace means today. A request with no `Armature-Version` is under the current revision, as
  ADR-0059 says, and gets no protection.

This applies to fields of the record and to fields of a question's parts, matched by
`fragmentId`. It does not apply inside an embedded `ExternalRef` or `Attachment`: they have no
identity to match by, and are replaced whole. It is a rule of the write pipeline, applied
before the invariants run.

### 4. A store with work that must be kept is migrated in place

> **Later change (2026-12-08):** only `main` is migrated, on TerminusDB 12.1.0 or later, and a trial
> on a transient branch stands in for the dry run. See the later change under Status, 2 and 3.

- A breaking change to the schema over kept data is **operator work** (ADR-0062), made as
  marked commits on the same store. The store is never recreated and a branch is never
  replaced by an export loaded elsewhere, since either loses history and every pin with it.
- **Renames and retypings** use the store's schema migration operations (`MoveClass`,
  `MoveClassProperty`, `UpcastClassProperty` and the others ADR-0022 names), with a dry run.
- **Restructurings the store's operations cannot express** (a field that becomes a
  relationship record, as `Module.course` would under ADR-0080) are a script the operator runs
  through the adapter's operator-side methods, in the same marked sequence of commits.
- Every breaking record says which of the two its change needs and ships the migration with
  its build. `scripts/load_schema.js --recreate` stays the route for a store that holds only
  the seed.
- **Every branch is migrated in one operator run,** `main` first, one marked commit on each. A
  workspace hub's clone is refreshed from its remote after the run.
- ADR-0064's route (export, rewrite, load into an empty branch, post) is kept as the fallback
  for a change neither of the above can make, with its loss of history stated to the operator.

### 5. What a pin and a past read mean across the boundary

> **Later change (2026-12-08):** a Hash-keyed record that names a renamed one does not keep its key;
> the hub computes its identifier on the other side. See the later change under Status, 1.

- **A pin stays valid.** The commit an `asOf` names still exists, with the schema it had.
- **Each breaking revision carries a rename table** as data (old class to new class, old field
  to new field). An identifier keeps its key and changes only its class part, so the hub can
  say which present record a past identifier became, and the reverse.
- **Reading a record at a commit before the boundary** through the document routes returns it
  as stored, under its old class and names, and the response says which revision's shape it is.
- **A computed read at a commit before the boundary** (coverage, alignment, module content,
  the trace, a path) is refused: 422 `ref_predates_revision`, naming the revision and the
  commit at which the branch crossed it. The hub does not keep old readers.
- **Constraint 13** checks a supplied `asOf` at its commit under the identifier the subject had
  then, found through the rename table. A value kept on a replace is not re-checked.

The cost is stated under Consequences: coverage as a cohort met it cannot be computed for an
administration from before a boundary. That refusal stands until an instance holds such an
administration. The choice is made then, between a reader kept for past commits and a figure
recorded as a `LearningMetric` when the store is migrated; it is the one thing this record
leaves to a later decision.

### 6. What a breaking record must contain

A record that proposes a breaking change says so in its In brief and carries: the list of what
a client must change; the rename table; which migration route its change needs; and what
happens to each numbered constraint that names a thing it replaces.

## Alternatives considered

- **A new prefix for each breaking change** (ADR-0059 as written). Every route is duplicated or
  the old prefix dies the same day; a hub cannot serve the old prefix over the new schema
  without projections. It is honest only if the old prefix keeps working, and it would not.
- **Projections:** serve earlier shapes computed from the present graph. The fullest answer and
  the largest to build and keep true; nothing derived is stored, so each old shape is code. No
  client needs it.
- **Refuse a replace from an older revision** instead of carrying fields forward. Simple, and
  it breaks old clients on every additive change, which is the promise revisions exist to keep.
- **Partial writes** (a patch, or a field mask) in place of replace. A larger change to the
  write path that ADR-0024 decision 3 turned down for its idempotence.
- **Keep the previous revision's computed reads for past commits.** It keeps coverage at an old
  administration working and doubles every intelligence read at each boundary. Put off, not
  ruled out (decision 5).
- **Reload at every breaking change.** What has been done so far. It ends the day an instance
  is kept.

## Settled at acceptance (2026-12-08)

The draft had five open questions. Amos settled each as recommended, and none is open.

> **Later change (2026-12-08):** question 4's answer is replaced: only `main` is migrated (the later
> change under Status, 3).

| # | Question | Settled as | Turned down | Where |
|---|---|---|---|---|
| 1 | A replace with no `Armature-Version` | Current revision, so omission removes | Keep every field added since the oldest served revision unless the body sets it to null: it protects header-less clients and makes a field harder to clear | Decision 3 |
| 2 | How long earlier revisions stay served after a breaking one | Not at all | A hub setting that keeps the old code path for a period, which is projections by another name | Decision 2 |
| 3 | Coverage at an administration from before a boundary | Refused until an instance holds one; the choice between a kept reader and a recorded `LearningMetric` is made then | Deciding now | Decision 5 |
| 4 | One commit or several, and which branches | Every branch in one operator run, one marked commit each, `main` first | Branch by branch as each is next used | Decision 4 |
| 5 | Carrying forward inside an `ExternalRef` or `Attachment` | No; replaced whole | Matching embedded values by content | Decision 3 |

## Verification

**Owed before the first build that relies on decision 4 or 5, as lettered checks in
`scripts/platform_checks.js`.** The draft asked for them before acceptance; the record was
accepted without them, so decisions 4 and 5 rest on the store's documentation until they run.

- **A migration with instances present.** `MoveClass` on a class that has documents and is
  referenced by others: the documents' identifiers afterward, whether references follow,
  whether the commit before it still reads under the old schema, and what `dry_run` reports.
- **A past commit read after a migration.** A document fetched at a commit before a
  `MoveClass`, by its old identifier, through the adapter.

If the first check shows that identifiers do not keep their key part, decision 5's rename table
is not enough and the migration must write a map; that would be a revision of this record.

**Tests the build would add:** a replace naming an earlier revision keeps a later field, and
one naming the current revision removes it; a request naming a revision before a boundary is
400 `unsupported_version`; a computed read at a commit before a boundary is 422
`ref_predates_revision`; a supplied `asOf` before a boundary passes constraint 13.

**Not verified:** nothing here has been run. The store's migration operations are known from
its vendored documentation only.

> **Note (2026-12-08):** both checks have run since, as AY and AZ (the note under Status). The build
> would also add tests that: an identifier is computed across a boundary in both directions, for a
> sign-off about a relationship record too; a write to a branch kept from before a boundary, and a
> merge from or into it, are 422 `ref_predates_revision`; and the tool refuses to start while a
> branch it was not told to keep holds work `main` does not.

## Consequences

**Positive**

- One rule for a breaking change, matching what was done, in place of a rule that was not
  followed.
- An older client can no longer drop a field silently, which has been possible since the first
  optional field was added to an existing class.
- A kept store keeps its history across a schema change, so pins, sign-offs and the commit
  graph survive it.
- Proposed ADR-0077 and ADR-0080 have a stated way to land.
- The rule for the next breaking change is binding before one is built, so those two records
  can be written to it.

**Negative**

- A breaking revision cuts off every client written before it on the day a hub is upgraded.
  There is no period in which both work.
- Computed reads stop at each boundary. Coverage as an earlier cohort met it is not available
  across one, until decided otherwise when an instance needs it (decision 5).
- The write pipeline gains a rule that depends on the caller's stated revision, and a table of
  fields by revision to keep true.
- Each breaking change now costs a migration, a rename table and a runbook, where a reload cost
  nothing.
- A header-less client is treated as current and gets no protection.

**Neutral**

- Nothing changes for a store that holds only the seed.
- ADR-0064's revision stands as made; this record describes it.

## Related

- ADR-0022, ADR-0062, ADR-0064 — the two migration routes this record orders
- ADR-0024 — replace, and the open consequence this record closes
- ADR-0025 — history is never rewritten
- ADR-0026, ADR-0059 — the prefix and revisions; amended
- ADR-0056, ADR-0057 — reads at a commit, and `asOf`
- ADR-0077, ADR-0080 (Proposed) — the breaking changes that wait on this
- `docs/armature-adr-review-2026-12-08.md` — findings G4-01, G2-04, G4-09, G4-11
