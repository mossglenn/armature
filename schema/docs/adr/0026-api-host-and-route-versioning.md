# ADR-0026: API host and route versioning

> **In brief.** This decision answered: where does Armature's application programming interface (API)
> run, and how do client tools address it? It decided that, for now, the API is served from inside the
> project's Next.js web application rather than a separate server; that every new address begins with
> the versioned prefix `/api/v1/`; that the older unversioned addresses were temporary; and that a
> separate server remains the long-term goal. Decisions 2 to 4 hold; decision 1 was superseded in fact
> on 2026-10-21, when the separate server it named as the goal was built (`app/server.ts`, the same
> Hono application ADR-0054, an Architecture Decision Record or ADR, had made host-neutral) and
> Next.js stopped hosting the API; the old unversioned addresses were removed on 2026-10-08 as
> decision 3 planned. Since 8 December 2026 a later decision record, accepted and not yet built,
> changes decision 2: the prefix now marks a change to the interface's own conventions, and a
> breaking change of shape is a dated revision marked as breaking (ADR-0084).

## Status

Accepted (2026-10-07). Decision 1 amended the same day by ADR-0054 (the API is a Hono
application; Next.js is its host). Decisions 2 to 4 are unchanged.

**Decision 3 completed 2026-10-08 (Phase 3):** the eleven legacy unversioned routes were removed;
`app/app/api/[[...route]]/route.ts` is the only route file, and every route is under `/api/v1`.

**Decision 1 superseded in fact on 2026-10-21 (Phase 7):** the Next.js app hosts no API any more.
`app/server.ts` is the host; the Next.js app is the viewer, a client of a hub (ADR-0054, later
change of 2026-10-21). Every route is still under `/api/v1`, served from one address.

**Annotated by ADR-0065** (accepted 2026-10-30, not yet built): decision 4's "second host needing
the same route code" is the workspace hub, the same application in a second role on a person's own
machine, serving the same `/api/v1` on loopback and pushing to a remote hub through its API.

**Decision 2 amended by ADR-0084** (accepted 2026-12-08, not yet built): the prefix is the
boundary for the interface's own conventions, not for a breaking change of shape, which is a
dated revision marked as breaking.

**Annotated by ADR-0079** (2026-12-11, accepted, not yet built): the coverage routes it names become
`GET /intelligence/coverage/:unitId` and `GET /intelligence/coverage` (ADR-0079 decision 8).

**Annotated by ADR-0059** (2026-10-21, accepted and built that day; noted 2026-12-11 after the review
of 2026-12-08, L-04, G3-20): it takes up the deferral in §Consequences with dated revisions and named
capabilities declared on each request, and a discovery route; the later change there of 2026-10-20
calls it Proposed. Also out of date: the note of ADR-0065 above says not yet built, and the workspace
hub, decision 4's second host, was built on 2026-11-01 (ADR-0065's Status).

## Context

`PROJECT_CONTEXT.md` lists "Separate API service (not Next.js API routes in CoQui)" among the
technical decisions already made, and `CLAUDE.md` described the Armature API as "a Node.js (Express
or Fastify) service" with an `api/` directory "to be built". Meanwhile every route that exists lives
in the Next.js app under `app/app/api/`, and the only client, CoQui, is being written against those
routes. The repository therefore contradicted itself about where the API is, and the open question
"Express vs. Fastify" had been answered by default rather than decided.

The architectural point behind "separate service" still stands: the API is the boundary between
plugins and TerminusDB, and the demo narrative depends on that boundary being visible. What does
not follow is that the boundary must be a separate process today. The boundary is a URL contract.

## Decision

1. **The Next.js app is the host of the Armature API for the current phase of development**
   (Phases 0 to 6 of `docs/development-plan.md`). There is no `api/` directory and no Express or
   Fastify service. That open question is closed: neither is chosen, because no separate process
   exists to need one.

   *As originally written, this decision said the Next.js route handlers themselves were the API.
   ADR-0054 amends it: the API is a Hono application in `app/lib/api/`, and Next.js serves it
   through a single catch-all route handler. The legacy unversioned routes in decision 3 remain
   Next.js handlers until Phase 3 retires them.*

   > **Later change (2026-10-08):** Phase 3 retired them; no Next.js route handler other than the
   > catch-all remains.
   >
   > **Later change (2026-10-21):** the catch-all is gone too. Next.js serves the pages only; the
   > API's host is the standalone process (decision 4, done).

