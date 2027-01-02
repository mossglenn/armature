# The Armature app

This directory holds three programs that share a package, and the operator tools beside them. They ship in Armature's two products (ADR-0094): **Armature**, the server product, as two container images, the hub's and the viewer's, and **Armature Desktop**, the program in `../desktop/`, which carries the core built here. [The parts and the products](#the-parts-and-the-products) maps each part to its product and says what each may import.

1. **The Armature API and its host.** The API is a host-neutral [Hono](https://hono.dev) application in `lib/api/` (ADR-0054, an Architecture Decision Record in `schema/docs/adr/`). `server.ts` serves it as a standalone Node process through `lib/hub.ts` and `@hono/node-server`; `npm run build:hub` bundles it into `dist/server.mjs`, which `npm run start:hub` runs on this machine and the container image in `../docker/hub.Dockerfile` runs anywhere (ADR-0026 decision 4). A running API in front of a store is a **hub**.
2. **The Armature viewer**, a [Next.js](https://nextjs.org) application with read-only pages: the Design Graph (`/graph`, every record on a branch drawn in lifecycle columns; `../docs/graph-view-plan.md`), the module index (`/modules`), the Coverage View (`/coverage/<moduleId>`), a branch's History (`/history`, since 2026-11-21) and the start page (`/`, since 2026-12-12: the desktop app and the instance's tools, nothing of the design, so an instance shows it to anyone), and the page a person signs in on (`/me`, since 2026-12-31: who the hub says they are and the roles they hold). The pages are a client of a hub like any plugin: they read it over HTTP through `@armatureproject/client` (`lib/viewer.ts`) and know only the hub's address; the browser never calls the hub, but on `/me`, where it calls the hub with the person's own token, which the viewer's server never sees (`lib/browserSignIn.ts`). `../docker/viewer.Dockerfile` packages them (Next's standalone output) as the public face of an instance, beside the hub and the store (`../docs/deployment.md`). Until 2026-10-21 Next.js also mounted the API through a catch-all route and the pages called it in-process; that made the viewer a second hub with its own store credentials, and it was removed.
3. **The desktop program's core** (ADR-0069; `../docs/desktop-program-plan.md`), `desktop.ts` with its modules in `lib/desktop/`: a second host of the hub, in the workspace role over the file-backed store in a folder on a person's machine, with the sign-in to the remote and the program's push, bring in and deliver. It reads no environment: the program's shell (`../desktop/`, Tauri 2) drives it with JSON lines over its standard input and output. `npm run build:desktop` bundles it into `dist/desktop.mjs`; run as `node dist/desktop.mjs` in a terminal, it is its own command-line driver, and `desktop.ts`'s header shows the lines to type.

The project's README at the repository root explains how to start the database and load the demonstration data. [How Armature Works](../docs/how-armature-works.md) explains everything the code does, and the [API reference](../docs/api.md) documents each route.

## The parts and the products

The parts share this package but ship apart. Each bundle carries only what its entry reaches: esbuild's for `server.ts`, `operator.ts` and `desktop.ts`, and Next's traced output for the pages. No build would notice a part reaching into another, though: a page that imported the hub would carry the hub into the viewer's image without an error. So what each part may import is held by `lib/boundaries.test.ts`, marked *(held)* below; the rest describes what the part does today.

| Part | Where | Ships in | May import |
|---|---|---|---|
| The hub: the API, both roles (ADR-0065) and both stores | `lib/api/` | Both products, inside each host's bundle | Only itself and packages, never `next`, `react` or `react-dom` *(held)* |
| The server's host | `server.ts`, with `lib/hub.ts`, `lib/envLocal.ts` and `lib/workspaceFolder.ts` | Armature: the hub's image, as `dist/server.mjs`; also the compose file's `workspace` profile | The hub |
| The operator tools (ADR-0062) | `operator.ts`, `lib/operator/`, with `lib/envLocal.ts` | Armature: the hub's image, as `dist/operator.mjs` | The hub, its internals included |
| The viewer | `app/`, `proxy.ts`, `lib/graph/`, `lib/viewer.ts`, `lib/viewerToken.ts`, `lib/startTools.ts`, `lib/browserSignIn.ts`, `lib/signInSettings.ts`; its browser tests in `e2e/` | Armature: the viewer's image, Next's standalone output | Nothing a page reaches is in `lib/api/`, `lib/desktop/` or `lib/operator/` *(held)*: it reads the hub over HTTP through `@armatureproject/client` |
| The desktop core (ADR-0069) | `desktop.ts`, `lib/desktop/`, with `lib/hub.ts` and `lib/workspaceFolder.ts` | Armature Desktop: `dist/desktop.mjs`, which the program in `../desktop/` runs on its Node sidecar | The hub, its internals included |

The two hosts share `lib/hub.ts` (the API on a port) and `lib/workspaceFolder.ts` (a workspace hub's folder on disk). The packages in `../packages/`, the toolkit of types, client and vocabulary, sit beside this package, and the hub and the viewer use them as any tool does. Splitting this package by product, with a folder and a `package.json` for each part, was considered on 2026-12-22 and left until the 0.4.0 work starts (ADR-0094 decision 2, note of that day).

## Running it

The hub needs the TerminusDB container running with the schema and seed loaded (see the root README), and a `.env.local` file in this directory (not committed). The viewer needs only a hub to point at.

| Variable | Meaning | Local default |
|---|---|---|
| `TERMINUS_URL` | Where TerminusDB listens | `http://localhost:6363` |
| `TERMINUS_USER` | Database account | `admin` |
| `TERMINUS_PASS` | Its password; must match `TERMINUSDB_ADMIN_PASS` given to the container | `admin` |
| `TERMINUS_DB` | Database name | `armature` |
| `ARMATURE_IDENTITY` | Optional. The identity resolver (ADR-0032): `header`, the default, reads `Armature-User: <externalId>` and trusts the caller, so keep the server local; `oidc` (ADR-0067 decision 1, since 2026-11-05) verifies `Authorization: Bearer <token>` on every request but `GET /discover` against the issuer's published keys, and needs the two variables below | `header` |
| `ARMATURE_OIDC_ISSUER`, `ARMATURE_OIDC_AUDIENCE` | Under `oidc`, required: the identity provider's issuer identifier, the token's `iss`, and this hub as the provider names it, the token's `aud`. The viewer reads the issuer too, the one its client credentials go to (since 2026-11-22) | unset |
| `ARMATURE_OIDC_ADMIT` | Under `oidc`, optional, comma-separated: the issuers (URLs) and email domains whose people are registered on their first sign-in; a domain admits only a token with `email_verified: true`; empty admits no one, and an administrator registers each person with `POST /users` | unset |
| `ARMATURE_OIDC_SERVICES` | Under `oidc`, optional, comma-separated: the client ids that are services, such as the viewer's and a relay's. A token is a service's only when its client is listed and it carries no `name`; unset, no token is a service's (ADR-0067 decision 4, note of 2026-11-12). The compose file defaults it to `ARMATURE_HUB_CLIENT_ID` | unset |
| `ARMATURE_REHEARSAL` | Optional. `1` for a rehearsal that is never a deployment: under `oidc`, plain `http` is then taken for the issuer, its keys and the public address on a host that is not loopback, and by the viewer for its issuer and token endpoint | unset |
| `ARMATURE_INSTANCE_NAME` | Optional. The name `GET /discover`'s `instance` gives a person to confirm before connecting; read on a remote hub | the hub's public host, else the host it was called at |
| `ARMATURE_PUBLIC_URL` | Under `oidc`, optional: where a client beyond the server reaches the hub, published as `instance.api`; the compose file derives it. Not read under `header`, where the hub is never published | unset |
| `ARMATURE_OIDC_CLIENT_ID`, `ARMATURE_OIDC_JWKS_URL` | Under `oidc`, optional: the client id a native program signs in with, published by `GET /discover`; where the issuer's keys are, when not where its metadata (`/.well-known/openid-configuration`) says | unset |
| `ARMATURE_ALLOWED_HOSTS` | Optional, comma-separated. Host names the hub answers besides loopback ones (ADR-0067 decision 7); the compose file sets `hub` | none |
| `ARMATURE_ALLOWED_ORIGINS` | Optional, comma-separated. Web origins whose pages may call the hub from a browser, and get CORS answers; other remote web origins are refused | none |
| `ARMATURE_SITE` | Under `oidc`, optional: the address the viewer is published at, as the compose file's Caddy is given it (`armature.example.org`, `http://armature.rehearsal`, or `:80`, which names no origin); its origin is served as `ARMATURE_ALLOWED_ORIGINS`' are, for the page people sign in on (`lib/api/config.ts`, `siteOrigins`; since 2026-12-31) | unset |
| `ARMATURE_EXPORT_KEY` | Optional. The key under which `GET /api/v1/export?profile=pseudonymous` derives user tokens (ADR-0031); set it so the same person has the same token in every export, leave it unset and each export mints its own | unset |
| `PORT`, `HOST` | The hub (`npm run start:hub` and the container): where it listens. Loopback by default because the `header` resolver trusts the caller; the container sets `HOST=0.0.0.0` inside its own network and `docker-compose.yml` confines what is published | `3100`, `127.0.0.1` |
| `ARMATURE_HUB_URL` | The viewer only: the hub its pages read. The one variable the viewer needs; it reads no `TERMINUS_*` | `http://localhost:3100` |
| `ARMATURE_OIDC_WEB_CLIENT_ID` | The viewer only, under `oidc`: the client a person signs in with on `/me`, in their own browser, at the viewer's `ARMATURE_OIDC_ISSUER` (`lib/signInSettings.ts`; since 2026-12-31). Unset, the page says signing in on the web is not set up | unset |
| `ARMATURE_OIDC_SCOPE` | The viewer only, under `oidc`, optional: space-separated scopes its requests for a token add, the sign-in on `/me` after `openid profile email` and its own client credentials alone, for a provider that issues a token for the hub only when the request names it, as Microsoft Entra does (`api://<hub's application>/.default`; `lib/oidcScope.ts`; GitHub issue #436). The desktop app's sign-in does not read it. Unset, nothing is added | unset |
| `ARMATURE_REMOTE_TOKEN` | A workspace hub only, for a remote under `oidc` (ADR-0067 decision 2): the owner's bearer token, sent as given on every call to the remote in place of `Armature-User`; the remote must resolve it to the workspace's owner. Refused at start for a remote over plain `http` on a host that is not loopback, unless `ARMATURE_REHEARSAL=1` (since 2026-11-16): a bearer token does not travel in the clear. Unset, the remote runs under `header` and takes the owner's identifier. The desktop program will hold the token from the person's sign-in instead | unset |
| `ARMATURE_HUB_TOKEN`, or `ARMATURE_HUB_CLIENT_ID` and `ARMATURE_HUB_CLIENT_SECRET` | The viewer only, for a hub under `oidc` (ADR-0067 decision 4): a token as issued, sent as is; or the viewer's own client credentials, with which it asks the issuer `ARMATURE_OIDC_ISSUER` names (never the one a hub names, which it only checks against it) for a token and renews it before it expires (`ARMATURE_HUB_TOKEN_ENDPOINT` names the endpoint when the issuer's public name is not reachable from the viewer, a rehearsal); each address `https`, or plain `http` on loopback or under `ARMATURE_REHEARSAL=1` (since 2026-11-22). Its agent `User`, `agent:<client id>`, is registered once by a person. Unset, the viewer sends no token | unset |
| `ARMATURE_HUB_PUBLIC_URL` | The viewer only, optional: the hub's address as a reader's browser could reach it, for the raw-data links in page footers. Unset, a `localhost` hub is linked as itself and any other is not linked at all, so a hub kept private behind the viewer stays private | unset |
| `ARMATURE_START_TOOLS` | The viewer only, optional: the JSON file of tools the start page lists (`../docker/start/README.md` has the format) | unset, no tools |

The hub reads `.env.local` from its working directory as Next.js does (a variable already set in the environment wins); the container has no such file and takes everything from `docker-compose.yml`, which publishes its port on loopback only by default (`ARMATURE_HUB_BIND`), because the `header` resolver trusts the caller.

## Scripts

| Command | What it does |
|---|---|
| `npm run build:hub` | Bundle the hub: esbuild over `server.ts` into `dist/server.mjs`, the API and its packages in one file (runs in CI) |
| `npm run start:hub` | Run that bundle: the API on port 3100 |
| `npm run build:desktop` | Bundle the desktop program's core: esbuild over `desktop.ts` into `dist/desktop.mjs` (runs in CI); `node dist/desktop.mjs` runs it in a terminal |
| `npm run build:operator` | Bundle the operator tools (ADR-0062): esbuild over `operator.ts` into `dist/operator.mjs` (runs in CI; the hub's image carries it) |
| `npm run operator -- <command>` | Build and run them against the store in `.env.local`: `check`, `delete`, `put`; `-- --help` lists the options, `docs/deployment.md` § Repair says when to use each |
| `npm run dev` | Start the viewer's development server on <http://localhost:3000>, reading the hub at `ARMATURE_HUB_URL` |
| `npm run build`, `npm start` | The viewer's production build and server |
| `npm run lint` | ESLint (runs in CI, continuous integration) |
| `npm test` | The integration tests (Vitest) against the running database; see below |
| `npm run test:e2e` | The browser smoke test (Playwright, `e2e/`): after `npm run build:hub` and `npm run build`, starts the hub and the viewer unless they are running and drives the Design Graph in Chromium (`npx playwright install chromium` once; runs in CI's `viewer` job) |
| `npm run typecheck` | `tsc --noEmit` (runs in CI) |
| `npm run sync:terminusdb-docs` | Refresh the vendored TerminusDB documentation in `../docs/vendor/terminusdb/` |

## Layout

```
server.ts                     The hub's entry: reads the environment, starts lib/hub.ts, stops on SIGTERM
operator.ts                   The operator tools' command line (ADR-0062): check, delete, put
desktop.ts                    The desktop program's core: a workspace hub's host driven by JSON lines on standard input and output (lib/desktop/)
dist/                         The bundles (npm run build:hub, build:operator, build:desktop); generated, not committed
app/                          The viewer (Next.js); no route files, it hosts no API
  page.tsx                    The start page (lib/startTools.ts reads its tools); public, so nothing of the design goes on it
  me/                         The page a person signs in on (page.tsx; SignIn.tsx, 'use client', the sign-in and GET /users/me with the person's token, held in memory only); public, with its own Content Security Policy from ../proxy.ts
  (design)/                   Every page that shows the design, a route group that adds nothing to an address; its layout.tsx is the navigation and the branch picker (BranchPicker.tsx, the hub's branch list read by the layout). The rest of this list is inside it, down to layout.tsx
  modules/page.tsx            The module index
  graph/page.tsx              The Design Graph over GET /api/v1/export: the documents at the ref, people left out, handed to GraphView.tsx ('use client': derive, lay out and draw with React Flow; ArmatureNode, FilterRail, LensRail, GraphPanel, Search and Figure.tsx, the stamp, legend tile and PNG export, beside it); reads.ts reads attestation state, history and the trace for a selected record
  graph/lensReads.ts          What the server reads for a lens (?lens=): every module's coverage, the alignment read, the attestations of every attested record, or the changes since a commit with the deleted records read at it
  graph/[type]/[id]/page.tsx  The Focus page: one record's trace (GET /intelligence/trace) drawn by the same GraphView, restricted to the walk, the root outlined; with ?walk=n the Walkthrough (lib/graph/walk.ts, WalkPanel.tsx), its coverage and changes steps read from the hub
  coverage/[moduleId]/page.tsx  The Coverage View over GET /api/v1/intelligence/coverage/:moduleId, with each item's statistics from /intelligence/item-statistics and the module's content from /intelligence/module-content at the same commit
  layout.tsx, globals.css     The shell of every page, the start page included, and styles (Tailwind CSS; the Design Graph's node, edge, lens and figure-mode rules; the dark variant stops at a .light element)
proxy.ts                      Next.js's proxy, for /me alone: a Content Security Policy with a nonce per request, no-referrer, no-store
e2e/                          The browser smoke tests (Playwright): graph.spec.ts, start.spec.ts, signIn.spec.ts (over fakeSignIn.ts, a stand-in provider and hub under oidc, and a second viewer on port 3002); playwright.config.ts starts the bundled hub and the built viewers
lib/
  graph/                      The Design Graph's pure modules: stages (the visual language as data), glyphs, derive, layout, ports, headers, grid, relations, focus, walk, lenses (each intelligence read as marks and a legend), state, history (the History page's commits) and fixture (the tests' small graph), with their tests on a fixture and on the seed; `docs/graph-view-plan.md` §9.2 says what each does
  viewer.ts                   The viewer's hub: hubUrl() from ARMATURE_HUB_URL and viewerHub(), a read-only @armatureproject/client; viewerToken.ts its credential under oidc
  browserSignIn.ts            A person's sign-in in their own browser (PKCE, through oauth4webapi), for app/me/; signInSettings.ts what the page is given and its Content Security Policy
  hub.ts                      The API served by Node's HTTP server (@hono/node-server): startHub({ port }) for server.ts and the test
  hub.test.ts                 The standalone host over a real socket: the same answers as app.request(), headers included
  envLocal.ts                 Reads .env.local into the environment, for server.ts and operator.ts
  boundaries.test.ts          What each part may import (The parts and the products, above), read from the source
  operator/                   The operator tools: repair.ts (delete, put) and their test; check runs the hub's api/violations.ts
  desktop/                    The desktop core: protocol (JSON lines), settings (the file in the data folder), folder (the synced-folder warning), signIn (PKCE on a loopback port), credential (the token behind hub.remoteToken), core (the requests); core.test.ts the cycle and a sign-in through the protocol, bundle.test.ts the built core over real pipes
  api/                        The Armature API, the hub (Hono; imports nothing from next, React or the rest of this directory)
    app.ts                    The app: base path /api/v1, route groups, error mapping
    config.ts, role.ts        HubConfig per request, the only reader of the environment; a hub's role and what a workspace hub leaves to its remote
    boundary.ts, version.ts   The Host and Origin checks; the revisions and capabilities (ADR-0059)
    store.ts                  The only module that talks to TerminusDB (ADR-0055)
    queue.ts, notifier.ts     The per-branch write queue behind Store.exclusive; what wakes the event feed's held requests when queued work ends
    http.ts                   Refs (?branch=, ?ref=), ETag and If-Match, write envelopes
    identity.ts, oidc.ts      Identity resolution (ADR-0032); the bearer token verified (ADR-0067)
    authorization.ts, grants.ts, trailers.ts  Who may (ADR-0068); the hub's own grant writes; the trailers the hub writes and refuses from clients
    classes.ts                What the generated schema data says about a class
    write.ts                  The one write pipeline for every type
    errors.ts                 ApiError: status, stable code, message
    invariants/               The invariants engine: rules 0 to 35 (25 and 26 held for ADR-0071), one module per constrained type
    violations.ts             The engine over a whole branch, with the rules about the whole store: GET /branches/:name/violations and the operator's check
    ancestry.ts               A branch's whole log and the merge base of two branches, for routes/branches.ts and the operator's repair
    intelligence/             The coverage algorithm and the per-request graph reader
    checks.ts, events.ts      Checks (ADR-0070): the check runs held in memory, paramsHash, the gates' verdicts and the Armature-Check trailers, a person's checks.json parsed; the event feed derived from the branches' logs, its cursor of branch heads
    routes/                   documents, branches (the merge gate), users, checks, events, intelligence, export, discover, health, workspace
    export/                   The export's slices (slices.json) and profiles (ADR-0031)
    filestore/                The file-backed store a workspace hub runs over (ADR-0066)
    workspace/                A workspace hub's clone, records, push (the push gate), bring-in, deliver and snapshots (ADR-0065)
    *.test.ts                 The contract suite over app.request()
vitest.config.mts             Test configuration: the @ alias, and .env.local so tests hit the same database
```

## Tests

`npm test` runs the Vitest tests: the contract suite, which calls the Hono app in-process (and, in `lib/hub.test.ts`, over a socket to the standalone host on an ephemeral port) and reads from and writes to the running TerminusDB container, and the Design Graph's pure modules on a fixture and on the seed. They create scratch branches and delete them afterward, and the seed's documents are left as they were, but `main` itself is not: creating a branch records an `Owner` grant there and deleting it revokes that grant, never deletes it (ADR-0068 decision 2), so each test branch leaves a `Revoked` grant and two commits on `main`. The user-registration tests also write to `main` (where users live) and remove what they create. To keep a run off the database you work with, give it its own, the shell winning over `.env.local`: `TERMINUS_DB=armature_test node ../scripts/load_schema.js --recreate`, the same for `seed_data.js`, then `TERMINUS_DB=armature_test npm test`; reseed `armature` the same way when it has drifted. An Orca worktree has a database of its own for this, named in the `app/.env.local` its setup wrote and made only when asked: `bash ../scripts/worktree-setup.sh --database`, run again to reset it to the seed. They are the contract suite: CI runs them on every push and pull request that changes code (`.github/workflows/ci.yml`, the `contract` job: wait for the store, load the schema, seed, the operator's `check`, `npm test`), in three shards since 2026-11-12, each on its own runner against its own TerminusDB service container; `npm test -- --shard=2/3` runs one shard locally. The files run one at a time (`fileParallelism: false`): each writes to its own scratch branch, but every commit lands in the database's one commit graph, and files writing in parallel made the store give up a transaction once in CI. `vitest.global-setup.mts` waits until the seeded database answers a read of `main`, then warms the store with the tests' kind of work (a scratch branch, one write, one coverage read, the branch deleted afterward) before the first test file starts, since a store on a cold machine has stalled mid-suite past the test timeout while a cheap read answered at once; `vitest.env.ts` reads `.env.local` for both the setup and the workers, a variable set in the shell winning.

## Rules for code in this directory

- Nothing under `lib/api/` imports from `next` or React, or from anything else in this directory: the hub is the base both products build on (ADR-0054; held by `lib/boundaries.test.ts`).
- Only `lib/api/store.ts` talks to TerminusDB, over HTTP (ADR-0055). The `terminusdb` JavaScript client is a dependency of `../scripts/` only.
- The types and the Zod request schemas come from `@armatureproject/types` (`../packages/types`, a workspace package generated from `../schema/schema.json`); never edit them, change the schema and run `npm run generate:types` at the root.
- Pages are clients of a hub like any plugin: they read it over HTTP through `lib/viewer.ts`, nothing a page reaches is in `lib/api/`, `lib/desktop/` or `lib/operator/` (held by the same test), and they never touch the store.
