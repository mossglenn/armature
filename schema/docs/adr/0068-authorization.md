# ADR-0068: Authorization: Who May Write, Merge and Grant, Recorded on `main`

> **In brief.** This decision answers: once the hub knows who is asking, what may they do? Today
> anyone the hub recognizes may do anything. The proposal is a small set of permissions, kept as
> records on the shared `main` branch so that every change of authority is itself a commit with an
> author and a reason: the person who creates a branch owns it and decides who else may write to
> it; only a maintainer may merge into `main`; an administrator grants the rest. Separately, it
> fixes who may be named as the author of a change: the person asking, or an AI tool working for
> them, never another person. Accepted on 2026-10-30 and not yet built.
> As of 12 December 2026 it is built whole and still holds, with permissions later decisions added.
> The last step, closing the transition period after which a branch with no owner is no longer open to
> everyone, is ADR-0090.

## Status

Accepted (2026-10-30, with ADR-0065 and ADR-0067; Amos's decision after the alignment review of
that day). Proposed 2026-10-29. Nothing is built yet: it is implemented whole before the workspace
hub's push (`docs/workspace-hub-plan.md` §14), with the `Grant` class, the generated types, the
appendix and `User`'s corrected schema documentation in one commit, and the tests §Verification
names. The two open questions below stand with their recommendations. The dated notes this Status
promised are on ADR-0015, ADR-0021, ADR-0025, ADR-0032 and ADR-0065 (2026-10-30). *Since 2026-12-11
ADR-0031 also carries one,* for what decision 4's notes of 2026-10-30 and 2026-11-05 changed in an
export under `oidc` (the review of 2026-12-08, G3-02).

**Note 2026-11-01, built** (`app/lib/api/authorization.ts`, `grants.ts`, `invariants/grant.ts`;
`authorization.test.ts`): decisions 1 to 9 as they stand under `header`, in the plan's §14 order.
Built: the `Grant` class with `relayedUsers`, `expires` and `User.issuer`, in one schema commit,
with two API constraints, 21 (grants live on `main`; 400 `grants_live_on_main`, judged by the
branch a write is for, so the operator's `put` on `main` passes) and 22 (the holder's kind suits
the role, `grant_holder_kind`; `relayedUsers` only on a `Relay` grant, `relayed_users_not_relay`);
the `Owner` grant written before a branch is created, so `POST /branches` needs an identity, and
every grant naming a branch revoked before it is deleted, by the route and by the operator's
scratch-branch deletion alike, as a marked commit; `check`'s two rules (`grant_without_branch`,
`branch_without_owner`); the permission check with decision 4's table, 403 `forbidden` carrying
`permission` (`write`, `merge`, `delete`, `grant`, `register`) and `branch`, `role` or `agent`,
a grant in a batch judged as a grant and anything else as a write; the seed's two grants
(decision 6); `GET /users/me` with the caller's grants in force and the capability
`armature/authorization` (decision 7); the guard's scope by inheritance, so `Grant` lists by `user`
(decision 8); nothing on a workspace hub (decision 9). The pseudonymous export rewrites a handle
prefix in `Grant.branch` (ADR-0031, note). Chosen while building, open to overrule: `expires` is
valid on every role, since the check costs nothing more, while `relayedUsers` stays `Relay`-only;
an `Administrator` holding nothing else does not write, merge or delete, as the table says, and
grants themselves first. **Not built:** the closing of decision 3's migration window, so a branch
with no `Owner` stays writable, mergeable and deletable by any registered `User` and discovery
says so (`ownerlessBranches: "writable"`); decision 4's two `oidc` rows and `not_registered`, which
come with ADR-0067 decision 1; decision 9's warning at workspace creation, which comes with push
(plan §14 step 3).

**Note 2026-11-01 (evening), built:** decision 9's warning at workspace creation, with push (the
note beside it); the migration window's close and the `oidc` rows remain.

