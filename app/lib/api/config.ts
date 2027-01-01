import type { Context } from 'hono';
import type { JWTVerifyGetKey } from 'jose';
import type { RunStore } from './checks';
import type { EventFeed } from './events';
import type { WorkspaceRecords } from './workspace/records';
import { workspaceStore } from './workspace/store';
import { createStore, storeConfigFromEnv, type Ref, type Store, type StoreConfig } from './store';

/**
 * A hub's configuration, carried on each request rather than read from the
 * environment where it is used.
 *
 * One process has always been one hub, so every setting used to be read from
 * `process.env` at its point of use. The workspace hub plan's cycle test
 * (docs/workspace-hub-plan.md §13) runs a remote hub and a workspace hub in one
 * process, each with its own store and role, so a setting is now read from the
 * request's `HubConfig`: `createApp` takes a source of one, and the default
 * source reads the environment on every request, so an operator or a test that
 * changes a variable is still obeyed at the next request. Besides the store's
 * own default (`storeConfigFromEnv`, for the operator tools and the tests), this
 * module is the only one under `app/lib/api/` that reads the environment, and
 * no route makes a store except through `storeFor`; a test reads the modules
 * for both.
 */
/** A remote hub, as built, or a workspace hub on one person's machine (ADR-0065; ./role.ts). */
export type HubRole = 'remote' | 'workspace';
const ROLES: readonly HubRole[] = ['remote', 'workspace'];

/**
 * What the `oidc` resolver verifies a token against (ADR-0067 decision 1;
 * ./oidc.ts), read when ARMATURE_IDENTITY=oidc and refused incomplete.
 */
export interface OidcConfig {
  /** ARMATURE_OIDC_ISSUER: the identity provider's issuer identifier, the token's `iss`, compared as a string. */
  issuer: string;
  /** ARMATURE_OIDC_AUDIENCE: this hub as the provider names it, the token's `aud`. */
  audience: string;
  /** ARMATURE_OIDC_CLIENT_ID: the client id a native program signs in with, published by `GET /discover` (decision 9); optional. */
  clientId?: string;
  /** ARMATURE_OIDC_JWKS_URL: where the issuer's keys are, when not at the address its metadata names; optional. */
  jwksUrl?: string;
  /**
   * ARMATURE_OIDC_ADMIT (decision 1, note of 2026-10-30): who is registered on first encounter. An entry
   * with `://` is an issuer, any other an email domain matched against the token's `email`; empty admits no one.
   */
  admit: { issuers: ReadonlySet<string>; domains: ReadonlySet<string> };
  /**
   * ARMATURE_OIDC_SERVICES (decision 4, note of 2026-11-12): the client ids that are services, such as the
   * viewer's and a relay's. A token is a service's only when its client is listed here and it carries no
   * `name`; every other token is a person's. Empty, no token is a service's.
   */
  services: ReadonlySet<string>;
  /** The issuer's keys, when a host or a test supplies them; absent, fetched from the issuer and kept (./oidc.ts). */
  keys?: JWTVerifyGetKey;
}

