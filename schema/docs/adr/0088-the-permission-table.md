# ADR-0088: The Permission Table: Who May Do What, as Built

> **In brief.** An Armature instance decides who may do what: who may change a branch, merge one
> branch into another, give someone a role, register a person, or read the list of everyone
> registered. ADR-0068 set those rules as a table of twelve rows. Later decisions added at least
> eight more in dated additions spread over four records, and a few older sentences no longer match
> what the instance does. This record makes no new decision. It gathers every rule in force into
> one table, taken from the records and checked against the hub's code and tests, and lists each
> place where an older record says something else, each settled when Amos accepted it. It also
> says what the desktop app's own hub checks instead, which is much less, since it holds one
> person's work. Accepted on 11 December 2026; it holds, since everything in it is built, one small
> gap in the code fixed that day, except one step: ending the transition period in which a branch nobody owns is open to
> every registered person. (ADR stands for Architecture Decision Record.)

## Status

Accepted (2026-12-11, Amos, with ADR-0088 and ADR-0089, after reading the three records' lists of
where the records and the code differed): items 1 to 7, 9 and 10 settled as
built; item 8 (G6-16) decided as recommended, a maintainer of every branch only, to be built with
the window's close; item 11, a gap in the code, fixed the same day. The dated notes it promised are
on ADR-0067, ADR-0068, ADR-0070 and ADR-0072 (2026-12-11).

Proposed (2026-12-11), drafted at Amos's request after the review of 2026-12-08 (step 6, pattern 1;
findings G6-10, G6-05, G6-08). No schema change, route or client revision: it restates rules
accepted and built.

**Annotated by ADR-0090** (2026-12-12): the window's close is built, by the rule of item 8, and one row
joins the table: putting an `InstanceRule` in force is an Administrator's (`write_rule`). Notes on §2
note 6, §4 and item 8 say so.

**Amended by ADR-0092** (2026-12-12; built 2026-12-13): one row joins the table, ending and
restoring a registration, an Administrator's (`end_registration`), never one's own; and every row gains
a refusal, 403 `registration_ended`, for anyone whose registration has ended, reading included.

**Note (2026-12-14):** one row joins the table: reading every rule a branch breaks
(`GET /branches/:name/violations`, the operator's `check` as a read) is an Administrator's
(`check_branch`), as ADR-0062's later change of 2026-12-12 decided; built 2026-12-14 (ADR-0062, note
of that day).

**Note (2027-01-01):** one row joins the table: correcting a person's record on `main`, their
`displayName`, `email` and `institution` (`PUT /users/:id`), is an Administrator's
(`correct_user`), as ADR-0062's note of this date decided; built the same day (PR #441). Changing
who signs in as a person, `externalId` or `issuer`, stays the operator's `put`, the row *Repair
outside the rules*. Both refuse an edit while a branch holds a copy of the person carried there
after it was cut (409 `user_carried`; ADR-0032 decision 6); the `put` counted a write that only
removed a field as no edit until GitHub issue #448.

On acceptance it **supersedes in part**, each with a dated note pointing here:

- **ADR-0068 decision 4**: the table and the four notes beneath it (later change of 2026-10-30,
  note of 2026-11-05, later change of 2026-11-05, note of 2026-11-16), as the statement of who may
  do what; and the Status notes that add rows (2026-11-12, 2026-11-13, 2026-11-13 later,
  2026-11-15, 2026-11-19, 2026-11-20, and the half of 2026-12-11's note about the row *Create a
  branch*). Decisions 1, 2 and 5 to 9 stand, and decision 3 but for one sentence (next).
- **ADR-0068 decision 3**'s sentence "an agent acting on its own owns its branch", and **open
  question 1**'s narrowing of 2026-10-30, which states the withdrawn rule for the full export.
- **ADR-0070 decision 4**: the row it adds (*Report a required check: the agent a
  `CheckRequirement` names*); and **decision 5**'s table *Who may write one*.
- **ADR-0072 decision 6**, the rows it adds.

It **annotates**, each with a dated note: ADR-0067 decisions 8 and 10 and its Verification's sentence
on the full export; and ADR-0072 decision 1. Each difference is listed below; accepting this record
settles each as built unless the item says otherwise.

## Context

