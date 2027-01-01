# @armatureproject/client

A thin typed client for the Armature API: every `/api/v1` route as a function, grouped as [the API reference](../../docs/api.md) groups them (`documents`, `branches`, `users`, `checks`, `events`, `intelligence`, `export`, and on a workspace hub `workspace`). It adds nothing the routes do not have. What it carries so a plugin need not:

- the ref: `{ branch }` or `{ ref: '<commit-id>' }` on every read, `main` when neither;
- the commit every response was served from or created, read from the `ETag` and returned as `commit`;
- optimistic concurrency: `ifMatch: '<commit-id>'` on a write becomes `If-Match`, and a moved branch is a thrown `HubError` with code `precondition_failed` (412);
- identity: the `user` given to `createClient` is sent as `Armature-User`, or under a hub's `oidc` resolver the `token` as `Authorization: Bearer` (a string, or a function returning the current one), which every call but `discover()` then needs;
- the write envelopes (`{ message, document }`, `{ message, documents }`, …);
- errors: a non-2xx answer throws `HubError` with the hub's `status`, stable `code`, `message` and the body's other fields as `details` (a merge conflict's `conflicts`, a rule violation's `violations`).

Types come from [`@armatureproject/types`](../types/README.md): `documents.get('LearningObjective', id)` resolves to a `LearningObjective`.

```ts
import { createClient, HubError } from '@armatureproject/client';

const hub = createClient({ baseUrl: 'http://localhost:3100', user: 'demo-designer@example.edu' });
// An AI agent drafting for that person: add agent: 'agent:<tool>/<name>'; the agent is the author, the person's authority applies (ADR-0067 decision 3).
// A workspace hub on this machine: add localToken: process.env.ARMATURE_LOCAL_TOKEN, its pairing key, which every write carries (ADR-0065 decision 7).
// A hub under oidc: token: () => session.accessToken() instead of user; (await hub.discover()).data.identity says which a hub wants (ADR-0067 decisions 1 and 9).

const { data: objectives, commit } = await hub.documents.list('LearningObjective', { branch: 'main' });
const coverage = await hub.intelligence.coverage('how-ai-works', { ref: commit });

await hub.branches.create('round-3');
try {
  await hub.documents.put('DesignNote', 'why-ethics-first', {
    branch: 'round-3',
    message: 'Record why ethics precedes limitations',
    document: { label: 'Module order', rationale: 'SME feedback', subject: ['Module/how-ai-works'] },
  });
} catch (err) {
  if (err instanceof HubError && err.code === 'invariant_violation') console.log(err.details.violations);
}
```

**Checks and the event feed (ADR-0070; since 2026-11-13 and 2026-11-15).** A tool that reacts to changes pulls them, and a tool that judges a commit posts a verdict the hub can require before a merge:

```ts
let { data: { cursor } } = await hub.events.since();                        // no events, a cursor at the present
const { data } = await hub.events.since(cursor, { types: ['commit'], wait: 30 });   // held open until a commit lands, or 30 s
cursor = data.cursor;

const { data: bound } = await hub.checks.requirements({ target: 'main', from: 'round-3' });
await hub.checks.report({ check: 'lint/team', commit: data.events[0].commit!, branch: 'round-3',
  conclusion: 'pass', paramsHash: bound.requirements[0].paramsHash });      // the hash is copied, never computed
```

`branches.merge` then answers a gated merge with `HubError` codes `bring_in_first`, `checks_pending` or `checks_failed`, each with `details.checks` (one `CheckVerdict` per requirement that applied), and takes `overrides: [{ check, reason }]` and `dryRun`; on a workspace hub `workspace.push` and `workspace.mergeRequest.merge` take `overrides` too. A client `timeout` (milliseconds; none by default) shorter than the `wait` asked for ends a held `events.since` first, so set it above the wait. The [schema guide](../../docs/schema-guide.md) §13.5 is the walk-through.