export interface HubConfig {
  /** ARMATURE_ROLE; `remote` by default. */
  role: HubRole;
  /** The remote hub's address, ARMATURE_REMOTE_URL without a trailing slash; required, and only read, when the role is `workspace`. */
  remote?: string;
  /** ARMATURE_WORKSPACE_DIR, the folder a workspace hub keeps its workspaces' records in; required, and only read, when the role is `workspace`. The host turns it into `workspaces`. */
  workspaceDir?: string;
  /**
   * A workspace hub's credential for its remote under `oidc` (ADR-0067 decision 2, note of 2026-11-05):
   * the owner's bearer token, as the host supplies it on each call. The desktop program signs the
   * person in and refreshes from its keychain; `app/server.ts` takes ARMATURE_REMOTE_TOKEN as given.
   * Absent, the remote runs under `header` and every call carries the owner's external identifier.
   * Never read on a remote hub.
   */
  remoteToken?: () => Promise<string>;
  /**
   * Drops the access token `remoteToken` last gave, so its next call asks the provider for a new one.
   * Called when the remote refuses the token as `invalid_token` (its issuer's keys changed under a
   * token still in its lifetime); the request is then sent once more. A host whose token is fixed
   * (`ARMATURE_REMOTE_TOKEN`) has nothing to drop and leaves this out.
   */
  forgetRemoteToken?: () => void;
  /**
   * The store, read when a route makes one, so a request that needs none (GET /discover)
   * never requires the TERMINUS_* variables. On a workspace hub the host replaces it with
   * the file-backed store opened in `workspaceDir`, the one local store (ADR-0066 decision 4).
   */
  store: () => StoreConfig;
  /** The identity resolver's name (ADR-0032), ARMATURE_IDENTITY; `header` by default. */
  identity: string;
  /** The `oidc` resolver's settings; present exactly when `identity` is `oidc`. */
  oidc?: OidcConfig;
  /** ARMATURE_INSTANCE_NAME: what `GET /discover`'s `instance.name` says of a remote hub; unset, its host name (docs/desktop-program-plan.md §8). */
  instanceName?: string;
  /**
   * ARMATURE_PUBLIC_URL: where a client beyond this server reaches the hub, `GET /discover`'s `instance.api`.
   * Read only under `oidc`: only then is a hub published (ADR-0067 decision 7, note), so a hub under `header`
   * has no public name and the compose file can derive the address without knowing the resolver.
   */
  publicUrl?: string;
  /** Host names the hub answers besides loopback, lower case (ADR-0067 decision 7). */
  allowedHosts: ReadonlySet<string>;
  /**
   * Web origins the hub serves, lower case (ADR-0067 decision 7): ARMATURE_ALLOWED_ORIGINS, and under `oidc`
   * the site's own (`siteOrigins`), where people sign in in a browser and call the hub from.
   */
  allowedOrigins: ReadonlySet<string>;
  /** A workspace hub's records of its workspaces (./workspace/records.ts); the host gives a folder, a test memory. */
  workspaces?: WorkspaceRecords;
  /** ARMATURE_SNAPSHOTS: how many remote commits a workspace holds as snapshots (plan §16 question 3); reads at the rest are forwarded. */
  snapshotBudget: number;
  /**
   * A workspace hub's pairing key (ADR-0065 decision 7, note; ./localToken.ts): ARMATURE_LOCAL_TOKEN, or
   * drawn by the host at start when unset. Every write to a workspace hub carries it as `Armature-Local-Token`;
   * a workspace hub with none refuses every write. Unused on a remote hub.
   */
  localToken?: string;
  /**
   * A workspace hub's owner as a paired tool sends them in `Armature-User`, for `GET /discover`'s `pairing`
   * (since 2026-12-01, GitHub issue #175): the desktop app's core supplies it (the identifier under `header`, the
   * remote's answer under `oidc`, so it may fail offline or signed out, and is asked at each call). Absent, the
   * hub names the one owner its workspace records agree on, if they agree. Never read on a remote hub.
   */
  owner?: () => Promise<string | undefined>;
  /**
   * This installation, on a workspace hub (ADR-0072 decision 2): the identifier its host drew once and keeps,
   * which the hub sends to its remote as `Armature-Workspace-Link` and links its workspaces to, and the name
   * the owner gave this computer, if any, sent as a link's label. The desktop app keeps both in its settings;
   * `app/server.ts` takes ARMATURE_INSTALLATION and ARMATURE_INSTALLATION_NAME, or keeps a drawn identifier in
   * the hub's folder. Not a secret. Never read on a remote hub.
   */
  installation?: { id: string; label?: string };
  /**
   * Whether a workspace hub serves push, bring in and deliver as routes, ARMATURE_WORKSPACE_ACTIONS=routes
   * (./localToken.ts): the desktop program's own actions, offered as routes to the compose profile and the
   * suites until the program exists; false by default, and never read on a remote hub.
   */
  actionRoutes: boolean;
  /** The key the pseudonymous and institutional export profiles hash with (ADR-0031); absent, a random one per export. */
  exportKey?: string;
  /**
   * The check runs and the life of the hub, when a host runs more than one app as one hub: the desktop
   * program serves one and performs its actions through another (app/lib/desktop/core.ts), and a push
   * there is gated by the runs a plugin posted to the first (ADR-0070 decision 8). Absent, each app
   * holds its own (`createApp`).
   */
  runs?: RunStore;
  feed?: EventFeed;
  /**
   * The product this hub is part of and that product's version, `GET /discover`'s `release` (ADR-0094
   * decision 7; since 2026-12-23): Armature on a hub `app/server.ts` serves, from `app/package.json`, and
   * Armature Desktop in the desktop app, from its own version. Given by the host, since nothing under
   * `lib/api/` reads a file beside it; absent, discovery leaves it out. For a person to read: a client
   * decides by revision and capability, never by this.
   */
  release?: HubRelease;
}