ADR-0068 (accepted 2026-10-30, built 2026-11-01 and 2026-11-05) put authority on `main` as `Grant`
records and gave decision 4 a table of twelve rows. Since then ADR-0067's relays and services,
ADR-0070's requirements, runs and overrides, and ADR-0072's merge requests and workspace links have
each added rows, written as prose in Status notes; the full export's rule was set, built and
reversed in three notes, while ADR-0068's open question 1 and ADR-0067's Verification still state the
first form (the review of 2026-12-08, G6-10). The row *Create a branch: any registered `User`* has
been out of date since 2026-11-01 (G6-05), and ADR-0068's In brief described a proposal until
2026-12-11 (G6-08). The one complete table is the header of `app/lib/api/authorization.ts`, which
is code, not a decision.

The review offered a "table now in force" block in ADR-0068 or a superseding record; on 2026-12-11
Amos chose three short records: this one, ADR-0087 (write concurrency) and ADR-0089 (merge refusals).

## Decision

### 1. The table on a remote hub

Every refusal below is 403 `forbidden` with `permission` and the `branch`, `role` or other field the
row names (`refusal` and `requirePermission` in `authorization.ts`), unless the row says otherwise.
"Maintainer of B" means a `Maintainer` grant naming B; "of every branch" one naming none (ADR-0068
decision 2). "Window" is note 6. In the last column, "0068 d4" is ADR-0068 decision 4.

| Operation | Who may | `permission`, or other refusal | From |
|---|---|---|---|
| Read any ref: documents, branches, history, intelligence, events, runs, requirements, merge requests and their health, `GET /workspaces/:branch`, one `User` by id, `GET /users/me`, `GET /users?kind=agent` | Anyone the hub resolves. Under `oidc` every request carries a token, but `GET /discover` and the health probes. Under `header` a read of the graph asks no identity | 401 `identity_required`, `invalid_token`, `unknown_user`; 403 `not_registered` | 0068 d4; 0067 d1; `requireIdentity` (`identity.ts`) |
| List the registry: `GET /users`, `?kind=person`, `GET /documents/User` | Under `oidc`: a maintainer of `main` or of every branch, or an Administrator; never an agent's own credential, never a relay. Under `header`: anyone | `list_users`; `credential` or `reason: "relay"` | 0068 d4, notes of 2026-10-30, 2026-11-05; 0067 d5, note of 2026-11-12; `requireReadPermission`, `mayListUsers` |
| Export with `profile=full` | Anyone who may read. Every `User` for whoever may list the registry; for anyone else the users the exported records name, the caller and every agent (`armature.users`: `all` or `referenced`). Default profile `pseudonymous` under `oidc`, `full` under `header` | none | 0068 d4, later change of 2026-11-05; `routes/export.ts`, `withoutUnreferencedUsers` |
| Create a branch, or a workspace (`POST /branches`) | Any registered person, or an agent acting for one; the person owns it (an `Owner` grant written on `main` first) | `create`, for an agent's own credential or a relay | 0068 d3; 0067 d10, note of 2026-11-01; `grantOwner` (`grants.ts`) |
| Write to branch B | B's Owner, or a maintainer of B or of every branch; in the window, anyone when B has no Owner in force | `write` | 0068 d4; `refusal` |
| Write to `main` | A maintainer of `main` or of every branch | `write` | 0068 d4 |
| Merge into B | As *write to B* | `merge` | 0068 d4 |
| Merge into `main` | A maintainer of `main` or of every branch, through a merge request (ADR-0089) | `merge` | 0068 d4; 0072 d5 |
| Delete branch B (`main` never: 400 `protected_branch`) | B's Owner, or a maintainer of B or of every branch; in the window, anyone when B has no Owner | `delete` | 0068 d4; `branches.ts` |
| Give or take back `Maintainer` on branch B (`main` included) | B's Owner, or an Administrator; `main` has no Owner | `grant` | 0068 d4; `OPERATION_FOR` |
| Give or take back any other role: `Owner`, `Administrator`, `Relay`, `Maintainer` of every branch | An Administrator | `grant` | 0068 d4 |
| Register a person | An Administrator; under `oidc` also first encounter, for a token `ARMATURE_OIDC_ADMIT` admits | `register`; 403 `not_registered` | 0068 d4, later change of 2026-10-30; 0067 d1 |
| Register an agent | Any person, or an agent acting for one | `register` | 0068 d4; 0032 d7 |
| Write a `CheckRequirement` for merges into `main` | A maintainer of `main` or of every branch | `write_requirement` | 0070 d5; 0068 note of 2026-11-13 |
| Write one for merges into B | B's Owner, or a maintainer of B or of every branch; for B with no Owner, a maintainer only, window or not | `write_requirement` | 0070 d5 and its note of 2026-11-13 |
| Write one that is `locked`, or replace one that is | An Administrator | `write_requirement` | 0070 d5; `OPERATION_FOR` |
| Post a check run | Anyone who may read, an agent's own credential included; never a relay. A run counts only when its reporter is the agent the requirement names, which the gate judges | `reason: "relay"` | 0070 d4 and its note of 2026-11-13 (later) |
| Override a required check | Whoever may perform the merge; for a `locked` requirement, also an Administrator | `override_check` | 0070 d6; 0068 note of 2026-11-15 |
| Open a merge request from S | Whoever may write S; from a workspace, its owner alone | `open_request` | 0072 d6; 0068 note of 2026-11-20 |
| Merge a request | Whoever may merge into its target | `merge` | 0072 d6 |
| Close a request unmerged | Its opener, the owner of its source (its `Owner` grant, or the workspace's owner), or whoever may merge into its target | `close_request` | 0072 d6 |
| Record an existing branch as a workspace (`POST /workspaces`) | The branch's Owner | `adopt_workspace` | 0068 note of 2026-11-20 |
| Link a workspace to an installation | Its owner; not an Administrator | `link_workspace` | 0072 d6; 0068 note of 2026-11-20 |
| Unlink a workspace | Its owner, or an Administrator | `unlink_workspace` | 0072 d6 |
| List workspaces (`GET /workspaces`) | One's own; anyone else's, or all, an Administrator | `list_workspaces` | 0072 d6 and its note of 2026-11-20, point 3 |
| Repair outside the rules | The operator tools, outside the API | (not a route) | 0068 d4; 0062 |

### 2. Notes to the table

1. **Whose authority.** The grants judged are the caller's; when an agent acts for a person
   (`Armature-Agent`), the person's, and the agent is the author (`principalOf`, `identity.ts`;
   ADR-0067 decision 3). A merge request's `openedBy` and `decidedBy` and a workspace's owner are then
   the person (ADR-0072, note of 2026-11-20, point 8). The grants are read once per request from
   `main`, those in force only: `Active` and not past `expires` (`activeGrants`, `isActive`).
