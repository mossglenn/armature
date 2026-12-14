# ADR-0092: Ending a Registration

> **In brief.** This record answers one question: when someone leaves a project, how does an
> instance stop serving them? Today it cannot. Taking away their permissions stops them changing
> other people's work, but as long as they can still sign in with their institution they can read
> everything, export it and start branches of their own. The answer is one record on the shared
> `main` branch that ends a person's registration. From then on the instance refuses them everything,
> reading included, whichever tool they use. Only an administrator can end a registration, and an
> administrator can restore it. They are shown the permissions the person had, and either confirm
> them or remove them all. The work the person did stays, under their name. It cannot take back
> copies already on someone's computer. The web viewer, which shows the design to anyone who has its
> address, is no longer public unless an instance chooses that. Accepted on 12 December 2026 and
> built by the next day.
> (ADR stands for Architecture Decision Record.)

## Status

Accepted (2026-12-12, Amos). Proposed the same day at his request, after he decided that ending a
registration stops **everything, reading included**, and not changes alone. He then answered the
draft's four questions (§The four questions): two as recommended, and two with more than was
recommended, which changed decision 3 and added decision 8. Later that day he settled how a restore
asks about the grants (decision 3; question 1). Decision 8 was built the same day, and decisions 1 to 7
on 2026-12-13, except the desktop app's own words for the refusal (decision 7), which reach people by a
release of the app.

**Settled in building (2026-12-13).** The decisions are built as accepted (`registrations.ts`,
`identity.ts`, `routes/users.ts`, `write.ts`). What the text left open was chosen in the code:

- Ending a registration that is ended already writes nothing and gives the same answer, so a request
  whose answer was lost can be sent again. Restoring one that is in force is 409
  `registration_not_ended`, so an answer about someone's grants never acts on a person who was not
  ended.
- `shown` stands for each grant's id, expiry and relayed people, and not for `main`'s commit: a grant
  runs out with no commit, and an unrelated commit is no reason to ask again. A grant's `rationale`
  confers nothing and is left out.
- In `main`'s queue the caller's grants are read again as well as their registration, so an
  administrator whose grant was taken back by the commit ahead is refused too (decision 4).
- A body with any other key is 400, so a misspelled answer about the grants is never taken as none.
- Under the `header` resolver a plain read asks no identity, so an ended person is refused there only
  where one is needed. §"What ending does not do" already says that `header` is no protection.

It is step 2 of `docs/browser-repair-plan.md` and answers the condition on ADR-0067's open question 3:
before an instance with real sign-in holds a project's work to keep, a way to end a person's
registration is designed. The condition on *keeping* such work is met when this is built.

It, each with a dated note on the record named:

- **amends ADR-0032** decision 2: being registered on `main` is no longer enough to be served;
- **amends ADR-0088** decision 1: a row for who may end and restore a registration, and one more refusal on every
  row, reading included;
