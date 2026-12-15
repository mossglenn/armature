# ADR-0086: A Design Finding Becomes a Design Issue, and a Refusal's Issues Become Problems

> **In brief.** A design finding is the record of a problem someone found in a design: what is wrong,
> what it bears on, the evidence, and whether it was addressed or dismissed. A check of 9 December 2026
> showed that "finding" serves this record badly. The word is also what the evidence records call the
> result of an analysis, and a design that writes its diagnosed causes as findings cannot tell them
> from its flaws. Amos chose a new name that day: **design issue**, for its kinship with an issue in a
> Git host, something raised and open until it is addressed or dismissed. This record renames the class,
> its status list and its text field. It also renames the list of shape problems that three refusals
> carry, from `issues` to `problems`, so that "issue" means one thing to a client. It is a breaking
> change, built in the one breaking release that carries ADR-0076, ADR-0077, ADR-0079, ADR-0080,
> ADR-0082 and ADR-0085. Proposed on 9 December 2026, its three open questions settled by Amos the same
> day, and accepted on 10 December; nothing is built. (ADR stands for Architecture Decision Record.)

## Status

Accepted (2026-12-10, Amos). Proposed 2026-12-09, drafted from decisions Amos made that day after
ADR-0083's check failed (ADR-0083, Status and Verification); its three open questions were settled the
same day (§Settled). No schema change, route or client revision has been made; nothing is built on it.
It was accepted ahead of the rest of the release, since nothing in it waits on how a record ends
(ADR-0085) or on the other records of the release: they decide when it is built, not what it decides.

It is breaking (ADR-0084 decision 1), so it carries what ADR-0084 decision 6 asks of a breaking record:
what a client must change (decision 7), the rename table (decision 5), the migration route (decision 6)
and the fate of each numbered constraint that names what it renames (decision 4). It is built in the
release of ADR-0080 decision 9, since nobody uses Armature in production and breaking changes are made
at once (Amos, 2026-12-08). ADR-0083, which is additive and follows that release, then adds its field to
`DesignIssue`.

Accepted, it (each a dated note of 2026-12-10):

- **amends ADR-0020**: the class it introduced is `DesignIssue`, its status list `IssueStatus` and its
  text field `issue`; what the record means and its rules are unchanged;
- **annotates ADR-0073**: the vocabulary's `finding` term becomes `design issue` (decision 3), when the
  release is built;
- **annotates ADR-0083**: its field is added to `DesignIssue`. Its title was revised on 2026-12-09 (settled
  question 3), and its body says "design issue" since its revision later that day.

The other accepted records that name `DesignFinding` (ADR-0008, ADR-0010, ADR-0014, ADR-0017, ADR-0021,
ADR-0023, ADR-0028 and ADR-0057) are not annotated one by one: they are read through the rename table,
and the index says so on ADR-0020's row.

**Annotated by ADR-0083** (2026-12-11, accepted, not yet built): "ADR-0083's wider design-evidence record, if it is chosen"
(Context) was not chosen. A diagnosis is a class of its own, `Diagnosis`, with its text in a field of
the same name.

## Context

### What the check showed

ADR-0083 proposed that a cause found by analysis (why people do not do what a job needs) be written as a
finding. Its check wrote an action map's five diagnosed causes into a scratch store as findings, among six
ordinary findings about the same design, and opened them in the Design Graph. Amos judged it a failure:
a cause in the workplace and a flaw in the design are two very different artifacts, the graph treats them
the same, and the text is not a safe way to tell them apart. Amos added that the record for problems found in
a design could be better named, and that "finding" may be too narrow for the evidence other design
approaches need to hold.

Where a cause goes was left open by ADR-0083 that day, and settled later the same day: a class of its own,
`Diagnosis`. The name of the record for problems in a design did not wait on it.

### Why "finding" is the wrong word here

- **It already means the result of an analysis.** `DescriptiveEvidence.finding` holds what a needs
  analysis found. A diagnosed cause is such a result, and ADR-0083's wider design-evidence record, if it
  is chosen, would want the word.
- **It says nothing about state.** A finding is found; it is not open or closed. The record's life is
  its status: raised, then addressed or dismissed.

### Why "issue"

