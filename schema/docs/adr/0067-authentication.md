# ADR-0067: Authentication: Signed Tokens, Agents Acting for People, and the Loopback Boundary

> **In brief.** This decision answers: how does a hub know a request really comes from the person
> or tool it names, once tools write from other machines? A person signs in with their
> institution or another standard identity provider and sends a signed token; the hub checks the
> signature and resolves the token to a `User`, as it already resolves today's trusted header. An
> AI tool working for someone writes under its own name, and the hub records whom it acted for. A
> service that delivers someone's earlier work, such as CoQui's outbox, may do so only if an
> administrator has allowed it, and the hub records the service as the carrier. A hub running on
> someone's own computer also refuses web pages the person has not allowed. Accepted on
> 2026-10-30; of its ten decisions only the last part, the refusal of unexpected host names and
> web pages, is built.
> As of 11 December 2026 it is built, the desktop program's own sign-in last (7 November 2026), and
> it still holds with the details its dated notes add, except that a person cannot yet allow a web
> site to use the hub on their own computer, which stays closed to every web site.

## Status

Accepted (2026-10-30, with ADR-0065 and ADR-0068; Amos's decision after the alignment review of
that day). Proposed 2026-10-29. Built so far: decision 7 only (the note below); the rest follows
`docs/workspace-hub-plan.md` §14 (decisions 3, 6 and 8 before the workspace hub's push, the others
before its release), each part with the verification §Verification names. The open questions
below stand with their recommendations. The dated notes this Status promised are on ADR-0015,
ADR-0025, ADR-0032, ADR-0059 and ADR-0065 (2026-10-30).

**Note 2026-10-30, built:** decision 7 is built, ahead of the rest as recommended:
`app/lib/api/boundary.ts`, the first middleware on every request, with `boundary.test.ts` and a
raw-socket case in `hub.test.ts`; the compose file sets `ARMATURE_ALLOWED_HOSTS=hub`; contract
revision 2026-10-30. Building it corrected the Context and refined the decision (the notes
beside each).