/** A product of ADR-0094 decision 1 and its version, as its own version files hold it. */
export interface HubRelease {
  product: 'Armature' | 'Armature Desktop';
  version: string;
}

// The request's configuration under `hub`, typed for every route group.
declare module 'hono' {
  interface ContextVariableMap {
    hub: HubConfig;
  }
}

/** A name as compared: lower case, without the trailing dot of a fully qualified name. */
export const bareName = (name: string) => name.toLowerCase().replace(/\.$/, '');

/** A comma-separated setting as a set of bare names. */
const list = (raw: string | undefined): ReadonlySet<string> =>
  new Set(
    (raw ?? '')
      .split(',')
      .map((entry) => bareName(entry.trim()))
      .filter(Boolean)
  );

/**
 * The web origins of ARMATURE_SITE, the address the compose file's Caddy serves the viewer at: the page a
 * person signs in on in a browser (app/app/me/; docs/browser-repair-plan.md §5) calls the hub from there, so
 * under `oidc` the hub serves it without a second setting to keep in step (GitHub issue #373). Caddy takes
 * the address in three forms, each handled: a domain (`armature.example.org`, served over https), an address
 * with its scheme (`http://armature.rehearsal`), and a port alone (`:80`, any address), which names no
 * origin; several may be listed, separated by commas or spaces. A wildcard names no one origin and is left out.
 */
export function siteOrigins(raw: string | undefined): string[] {
  const origins: string[] = [];
  for (const entry of (raw ?? '').split(/[\s,]+/).filter(Boolean)) {
    if (entry.startsWith(':') || entry.includes('*')) continue;
    try {
      origins.push(bareName(new URL(entry.includes('://') ? entry : `https://${entry}`).origin));
    } catch {
      // Not an address this can read: Caddy refuses it at its own start, which says so.
    }
  }
  return origins;
}

/** The remote's address as given: an http or https URL; throws otherwise. */
function remoteUrl(raw: string | undefined): string {
  const value = raw?.trim().replace(/\/+$/, '');
  if (!value) throw new Error('ARMATURE_REMOTE_URL is required when ARMATURE_ROLE=workspace');
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`ARMATURE_REMOTE_URL=${value} is not a URL`);
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`ARMATURE_REMOTE_URL=${value} is not an http or https address`);
  }
  return value;
}

/** The folder for a workspace hub's records, as given; throws when absent. */
function workspaceDir(raw: string | undefined): string {
  const value = raw?.trim();
  if (!value) throw new Error('ARMATURE_WORKSPACE_DIR is required when ARMATURE_ROLE=workspace');
  return value;
}

/** A token given once in the environment, handed over as it is on every call. */
const remoteToken = (value: string) => async () => value;