Amos chose `DesignIssue` on 2026-12-09 from four candidates (`DesignConcern`, `DesignIssue`,
`DesignCritique`, `DesignRisk`), for its kinship with an issue in a Git host: raised by anyone, discussed,
open until addressed or dismissed, which is this record's life exactly. The design-rationale literature
agrees in part. In IBIS and the methods that followed it, and in the Design Intent Ontology's "Design
Issue" (`docs/research/schema-precedents-and-plugin-candidates.md`), an issue is the question a design
decision resolves. That fits a record a later `DesignDecision` could answer (`docs/ledger-plan.md` §11),
and it does not make an issue a defect: a dismissed issue says the design was right.

> **Note (2026-12-15):** the `DesignDecision` named here is proposed as ADR-0093 (2026-12-14, revised
> 2026-12-15). `docs/ledger-plan.md` §11 no longer proposes the class; it lists what Ledger asks of this
> repository.

### Two other uses of the word

- **GitHub issues.** The documents and code comments cited GitHub issues as "issue #172". Since
  2026-12-09 the maintained ones say "GitHub issue #172"; the dated notes of accepted records,
  `HISTORY.md` and the kept handoffs and reviews stay as written.
- **The list of shape problems in three refusals.** `invalid_document` (400), `invalid_run` (400) and
  `personal_checks_invalid` (422) carry `issues`: a list of `{ index?, path, message }`, one per problem
  with what was sent. The word came from the validation library. A client that lists design issues would
  meet `issues` that are not design issues in the same responses. The messages already say "3 problem(s)
  with the document(s)".

## Decision

### 1. The class is `DesignIssue`

`DesignFinding` is renamed `DesignIssue`. Its key (`Random`), category (`artifact`, ADR-0027), parent
(`ArmatureDocument`) and fields are unchanged but one (decision 2). Its documentation is rewritten to say
"issue" where it says "finding" and to name this record. A list or a read by class names it
`DesignIssue`: `GET /api/v1/documents/DesignIssue`, `@type: "DesignIssue"` in a write, and the type
reported in a trace's annotations.

### 2. Its status list is `IssueStatus`, and its text field is `issue`

- `FindingStatus` is renamed `IssueStatus`. Its values stay `Open`, `Addressed` and `Dismissed`.
- The required text field `finding`, the problem in the reporter's words, is renamed `issue`, as the
  class's noun names its text in `DescriptiveEvidence.finding` and in the record this replaces (settled
  question 1).
- `resolutionRationale`, `subject`, `regarding`, `evidence`, `confidence`, `asOf` and `fragmentId` keep
  their names.

### 3. The vocabulary

- The term `finding` (`docs/naming-vocabulary.md` §12; `packages/vocabulary/vocabulary.json`) becomes
  **design issue**, always with "design" on a page and in the guide, as "design note" is, so that it is
  never taken for an issue in a Git host (settled question 2). Its identifiers are `DesignIssue` and
  `IssueStatus`.
- "Finding", for this record, becomes an avoided word pointing at "design issue". ADR-0083 does not
  take the word for its record, which is `Diagnosis` (decided 2026-12-09, later).
- The Design Graph's chip reads "Design issue · Open" where it read "Finding · Open"
  (`app/lib/graph/derive.ts`); its column is "Notes and issues".

### 4. Constraints

Each numbered constraint that names the class keeps its rule under the new name:

| Constraint | Fate |
|---|---|
| 11, `resolutionRationale` required when `status` is `Dismissed` | Kept, on `DesignIssue`; code `rationale_required` unchanged; `invariants/designFinding.ts` becomes `designIssue.ts` |
| 13, `asOf` names a commit at which the subjects exist | Kept; the list of classes names `DesignIssue` |
| 16, `fragmentId` names a part of the one subject | Kept; the list of classes names `DesignIssue` |

No refusal code names a finding, so none changes.

### 5. The rename table

| Kind | Before | After |
|---|---|---|
| Class | `DesignFinding` | `DesignIssue` |
| Enum | `FindingStatus` | `IssueStatus` |
| Field | `DesignFinding.finding` | `DesignIssue.issue` |
| Response field | `issues` in `invalid_document`, `invalid_run`, `personal_checks_invalid` | `problems` |