**Note 2026-11-01, built:** decisions 3, 6 and the rest of 8, before push as the plan's §14
orders (`app/lib/api/identity.ts`, `trailers.ts`; `authorization.test.ts`). `Armature-Agent`
is read under every resolver: the credential's person is resolved first, then the agent, which
must be a registered agent `User` (401 `unknown_agent`; 400 `not_an_agent` when it names a
person, 400 `not_a_person` when the credential itself is an agent's); the agent is the commit's
author and the `createdBy` of what it creates, its `User` copied onto the branch as any author's
(ADR-0032 decision 5), the person's grants decide the operation (ADR-0068), the person owns a
branch the agent creates, and the hub appends `Armature-On-Behalf-Of: <person externalId>` to
the message, into an existing trailer block when the message ends in one. A message carrying a
line that begins with either of the hub's trailers is 400 `reserved_trailer`, on every write
envelope. `GET /users/me` under `Armature-Agent` answers the agent, who you write as. The
compose file's preflight allows `Armature-Agent`; `@armature/client` has an `agent` option.
Decision 10's refusal waits for push: until then a request naming an agent directly in
`Armature-User` is accepted under `header`, as decision 8 says. The code names are chosen
without a separate decision, open to overrule.

**Note 2026-11-01 (evening), built:** decision 10's refusal, with push (the note beside it): an
agent as the credential itself reads and never writes on a remote hub, 403 `forbidden` with
`credential`; a workspace hub's push replays an agent's commit as the agent acting for the owner.

**Note 2026-11-05, built:** the `oidc` resolver itself (decision 1 with its note, the resolving
half of decision 4, and decision 9; `app/lib/api/oidc.ts`, `identity.ts`; `oidc.test.ts`,
contract revision 2026-11-05), the first of the pull requests that build the rest before the
workspace hub's release (the plan's §14, "Before step 7"). The notes beside each decision say what
was chosen while building. Still to come, in order: services' credentials as the viewer uses one
and relays (decisions 4 and 5, the next pull request); the workspace hub signing in to its remote
(decision 2); `api.<site>`, the liveness and readiness routes and the compose guard (decision 7's
note). *The same day, the second pull request:* relays (decision 5, whole) and the viewer's
credential (decision 4, whole), their notes beside them. *The third:* the workspace hub's token
for its remote (decision 2's hub side, its note), which settled what a clone reads under `oidc`
(ADR-0068 decision 4, later change). *The fourth:* the hub published as `api.<site>` with the
health routes and the compose guard (decision 7's note of this day). What remains of this record
is the desktop program's own sign-in (decision 2), which comes with the program. Amos accepted the session's recommendations for the five choices the notes had left open:
`jose` with its remote key set, the key set kept per process by its address and read from the
issuer's own metadata; the settings read in `config.ts` on every request like every other; a
token source the host supplies for the workspace hub; a service told from a person by the absence
of a `name` claim; and discovery's `identity` entry as decision 9's note has it.

> **Later change (2026-11-12; noted here 2026-12-12, the review of 2026-12-08, G6-12):** a service is
> told from a person by `ARMATURE_OIDC_SERVICES`, which lists its client, and no longer by the absence
> of `name` alone (decision 4, note of 2026-11-12).

**Note 2026-10-30:** a prerequisite of the workspace hub (ADR-0065). Decision 7 is built first;
decisions 3, 6 and 8, with the client's `agent` option, before the workspace hub's push; the rest
(decisions 1, 2, 4, 5 and 9) before its release (`docs/workspace-hub-plan.md` §14).

**Note 2026-10-30, decided:** an agent's own work reaches a remote only through a workspace hub's
push, acting for the workspace's owner; a service credential alone grants reads (decision 10, with
the reasons and what would reopen it). The MCP server's remote mode is therefore read-only
(`docs/mcp-server-plan.md` §13, question 13). A relay (decision 5) is unaffected: it writes a
person's own earlier work with the person as author.

Written with ADR-0068 (authorization), which says what a resolved identity may do; this record
says how the identity is established and what the hub records about it. The trigger is What's
Next item 3 in `.claude/SESSION.md`: a writing client that runs somewhere other than the hub's
server (Quiver on a second machine, the MCP server's remote mode, the Storyline bridge on a
designer's Windows PC, and a workspace hub's push, ADR-0065). Adopts the delegation half of
research candidate 0025 (`docs/research/adr-candidates.md`: an `On-behalf-of:` trailer, after W3C
PROV-O's `actedOnBehalfOf`). On acceptance it would amend or annotate:

- **ADR-0032 decision 1**, whose `oidc` resolver it specifies, and whose `header` resolver it
  bounds (decisions 6 and 7 below).
- **ADR-0032 decision 7**, where "acting on someone's behalf is not modelled": it becomes
  modelled (decision 3).
- **ADR-0025 decision 2**, which reserves trailers and defines none: decision 5 defines the first
  ones the hub writes itself.
- **ADR-0059 decisions 4 and 6**, whose discovery document gains the issuer and the headers a
  client sends (decision 9).
- *Added 2026-10-30 by the alignment review:* **ADR-0015**, whose "Armature does not manage
  passwords, sessions, or tokens" becomes "issues none and verifies tokens" (decision 1).
- **ADR-0065 decision 7**, whose refusal of agent writes this replaces, with ADR-0068.

**Recommended ahead of acceptance (2026-10-29):** decision 7, the `Host` and `Origin` checks,
built on its own before the rest of this record. It closes an exposure that exists today on any
machine running a hub beside a browser, it changes nothing a client sends (Quiver, the viewer and
the scripts send no `Origin`, and call the hub by a name the check allows), and it depends on no
other decision here. Because it adds `ARMATURE_ALLOWED_HOSTS` to the compose file, its pull
request gets the fresh-VM rehearsal CLAUDE.md requires of a change to how an instance runs.

> **Note (2026-11-12):** ADR-0070 is accepted, not yet built. Decision 4's service, which reads
> and never writes, may post a check run, which is not a write to the graph; a run counts toward a
> requirement only when its reporter is the agent the requirement names (ADR-0070 decision 4), so
> decision 10 is not engaged. Decision 6's hub-written trailers gain `Armature-Check` and
> `Armature-Check-Override`, refused from clients (ADR-0070 decision 7).

> **Note (2026-12-11), from the review of 2026-12-08 (G6-06, G6-08, G6-32):** the note of 2026-11-05
> says what remains of this record is the desktop program's own sign-in, and decision 2's note that the
> program does not exist yet. The sign-in, the code flow with PKCE and the keychain, was built in the
> program on 2026-11-07 (`app/lib/desktop/signIn.ts`; ADR-0069, decision 4's note of that day),
> rehearsed against Keycloak on 2026-11-08 and released in `desktop-v0.1.0` on 2026-11-11; the notes
> of 2026-11-15 and 2026-11-16 under Verification are fixes to it. What is left unbuilt is decision 7's
> list of allowed web origins edited on a workspace hub: the program starts its hub with the list
> empty (`app/lib/desktop/core.ts`).
> Decision 6's promise that `docs/api.md` and `docs/research-path.md` will say which trailers the hub
> vouches for and which are claims is kept: both now do (`docs/api.md`, the write envelopes;
> `docs/research-path.md`, "What counts as a decision").

**Annotated by ADR-0072** (2026-11-20; noted 2026-12-11 after the review of 2026-12-08, G6-33):
decision 6's hub-written trailers gain a fifth, `Armature-Merge-Request: <id>`, written on a merge made
through a merge request and refused from clients with the others (ADR-0072 decision 5; `trailers.ts`).

**Annotates ADR-0028** (noted there 2026-12-11 after the review of 2026-12-08, G3-23): decision 4's plugin acting for
reviewers is, under `oidc`, a relay (decision 5). Its amendment of ADR-0032 also reaches that
record's decisions 2, 3 and 8, noted there the same day (G3-05).

**Annotated by ADR-0088** (2026-12-11, accepted): decisions 8 and 10, and the Verification's sentence on
the full export, each with a note; who may do what is ADR-0088's table.

**Choices open to overrule, closed** (2026-12-11, Amos, the review of 2026-12-08, step 7, G5-15 and
G6-27): every choice made in building that this record left open to overrule stands as built, and none
is overruled. Of its seventeen, eleven are confirmed, four were already settled (two by ADR-0088, two by the
vocabulary of ADR-0073), and two stand with a correction to the text: the note under decision 5's
note of 2026-11-05.

**Annotated by ADR-0092** (2026-12-12, accepted, not yet built): a person a service relays (decision 5) is
refused once their registration has ended, earlier work included. The notes under open question 3 and
in Consequences say the rest.

## Context

The hub resolves identity and never authenticates (ADR-0032 decision 1). Its one built resolver,
`header`, trusts whatever `Armature-User` a caller sends, so every deployment keeps the hub on
loopback or on a private network (`docs/deployment.md`, "Who can do what"). That holds while
every writing client runs beside the hub. It stops holding with the first writing client
elsewhere, and four are now planned.

**Agents.** An agent is an ordinary `User` whose `externalId` begins with `agent:`, registered by
a person, writing under its own id (ADR-0032 decision 7). Quiver built two (2026-10-28): its
drafter, `agent:quiver/drafter`, proposes items and parts, and its lint agent,
`agent:quiver/lint-1`, can record findings. Quiver pushes their commits by sending the agent's id
in `Armature-User` (`src/lib/sync/push.ts`), which works only because the header is trusted.
Nothing records which person the agent worked for, so two people's drafters are one `User` and
their work is indistinguishable. The MCP server plan writes notes and findings as an agent too
(`docs/mcp-server-plan.md`).

**Work delivered later.** CoQui queues a reviewer's decisions in an outbox that drains when no
reviewer is present. The decision is the reviewer's, and an `Attestation`'s `attestedBy` must be
the resolved identity (constraint 15), so the drain must write as the reviewer, not as a service.

**Who may name whom.** On any write the hub can verify only the caller's credential; whatever a
request says about anyone else is a claim. If any registered `User` could be named as a commit's
author, one credential could put a verdict or a finding in another person's name, which constraint
15 and ADR-0032 decision 4 exist to prevent. For an agent the risk is different: an agent has no
consent to violate, and naming the person it worked for is enough to keep the record honest
(discussed 2026-10-29).

**Browsers.** A hub on someone's own machine (a developer's `npm run start:hub`, a workspace hub)
shares the machine with a web browser, and a web page can send requests to `localhost`. The hub
has no CORS (cross-origin resource sharing) code, and every write carries the custom
`Armature-User` header, so a browser asks the hub's permission first and is refused: ordinary
cross-site writes are blocked today. DNS (Domain Name System) rebinding is not: a hostile page
points its own domain at `127.0.0.1`, the browser treats the hub as the page's own site, and no
permission is asked. The defense is to refuse requests whose `Host` header names anything the hub
does not expect. The hub does not check it. Inside the compose network the viewer and a client
beside the instance call the hub as `http://hub:3100` (`docker/docker-compose.yml`), so the names
it expects are configurable, not only `localhost`. Quiver calls the hub through Tauri's HTTP
plugin, outside the browser engine, so an origin rule does not touch it.

> **Later change (2026-10-30):** the last sentence is wrong. Tauri's HTTP plugin adds an `Origin`
> header to every request, its webview's origin (`tauri://localhost` on macOS and Linux, a
> loopback URL in development; `tauri-plugin-http` 2.8.3, `src/commands.rs`), unless built with
> its `unsafe-headers` feature, which Quiver does not use. Decision 7 therefore serves such
> origins (the note there).

## Decision

> **Rule in force (2026-12-12), decisions 1 and 4: whom a request resolves to under `oidc`, gathering
> the notes beneath them (the review of 2026-12-08, G6-12); it decides nothing new.** As built in
> `oidc.ts` and `identity.ts`. The first row that fits applies:
>
> | The request | Resolves to |
> |---|---|
> | carries no token | 401 `identity_required`; only `GET /discover` and the health probes are open |
> | carries a token the hub cannot verify | 401 `invalid_token` with a `reason`; 503 `issuer_unreachable` when the fault is the provider's |
> | carries a token whose client (`azp`, else `client_id`) `ARMATURE_OIDC_SERVICES` lists, and which has no `name` | the service's agent, `agent:<client id>`; 401 `unknown_user` until a person registers it |
> | carries any other token, and a `User` with its issuer and `sub` is registered | that person, whatever the admission list says |
> | the same, unregistered and not admitted | 403 `not_registered`; an administrator registers them |
> | the same, unregistered and admitted, with a `name` | that person, registered now |
> | the same, unregistered and admitted, without a `name` | 401 `unknown_user`, naming the missing claim |
>
> - **Admitted** means that `ARMATURE_OIDC_ADMIT` lists the token's issuer, or the domain of its
>   `email` where the token says `email_verified: true`. An empty list admits no one.
> - **A missing `name` alone never makes a token a service's.** Only the list does, and a listed
>   client's token that carries a `name` is a person's.
> - **A `User` registered without an issuer is no token's person.** `POST /users` under `oidc` gives a
>   person the hub's own issuer when none is named.
> - **Two headers beside a token.** `Armature-Agent` beside a person's token makes the agent the author,
>   acting for that person (decision 3). `Armature-User` is a relay's claim, for a service holding a
>   `Relay` grant (decision 5), and is refused beside a person's token.
> - **What each may then do** is ADR-0088's table. A service's own credential reads and posts check
>   runs, and writes nothing to the graph (decision 10).
>
> A workspace hub never runs `oidc`: it resolves its owner under `header`, and its host holds the token
> for the remote (decision 2).
>
> No longer in force: in decision 1, registration for any token that carries `name`; in decision 4's
> note of 2026-11-05 and in Status, a service told from a person by the absence of `name`; and in
> decision 8 and Consequences, writes by an agent named directly in `Armature-User` on a remote hub.

1. **The `oidc` resolver verifies a signed token.** A request carries `Authorization: Bearer
   <token>`, a JSON Web Token (JWT) the hub verifies with the `jose` library against the issuer's
   published keys (its JWKS, JSON Web Key Set), checking `iss`, `aud`, `exp` and `nbf` against
   `ARMATURE_OIDC_ISSUER` and `ARMATURE_OIDC_AUDIENCE`, and the algorithm against an allow-list
   (`RS256`, `ES256`, `EdDSA`). A person's token resolves by `sub` as the `externalId`; first
   encounter registers a `User` when the token carries `name` (ADR-0032 decision 3, already
   built). One issuer per instance. Under `oidc` every request needs a token, reads included; a
   service that only reads, such as the viewer, holds its own (decision 4). The one exception is
   `GET /discover`, which stays open as it is today (ADR-0059): it says how to authenticate, so a
   client must be able to read it before it can sign in.

   > **Later change (2026-10-30, decided):** two amendments. **Admission.** First encounter
   > registers a person only when the token is admitted by `ARMATURE_OIDC_ADMIT`, a list of
   > issuers or of email domains matched against the token's `email` claim; a valid token from
   > anyone else is refused with 403 `not_registered` until an administrator registers them with
   > `POST /users` (ADR-0068 decision 4). A person already registered resolves whatever the list
   > says. Without the variable no one is admitted on first encounter, so a hub behind a
   > federated issuer such as CILogon admits no one it was not told to, and an instance that
   > wants its whole institution lists its domain. **The issuer.** A `User` registered under
   > `oidc` records the token's `iss` in a new Optional field, `issuer`, and resolution matches
   > `(issuer, sub)`; `externalId` stays the bare `sub`. A second issuer, or a change of
   > provider, then needs no migration. The field is added in ADR-0068's schema commit, which
   > already touches `User`. Open question 1 is resolved by this. Review B7 and H4
   > (`docs/armature-deep-review-2026-10-30.md`); `not_registered` is a name chosen without a
   > separate decision, open to overrule.
   >
   > **Note (2026-11-05), built** (`app/lib/api/oidc.ts`): `jose`'s `jwtVerify` against a remote
   > key set (`createRemoteJWKSet`), which caches the keys, refetches once when a token names a
   > key it lacks and at most every half minute, so a provider's rotation needs nothing of the
   > hub; the key set's address is read from the issuer's metadata
   > (`<issuer>/.well-known/openid-configuration`, OpenID Connect Discovery, the document's own
   > `issuer` checked against the one asked for) or from `ARMATURE_OIDC_JWKS_URL`, and both are
   > kept per process by address, since the configuration is rebuilt per request (`config.ts`).
   > `ARMATURE_OIDC_ISSUER`, `ARMATURE_OIDC_AUDIENCE`, `ARMATURE_OIDC_ADMIT` and the two optional
   > settings are read in `config.ts` with every other, so an administrator widens admission
   > without a restart; an entry of the admission list is an issuer when it contains `://`, else
   > an email domain, and a domain admits only a token whose `email` the provider does not mark
   > unverified (`email_verified: false`). Every request but `GET /discover` resolves its token
   > before any route runs (`requireIdentity`), and the resolved identity is kept on the request.
   > A refused token is 401 `invalid_token` with `reason` (`expired`, `audience`, `issuer`,
   > `signature`, `algorithm`, `unknown_key`, `not_yet_valid`, `malformed`), and no token is 401
   > `identity_required`, both with `WWW-Authenticate: Bearer` (RFC 6750). A token's `sub` is the
   > `externalId` and a `User` is matched by `(issuer, sub)` strictly: one registered without an
   > `issuer`, as the seed's are, is never a token's subject, so under `oidc` the first
   > administrator is registered by the operator's `put` or `POST /users` naming the issuer, which
   > that route now accepts. A workspace hub refuses `ARMATURE_IDENTITY=oidc` at start: it resolves
   > its owner from the trusted header and signs in to its remote from its host (decision 2).
   > Until relays are built, `Armature-User` beside a token is 403 `forbidden` with `reason:
   > relay`, never ignored, so a client still sending its old header cannot believe it wrote as
   > that person. The contract test signs tokens with a key it generates and hands the hub the
   > matching key set on its configuration (`oidc.keys`), so no issuer is reached; the metadata
   > read is tested with a stub fetch. Names chosen without a separate decision, open to overrule:
   > `invalid_token` and its reasons, 503 `issuer_unreachable`, `ARMATURE_OIDC_CLIENT_ID` and
   > `ARMATURE_OIDC_JWKS_URL`, `HubConfig.oidc` and `oidc.keys`.

   > **Note (2026-11-12), from the code review of 2026-11-09** (its A1, A4, A5 and A6, with its D2
   > decided by Amos that day as recommended): four changes to this decision as built.
   > **A verified email.** A domain entry of `ARMATURE_OIDC_ADMIT` admits only a token whose
   > `email_verified` claim is `true`. Until now only an explicit `false` was refused, so a provider
   > that leaves the claim out, or lets a person write their own address, admitted anyone who wrote
   > one at an admitted domain. Such a provider is listed as an issuer instead, the entry for a
   > provider that vouches for all its people. **The issuer's outage.** A key set that answers an
   > error, or something that is no key set, and metadata that cannot be read are 503
   > `issuer_unreachable`, as this decision's note of 2026-11-05 promised; they had been 401
   > `invalid_token` with `reason: malformed` and a 500. The token's own faults are named one by
   > one (`reasonOf` in `oidc.ts`), anything else `jose` raises is the issuer's, and a token that
   > marks a header parameter critical is `malformed` before any key is read, since `jose` reports
   > it with the class it uses for a key it cannot read. **Plain http.** `ARMATURE_OIDC_ISSUER`,
   > `ARMATURE_OIDC_JWKS_URL` and `ARMATURE_PUBLIC_URL` are refused at start as `http://` on a host
   > that is not loopback, unless `ARMATURE_REHEARSAL=1` says the instance is a rehearsal; the
   > compose file's guard refuses `ARMATURE_API_SCHEME=http` under `oidc` by the same setting; and
   > an issuer reached by `https` whose metadata names an `http` key set is refused. **The default
   > issuer.** Under `oidc`, `POST /users` gives a person registered without `issuer` the hub's
   > own, since an instance has one issuer: such a person was matched by no token, and their first
   > admitted sign-in registered a second `User` with the same `externalId`. An issuer named is
   > kept, an agent has none, and a hub under `header` adds nothing. No request or answer changes
   > shape, and 503 is the status the contract already named; the changes of this date are client
   > revision 2026-11-12 all the same (Amos), since a service acts on decision 4's note
   > (`docs/client-changes.md`). Names chosen without a separate decision, open to overrule:
   > `ARMATURE_REHEARSAL`.

   > **Note (2026-11-16), from the code review of 2026-11-09** (its A7 and A8): a token's `exp`,
   > `nbf` and `iat` are read with thirty seconds of tolerance (`CLOCK_TOLERANCE_SECONDS`). `jose`
   > allows none by default, so a hub a few seconds behind its provider refused a token just issued
   > as `not_yet_valid`, and one ahead ended a token early; thirty seconds is under any access
   > token's lifetime. And `GET /health/ready`, open without a token by decision 7's note, keeps
   > its answer for two seconds per hub, so a caller with no credential costs the store one read
   > per period rather than one per request. `oidc.test.ts`, `health.test.ts`.

2. **A native client signs in as the person.** The workspace hub, Quiver and the Storyline bridge
   use the authorization code flow with PKCE (Proof Key for Code Exchange) and a loopback redirect,
   the standard for native applications (RFC 8252), and keep the refresh token in the operating
   system's keychain, so a push after a week offline needs no new sign-in.

   > **Note (2026-11-05), built in part:** the hub's side of the workspace hub's sign-in
   > (`app/lib/api/workspace/remote.ts`; `workspaceToken.test.ts`, a remote under `oidc` with the
   > suite's own key). The sign-in itself, the code flow with PKCE and the keychain, belongs to
   > the desktop program, which does not exist yet; what the hub needs of it is a source of the
   > owner's current token, `hub.remoteToken`, which the host supplies on each call, so the hub
   > stays host-neutral and `app/server.ts` meanwhile takes `ARMATURE_REMOTE_TOKEN` as given (Amos,
   > 2026-11-05, on the session's recommendation over a static variable alone, which a token's
   > lifetime makes useless, and over the hub signing in itself, which would keep a refresh token
   > on disk in a container). With a token the remote client sends no `Armature-User`, since
   > beside a token that header is a relay's claim (decision 5), and a forwarded read needs no
   > local identity, the token being the owner's. Whose token it is, the remote says: before a
   > workspace is made, pushed, brought in or delivered, `GET /users/me` on the remote must
   > resolve to the workspace's owner, else 403 `forbidden` with `reason: remote_identity`, so a
   > token left over from someone else's sign-in never writes as them; a remote under `oidc`
   > resolves the owner by `(issuer, sub)`, so the local `Armature-User` names the `sub`, and the
   > mirror of `main` carries the owner as the remote registered them. A workspace hub refuses
   > `ARMATURE_IDENTITY=oidc` for itself (decision 1's note). Building it found that a clone read
   > the remote's user list and the branch's full export, both kept under `oidc` for maintainers
   > of `main` and administrators (ADR-0068 decision 4, note), so a workspace owner holding only
   > their branch could not clone it; decided the same day (ADR-0068 decision 4, later change):
   > the full export to anyone with the users its records name, and the mirror of `main` the
   > owner and the agents, so the suite's owner holds no grant.
3. **An agent acting for a person writes under its own name, and the hub records the person.** A
   request carries the person's credential and `Armature-Agent: <agent externalId>`. The hub
   resolves the person, then the agent, which must be a registered agent `User` (any agent,
   whoever registered it); the agent is the commit's author and the `createdBy` of what it
   creates, and the hub appends `Armature-On-Behalf-Of: <person externalId>` to the commit
   message. Whether the person may do the write is decided for the person (ADR-0068). This is
   what tells two people's drafters apart: one agent `User` per tool is enough, since the trailer
   names the person.

   > **Later change (2026-10-30):** on a remote hub this request is made by a workspace hub's
   > push, which holds the owner's credential and replays the agent's local commits with
   > `Armature-Agent` (ADR-0065 decisions 5 and 7). A tool on a person's machine makes it to the
   > workspace hub, under `header`. Decision 10 says why a remote takes an agent's own work no
   > other way.

4. **A service authenticates as itself.** A program running with no person present, such as an
   importer or the viewer, holds its own credentials from the identity provider (the OAuth client
   credentials grant). The resolver maps such a token, which names a client rather than a person,
   to the agent `User` whose `externalId` is `agent:` followed by the token's client id; that
   `User` is registered by a person as any agent is.

   > **Note (2026-12-12):** the rule in force, which tokens are a service's included, is the table at the
   > head of Decision.

   > **Later change (2026-10-30):** a service credential grants reads. A write under it alone,
   > the service's own work with no person present, is refused with 403 `forbidden` (ADR-0068);
   > a service writes a person's earlier work only under a `Relay` grant (decision 5), and an
   > agent's own work reaches a remote only through a workspace hub (decision 10).
   >
   > **Note (2026-11-05), built in part:** the resolving half. A service's token is told from a
   > person's by the rule decision 1 already draws: a person's token carries `name`, which first
   > encounter registers with; a service's carries none and names its client in `azp` (what most
   > providers set) or `client_id` (RFC 9068's claim). Such a token resolves to the agent `User`
   > `agent:<client id>`, 401 `unknown_user` until a person registers it, and reads, decision 10's
   > refusal already standing for a write. The viewer holding such a credential, and
   > `@armature/client` taking a function that returns the current token, come with decision 7's
   > note (`api.<site>`); the client's `token` option itself is built.
   >
   > **Note (2026-11-05, later), built:** the viewer's credential (`app/lib/viewerToken.ts`,
   > its test with a stub issuer): `ARMATURE_HUB_TOKEN` sent as issued, or the client credentials
   > grant (RFC 6749 §4.4, the client authenticated by HTTP Basic) from `ARMATURE_HUB_CLIENT_ID`
   > and `ARMATURE_HUB_CLIENT_SECRET` at the token endpoint the issuer's metadata names, the
   > issuer read once from the hub's `GET /discover`; the token held and asked for again thirty
   > seconds before it expires, one request in flight at a time across the pages. Neither
   > variable set, the viewer sends no token, as under `header`; a client credential against a
   > hub that names no issuer is refused at the first read, since it can only be a mistake. The
   > compose file passes the variables through with `api.<site>` (decision 7's note), where the
   > rehearsal registers the viewer's agent and checks the provider sets the hub's audience.
   > *Later that day, from the rehearsal:* a token the hub refuses as `invalid_token` (the
   > provider's keys changed under a token the viewer still held) is forgotten and the request
   > sent once more with a new one (`retryingFetch`), where before the pages answered 500 until
   > it expired; and `ARMATURE_HUB_TOKEN_ENDPOINT` names the token endpoint when the issuer's
   > public name is not reachable from the viewer's container, as the hub's `ARMATURE_OIDC_JWKS_URL`
   > does for its keys.

   > **Note (2026-11-12), decided** (the code review of 2026-11-09, its A3 and D1; Amos, the
   > explicit list): the rule of the note of 2026-11-05, that a token without `name` naming a
   > client is that client's service, is replaced. `ARMATURE_OIDC_SERVICES` lists the client ids
   > that are services, and a token is a service's only when its client (`azp`, else `client_id`)
   > is listed *and* it carries no `name`; every other token is a person's, resolved by
   > `(issuer, sub)`. The old rule guessed from what a provider happens to send: several leave
   > `name` out of a person's access token by default, and every person signing in through one
   > client then resolved to `agent:<that client>`, with its `Relay` grant where it held one. Now
   > a person's token without a name is that person when an administrator has registered them, and
   > otherwise refused with a message that names the missing claim and the setting: 401
   > `unknown_user` when the token is admitted, 403 `not_registered` when it is not, which is where
   > a service left off the list arrives, having no email to admit it (found by the rehearsal). A
   > listed client's token that does carry a name is a person's too, the narrower reading, so
   > listing a client never makes the people who sign in through it into the service; a client
   > that holds a `Relay` grant should still offer no sign-in to people, since a provider that
   > omits `name` would make them it. The compose file defaults the list to the viewer's
   > `ARMATURE_HUB_CLIENT_ID`; a relay's client is added by its administrator. The alternatives
   > declined: keeping the `name` rule with a clearer refusal, still a guess; a configurable claim
   > (`gty`, `idtyp`), which fits each provider and fails silently when misnamed. Nothing is
   > published in `GET /discover`. Open to overrule: the name of the setting.

5. **A service may relay a person's earlier work only if it holds a relay grant.** A service whose
   agent `User` holds an active `Relay` grant (ADR-0068) may send `Armature-User: <person>` with
   its own token; the person is the author, `createdBy` and, for an attestation, `attestedBy`,
   and the hub appends `Armature-Relayed-By: <agent externalId>`. It is the one case in which a
   name other than the caller's is written as an author, and it needs an administrator's grant,
   recorded on `main` with a reason. This replaces stored refresh tokens, which would put every
   reviewer's long-lived credential in a queue.

   > **Later change (2026-10-30, decided):** the grant names whom the service may speak for and
   > until when (`Grant.relayedUsers` and `Grant.expires`, ADR-0068 decision 2, note); a relayed
   > write naming anyone else, or after the expiry, is 403 `forbidden`. Review H1.
   >
   > **Note (2026-11-05), built** (`resolveRelay` in `identity.ts`, the branch check in
   > `authorization.ts`; `oidc.test.ts`): under `oidc` only, since a relay is a service's token
   > beside `Armature-User`. The token must be a service's (decision 4's rule), its agent must
   > hold an active `Relay` grant, and the grant must name the person (`relayedUsers`, or no one
   > in particular) and cover the branch (`branch`, or every branch), the branch judged at the
   > write where it is known; `expires` is already part of "active". The person is the resolved
   > identity itself, so `createdBy`, `attestedBy` (constraint 15) and the commit author are the
   > person's without any route changing, and `Armature-Relayed-By: <agent externalId>` goes
   > into the message as `Armature-On-Behalf-Of` does. Chosen while building, open to overrule: a
   > relay delivers documents only, never a branch, a merge, a grant or a registration, since
   > "earlier work" is records (403 `forbidden`, `reason: relay`); `Armature-Agent` beside a relay
   > is refused the same way, since a relay carries work already done and an agent acts now; the
   > person is looked up by the hub's issuer first and then as registered under `header`, so a
   > reviewer registered before the instance moved to `oidc` can still be relayed; every refusal
   > of a relay is the one code and reason with `relayed` naming the person, so a client treats
   > them alike. `GET /users/me` under a relay answers the person with `relayedBy`.

   > **Note (2026-12-11), closing a choice left open to overrule (the review of 2026-12-08, step 7):**
   > two of the choices above are stated otherwise than built, and Amos kept both as built. The person is
   > looked up by the hub's issuer first and then by the identifier alone, whatever provider registered
   > it, not only as registered under `header` (`resolveRelay` in `identity.ts`); one provider per
   > instance makes the difference moot for now (open question 1). And the refusals are not all one
   > answer: `Armature-Agent` beside a relay is 403 `forbidden` with `reason: relay` and no `relayed`, a
   > person the hub does not know is 401 `unknown_user`, and an agent named as the person is 400
   > `not_a_person`.

   > **Note (2026-11-12), from the code review of 2026-11-09** (its A2): a relay reads no registry.
   > `requirePermission` already refused a relayed request everything but a document write, but
   > the full export asked `mayListUsers`, which judged the person's grants alone, so a service
   > whose grant named an administrator, or named no one, received every `User` through
   > `GET /export?profile=full`. `mayListUsers` now answers no under a relay, and such an export
   > carries the users its records name, as for anyone who may not list (ADR-0068 decision 4,
   > note of 2026-11-05).

6. **The hub writes some trailers itself and refuses them from clients.** `Armature-On-Behalf-Of`
   and `Armature-Relayed-By` are written only by the hub; a request whose message already has a
   line beginning with either is refused with 400 `reserved_trailer`. Every other trailer is the
   caller's claim, recorded as sent: the workspace trailers of ADR-0065 decision 5, and
   `Co-Authored-By: <name>` for someone who contributed without signing in, such as a
   subject-matter expert dictating beside the designer. `docs/api.md` and `docs/research-path.md`
   will say which trailers the hub vouches for and which are claims, when the first trailer is
   built (the alignment review of 2026-10-30 found neither mentions trailers yet).

7. **Every hub checks `Host` and `Origin`.** A request whose `Host` is not `localhost`,
   `127.0.0.1` or `[::1]` (any port), or a name in `ARMATURE_ALLOWED_HOSTS`, is refused with 403
   `host_not_allowed`; the compose file sets `hub`. A request carrying an `Origin` header, which
   browsers send and other tools do not, is refused with 403 `origin_not_allowed` unless the
   origin is in `ARMATURE_ALLOWED_ORIGINS`, empty by default; the hub answers CORS only for
   origins on that list. Refusing on the server stops the write itself, not only the browser
   reading the answer. On a workspace hub the workspace manager edits the list, so a person can
   allow a web tool they use ("coqui.example.org wants to use your workspaces") and a page they
   did not allow cannot write as them. The checks run first, before identity is resolved, as
   middleware beside `negotiate` (ADR-0059), so a refused request reaches no route. This decision
   stands alone and is recommended to be built first (Status).

   > **Later change (2026-10-30, as built):** the origin rule refuses `null` and remote web
   > origins (`http` or `https` on a name that is not a loopback one) unless listed, and serves
   > the rest without CORS answers: loopback origins, which are pages served from this machine,
   > and non-web schemes such as `tauri://localhost`, a desktop shell, both local programs the
   > `header` resolver already trusts and neither forgeable by a web page. Names under
   > `.localhost` count as loopback for both checks (RFC 6761). A listed origin's responses carry
   > `Access-Control-Allow-Origin` and expose `ETag` and `Armature-Version`, refusals included;
   > its preflights answer 204. The setting is read on each request.
   >
   > **Later change (2026-10-30, decided):** on a workspace hub these checks are joined by a
   > per-launch secret on every write, and push is the desktop program's own action rather than
   > a route (ADR-0065 decision 7, note of the same day; review B6). A remote hub is published
   > under its own name beside the viewer's, `api.<site>`, proxied by Caddy only when the
   > instance runs the `oidc` resolver (the compose file refuses the pairing of a public proxy
   > with `header`), with that name in `ARMATURE_ALLOWED_HOSTS` and the viewer holding a service
   > credential (decision 4); the hub gains a cheap liveness route and a store-backed readiness
   > route, and the proxy sets body and time limits the deployment guide states. The connection
   > profile's public address (decision 9; plan §16, question 12) is this name. Review H5.
   >
   > **Note (2026-11-03):** the workspace hub's half is built: the per-launch secret on every
   > write and the action routes gated (ADR-0065 decision 7, note of 2026-11-03). `api.<site>`,
   > the viewer's service credential and the liveness and readiness routes wait for the `oidc`
   > resolver (decision 1), since the proxy is refused with `header`.
   >
   > **Note (2026-11-05), built:** the rest. The Caddyfile imports a snippet chosen by
   > `ARMATURE_IDENTITY` (`docker/caddy/`): under `oidc` the hub's site at `ARMATURE_API_HOST`
   > (`api.<site>` by default; `ARMATURE_API_SCHEME` `http` for a rehearsal), with a 10 MB body
   > limit, the hub's own cap, and 90 seconds for the hub's answer; under `header` nothing, so
   > the hub stays on the private network whatever the variable says. The compose file's guard
   > refuses `oidc` without its issuer and audience, and without a bare API host, since Caddy
   > would otherwise adapt the snippet to a catch-all proxy of the hub (found while building;
   > CI adapts the Caddyfile both ways and checks the hub's upstream appears only under `oidc`).
   > The API host is in the hub's `ARMATURE_ALLOWED_HOSTS`. Two health probes
   > (`app/lib/api/routes/health.ts`): `GET /health/live`, the process; `GET /health/ready`, the
   > store, 503 `not_ready` with `Retry-After` otherwise; both open without a token like
   > `GET /discover`, and the image's health check is `live`. The viewer's and a workspace hub's
   > credential variables pass through the compose file. Keycloak in a `rehearsal-oidc` profile,
   > never a deployment's provider, answers open question 2 for rehearsals (Amos, 2026-11-05, on
   > the session's recommendation over a hosted tenant and CILogon); `docs/deployment.md`, "An
   > instance under `oidc`", has the settings, the first administrator by the operator's `put`
   > with `issuer`, and the checks from outside. The fresh-VM rehearsal is recorded there too.
   >
   > **Note (2026-11-05, later), from the Droplet run** (`docs/deployment.md`, "An instance under
   > `oidc`", the Droplet paragraph): the hub's snippet compressed its responses (`encode zstd
   > gzip`, as the viewer's site does), and Caddy appends the encoding's name to a strong `ETag`
   > when it compresses, `"<commit>-gzip"`, on responses over its 512-byte minimum. A client that
   > accepts compression, as Node's `fetch` does, then holds an `ETag` that is not a commit, and
   > the first remote writing client showed it: a workspace hub's clone recorded `<commit>-gzip`
   > as its base and its push was 412 at the remote. The fresh-VM rehearsal's `curl` accepted no
   > encoding and its responses were small, so it never saw it. The snippet no longer compresses
   > the hub's responses, which pass the proxy with their `ETag` untouched; the viewer's site keeps
   > its `encode`. Verified on the Droplet after the change: a 132 KB export and a list read with
   > every encoding offered carried the bare commit, and a fresh workspace's push landed. A
   > deployment that puts the hub behind another proxy must check the same, as the guide says,
   > and a workspace hub now checks for itself: a base that is not a bare commit identifier is
   > refused at the clone, 502 `remote_error` with `reason: etag_altered`, before anything is
   > written (`remoteCommit` in `app/lib/api/workspace/remote.ts`), and status reads the remote's
   > head from the body rather than the `ETag`.

8. **`header` stays, bounded.** The `header` resolver remains the default for development, tests,
   a workspace hub's loopback and a private compose network, and reads `Armature-Agent` as
   `oidc` does. A hub under `header` refuses to start on an address other than loopback unless
   `ARMATURE_TRUST_NETWORK=1` says the network is the gate, as the compose file's private network
   is. A request naming an agent directly in `Armature-User`, Quiver's form today, is accepted
   under `header` with no `Armature-On-Behalf-Of`, until clients move; `docs/client-changes.md`
   records the move.

   > **Note (2026-12-11):** an agent named directly in `Armature-User` is refused every write on a remote hub
   > since 2026-11-01, under every resolver (decision 10 as built); ADR-0088 (accepted that day) holds the
   > rule, its item 4.

   > **Note (2026-10-30):** the hub image binds `0.0.0.0` by default (`docker/hub.Dockerfile`),
   > and CI's images job runs it with no environment, so when this decision is built the compose
   > file's `hub` service and that CI step set `ARMATURE_TRUST_NETWORK=1`, not the Dockerfile, so
   > that an image run anywhere else still refuses; the change to the compose file gets the
   > fresh-VM rehearsal (CLAUDE.md, Branches item 5).
   >
   > **Later change (2026-10-30, decided):** the compose file's one network becomes two: a store
   > network joined only by TerminusDB, the hub and the operator service, and a front network
   > joined by the hub, the viewer, Caddy and any client deployed beside the instance, which still
   > calls `http://hub:3100` and never reaches the store. The `public` profile refuses to start
   > while `TERMINUSDB_ADMIN_PASS` is unset, instead of defaulting to `admin`. Both change how an
   > instance runs and get the fresh-VM rehearsal; planned with step 2's compose profile
   > (workspace hub plan §14). Review H8.
   >
   > **Note (2026-11-01), built in part:** a hub under `header` refuses to listen on an address
   > other than loopback unless `ARMATURE_TRUST_NETWORK=1` (`bindRefusal` in `app/lib/hub.ts`,
   > checked by `app/server.ts`); the compose file's `hub` and `workspace` services and CI's image
   > check set it, the image does not, and CI checks that the image alone refuses. The two networks
   > are `armature` (the front, its name kept so a client beside an instance joins it unchanged) and
   > `armature-store`. The `public` profile's refusal is a one-shot `public-guard` service Caddy
   > waits on, refusing an unset password and `admin`: Compose evaluates `${VAR:?}` for every
   > profile, so a check in the file itself would stop the store-only default too, and a dependency
   > marked `required: false` only warns. Rehearsed on a fresh VM, an upgrade in place from the
   > earlier file included (`docs/deployment.md`, "A workspace hub on this machine"). `header`
   > reading `Armature-Agent` comes with decision 3, before the plan's step 3.

9. **Discovery says how to authenticate.** `GET /discover` names the resolver, the issuer and
   audience under `oidc`, and the headers a client may send (`Armature-Agent`, and
   `Armature-User` for a relay), in a top-level `identity` entry beside `versions`, `capabilities`
   and `schema` (ADR-0059 decision 6; the entry's name added 2026-10-30). `@armature/client` gains a `token` option and an `agent` option,
   and the change is a dated contract revision (ADR-0059). For native programs it also names the
   client id they sign in with, which with the issuer and audience is what the workspace hub's
   connection profile carries (`docs/workspace-hub-plan.md` §16, question 12).

   > **Note (2026-11-05), built:** `identity` on every hub's `GET /discover`: `resolver`;
   > `headers`, each header a client may send with what it names (`Armature-User: person`,
   > `Armature-Agent: agent` under `header`; `Authorization: bearer`, `Armature-Agent: agent`,
   > `Armature-User: relay` under `oidc`); and under `oidc` the `issuer`, the `audience` and the
   > `clientId` from `ARMATURE_OIDC_CLIENT_ID` when set. Nothing more: a client reads the issuer's
   > own metadata for its endpoints, and the admission list is the instance's, not published.
   > `@armature/client` has `token`, a string or a function returning the current one; `agent` it
   > had. Contract revision 2026-11-05 (`docs/client-changes.md`).

   > **Note (2026-11-06), built:** the connection profile this decision points at is `instance`, an
   > entry beside `identity` that does not repeat it: `name`, `api` and `program.releases`
   > (`docs/desktop-program-plan.md` §8; contract revision 2026-11-06). `api` is published only under
   > `oidc`, the only resolver under which a hub has a public name (decision 7, note).

10. **An agent's own work reaches a remote only through a workspace hub** (added 2026-10-30). A
    remote hub refuses a write whose author would be an agent unless it arrives as a workspace
    hub's push acting for the workspace's owner (decision 3's form, with the owner's credential),
    answering 403 `forbidden` otherwise; a service's own credential (decision 4) reads. Agents
    therefore write on a person's workspace hub, in that person's workspace, and their work
    enters shared history by that person's push and a maintainer's merge (ADR-0068 decision 4).

   > **Note (2026-12-11):** the hub takes decision 3's form, a person's credential with `Armature-Agent`, from
   > any caller, since it cannot tell a push from another tool; the push is the path Armature's own tools
   > take, not a further rule (ADR-0088, accepted that day, item 3).

    *Why.* Three reasons, in order of weight. First, the record: a remote can write
    `Armature-On-Behalf-Of` only when the person's credential is on the request, and a program
    running with no person present cannot carry one (the MCP specification forbids a server
    passing the assistant user's token through to another service; a scheduled job has no
    person at all), so an agent writing directly would be work with no one answerable for it.
    Second, the boundary: the workspace hub is where a person's work is made and reviewed before
    it is shared, and an agent's proposals belong beside the person's own drafts, visible to
    every tool on that machine and delivered by the person's push, not by a second path into the
    remote. Third, authority: ADR-0068 keeps `main` behind a maintainer's merge; an agent that
    could write straight to a remote would be one grant away from writing to `main`, where an
    agent confined to workspace hubs can never be.

    *What would reopen it.* A client that demonstrates a need for an agent to write to a remote
    with no workspace hub in its path, **and** a way for the hub to know whom the agent works for
    that it can verify rather than take as a claim. Two forms are imaginable: a token the
    identity provider issues to the agent that carries the person's identity as a verified claim
    (OAuth's token exchange, RFC 8693, is the standard shape), or a grant from the person naming
    the agent as acting for them, recorded on `main` like a `Relay` grant but with the agent as
    author and the person in the trailer. Either would be an amendment here and a new row in
    ADR-0068's table; the two-client test applies (Development Principle 6). A hosted assistant
    that only reads needs none of this and is served today under decision 4.

    > **Note (2026-11-01), built:** `authorization.ts`, before the grants are read, on every
    > operation a remote hub checks, branch creation included (`permission: "create"`), 403
    > `forbidden` with `credential` naming the agent; reads and `GET /users/me` stay open
    > (`authorization.test.ts`). The push's form is ADR-0065 decision 5's note of the same day.
    >
    > **Note (2026-11-13):** one operation passes this refusal, `report_check`: a service posts a
    > check run under its own credential, since a run is kept outside the graph and is no write
    > to it (ADR-0070 decision 4, built this day). Every write to the graph is refused as before.

## Alternatives considered

- **An authenticating proxy in front of the hub** (for example oauth2-proxy setting
  `Armature-User`). Usable as a deployment of the `header` resolver behind a trusted network, and
  not excluded. Not chosen as the mechanism: agents, relays and the on-behalf-of record need
  claims the hub itself sees and checks.
- **Static API keys per person.** Simpler for scripts. Rejected: the hub would issue and store
  secrets, which ADR-0015 leaves to the identity provider.
- **Stored refresh tokens for CoQui's outbox.** Rejected (sketched 2026-10-25): every reviewer's
  long-lived credential in a queue, where a relay grant names one service and can be revoked.
- **Any registered `User` may be named as an author.** Rejected: one credential could write
  verdicts and findings in another person's name, which constraint 15 prevents.
- **Only agents the caller registered may act for the caller.** Rejected (2026-10-29): it ties an
  agent's use to who happened to register it, an administrator's shared registration or a
  colleague's, and adds nothing the on-behalf-of record does not already give.
- **One agent `User` per person and tool** (`agent:quiver/drafter` for each person). Not needed:
  the trailer names the person, so one agent per tool keeps the registry small.
- **Mutual TLS (Transport Layer Security) between tools and the hub.** Rejected for now: a
  certificate per tool is heavier than a token, and no client has asked.
- **An agent writing to a remote directly, as the agent alone** (the MCP server plan's remote
  mode as first drafted). Rejected 2026-10-30 (decision 10): the remote cannot record whom the
  agent worked for, since no person's credential is on the request; the work would enter shared
  history outside any person's workspace; and an agent with a remote write path is one grant from
  `main`. A hosted assistant reads under decision 4 instead.

## Open questions

1. **Several issuers on one instance**, for a study that spans institutions: `externalId` as
   `sub` qualified by `iss`, which would need existing `User`s migrated. *Recommendation:* one
   issuer until a study needs two; CILogon, which federates research institutions behind one
   issuer, may make that rare. *Resolved 2026-10-30:* `User.issuer` from the start, resolution by
   `(issuer, sub)`, `externalId` unchanged (decision 1's note); still one issuer per instance.
2. **The provider for a hosted demonstration.** *Recommendation:* CILogon for institutional
   research logins; a hosted provider otherwise; the ADR names none, since any standard issuer
   works.

   > **Closed (2026-12-12, Amos):** none is named. A provider is chosen when an instance is set up,
   > against what the hub needs of one: the hub's audience in its access tokens, a native client on
   > any loopback port, `offline_access`, and a client for the viewer's client credentials grant
   > (`docs/deployment.md`, "An instance under `oidc`", step 1). CILogon and the hosted services have
   > not been checked against that list, so the recommendation above is not evidence that one fits.
3. **Revocation.** A token is valid until it expires; short lifetimes (minutes) with refresh are
   the usual answer, and a revoked person's refresh fails at the provider. *Recommendation:*
   rely on the provider; no hub-side deny list until one is needed.

   > **Closed (2026-12-12, Amos):** as recommended; the hub relies on the provider and keeps no list
   > of its own. What that leaves open is stated here so that it is known. `ARMATURE_OIDC_ADMIT` is
   > asked only at a person's first encounter: a registered person is found before it is looked at
   > (`identity.ts`). So someone who leaves a project and keeps the institution's login can, with
   > every grant revoked, still read and export the design and create branches of their own, none of
   > which needs a grant (ADR-0088). Deleting their `User` does not help: the store refuses while a
   > record names it, and an admitted person is registered again on the next request. **Condition:**
   > before an instance with real sign-in holds a project's work to keep, a way to end a person's
   > registration is designed. *Later the same day:* it is step 2 of `docs/browser-repair-plan.md`
   > (§3.3, §6), and gets a decision record of its own. *Designed later that day:* ADR-0092 (accepted, not
   > yet built), by which an administrator ends a registration and the hub refuses the person everything.

## Verification

None yet. Before acceptance: a contract test with a signing key and a JWKS fixture served
in-process (a valid token, a wrong audience, an expired token, a disallowed algorithm); a test
that a request with `Host: attacker.example` and one with an unlisted `Origin` are refused before
any route runs; a test that `Armature-On-Behalf-Of` in a client's message is refused and the
hub's own trailer is returned byte for byte by the history route; and a rehearsal of the compose
file with `ARMATURE_ALLOWED_HOSTS` on a fresh VM (CLAUDE.md, Branches item 5), since it changes
how an instance runs.

> **Note (2026-10-30):** accepted the same day with decision 7's part of this done and the rest
> to come. Done: `app/lib/api/boundary.test.ts` refuses `Host: attacker.example` and an unlisted
> `Origin` before any route runs, and the compose change was rehearsed on a fresh Lima VM (PR #72);
> platform check AJ shows a message with trailers round trips byte for byte through the store,
> which the trailer test will build on. "Before acceptance" above reads as "before the build":
> the JWKS tests with decision 1 and the refused-trailer test with decision 6, in the workspace
> hub plan's §14 order.
>
> **Note (2026-11-15), on decision 2:** the program's sign-in, as the code review of 2026-11-09
> asked (C4, C7, C9). The program signs in only at an issuer reached over `https`, or on
> loopback, and holds the issuer's two endpoints to the same, 400 `insecure_issuer`; an
> endpoint on another origin than the issuer's stays allowed. A token post follows no redirect
> and every request to the issuer ends within fifteen seconds. Only an OAuth error answer (400
> or 401 with `error`) is the provider's refusal and signs the person out; a 5xx or a 429 is
> 503 `issuer_unreachable` and any other answer 502 `issuer_error`, and neither removes the
> kept token.

> **Note (2026-11-16), on decisions 2 and 4** (the code review of 2026-11-09, its C15, C18, V1 and
> V2): a workspace hub whose remote refuses its token as `invalid_token` asks its host for a new
> one and sends the request once more (`HubConfig.forgetRemoteToken`, the desktop core's
> credential), as the viewer has since 2026-11-05; before, the program sent the refused token until
> thirty seconds before its expiry. A sign-out posts the refresh token to the provider's
> `revocation_endpoint` where its metadata names one over `https` (RFC 7009), best effort and not
> waited for: the token was forgotten here and stayed valid there. The viewer's requests to the
> hub's discovery, the issuer's metadata and its token endpoint each end within fifteen seconds;
> it refuses metadata that describes another issuer than the one the hub names, before its client
> secret is sent; and of several requests refused together only the first asks for a new token.
> **Not built, V1's main fix:** the viewer still learns the issuer from the hub's `GET /discover`
> and takes `http` for it. Giving the viewer `ARMATURE_OIDC_ISSUER` and the hub's `https` rule
> changes `docker/docker-compose.yml` (the variable and `ARMATURE_REHEARSAL` passed to the
> viewer), which needs its rehearsal under `oidc` before it merges.

> **Note (2026-11-22), on decision 4** (the code review of 2026-11-09, V1's main fix): the viewer
> asks for its token only at the issuer its own `ARMATURE_OIDC_ISSUER` names, the hub's setting,
> which the compose file now passes to it with `ARMATURE_REHEARSAL`; with the client credentials
> and no endpoint given, a viewer without it refuses before reading anything. It still reads
> `GET /discover` once, as a consistency check: a hub under `header`, or one naming another issuer,
> is refused with both names before the metadata is read, so a hub can stop the viewer but no
> longer chooses where its client secret goes. The issuer, the token endpoint its metadata names
> and `ARMATURE_HUB_TOKEN_ENDPOINT` are `https`, or plain `http` on loopback or under
> `ARMATURE_REHEARSAL=1`, the hub's own rule for its issuer, and an `https` issuer may not name an
> `http` token endpoint (`app/lib/viewerToken.ts`).

> **Note (2026-11-05):** the signing-key tests are `app/lib/api/oidc.test.ts`, over a scratch
> database since first encounters register on `main`: a valid token registers an admitted person
> with the issuer and resolves them by `(issuer, sub)` after; a token not admitted is 403
> `not_registered` and registers nothing, an unverified email and a token with no name likewise; a
> person registered ahead with the issuer resolves with their grants; a service's token resolves to
> its agent, reads, and is refused a write; the expired, wrong-audience, wrong-issuer, wrong-key,
> unknown-key, HS256 and malformed tokens are each 401 `invalid_token` with their reason and the
> challenge; no token is 401 on every read but `/discover`; `Armature-User` beside a token is
> refused and `Armature-Agent` beside one writes as under `header`; the user list and the full
> export are refused to a person without the grant and served to an administrator, the default
> export pseudonymous. The issuer's metadata read is tested with a stub fetch (one read kept, a
> foreign issuer's document refused, a failed read forgotten), and `configFromEnv`'s parsing of the
> five settings in the same file. An issuer in a container for a fresh-VM rehearsal comes with
> decision 7's note, since the compose file does not change here.

> **Note (2026-12-11):** the full export is no longer refused to a person without the grant: since the later
> change of 2026-11-05 to ADR-0068 decision 4 it is served to anyone who may read, every `User` only to
> whoever may list the registry (ADR-0088, item 6).

## Consequences

- A writing client can run anywhere, and the hub can be reached beyond its server once
  authorization (ADR-0068) is in place.
- Agent work records the person it was done for, so a study reading process data
  (`docs/research-path.md`) gains the distinction PROV-O draws between who did something and on
  whose behalf. The hub itself offers no list of commits filtered by author or by the trailer:
  ADR-0021's refusal of person-scoped enumeration holds for commit messages as for documents, and
  the trailer is read in an export or a history the reader already holds (reworded 2026-10-30;
  it first said "a read of commit messages").
- A relayed write is visible as relayed, and only services an administrator named can make one.
- Quiver changes how it pushes agent commits (`Armature-Agent` with the person's credential); the
  old form keeps working under `header` until it moves.
  > **Later change (2026-11-01; noted 2026-12-12, the review of 2026-12-08, G6-12):** the old form, an
  > agent named directly in `Armature-User`, still reads, and has been refused every write on a remote
  > hub since that date, under every resolver (decision 10; ADR-0088, item 4).
- Every hub refuses unexpected `Host` and `Origin` values, which also closes the DNS rebinding
  route on a developer's machine running the hub today.
- The viewer needs its own credentials once its hub runs under `oidc`; its readers still sign in
  to nothing.
  > **Later change (2026-12-12):** so anyone who can reach its address reads the design. ADR-0092 decision
  > 8 (accepted, not yet built) leaves the viewer unpublished unless the instance sets
  > `ARMATURE_VIEWER_PUBLIC=1`.
