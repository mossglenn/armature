# ADR-0090: Closing the Window on Branches With No Owner

> **In brief.** Since November 2026 whoever creates a branch owns it, and the owner decides who else
> may change it. Branches made before that have no owner, and anyone registered may still change them,
> so that their work would not be locked away. That was meant to be temporary, ended by each instance's
> administrator once every branch had an owner. This record answers how the administrator ends it: by
> writing one record on the shared `main` branch, with the reason, which appears in the history like
> every other change to who may do what. From then on a branch with no owner is changed only by
> someone trusted with every branch. No tool can undo it; whoever runs the server can, and that too
> leaves a commit. New instances start with it already done. Accepted and built on
> 12 December 2026.
> (ADR stands for Architecture Decision Record.)

## Status

Accepted (2026-12-12, Amos, as recommended on all three questions left to him: the record's shape,
decision 1; no undoing through the API, decision 4; a new instance starts closed, decision 5) and
implemented the same day. Proposed that day, after he chose a record on `main` over a server setting.

It **amends ADR-0068 decision 3** (the later change of 2026-10-30, "a migration window the
instance's administrator closes", gains its means) and **annotates ADR-0088** (notes 5 and 6, §4, and
item 8, whose rule it builds unchanged). Each has a dated note.

**Settled in building (2026-12-12).** Two details of decision 3 were chosen in the code and are
written there: the record is read only when it decides the answer, and discovery keeps what it read for
two seconds. The decisions are otherwise built as accepted (`authorization.ts`, `grants.ts`,
`kept.ts`, `routes/discover.ts`, `workspace/requests.ts`, `operator/check.ts`, `seed_data.js`).

## Context

ADR-0068 decision 3 gave each branch an owner, an `Owner` grant on `main` written as the branch is
created. A branch older than that, or made around the API, has none, and "until then they are writable
as today": any registered person may write it, merge into it and delete it. The later change of
2026-10-30 bounds this with a window the instance's administrator closes, "so a partial failure can
never widen authority". The window matters beyond old branches: a branch whose only `Owner` grant is
revoked or expires falls into it, so while it is open, taking away a grant can give authority to
everyone.

What is settled:

- **The rule once closed** (ADR-0088 item 8, Amos, 2026-12-11): such a branch is written, merged and
  deleted only by a maintainer of every branch. An Administrator holding nothing else gives themselves
  `Maintainer` first, a commit on record.
- **The migration's list.** The operator's `check` reports each branch with no `Owner` in force
  (`branch_without_owner`).
- **Where the close is recorded**: on `main` (Amos, 2026-12-12).

What is not: what the record is, who writes it, whether it can be undone, how a new instance starts,
and what each reader of the window does.

Three facts of the code bear on it. `refusal` (`authorization.ts`) is the one place the window is
applied, and a workspace hub calls it too, to tell a person whether they may merge into the parent
(`mayMergeInto`, `workspace/requests.ts`). `GET /discover` says `ownerlessBranches: "writable"` from a
constant (`AUTHORIZATION_SETTINGS`), with no read of the store. And no API route deletes a document
(ADR-0024 decision 5).

## Decision

1. **One record, whose existence closes the window.** A new infrastructure class, `InstanceRule`
   (category `infrastructure`, outside `DesignRecord`, as `Grant` is):

   | Field | Type | Meaning |
   |---|---|---|
   | `rule` | `InstanceRuleName`, an enum of one value, `BranchesNeedOwners` | Which rule is in force; the key |
   | `rationale` | `xsd:string`, required | Why, in the administrator's words |

   Its key is a Hash over `rule`, so an instance holds at most one record of each rule and no
   constraint is needed to say so. It has no `status`, since there is no second state (decision 4), and
   no fields for who and when, since the commit that wrote it has both (ADR-0025). `rationale` is
   required where a grant's is Optional, because the API offers no way back.