**Merge requests and workspaces** (ADR-0072, since 2026-11-20). A merge into `main`, and a merge from a workspace, is made through a merge request; `branches.merge` answers either with `request_required` unless it is a dry run:

```ts
const { data: request } = await hub.mergeRequests.open({ source: 'round-3', target: 'main', message: 'Round 3, reviewed' });
const { data: { health } } = await hub.mergeRequests.get(request['@id']);   // what a merge would meet now: computed on the read, never stored
if (health?.mergeable) await hub.mergeRequests.merge(request['@id']);       // as whoever may merge into main; the gate's refusals as branches.merge gives them
```

A *workspace* is a branch linked to one installation of the desktop app, and only that installation's desktop hub writes it: a write from any other client is `held_elsewhere` (`workspaces.get(branch)` says whether a branch is one, 404 when not). A tool beside the desktop app writes to the desktop hub, as before, and reads where the work is with `workspace.mergeRequest.get(name)`. The option `workspaceLink` is the desktop hub's own; no other client sets it.

**Testing a plugin without a server.** `createClient` takes a `fetch`. Hand it a Hono app's `request` and every call runs in-process; the hub's own contract test does exactly this (`app/lib/api/client.test.ts`):

```ts
const hub = createClient({ baseUrl: 'http://hub.test', user: '…', fetch: (input, init) => app.request(input, init) });
```

**Deadlines and cancellation.** `timeout` gives every call a deadline in milliseconds, its body included, after which it rejects with the fetch's `TimeoutError`; `signal` cancels every call when it aborts (`AbortError`). Both are client options, so for a signal per request (an incoming request's own, say) create a client per request. There is no default deadline and no retry. A write that timed out may have landed: re-read, or retry with `ifMatch`, rather than resend it blindly.

```ts
const hub = createClient({ baseUrl: process.env.ARMATURE_HUB_URL!, user: '…', timeout: 10_000, signal: request.signal });
```

**Installing it in another repository.** Neither package is published to a registry (the project's npm scope is `@armatureproject`, registered 2026-12-26 and still empty); another repository installs both by git reference, the types first, since the client takes them as a peer dependency (it uses the copy you install rather than fetching its own). With pnpm:

```sh
pnpm add github:mossglenn/armature#path:packages/types github:mossglenn/armature#path:packages/client
```

To pin a commit, put it before the path: `github:mossglenn/armature#<commit>&path:packages/client` (and the same commit for the types). npm cannot install a package from a subdirectory of a repository; use pnpm, or check the repository out beside yours and install the two directories by path.

Both packages ship TypeScript source and no build, so the importing tool compiles them:

- **Next.js** compiles a dependency's source only when told to, in `next.config`: `transpilePackages: ['@armatureproject/client', '@armatureproject/types']`. Without it the build fails with "Unknown module type" on `src/index.ts`.
- **Vitest, `tsx` and Vite** compile them as they are.
- **Node alone** does not: it refuses to strip types from files under `node_modules`. Run scripts through `tsx`.
- **`tsc`** checks their source with your options (`skipLibCheck` covers declaration files only); they compile under `strict`.

CI installs both packages this way on every change, with pnpm outside this repository's workspace, and runs them under `tsc`, Vitest, `tsx` and a Next build (`install-check/run.sh`).

**The version contract (ADR-0059).** Every call sends `Armature-Version: <CLIENT_REVISION>`, the contract revision this client was written against, and every result carries the revision the hub served it under as `version`. A hub that does not serve the client's revision throws `HubError` with code `unsupported_version` and `details.supported`; a hub *older* than the client serves reads and refuses writes, so a client ahead of its hub can look but stops before its first commit. Pass `capabilities: ['armature/intelligence.coverage', …]` to be refused by name (`unsupported_capability`) when a hub lacks a feature, `version: null` to send no revision, and call `hub.discover()` to ask a hub about itself first. `hub.schema({ ref })` returns the schema graph at a commit, so a tool discovers types from the hub rather than from a copy of `schema.json`.
