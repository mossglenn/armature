# ADR-0062: Operator Repair Is a Commit Outside the Plugin API

> **In brief.** This decision answers: when something goes wrong in the graph that the rules of the
> application programming interface (API) will not let a tool put right, how is it fixed? The API
> deliberately refuses some operations (deleting a record, editing a person's entry, writing a
> record that breaks a rule), and a few states can be reached through it that cannot be left
> through it. The answer is an operator's surface that sits outside the plugin API, runs with the
> database's own credentials, and repairs by making new commits, each with an author and a reason,
> never by rewriting history. Its first three tools are a check that reports every rule the data
> currently breaks, a delete, and a replace that can be told to skip the hub's rules. It was
> accepted and built on 22 October 2026. It still holds, except that since 11 December 2026 a
> decision not yet built gives the removal of a record made by mistake to the hub's own removal
> process instead of the operator (Status).

## Status

Accepted and implemented (2026-10-22); proposed 2026-10-20. It gives ADR-0024 decision 5 ("deletion
is an administrative operation outside the plugin API") its concrete meaning and leaves ADR-0025
decision 6 (shared history is never rewritten) intact, including for operators. Both ADRs carry a
dated note pointing here. Platform check AC (added 2026-10-20 on the `phase-6/external-references`
branch, results in §Verification) confirms the store behaviors this relies on.

**Annotated by ADR-0065** (accepted 2026-10-30, not yet built): the operator tools are not shipped
on a workspace hub, a desktop program rather than the hub's image; a workspace that needs repair is
repaired on the remote, where the registry and the rules of record are, and cloned again
(`docs/workspace-hub-plan.md` §9 and §15). ADR-0068 keeps repair outside the API under `oidc` too.

> **Note (2026-11-01):** one route reaches the operator-side methods: a workspace hub's
> `POST /workspace` (the plan's step 2). A clone reproduces the remote's export in the workspace
> hub's own store, which the write pipeline cannot do: it would refill `createdBy` and `asOf` and
> refuse an `asOf` naming a remote commit the local store does not hold. The exception is bounded
> and lives in one module, `app/lib/api/workspace/clone.ts`: only on a hub whose role is
> `workspace`, only into that hub's own store, only from its configured remote's export, never
> from a request body; `store.test.ts` fails if any other module of the API names the operator
> methods. *Later the same day, a second such module, `workspace/bringIn.ts`:* a bring-in writes
> the documents the remote's merge of `main` changed into the local branch as one commit, read
> from the remote at the merge commit, which the remote already checked; the same bounds, and
> `store.test.ts` names both modules. Two methods are added to them: `ensureDatabase`, since a workspace hub creates its own
> store on the first clone and a person's machine has no operator (platform check AN), and
> `deleteDatabase`, for the tests' scratch databases. Decided by Amos on 2026-11-01 over
> replaying the export through the write pipeline and a loader outside the API.
> *2026-11-02, a third module, `workspace/snapshots.ts`:* a snapshot reproduces the remote's
> export at an older commit a cloned record names (plan §8), under the same bounds;
> `store.test.ts` names all three.

> **Note (2026-11-01, authorization):** three changes with ADR-0068. `delete --scratch-branch`
> revokes the grants naming the branch before deleting it, as a marked commit on `main`, and so
> takes `--as` (ADR-0068 decision 3). `check` gains two whole-store rules when `main` is checked
> through a store that can list branches: a grant in force naming a branch the store lacks and a
> branch with no `Owner` in force (ADR-0068 decision 3, note); the repair is `put` on the grant.
> `put` writes a `Grant` on `main` through its transient branch, the pipeline told which branch
> the write is for, which is how an instance's first administrator arrives (ADR-0068 decision 6).
> The operator tools stay outside the permission check, as decision 4's table has it.

**Annotated by ADR-0072** (built 2026-11-20; noted 2026-12-12): `check` on `main` has two more
whole-store rules. `workspace_without_branch` is an `Active` workspace whose branch the store lacks,
which a creation that fails between its steps leaves behind; `request_without_branch` is an `Open`
merge request whose source or target the store lacks. The repair of each is `put` on the record
(`app/lib/operator/check.ts`; `docs/deployment.md`, "Repair").

> **Note (2026-12-14): `check` is also a read of the hub,** for an administrator, as decided on
> 2026-12-12 (Consequences, the later change of that day): `GET /branches/:name/violations`, the same
> function over the branch's head (`routes/branches.ts`; `authorization.test.ts`). Three choices made in
> building it. It is not named for `check`, a word the vocabulary keeps for ADR-0070's checks. What the
> engine finds is kept by commit, and the whole-store rules are judged on every read, since a branch
> can go and a grant can expire with no commit on `main`. And the branches are now listed beside the
> head rather than after the rules, for the command too: a branch made or deleted during the seconds
> the rules take was reported as a fault. The repairs stay as they were, with one correction: an open
> merge request whose branch is gone is closed by `POST /merge-requests/:id/close`, so it needs no
> `put`. `delete` and `put` remain the operator's alone.

> **Note (2026-12-22): the check's engine is the hub's,** `app/lib/api/violations.ts`, moved
> unchanged from `app/lib/operator/check.ts`: the hub serves it (the note above), and the hub
> imports nothing from the operator tools, which are built on it (ADR-0094 decision 2, note of this
> day; `app/lib/boundaries.test.ts`). The operator's `check` runs the same function. Where this
> record or another names `app/lib/operator/check.ts`, it means this module.

**Note 2026-10-22, built.** The three tools of decision 5 are `check`, `delete` and `put` in
`app/lib/operator/`, with a command-line entry in `app/operator.ts`, tested in
`app/lib/operator/operator.test.ts`. Three things differ from the text below, which is left as
written:

- **Where they live and how they run (decision 2).** Not `scripts/`: Node cannot import the API's
  modules as they are, since their relative imports carry no extension and `errors.ts` uses a
  parameter property, which Node's type stripping refuses. The tools are bundled with esbuild into
  one `app/dist/operator.mjs` exactly as `build:hub` bundles the hub, from the same source, so they
  still reuse the adapter, the engine and the pipeline rather than reimplement them. The hub's image
  carries the bundle beside `server.mjs`, so on a server the tools run in the hub's container, where
  the store's credentials already are: `docker compose exec hub node operator.mjs check`. Locally,
  `npm run operator --workspace app -- <command>` builds and runs it with `.env.local`.
- **How `put --unchecked` skips the rules (decision 5.3).** The pipeline takes
  `invariants: 'skip'`, which leaves out its fourth step and nothing else (shape, identity,
  `createdBy`, `asOf` and the store's checks all apply). No route passes it; a test reads every
  module under `app/lib/api/` to keep it so. The commit message ends with
  `[operator: the hub's rules were skipped]` (decision 4).
- **A deleted document reads as absent (check AC4).** Building `delete` showed that the adapter took
  the store's answer to a GET of a deleted document, HTTP 200 with the 404 as text in the body, for
  the document itself, so a write reusing the deleted id was refused as a `type_conflict`. The
  adapter's `request()` now reads the embedded status and raises the 404, and the test writes a
  deleted id again.

`check` skips the two write-only rules by their codes (`attester_not_caller`,
`subject_in_same_write`) after the engine reports them, so no rule carries a mode. Run over the seed
on `main` the day it was built, it found no violation in 53 documents. `delete` refuses an operator
who is not a registered `User` and a repair without a reason; branch deletion takes
`--scratch-branch` and a name starting `test-`, `warmup-`, `anon-` or `future-` (decision 7).
The open items below remain open.

**Note 2026-10-22, the marker and the seed check.** Two of the open items are closed the same day:

- **Every operator commit is marked** in its metadata as
  `{ "armature": { "operator": { "tool": "put" | "delete", "rulesSkipped": true | false } } }`, beside
  the merge route's `mergeSource`. Since the document API drops commit metadata (V4), a repair is
  made on a transient branch (`operator-…`) cut at the target's head and applied onto the target as
  one commit carrying the marker, authored by the operator with the reason as the message; the
  transient branch is deleted when the repair ends. A target that moved meanwhile is refused, not
  merged, because a checked write was checked against the head it started from. Check AF
  (2026-10-22) confirms that `apply` carries an insert and a delete this way, that the transient
  commit stays readable by id on no branch, and that an empty diff makes no commit. The marker is
  in the branch log and on a branch's head (`GET /api/v1/branches/:name`); `/api/history` entries
  carry no metadata (V3c), so a document's history shows the operator's message, which keeps the
  `[operator: the hub's rules were skipped]` note for that reason. `operator-` joins the scratch
  prefixes, so a transient branch a crash left behind can be deleted.
- **`check` runs in CI** after the seed is loaded, in the contract job, before the tests. The seed
  is written outside the API, so nothing else would notice a seed that breaks a rule.

> **Note (2026-11-12):** ADR-0070 is accepted, not yet built. Decision 5's `check` gains a rule
> over a whole branch: an active `CheckRequirement` naming a branch the store lacks, or whose
> `reporter` is not a registered agent (ADR-0070 decision 5). Decision 6 stands: a plugin that
> checks the graph reads it through the export and the intelligence reads like any client, and no
> query route is added for it (ADR-0070, Context 1).

**Annotated by ADR-0085** (2026-12-11, accepted, not yet built): a correction, a record placed or written by mistake, is no
longer operator work. It is removed through the hub's removal process, with a dry run and its reason
on the commit (ADR-0085 decision 5). The repairs the rules prevent stay here.

**Annotated by ADR-0084** (2026-12-08; noted 2026-12-11 after the review of 2026-12-08): a schema
change over kept data is operator work made in place by the store's migration operations, and only
`main` is migrated (ADR-0084 decision 4 and its later change); the later change under Context says
so.

> **Note (2026-12-11), from the review of 2026-12-08 (G4-04):** two notes above say "not yet built".
> ADR-0065's workspace hub was built from 2026-11-01; the notes of 2026-11-01 and 2026-11-02 record
> its three modules that use the operator methods. ADR-0070's rule for `check` was built on
> 2026-11-12: `requirement_without_branch` in `app/lib/operator/check.ts`, with a reporter that is
> not an agent reported as constraint 24.

## Context

The hub's write path applies seventeen rules to every write (CLAUDE.md, "Critical API constraints")
and refuses a few operations outright: there is no route that deletes a document (ADR-0024 decision
5), no route that edits or deletes a `User` (ADR-0032), no force on branch deletion (ADR-0025
decision 6), and no reset, squash or rebase anywhere. These refusals are what make the graph
trustworthy: a commit id stays valid forever, a record that names a person was written by that
person, and a derived value is never stale because none is stored.

The same refusals leave a short list of states that can be reached through `/api/v1` and cannot be
left through it:

- **An identifier written under the wrong type.** Every later write of the right type under that
  id is 409 `type_conflict`, for the life of the database (constraint 12). Only deletion clears it.
- **A `User` with a typo.** Users live on `main` and have no edit or delete route. The integration
  tests already repair their own test users by hand, through the adapter's `deleteDocument`, which
  no route calls.
- **A junction with the wrong key fields.** A Hash-keyed record is found for replace by its key
  fields (ADR-0024), so a record keyed on the wrong pair is never replaced, only joined by a
  correct sibling.
- **Records that predate a rule.** A constraint added after a document was written may now be
  violated by it. Most such states are repairable through the API, because a batch write is
  validated against the branch as it will look after the whole write (`siblings` in the invariants
  engine), so mutually constrained records can be fixed in one commit. A state whose repair needs
  an intermediate write the engine refuses cannot be.
- **A scratch branch a crashed test left behind.** It has commits no other branch holds, so
  `DELETE /api/v1/branches/:name` answers 409 `unmerged_branch` forever.
- **Schema changes that existing data no longer fits.** Already an operator task; today the only
  tool is `load_schema.js --clear-instances`, which is destructive, while the store's migration
  endpoint is the real path (ADR-0022).

  > **Later change (2026-12-08):** ADR-0084 decision 4 (accepted, not yet built) makes it the
  > rule. A schema change over kept data is operator work made in place as marked commits, by
  > the store's migration operations or, where they cannot express it, an operator script;
  > every branch in one run, `main` first. The operations have no platform check yet.
  >
  > *Later that day:* check AY ran them, and ADR-0084 was revised (its later change). Only `main` is
  > migrated. The store drops the marker of this record from a migration's commit, so the commit's
  > `migration` field, its author and its message stand in for it.

A discussion on 2026-10-20 about an Armature "dashboard" (a graph visualizer, a query runner and a
raw editor) made the boundary question explicit. The project already treats its own pages as
clients of the API, never of the store (`app/README.md`), and the Phase 7 plan makes the Next.js
app "the demo UI only". A dashboard is therefore a client. What remained undesigned was the surface
for actions performed *as the operator* rather than *as a `User`*: with store credentials, no
commit author of record, and the ability to do what the plugin API refuses. That surface exists
today only as `scripts/` and the TerminusDB console, with no documented repair procedure and no way
to learn whether a hand repair left the graph consistent.

## Decision

### 1. A repair is a commit

An operator repair is a new commit on the branch it repairs, with an author and a reason, exactly
like a plugin's write. The store's own document delete is such a commit (check AC2), and the
deleted document stays readable at the commit before (AC3, T2). So repair never requires rewriting
history: ADR-0025 decision 6 holds for operators as it does for plugins. Nobody resets, squashes or
rebases. The operator surface differs from the plugin API in *which* commits it may make, not in
whether history is kept.

### 2. The operator surface is outside `/api/v1`, not a mode of it

No superuser header, bypass flag or elevated identity is added to the plugin API. Every constraint
on `/api/v1` stays unconditional, which is what lets a reader of the graph trust it, and the
`header` resolver already trusts whoever can reach the API (ADR-0032 decision 1), so an elevation
there would be no protection at all.

The surface is operator tooling: scripts under `scripts/` now, the Phase 7 toolkit later. It runs
where the store's credentials are, imports the hub's own modules in-process (`app/lib/api/store.ts`
for the store's vocabulary, `app/lib/api/invariants/` for the rules, `app/lib/api/fragments.ts` for
parts), and never reimplements them, so "consistent" means one thing in the API and at the operator's
desk. Node 24 imports a `.ts` module from a plain script (SESSION.md, Phase 4 facts), so this costs
no build step.

### 3. The store's enforcement is the floor

A hand repair bypasses only the hub's seventeen rules. The store still enforces field types,
required fields, enum values, minimum cardinality and reference existence, and it refuses to delete
a document another document references (AC1). An operator therefore cannot delete a `User` named by
any `createdBy`, or leave a dangling reference anywhere. The worst class of repair mistake is an
error, not a corrupted graph.

### 4. The operator is a `User` and the reason is the message

An operator commit is authored by the operator's own `User` id on `main` (ADR-0025 decision 2), and
its message states the repair and, when the hub's rules were skipped, says so. The operator
registers like anyone else; the same person may be a designer on one commit and an operator on the
next, and the message is what tells a reader which. Whether to mark operator commits in commit
metadata as well is open (§Open): the store ignores a `metadata` parameter on a document write
(check V4), so the marker would need the `apply` path or a store change.

### 5. Three tools, in this order

1. **`check`: the invariants engine over a whole branch, read-only.** It reads every document on a
   branch at a ref, builds the engine's write context with the whole branch as the batch and every
   id as "replacing" (so a document is not its own sibling), runs every rule, and prints the
   violations in the same `{ code, id, field, message }` shape a 422 carries. Rules that are about
   the *write* rather than the *state* are skipped and named: constraint 15 (the attester is the
   caller; there is no caller) and constraint 13's same-request clause. This is how an operator
   learns what broke, and how they confirm a hand repair worked. It needs no new rule code: the
   validators that gate a write lint a branch.
2. **`delete`: one document, as a commit.** Over the adapter's existing `deleteDocument`, on a named
   branch (including `main`, where users live), with the operator's `User` and a reason. Refuses
   what the store refuses (AC1) and prints the head commit before the delete so the state remains
   addressable (AC3).
3. **`put`: one document or a batch, through the same pipeline.** By default the shape check and
   every rule run, exactly as on `/api/v1`, so the common repair (a `User`'s email, a record's
   missing field) is the ordinary write with operator credentials. A `--unchecked` flag skips the
   hub's rules, never the store's, and the message must say the rules were skipped. It exists for
   the repair that needs an intermediate state the engine refuses, and `check` is run afterward.

A tool that reads the whole graph (the visualizer) or edits a document as a `User` (the raw editor)
is a client of `/api/v1` and not part of this surface. An ad-hoc query runner for *operators* is
the TerminusDB console with store credentials, which is not a boundary violation because the
operator is not a plugin.

### 6. No raw query route on `/api/v1`

A `POST /api/v1/query` taking the store's query language is declined, and `docs/development-plan.md`
§8 records it. It would couple every client to TerminusDB's query language, against ADR-0055's
principle that the store is a backend and not a schema fact, and it would make ADR-0021's
non-aggregation guard unenforceable, since any per-person tally is one query away. Questions users
ask ad hoc are the intelligence reads, the list route's filters and, after ADR-0031, declared
slices.

### 7. Scratch branches

The adapter's `deleteBranch` has no holder rule; the tests use it to remove their scratch branches.
The operator `delete` tool extends to a branch only when the caller names it as scratch (a flag,
and a name matching the test and probe conventions), and it prints the head so the commits remain
readable by id (T2). For a branch holding design work, ADR-0025's reasoning applies to operators as
to plugins: an abandoned exploration is process data; name it, do not delete it.

### 8. `User` edits stay an operator task until a client needs them

A `User` with a wrong email is repaired with `put` on `main`. A `PUT /api/v1/users/:id` route is
added when a client needs it (carried in SESSION.md), not before; the operator path keeps the
registry correct meanwhile.

> **Note (2026-11-05), built:** this had not been true. `put` ran the pipeline's shape check,
> which admits what the document routes admit, and `User` is not among them (it has its own
> registration route), so `put` answered "User is not a writable document type". The fresh-VM
> rehearsal of ADR-0067's `oidc` instance found it, where the first administrator is written
> this way with the `issuer` and the subject a person signs in with (`docs/deployment.md`, "An
> instance under `oidc`"). Now `put` admits `User` too (`isOperatorWritable` in `classes.ts`;
> the routes still refuse it), on `main` only, as `Grant` (`operator.test.ts`).

> **Note (2026-11-16):** a `put` of a `User` on `main` is refused in two cases, checked or
> unchecked, since neither is a rule of one branch's state: a second `User` under an identity
> `main` already has, and an edit while some branch holds a copy of that `User` carried there
> after the branch was cut, which the edit would turn into a conflict at every merge of that
> branch (ADR-0032 decision 6, note of this date; the code review of 2026-11-09's Q4). `check` on
> `main` reports two `User` documents under one identity as `duplicate_user`.

> **Note (2026-12-29):** `put` could not write an instance's first person. `--as` had to name a
> `User` already on `main`, and an instance loaded without the seed has none, so the first
> administrator this record promises (with ADR-0068 decision 6) could be written only where the
> seed's designer stood in for the author. Loading a store with the schema alone found it. On a
> `main` that holds no `User`, `--as` now names the person the same input registers, whose `User`
> carries its `@id`; the commit is theirs. Once anyone is registered, and on every other branch,
> `--as` is a registered person as before (`firstPerson` in `repair.ts`; `operator.test.ts`, with
> the second stranger refused as its control).

> **Note (2027-01-01), built:** the client this decision waited for is the administrator's pages
> (`docs/browser-repair-plan.md` §3.2, step 3 of its §6; GitHub issue #279), so `PUT /api/v1/users/:id`
> now corrects a `User`'s `displayName`, `email` and `institution` on `main`, an administrator's
> act (`permission: "correct_user"`). It keeps `externalId` and `issuer`, refusing a change with
> 400 `identity_fields`, so changing who signs in as a person is still `put` alone (the plan's §7,
> question 4). Its body is the whole record, as every replace (ADR-0024). It refuses both cases of
> the note of 2026-11-16, by the same code, now in the hub (`app/lib/api/userEdits.ts`, moved from
> `repair.ts`, which calls it): a second `User` under one identity (409 `user_exists`), and an edit
> while branches hold a copy of the person carried there after they were cut (409 `user_carried`,
> naming every such branch; the operator's message now names them all too). Two small changes to
> `put` came with the move: a read that fails for any reason but the branch being gone is passed on,
> where it used to count as "holds no copy", and the transient branches passed over are the hub's
> own by their exact pattern (`isTransientBranch`), not any name that starts with `operator-`. One
> narrow race is left, for the route as for `put`: a write elsewhere that reads the person just
> before the correction and carries them just after (`userEdits.ts` says why it is left). Tests: `userCorrect.test.ts`, each refusal shown failing with its check switched off.

## Alternatives considered

- **A superuser mode on `/api/v1`** (a header or a role that skips the rules). Rejected: every
  constraint becomes conditional, which is the end of "a reader can trust the graph"; and the
  `header` resolver makes any elevation a matter of knowing the header's name.
- **A raw query route.** Rejected (decision 6).
- **The TerminusDB console alone.** It can do every repair but cannot say whether the result obeys
  the hub's rules, which is the one thing an operator needs to know afterward. It remains the
  operator's query tool; `check` is what it lacks.
- **An admin UI inside the Next.js app with store access.** Rejected: it would be the first page in
  the app to touch the store, ending the rule that pages are clients, and it would ship store
  credentials to wherever the demo UI is deployed. An admin tab over the three tools, deployed
  only where store credentials are, is compatible with this ADR.
- **Allowing operators to rewrite history** (reset a branch, squash a mistaken run). Rejected:
  every `asOf` and every `mergeSource` names a commit; a rewrite would make stored data point at
  states no branch contains (ADR-0025 decision 6, ADR-0028, ADR-0057). Repair by a new commit
  loses nothing and needs no exception.

## Verification

`scripts/platform_checks.js` check AC, added 2026-10-20 on the `phase-6/external-references`
branch and run against `terminusdb/terminusdb-server:v12.0.7` the same day, together with the
earlier check T2:

| Check | Result | Evidence |
|---|---|---|
| AC1 | PASS | DELETE of a document while another document references it is refused: 400 `api:SchemaCheckFailure` |
| AC2 | PASS | DELETE of an unreferenced document answers 204 and is a commit carrying the given author and message |
| AC3 | PASS | After the delete the document is gone from the branch and still readable at the commit before |
| AC4 | INFO | A GET of the deleted document answers HTTP 200 with a 404 envelope in the body (`api:DocumentNotFound`); the adapter reads the body, not the status |
| T2 (2026-10-08) | PASS | A deleted branch's commits remain readable at their ids |
| V4 (2026-10-08) | INFO | A `metadata` parameter on a document write is ignored, which is why an operator marker is open |

## Consequences

**Positive**

- Every state the API can reach has a documented way out, and none of them rewrites history.
- `check` turns the invariants engine into a lint for a whole branch at no new rule code, which
  also gives the seed and any imported graph a consistency report.
- The plugin API stays uniform: no conditional constraints, no elevated identity, nothing a client
  must know about operators.
- The store's own enforcement protects the graph from the worst repair mistakes without the hub
  doing anything.

**Negative**

- A second surface to document and keep in step with the API, even though it shares the code.
- `--unchecked` is a sharp tool. Its commit message is the only record that the rules were skipped
  until a metadata marker exists (§Open).
- Operators need store credentials and a shell; there is no browser surface for repair, by design,
  until a deployment with an authenticated identity resolver exists.

  > **Later change (2026-12-12, Amos):** such a deployment has been possible since the `oidc` resolver
  > (ADR-0067, 2026-11-05), and a browser surface is to be planned now. The plan is
  > `docs/browser-repair-plan.md`, a draft that decides nothing. Until a decision says otherwise,
  > repair is the operator's, in a shell, as this record has it.
  >
  > **Decided (2026-12-12, later, Amos), the plan's five questions as recommended; nothing built:**
  > the authority for what an administrator does in a browser comes from grants on `main`, through
  > the hub's own routes. The admin tab over these three tools that §Alternatives calls compatible
  > is not built, so no web page holds the store's credentials or can skip a rule. The hub is to gain
  > `check` as a read for an administrator, the `PUT /users/:id` decision 8 foresaw, and a way to
  > end a person's registration, which gets a record of its own (ADR-0067 open question 3). The route
  > for a person does not change `externalId` or `issuer`, which decide who signs in as them. The
  > pages are in the browser and cover everyday administration as well as repair. These tools stay,
  > and stay the only way to do the rest.

**Neutral**

- The dashboard discussed on 2026-10-20 splits cleanly: the visualizer and the editor are clients
  of `/api/v1` (the visualizer's whole-graph read is ADR-0031's export route); only an admin tab,
  if one is wanted, sits over these tools.
- The tests' use of `deleteDocument` and `deleteBranch` through the adapter is the first instance
  of this surface, and stays as it is.

## Open

- **A marker for operator commits** in commit metadata, so a reader of the log can filter them
  without parsing messages. The document API ignores a `metadata` parameter (V4); `apply` accepts
  one (V2). Decide when `check` or `put` first needs to find earlier repairs. *Done 2026-10-22,
  before any tool needed it: see the second note under Status.*
- **`check` as a scheduled job** over `main`, or as a CI step after the seed, once the tests run in
  CI (Phase 7). *The CI step is done 2026-10-22 (second note under Status); a scheduled job over
  a deployed instance's `main` is still open, and waits for an instance that is kept.*
- **Whether the three tools ship in the Phase 7 toolkit** as a command of the client package or
  stay scripts in this repository. *Decided 2026-10-22: neither. They ship in the hub's image,
  beside the hub, and not in `@armature/client`. The client package is a plugin's view of the
  API, over HTTP and without store credentials; tools that write outside `/api/v1` with the
  store's credentials do not belong in every plugin's dependencies. They reuse the hub's adapter,
  rules and pipeline, so they are correct only at the hub's own version, which the image
  guarantees and a separately released package would not. And they work only where the store's
  credentials are, which on a server is the hub's container. If operators need them without a
  checkout, a published hub image (plan, Phase 7 follow-ups) delivers them; if they ever need a
  package of their own, it is a separate one versioned with the hub, never the client.*

## Related

- ADR-0024 — decision 5, deletion is administrative; this ADR says what that means
- ADR-0025 — decision 6, history is never rewritten; holds for operators; branch deletion rules
- ADR-0021 — no per-person aggregation; why a raw query route is declined
- ADR-0032 — the operator is a `User`; the `header` resolver's trust
- ADR-0055 — the adapter is the one store vocabulary, reused in-process
- ADR-0022 — schema migration is the store's, not a reload, for real data
- `docs/development-plan.md` §8 (declined: a raw query route), Phase 7 (the toolkit)
- `app/README.md` — pages are clients of the API, never of the store
