# Armature

Armature is graph-based infrastructure for learning engineering. It provides an open schema and API that preserves design rationale in the relationships between instructional artifacts: objectives, assessments, activities, modules.

The core insight: current instructional design tools capture *what was built* but not *why design decisions were made* or *how artifacts connect to each other*. Armature treats the artifact graph as a first-class data structure, making design decisions inspectable, queryable and reusable.

**The Git analogy:** Git did not replace text editors; it added a relational layer underneath them that made the history and provenance of changes visible. Armature does the same for instructional design tools.

This file is the rules and the map for AI-assisted development on Armature, read with the shared practice it imports. Human readers start with `docs/how-armature-works.md`.

Abbreviations: ADR (Architecture Decision Record), API, CI, WOQL (TerminusDB's query language), OIDC (OpenID Connect).

## Where this repo's instructions live

- **Shared rules** for every Armature repo: imported at the end of this section, from `armature-practice` (private).
- **Issues:** the `github-issues` skill, one personal link in `~/.claude/skills/` made by `armature-practice/scripts/link-skill.sh`.
- **State and log:** `.claude/SESSION.md` and `.claude/history/`, a file per session (`HISTORY.md` the archive to 2026-12-18), kept as the shared rules' Sessions section says; the close is `armature-practice/claude/update-session.md`.
- **Tooling facts** about this Mac, `git`, `gh`, auto mode and Claude Code: `armature-practice/claude/tooling.md`, read before scripting `git`, `gh` or shell work.
- **If `~/Dev/armature-practice` is missing** on this machine, the imports and the close load nothing and say nothing: say so before any work.
- **This repo's own facts:** the rest of this file. Where it disagrees with the shared rules, this file wins here and the disagreement goes to Amos.
- **Armature's other instruction files:** `.claude/rules/api.md`, the API constraints, path-scoped (The Schema says when it loads); `.claude/skills/terminusdb/`, the store's skill; `.claude/prompts/commit-message-guide.md`, Armature's commit types, scopes and examples beside the shared guide; `.claude/PROJECT_CONTEXT.md`, the problem, the audiences and the reference clients. Armature serves the hub and calls none, so it does not import `hub-client.md`.

@~/Dev/armature-practice/claude/practice.md

## The repo

`mossglenn/armature` on GitHub, public, MIT, cloned at `~/Dev/armature`. Its decisions are the ADRs in `schema/docs/adr/` (`README.md` there is the index with every status; "ADRs to read first", below); its roadmap is `docs/development-plan.md`, whose §6 holds the open questions. Read at the start besides `SESSION.md`: `.claude/PROJECT_CONTEXT.md`.

## Repository map

One line per entry: what it is and where its rules are. The code's own comments and the documents hold the rest.

```
schema/schema.json         # The schema, single source of truth; its @documentation is authoritative
schema/docs/adr/           # The ADRs; README.md is the index with every status
docker/                    # docker-compose.yml, Caddyfile (+ caddy/<resolver>.caddy), hub.Dockerfile, viewer.Dockerfile, operator-entrypoint.sh, rehearsal/ (Keycloak's realm); docs/deployment.md explains them
.github/workflows/ci.yml   # Lint, typecheck, drift check, context budgets, the vocabulary, the hub bundle; the contract suite in three shards, each its own store container; the client install check; the browser test; both images; the file store's suites on Windows; documents alone run the first only (its header says which)
.github/ISSUE_TEMPLATE/, SECURITY.md  # Copied from armature-practice's templates/; its scripts/check-sync.sh reports drift
package.json               # The npm workspace root: app and packages/*
orca.yaml, .worktreeinclude  # Orca's worktree defaults, a plain git project: `scripts/worktree-setup.sh` gives a worktree
                             #   its ports and env, its database on `--database`, the password from the keychain and never in a file
packages/types/            # @armatureproject/types, GENERATED src/ (types.ts, schemas.ts); do not edit
packages/client/           # @armatureproject/client, every route as a typed function; takes a fetch; install-check/ is CI's consumer test
packages/vocabulary/       # @armatureproject/vocabulary: vocabulary.json (terms, reserved and avoided words), findAvoided, isReserved; held to docs/naming-vocabulary.md by check:vocabulary
scripts/                   # Outside the workspace: generate-types.js, generate-schema-appendix.js, load_schema.js (--clear-instances, --recreate),
                           #   seed_data.js (five commits; its header says what each adds), platform_checks.js (lettered probes; its header lists them), check_context_size.js, check_vocabulary.js
app/server.ts              # The hub's entry (.env.local, PORT, HOST loopback by default); what build:hub bundles
app/operator.ts            # The operator tools' command line: check, delete, put (ADR-0062); bundled, shipped in the hub image
app/desktop.ts             # The desktop program's core (ADR-0069): a workspace hub's host driven by JSON lines on stdin and stdout; build:desktop; its own command-line driver
desktop/                   # The shell (Tauri 2; ADR-0069), outside the npm workspace with its own lockfile: src-tauri/ (Rust: core.rs the sidecar's life, relay.rs what a page may ask, keychain.rs, tray.rs), src/ (the eight pages, through lib/backend.ts, a fake core in a browser), e2e/ (Playwright against the fake core), desktop.yml in CI, desktop-release.yml on a `desktop-v*` tag; desktop/README.md
app/app/                   # The viewer: page.tsx (the public start page), (design)/: modules/, coverage/, graph/ (the Design Graph, Focus page, Walkthrough; docs/graph-view-plan.md), history/
app/e2e/                   # The browser smoke tests (Playwright): graph.spec.ts, start.spec.ts; CI's viewer job
app/lib/viewer.ts          # The viewer's client of the hub (ARMATURE_HUB_URL; viewerToken.ts its credential under oidc); hub.ts starts the API on a port; envLocal.ts reads .env.local; workspaceFolder.ts is the host side of a workspace hub's folder (records, store files, the lock)
app/lib/graph/             # The Design Graph's pure modules (no React, no DOM), each tested; stages.ts is the visual language as data
app/lib/desktop/           # The desktop core's modules, each named in desktop/README.md ("The core"): core.ts the requests, tools.ts the Tools list
app/lib/operator/          # repair.ts (every repair a marked commit through a transient branch); check runs api/violations.ts, the engine over a whole branch
app/lib/api/               # The Armature API, the Hono app (app.ts, basePath /api/v1; never imports from next)
  config.ts, role.ts       #   HubConfig per request (createApp, storeFor), the only env reader; remote_only
  boundary.ts, version.ts  #   Then: Host and Origin checks (ADR-0067 d7); then negotiate: REVISIONS mirrors docs/client-changes.md, every route under a CAPABILITY (ADR-0059)
  store.ts                 #   The store adapter: the ONLY module that talks to TerminusDB; routes reach it by storeFor; a dropped read resent once, a write never
  queue.ts, notifier.ts    #   KeyedQueue, behind Store.exclusive, the per-branch write queue (ADR-0025 d7); what wakes the feed's held requests, called where that queue's work ends
  identity.ts, oidc.ts, write.ts  # The resolver → a User on main (ADR-0032), Armature-Agent → the agent as author; the bearer token verified (ADR-0067 d1); the one write pipeline: shape → attestedBy → 409 → createdBy and asOf → invariants → one commit, the hub's trailer appended
  authorization.ts, grants.ts, registrations.ts, trailers.ts  # Who may (ADR-0068 decision 4's table, 403); the hub's own grant writes and reads; whose registration is ended; the hub-written trailers, refused from clients
  workspaces.ts            #   The remote's Workspace and MergeRequest records and the link check (ADR-0072)
  http.ts, classes.ts, fragments.ts, errors.ts, memo.ts, kept.ts  # Conventions (?branch=|?ref=, ETag/If-Match); the class maps; parts by fragmentId; ApiError; reads kept by commit; an open route's answer kept 2 s
  invariants/              #   The engine; index.ts maps each constraint number to its module
  intelligence/            #   coverage.ts (ADR-0029, computed on read), graph.ts (reads at one ref; lists kept by commit), paths.ts (the path read's grammar and walk, ADR-0074)
  export/                  #   exporter.ts (slices, profiles, schema normalization), slices.json (a study's slice is an entry here)
  checks.ts, events.ts     #   Check runs in memory, one store per app, and paramsHash over a canonical form (ADR-0070 d3); the event feed derived from the logs, its cursor of branch heads (d2); the gates' verdicts and trailers and the personal requirements of checks.json (d6 to d8; the merge gate is in routes/branches.ts, the push gate in workspace/push.ts)
  routes/                  #   documents, branches, workspaces, mergeRequests, users, checks, events, intelligence, export, discover, workspace; docs/api.md is their reference
  filestore/               #   The file-backed store (ADR-0066): store.ts (one folder per branch: head.json, commits/<id>.json; the state at a commit replayed and kept in memory), ids.ts (Hash ids by check AI's formula from the store's own schema; Random and nested ids), patch.ts (TerminusDB's JSON patch, emitted and applied), files.ts (StoreFiles, what it asks of a folder; memory for tests), contract.test.ts (both stores on the seed, every read alike)
  workspace/               #   A workspace hub's clone (the one route-side use of the operator methods), its records (workspace.json, push.json, snapshots.json, log.json), its remote client, links.ts and requests.ts (its side of the link and of its merge request; ADR-0072), commits.ts (the local commits against the table), push.ts (replay, the commit table, recovery from the remote's log), merged.ts (a merge written here, a bring-in that did not finish settled from `bringingIn`), split.ts (the split rule), bringIn.ts (the remote's merges of main, the second use of the operator methods), snapshots.ts (the remote's state at each older asOf as an at.<commit> branch, the kept log; the third use) and store.ts (the Store on a workspace hub: remote commit identifiers resolved through the records, the snapshots and the remote)
  *.test.ts                #   The contract suite over app.request(): write (every constraint failing and passing), intelligence (both narratives), client, store, boundary, ...
app/vitest.config.mts      # '@' alias; reads .env.local; files run one at a time
docs/                      # how-armature-works.md (the explainer), desktop-program.md (the program's guide), install-desktop.md (its download page), api.md (the reference), schema-guide.md (for tool authors), client-changes.md (the revision list), naming-vocabulary.md (the reasoning behind the vocabulary's names),
                           #   SCHEMA_APPENDIX.md (GENERATED), development-plan.md (§2 clients, §6 questions, §9 platform facts), deployment.md, research-path.md,
                           #   the plans (browser-repair, workspace-hub, desktop-program, graph-view, storyline-bridge, datashop-bridge, knowledge-components, lint, crosswalk, context-files, roadmap), the stubs of tools in their own repos (mcp-server, ledger, a4l-bridge), visual-language.md, demo-coverage.md,
                           #   the kept records with banners (armature-asks-from-Coqui.md, armature-deep-review-2026-10-30.md, armature-code-review-2026-11-09.md, demo-api.md RETIRED),
                           #   positionpaper/, research/, figures/, vendor/terminusdb/ (GENERATED; _all/ gitignored)
.claude/                   # CLAUDE.md (this file), PROJECT_CONTEXT.md, SESSION.md (the state), history/ (the log, read on demand),
                           #   settings.json (the start check, `scripts/session-preflight.sh`),
                           #   prompts/commit-message-guide.md (Armature's commit types, scopes and examples), rules/api.md (the API constraints, path-scoped), skills/terminusdb/
```

## Build and test

An npm workspace (the root `package.json`: `app` and `packages/*`); `scripts/` and `desktop/` are outside it, each with its own lockfile. Node 22 in CI; later versions work. `npm ci` at the root installs the app and the packages.

The checks a plan's steps can name: `npm run check:types` (the generated types against the schema), `npm run check:context` (the budgets, under Sessions), `npm run check:vocabulary`, `npm run lint` and `npm run typecheck` from the root; `npm test` in `app/`, or one named test file; `npm run test:e2e` in `app/` after `build:hub` and `build`; a platform check's letter (`scripts/platform_checks.js`). No formatter is configured, so none is ever run: `tsc` and `eslint` in `app/` check the code, and `desktop/` has no ESLint (its checks are `desktop/README.md`'s).

`npm test` in `app/` runs Vitest. The tests under `app/lib/api/` are the contract suite: they call the Hono app in-process against the TerminusDB container, which must be up with the seed loaded (an Orca worktree's own: `bash scripts/worktree-setup.sh --database`). How they run (one file at a time, CI's three shards) and why a local `main` drifts from the seed are `app/README.md` § Tests. The Design Graph's modules are tested on a fixture and the seed; the pages in a browser by `app/e2e/graph.spec.ts` (`npm run test:e2e` after `build:hub` and `build`; CI's `viewer` job). The seed is a fixture the tests read (Module 1's sequences 1 and 2 are taken, so a test placing content there meets constraint 3; who holds grants is under Identity). `authorization.test.ts` runs over a scratch database (its header says why), and every suite deletes its branches through the operator's `deleteScratchBranch`.

To learn how the packages behave for a client, install them the way that client does, in a scratch project on its stack, rather than reasoning about it; CI's `client` job does so for CoQui's tools (`packages/client/install-check/`).

**TerminusDB.** Questions about what the store does are answered from the vendored docs in `docs/vendor/terminusdb/`, following the `terminusdb` skill. The installed client source under `scripts/node_modules/terminusdb` is authoritative for client behavior; the running container for server behavior; `docs/development-plan.md` §9 lists where the docs are known wrong. Platform assumptions get a lettered check in `scripts/platform_checks.js` before an ADR relies on them; the ADR cites the letter.

## CI

`.github/workflows/ci.yml`, on every push to `main` and every pull request; its header says what each job guards. `app` always runs and does `practice.md` § CI's `check` work under its own name, the context budgets included; `client`, `contract` (Armature's own suite, in three shards), `viewer`, `files` and `images` are skipped when `changes` proves a change touches documents only. A test that comes to read a document makes that document code: list it in the `changes` step beside `docs/client-changes.md`.

`desktop.yml` runs when the shell or the core it carries changes; `release.yml` on a `v*` tag; `desktop-release.yml` on a `desktop-v*` tag; `desktop-channel.yml` when a desktop release is published. Runs on `main`: `gh run list --workflow ci.yml --branch main`, since the Pages deployment runs on every push too.

## Branches and commits

Branches are named for the unit of work: `phase-<n>/<topic>`, `spike/adr-<nnnn>-<topic>`, `docs/<topic>`. The commit types' Armature examples, the scopes and example messages are `.claude/prompts/commit-message-guide.md`; a `docs` commit about `docs/` takes no scope, and a change to `schema/schema.json` is `feat(schema)` or `fix(schema)`.

A pull request that changes how an instance runs (`docker/docker-compose.yml`, either Dockerfile, the `Caddyfile`, `docker/operator-entrypoint.sh`, or the steps in `docs/deployment.md`) gets a rehearsal on a fresh Lima VM before it merges; CI covers the code, not the deployment. A Droplet is for keeping an instance, before the first remote writing client, and whenever authentication changes. Never run the contract suite against a store with real data; the operator's `check` is the health check there (`docs/deployment.md` § "Testing a deployment").

## Documents that follow a change

- **A change to a route, the schema, a decision or what runs where** updates, in the same pull request, the human-facing documents that describe it: `README.md`, `docs/api.md` (the reference), `docs/schema-guide.md` (the guide), `docs/how-armature-works.md` (the explainer), `docs/deployment.md`, `docs/research-path.md`, `docs/demo-coverage.md` and the plans. `docs/demo-coverage.md` maps which tool exercises which of the hub's capabilities: a new capability changes its rows; no tool's progress is kept there.
- **`docs/client-changes.md` is also the revision list.** Every change a client would act on gets a dated, tool-neutral entry; a dated entry is a revision `REVISIONS` in `version.ts` must name (a test fails otherwise), and `CLIENT_REVISION` follows. A read added on a day that already has a revision rides it (its capability tells a client whether a hub has it); a header the contract already promised is a fix, not a revision.
- **An ADR** has status links both ways (its "In brief" is under Adding an ADR). Once accepted it changes only by dated notes, and a consistency fix goes in before its Status changes; a review's finding on an accepted ADR becomes a dated note.
- **The kept records:** the position paper (`docs/positionpaper/`) is never edited; `docs/research/` and the kept handoffs and reviews get dated status banners.
- **The explainer** is for learning scientists: third person ("the project"), `[Brevity candidate]` and `[Interpretive framing]` markers, † for a reference cited nowhere else in the repository. It describes the AI-assisted development openly, as a methods note (its §8.8).

## Sessions

- **Budgets:** this file 42 KB, `SESSION.md` 32 KB, `.claude/PROJECT_CONTEXT.md` 20 KB, measured by `npm run check:context` (the close's measure here) and by CI's `app` job on every push, so a close that leaves a file over budget leaves `main` red.
- **The start adds the `github-issues` skill's cross-repo view:** the open issues of all eight Armature repos, `armature-practice` included, after Armature's own; for choosing where effort goes, never written into this repo.
- **The close's Current Phase** opens with the client revision beside the commit: "Phase 8, 2026-12-15; `main` at `494d731`, client revision 2026-12-14".
- **A close step after the shared step 6, the client changelog:** did anything that reached `main` this session change what a client tool sends, receives or must do (a route, a field, a rule, an error code, an identity or ordering requirement)? If so, a dated entry at the top of `docs/client-changes.md`, as its header says, with links to the ADR and the `docs/api.md` section; the change is never shaped around CoQui (principle 6). The entry goes on a branch and through a pull request, or into What's Next, never into the close commit.

## What not to do

- **Don't** write directly to TerminusDB; everything goes through the API
- **Don't** keep another repo's plans, status or work here: a tool with its own repo gets a line on what it is and how it uses the hub, and a link; its work goes to that repo or its GitHub issues. Plans for tools with no repo stay here
- **Don't** add owned subdocuments for relationships: every relationship between documents is a reference (ADR-0002). The embedded exceptions are an item's parts, addressed by `fragmentId`, never by nested store ids, and `ExternalRef` and `Attachment`, which have no identity
- **Don't** put UI logic, import or export formats, or plugin-specific code in this repository
- **Don't** change `schema.json` without an ADR, or edit `packages/types/src/` by hand
- **Don't** write API routes as Next.js route handlers or add any file under `app/app/api/`: every route is a Hono route in `app/lib/api/` under `/api/v1`, served by `app/server.ts`; the Next.js app is the viewer and hosts no API
- **Don't** import `next`, React or the rest of `app/` under `app/lib/api/`, or reach `app/lib/api/`, `lib/desktop/` or `lib/operator/` from a page; a page reaches the hub over HTTP through `app/lib/viewer.ts`, like any plugin (`app/lib/boundaries.test.ts`)
- **Don't** add the `terminusdb` client to `app/`; the API reaches the store through its HTTP adapter (ADR-0055). The one exception would be a `lib/woql.js` building query JSON the adapter posts, and the first such use amends the ADR
- **Don't** write a per-type route or hand-write a request schema; type behavior is a validator in `invariants/`, request shape is the generated `schemas.ts`
- **Don't** let the store's `TerminusDB-Data-Version` header or its `branch:`/`commit:` prefixes into `/api/v1`; responses carry `ETag: "<commit-id>"`, writes accept `If-Match`, a stale match is 412; the adapter translates (ADR-0025 decision 7)
- **Don't** commit to a branch outside `Store.exclusive`, the hub's per-branch write queue: the store does not hold `If-Match` for writes in flight together (check AO). It is not reentrant, a branch's queue comes before `main`'s, and resolving a caller happens before it, since that can write to `main`; a workspace hub's update, unlink, removal, discard, merge requests and clone hold their branch's queue throughout, and `queue.test.ts` lists every module that commits (ADR-0087)
- **Don't** expose or call reset, squash or rebase; history is never rewritten, a mistake is undone by a new commit, a branch is deleted only when another holds its head (ADR-0025 decision 6); the one deletion of commits no branch holds is a workspace hub's discard of local commits never pushed, their number stated and their files set aside first (ADR-0065 decision 6, 2026-11-12). Repairs the rules prevent are operator work, still as commits (ADR-0062); never a bypass header, a raw query route, or `invariants: 'skip'` from a route (a test reads the API's modules for it)
- **Don't** merge into `main`, or from a workspace, outside a merge request (409 `request_required`), write a `Workspace` or a `MergeRequest` from any route but theirs, store a request's health, or name an installation's identifier in a refusal (ADR-0072)
- **Don't** take the commit author, `createdBy` or `attestedBy` from a request body; all three come from the resolved identity (constraint 15); `User` documents are created on `main` only (ADR-0032). The author may also be a registered agent named in `Armature-Agent`, acting for the caller (ADR-0067 decision 3, built), or a person a service relays under a `Relay` grant (decision 5, built); never anyone else
- **Don't** add an import route or any write that bypasses the pipeline; reproducing an export is operator work through the adapter's operator-side methods (ADR-0031 decision 4, ADR-0062), the one exception a workspace hub's clone of its own remote (`workspace/clone.ts`)
- **Don't** put bytes in the graph; an image, a file or an asset tree is an `Attachment` reference with a content hash and, for a versioned store, a revision (ADR-0030)
- **Don't** store a derived value in the graph; coverage, alignment and any score are reads at a ref (ADR-0056); a judgment on record is a `DesignFinding` or an `Attestation` (ADR-0028); a measurement is a `LearningMetric` with a `subject` (ADR-0058)
- **Don't** use the store's `POST overwrite=true`, which merges values into a list rather than replacing (check X3a); the upsert is `PUT create=true` over a list
- **Don't** claim a reference's class is schema-enforced; the store checks existence only (check L), the engine checks class (constraint 0)
- **Don't** leave an API constraint undocumented; if the store cannot enforce it, the schema comment says the API will
- **Don't** put a page that shows any of the design outside `app/app/(design)/`: a page outside it is public only when its path is named in `docker/caddy/viewer-0.caddy`
- **Don't** track `brand/`: it is excluded in this checkout's `.git/info/exclude`, and its app icons are copied byte for byte into `desktop/src-tauri/icons/`

---

## Architecture

### Stack

- **TerminusDB** stores the graph: one database per store, with its own commit history, branches and `User` registry. Pinned to v12.0.7 in `docker/docker-compose.yml`, on loopback.
- **The Armature API** is a Hono application in `app/lib/api/` (ADR-0054), host-neutral: nothing there imports from `next`. It reaches the store only through `store.ts` (ADR-0055). Its host is `app/server.ts`, bundled by `npm run build:hub` into one file and packaged by `docker/hub.Dockerfile`. Next.js hosts no API.
- **The viewer** is the Next.js app's pages (the start page, modules, the Coverage View, the Design Graph), a client of a hub over HTTP through `@armatureproject/client` (`app/lib/viewer.ts`, `ARMATURE_HUB_URL`, default `http://localhost:3100`); no store credentials, reads only.
- **The packages**: `@armatureproject/types` (generated: interfaces, the schema as data, Zod schemas), `@armatureproject/client` (every route as a typed function) and `@armatureproject/vocabulary` (the shared names; ADR-0073), in an npm workspace with `app`; `scripts/` stays outside so the TerminusDB client resolves only there.
- **Docker Compose** (`docker/`) runs the store alone by default; `--profile hub` adds the hub and the viewer, all on loopback; `--profile public` adds Caddy, the only public container, before the viewer (its start page alone unless `ARMATURE_VIEWER_PUBLIC=1`), refused while `TERMINUSDB_ADMIN_PASS` is unset or `admin`, and under `ARMATURE_IDENTITY=oidc` before the hub at `ARMATURE_API_HOST` (`docker/caddy/oidc.caddy`; refused without the issuer, the audience and a bare host); `--profile rehearsal-oidc` a Keycloak for rehearsals (`docker/rehearsal/`); `--profile workspace` a workspace hub on port 3101 over its folder, no store; the `operator` profile runs `scripts/` in a Node container. Two networks: `armature-store` (the store, the hubs, the operator) and `armature` (the hubs, the viewer, Caddy); a client beside an instance joins `armature` and never reaches the store. Its hubs set `ARMATURE_TRUST_NETWORK=1` (ADR-0067 decision 8). Settings live in `docker/.env`. `docs/deployment.md` is the operator's guide.
- **Identity** is resolved by `identity.ts` (ADR-0032). The default resolver, `header`, trusts `Armature-User: <externalId>`, so a hub under it stays on its server's loopback; `oidc` (ADR-0067 decision 1; `oidc.ts`) verifies `Authorization: Bearer <token>` with `jose` against the issuer's keys (`ARMATURE_OIDC_ISSUER`, `ARMATURE_OIDC_AUDIENCE`), resolves a person by `(issuer, sub)`, registers a first encounter only when `ARMATURE_OIDC_ADMIT` admits the token (403 `not_registered` otherwise), resolves a service's token (a client `ARMATURE_OIDC_SERVICES` lists, no `name`; decision 4, note of 2026-11-12) to `agent:<client id>`, requires a token on every request but `GET /discover`, takes `Armature-User` beside a service's token as a relay (decision 5: an active `Relay` grant naming the person and covering the branch, documents only, the person the author and `Armature-Relayed-By` appended, 403 `reason: relay` otherwise), and keeps the registry (`GET /users`, `GET /documents/User`) for maintainers of `main` and administrators, `pseudonymous` the export's default and `profile=full` to anyone else with only the users its records name, `kind=agent` open, and one `User` by id (`GET /documents/User/:id`, its history and diff) to anyone else only where that export would carry it: their own, an agent's, or one the records at the head of the branch read name (`main`'s for `?ref=`), 403 `forbidden` otherwise (ADR-0068 decision 4, notes); a workspace hub runs under `header`. Every hub answers only loopback host names and `ARMATURE_ALLOWED_HOSTS`, and refuses unlisted remote web origins (`ARMATURE_ALLOWED_ORIGINS`; ADR-0067 decision 7). `Armature-Agent` names a registered agent acting for that person: the agent is the author, the person's authority applies, and the hub appends `Armature-On-Behalf-Of` to the message and refuses that trailer from clients (ADR-0067 decisions 3 and 6; `trailers.ts`). **Authorization** (ADR-0068; `authorization.ts`): a remote hub checks every write, merge, delete, grant and registration against the `Grant` documents in force on `main` (`grants.ts`), 403 `forbidden`; whoever creates a branch owns it, only a maintainer merges into `main`, an administrator grants; a branch with no owner is writable until an administrator writes the `InstanceRule` that closes the window (ADR-0090; a new instance starts closed); an agent as the credential itself reads and never writes on a remote hub (ADR-0067 decision 10); a workspace hub checks no grants and keeps each workspace to its owner. An administrator ends and restores a registration (ADR-0092; `registrations.ts`): an ended identity is 403 `registration_ended` everywhere, reads too, and a failed read of who is ended fails the request. A write without `If-Match` that loses a race to a commit changing a document it replaces is 409 `document_moved`, never an overwrite (ADR-0025 decision 7, note). The seed registers `demo-designer@example.edu` as `Administrator` and `Maintainer` of every branch, and `demo-reviewer@example.edu` with nothing. `app/.env.local` holds the settings (`app/README.md`).
- **The connection profile**: `instance` in `GET /discover`, what a person confirms before connecting; a workspace hub's is its remote's, kept at the clone (`docs/api.md`, Discovery; `docs/desktop-program-plan.md` §8).
- **Export**: `GET /api/v1/export?branch=|ref=&profile=full|pseudonymous|institutional&slice=<name>` is the graph at a ref as one JSON-LD document with its reloadable schema (ADR-0031). There is no import route; re-import is operator work (ADR-0062).
- **Accepted, built in part**: the workspace hub (ADR-0065; its role, `remote_only`; the cycle: create, link, push, update from the parent (`bring-in`), the merge request, unlink and remove; every write to a workspace hub carries its pairing key `Armature-Local-Token`, 403 without (`localToken.ts`; decision 7); the actions are routes under `/workspace/:name/` only under `ARMATURE_WORKSPACE_ACTIONS=routes`, for the compose profile and the suites, 403 `program_action` otherwise, the desktop core reaching them through a second app it never serves; a clone holds snapshots within `ARMATURE_SNAPSHOTS` and forwards other reads at a commit to the remote, 404 `remote_needed` offline (`workspace/snapshots.ts`, `store.ts`)), its file-backed store (ADR-0066, `filestore/`; the one local store by decision 4, so a workspace hub reads no `TERMINUS_*` variable; its 503s are in `docs/api.md`, `docs/windows-rehearsal-2026-11-03.md`), authentication (ADR-0067: a workspace hub reaches a remote under `oidc` with the owner's token from its host, `hub.remoteToken`, `ARMATURE_REMOTE_TOKEN` in `server.ts`, 403 `remote_identity` when it is not the owner's; `api.<site>`; the health probes `GET /health/live` and `/ready`) and the desktop app (ADR-0069: `app/desktop.ts`, `app/lib/desktop/`, `desktop/`; the release workflow, the updater and each release are in `docs/desktop-program-plan.md` §14 step 5). Authorization (ADR-0068) is built. **Linked workspaces and merge requests** (ADR-0072): a `Workspace` record on `main` links a workspace to one installation (`HubConfig.installation`), a write to its branch carries `Armature-Workspace-Link` (409 `held_elsewhere`, `not_linked`; `workspaces.ts`), and every merge from a workspace or into `main` is a `MergeRequest`'s, its health a read (`routes/workspaces.ts`, `routes/mergeRequests.ts`; `docs/api.md`). `docs/workspace-hub-plan.md` §14 is the build order; the ADRs' dated notes hold every later decision.
- **Node.js** 22 in CI; later versions work.

### Topology

```
CoQui, Quiver, the MCP server ─┐
                               ├─▶  a hub  =  the Armature API (Hono)  →  one store (TerminusDB)
the viewer (Next.js)          ─┘     one address, /api/v1
```

The API is the boundary: plugins never talk to a store directly. A second role for the same code, the *workspace hub* on a person's machine pushing through a remote's `/api/v1`, is accepted and built in part (ADR-0065).

### Terms

Used the same way in every document. The tables are `docs/deployment.md` § "The terms" and `docs/workspace-hub-plan.md` §2 (with the workspace terms of ADR-0065), its §9 saying what a workspace hub refuses.

---

## The Schema

The schema is the single source of truth. Read `schema/schema.json` before working on the API or any data-related code. The inline `@documentation` on every type and field is authoritative.

### Types are generated, not hand-maintained

`packages/types/src/types.ts` and `schemas.ts` (`@armatureproject/types`, imported as `@armatureproject/types` and `@armatureproject/types/schemas`) are **generated** from `schema/schema.json` by `scripts/generate-types.js`. Never edit them. `types.ts` carries the interfaces and the schema as runtime data (`CLASS_CATEGORY`, `CLASS_ANCESTORS`, `CLASS_KEY`, `CLASS_FIELDS`); `schemas.ts` one strict Zod schema per concrete class for the write routes.

After any change to `schema/schema.json`, from the repository root: `npm run generate:types`, then `npm run check:types` (also in CI).

The generator's header documents every mapping, TypeScript and Zod.

To add a type: an ADR, then "After schema changes" below, giving the class `@metadata.armature.category` (`infrastructure`, `fragment`, `artifact` or `relationship`; ADR-0027) and an explicit `@key` (ADR-0024). Rules the store cannot express are a validator in `app/lib/api/invariants/` with a failing and a passing test. A class without a category fails generation. Before relying on a store behavior, add a lettered check to `scripts/platform_checks.js` and run it.

### Key types and their roles

| Type | Role |
|---|---|
| `DesignRecord` | Abstract root of every artifact and relationship; what `DesignNote.subject` and `DesignFinding.subject` point at. `User` is outside it (ADR-0017) |
| `LearningObjective` | The central node; everything connects to it |
| `AssessmentItem` | A reusable question: a tree of fragments with its own `status`; placed via `ItemInstance`; may assess no objective yet (ADR-0060) |
| `Fragment` / `TextFragment` / `ItemOption` | Subdocument parts of an item, returned inline; identity is the client-assigned `fragmentId`, never the nested store id (ADR-0022, ADR-0023, ADR-0033). A part carries text or at least one attachment (constraint 19) |
| `ExternalRef` | Subdocument on every `ArmatureDocument` (`externalRefs`): an identifier in another system; points outward, copies nothing in (ADR-0030) |
| `Attachment` | Subdocument on every `ArmatureDocument` and `Fragment` (`attachments`): a verifiable coordinate for bytes, never the bytes (`contentHash` and `hashAlgorithm` mandatory; `revision` for Git and Lore); a changed hash on a fragment's attachment is a change to the part (ADR-0030) |
| `ItemInstance` | A placement of an item in an Assessment; its `status` is placement clearance, distinct from the item's own (ADR-0018); Hash key over `(assessment, implements)`, one placement per item per assessment |
| `DesignFinding` | An evidence-grounded concern about any design record or one part of it (`fragmentId`), with `status` and resolution rationale (ADR-0020, ADR-0028); `DesignIssue` in the breaking release (ADR-0086, accepted) |
| `Attestation` | One person's verdict (`Affirmed`, `Declined`) about a record or a part, as of a commit; with a claim or as an endorsement; Hash key over `(subject, fragmentId, claimRef, attestedBy)`, no client `@id`; staleness is a read (ADR-0028) |
| `ModuleObjective` | Junction: a module's declaration of an objective and its design intent (`role`, `roleRationale`, `sequence`); written through the generic document API (ADR-0007); stores no coverage (ADR-0056) |
| `LearningMetric` | A measurement from a `LearningDataset` (`derivedFrom`) about the record in `subject`; an item statistic is a metric whose `subject` is the item, never a field on it (ADR-0058) |
| `PrerequisiteRecord` | Junction with `rationale` and `prerequisiteType`: a design decision as data |
| `NeedEvidenceLink` | Junction: LearningNeed to LearningEvidence with `confidence` (reliability, not direction) |
| `ModuleActivityLink`, `ModuleLessonLink` | Junctions placing an activity or a `Lesson` (an ordered set of activities, the peer of an assessment; ADR-0064) in a Module with `sequence` |
| `LessonActivityLink` | Junction placing an activity in a Lesson with its own `sequence` |
| `Workspace`, `MergeRequest` | Infrastructure on `main`, Random keys, the hub's alone to write (ADR-0072): a branch made a workspace linked to one installation; who asked for a merge and who decided, its health a read |
| `ActivityItemLink` | Junction: an item used formatively inside an activity, optional `sequence`, Hash key over `(activity, item)`; no points, no clearance, no coverage (ADR-0061) |

### Critical API constraints (not enforced by the TerminusDB schema)

Kept in `.claude/rules/api.md`, which Claude Code loads when a session reads or edits a file under `app/lib/api/`, `app/lib/operator/`, `schema/` or `packages/types/`, `docs/api.md`, `docs/schema-guide.md` or the seed. A CodeGraph or Bash read does not load it, so read it before designing an API or schema change. It holds the numbered constraints every write is checked against and the API's other refusals; "CLAUDE.md constraint N" means that list.

### Junction document pattern

Relationships are first-class artifacts, not edges, named after both sides and Hash-keyed over them, so a client never supplies the id and reaches one in a batch by `@capture` and `@ref`; children carry the parent reference (ADR-0003, ADR-0004, ADR-0024; `docs/schema-guide.md` §7 has the patterns).

### After schema changes
1. Write or update the ADR
2. Update `schema/schema.json`
3. `npm run generate:types`, then `npm run check:types`, from the repository root
4. `node scripts/generate-schema-appendix.js`
5. Commit `schema.json`, `packages/types/src/types.ts`, `schemas.ts` and `docs/SCHEMA_APPENDIX.md` together

### Adding an ADR
1. The next number past the candidate block 0035–0053; `NNNN-short-decision-title.md`
2. Nygard format (Status, Context, Decision, Consequences) with In brief, Alternatives and Verification as the recent ADRs have them
3. Reference the number in related schema `@documentation`; add the row to the index

---

## Development Principles

1. **The API is the boundary.** Plugins never touch a store. The API is host-neutral (ADR-0054): every route is a Hono route in `app/lib/api/` against Web-standard `Request` and `Response`, served by `app/server.ts`.
2. **Constraints belong in the API.** The store enforces types, required fields, enum values, minimum cardinality and reference existence; everything else is the invariants engine (ADR-0091; ADR-0013 for the minimums). Derived values are not constraints to maintain: they are computed on read (ADR-0056). The test for a proposed computed or scored field: could it appear in a commit under a person's name and be true as a record of what they did? If not, it is a read.
3. **Design rationale is explicit** (`practice.md` § Decisions): in Armature, in a code comment, an ADR or the schema documentation.
4. **Schema changes require an ADR**, written first; the schema and the generated files are committed together.
5. **Framework against plugin.** Ask of anything new: does it belong in the graph infrastructure or in a tool's experience? System-of-record concerns belong here; editing workflows, import and export formats and interface patterns belong in plugins.
6. **The two-client test.** A capability enters the hub only in the generic form a second reference client would also need (the table in `PROJECT_CONTEXT.md`; `docs/development-plan.md` §2). CoQui's round, craft grid, claim version and workflow states failed it and map onto branches, `claimRef`, `ItemStatus` and `User` at its boundary.
7. **Text fields on rationale-bearing documents are intentionally provisional** (ADR-0010). Do not propose replacing them with structure without evidence from real usage; the path is an optional enum beside the text, then a structured type, then a junction.
8. **Decisions wait for evidence, and a settled one is reopened when building it shows its cost** (`practice.md` § Decisions; ADR-0056 reversed a stored field the day its machinery was built).
9. **Scope is the position paper's, not the near-term clients'.** Armature is meant to capture the design of complex learning objects, such as a simulation whose development is a versioned tree of large binaries edited in place; a tool for that is distant, but the schema and API must not foreclose it. Before saying a capability does not fit the workload, check the paper's examples of artifacts and process data; prefer reference shapes and API paths that stay backend-neutral and can address a revision of a tree; record a near-term simplification as timing, never as scope (Amos, 2026-10-06). A tool may bring its own store for such binaries, but the design data in it must flow into Armature easily.


---

## ADRs to read first

The index with every status and a one-line summary of each is `schema/docs/adr/README.md`. Before working on the API or the schema, read these from it: ADR-0002 to ADR-0004 (references, junctions, back-references), ADR-0024 (identifiers and replace), ADR-0025 (the commit graph is the design history), ADR-0028 (attestation), ADR-0029 and ADR-0056 (coverage, nothing derived stored), ADR-0030 and ADR-0031 (external references, attachments, export), ADR-0032 (identity), ADR-0054 and ADR-0055 (the Hono app, one store adapter), ADR-0057 and ADR-0058 (`asOf`, item statistics as metrics), ADR-0059 (capability negotiation), ADR-0084 (breaking changes; not built), ADR-0062 (operator repair outside the API), ADR-0065 to ADR-0068 (the workspace hub, its store, authentication, authorization; their dated notes hold the later decisions), ADR-0069 (the desktop program: a Tauri shell over the hub on a Node sidecar), ADR-0070 (checks: an event feed, check runs and required checks gating a merge or a push; built, the shell's pages too, in the program since 0.1.3), ADR-0072 (workspaces linked to one computer, and merge requests; its Status note lists what was chosen in building), ADR-0087 to ADR-0089 (the rules in force: writes, permissions, a merge's refusals).