2. **All new routes are mounted under a versioned prefix, `/api/v1/`.** The generic document API,
   branch, history, diff, user and intelligence routes the plan describes all land there. The
   version segment is part of the contract a client depends on; the host serving it is not.

   > **Later change (2026-12-08):** amended by ADR-0084 decision 2. The prefix changes only if
   > the interface's own conventions change (the envelope, `ETag` and `If-Match`, how errors
   > are shaped). A breaking change of shape is a dated revision marked as breaking, from which
   > the hub stops serving the revisions before it.

3. **The existing unversioned routes** (`/api/courses`, `/api/coverage/:moduleId` and the rest)
   are legacy. They are kept working until Phase 3 retires or aliases them, and no client should be
   written against them.

   > **Later change (2026-10-08):** done. All eleven (eight GET list routes, the coverage route,
   > `POST /courses` and `POST /modules`) were removed, not aliased. Coverage is now
   > `GET /api/v1/intelligence/coverage/:moduleId`.

4. **A separate API service remains the destination.** The move happens in Phase 7 or when one
   of these triggers appears first:
   - a plugin that cannot or should not depend on a Next.js deployment;
   - the hosted demo needing the API to scale or deploy independently of the demo UI;
   - a second host (CLI, batch importer) needing the same route code without Next.js.

   Because clients address `/api/v1/...` and never the host, the move is a deployment change:
   the same handlers behind a different server, with the prefix preserved.

   > **Later change (2026-10-21):** done in Phase 7, by the plan rather than a trigger. The
   > separate service is `app/server.ts`, the same Hono application served by Node through
   > `@hono/node-server`, bundled into one file and packaged by `docker/hub.Dockerfile`; the
   > compose file runs store and hub together under the `hub` profile. No handler changed. Next.js
   > remains a second host for development and for the pages; whether it keeps mounting the API
   > once an instance is hosted is a deployment choice, not a contract one.
   >
   > **Later change (2026-10-21, later the same day):** Next.js hosts no API at all. The catch-all
   > route and `@hono/vercel` were removed, so there is one host and one meaning of "hub", and the
   > pages are the viewer, a client of the hub over HTTP (the Status above).

## Consequences

- `PROJECT_CONTEXT.md` and `CLAUDE.md` describe one stack. The "Express vs. Fastify" open question
  is removed.
- Clients (CoQui's `httpHub`, the Phase 7 typed client) are written against `/api/v1/` only.
  Changing the host later does not change them.
- The versioned prefix gives the project a place to make a breaking shape change without breaking
  existing clients. Whether and how versions are negotiated beyond the prefix is deferred to the
  API-evolution candidate (ADR-0039 in `docs/research/adr-candidates.md`).

  > **Later change (2026-10-20):** ADR-0059 (Proposed) takes up the deferral: dated contract
  > revisions and named capabilities declared per request in `Armature-Version` and
  > `Armature-Capabilities` headers, a discovery route, and no handshake. The prefix keeps the
  > meaning decision 2 gives it: the boundary for a breaking shape change.
  >
  > **Later change (2026-12-08):** no longer so. See the note of this date under decision 2.
- Route handlers must not depend on Next.js-only features in ways that would make extraction
  costly. Handlers take a request and return a response; TerminusDB access goes through `app/lib/`.
  A future extraction lifts `app/lib/` and the handlers together.
- The legacy unversioned routes carry a documented expiry (Phase 3) so they do not become a second
  contract by accident.

  > **Later change (2026-10-08):** the expiry was met in Phase 3. TerminusDB access now goes through
  > one HTTP adapter, `app/lib/api/store.ts` (ADR-0055), and the extraction unit is `app/lib/api/`
  > (ADR-0054).