2. **An agent's own credential**, on a remote hub, reads, answers `GET /users/me` and posts check
   runs. Every other operation is refused before any grant is read, under every resolver, with
   `credential` naming the agent (`requirePermission`; ADR-0067 decision 10 and its notes).
3. **A relay** (`oidc` only) reads and writes design documents, nothing else: its agent holds an
   active `Relay` grant naming the person (or no one) and covering the branch (or every branch), and
   the person's grants then decide. A relayed `Grant` or `CheckRequirement`, or `Armature-Agent` beside
   a relay, is refused (`resolveRelay`, `requirePermission`; ADR-0067 decision 5 and its notes).
4. **A batch** is judged document by document for the classes judged by the record (`Grant` as a
   grant, `CheckRequirement` as a requirement) and once as a write to the branch for the rest
   (`requireWrite`). `Grant` and `CheckRequirement` live on `main`, refused elsewhere with 400 before
   any permission is read (constraints 21 and 23). No document route writes `User`, `Workspace` or
   `MergeRequest`: 400 `invalid_type` or `invalid_document` (`isWritable`, `classes.ts`).
5. **An Administrator** gives and takes back every role, registers people and reads the registry, and
   by that role alone writes, merges and deletes nothing; one gives themselves `Maintainer` first
   (ADR-0068, note of 2026-11-01).
6. **The window, open.** A branch with no `Owner` grant in force (never given one, or its `Owner`
   taken back or expired) is writable, mergeable and deletable by any registered person or agent
   acting for one, and a merge request may be opened from it or closed into it; a requirement on it
   is not (`ownerless` in `refusal`). `GET /discover` says so: `armature/authorization` with
   `ownerlessBranches: "writable"` (`AUTHORIZATION_SETTINGS`). Closing the window is not built (§4).

   > **Later change (2026-12-12):** this holds only until an Administrator closes the window with an
   > `InstanceRule` on `main`; a new instance starts closed (ADR-0090). Then the table holds as written
   > for such a branch, and discovery says `closed`.

