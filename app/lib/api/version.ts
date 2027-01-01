import type { MiddlewareHandler } from 'hono';
import { hubOf, type HubConfig, type HubRole } from './config';
import { ApiError } from './errors';
import type { OwnerlessBranches } from './authorization';
import { CONCLUSIONS, RUNS_KEPT } from './checks';
import { EVENT_TYPES, EVENTS_BACKLOG, EVENTS_PAGE, EVENTS_WAIT } from './events';
import { tokenMatches } from './localToken';
import { PATH_LIMITS } from './intelligence/paths';
import { readOnlyBranches, remoteOnlyRoutes } from './role';
import type { InstanceProfile } from './workspace/records';

/**
 * The per-request version contract (architecture decision record ADR-0059).
 *
 * Nothing is negotiated up front and the hub keeps nothing between requests.
 * A request may name the contract revision it was written against
 * (`Armature-Version: YYYY-MM-DD`) and the capabilities it relies on
 * (`Armature-Capabilities: a/b, c/d`); the hub answers each request on its
 * own, refusing with a list of what it does support when it cannot honor one,
 * and every response says which revision served it.
 */

/**
 * The revisions this hub serves, newest first. A revision is a dated entry of
 * docs/client-changes.md (ADR-0059 decision 2); version.test.ts checks this
 * list against that file's headings. Revisions under /api/v1 are additive, so
 * a hub at the newest serves every earlier one.
 */
export const REVISIONS = ['2027-01-01', '2026-12-23', '2026-12-16', '2026-12-14', '2026-12-13', '2026-12-12', '2026-12-01', '2026-11-30', '2026-11-25', '2026-11-21', '2026-11-20', '2026-11-16', '2026-11-15', '2026-11-13', '2026-11-12', '2026-11-07', '2026-11-06', '2026-11-05', '2026-11-03', '2026-11-02', '2026-11-01', '2026-10-31', '2026-10-30', '2026-10-22', '2026-10-21', '2026-10-20', '2026-10-18', '2026-10-08', '2026-10-07'] as const;

export const CURRENT_REVISION = REVISIONS[0];
const OLDEST_REVISION = REVISIONS[REVISIONS.length - 1];

export interface Capability {
  /** Every capability the hub defines is `reject`: a client that relies on one the hub lacks is refused, never served under core behavior. */
  fallback: 'reject';
  /** The route paths (as the app's route table spells them) this capability covers; version.test.ts fails on a route under none. */
  routes: string[];
  /** What the behavior's parameters default to, for a client to read before relying on them. */
  settings: Record<string, unknown>;
  /** The roles of hub that serve it, when not every role does (ADR-0065); a hub of another role neither lists nor accepts it. */
  roles?: HubRole[];
}

/**
 * Named features of hub behavior (ADR-0059 decision 4), prefixed `armature`
 * because the hub defined them. Added, never renamed.
 */
