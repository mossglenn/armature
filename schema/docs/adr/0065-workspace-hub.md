# ADR-0065: The Workspace Hub, a Local Hub Bound to a Remote by Workspaces

> **In brief.** This decision answers: how does a person work on the design graph on their own
> machine, offline if need be, with several tools at once, and bring the work back? The answer is
> a second role for the same hub. A *workspace hub* runs on the person's machine and serves the
> same application programming interface (API) to the tools there. It holds *workspaces*: each is
> a branch created on the shared hub (the *remote*), copied to the machine at its latest commit,
> written to locally, and sent back by replaying its local commits through the remote's own API,
> so every rule and every identity check runs there as for any other write. What makes history
> shared stays on the remote: the workspace hub refuses to create branches, merge or register
> people. Accepted on 2026-10-30 and not yet built; `docs/workspace-hub-plan.md` is the plan.
> As of 11 December 2026 it is built (from 1 November 2026), runs inside the desktop program, and
> still holds, with one change from ADR-0072: each workspace is linked to one computer, and its work
> goes back as a merge request rather than a direct merge.

## Status

Accepted (2026-10-30, with ADR-0067 and ADR-0068; Amos's decision after the alignment review of
that day). Proposed 2026-10-28; verified 2026-10-30 (§Verification). Nothing of the workspace hub
is built yet: implementation follows `docs/workspace-hub-plan.md` §14, step 1 (the adapter
interface) first. ADR-0066, its store, was accepted on 2026-11-02 once check AI ran. The dated notes this
Status promised are on ADR-0025, ADR-0026, ADR-0032, ADR-0055, ADR-0059 and ADR-0062 (2026-10-30),
and plan §2's terms are in CLAUDE.md's table.

**Note 2026-11-02, built:** plan §14 step 5, the clone's snapshots, the kept log and forwarding
(plan §8, note), and with it decision 5's read at a pushed commit by its remote identifier.

**Note 2026-11-01 (evening), built:** push, plan §14 step 3: decision 5 with its notes, decision
4's warning and decision 7's owner-only rule, with platform check AL first; the notes beside each
decision say what was built and the one interim choice (how push is driven before the program).

**Note 2026-10-29:** the store decision 8 leaves open is ADR-0066 (Proposed; accepted 2026-11-02): a folder of files
behind an adapter interface, with TerminusDB as the test bed while steps 2 to 5 are built.

**Note 2026-10-29, decided before acceptance:** one remote per workspace hub, as decision 1 says
(plan §16 question 5). Decision 5's trailers were renamed from the first draft's
`Armature-Committed-At` to `Armature-Authored-At`, following Git's author date, and gained
`Armature-Workspace-Part` for a split commit (plan §16 question 10).

**Note 2026-10-29, identity:** identity moved to two records of its own: ADR-0067 (Proposed) for authentication, agents acting for people and the
loopback boundary, and ADR-0068 (Proposed) for authorization, which enforces decision 2's
ownership and replaces decision 7's refusal of agent writes.

**Note 2026-10-30, decided before acceptance:** the workspace hub passes the two-client test,
with the need documented in Context. Quiver pauses its development until the workspace hub is
built, is its first real-world test, and its code (`sync/`, `workspace/`, `merge/`, `rules/`,
`coverage/`) may be the basis of the workspace hub's. ADR-0067's `oidc` resolver is a
prerequisite of the workspace hub, built before its release; ADR-0068 is a prerequisite too,
built before push with the parts of ADR-0067 that shape what a push sends (plan §14). The
plan's §16 records the rest: a desktop program for the
first release candidate (question 1), a clone holding as much as is reasonable (question 3), the
clone's slice to be determined (question 4), pseudonymous clones deferred (question 8).

**Note 2026-10-30, decided before acceptance, authorization and agents:** a workspace hub does
not authorize; the remote is the authority and refuses a push it would not allow, and the
workspace hub warns at creation when the owner may not write the branch (decision 4's note,
ADR-0068 decision 9). An agent's own work reaches a remote only through a workspace hub's push,
acting for the workspace's owner (decision 7's note, ADR-0067 decision 10).

On acceptance it would annotate, not amend in substance:

- **ADR-0025 decision 2**, which reserves git-style trailers in the commit message and defines
  none; decision 5 below defines the first two.
- **ADR-0032 decision 1**, whose `header` resolver keeps mutating routes local; a workspace hub
  is that case by design, and its push is the first writing client that runs elsewhere, the
  trigger for the `oidc` resolver.
- **ADR-0055 decision 1** ("one HTTP adapter"), if the workspace hub's store is not TerminusDB
  (decision 8): the adapter would become an interface with two implementations.
- **ADR-0059 decision 4**, which gains one capability, `armature/workspace`, and settings on
  `armature/branches` and `armature/users` saying which of their routes a hub serves.
- *Added 2026-10-30 by the alignment review:* **ADR-0026 decision 4**, whose "second host" the
  workspace hub is; **ADR-0032 decision 2**, since a workspace hub's `main` is a read-only mirror
  of the registry and registration is refused there (decision 3); **ADR-0025 decision 6**, since
  branch deletion is refused on a workspace hub; **ADR-0062**, whose operator tools are not
  shipped on a workspace hub (plan §9 and §15).

Each of those ADRs gets a dated note pointing here when this one is accepted.

> **Note (2026-11-12):** ADR-0070 is accepted, not yet built. Decision 5's push gains a gate
> before its first replay: the workspace's personal requirements,
> `<ARMATURE_WORKSPACE_DIR>/checks.json`, written by the host and never through a route, are applied
> to the workspace's head against the runs posted on this workspace hub, with the remote merge's
> codes; an override's reason rides as an `Armature-Check-Override` trailer on the first replayed
> commit, the pusher's claim, which the remote records and does not enforce (ADR-0070 decision 8).
> The remote's requirements are mirrored with the clone and shown, never enforced, since decision
> 3's `main` is a read-only mirror and a workspace hub authorizes nothing (ADR-0068 decision 9).
> Decision 7's local token is unchanged; a later step of `docs/lint-plan.md` §10 may turn it into
> scoped tokens.

> **Note (2026-11-18):** decision 6 gains a later change, decided and not built: a workspace's
> merges are with its parent, the branch it was created from, and a workspace's branch on the
> remote is written only by the workspace hub that holds it. ADR-0072 (Proposed) is how that rule
> is kept, and adds merge requests.

> **Note (2026-11-19):** ADR-0072 is accepted, not yet built; the note above called it Proposed.
> Decision 2: a workspace has a `Workspace` record on `main`, naming its owner, its parent and the
> installation it is linked to, and a workspace made before the upgrade gets its record from the
> program that holds it. Decision 6: the remote refuses a write to a workspace's branch that does
> not carry its link (409 `held_elsewhere`, `not_linked`), and delivery becomes a merge request into
> the parent, which the owner who may merge opens and merges in one step. Decision 7: the program's
> own actions gain linking a workspace to this computer and unlinking it, from this computer or
> from another.
>
> **Note (2026-11-20):** ADR-0072 is built. A workspace hub has an installation, sends it to its
> remote as `Armature-Workspace-Link`, creates its workspaces linked to it, and records on the remote
> the ones it held before. Decision 6's delivery and its dry run are replaced by the workspace's merge
> request into its parent (`workspace/requests.ts`), and bring-in merges that parent. Decision 2's
> clone of any branch (`{ existing }`) is replaced by linking one of the owner's own workspaces.
> Decision 7's actions gain link, unlink and the merge request's three.