**Note 2026-11-05, built:** decision 4's two `oidc` rows and `not_registered`, with ADR-0067
decision 1 (the note beside decision 4). *Later the same day:* decision 4's relay row and decision
5's relayed author, with ADR-0067 decision 5 (its note of this day): a service holding an active
`Relay` grant writes a person's documents as the person, bounded by the grant's `relayedUsers`,
`branch` and `expires`, with the service in `Armature-Relayed-By`; and a service's own credential
reads (ADR-0067 decision 4). *Later still:* the user list by the generic route, `GET /documents/User`,
is the same read and is kept the same way (a gap of the morning's build); and a workspace hub's
clone, which read that list and the branch's full export, met decision 4's note under `oidc`,
which its later change of this day narrows (the full export to anyone with the users its records
name; the mirror of `main` the owner and the agents). The migration window's close remains.

**Note 2026-10-30:** a prerequisite of the workspace hub (ADR-0065), built whole before its push
(`docs/workspace-hub-plan.md` §14), since push's failures depend on ownership.

**Note 2026-10-30, decided:** the check runs on a remote hub only. A workspace hub does not
authorize; it warns at workspace creation when the owner may not write the branch and leaves the
refusal to the remote's push (decision 9). An agent's own work reaches a remote only through a
workspace hub's push (decision 4's table, ADR-0067 decision 10).

Written with ADR-0067 (authentication), which says how an identity is established; this record
says what it may do. Raised by ADR-0065 (the workspace hub), whose decision 2 left branch
ownership to convention, and by the question of who may be a commit's author (discussed
2026-10-29). It changes the schema, adding one class, so on acceptance it is implemented with the
schema change, the generated types and the appendix in one commit. On acceptance it would amend or
annotate:

- **ADR-0015**, whose boundary model gives authentication to an external system and database
  access to TerminusDB, and says nothing of what a resolved identity may do through the API; it
  gains a fourth responsibility (decision 1). `User`'s schema documentation, which says Armature
  "does not manage authentication or access control", is corrected in the same commit.
- **ADR-0032 decision 4**, whose "never from the body" rule is restated for agents and relays
  (decision 5).
- **ADR-0065 decision 2**, whose ownership by convention becomes a rule the remote enforces.
- **ADR-0021**, whose non-aggregation guard is restated as applying to classes under
  `DesignRecord` (decision 8); what it protects, a person's design work, is unchanged.
- *Added 2026-10-30 by the alignment review:* **ADR-0025 decisions 4, 5 and 6**: branch creation
  gains a commit on `main` (the `Owner` grant, decision 3), "who may merge" is answered (decision
  4), and deletion is the owner's or a maintainer's and revokes the branch's grants; **ADR-0032
  decisions 3 and 6**: the first `Administrator` grant arrives as the first `User` does
  (decision 6), registering a person needs an administrator, and `GET /users/me` returns grants
  (decisions 4 and 7).