2. **An Administrator writes it, through the document routes, on `main`.** It is written as a `Grant`
   is: `POST /documents`, the hub minting the id. It is judged by the record, a new permission
   `write_rule` in `OPERATION_FOR`, so the right to write `main` is not what it takes: an Administrator
   only, 403 `forbidden` to anyone else. An agent acting for an Administrator may, as for a grant
   (ADR-0067 decision 3); a relay may not. Elsewhere than on `main` it is 400 `rules_live_on_main`,
   before anything is read (constraint 34). A second write replaces the `rationale` and changes nothing
   else.

   Closing is not refused while branches with no owner remain. Nothing is lost: an Administrator can
   give any of them an owner afterwards, and a maintainer of every branch can still write them. The
   operator's `check` is the list to work through first, and the guide says so.

3. **What changes once it exists.** In `refusal`, a branch with no `Owner` in force is no longer open.
   The rows of ADR-0088's table that used the window fall back to their own words: `write`, `merge`,
   `delete`, `open_request` and `close_request`. The record is read only when the grants alone refuse
   what an open window would allow (`refusalAsked`), so a write a grant allows costs no read more than
   before. It is read after the grants, never before: otherwise a close followed by a revocation could
   be seen as the revocation alone, which would open the branch to everyone. Its timing is otherwise
   the grants': a write already past its check when the close is committed still lands (ADR-0088
   note 8). Requirements do not change; they were never in the window.

   - **`GET /discover`** says `ownerlessBranches: "closed"`, read from `main`. Discovery must answer
     when the store does not, since clients use it to learn what is wrong; after two seconds it leaves
     `ownerlessBranches` out, and a client reads its absence as not known. It is open without a token,
     so what it read is kept for two seconds, as the health probe's answer is: a close is said within
     that, though it binds from the next request.
   - **A workspace hub** reads the same value from its remote's discovery for `mayMergeInto`, and
     never the record. A remote older than this says `writable`, which is true of it, so a newer app
     works against an older instance and `REMOTE_REVISION` does not move. The record is not cloned.

     > **Note (2026-12-13):** the last sentence is wrong. A clone is the whole export of its branch, and
     > a branch cut from `main` after the record was written holds it, so the clone does too. Nothing on
     > a workspace hub reads it there, and the rest of this point stands. A test shows both
     > (`cycle.test.ts`).
   - **The operator's `check`** still reports `branch_without_owner`, since such a branch still needs
     an owner. The message says which rule holds.
   - **Export.** `InstanceRule` joins the `full` slice beside `Grant`, so a reproduced instance keeps
     its rule. It names no person and no branch.

4. **No tool reopens it.** Nothing in the API removes the record, and no field turns it off.
   Reopening is operator work, `delete` on the record with a reason (ADR-0062): a marked commit on
   `main`, so the history shows both. Reopening gives every registered person authority over every
   ownerless branch at once, and the ordinary remedy for a branch left without an owner is to give it
   one.

5. **A new instance starts closed.** It has no branches older than ownership, so the window protects
   nothing there. The documented `put` that makes the first administrator (`docs/deployment.md`)
   carries the record in the same commit, and so does the seed, beside its grants. Existing instances
   stay as they are until their administrator acts; no upgrade closes the window for them.

6. **The upgrade loads the schema first.** The store refuses a query for a class its schema lacks (400
   `api:QueryTypeNotFound`), so a hub with this built, over a store without the class, answers 500 to
   each request the record would decide, and leaves `ownerlessBranches` out of discovery, until `load_schema.js` has run. That is ADR-0072's order, and the hub does not guess: a
   failed read of who may write is never taken to mean the window is open.

## Alternatives considered

**Where the close is recorded.** *A server setting* (`ARMATURE_OWNERLESS_BRANCHES=closed`): less to
build, no schema change, undone by a restart. Not chosen (Amos, 2026-12-12): it would be the one change
to who may write that leaves no commit, author or reason, and an administrator without access to the
server could not make it.

**The record's shape (decision 1).**
- *One settings record for the instance*, with a field `ownerlessBranches` and room for more. One place
  to look. But a write replaces a whole record, so an administrator changing one setting from an old
  copy would undo another, and the commit's reason would cover fields it did not change.
- *A class for this one fact*, `OwnershipRule` say. The plainest name. But a Hash key needs a field,
  which would hold one constant, and the next such rule would be another class on every list this one
  joins.
- *A new `GrantRole`.* No new class. But a grant is authority given to a person, and this takes
  authority from everyone.
- **Recommended: `InstanceRule`, one record per rule.** A later rule is an enum value and an ADR.