7. **Authority comes before the link.** A write or merge to a workspace's branch is judged here first,
   then held to the linked installation, 409 `held_elsewhere` or `not_linked` (ADR-0072 decision 3;
   `requireLink`). So a maintainer of every branch has authority over a workspace's branch, and the
   link, not authority, is what keeps it to one computer. Any reader may list the records through
   `GET /documents/Workspace`, beside the gated list (ADR-0072, note of 2026-11-20, point 3).
8. **When authority is read.** Before the write's queue, so a grant taken back or a requirement locked
   between that read and the commit is not seen (`requireWrite`'s comment; ADR-0070, note of
   2026-11-13). Deleting a branch takes back its grants and requirements, closes its workspace record
   and the open requests naming it, in one commit on `main` before the branch goes
   (`revokeGrantsNaming`; ADR-0068 decision 3, ADR-0072 note of 2026-11-20, point 5).

### 3. What a workspace hub checks instead

A workspace hub checks no grants (ADR-0068 decision 9). It runs under `header` only (ADR-0067
decision 1's note) and checks these instead:

1. **The pairing key.** Every write carries `Armature-Local-Token`, else 403 `forbidden`,
   `reason: local_token`; reads stay open (`localToken.ts`; ADR-0065 decision 7).
2. **The remote's operations.** Creating, merging and deleting a branch, registering a `User`, the
   workspace records and merge requests are 400 `remote_only`; so is a write to the mirror of `main`
   or a snapshot (`REMOTE_ONLY`, `refuseMirrorWrite` in `role.ts`).
3. **The desktop app's own actions** (push, bring in, a merge request's actions, unlink, remove) are
   routes only under `ARMATURE_WORKSPACE_ACTIONS=routes`, else 403 `reason: program_action`.
4. **A workspace is its owner's.** A write, or a check run, on a branch a workspace record names is
   taken from its owner or an agent acting for them, else 403 `forbidden` naming the `owner`; a branch
   with no record is open (`requireWorkspaceOwner`; `ownedWorkspace` in `routes/workspace.ts`). A
   person unknown to the mirror is 401 `unknown_user`, registered on the remote.
5. **The remote decides.** The workspace hub calls its remote as the owner, 403 `reason:
   remote_identity` when the remote resolves the token to someone else (`workspace/remote.ts`), and
   the remote's own 403 arrives at push with `remote: true`. Decision 9's warning at creation is gone
   since ADR-0072 (ADR-0068, Status, "Annotated by ADR-0072").

### 4. Not built, and where it will change

- **The window's close** (ADR-0068 decision 3, later change of 2026-10-30): its rule is item 8. *Built
  2026-12-12 (ADR-0090).*
- **ADR-0085's removal** (accepted, not built) becomes a row: whoever may write the branch.

## Where the records and the code differed

1. **Create a branch (G6-05).** ADR-0068 decision 3 (0068:213-214) has "an agent acting on its own
   owns its branch", and decision 4's row (0068:236) "Any registered `User`"; the schema's `GrantRole`
   comment repeats it (`schema.json`:332). Built: an agent's own credential is refused
   `permission: "create"` (`authorization.ts`:227-234), as ADR-0068's note of 2026-12-11
   (0068:131-137) already says. Settled as built; the comment is corrected at the next schema change.
2. **Delete a branch.** Decision 4's row (0068:239): "Its owner, or a maintainer of it". Built: also a
   maintainer of every branch, and anyone in the window (`authorization.ts`:134-137; its header, line
   22). Settled as built, which matches the write and merge rows.