export const CAPABILITIES: Record<string, Capability> = {
  'armature/documents': {
    fallback: 'reject',
    routes: ['/api/v1/documents'],
    settings: { batchLimit: 500, historyCount: 20 },
  },
  /**
   * Branches, and since 2026-11-20 the records that make one a workspace (ADR-0072 decisions 2 to 4;
   * routes/workspaces.ts): `workspaces: 'linked'` says a workspace's branch is written only with its link.
   */
  'armature/branches': { fallback: 'reject', routes: ['/api/v1/branches', '/api/v1/workspaces'], settings: { logCount: 20, logPage: 100, workspaces: 'linked' } },
  /**
   * Merge requests (ADR-0072 decision 5; routes/mergeRequests.ts), on a remote hub. `required` names the merges
   * the merge route refuses outside one: any from a workspace, any into `main`.
   */
  'armature/merge-requests': { fallback: 'reject', routes: ['/api/v1/merge-requests'], settings: { required: ['from a workspace', 'into main'] }, roles: ['remote'] },
  'armature/users': { fallback: 'reject', routes: ['/api/v1/users'], settings: {} },
  'armature/intelligence.coverage': {
    fallback: 'reject',
    routes: ['/api/v1/intelligence/coverage'],
    settings: { fullyAssessedAt: 2, overAssessedAbove: 4 },
  },
  'armature/intelligence.alignment': { fallback: 'reject', routes: ['/api/v1/intelligence/alignment'], settings: {} },
  'armature/intelligence.trace': { fallback: 'reject', routes: ['/api/v1/intelligence/trace'], settings: {} },
  'armature/intelligence.impact': { fallback: 'reject', routes: ['/api/v1/intelligence/impact'], settings: {} },
  'armature/intelligence.attestations': { fallback: 'reject', routes: ['/api/v1/intelligence/attestations'], settings: {} },
  'armature/intelligence.item-statistics': { fallback: 'reject', routes: ['/api/v1/intelligence/item-statistics'], settings: {} },
  'armature/intelligence.module-content': { fallback: 'reject', routes: ['/api/v1/intelligence/module-content'], settings: {} },
  /** ADR-0074: a walk the request spells out, among design records only; over a limit is 422 `path_too_large`, never a part. */
  'armature/intelligence.paths': { fallback: 'reject', routes: ['/api/v1/intelligence/paths'], settings: { ...PATH_LIMITS } },
  'armature/export': { fallback: 'reject', routes: ['/api/v1/export'], settings: { profiles: ['full', 'pseudonymous', 'institutional'] } },
  /**
   * Check runs and the requirements that apply to a merge (ADR-0070 decisions 3 to 5; routes/checks.ts), and since
   * 2026-11-15 the event feed (decision 2; routes/events.ts), both roles, and the merge gate (decisions 6 and 7;
   * routes/branches.ts) and the push gate (decision 8; workspace/push.ts), which `gate` names the actions of:
   * `merge` on a remote hub, where merges happen, `push` on a workspace hub (set by `discovery`).
   */
  'armature/checks': {
    fallback: 'reject',
    routes: ['/api/v1/checks', '/api/v1/events'],
    settings: { runsKept: RUNS_KEPT, conclusions: [...CONCLUSIONS], events: [...EVENT_TYPES], eventsPage: EVENTS_PAGE, eventsWait: EVENTS_WAIT, eventsBacklog: EVENTS_BACKLOG, gate: ['merge'] },
  },
  /** What a tool asks a hub about itself, and since 2026-11-05 the two health probes (routes/health.ts). */
  'armature/discover': { fallback: 'reject', routes: ['/api/v1/discover', '/api/v1/schema', '/api/v1/health'], settings: {} },
  /** `localToken` and `actions` are set by `discovery` from the hub's configuration (./localToken.ts). */
  /** Since 2026-11-20 `link`: a workspace is linked to this hub's installation (ADR-0072 decision 2), and `delivery`: its work leaves by a merge request. */
  'armature/workspace': { fallback: 'reject', routes: ['/api/v1/workspace'], settings: { profile: 'full', localToken: 'required', link: 'installation', delivery: 'merge-request' }, roles: ['workspace'] },
  /** The hub authorizes (ADR-0068 decision 7): a 403 `forbidden` is possible, and `GET /users/me` carries the caller's grants. No route of its own. `ownerlessBranches` is set by `discovery` from the instance's rule (ADR-0090). */
  'armature/authorization': { fallback: 'reject', routes: [], settings: {}, roles: ['remote'] },
};

/** The capabilities a hub of this role serves. */
export const capabilitiesOf = (role: HubRole): [string, Capability][] =>
  Object.entries(CAPABILITIES).filter(([, cap]) => !cap.roles || cap.roles.includes(role));

/**
 * The body of GET /api/v1/discover (ADR-0059 decision 6): the hub, not the
 * graph; the same at every ref. Since 2026-11-01 it names the hub's role and
 * what the role refuses (docs/workspace-hub-plan.md §3 and §9): the routes a
 * workspace hub answers `remote_only` under each capability (`remoteOnly`),
 * and the branches it serves only for reading (`readOnlyBranches`); both empty
 * on a remote hub. A workspace hub also lists `armature/workspace`, its
 * routes for creating, listing and reading the status of workspaces, with
 * `localToken: required` (every write carries the pairing key) and
 * `actions`, whether push, bring in and deliver are served as routes
 * (`routes`) or are the program's own (`program`); ./localToken.ts.
 *
 * Since 2026-11-05 it says how to authenticate, in `identity` beside the rest
 * (ADR-0067 decision 9): the resolver, the headers a client may send with
 * what each names, and under `oidc` the issuer, the audience and the client
 * id a native program signs in with; the admission list is not published.
 *
 * Since 2026-11-06 it carries the connection profile, `instance` (below).
 */