/**
 * ARMATURE_REMOTE_TOKEN for the remote ARMATURE_REMOTE_URL names. A bearer
 * token never travels in the clear except to this machine: over plain `http`
 * the remote is a loopback host, or the instance a rehearsal
 * (ARMATURE_REHEARSAL=1), as the issuer's rule is (`httpUrl`); the desktop
 * program holds its own remote to the same (`insecure_remote`). Until
 * 2026-11-16 the token went to any `http` address (the 2026-11-09 review's W5).
 */
function tokenForRemote(env: Readonly<Record<string, string | undefined>>): () => Promise<string> {
  const remote = new URL(remoteUrl(env.ARMATURE_REMOTE_URL));
  if (remote.protocol === 'http:' && !isLoopbackHost(remote.hostname) && !rehearsal(env.ARMATURE_REHEARSAL)) {
    throw new Error(
      `ARMATURE_REMOTE_TOKEN would be sent to ${remote.origin} over plain http; give the remote's https address, or set ARMATURE_REHEARSAL=1 for a rehearsal that is never a deployment`
    );
  }
  return remoteToken((env.ARMATURE_REMOTE_TOKEN ?? '').trim());
}

/** The snapshot budget as given: a whole number of commits per workspace; 20 when unset (ADR-0066, Verification: measured on the seed). */
export const DEFAULT_SNAPSHOT_BUDGET = 20;
function snapshotBudget(raw: string | undefined): number {
  if (raw === undefined || raw.trim() === '') return DEFAULT_SNAPSHOT_BUDGET;
  const value = Number(raw.trim());
  if (!Number.isInteger(value) || value < 0) throw new Error(`ARMATURE_SNAPSHOTS=${raw} is not a whole number of commits`);
  return value;
}

/** A loopback name as a URL gives it: localhost, its IPv4 and IPv6 addresses, or a name under `.localhost` (RFC 6761). */
const isLoopbackHost = (hostname: string): boolean =>
  hostname === 'localhost' || hostname.endsWith('.localhost') || hostname === '[::1]' || /^127(\.\d{1,3}){3}$/.test(hostname);

/**
 * An http or https address as given, without a trailing slash; throws naming
 * the variable otherwise. Plain `http` is taken only for a loopback host, or
 * when `rehearsal` says the instance is one (ARMATURE_REHEARSAL=1): under
 * `oidc` these are the addresses the hub fetches its signing keys from and
 * publishes for tokens to be sent to, and neither travels in the clear on a
 * deployment (the 2026-11-09 review's A5).
 */