> **Note (2026-11-12):** ADR-0070 is accepted, not yet built. Decision 4's table gains two rows
> with no new role (ADR-0070 decisions 4 and 5): *report a required check*, the agent a
> `CheckRequirement` names (operation `report_check`); and *write a requirement*, for merges into
> `main` a maintainer of `main` or of every branch, for merges into branch B its owner or a
> maintainer of B or of every branch, and for a `locked` one an administrator. A requirement lives
> on `main` and names an agent as its reporter (constraints 23 and 24, as constraints 21 and 22 for
> a grant). Decision 3's deletion of a branch revokes its requirements in the same marked commit
> that revokes its grants. Open question 2, a request for delivery, gains a hub-side answer without
> CoQui-specific code: a requirement on the branch a round merges into.
>
> **Note (2026-11-13), built:** the *write a requirement* row, `write_requirement` in
> `authorization.ts`, judged on the record written and on the one it replaces (ADR-0070's note of
> this date); a branch with no owner takes a requirement only from a maintainer, outside decision
> 3's migration window. The *report a required check* row waits for the run routes.
>
> **Note (2026-11-13, later), built:** the *report a required check* row, `report_check`, with
> the run routes (ADR-0070's note of this date): it refuses no identity that may read, since a
> run is advisory unless the gate finds its reporter is the agent the requirement names, and it
> is the one operation an agent's own credential performs on a remote hub, a run being no write
> to the graph (ADR-0067 decision 10, note).
>
> **Note (2026-11-15), built:** a row the gate needed and this table lacked, *override a required
> check*, `override_check`: whoever may perform the merge, and for a `locked` requirement an
> administrator, as ADR-0070 decision 6 says in words (its note of this date).

> **Note (2026-11-19):** ADR-0072 is accepted, not yet built. Decision 4's table gains rows with
> no new role (ADR-0072 decision 6): *open a merge request*, whoever may write its source; *merge a
> request*, whoever may merge into its target; *close a request*, its opener, its source's owner or
> whoever may merge into its target; *link, unlink, list a workspace*, its owner, and an
> administrator to list and unlink any. Open question 2, a request for delivery, is answered: the
> request is a record on `main`, and every merge from a workspace or into `main` goes through one.
>
> **Note (2026-11-20):** built (`authorization.ts`): the rows above, and one more that ADR-0072's
> upgrade needs, *record a branch as a workspace*, the branch's Owner. A workspace's request is opened
> by its owner alone, a maintainer of every branch included. An administrator may unlink any
> workspace and may not link one. The link check is not authority and comes after it: 403 before 409.

> **Note (2026-12-11), from the review of 2026-12-08 (G6-05, G6-08, L-04):** the opening paragraph of
> this Status says nothing is built; the notes after it record the build. Decision 3's "an agent acting
> on its own owns its branch" and decision 4's row *Create a branch: any registered `User`* are out of
> date since 2026-11-01: an agent's own credential creates no branch on a remote hub, refused 403
> `forbidden` with `permission: "create"` by ADR-0067 decision 10 as built (its note of that day;
> `authorization.ts`), so an agent creates a branch only acting for a person, who owns it. The schema's
> documentation of `GrantRole` still repeats the old clause. And this record also annotates ADR-0059
> decision 4, with decision 7's capability `armature/authorization`, which ADR-0059's Status records
> (2026-10-30) and the list above leaves out.

**Annotated by ADR-0072** (2026-11-20; noted 2026-12-11 after the review of 2026-12-08, G5-01 and
G6-04): decision 9's warning at workspace creation is gone, with the clone of another's branch it was
for. A workspace hub now links only one of its owner's own workspaces, and `{ existing }` is refused
with 400 (ADR-0072 decision 4; `docs/api.md`); the remote still refuses at push what the owner may not
write. The Consequence that a person who clones a branch they may not write is warned is out of date
with it.

**Annotates ADR-0027** (noted there 2026-12-11 after the review of 2026-12-08, G3-09): `Grant`, a concrete
infrastructure class kept on `main`.

**Superseded in part by ADR-0088** (2026-12-11, accepted, restating rules built): decision 4's table, its
notes and the rows the Status notes of 2026-11-12 to 2026-11-20 add; decision 3's sentence on an agent
acting on its own; and open question 1's narrowing. Decision 3's rule after the window closes is
decided there (item 8). Each place has a note.

**Amended by ADR-0090** (2026-12-12): decision 3's migration window is closed by an Administrator, with a
record on `main`, the `InstanceRule` `BranchesNeedOwners`, and a new instance starts closed. Built that
day, so the notes above that say the close is not built are history. The schema's documentation of
`GrantRole` was corrected with it (the note of 2026-12-11, G6-05).

**Choices open to overrule, closed** (2026-12-11, Amos, the review of 2026-12-08, step 7, G5-15 and
G6-27): every choice made in building that this record left open to overrule stands as built, and none
is overruled. Its two were already settled by ADR-0088 (its notes 1 and 5).

## Context

ADR-0032 decision 1 has the hub resolve identity and never authenticate; ADR-0015 leaves database
access to TerminusDB, where only the hub's own service account connects. Nothing between them
decides whether a resolved identity may do what it asks. Under the `header` resolver that gap was
harmless, because the network was the gate. Under `oidc` (ADR-0067) the hub is reachable by anyone
the identity provider knows, and "we know who you are" would mean "you may do anything".

Three clients need the same generic answer, which passes the two-client test (Development
Principle 6):

- **The workspace hub** (ADR-0065): a workspace is a branch on the remote with one owner; a write
  to it by anyone else is today discovered by a 412 on the owner's next push, not prevented.
- **The MCP server** (`docs/mcp-server-plan.md`, principle 3): agent work "lands on a branch, and
  reaches `main` only when a person merges it", which nothing enforces.
- **CoQui's review rounds**: a round is a branch; who may write to a round and who may merge it
  are questions CoQui answers in its own interface, with no rule behind it in the hub. Its outbox
  delivers a reviewer's queued decisions with no reviewer present (ADR-0067 decision 5).

Two kinds of protection need keeping apart. **Invalid content**, a change that breaks the rules,
is the write pipeline's job, with one known gap: the merge route does not run the invariants over
the merged state (`.claude/SESSION.md`, What's Next item 12). *Decided 2026-10-30: the remote
checks a merge before it commits and refuses with 422 (ADR-0025 decision 5, note).* **Unwanted but valid content**, a
change nobody with authority accepted, is what this record addresses.

On authorship, the hub can verify only the caller's credential (ADR-0067, Context). An author
other than the caller is acceptable for an agent acting for the caller, whose work the caller
answers for, and not for another person, who never consented.

## Decision

1. **The hub authorizes; it still does not authenticate.** After a request's identity is resolved
   and before the write pipeline runs, the hub checks that the identity may perform the operation,
   and answers 403 `forbidden` with the missing permission named (`{ permission: "merge", branch:
   "main" }`) when it may not. The check runs under every resolver on a remote hub; under `header`
   it guards against mistakes rather than against an attacker, and lets the tests and the demo
   exercise it. A workspace hub does not run it (decision 9). TerminusDB's access control stays
   what ADR-0015 says it is, the hub's own connection.

2. **Grants are documents on `main`.** A new infrastructure class, `Grant` (ADR-0027 category
   `infrastructure`), holds `user` (a `User`), `role` (`Owner`, `Maintainer`, `Administrator` or
   `Relay`), `branch` (Optional; absent means every branch), `status` (`Active` or `Revoked`) and
   `rationale` (Optional text). Its key is a Hash over `user`, `role` and `branch`, so there is one
   current grant per person, role and branch (an Optional field in a Hash key, check AA). Grants
   live on `main` only, like `User` documents (ADR-0032 decision 2), and are read there whatever
   branch a request touches. A grant is never deleted: revoking one is a replace with `status:
   Revoked` and a reason, so the history of who held authority, granted by whom and why, is part
   of the graph's own history. `Maintainer` and `Administrator` are held by persons only; `Relay`
   by agents only. `Grant` does not inherit `DesignRecord`, as `User` does not (ADR-0017): a grant
   is not a design decision, and cannot be the subject of a note, a finding or an attestation.

   > **Later change (2026-10-30, decided):** a `Relay` grant is narrowed by two Optional fields
   > on `Grant`, added in the same schema commit: `relayedUsers`, a Set of `User`, the people the
   > service may name as authors, absent meaning any registered person; and `expires`, a
   > dateTime after which the grant is treated as revoked. The hub checks both on a relayed write
   > (ADR-0067 decision 5), refusing with 403 `forbidden`. A compromised relay service is then
   > bounded to the people and the period an administrator named, where before it could write as
   > anyone on its branch; the `Armature-Relayed-By` trailer stays as evidence, not as the limit.
   > Neither field is in the key, so narrowing a grant is a replace. Review H1.

3. **The person who creates a branch owns it.** `POST /branches` writes an `Owner` grant for the
   caller on `main` in the same request, as a commit of its own on `main` (creating a branch makes
   none). An agent acting for a person (ADR-0067 decision 3) creates a branch its person owns; an
   agent acting on its own owns its branch. Deleting a branch revokes its grants. `main` has no
   owner. Branches created before this decision have none; an administrator assigns one, and
   until then they are writable as today.

   > **Later change (2026-12-11):** "an agent acting on its own owns its branch" is superseded: an agent's own
   > credential creates no branch on a remote hub (ADR-0088, accepted that day, item 1). And the rule once
   > the window closes, which the later change below gives to an administrator or a maintainer of every
   > branch, is decided: a maintainer of every branch only (ADR-0088, item 8). Not built.

   > **Later change (2026-12-12):** built. An Administrator closes the window by writing the
   > `InstanceRule` `BranchesNeedOwners` on `main`, with a reason; the API cannot undo it, and a new
   > instance starts with it (ADR-0090).

   > **Later change (2026-10-30, decided):** three bounds, since the branch and its grant are two
   > commits on two branches and cannot be one. **Order.** Creation writes the `Owner` grant on
   > `main` first and creates the branch second; deletion revokes the grants first and deletes
   > second. A crash between the two then leaves a grant for a branch that does not exist, which
   > is harmless, rather than a branch anyone may write. **The check.** The operator's `check`
   > (ADR-0062) gains two whole-graph rules: an active grant naming a branch the store lacks, and
   > a branch with no active `Owner`; the repair is `put` on the grant, as a commit with a reason.
   > **Ownerless branches.** "Writable as today" ends with a migration window the instance's
   > administrator closes: after it, a branch with no owner is writable only by an administrator
   > or a maintainer of every branch, so a partial failure can never widen authority. A branch
   > identity in the grant beyond its name (its first commit) waits for a recreated name that
   > inherits a stale grant to be seen, which the ordering above makes unlikely. Review H2.

4. **What each operation requires.**

   > **Later change (2026-12-11):** the table below, the notes beneath it and the rows the Status notes add
   > are superseded as the statement of who may do what by ADR-0088's table (accepted that day), checked
   > against `authorization.ts`. They stay as history.

   | Operation | Who may |
   |---|---|
   | Read any ref | Any resolved identity (under `oidc` every request needs a token, `GET /discover` excepted: ADR-0067 decision 1) |
   | Create a branch | Any registered `User` |
   | Write to a branch, or merge into it | Its owner, or a maintainer of it or of every branch |
   | Write to `main`, or merge into it | A maintainer of `main` or of every branch |
   | Delete a branch | Its owner, or a maintainer of it |
   | Grant or revoke `Maintainer` on a branch | Its owner, or an administrator |
   | Grant or revoke any other role | An administrator |
   | Register an agent | Any person (ADR-0032 decision 7, unchanged) |
   | Register a person | An administrator; and first encounter under `oidc`, where the identity provider vouches |
   | Write as an agent (the agent the author) | Only as a workspace hub's push, the agent acting for the workspace's owner (ADR-0067 decisions 3 and 10; added 2026-10-30); a service's own credential reads |
   | Relay a person's earlier work | A service holding an active `Relay` grant (ADR-0067 decision 5); the person is the author |
   | Repair outside the rules | The operator tools, outside the API, unchanged (ADR-0062) |

   An agent acting for a person may do what the person may. A workspace's delivery into `main`
   therefore needs a maintainer: a workspace owner who is not one asks someone who is, and how
   that request is made is a client's interface, not the hub's (open question 2). An instance
   with one designer, or a team that wants no gate, grants each person `Maintainer` of `main`, so
   the gate binds only where an instance chooses it.

   > **Later change (2026-10-30, decided):** two rows change under `oidc`; under `header` nothing
   > does, since it trusts the caller and stays on loopback. *Read any ref* stays open to every
   > resolved identity, but a full export (`profile=full`) and the user list (`GET /users`;
   > `/users/me` stays everyone's own) need `Maintainer` of `main` or `Administrator`; anyone else
   > asking for `profile=full` is refused with 403 `forbidden`, and the default profile under
   > `oidc` is `pseudonymous`. Profiles transform the export a caller chooses and were never a
   > gate, which open question 1 had treated them as. *Register a person* on first encounter
   > needs the token admitted by `ARMATURE_OIDC_ADMIT` (ADR-0067 decision 1, note), else 403
   > `not_registered` until an administrator registers them. A branch-scoped `Reader` grant stays
   > deferred to open question 1's trigger. Review B7.
   >
   > **Note (2026-11-05), built** (`requireReadPermission` in `authorization.ts`, two operations
   > in the table's code, `list_users` and `export_full`): under `oidc` `GET /users` and
   > `GET /export?profile=full` are refused 403 `forbidden` naming that permission to anyone but a
   > maintainer of `main` or an administrator, the export's default profile is `pseudonymous`,
   > and `institutional` stays open with it; under `header` nothing is checked and the default
   > stays `full`, as this note says. A service's credential (ADR-0067 decision 4) is refused both
   > as any agent is (decision 10's rule runs first), which the viewer, a reader of modules and
   > coverage, does not need. First encounter's refusal is ADR-0067 decision 1's note of this day.
   >
   > **Later change (2026-11-05, decided):** the full export's half of the row is narrowed, since
   > building the workspace hub's sign-in (ADR-0067 decision 2, note) showed its cost: a clone
   > loads its branch from `profile=full` and mirrored every `User` of `main`, so under the row as
   > written a designer holding only their own branch could not clone it. What the row protects is
   > the registry of everyone registered, including people who have written nothing: the authors
   > of records one may read are readable one by one already (`GET /documents/User/:id` is open),
   > so naming them in an export reveals nothing new. Decided (Amos, on the session's
   > recommendation over keeping the gate, which would confine workspace hubs to maintainers,
   > and over opening the list to every person, which would let anyone an institution admits
   > enumerate it): `profile=full` is served to anyone, carrying every `User` for a maintainer of
   > `main` or an administrator and, for anyone else, only the users the exported records name,
   > the caller and the agents, which `armature.users` reports as `all` or `referenced`;
   > `GET /users` and `GET /documents/User` stay the registry's gate, and `GET /users?kind=agent`
   > is open to any token, since agents are tools, not people (ADR-0021's concern). A workspace
   > hub's mirror of `main` holds the owner's own record and the agents under either resolver,
   > no longer every person, which also keeps fewer people's records on a laptop; the authors a
   > branch names arrive in its export as the copies ADR-0032 decision 5 put there. The
   > `export_full` operation of the morning is retired. Review B7's intent stands.

   > **Note (2026-11-16), decided** (the code review of 2026-11-09's D4 and E2; Amos): the registry
   > is closed to all but maintainers of `main` and administrators, and the list of branches is
   > not. A workspace branch's name begins with its owner's email's local part (ADR-0065, notes of
   > 2026-11-08 and 2026-11-16), so any identity that may read, a service included, learns that
   > much of who works on the instance from `GET /branches`. Kept as it is, with this said: the
   > branch list naming owners is the maintainer's working view, and the registry's gate keeps the
   > rest of a person's record (the full address, the name, the institution) where it was.

   > **Note (2026-12-16), from the security review of that day:** the note of 2026-11-05 rested on
   > "the authors of records one may read are readable one by one already", but the read by id was
   > open to every record, not only authors', and `main`'s log names each registration, so anyone
   > with a token could read the whole registry one record at a time: the people who have written
   > nothing too, whom the gate is for. `GET /documents/User/:id`, and its history and diff, now
   > hold to the boundary the full export draws: under `oidc`, to anyone who may not list, one's own
   > record (and, for an agent acting for a person, the person's), an agent's, or a person's the
   > records name (`referencedIds`, which the export shares); anyone else's is 403 `forbidden` with
   > `permission: list_users`. The records are those at the head of the branch read, `main`'s for a
   > read at a commit and for a diff, never at a commit the caller picks (the code review of PR #269):
   > a head moves only by a write, so a reader causes at most one read of the whole branch per write,
   > and `requireUserRead` in `authorization.ts` shares a read in flight and keeps its answer by the
   > commit. A client reads a record's author at the record's branch, where a write carries the
   > author's record (ADR-0032 decision 5). A workspace hub's update from its parent leaves a person
   > the remote refuses it on the remote, as the clone does, and reads them at the branch once a record
   > it carries names them. The cheaper form, asking the store which
   > records name the id by a template over each field that references `User`, waits on the store:
   > `createdBy`, `attestedBy` and `decidedBy` are `Optional` and `relayedUsers` is a `Set`, where a
   > template was a 500 on 12.0.7 (platform check Y2, Y3). It needs those probes run again, or a
   > WOQL query over the adapter (ADR-0055's first such use), behind a lettered check, before the
   > scan is replaced. The 2026-11-16 note's branch names are unchanged by this.

5. **Who may be named as an author.** Each write's author is the caller; or a registered agent
   acting for the caller (ADR-0067 decision 3), any agent whoever registered it, with the caller
   recorded in `Armature-On-Behalf-Of`; or, for a service holding an active `Relay` grant, the
   person whose earlier work it delivers, with the service recorded in `Armature-Relayed-By`
   (ADR-0067 decision 5). No other person is ever written as an author, a `createdBy` or an
   `attestedBy`. Someone who contributed without signing in is credited by the caller's
   `Co-Authored-By` claim, which the hub records as sent and vouches for no further.

6. **The first administrator comes from outside the API.** An instance's first `Administrator`
   grant is written by the seed or by the operator's `put` (ADR-0062), as its first `User` is
   (ADR-0032 decision 3). The seed grants the designer `Administrator` and `Maintainer` of every
   branch, so the demonstration runs as it does now.

7. **A caller can ask what it may do.** `GET /users/me` returns the caller's active grants, and a
   capability, `armature/authorization` (ADR-0059 decision 4; named 2026-10-30), says the hub
   authorizes, so a client can hide an action it would be refused rather than discover the 403.

8. **The non-aggregation guard covers design records, not grants.** The list route refuses a
   filter on a field naming a `User` (ADR-0021, `person_filter_refused`) so that no one lists a
   person's design work. That concern belongs to the classes under `DesignRecord`, which hold
   every such field today (`createdBy` through `ArmatureDocument`, and `Attestation.attestedBy`).
   The guard is restated as applying to classes under `DesignRecord`, and `Grant`, outside it, may
   be filtered by `user`, so an administrator can list every grant one person holds. The scope is
   drawn by inheritance, not by the `infrastructure` category, because `ArmatureDocument` is
   itself categorized `infrastructure` and a category rule would reopen `createdBy` through it. A
   test keeps both halves: a filter on `Grant.user` answers, and one on `createdBy` is still
   refused.

9. **A workspace hub does not authorize; the remote warns at creation and refuses at push**
   (added 2026-10-30). A workspace hub (ADR-0065) holds one owner and clones no `Grant`
   documents, and the operations this record governs are either refused there outright (branch
   creation, merge, deletion, registration: `remote_only`) or concern the owner's own workspaces.
   The one question it could ask locally, whether the owner may write the branch a workspace was
   cloned from, is the remote's to answer, and the remote answers it at push with 403 `forbidden`
   (ADR-0065 decision 5). So that the answer comes before the work rather than after, the
   workspace hub asks the remote at workspace creation, from the owner's grants (`GET /users/me`,
   decision 7) and the branch's (`Grant` documents on `main` filtered by `branch`, decision 8),
   and **warns** the person when they may not write it. It does not prevent the workspace: a
   person may clone a colleague's branch to read it offline, to work on it while asking for a
   `Maintainer` grant, or to carry its content into a workspace of their own. The warning is a
   feature the workspace hub builds with push (plan §14 step 3); until then a person learns at
   push.

   > **Note (2026-11-01), built:** `routes/workspace.ts`, on a clone of an existing branch (a
   > branch the hub created is the caller's own): the owner's grants from `GET /users/me` and
   > the branch's from `GET /documents/Grant?branch=`, judged by `refusal`, the remote's own rule,
   > with the window taken as open, as `GET /discover` says today; the record answered with
   > `warning: { code: "forbidden", message, holders }`, `holders` the branch's owner and
   > maintainers. A workspace hub also keeps each workspace to its owner (ADR-0065 decision 7,
   > note), which is a rule about whose work it holds, not authority over the graph.

   > **Later change (2026-12-11), from the review of 2026-12-08 (G6-04):** the warning is gone since
   > ADR-0072 was built on 2026-11-20: a workspace hub no longer copies a branch that is not its
   > owner's own workspace (Status, "Annotated by ADR-0072"). The rest of this decision stands.

## Alternatives considered

- **Convention only** (today). No new concept. Rejected once `oidc` exists: the hub reachable by
  anyone the provider knows, with nothing deciding what they may do.
- **Roles as claims from the identity provider** (groups). Institutions already manage them.
  Rejected as the record: outside the graph and its history, different for every provider. A
  provider's groups could later feed grants, written as commits like any other.
- **A configuration file on the hub.** Simplest. Rejected: authority would change with no author,
  reason or history, which is what Armature exists to keep.
- **TerminusDB's own users and roles, one per person.** Rejected: the store would authenticate
  people, and only the hub talks to the store (ADR-0055); the store's roles also know nothing of
  branches as workspaces or of agents.
- **Ownership by branch name** (`<user>_<name>`, Quiver's spelling). No storage. Rejected: an
  `externalId` such as an email address does not fit the branch name pattern without a mapping,
  ownership could not be transferred, and the name would be a rule nobody granted.
- **Permissions per document.** Rejected: no client needs them, and the branch is already the unit
  of work in every client (rounds, workspaces, proposal branches).
- **Only agents the caller registered may act for the caller; any registered `User` may be an
  author.** The narrow and the wide rule, both rejected (2026-10-29): the first ties an agent's use
  to who registered it, the second lets one credential write in another person's name
  (constraint 15). Decision 5 sits between them.
- **Authorizing on the workspace hub too** (rejected 2026-10-30; decision 9). It would need the
  clone to mirror `Grant` documents and keep them current, and a stale mirror could refuse what
  the remote would accept or accept what it would refuse. The check guards shared history, which
  a workspace hub never makes; the remote is where it belongs. The warning at creation gives the
  person the early answer the local check would have, without a second copy of authority.
- **Preventing a workspace of a branch the owner may not write** (rejected 2026-10-30). Reading
  is allowed to every resolved identity (decision 4), and a workspace is a way of reading offline
  as much as of writing; preventing it would take that away for nothing, since the push is where
  the refusal is enforced.

## Open questions

1. **Read permissions.** Every resolved identity may read every ref. A study's instance may want a
   branch only some may read. *Recommendation:* none until a study asks; the export's profiles and
   slices (ADR-0031) already govern what leaves an instance. *Narrowed 2026-10-30:* profiles are
   not a gate; a full export and the user list need a maintainer of `main` or an administrator,
   and first encounter needs admission (decision 4's note). Branch-scoped reading still waits for
   a study.
2. **A request for delivery.** Decision 4 leaves asking a maintainer to merge to the client. A
   branch is not a record, so no note or finding can be about one, and a "ready to deliver" mark
   stored in the graph would be a new kind of record with one client. *Recommendation:* no hub
   mechanism yet. When delivery is refused, the workspace manager shows who holds `Maintainer` of
   `main` (a read of grants, decision 8) and that the workspace is pushed and has brought in
   `main` cleanly; the owner asks a maintainer by whatever means their team uses, and the
   maintainer merges from any client. A request record enters the hub when a second client builds
   the same one; CoQui's "submit a round for merge" is the likely second.

   > **Note (2026-12-11):** this question's narrowing of 2026-10-30, the full export kept from anyone without
   > the grant, was withdrawn by decision 4's later change of 2026-11-05; ADR-0088 (accepted that day,
   > item 6) states the export's rule.

*Resolved while drafting (2026-10-29):* listing grants by person, which the non-aggregation guard
would have refused, is decision 8.

## Verification

Check AA (an Optional field in a Hash key, verified for ADR-0028) covers `Grant`'s key. Before
acceptance: a test for every row of decision 4, failing and passing; decision 8's two tests; a contract test that a merge
into `main` by a non-maintainer is 403 and by a maintainer succeeds; a test that a client message
cannot name another person as author under any header; and the operator's `check` over a seed
with grants.

> **Note (2026-10-30):** accepted the same day with none of the above run, since nothing of this
> ADR is built. "Before acceptance" reads as "before the build": the workspace hub plan's §14
> places the whole ADR before its step 3, push, and these tests come with it.
>
> **Note (2026-11-01):** run, in `app/lib/api/authorization.test.ts` over a scratch database
> loaded from the seed's export, since grants are written to `main`: every row of decision 4
> failing and passing, decision 8's two tests, a merge into a branch and into `main` refused for
> a non-maintainer and taken for one, a body naming another person as `attestedBy` refused
> (constraint 15, `write.test.ts`) and an agent's credential or a person named as the agent
> refused (ADR-0067 decision 3); the seed with its grants is checked by CI's `check` and by
> `operator.test.ts`.

## Consequences

- Authority over the graph is itself in the graph: who could merge into `main` at a given commit
  is a read of `Grant` documents at that commit, and every change of authority has an author and a
  reason. Research reading design process can ask who held authority, not only who acted.
- `main` gains a commit for each branch created, and every write gains one read of grants on
  `main`, cached per request.
- A new response, 403 `forbidden`, enters `docs/api.md`, and `docs/schema-guide.md` and
  `docs/client-changes.md` gain the grants and what a client does on a refusal.
- CoQui's round coordinator owns the round's branch and grants its reviewers `Maintainer` on it;
  CoQui's outbox becomes an agent with a `Relay` grant.
- Quiver and the workspace hub are unaffected on the person's machine, where the workspace hub
  holds one owner and runs no permission check (decision 9); on the remote, a workspace's owner
  is whoever created it, and its delivery needs a maintainer. A person who clones a branch they
  may not write is warned when the workspace is created and refused only at push.
- An agent's work enters shared history only through a person's workspace hub, so every agent
  commit on a remote names the person it was done for (ADR-0067 decision 10).
- The pseudonymous export profile rewrites `Grant.user` like any reference to a person
  (ADR-0031); a slice may leave grants out.