export function identityEntry(hub: HubConfig) {
  if (hub.identity === 'oidc' && hub.oidc) {
    const { issuer, audience, clientId } = hub.oidc;
    return {
      resolver: 'oidc',
      headers: { Authorization: 'bearer', 'Armature-Agent': 'agent', 'Armature-User': 'relay' },
      issuer,
      audience,
      ...(clientId ? { clientId } : {}),
    };
  }
  return { resolver: hub.identity, headers: { 'Armature-User': 'person', 'Armature-Agent': 'agent' } };
}

/**
 * Where a person gets Armature Desktop: `docs/install-desktop.md` as the Pages site serves it, which
 * names the file for each system and links the newest release. A constant of the hub's own, since the
 * app and the hub come from one repository, and a fork changes it (docs/desktop-program-plan.md §8).
 *
 * Not the repository's releases page, which lists Armature's releases too once it has them (ADR-0094;
 * GitHub issue #358): GitHub's search of that page reads the notes as well as the titles and matches a
 * tag only whole, so no filter of it shows Desktop's alone. A page of its own and not a section of the
 * guide, since every installed app refuses an address with a query or a fragment in it
 * (`../desktop/settings.ts`, `address`); `settings.test.ts` holds this constant to that rule.
 */
export const PROGRAM_RELEASES = 'https://mossglenn.github.io/armature/install-desktop.html';

/**
 * The connection profile (docs/desktop-program-plan.md §8): what a person
 * confirms before connecting, read before any sign-in, so it holds no secret.
 * The issuer, the audience and the client id are in `identity`.
 *
 * A remote hub says who it is: `name` from ARMATURE_INSTANCE_NAME, else the
 * host of its public address, else the host this request called it by, which
 * the boundary has already checked. The public address comes before the
 * request's so the viewer, which calls the hub `hub` inside the network, sees
 * the name a person would. `api` is absent on a hub with no public name, where
 * a client keeps the address it was given.
 *
 * A workspace hub describes its remote, as the newest clone from that remote
 * copied it, so a tool on the machine learns the instance's name offline; none
 * before the first clone, or when the remote published none.
 */
export async function instanceEntry(hub: HubConfig, hostname: string): Promise<InstanceProfile | undefined> {
  if (hub.role === 'workspace') {
    const records = (await hub.workspaces?.list()) ?? [];
    return records
      .filter((record) => record.remote === hub.remote && record.instance)
      .sort((a, b) => b.clonedAt.localeCompare(a.clonedAt))[0]?.instance;
  }
  const { instanceName, publicUrl } = hub;
  return {
    name: instanceName ?? (publicUrl ? new URL(publicUrl).hostname : hostname),
    ...(publicUrl ? { api: publicUrl } : {}),
    program: { releases: PROGRAM_RELEASES },
  };
}

/**
 * Whether the pairing key a tool sent is this workspace hub's, and, when it
 * is, whom the tool sends as `Armature-User` (since 2026-12-01; GitHub issues #174
 * and #175). Answered only to a request that carries `Armature-Local-Token`,
 * so a tool can check a pasted key before its first write and needs only the
 * key; the owner is named only to a holder of the key, who could write as the
 * owner anyway, never to a request without it. `user` is absent when the hub
 * cannot say: its host gave no owner and its workspaces name none, or two.
 */
async function pairingEntry(hub: HubConfig, sentToken: string): Promise<{ paired: boolean; user?: string }> {
  if (!tokenMatches(sentToken, hub.localToken)) return { paired: false };
  const user = (await hub.owner?.().catch(() => undefined)) ?? (await recordedOwner(hub));
  return { paired: true, ...(user ? { user } : {}) };
}