- **annotates ADR-0067** (decision 5, for a relayed person; open question 3; and its Consequence that
  the viewer's readers sign in to nothing) and **ADR-0031** (decision 2, one more class in the `full` slice).

## Context

**What revoking does today.** An administrator can revoke every grant a person holds. That leaves
what needs no grant (ADR-0088): reading any branch at any commit, exporting the whole design, and
creating branches. Nothing else in the hub can refuse them:

- `ARMATURE_OIDC_ADMIT` is asked only at a first encounter. `resolveClaims` (`identity.ts`) looks for
  the person's `User` first and returns it, so narrowing the setting affects no one registered.
- The `User` cannot be deleted while any record names it, and its records are the design. If it could
  be, the person's next request would register them again.
- The identity provider can refuse them, but it belongs to an institution. Leaving a project is not
  leaving the institution.

**The state cannot be a field on `User`.** That is the obvious place, and a branch gets in the way.
When someone writes to a branch that lacks their `User`, the hub carries a copy there (ADR-0032
decision 5). If `main`'s copy is edited afterwards, the two conflict at every merge of that branch,
and no route can settle it (platform check W2d). The operator's tool refuses such an edit until the
branch is merged or deleted. So ending a registration by editing the `User` would wait on the leaver's
unfinished branches, at the moment it is needed most.

**Where a check would go.** Every identity the hub uses is resolved in one function, `resolveOnce`
(`identity.ts`): the caller, an agent acting for them, a person a service relays, and the service.
Under `oidc` it runs before every route but `GET /discover` and the health probes, reads included.
Under `header` it runs only where a route needs an identity, and a plain read needs none.

## Decision

1. **One record on `main` ends a registration.** A new infrastructure class, `RegistrationEnd`
   (outside `DesignRecord`, as `Grant` is):

   | Field | Type | Meaning |
   |---|---|---|
   | `user` | `User` | Whose registration; the key |
   | `status` | `GrantStatus` | `Active`: the registration is ended. `Revoked`: the end was taken back |

   Its key is a Hash over `user`, so there is at most one for each. No record, or a `Revoked` one,
   means the person is registered as before. Who ended it and when are the commit's (ADR-0025).

   **It holds no reason.** Every write carries a commit message, and everyone registered can read it,
   as they can read the record. History is never erased (ADR-0025 decision 6), and an export that
   hides names would still carry a reason written as free text. So the class documentation, the guide
   and any page say to write that the registration ended, and nothing about why.

2. **While it is `Active`, the hub refuses the person everything.** Every request that resolves to
   them is 403 `registration_ended`, before the route runs: reads, exports, writes, branches, merge
   requests, checks, the event feed and `GET /users/me`. Only what needs no token stays open:
   `GET /discover` and the health probes.

   - It is a new code, since the token is good (so not 401) and the person is known (so not
     `not_registered`, whose remedy is to be registered).
   - **It holds through every way of acting as them:** an agent they name in `Armature-Agent`, and a
     service relaying their work, earlier work included.
   - It binds from the next request. There is no wait for a token to expire. A request already past
     the check finishes, and a held `GET /events` may still answer, within its 30 seconds at most.
   - **A failed read is never taken as "not ended".** The request fails instead, as ADR-0090 decision 6
     has it for its rule.

3. **An Administrator ends and restores a registration, by routes of the hub's own.** The class is the
   hub's alone to write, as `Workspace` and `MergeRequest` are (ADR-0072), so no document write can go
   round what follows. An agent acting for an Administrator may use them, as for a grant.

   - **`POST /users/:id/end`**, with `{ message }`, writes the record. The answer lists the grants the
     person holds, which stay in force and confer nothing (decision 5).
   - **`POST /users/:id/restore`** takes the end back. **The hub shows the administrator the grants it
     kept, and the administrator either affirms them or removes them.** No one supplies a list.
     - **What is shown.** `GET /users/:id/registration`, an Administrator's to read, gives whether the
       registration is ended and, if so, every grant the person holds in force, each with its role,
       branch and expiry. It also carries a short value that stands for exactly that list, `shown`.
     - **Affirm**, with `{ message, grants: "affirm", shown }`: the person is restored and every grant
       shown comes back. If the list has changed since it was shown, because a grant was made, revoked or
       ran out, the answer is 409 `grants_changed` with the new one, and nothing is written. So nothing
       is affirmed that was not seen.
     - **Remove**, with `{ message, grants: "remove" }`: the person is restored, and every grant they hold
       in force is revoked in the same commit. They come back as anyone newly registered is, and whatever
       they should have is then granted the standard way.
     - **Without a decision** the answer is 409 `grants_unconfirmed` with the same list, and nothing is
       written, so a tool that does not know the rule cannot restore by accident. A person who holds no
       grant in force has nothing to confirm, and is restored.
     - **It is all of them or none.** To keep only some, the administrator revokes the others first, as
       any grant is revoked, or removes all and grants anew.
     - A grant made while the registration was ended is among those shown.
     - The list also names the services that may again write as the person, those whose `Relay` grant
       names them or names no one in particular. It is there to be known: those are not the person's
       grants, and neither answer changes them.

   The permission for all three routes is `end_registration`, an Administrator's. The record lives on `main`
   (constraint 35, `registration_ends_live_on_main`), which only the operator's `put` could offend.

4. **No one ends their own registration** (409 `own_registration`), an agent's principal included. Ending
   and restoring work in `main`'s queue, and the caller's own registration is read again there. So of two
   administrators ending each other at once, one succeeds, and ending registrations never leaves an
   instance without an administrator.

5. **What the person leaves behind stays.** Their `User`, their records, their commits and their
   attestations are unchanged and still name them.

   - **Their grants are left as they are.** They confer nothing while the person cannot be resolved, and
     a restore has them affirmed or removed (decision 3). An administrator who wants one gone
     sooner revokes it as any grant is. A reader who lists grants should know that a holder may be ended.
   - **Their branches stay.** One they alone own can still be written by a maintainer of every branch,
     and an Administrator can give it another maintainer.
   - **An unmerged workspace** can be read by anyone else registered. Only its owner could send it on,
     so whoever takes it up creates a branch from it and opens a request from that; the commits keep
     their author. A merge request the person had already opened is merged or closed as any other.
   - **What they never pushed** is on their computer and stays there. An administrator who wants it
     asks for the push first.

6. **Any `User` can be ended, an agent or a service included.** An ended agent is refused when named
   in `Armature-Agent`, and an ended service when its own token arrives. The message says which
   identity was refused. Today a tool can be stopped only by its user or at the identity provider.

7. **What the other surfaces do.**

   - **Export.** The record joins the `full` slice, by the rule of ADR-0031 decision 2 (note of
     2026-12-12): a copy of the instance without it would let the person back in. The profiles rewrite
     `user` as they do every reference to a person.
   - **The administrator's page** (`docs/browser-repair-plan.md`, step 5) shows the kept grants with two
     choices, to confirm them or to remove them all.
   - **A workspace hub** checks none: it serves one person, on their own computer. A cloned branch may
     hold the record, as it holds whatever `main` held when the branch was cut, and nothing there
     reads it. Its remote refuses them, so it passes on the 403 at a push, an update or any read it
     forwards. The desktop app shows its own words for it, with what is still possible: their local
     work remains.
     > **Note (2026-12-14): the app's words are built,** and reach people by its next release. The
     > refusal reads "Your registration on <instance> has ended; ask an administrator to restore it"
     > (`refusal.registration_ended` in `@armature/vocabulary`), and "Your work on this computer stays
     > here". Where the refusal names an agent, whose commits a push sends as that agent (decision 6),
     > the hub's message is shown instead. A workspace hub's status read, which failed whole for a person
     > ended, answers with `reason: "registration_ended"`, so the commits waiting on their computer stay
     > in view; a person the instance does not know is answered the same way, as `not_registered`.
     > An ended person can also take a workspace off their computer, which changes nothing on the
     > instance (ADR-0065 decision 6, note of this day).
   - **The operator's tools** do not ask, and `put` can write the record. Restoring that way brings back
     every grant, so the tool prints them. They run with the store's credentials, and are the way back
     if an instance ever has no administrator who can act.

8. **The viewer is public only where the instance says so.** The viewer reads the hub with a credential
   of its own and signs no one in (ADR-0067, Consequences), and the `public` profile has published it
   since the beginning. So on an instance under `oidc`, anyone with the site's address has been able to
   read the design, registered or not, and an ended person could too. From now on a setting in
   `docker/.env`, `ARMATURE_VIEWER_PUBLIC`, decides: `1` publishes the viewer at the site's address, and
   **unset, or `0`, does not**, under either resolver and on existing instances as well as new ones.
   Unpublished, the site's address says so and shows nothing of the design; the viewer stays on the
   server's loopback, for whoever can reach that. It needs nothing else here and is built on its own,
   first.

   An instance that sets it has chosen that its design is public, and ending a registration then stops
   everything but what anyone may see. When the viewer can sign its readers in (the browser plan's step
   4), this setting is looked at again.

   > **Note (2026-12-12): built.** Caddy imports `docker/caddy/viewer-0.caddy` or `viewer-1.caddy` by the
   > setting. The address of an unpublished viewer answers 403 with one line of text, on every path. A
   > value that is neither `1` nor `0` is refused by the guard, so Caddy does not start. The setting
   > governs Caddy alone: widening `ARMATURE_VIEWER_BIND`, or a site of one's own, still publishes the
   > viewer. Rehearsed on a fresh virtual machine (`docs/deployment.md`, "Who can read the pages").
   >
   > **Note (2026-12-12, later): the address of an unpublished viewer opens a start page** (Amos). It
   > holds the instance's details, which `GET /discover` tells anyone, the button that opens the desktop
   > app, and a list of the project's tools kept in a file on the server. Nothing of the design is on it, a
   > branch's name included, and no key. Every other path still answers 403: Caddy lets a path through by
   > name. An ended person can open the page, as anyone can (`docs/deployment.md`, "The start page").

## What ending does not do

- **It does not retrieve copies.** A cloned workspace, its kept snapshots and any export stay where
  they are.
- **It ends an account, not a human being.** Someone who can get a second account from an admitted
  provider or domain is a new person to the hub. An instance that cannot accept that admits no one by
  domain and registers people by hand.
- **It does not protect an instance under `header`**, where the hub believes whatever name a request
  gives.
- **It does not cover a secret the person knew**, such as a service's client secret. That is changed
  at the provider.
- **It does not hide a design that is published.** See decision 8.

## Alternatives considered

**What ending stops.** *Changes only, leaving reading:* it would respect that the person worked on the
design, and need no check on reads. Not chosen (Amos, 2026-12-12).

**Where the state is kept.**
- *A field on `User`.* The plainest to read. But branches carry copies of the record (§Context).
- *A server setting listing who is refused.* No schema change. But no commit, author or way for an
  administrator without the server, the reasons ADR-0090 gave against one.
- *Ask `ARMATURE_OIDC_ADMIT` on every request.* No new record. But it says which provider or domain is
  admitted, not which person, and people registered by hand are outside it by design.
- *Make taking part a grant,* so that everyone needs one to read and revoking it is the end. One idea
  in place of two. But every registered person would need a grant written before the change took
  effect, a first encounter would have to write one, and one wrong revocation would look the same as a
  decision to exclude someone.
- *A new `GrantRole` that takes authority away.* No new class. But a grant gives authority, and one
  with `expires` would let the person back in without anyone deciding it.
- **Recommended: a record of its own**, keyed by the person.

**Whether it can be taken back through the API.** *No, as ADR-0090 has it for its rule.* But reopening
that window gives authority to everyone, and this returns one person to where they were. People come
back to projects, and mistakes are made.

**Through the document routes, as a grant is written.** The draft had this: ADR-0024 has one way to
write a document, and an Administrator-only class fits it. It was set aside for the answer to question 1.
A document write has nowhere to say which grants come back, and a rule that held only in a page would
not hold for another tool.

**How a restore asks about the grants.**
- *Restore them, and show them in the answer.* Simpler to call. But the administrator would learn what
  they gave back after giving it.
- *The administrator names each grant that comes back, and the rest are revoked.* This record had it for
  some hours. It makes the administrator build a list the hub already holds, and it puts a second way of
  choosing someone's permissions beside the ordinary one.
- **Chosen (Amos): the hub shows what it kept, and the answer is to affirm or to remove.**

## The four questions

Amos answered all four on 2026-12-12.

1. **Are the person's grants revoked with the registration?** *Recommended:* leave them. *Decided:* they
   are left, **and restoring must be explicit about which grants the person gets back**. *Decided later
   that day:* the administrator is shown the grants that were kept and affirms them, or they are removed
   and permissions are granted the standard way; no one is asked to write a list (decision 3).
2. **Agents and services too, or people only?** *Decided, as recommended:* both (decision 6).
3. **What about the viewer?** *Recommended:* a setting, unpublished by default for a new instance under
   `oidc`. *Decided:* a setting, and **unpublished for every instance until it is changed** (decision 8).
4. **What is the person told?** *Decided, as recommended:* that their registration here has ended, and
   nothing more. The hub knows no address to send them to.

## Verification

No new platform check is needed. **W2d** is why the state is not on `User`; **BE1** is that a query for
a class the schema lacks is refused, which sets the upgrade order (§Consequences); **AO** is why decision
4 is checked in the queue.

To be shown by tests when built, over a scratch database and under `oidc` with the suite's own keys:

- An ended person is 403 `registration_ended` on a read, an export, a write, a branch, a merge request,
  the event feed and `GET /users/me`, and is answered by `GET /discover` and the health probes. A walk
  over every route finds none that serves them.
- The refusal holds for an agent acting for them and a service relaying them; an ended agent and an
  ended service are refused, and a person using another agent is not.
- It binds on the request after the commit, with the same token; taken back, the next is served.
- They are not registered again, whatever `ARMATURE_OIDC_ADMIT` says.
- Ending and restoring are refused to a maintainer of every branch, and ending to anyone for themselves;
  the document routes refuse the class; two administrators ending each other at once leave one.
- A restore with no decision writes nothing and lists the grants. Affirmed, every one shown is in force.
  Affirmed after one was made, revoked or ran out, it is refused with the new list. Removed, the person
  is served and holds nothing, in one commit. A person with no grants in force is restored without being
  asked about any. The list is refused to anyone but an administrator.
- It succeeds while a branch holds a carried copy of the person's `User`, and that branch then merges.
- When the read of the record fails, the request fails.
- The `full` export carries the record and reloads; `pseudonymous` rewrites `user`; a workspace hub
  holding a copy of the record still serves its owner.
- A push from an ended person's workspace hub is the remote's 403, with the local work unchanged.

A rehearsal on a fresh virtual machine follows, since it changes who an instance serves.

## Consequences

- An administrator can stop someone at once, without the server or the identity provider, and the
  history shows who did it.
- **Every request under `oidc` reads one more small class from `main`**, beside the `User` it already
  reads and at the same time, so it adds load rather than waiting. It is never kept between requests.
- **The schema must be loaded before the hub is updated.** Over a store without the class, the read is
  refused and so is every request. That is stricter than ADR-0090's case, where only some were, and
  the guide has to say so at the top of the update's steps.
- The schema gains one class and no enum. Constraint 35 is new. It is additive, so it need not
  wait for the breaking release.
- **An instance that shows its design on the web must say so.** Its administrator sets
  `ARMATURE_VIEWER_PUBLIC=1` when updating, or the site stops showing it.
- A dated client entry and a revision: a new 403 that any route may answer. A tool that does not know
  it shows the message.
- The vocabulary gains the words for the refusal, and the desktop app a notice.

## Related

- ADR-0032, identity resolution; ADR-0067, authentication, open question 3; ADR-0068 and ADR-0088,
  authority; ADR-0090, the nearest record in shape
- ADR-0025, history; ADR-0031, export; ADR-0062, the operator's tools; ADR-0072, workspaces
- `docs/browser-repair-plan.md` §3.3 and §6; `app/lib/api/identity.ts`; `docs/deployment.md`