**Annotated by ADR-0085** (2026-12-11, accepted, not yet built): a push and an update carry a removal. A local removal commit
is replayed through the remote's removal route, which plans it again; an update writes a removal the
remote's merge made in the same commit as what it changed; and the refusals of a deleted record in
`workspace/push.ts` and `workspace/merged.ts` go (ADR-0085 decision 8).

> **Note (2026-12-11), from the review of 2026-12-08 (G5-01, G5-05, G5-21, G6-17):** five statements
> here are out of date. The opening paragraph of this Status says nothing is built; the notes after it
> record the build, from 2026-11-01. The note of 2026-11-12 names a push's override trailer
> `Armature-Check-Override`; ADR-0070 renamed it `Armature-Local-Check-Override` on 2026-11-15 (its
> later change to decision 8), since the remote refuses the first name from every client, and the push
> gate was built that night and released in the desktop program's 0.1.3. Decision 7's notes of
> 2026-11-05 and 2026-11-07 say the keychain that keeps the pairing key is not built; the shell's
> keychain was built on 2026-11-07 (ADR-0069, decision 4's note of that day). Decision 6's later change
> of 2026-11-18 calls ADR-0072 Proposed and the change not built; both were built on 2026-11-20 (the
> note of that day above). And the last Consequence, that nothing changes for a client that talks to
> a remote hub directly, no longer holds since then: such a client's write to a workspace's branch is
> 409 `held_elsewhere` or `not_linked`, and its merge into `main` outside a merge request is 409
> `request_required` (ADR-0072 decisions 3 and 5; `docs/api.md`). Decision 4's warning has a note of its
> own beneath it.

**Amended by ADR-0068** (2026-10-30; noted 2026-12-11, Amos's choice of that day after the review of 2026-12-08, G3-06 and G6-14): decision 2's ownership by convention becomes a rule
the remote enforces (ADR-0068 decision 3), which changes a rule here, as ADR-0068's Status and index
row have said since 2026-10-30. Decision 7's refusal of agent writes, which the note of 2026-10-29
gives to ADR-0068, went to ADR-0067 decision 10.

**Annotated by ADR-0087** (2026-12-11, accepted): which workspace actions hold the write queue, and in
what order the queues are taken (decision 6, note of 2026-11-11; ADR-0087 decisions 5 and 7, items 1
and 2).

**Choices open to overrule, closed** (2026-12-11, Amos, the review of 2026-12-08, step 7, G5-15 and
G6-27): every choice made in building that this record left open to overrule stands as built, and none
is overruled. Of its five, three are confirmed and two, the pairing key's header and variable names, were
already kept by the vocabulary (ADR-0073, note of 2026-11-18).

## Context

Every client today is a client of one hub, over the network. Quiver, the local-first item manager
(`mossglenn/quiver`, `docs/plan.md` §3 and §5 there), plans its own answer to working away from
the hub: a workspace bound to a branch, checked out from `GET /export`, local commits with
reasons, push as batch writes with `If-Match`, the hub's merge in each direction, and a
fragment-by-fragment conflict review. Its plan also records what that costs a tool that builds it
alone: a copy of the hub's rules that can drift from the engine (its §5.4, and its ask for an
`@armature/rules` package), its own coverage computation, and a workspace no other tool on the
machine can see.

A second local-first client would build the same thing again. CoQui's offline authoring is what
made client-supplied identifiers necessary (ADR-0024), and an importer or a bridge (the Storyline
bridge plan) wants a scratch space it can write to before anyone sees the result. Two tools on one
machine, an item manager and a review tool, should see the same workspace without a round trip.

> **The two-client test (decided 2026-10-30).** The need is in three clients' own plans. Quiver
> built its workspace, push, merge review and rules alone (its milestones 1 to 8, 2026-10-26 to
> 2026-10-28) and asks for its rules as a package. The Storyline bridge must run on the designer's
> machine beside Storyline, since it reads the project and package files there, and its plan
> notes that under the `header` resolver it "writes only from the hub's own machine"
> (`docs/storyline-bridge-plan.md`, "Reaching the hub"). The MCP server runs on the person's
> machine as a stdio server and reads `ARMATURE_HUB_URL`, `http://localhost:3100` by default
> (`docs/mcp-server-plan.md`), where a workspace hub would answer with the person's own work.
> All three want a hub on the person's machine; Quiver and the bridge also want to write there
> before anyone else sees the result.

Three facts constrain the answer:

1. **The API is the boundary** (Development Principle 1). The remote must not take writes that
   skipped its pipeline: shape, identity, `createdBy`, `asOf`, the invariants.
2. **`asOf` names a commit the store holds** (ADR-0057, constraint 13). A local copy that makes
   its own commits makes commit identifiers the remote has never seen.
3. **The store's own transport keeps commits but skips the hub.** TerminusDB's clone and push
   move layers between stores: push needs linear history and the remote store's credentials,
   clone copies every branch, and neither runs anything of the hub's (`docs/vendor/terminusdb/
   git-for-data-reference.md`). The document API ignores commit metadata (platform check V4), so
   a write cannot carry a structured fact about the commit it makes.

## Decision

> **Rule in force (2026-12-12), decisions 2 to 7, gathering the notes beneath them and in Status (the
> review of 2026-12-08, G5-02); it decides nothing new.** Decisions 1 and 8 stand as written, with
> ADR-0066 as decision 8's choice. Where a sentence below disagrees with this passage, this passage
> holds; the notes keep the reasons and the history. Who may do what is ADR-0088, what a write meets
> beside another is ADR-0087, the order of a push's and a merge's refusals is ADR-0089, and
> `docs/api.md` ("Workspace") is the reference for the routes.
>
> **What a workspace is (decision 2).**
>
> - A workspace is a branch on the remote with a `Workspace` record on the remote's `main`, which names
>   its owner, its *parent* and the one computer (*installation*) it is linked to (ADR-0072 decisions 1
>   and 2). The parent is the branch it was created from, `main` unless another was named, and is never
>   a workspace.
> - The branch is named `<handle>_<name>`. The handle is the local part of the owner's email, or of
>   their external identifier when their record has no email. It is a label, not the ownership, which
>   is the owner's `Owner` grant.
> - A workspace comes to a computer in two ways: it is created there (`POST /workspace` with `name`),
>   or it is one of the owner's own that is linked to no computer and is linked there (`link`). Nothing
>   else is cloned; a colleague's branch is read on the remote.
> - The remote enforces both halves: it refuses a write from anyone without the right (403
>   `forbidden`), and a write that does not carry the link (409 `held_elsewhere` or `not_linked`).
> - A clone is the branch's `full` export at its head, the *base*, with the remote's log and the older
>   states its records name (`docs/workspace-hub-plan.md` §8). Beside it, the local `main` mirrors the
>   remote's schema, its check requirements, the owner's `User` and every agent's, not everyone's.
>
> **How a workspace leaves a computer (decisions 2 and 6).**
>
> | Action | Needs | On the remote |
> |---|---|---|
> | Merge its request, deleting the workspace | nothing unpushed, and the right to merge into the parent | the branch is deleted |
> | Unlink from this computer | nothing unpushed | the branch stays, linked to no computer |
> | Remove | nothing unpushed | the branch is deleted when another branch holds its head; otherwise it stays, its link cleared if the remote answers |
> | Discard | the number of unpushed commits given up, stated exactly | the branch stays with what was pushed; its link is cleared if the remote answers |
>
> A discard first copies the workspace's files to `_discarded/` in the hub's folder. A workspace
> created from another remote than the hub's present one can only be removed or discarded, and the
> present remote is not asked (409 `other_remote` for the other actions).
>
> **What a workspace hub refuses, and what it checks (decisions 3 and 4).** Creating, merging and
> deleting a branch, registering a `User`, the workspace records, merge requests by the remote's own
> routes, and any write to the mirror of `main` are 400 `remote_only` (`REMOTE_ONLY` in `role.ts`).
> Writes to a workspace run the whole pipeline but no authorization, which is the remote's at push.
> There is no warning at creation.
>
> **Push (decision 5)** stands as decided: each unpushed local commit, in order, is an ordinary write
> on the remote, with `If-Match`, its `asOf` rewritten and its trailers. The main things added since:
> the link on every request; a commit too large for one request sent as several; the owner's personal
> checks as a gate (ADR-0070 decision 8); and the recovery of an interrupted push from the remote's
> log.
>
> **Taking work in and sending it on (decision 6).** There is no delivery since 2026-11-20.
>
> - *In:* an update from the parent (`bring-in` in the routes). The remote merges the parent into the
>   workspace, and the result is written here as one local commit. It needs nothing unpushed, and no
>   required check gates it. A conflict comes back as the remote reports it; the owner resolves it by
>   ordinary local writes, pushes them and asks again.
> - *Out:* a merge request into the parent, opened with nothing unpushed. Whoever may merge into the
>   parent merges it: the owner, in the same step, where they have that right, or someone else on the
>   remote. The remote checks the merged state and applies its required checks. The workspace hub
>   checks neither and has no preview of its own; it shows the request's health as the remote computes
>   it.
>
> **Who reaches a workspace hub, and how (decision 7).** It runs under `header` alone. A workspace is
> written by its owner, or by an agent acting for them (`Armature-Agent`); anyone else is 403
> `forbidden`, or 401 `unknown_user` when the mirror does not hold them.
>
> | Kind of request | On the hub's own port |
> |---|---|
> | A read, a workspace's status and its merge request included | open, without the pairing key |
> | A tool's write: a document, a check run, creating or linking a workspace | needs the pairing key, `Armature-Local-Token` |
> | The program's own actions: push, update from the parent, opening, merging and closing the merge request, unlink, remove, discard | 403 `forbidden`, `reason: program_action`, unless the host set `ARMATURE_WORKSPACE_ACTIONS=routes`; then they need the key as any write does |
>
> So push is a route in the code and the program's own action in use. The desktop program leaves the
> setting off and calls the same routes through a second app in its own process that listens on no
> port. The `workspace` compose profile and the test suites, which have no program in front of them,
> turn it on. No tool can move work to the remote while the program runs the hub.
>
> The pairing key is kept by the program in the system's keychain across its starts until the person
> resets it. `app/server.ts`, which has no keychain, takes `ARMATURE_LOCAL_TOKEN` or draws a key at
> each start. The credential for the remote is the host's, and no tool is given it.
>
> No longer in force: in decision 2, ownership by convention and the clone of any branch
> (`{ existing }`); in decision 4, the warning; in decision 6, `main` as the only branch brought in,
> the merge into `main` as the way out (`deliver`, with its dry run), and the check of the merged state
> on the workspace hub; in decision 7, the refusal of agents' writes, the key drawn at every start of
> the program, and the retirement of the actions setting.

1. **A hub has one of two roles.** A *remote hub* is the hub as built: a host bound to a store,
   where branches are created, merged and deleted and where `User` documents are registered. A
   *workspace hub* is the same API, from the same code, in workspace mode, on one person's machine,
   holding workspaces cloned from one remote. Every other term in CLAUDE.md's table holds for
   both; a client is written against the API and learns a hub's role from `GET /discover`.

2. **A workspace is a branch on the remote, created there.** The workspace hub asks the remote
   for the branch (`POST /branches`), then clones it: the export at its head (`GET /export`), the
   schema at the same commit (`GET /schema`), and `main`'s `User` documents for identity
   resolution. The head it cloned is the workspace's *base*. A workspace has one owner, the person
   whose machine holds it; nothing else writes its branch on the remote by convention, and a push
   detects a breach of the convention (decision 5) rather than the remote preventing it.

   > **Note (2026-12-12):** the rule in force is the passage at the head of Decision, "What a workspace
   > is" and "How a workspace leaves a computer".

   > **Later change (2026-10-29):** ADR-0068 (Proposed) makes ownership a rule the remote
   > enforces: the person who creates a branch owns it, and only its owner, someone the owner
   > grants, or an agent acting for either may write to it.

   > **Note (2026-11-01):** built on the remote: the creator's `Owner` grant written before the
   > branch, the permission check on every write, merge and delete, 403 `forbidden` (ADR-0068,
   > Status note of 2026-11-01). Push, which meets that refusal, is step 3.

   > **Note (2026-11-01), built:** `POST /workspace` creates `<handle>_<name>` on the remote
   > (`<handle>` the external identifier's local part) or takes `existing`, mirrors `main`'s schema
   > and `User` documents read at one remote commit, then loads the branch's export at its head into
   > a local branch of the same name, its schema taken from the export rather than a second read.
   > The base and the rest of the record are in `<ARMATURE_WORKSPACE_DIR>/<branch>/workspace.json`,
   > the plan's §10 layout, outside the store so that no commit message can stand in for it; the
   > loading is the one route-side use of ADR-0062's operator methods (its note of this date).
   > Decision 3's refusals and the role in `GET /discover` were built the same day (plan §14 step 2).

   > **Note (2026-11-08):** `<handle>` is the local part of the person's email as the remote
   > records it, and the external identifier's only when the record has no email (`handleFor` in
   > `identity.ts`). The desktop program's Keycloak rehearsal created `fcf303f1-…_Kc-rehearsal`:
   > under `oidc` the external identifier is the provider's `sub`, often a UUID, which no reader of
   > a branch list recognizes. The handle stays a label taken when the branch is created, not the
   > identity, which is the `User` the Owner grant names (ADR-0068 decision 3); an email changed
   > later leaves older branch names as they were, and two people whose emails share a local part
   > share a handle, the second one's branch refused as existing. Under `header`, where the email is
   > the identifier, no name changes. Decided by Amos; no contract revision, since a client reads
   > the branch from the response and never derives it (`docs/client-changes.md`, the note on
   > 2026-11-01's entry).

   > **Note (2026-11-16), decided** (the code review of 2026-11-09's D4 and E2; Amos, as
   > recommended): the email's local part stays in the branch name, and the cost is recorded. Since
   > 2026-11-05 the registry is a maintainer's and an administrator's read under `oidc` (ADR-0068
   > decision 4, note), while `GET /branches` is open to any token, a service's included, so every
   > token holder learns part of each workspace owner's address from the list of branches. That
   > was not weighed on 2026-11-08. It is kept because a list of branches that names their owners
   > is what a maintainer reads to do their work, and an opaque handle is what the note above
   > turned away from. Declined: a handle the person chooses, kept on the `User` (a schema change
   > for a label), and an opaque handle under `oidc`. An instance whose branch names must not name
   > people is the case that reopens this. The exports do not carry the handle (ADR-0031, note of
   > 2026-11-16).

   > **Later change (2026-11-07), decided (Amos) and built:** a workspace's end, which this decision
   > left to delivery alone. The desktop program's first rehearsal found it: a workspace delivered
   > without `deleteWorkspace` could not be removed, and one abandoned never could. `DELETE
   > /workspace/:name`, a program action as push is (decision 7, note of 2026-11-03), the owner's
   > alone: with anything left to push it is 409 `unpushed_commits`; otherwise the workspace goes from
   > the workspace hub and the hub asks the remote, through its API as delivery does, to delete the
   > branch, which the remote does by its own rule (ADR-0025 decision 6) when another branch holds its
   > head, as `main` does after a delivery, and refuses otherwise, keeping the branch as the record of
   > that work, to be cloned again if wanted. Decision 3 stands: the deletion is the remote's, by its
   > rule. Chosen over removing the local copy only (delivered branches would collect on the remote)
   > and over documenting a bring-in and a second delivery as the way (two empty merge commits to
   > delete one branch). It is revision 2026-11-07 (decided the same day, by the rule that a route a
   > client could call is a revision), so a workspace hub at it reaches only a remote that serves it;
   > rehearsed against officepi updated to it, where the branch went and its `Owner` grant was revoked.

3. **A workspace hub refuses what makes history shared.** Branch creation, merge, branch deletion
   and user registration are refused with 400 `remote_only`, naming the remote. Branch reads,
   document reads and writes on a workspace, history, diff, every intelligence read and export
   are served as on any hub. `main` on a workspace hub is a read-only mirror of the remote's
   `main` as last seen.

4. **Writes on a workspace hub run the whole pipeline.** The same shape check, identity
   resolution, `createdBy`, `asOf` and invariants run locally on every write, so a tool learns of
   a refusal when it writes, not at the next push. The remote runs them again on push and is the
   authority; a local refusal and a remote one carry the same code.

   > **Later change (2026-10-30):** the whole pipeline, but not authorization. ADR-0068's
   > permission check (who may write a branch, who may merge into `main`) runs on the remote
   > only; a workspace hub holds one owner and no grants, so the question it could ask locally
   > ("may the owner write this workspace?") is answered by the remote at push, with 403
   > `forbidden`. So that a person learns of it before a week's work rather than after, the
   > workspace hub asks the remote at workspace creation whether the owner may write the branch
   > (the owner's grants from `GET /users/me`, the branch's from the `Grant` documents on `main`,
   > ADR-0068 decisions 7 and 8) and **warns** when they may not. It does not prevent the
   > workspace: a person may clone a colleague's branch to read it, work on it and ask for a
   > grant, or copy their work elsewhere; the refusal, if it comes, is the remote's at push.
   > ADR-0068 decision 9 records the same from the remote's side.

   > **Note (2026-11-01), built:** the warning, on a clone of an existing branch (a branch this
   > hub created is the owner's): `POST /workspace` answers the record with
   > `warning: { code: "forbidden", message, holders }`, from the owner's grants and the branch's,
   > judged by the remote's own rule; the workspace is made either way (`routes/workspace.ts`).

   > **Later change (2026-12-11), from the review of 2026-12-08 (G5-01):** since ADR-0072 was built on
   > 2026-11-20 there is no clone of a colleague's branch and no warning. A workspace hub links only one
   > of its owner's own workspaces (`{ link }`), `{ existing }` is refused with 400, and a colleague's
   > branch is read on the instance (ADR-0072 decision 4; `routes/workspace.ts`; `docs/api.md`). The
   > remote still refuses at push what its owner may not write.

5. **Push is replay through the remote's API.** Each local commit since the last push becomes one
   `POST /documents` on the remote, in order, with `If-Match` naming the remote commit the
   previous replay produced (the base, for the first). The workspace hub keeps a table from each
   local commit to the remote commit it became, and before replaying a commit rewrites every
   `asOf` that names a local commit to the remote one; since the workspace has one writer and
   replay starts from the base, each remote commit holds the same documents as its local
   original, so the rewrite is exact. The commit message carries two trailers in the form
   ADR-0025 decision 2 reserves: `Armature-Workspace-Commit: <local commit id>` and
   `Armature-Authored-At: <time of the local commit>`, so the time the work was done survives
   the push. The name follows Git's author date (when the work was done), the remote's own
   timestamp being the committer date (when it arrived). A local commit too large for one request
   is replayed as several, each carrying a third trailer, `Armature-Workspace-Part: <n>/<total>`.
   These trailers are the pusher's claims: the remote records them as sent, and they are as
   trustworthy as the authenticated workspace owner who pushed them. A 412 means the branch
   moved on the remote and the push stops; a 422 stops it at the
   commit the remote refused.

   > **Later change (2026-10-30):** a third failure, 403 `forbidden` (ADR-0068): the owner may
   > not write the branch on the remote, which the warning at workspace creation (decision 4's
   > note) will usually have said already. The push stops before its first commit.

   > **Later change (2026-10-30, decided):** how a local commit too large for one request is
   > split. Its documents are ordered so that each follows what it names, and documents that name
   > each other stay in one request; the split falls only between such groups. Within a request a
   > provisional id (ADR-0066 decision 6) is a `@capture` and its referrers `@ref`; between
   > requests, the ids the remote returned for part *n* are written into part *n*+1 before it is
   > sent, so no part names an id the remote has not minted, and each part is an ordinary write
   > the remote checks like any other. A group larger than one request can hold is a push error,
   > not a split; what one request holds, in documents and bytes, is platform check AL, and the
   > limit a push may use is set from it. Parts invisible until a final commit were declined: the
   > remote would hold staging state, and the push would no longer be a client of `/api/v1`.
   > Review B5.
   >
   > **Later change (2026-10-30, decided):** the table from local to remote commits is a file
   > beside the commit files, never a field in them, with an in-flight marker written before each
   > request; a push interrupted after the remote accepted a part recovers by reading the branch's
   > log for the trailers above (ADR-0066 decision 2, note; review B4).

   > **Note (2026-11-01), built:** `app/lib/api/workspace/push.ts` and `split.ts`, `push.json`
   > beside the record, through the same host-given interface as `workspace.json`; the trailers
   > as above, the hub-written `Armature-On-Behalf-Of` of a local commit removed before the
   > replay and written again by the remote; a commit an agent made replayed as the agent acting
   > for the owner (`Armature-Agent`); the three failures with `pushed` and `at`, a 412 with what
   > `moved`; an in-flight part settled from the remote's log; a `User` copy the local pipeline
   > carried onto the branch not replayed, since the remote carries its own; the store's nested
   > ids left out, a part's identity being its `fragmentId` (ADR-0033). Platform check AL set the
   > part limit at the hub's own cap, 500 documents and 10 MiB: the store takes both in under a
   > second and more above them, and resolves a `@ref` before its `@capture` and inside a Hash
   > key's fields. Not built: a read on the workspace hub at a pushed commit by its remote
   > identifier ("after a push, reads ... accept either identifier"), which comes with the
   > clone's snapshots (plan §14 step 5), where remote commits enter the local store's vocabulary.

   > **Note (2026-11-02), built, step 5:** remote commits are in the workspace hub's vocabulary.
   > `app/lib/api/workspace/store.ts` wraps the adapter on a workspace hub and resolves a commit
   > identifier through the records (the base and every pushed or brought-in commit to its local
   > counterpart, a snapshot to its branch), then the remote when it can be reached; a read is
   > answered under the identifier asked for, and `If-Match` may name the remote identifier of
   > the head's counterpart. The clone's snapshots, the kept log and forwarding are plan §8's note.

   > **Note (2026-11-20, later; SESSION.md item 35; Amos):** a workspace hub's calls to its remote
   > declare the revision of the remote's contract they rely on (`REMOTE_REVISION`,
   > `app/lib/api/workspace/remote.ts`), not the revision the hub serves its own tools, which
   > `@armature/client` sent until then. A remote refuses a write from a revision newer than its
   > own (ADR-0059 decision 3), so each revision a workspace hub served for its tools alone made
   > every push refused by a remote not yet updated: the removal of 2026-11-07, and the status
   > fields of 2026-11-15 and 2026-11-16, each needed officepi updated before the program could
   > push. The constant moves when a workspace hub begins to rely on something a remote gained
   > (2026-11-20: ADR-0072's records, links and merge requests); a revision that changes only what
   > a workspace hub serves leaves it, and needs no remote updated. The desktop program's own
   > calls to the remote (sign-in, discovery, the event feed) declare the same. Chosen in
   > building, open to overrule: a constant the code declares rather than the newest revision the
   > remote serves, read from its discovery, which would send a remote a revision whose rules the
   > hub's calls may not keep; `version.test.ts` reads the modules for every client built for a
   > remote and holds the constant to a revision served.

6. **Delivery is the remote's merge, driven from the workspace hub.** With nothing left to push,
   the workspace hub asks the remote to merge `main` into the workspace (`POST /branches/<ws>/
   merge` with `from: main`), presents any conflict for review, writes the resolution as local
   commits, pushes them, and asks the remote to merge the workspace into `main`. The review is
   generic over the schema (by `fragmentId` for an item's parts, by field otherwise). After each
   merge the workspace hub runs the invariants engine over the merged state and reports what it
   finds, since the remote's merge route does not.

   > **Note (2026-12-12):** the rule in force is the passage at the head of Decision, "Taking work in and
   > sending it on": there is no delivery, and the remote checks the merged state.

   > **Note (2026-12-11):** the note of 2026-11-11 below names three actions that hold the workspace's write
   > queue, one of them a delivery that deletes. Delivery is gone since ADR-0072 (2026-11-20), and six
   > actions hold it as built; ADR-0087 (accepted that day) states which, decision 7 and its item 1.

   > **Later change (2026-10-30):** the merge into `main` needs a `Maintainer` of `main` on the
   > remote (ADR-0068 decision 4); a workspace owner who is not one asks someone who is, and the
   > workspace hub shows who holds the grant when delivery is refused (ADR-0068, open question 2).
   >
   > **Later change (2026-10-30, decided):** the remote's merge route checks the merged state
   > before it commits and refuses with 422, the target unchanged (ADR-0025 decision 5, note of
   > the same day), so "the workspace hub runs the invariants engine over the merged state ...
   > since the remote's merge route does not" is superseded: the workspace hub shows the remote's
   > refusal, and may run the engine over the local result first as a preview, as plan §6 foresaw.
   > Review B3.

   > **Note (2026-11-01), built:** `app/lib/api/workspace/bringIn.ts`, `POST /workspace/:name/
   > bring-in` and `/deliver`. Bringing in needs nothing unpushed and sends `If-Match` naming the
   > last commit this hub pushed; the remote's conflict report and its 422 come back as given;
   > a clean merge is read back (the documents it changed, at the merge commit) and written into
   > the local branch as one commit the push table maps to the merge commit, outside the pipeline
   > (the second route-side use of the operator methods, ADR-0062, note). Delivery needs nothing
   > unpushed and a dry run showing `main` brought in cleanly (409 `bring_in_first` otherwise),
   > merges with the person's message, and with `deleteWorkspace` deletes the branch on the
   > remote and the workspace here. The review is the program's, as plan §6 says; the local
   > preview is not built. `cycle.test.ts`.

   > **Note (2026-11-11):** a bring-in is three steps that cannot be one, the remote's merge, the
   > read-back and the local commit with its entry in the push table, and nothing covered the gaps.
   > A connection dropped after the remote merged (no crash is needed, which the code review of
   > 2026-11-09 did not say under its W4) left the remote one commit ahead of a table that did not
   > know it, and every later bring-in and push was the remote's 412 with no way on. Since this day
   > a marker, `bringingIn` in `push.json`, is written before the request as push writes `inFlight`:
   > the remote commit the merge was conditioned on and the local head it was asked over, then the
   > merge commit once the remote answers. The next bring-in or push settles a marker still there
   > before anything else (`workspace/merged.ts`): the commit directly after the conditioned one in
   > the remote's log is the merge when it carries a merge's metadata, and what it changed is
   > written as the bring-in would have; a branch still at the conditioned commit, or moved by
   > anyone's ordinary write, means no merge landed and the marker goes. A local commit already
   > holding exactly those documents is taken as the bring-in's, by content and never by message.
   > Commits a tool made since stay unpushed and what the merge changed is written after them,
   > which leaves what the remote will hold once they are pushed after the merge, unless one of
   > them changed a document the merge changed: the two orders then differ on it and no merge runs
   > here (decision 3), so that is 409 `unpushed_commits` with `overlapping` and `merged`, the
   > marker kept, from the bring-in and from the push. Such a workspace is as stuck as it was
   > before; it is one of the cases the review's D6 (a discard) is for. A removal that failed
   > partway (the review's W2) is finished by asking again: a local branch already gone has nothing
   > unpushed and nothing to delete, and the folder's removals are tried again while another
   > program holds a file. The three actions hold the workspace's write queue (ADR-0025 decision 7,
   > note of this day). No refusal code is new and no route's answer changed shape, so no client
   > revision. `cycle.test.ts`.

   > **Later change (2026-11-12), decided (Amos) and built:** a discard, the way out the change of
   > 2026-11-07 did not weigh (the code review of 2026-11-09, its W8 and D6). A workspace whose
   > commits can never be pushed, a grant revoked, a remote branch deleted, a standing 422, a
   > remote that is gone, a bring-in left unfinished and then overlapped (the note above), was 409
   > `unpushed_commits` forever, since bring-in, delivery and removal all begin by requiring
   > nothing unpushed. `DELETE /workspace/:name?discard=<n>` is a removal that gives up n local
   > commits, on the removal's own terms as a program action and its owner's alone. Four choices,
   > each Amos's that day. **The count is the confirmation:** the caller states how many commits it
   > gives up, and a number that is not what is there, after a tool's write or a push that landed,
   > is 409 `discard_mismatch` with nothing changed; with nothing unpushed there is nothing to
   > discard. **It is this machine's alone:** nothing is asked of the remote, so the answer's
   > `remote` is `untouched`. The removal's request to delete the remote branch was a tidy-up that
   > has no place here: the cases a discard is for are those where the remote is gone, refuses, or
   > the person is signed out, and a removal stops when the hub's own credential is refused. The
   > remote's branch stays with whatever was pushed, and goes by the remote's rule when it is
   > cloned again and removed. **Nothing is destroyed:** everything the workspace holds here, its
   > records and its branch's own commit files, is copied to `_discarded/<branch>.<time>` in the
   > hub's folder before the branch is deleted (`WorkspaceRecords.setAside`). These are commits no
   > other branch holds, and a discard is the only thing in Armature that removes such commits
   > (ADR-0025 decision 6, note of this day), so they are kept where the person can recover them
   > by hand; nothing reads them again, and `_discarded` is no branch name, so the store and the
   > records never take it for one. **It is offered whenever commits are unpushed,** behind a
   > second confirmation that names the number: the hub cannot know that a commit will never be
   > pushed, a grant may be restored and a remote may return, so the person decides. A discard
   > that failed after the branch was deleted is finished by asking again. Chosen over a request
   > only the desktop core could make, which would be a second path around the route's owner
   > check, tested only through the core's harness; over deleting the commits; and over one
   > exported file, a new format to keep. It rides client revision 2026-11-12. `cycle.test.ts`,
   > `workspaceFolder.test.ts`, `core.test.ts`, the shell's `pages.spec.ts`.

   > **Later change (2026-12-14), decided (Amos) and built:** a workspace can leave a computer whose
   > person the remote refuses. Two things stood in the way. **The note above was not true of the
   > program:** the route asks nothing of the remote for a discard, but under `oidc` the desktop core
   > asked the remote who was signed in before it sent the request, so a discard was refused for
   > someone signed out, offline since the program started, or whose registration had ended (ADR-0092).
   > The workspace's own record names its owner, so the core now takes the owner from there when it
   > does not already hold the remote's answer. **And a removal with nothing unpushed had no way
   > through:** it passed on the remote's refusal, and a discard needs commits to give up. Where the
   > remote answers that the registration ended, or that it does not know the person, the removal is
   > now this machine's alone: the files are set aside under `_discarded/` as a discard's are, and the
   > answer is `remote: untouched` with the `reason`. The remote's branch and its link to this
   > computer stay as they were, since the person has no access with which to change them.
   >
   > The owner check loses nothing that matters. What a removal asks of the remote is still checked
   > there against the sign-in (decision 2 of ADR-0067), so no one deletes another person's branch this
   > way; and what it does here, anyone at the computer can do by deleting the folder. Someone signed
   > out with everything pushed is still asked to sign in, so that the remote is told. Chosen over
   > checking the identity of an ended person some other way: the remote refuses them everything, and
   > the check would protect nothing. It rides client revision 2026-12-14. `core.test.ts`,
   > `cycle.test.ts`, the shell's `pages.spec.ts`.

   > **Note (2026-11-16), from the code review of 2026-11-09** (its W5 to W7, W9 and W10): what a
   > remote supplies is checked before this hub keeps or follows it, and a workspace is worked with
   > only through the remote it was cloned from. **Another remote.** A record names its remote, and
   > the program lets the remote change only while no workspace exists, which it can judge for the
   > folder in use alone; a folder set aside, a connection made elsewhere and the folder pointed at
   > again left a hub over another remote's workspaces. Push, bring-in and deliver are then 409
   > `other_remote`, the status says `reason: other_remote`, and a removal takes the workspace from
   > this hub alone, the hub's remote `untouched`, since a branch of that name there is someone
   > else's; a discard is unchanged. Refusing was chosen over rewriting the record to the new
   > remote, which would push one instance's history into another. **Redirects.** The hub's client
   > of its remote follows none (502 `remote_error`, `reason: redirect`, with where it pointed):
   > the runtime's default re-sent the body, the person's identifier and `If-Match` to an address
   > nobody configured, the token too within one origin. `ARMATURE_REMOTE_TOKEN` is refused at
   > start for a remote over plain `http` that is not loopback, unless `ARMATURE_REHEARSAL=1`, as
   > the desktop program already held its own remote (`insecure_remote`). **What is kept.** A
   > merge's commit, a batch's, and a log's entries are commit identifiers or 502 `remote_error`
   > (`not_a_commit`), thrown where the push's and the bring-in's markers stay so the next attempt
   > settles from the remote's log; the mirror writes only `User` and `CheckRequirement` documents
   > the remote listed as such; the connection profile is kept as its three fields, each a bounded
   > string; an `asOf` that is no commit identifier names no snapshot. The clone's read of the
   > remote's log ends after fifty pages, refuses a page that repeats a commit (`log_repeats`: a
   > remote or a proxy that ignores `start`, which was read forever) and a log without the base
   > (`log_without_base`, which was kept whole as if it began there). **Reserved names.** A branch
   > the remote has is not cloned under `main`, a name shaped `at.<commit>`, `lock`, `store.json`
   > or `checks.json` (400 `bad_name`, `reserved`). The new code and reasons ride client revision
   > 2026-11-16. `workspace.test.ts`.
   >
   > **Later change (2026-11-18, decided; not built):** a workspace's merges are with its *parent*,
   > not with `main` as such. The parent is the branch the workspace was created from (`from` in
   > `workspace.json`, which the hub already records), `main` when none was named. Bringing in
   > merges the parent into the workspace, and delivery merges the workspace into the parent; with
   > `main` as the parent, as every workspace has today, nothing changes. A parent is a branch,
   > never another workspace. With it comes a rule: **a workspace's branch on the remote is written
   > only by the workspace hub that holds it**, through its push and its bring-in. Every other
   > branch, `main` included, takes direct writes from any client with the right as well as merges,
   > as now: grants, requirements and users are written on `main`, and CoQui writes its own
   > branches. The reason is decision 5. A push replays onto a branch that must not have moved, so
   > any other writer on a workspace's branch (the owner through another client, or the owner's
   > second workspace hub on another computer) leaves the push refused (412) with nothing to take
   > the new commits in: bring-in reads only `main`, and every action but discard requires nothing
   > unpushed. Online clients meet no such problem, since they read a branch as it is and the
   > per-branch queue orders their writes. **How the rule is kept** is ADR-0072 (Proposed): a
   > `Workspace` record on `main` that links each workspace to one installation of the desktop
   > program and names its parent, writes to its branch from anywhere else refused, a workspace
   > moved between computers by unlinking it from one and linking it from another, and merge
   > requests for the work leaving a workspace. **Why now, unbuilt.** Asked by Amos on 2026-11-18
   > for an A/B test: two methods for one module's question bank, each a branch with several
   > people's workspaces under it, the chosen one merged into `main` and the other kept as the
   > record of the method not taken. Recorded now so that the program's names are a parent's
   > (`docs/naming-vocabulary.md`: "Update from <parent>") and nothing is renamed when it is built.
   > **What building needs here.** The bring-in's and the delivery's merges in
   > `workspace/bringIn.ts`, and the delivery's dry run, take the parent; the rest is ADR-0072's.
   > The remote needs nothing for the parent: its merge takes any source and target, a
   > `CheckRequirement` names its target branch, and a branch's owner makes others its maintainers
   > (ADR-0068 decision 4). **Left open:** a way past a 412 the rule does not prevent, a replay of
   > the unpushed commits onto the moved head, deferred until a client shows the case. *Corrected
   > the same day, before merging:* the first wording had every branch but a workspace "only merged
   > into", which `main` as built is not.
   >
   > **Later change (2026-12-08, Amos):** the remote did need one thing for the parent. Its merge
   > gate exempted only a merge from `main`, so an update from another parent was gated and could
   > be refused for good. A workspace's update from its parent is now not gated, whatever the
   > parent (ADR-0070, note of this date).

7. **Tools reach a workspace hub on loopback, as its owner.** The `header` resolver serves, and
   resolves only the owner's `externalId`. The workspace hub alone holds the credential for the
   remote. Writes by an agent identity are refused until the remote can tell an agent's push from
   its registrar's, so that no agent's work is silently credited to a person.

   > **Note (2026-12-12):** the rule in force is the passage at the head of Decision, "Who reaches a
   > workspace hub, and how", which says where push is a route and where it is the program's own action.

   > **Later change (2026-10-29):** ADR-0067 (Proposed) adds a `Host` check and an allow-list of
   > web origins, empty by default, to every hub, so a web page the person never chose cannot
   > write as them. ADR-0067 and ADR-0068 (both Proposed) replace the refusal of agent writes: an
   > agent writes locally, and the push sends its commits as the agent acting for the owner, with
   > the owner recorded in an `Armature-On-Behalf-Of` trailer the remote writes itself. Quiver's
   > drafter and lint agent, already built, are the case.
   >
   > **Later change (2026-10-30):** a request to a workspace hub naming anyone but its owner, or
   > an agent acting for anyone but its owner, is refused with 403 `forbidden` (the code ADR-0068
   > decision 1 gives a refusal of authority), not 401 `identity_required`, which means no
   > identity was sent (ADR-0032 decision 8).
   >
   > **Later change (2026-10-30, decided):** this is the only way an agent's own work reaches a
   > remote. An agent writes on a workspace hub, where the owner is present and recorded, and the
   > push carries its commits as the agent acting for the owner; a remote refuses an agent's own
   > writes made directly (ADR-0067 decision 10, with the reasons and what would reopen it).
   >
   > **Later change (2026-10-30, decided):** two bounds on the loopback trust. **A per-launch
   > secret.** The desktop program draws a random value at each start and keeps it in memory; a
   > tool it launches receives it in its environment (`ARMATURE_LOCAL_TOKEN`), a tool started
   > elsewhere pairs once by pasting the value the program shows, and every write to a workspace
   > carries it as `Armature-Local-Token`; a write without it is 403 `forbidden`. Reads stay open.
   > It answers "are you a tool I started" and nothing more: identity stays the owner's, and the
   > workspace hub still authorizes nothing (ADR-0068 decision 9). It closes the port to other
   > accounts on the machine and to processes the owner did not start; a process running as the
   > owner that reads the owner's own process environment is the trust a personal machine
   > extends to its programs, written down as such. **Only the workspace hub pushes.** Push, bring
   > in and deliver are actions of the desktop program's own interface, not routes a tool may
   > call: the `armature/workspace` capability a tool sees offers create and status, and the
   > remote credential in the keychain is used by the program alone. No tool, launched or paired,
   > can move work to the remote; an agent's commits reach it only when the owner pushes
   > (decision 10). Scoped tokens with expiry, the review's fuller design, wait for a local tool
   > that needs a narrower grant than the owner's own, or a workspace hub serving more than one
   > person, which decision 1 rules out. Review B6; the two names are chosen without a separate
   > decision, open to overrule.

   > **Note (2026-11-01), built, with one interim choice:** a workspace is written and pushed by
   > its owner, or by an agent acting for its owner, and a request as anyone else is 403
   > `forbidden` naming the owner (`authorization.ts`, the one rule a workspace hub applies). Push
   > is driven by `POST /workspace/:name/push` until the desktop program exists (Amos,
   > 2026-11-01): a workspace hub runs on loopback under `header`, where any process already
   > writes as the owner and the remote credential is that same header, so the route exposes
   > nothing the per-launch secret will not close at step 7, when the route is withdrawn from
   > the capability or gated by a secret only the program holds; whether the `workspace` compose
   > profile keeps an entry for pushing, having no program in front of it, is decided then. The
   > secret and the program's own actions stay as decided.

   > **Note (2026-11-03), built on the hub's side, with four choices Amos took on the session's
   > recommendations:** every request to a workspace hub that is not a read carries
   > `Armature-Local-Token`, checked after the loopback boundary and before identity, 403
   > `forbidden` with `reason: local_token` without it or with another value, and a hub whose
   > configuration holds no token refuses every write (`app/lib/api/localToken.ts`). (1) Until the
   > program exists its host, `app/server.ts`, draws the value when `ARMATURE_LOCAL_TOKEN` is unset
   > and prints it once at start, as Jupyter prints its token, so a workspace hub is never open;
   > the program sets the variable for the hub it hosts and the tools it launches. (2) Push, bring
   > in and deliver stay routes for the compose profile and the suites, served only when the host
   > says `ARMATURE_WORKSPACE_ACTIONS=routes`; a hub without the setting refuses them 403
   > `forbidden` with `reason: program_action`, and `GET /discover` says `actions: routes` or
   > `program`. The setting is retired with the program, which calls the push module in-process.
   > (3) The `workspace` compose profile keeps its push entry: it sets the actions setting and takes
   > `ARMATURE_LOCAL_TOKEN` from `docker/.env`, the hub drawing and logging one when it is empty.
   > (4) Creating a workspace is a write and needs the token; a tool the program launched has it.
   > `@armature/client` sends the header from its `localToken` option; `GET /discover` says
   > `localToken: required`. Riding revision 2026-11-03 of `docs/client-changes.md`. Names chosen
   > without a separate decision, open to overrule: `ARMATURE_WORKSPACE_ACTIONS`, `reason`.

   > **Later change (2026-11-05, decided):** the per-launch secret is kept across the desktop
   > program's starts rather than drawn at each one (Amos, on `docs/desktop-program-plan.md` §15
   > question 4). Drawn at every start, a tool the program did not launch would pair again each
   > time, and a tool configured by a static file, as the MCP server is
   > (`claude_desktop_config.json` with `ARMATURE_LOCAL_TOKEN`), would be edited by hand each
   > morning. The threat the secret answers, other accounts on the machine and processes the owner
   > did not start, is answered as well by a value the program keeps in the operating system's
   > keychain, which is per user as the threat is; it is drawn anew when none is kept or when the
   > person asks ("reset pairing"), after which every paired tool pairs again. The header, the
   > variable, the refusal and every other part of this decision stand. `app/server.ts`, which has
   > no keychain, keeps drawing a value per start when `ARMATURE_LOCAL_TOKEN` is unset. The program
   > that keeps it is ADR-0069's; not yet built.

   > **Note (2026-11-07):** the program's core is built (ADR-0069, its note of that day), and two
   > sentences above no longer describe it. The note of 2026-11-03 says the actions setting "is
   > retired with the program, which calls the push module in-process": the program does not set
   > it, so its hub on the port refuses the action routes, and the core reaches them through a
   > second app over the same configuration, reached only through its channel; the setting stays
   > for the compose profile and the suites (`docs/desktop-program-plan.md` §15 question 5). The
   > kept value of 2026-11-05 is built on the core's side: a value the shell sends at start is used
   > as it is, and one is drawn and sent back only when none is kept. The keychain is the shell's,
   > not yet built.

   > **Note (2026-12-01), decided (Amos, on Quiver's issues #174 and #175) and built:** a tool can
   > check the key before its first write, and needs nothing else pasted. `GET /discover` sent with
   > `Armature-Local-Token` answers `pairing: { paired }` on a workspace hub, and, only when the key
   > is the hub's, the owner a tool sends as `Armature-User` (`user`), which the desktop app's core
   > supplies and the hub otherwise takes from the one owner its workspace records name. Reads
   > still need no key and writes still do; the owner is named only to a holder of the key, who
   > could write as the owner anyway, so the threat above is unchanged. Revision 2026-12-01, a
   > workspace hub's alone (decision 5's note of 2026-11-20).

8. **The store under a workspace hub is a choice behind the adapter.** TerminusDB as a process
   beside the hub and a file-backed store are both admissible. Decisions 3 and 6 limit what the
   store must do (no merge, no branch creation): documents at the head, a log of local commits,
   reads at those commits and at the base. The plan compares the two; this ADR does not choose.

   > **Later change (2026-10-29):** ADR-0066 (accepted 2026-11-02) makes the choice: the file-backed store,
   > with TerminusDB first as the test bed, and whether TerminusDB stays a second local store
   > decided once the file-backed store exists.

## Alternatives considered

- **The store's own clone and push.** Keeps commit identifiers and times, and every intelligence
  read offline at every commit. Rejected: the pushed layers skip the remote's pipeline, so the
  remote would have to quarantine and re-check every push and verify each commit's author; a
  client would need the store's credentials or a new pack route; and a clone copies every branch
  and every `User`, which is a data-governance question for a study's instance.
- **A workspace library inside each tool** (Quiver's plan as written). No second program to
  install. Rejected as the end state: no sharing between tools on one machine, and the rules
  copied into each tool. It remains the first step if the workspace hub starts inside Quiver.
- **A full peer hub with no restrictions.** Rejected: two places where shared history is made,
  so merges and `User` registrations on a laptop would need reconciling with the remote's.

> **Note (2026-11-22):** two alternatives were weighed when this was decided and are recorded only
> elsewhere until now. **Peer sync between workspace hubs**, one laptop to another without the
> remote: declined, since it would rebuild between laptops the authority the remote gives (who may
> merge, which `User` is which, the one history every reader reads); two people share work by
> pushing to the remote and bringing it in. **A CRDT sync engine** (Automerge, Loro, Yjs,
> ElectricSQL, PowerSync): declined, since a CRDT merges silently exactly where Armature records a
> person's decision, a merge with its author and reason, and a merge that converges is not thereby
> valid, which the invariants engine judges on the merged state (ADR-0025 decision 5, note). The
> CRDT decline was written in Quiver's plan (`docs/plan.md` §2, "Local-first", and §10) when it
> was made.

## Verification

None yet. The design relies on behaviors already verified for ADR-0025 (a batch write is one
commit; `If-Match`; the three-way merge; check Z's base restore). Before acceptance: a contract
test that a write naming an earlier commit of the same branch as `asOf` passes constraint 13 on
the remote, and a test that a message with trailers is returned byte for byte. If the store chosen
under decision 8 is TerminusDB, a lettered check (AH) of a native build that a desktop program can
ship beside itself.

**Results (2026-10-30, TerminusDB v12.0.7, PR #70):** both checks before acceptance hold.

- **An earlier commit as `asOf`.** A finding written with `If-Match` naming the branch head and
  `asOf` naming the commit before it passes constraint 13 and keeps that `asOf`
  (`app/lib/api/write.test.ts`, "accepts an earlier commit of the same branch as asOf"). The
  push's rewrite of an `asOf` naming an older local commit is therefore accepted by the remote.
- **Messages with trailers.** A message ending in `Armature-Workspace-Commit`,
  `Armature-Authored-At` and `Armature-Workspace-Part`, sent as the write's `message` query
  parameter, comes back byte for byte from the store's `/api/log` and `/api/history` (platform
  check AJ1) and from the hub's history route after a `POST /documents` (`write.test.ts`,
  "returns a message ending in trailers byte for byte"). The store also keeps a trailing newline,
  CRLF line endings and non-ASCII text as sent (AJ2 to AJ4), so normalizing line endings, if
  ever wanted, is the hub's choice, not the store's; a reader of trailers accepts both `\n` and
  `\r\n`.
- **Check AH** is no longer needed before acceptance: under ADR-0066 the workspace hub's store of
  record is the file-backed store, and TerminusDB under a workspace hub is a test bed run in a
  container. It returns only if the sidecar path reopens (ADR-0066, Alternatives).

## Consequences

- A local-first tool is a client of a hub like any other; Quiver's `sync/` and `workspace/`
  modules move into the workspace hub, and its folder of files can be the workspace hub's store.
  > **Later change (2026-10-30):** Quiver pauses until the workspace hub is built and is its
  > first real-world test; the workspace hub may be built from Quiver's modules.
- The rules and the intelligence reads run on the person's machine with the hub's own code,
  which requires them to work through an adapter interface rather than the concrete class.
- Local commit identifiers are provisional. Pushed commits get the remote's identifiers and the
  remote's timestamps; the local ones survive only as trailers.
- History offline starts at the base. Reads at older commits, and the subject states that
  constraints 13 and 16 and the attestation staleness read need for records cloned with an older
  `asOf`, need either a larger clone or the remote (plan §8).
  > **Later change (2026-10-30):** the clone holds as much as is reasonable, so that as many of
  > the hub's reads as possible work offline (plan §8 and §16, question 3).
  >
  > **Note (2026-11-02), built:** history offline now reaches the branch's beginning through the
  > log kept at the clone, and the states a record names through the snapshots within the budget;
  > anything else is forwarded to the remote when online and 404 `unknown_ref` with
  > `remote_needed` when not (plan §8, note).
- A store other than TerminusDB under a workspace hub must reproduce two of TerminusDB's formats
  that cross the API: the identifiers it mints for Hash-keyed classes, so a local record names the
  same junction the remote holds, and the JSON patch the diff route returns (plan §10).
  > **Later change (2026-10-29):** ADR-0066 decisions 5 and 6 settle both: the patch is named in
  > `docs/api.md` as the route's format, and Hash identifiers are reproduced if check AI shows
  > how, else mapped at push, since Quiver found them not reproducible from the key fields.
- The remote needs the `oidc` resolver before a workspace hub on another machine can push.
  > **Later change (2026-10-30):** the `oidc` resolver (ADR-0067) is a prerequisite of the
  > workspace hub, not only of a push from another machine.
- Nothing changes for a client that talks to a remote hub directly.