/** The one owner the workspace records from this hub's remote name, or nothing when they name none or several. */
async function recordedOwner(hub: HubConfig): Promise<string | undefined> {
  const owners = new Set(((await hub.workspaces?.list()) ?? []).filter((r) => r.remote === hub.remote).map((r) => r.ownerExternalId));
  return owners.size === 1 ? [...owners][0] : undefined;
}

export async function discovery(hub: HubConfig, hostname: string, sentToken?: string, ownerless?: OwnerlessBranches) {
  const capabilities: Record<string, Record<string, unknown>> = {};
  for (const [id, cap] of capabilitiesOf(hub.role)) {
    capabilities[id] = { fallback: cap.fallback, ...cap.settings };
  }
  capabilities['armature/documents'].readOnlyBranches = readOnlyBranches(hub.role);
  for (const id of ['armature/branches', 'armature/users']) {
    capabilities[id].remoteOnly = remoteOnlyRoutes(hub.role, id);
  }
  // What the required checks gate on this hub (ADR-0070 decisions 6 and 8): a merge on a remote, where merges happen; a push on a workspace hub.
  capabilities['armature/checks'].gate = hub.role === 'workspace' ? ['push'] : ['merge'];
  // What the instance's rule says of a branch with no owner (ADR-0090 decision 3); left out when the store did not say.
  if (capabilities['armature/authorization'] && ownerless) capabilities['armature/authorization'].ownerlessBranches = ownerless;
  // A workspace hub says whether push, bring in and deliver are routes here or the program's own actions (since 2026-11-03).
  if (capabilities['armature/workspace']) capabilities['armature/workspace'].actions = hub.actionRoutes ? 'routes' : 'program';
  const instance = await instanceEntry(hub, hostname);
  const pairing = hub.role === 'workspace' && sentToken !== undefined ? await pairingEntry(hub, sentToken) : undefined;
  return { role: hub.role, versions: [...REVISIONS], ...(hub.release ? { release: { ...hub.release } } : {}), identity: identityEntry(hub), ...(instance ? { instance } : {}), ...(pairing ? { pairing } : {}), capabilities, schema: { route: '/api/v1/schema' } };
}

const isRevision = (value: string): value is (typeof REVISIONS)[number] =>
  (REVISIONS as readonly string[]).includes(value);

const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Reads both headers, refuses what the hub cannot honor, and stamps every
 * response with the revision that served it. Errors thrown here reach
 * app.onError, which stamps its responses too.
 */
export const negotiate: MiddlewareHandler = async (c, next) => {
  const requested = c.req.header('Armature-Version')?.trim();
  if (requested && !isRevision(requested)) {
    const refuse = (why: string) =>
      new ApiError(400, 'unsupported_version', `This hub does not serve revision ${requested}: ${why}`, {
        requested,
        supported: [...REVISIONS],
      });
    const wellFormed = /^\d{4}-\d{2}-\d{2}$/.test(requested);
    if (!wellFormed) throw refuse('a revision is a date, YYYY-MM-DD');
    if (requested < OLDEST_REVISION) throw refuse(`the oldest it serves is ${OLDEST_REVISION}`);
    if (requested > CURRENT_REVISION) {
      // Decided at acceptance (ADR-0059 decision 3): a newer client may read
      // an older hub, since revisions are additive; it may not write to it,
      // since it may rely on a rule this hub does not enforce.
      if (!READ_METHODS.has(c.req.method)) {
        throw refuse(`the newest it serves is ${CURRENT_REVISION}, and a write from a newer revision may rely on a rule this hub lacks; reads are served`);
      }
    } else {
      throw refuse('it is not a revision of this contract');
    }
  }

  const declared = c.req.header('Armature-Capabilities');
  if (declared) {
    const ids = declared.split(',').map((s) => s.trim()).filter(Boolean);
    const served = capabilitiesOf(hubOf(c).role).map(([id]) => id);
    const unsupported = ids.filter((id) => !served.includes(id));
    if (unsupported.length) {
      throw new ApiError(400, 'unsupported_capability', `This hub does not support ${unsupported.join(', ')}`, {
        unsupported,
        supported: served,
      });
    }
  }

  await next();
  c.header('Armature-Version', CURRENT_REVISION);
};