A design issue keeps its key, so its identifier changes only in its class part (ADR-0084 decision 5). An
`Attestation` about one is Hash-keyed over its `subject`, so its whole identifier changes, and the hub
computes it from the record at the earlier commit, the table and check AI's formula (ADR-0084, later
change 1). No other Hash-keyed class can name a design issue in its key. The response field is not data
and has no place in a migration; it is listed so the release's entry carries it.

### 6. The migration

The store's own operations (ADR-0084 decision 4): `MoveClass` for the class and for the enum, and
`MoveClassProperty` for the field, in the release's one migration of `main`, on a pinned TerminusDB on which
check AY6a passes (ADR-0084, later change 2). `DesignIssue.subject` is a `Set` with a minimum and no
maximum, which on 12.0.7 stops every migration (check AY4); the release's sequence already handles the
three such fields.

Check BA (2026-12-09, on 12.0.7) found the class and the field rename as planned: `MoveClassProperty`
renames the required text field (BA2), and the class and the field go in one migration with an attestation's
key set to `Random` and back around the move (BA4). The enum does not: `MoveClass` of an enum a field is
typed to is refused, though the dry run says it would land (BA1), and a cast between enums loses every
value. On 12.0.7 the enum is renamed in four commits, with the values copied by a write (BA3), which is
ADR-0084 decision 4's second route, a script through the adapter's operator-side methods. Since the first
migration of kept data waits for 12.1.0 (ADR-0084, later change 2), BA1 is run again there: if it passes,
the enum is renamed by `MoveClass` in the release's one migration, and the four commits are not needed.

> **Note (2026-12-10):** BA1 was run on 12.1.0-rc7 and still fails, differently: the migration is
> accepted and commits, and the field's type or its values are not as they should be, where 12.0.7
> refused it and left the branch unchanged. BA2 to BA4 pass there. Until a release passes BA1, the
> migration uses the four commits of BA3, and `MoveClass` of an enum is not used.

> **Note (2026-12-11):** On 12.1.0-rc7 the field's type is renamed correctly. What is wrong is its
> values: the migration reports no instance operations, and every stored value is still the old
> enum's IRI, which a read returns in place of the value. No later write or schema check refuses that
> state. Reported as terminusdb/terminusdb#2731 (`docs/development-plan.md` §9). A release passes
> BA1 only when it rewrites the values or refuses the migration.

> **Note (2026-12-12):** a TerminusDB collaborator answered #2731 on 2026-12-11: they expect to take it
> up after the first 12.1.0 release and judge it non-critical for now. So 12.1.0 is expected to fail BA1
> as rc7 does, and the migration is planned with BA3's four commits. BA1 is still run on 12.1.0 before
> it is pinned.

### 7. What a client must change

- **Every client that writes or reads the record:** the class, enum and field names. CoQui (its findings
  on items and their parts), Lint (`keep` writes an Open or Dismissed record; the engine reads the export's
  records to honor a dismissal), the MCP server (its reads and proposals), Quiver (paused) and the viewer.
- **Every client that shows a refusal's list:** `problems` for `issues`. The desktop app's
  `RefusalNotice` and `PersonalChecksEditor`, and the core's `checks.ts`, which passes the list on. Quiver's
  copy of the hub's shape check builds the same list.
- **The repository:** `schema.json` and the generated files, the seed's records, `slices.json`'s
  descriptions, the invariants, the write pipeline, the checks routes, the Design Graph, the tests, the
  guide (`docs/how-armature-works.md`), `docs/api.md`, `docs/schema-guide.md` and the vocabulary.

### 8. Contract

Part of the release's dated entry in `docs/client-changes.md`, headed **Breaking**, with the rename table
and the list of decision 7, and of its marked revision, before which nothing is served (ADR-0084
decision 2).

## Alternatives considered

- **Keep `DesignFinding`.** No change for any client. Turned down: the check showed the word serves two
  records badly, and "finding" is the evidence records' word.