3. **An agent's work arrives only by push.** ADR-0068's row (0068:244) and ADR-0067 decision 10
   (0067:543-547) say a remote takes an agent's work "only as a workspace hub's push". Built: the hub
   takes decision 3's form, a person's credential with `Armature-Agent`, from any caller holding that
   credential (`authorization.ts`:227 refuses only `!who.onBehalfOf`; `oidc.test.ts`, "takes
   Armature-Agent beside a person's token as under header"), since it cannot tell a push from another
   tool. Settled as built: the rule is the form; the push is the path Armature's own tools take.
4. **An agent named in `Armature-User` under `header`.** ADR-0067 decision 8 (0067:491-493): accepted
   with no `Armature-On-Behalf-Of`. Built since 2026-11-01: on a remote hub, every write refused
   under every resolver (`authorization.ts`:227; `authorization.test.ts`, run under `header`); on a
   workspace hub, refused on a workspace's branch (§3, 4). Settled as built (also G6-12).
5. **Who may report a check.** ADR-0070 decision 4 (0070:420-422) names the row "the agent a
   `CheckRequirement` names". Built, and its note of 2026-11-13 (0070:77-81) agrees: anyone who may
   read posts, a relay excepted, and the requirement's agent is the gate's test of whether a run
   counts (`authorization.ts`:151-152). Settled as built.
6. **The full export (G6-10).** ADR-0068 open question 1 (0068:391-393) and ADR-0067's Verification
   (0067:681-683) say a full export is refused to anyone but a maintainer of `main` or an
   Administrator. Built since the later change of 2026-11-05 (0068:274-291): served to anyone,
   with the registry for those who may list it (`routes/export.ts`:46, 58). Settled as built.
7. **Reads under `header`.** Decision 4's row (0068:235): "Any resolved identity". Built: under
   `header`, `requireIdentity` does nothing (`identity.ts`:212-215) and the reads of the graph
   resolve no one (`routes/documents.ts`:109-131); reads that need the caller resolve them. Settled as
   built: under `header` the network is the gate (ADR-0067 decision 8).
8. **After the window closes (G6-16), not settled here.** Decision 3's later change (0068:225-227): a
   branch with no owner is then writable "only by an administrator or a maintainer of every branch".
   The build note (0068:41-43): "an `Administrator` holding nothing else does not write, merge or
   delete, as the table says". Nothing is built, so there is no "as built". Recommendation: the
   build note's rule, a maintainer of every branch only, so the Administrator role stays one of
   giving roles (note 5); Amos decides on acceptance or when the close is built. **Decided
   (2026-12-11, Amos), as recommended:** once the window closes, a branch with no owner is written,
   merged and deleted only by a maintainer of every branch; an Administrator gives themselves that
   role first, a commit on record. Not built. **Built (2026-12-12),** ADR-0090.
9. **A workspace is written by its owner.** ADR-0072 decision 1 (0072:214-216): "only its owner writes
   it". Built: authority over its branch is the *write* row, so maintainers of it or of every branch
   have it; the link (409 `held_elsewhere`) and the workspace hub's owner rule (§3, 4) keep the
   writes to the owner (note 7). Settled as built.
10. **A workspace's merge request.** ADR-0072 decision 6 (0072:357-358): "whoever may write its
    source". Built: for a workspace, its owner alone, a maintainer of every branch included
    (`authorization.ts`:162; ADR-0068 note of 2026-11-20, 0068:127-128). Settled as built.
11. **Possibly a gap in the code, not a stale record.** A full export by an agent acting for a person
    who may not list the registry keeps the agent's id as "the caller" (`routes/export.ts`:58 passes
    `resolveUser(c).id`, the agent's under `Armature-Agent`), so the person's own `User` is carried
    only if a record names them. The later change of 2026-11-05 says "the caller"; this record takes
    that to be the person whose authority applies (note 1). Untested; to be confirmed and fixed.
    **Confirmed and fixed (2026-12-11):** the export keeps the caller and the person whose authority
    applies (`routes/export.ts`, `principalOf`); `oidc.test.ts` "exports pseudonymously by default
    and keeps the full profile for an administrator" asks it, and failed before the fix.

## Alternatives considered

- **A "rule in force" passage at the head of ADR-0068 decision 4**, which the review offered. Less to
  read from ADR-0068. Not chosen: the rows come from four records, so the passage would restate three
  others inside ADR-0068, and a later change would be a note under a note. Amos chose a record.
- **Leaving the notes as they are.** No work. Rejected: eight rows live only in Status prose, and two
  passages still state a rule withdrawn on 2026-11-05 (G6-10).
- **Naming the header of `authorization.ts` as the source.** It is complete and kept with the code.
  Rejected as the record: a change of authority is a decision with a reason (ADR-0068 decision 2's
  reasoning), and a comment can change in any commit without one. The header stays the code's map.

## Verification

This record restates and ran nothing. The tests that hold each part, in the contract suite:

- `authorization.test.ts`: "refuses the reviewer, who
  holds no grant, everything but reading, creating a branch and registering an agent"; "the branch's
  owner grants Maintainer on it, and the reviewer may then write; Administrator is beyond an owner";
  "a merge into main needs a maintainer of main: refused for the reviewer, taken for the designer";
  "an agent as the credential itself reads but never writes to a remote hub (ADR-0067 decision 10)";
  "a branch with no owner is writable by any registered User while the migration window is open, as
  discovery says"; "a grant past its expiry is not in force; Maintainer of main opens main and its
  revocation closes it"; and "the operator's check reports a grant in force naming no branch, and a
  branch with no owner, on main only".
- The same file, agents and requirements: "authority is the person's: the agent may do for the
  reviewer only what the reviewer may"; "a branch the agent creates for a person is owned by the
  person, in a commit the agent authored"; "a branch's owner requires a check of merges into it, on
  main, without the right to write main"; "merges into main are the maintainers of main to gate; the
  refusal names the target"; "a locked requirement is an administrator's, on the record written and on
  the one it replaces"; "a branch with no owner gets no requirement but from a maintainer, migration
  window or not"; "a locked requirement binds merges into every branch, and only an administrator
  overrides it".
- `oidc.test.ts`: "refuses a valid token the instance did not admit: 403 not_registered, nothing
  registered"; "resolves a service's token to the agent its client id names, which reads and never
  writes (decisions 4 and 10)"; "delivers documents only, for the people the grant names, and never
  beside Armature-Agent"; "lists users for an administrator and refuses anyone else"; "exports
  pseudonymously by default and keeps the full profile for an administrator"; "keeps the registry
  from a relay, whoever it names: an administrator relayed reads the users the records name
  (ADR-0067 decision 5; the 2026-11-09 review's A2)".
- `checks.test.ts`: "the agent under Armature-Agent is the reporter, and an agent as the credential
  itself may post: a run is not a write to the graph (decision 4)".
- `workspaces.test.ts`: "the check comes after authority: someone who may not write the branch is
  403, whatever link they send"; "linking and unlinking are the owner's; an administrator may unlink
  and list any (decision 6)"; "POST /workspaces makes an existing branch a workspace linked to that
  installation, for the branch's Owner alone"; "refuses a request nobody may make: a stranger to the
  source, a target that is a workspace, a missing branch, a message with the hub's trailer";
  "closed unmerged by its opener, its source's owner or whoever may merge into the target, and by no
  one else".
- The workspace hub: `localToken.test.ts`, "refuses a write without it, or with another value, before
  identity, and names the reason"; `role.test.ts`, "a workspace hub answers each remote_only, before
  identity is asked"; `workspace.test.ts`, "the owner writes locally; the push is the remote's 403
  before any commit; anyone else is refused here".

Platform checks: **AA** (an Optional field in a Hash key) for `Grant`'s key, and **AP** (two Optional
fields in one) for `CheckRequirement`'s (`scripts/platform_checks.js`). No other store behavior is
relied on: every rule here is the hub's.

## Consequences

- Who may do what on a remote hub is one table, with the code that enforces each row named. A later
  change to it would be a dated note here, as on any record. On acceptance ADR-0067, ADR-0068,
  ADR-0070 and ADR-0072 gain the notes the Status lists.
- Items 1 to 7, 9 and 10 make no change to the code. Item 8 is decided and waits to be built with the window's
  close. Item 11 was fixed on acceptance in `routes/export.ts`, with a test; `schema.json`'s `GrantRole` comment is
  corrected at the next schema change (item 1). *Corrected 2026-12-12, with ADR-0090's schema change.*
- `docs/api.md`'s Authorization paragraph still says a workspace hub warns at creation, removed with
  ADR-0072; that belongs to the documents' annotation pass, not this record.

## Related

- ADR-0068, the table this restates; ADR-0067, agents, services and relays; ADR-0070, requirements,
  runs and overrides; ADR-0072, linked workspaces and merge requests
- ADR-0032, identity; ADR-0021, the non-aggregation guard; ADR-0062, operator repair; ADR-0065, the
  workspace hub; ADR-0087 and ADR-0089, the other two records of step 6
- `app/lib/api/authorization.ts`; `docs/api.md`, Authorization and Grants