function httpUrl(variable: string, raw: string | undefined, rehearsal: boolean): string {
  const value = raw?.trim().replace(/\/+$/, '');
  if (!value) throw new Error(`${variable} is required when ARMATURE_IDENTITY=oidc`);
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${variable}=${value} is not a URL`);
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error(`${variable}=${value} is not an http or https address`);
  if (url.protocol === 'http:' && !rehearsal && !isLoopbackHost(url.hostname)) {
    throw new Error(`${variable}=${value} is plain http on a host that is not loopback; use https, or set ARMATURE_REHEARSAL=1 for a rehearsal that is never a deployment`);
  }
  return value;
}

/** ARMATURE_REHEARSAL: `1`, or unset; anything else is refused, so a misspelled value never passes for either. */
function rehearsal(raw: string | undefined): boolean {
  const value = raw?.trim();
  if (!value) return false;
  if (value === '1') return true;
  throw new Error(`ARMATURE_REHEARSAL=${value} is not a setting (1, or unset)`);
}

/** ARMATURE_PUBLIC_URL as given, without a trailing slash, when the hub is published; a value that is not an address stops the hub at start. */
const publicUrl = (raw: string | undefined, rehearsed: boolean): string | undefined =>
  raw?.trim() ? httpUrl('ARMATURE_PUBLIC_URL', raw, rehearsed) : undefined;

/**
 * The `oidc` resolver's settings from the environment: the issuer and the
 * audience are required, the rest optional. The admission list is split by
 * shape: an issuer is a URL, an email domain is not. The services are client
 * ids, listed (decision 4, note of 2026-11-12).
 */
function oidcConfig(env: Readonly<Record<string, string | undefined>>): OidcConfig {
  const rehearsed = rehearsal(env.ARMATURE_REHEARSAL);
  const issuer = httpUrl('ARMATURE_OIDC_ISSUER', env.ARMATURE_OIDC_ISSUER, rehearsed);
  const audience = env.ARMATURE_OIDC_AUDIENCE?.trim();
  if (!audience) throw new Error('ARMATURE_OIDC_AUDIENCE is required when ARMATURE_IDENTITY=oidc');
  const admit = { issuers: new Set<string>(), domains: new Set<string>() };
  for (const entry of (env.ARMATURE_OIDC_ADMIT ?? '').split(',').map((e) => e.trim()).filter(Boolean)) {
    if (entry.includes('://')) admit.issuers.add(entry.replace(/\/+$/, ''));
    else admit.domains.add(bareName(entry));
  }
  return {
    issuer,
    audience,
    ...(env.ARMATURE_OIDC_CLIENT_ID?.trim() ? { clientId: env.ARMATURE_OIDC_CLIENT_ID.trim() } : {}),
    ...(env.ARMATURE_OIDC_JWKS_URL?.trim() ? { jwksUrl: httpUrl('ARMATURE_OIDC_JWKS_URL', env.ARMATURE_OIDC_JWKS_URL, rehearsed) } : {}),
    admit,
    // Client ids as given: a provider compares them exactly, so nothing is lowered.
    services: new Set((env.ARMATURE_OIDC_SERVICES ?? '').split(',').map((e) => e.trim()).filter(Boolean)),
  };
}

/** ARMATURE_INSTALLATION and ARMATURE_INSTALLATION_NAME as given: an identifier of the shape a link takes, and one line for the label. */
function installation(env: Readonly<Record<string, string | undefined>>): { id: string; label?: string } | undefined {
  const id = env.ARMATURE_INSTALLATION?.trim();
  const label = env.ARMATURE_INSTALLATION_NAME?.trim();
  if (!id) {
    if (label) throw new Error('ARMATURE_INSTALLATION_NAME names this computer for the installation ARMATURE_INSTALLATION identifies; set that too, or neither');
    return undefined;
  }
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(id)) throw new Error('ARMATURE_INSTALLATION must be 16 to 128 letters, digits, hyphens or underscores');
  if (label && (label.length > 100 || /[\r\n]/.test(label))) throw new Error('ARMATURE_INSTALLATION_NAME must be one line of at most 100 characters');
  return { id, ...(label ? { label } : {}) };
}

/** Whether the host asked for the program's actions as routes: `routes`, or unset; anything else is refused. */
function actionRoutes(raw: string | undefined): boolean {
  const value = raw?.trim();
  if (!value) return false;
  if (value === 'routes') return true;
  throw new Error(`ARMATURE_WORKSPACE_ACTIONS=${value} is not a setting (routes, or unset)`);
}

/**
 * The hub's configuration from the environment (app/server.ts lists the
 * variables); throws on a role it does not know or a workspace hub without a
 * remote or a folder, which the entry reads once at startup so the hub never starts with one.
 */
export function configFromEnv(env: Readonly<Record<string, string | undefined>> = process.env): HubConfig {
  const role = env.ARMATURE_ROLE?.trim() || 'remote';
  if (!(ROLES as readonly string[]).includes(role)) {
    throw new Error(`ARMATURE_ROLE=${role} names no role (known: ${ROLES.join(', ')})`);
  }
  // The role names the store: a workspace hub runs over the folder of ADR-0066, opened by
  // its host, and a remote hub over TerminusDB. The setting that chose between them while
  // TerminusDB was the test bed (ARMATURE_STORE, 2026-11-02) is retired by decision 4 of
  // that ADR, and refused rather than ignored so a stale .env.local is noticed.
  if (env.ARMATURE_STORE?.trim()) {
    throw new Error('ARMATURE_STORE is retired (ADR-0066 decision 4): a workspace hub runs over the folder in ARMATURE_WORKSPACE_DIR, a remote hub over TerminusDB');
  }
  const identity = env.ARMATURE_IDENTITY?.trim() || 'header';
  // A workspace hub resolves its owner from the trusted header and signs in to its
  // remote from its host (ADR-0067 decision 2; docs/workspace-hub-plan.md §7).
  if (identity === 'oidc' && role === 'workspace') {
    throw new Error('ARMATURE_IDENTITY=oidc is a remote hub\'s resolver; a workspace hub runs under header (ADR-0067 decision 8)');
  }
  return {
    role: role as HubRole,
    ...(role === 'workspace' ? { remote: remoteUrl(env.ARMATURE_REMOTE_URL), workspaceDir: workspaceDir(env.ARMATURE_WORKSPACE_DIR) } : {}),
    ...(role === 'workspace' && env.ARMATURE_REMOTE_TOKEN?.trim() ? { remoteToken: tokenForRemote(env) } : {}),
    store: () => storeConfigFromEnv(env),
    snapshotBudget: snapshotBudget(env.ARMATURE_SNAPSHOTS),
    ...(role === 'workspace' && env.ARMATURE_LOCAL_TOKEN?.trim() ? { localToken: env.ARMATURE_LOCAL_TOKEN.trim() } : {}),
    actionRoutes: role === 'workspace' && actionRoutes(env.ARMATURE_WORKSPACE_ACTIONS),
    ...(role === 'workspace' && installation(env) ? { installation: installation(env) } : {}),
    identity,
    ...(identity === 'oidc' ? { oidc: oidcConfig(env), publicUrl: publicUrl(env.ARMATURE_PUBLIC_URL, rehearsal(env.ARMATURE_REHEARSAL)) } : {}),
    ...(role === 'remote' && env.ARMATURE_INSTANCE_NAME?.trim() ? { instanceName: env.ARMATURE_INSTANCE_NAME.trim() } : {}),
    allowedHosts: list(env.ARMATURE_ALLOWED_HOSTS),
    allowedOrigins: new Set([...list(env.ARMATURE_ALLOWED_ORIGINS), ...(identity === 'oidc' ? siteOrigins(env.ARMATURE_SITE) : [])]),
    exportKey: env.ARMATURE_EXPORT_KEY?.trim() || undefined,
  };
}

/** The request's configuration, set by the app's first middleware. */
export function hubOf(c: Context): HubConfig {
  const hub: HubConfig | undefined = c.get('hub');
  if (!hub) throw new Error('No hub configuration on the request; mount the routes through createApp');
  return hub;
}

/**
 * A store for one request, bound to the ref it resolved, in the request's
 * hub's database. On a workspace hub a read this hub cannot serve is forwarded
 * to the remote as the caller (plan §8), so the caller's external identifier
 * travels with the store; under `header` that is the header as sent, and the
 * remote resolves it again.
 */
export function storeFor(c: Context, ref: Ref): Store {
  return storeOf(hubOf(c), ref, c.req.header('Armature-User')?.trim() || undefined);
}

/**
 * A store of a hub's own database, for work the hub does outside a request's
 * context (a workspace hub's push). On a workspace hub with records it is the
 * workspace store (./workspace/store.ts), which answers remote commit
 * identifiers too; a remote hub's is the adapter as it is.
 */
export function storeOf(hub: HubConfig, ref: Ref, as?: string): Store {
  const store = createStore(ref, hub.store());
  return hub.role === 'workspace' && hub.workspaces ? workspaceStore(hub, store, as) : store;
}