- **`DesignConcern`** (Claude's recommendation on 2026-12-09). The vocabulary already defined a finding as
  "a concern about a record", and the word claims no fault. Not chosen: a soft word, used loosely in
  prose, with no kinship to how designers and developers track open problems.
- **`DesignCritique` and `DesignRisk`.** A critique suggests a review session, and Lint's results are not
  critiques. A risk is what may go wrong, not a fault present now.
- **`DesignProblem`, `DesignFlaw`, `DesignDefect`, `DesignQuestion`, `DesignObjection`.** Turned down
  before the choice: the research numbers its "Problems"; a flaw or a defect that is dismissed contradicts
  itself; "question" means an item to people; an objection needs a person to object.
- **Keep `issues` in the refusals.** It is the validation library's word, and it appears only inside a
  refusal. Turned down by Amos on 2026-12-09: one word should have one meaning to a client.
- **`errors` or `violations` for the refusals' list.** `error` is the envelope's code field, so `errors`
  beside it reads as more codes. `violations` is the list a 422 `invariant_violation` carries, for broken
  rules, not malformed requests.
- **A breaking release of its own, later.** Turned down: breaking changes are made at once (ADR-0080
  decision 9).

## Settled (2026-12-09, Amos)

The draft's three open questions, each settled the same day; the decisions above say what each settled.

1. **The text field's name: `issue`**, as the class's noun names its text in `DescriptiveEvidence.finding`
   and in the record replaced. `statement`, and keeping `finding`, were the alternatives.
2. **"Design issue", always.** "Issue" alone is not used on a page, even one that shows only design
   issues, since the guide and the documents also speak of GitHub issues.
3. **ADR-0083's title is revised now**, not when its decision 1 is revised, as the draft recommended. It
   reads "What Answered a Design Issue: A Link to the Response"; its body keeps "finding" until that
   revision.

## Verification

**Check BA, run 2026-12-09 on 12.0.7** (`scripts/platform_checks.js`, in the migration database AY uses;
the facts in `docs/development-plan.md` §9, "The renames of ADR-0086"). As specified before it ran: on the
pinned release, `MoveClass` renames an enum while documents hold its values, and they read back under the
new enum; `MoveClassProperty` renames a required string field while documents hold it; both inside the
sequence AY6 found for 12.0.7, and in one migration on a release where AY6a passes. What it showed: the
field renames (BA2), and with the class in one migration (BA4); the enum's `MoveClass` is refused on 12.0.7
(BA1), and a four-commit route with a copying write renames it (BA3). Owed: BA1 on 12.1.0, before the
release's migration is written (decision 6). Run on 12.1.0-rc7 on 2026-12-10: BA1 fails there too, now
committing a wrong result (decision 6, note of that date); BA2 to BA4 pass.

**Tests the build would add:** a design issue written, listed and read under the new names, and the old
type refused as unknown; each of the three refusals carrying `problems` and no `issues`; constraint 11 on
`DesignIssue`; an attestation about a design issue reading `Current` across the migration under its new
identifier; the seed's records and the operator's `check` on the migrated seed; Lint's `keep` and its
dismissals against a hub built from the release.

## Consequences

**Positive**

- The record's name says what it is and how it lives: raised, open, then addressed or dismissed.
- "Issue" means one thing to a client, and "finding" is free for the evidence records.
- The name meets the design-rationale literature's word for what a decision resolves, ready for a later
  `DesignDecision`.

**Negative**

- Every client that touches the record or shows a refusal's list changes, in the release that already
  changes most of them.
- An attestation about a design issue changes its identifier across the boundary, which the hub must
  compute (ADR-0084, later change 1).
- "Design issue" must be written in full on pages, which is longer than "finding".

**Neutral**

- The record's meaning, rules, key and fields are unchanged; only names move.
- No refusal code changes.

## Related

- ADR-0020: the record this renames; amended (note of 2026-12-10)
- ADR-0073: the shared vocabulary; annotated (note of 2026-12-10)
- ADR-0080 decision 9: the one breaking release this joins
- ADR-0083: why the name was reopened; annotated (note of 2026-12-10)
- ADR-0084: how a breaking change is made, its rename table and its migration
- ADR-0027: the record's category, unchanged
- `docs/research/schema-precedents-and-plugin-candidates.md`: the Design Intent Ontology's Design Issue
- `docs/ledger-plan.md` §11: the `DesignDecision` a design issue could later be answered by