**Undoing it (decision 4).**
- *A `status` of `Active` or `Revoked`*, as `Grant` has, so an Administrator could reopen the window.
  Familiar and forgiving. But it keeps a standing way to open every ownerless branch to everyone,
  which the window's end was meant to remove.
- **Recommended: not through the API.** A mistaken close costs little, since an Administrator can give
  owners or the `Maintainer` role as before.

**A new instance (decision 5).**
- *Open until closed, everywhere.* One rule for all instances, and no change to the seed. But every new
  instance would begin with a window it has no use for, and most would never close it.
- *Closed by the hub when no branch is ownerless.* Nothing to remember. But authority would change with
  no one's decision behind it.
- **Recommended: closed from the start**, by the same commit that makes the first administrator.

## Verification

Against the running store (TerminusDB 12.0.7, 2026-12-12):

- **Check BD** (`scripts/platform_checks.js`): a typed query for a class the schema lacks is refused,
  400 `api:QueryTypeNotFound` (BD1), where one for a class with no document is an empty list (BD2)
  (decision 6).
  > **Note (2026-12-12):** this check is now **BE** (BE1, BE2). BD was already promised to a check not
  > yet written, whether a write takes commit `metadata` on 12.1.0 (ADR-0025, note of 2026-12-10), and
  > ADR-0085 cites it by that letter.
- The whole test suite run with `ownerless` made to answer false for every branch, over a test
  database: 872 of 873 tests passed. The one that failed is the test that such a branch is writable
  while the window is open. So no other test relies on the window, and a seed that starts closed
  (decision 5) costs that one test a first step. The edit was for that run only.

Shown by tests, in `authorization.test.ts` over its scratch database unless another is named:

- Only an Administrator writes the record; a person holding nothing and a maintainer of every branch are
  403. (A relay is refused every action but a document write to a branch by the rule ADR-0067 decision 5
  already has.)
- The record on another branch is 400 `rules_live_on_main`; without `rationale` it is 400.
- Before it, a registered person writes, merges into and deletes a branch with no owner, and opens and
  closes requests on it. After it, each is 403 to them and to an Administrator holding nothing else,
  and allowed to a maintainer of every branch.
- A branch whose `Owner` grant is revoked after the close opens to no one.
- The record is not read where the grants decide, and a failure to read it is passed on, never taken to
  mean the window is open.
- Discovery says `writable`, then `closed`, and leaves the setting out when the store refuses the
  connection or never answers (`health.test.ts`) or none is configured (`instance.test.ts`, which found
  the first build answering 500 there).
- A workspace hub's `mayMerge` follows the remote's rule, closed, open and closed again
  (`cycle.test.ts`).
- The operator's `delete` reopens the window in a marked commit, and its `put` closes it again under the
  same identifier (`operator.test.ts`).
- The full export carries the record and reloads: the suites above load their databases from one.

Rehearsed on a fresh VM the same day, the upgrade from `main` before this, the close, the operator's
reopening and a new instance (`docs/deployment.md`, § "Updating to revision 2026-12-12").

## Consequences

- Closing the window is a dated commit with an author and a reason, as every other change of authority
  is. ADR-0068 is then built whole, its open questions apart.
- The schema gains one class and one enum, both additive. A request no grant allows, on a branch with no
  owner, reads one more small class from `main`.
- `GET /discover` reads the store for the first time on a remote hub. It stays open to callers with no
  token, so anyone who can reach the hub learns whether the window is closed, as they now learn it is
  open.
- A client change, so a dated entry and a new revision. No client known to us acts on
  `ownerlessBranches`; a person who relied on the window is told 403 `forbidden`, a refusal clients
  already handle.
- An instance where no one maintains every branch can close the window and find that no one can write an
  ownerless branch. An Administrator repairs that by a grant.

## Related

- ADR-0068, authorization, decision 3 and its notes; ADR-0088, the permission table, note 6 and item 8
- ADR-0024, identifiers and replacement; ADR-0025, the commit graph as the history; ADR-0027, class
  categories; ADR-0031, export; ADR-0059, capabilities and their settings; ADR-0062, operator repair
- ADR-0070 and ADR-0072, the two earlier records on `main` that govern what others may do
