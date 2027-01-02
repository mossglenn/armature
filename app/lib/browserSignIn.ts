import * as oauth from 'oauth4webapi';

/**
 * A person's sign-in on the viewer's pages (docs/browser-repair-plan.md §5 and
 * §6 step 4; GitHub issue #373): the authorization code flow with PKCE (Proof
 * Key for Code Exchange) for a browser, a public client with no secret, run in
 * the person's own browser against the instance's sign-in provider, through
 * `oauth4webapi` (the author of `jose`, which the hub verifies tokens with).
 *
 *   1. `beginSignIn` reads `<issuer>/.well-known/openid-configuration`, its
 *      `issuer` checked against the one the viewer is configured with, draws a
 *      `code_verifier` and a `state`, keeps both in `sessionStorage` for the
 *      redirect, and answers the provider's address to send the browser to.
 *   2. The provider sends the browser back to the page with `code` and
 *      `state`; `finishSignIn` takes that address, removes what it kept,
 *      checks `state` (and `iss`, RFC 9207, when the provider sends it), and
 *      exchanges the code with the verifier at the token endpoint.
 *
 * What the page then holds is the access token, in memory only (the plan's
 * §5: "the token stays in the page's memory"): never in storage, never in the
 * address, never sent to the viewer's server, which keeps its own read-only
 * credential (./viewerToken.ts). A reload forgets it, and the person signs in
 * again, which the provider's own session usually makes one redirect. No
 * refresh token is asked for (`offline_access` is the desktop app's, whose
 * keychain keeps one); when the token expires the page says so.
 *
 * Only the verifier and `state` touch storage, in `sessionStorage`, one tab's,
 * for the seconds of the redirect; they are removed on the way back whatever
 * the outcome. The verifier is useless without a code the provider sends only
 * to the registered address.
 *
 * Nothing here imports the API or the rest of the viewer: the page is a client
 * of the hub over HTTP (ADR-0054), and this module is a client of the provider.
 */

/** What the page is configured with, from the viewer's own settings (../signInSettings.ts). */
export interface SignInSettings {
  /** The sign-in provider's issuer, ARMATURE_OIDC_ISSUER, compared as a string with what its metadata says. */
  issuer: string;
  /** The browser client registered at the provider, ARMATURE_OIDC_WEB_CLIENT_ID; a public client with PKCE. */
  clientId: string;
  /** `true` under ARMATURE_REHEARSAL=1, when the provider may be plain http off loopback. */
  rehearsal?: boolean;
  /** ARMATURE_OIDC_SCOPE, asked for after OpenID Connect's own scopes so the provider issues a token for the hub (./oidcScope.ts). */
  scope?: string;
}

/** What a finished sign-in gives the page, held in its memory. */
export interface Session {
  accessToken: string;
  /** When the access token expires, in milliseconds since the epoch; absent when the provider did not say. */
  expiresAt?: number;
  /** Sent back as `id_token_hint` when signing out at the provider. */
  idToken?: string;
  /** The provider's end-session endpoint (OpenID Connect RP-Initiated Logout 1.0), when it names one. */
  endSession?: string;
}

/** Where the verifier and `state` wait during the redirect: `sessionStorage`, or a stand-in in a test. */
export type PendingStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** How the module reaches the provider; replaceable in a test. */
export type FetchLike = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

interface Options {
  store: PendingStore;
  fetch?: FetchLike;
  /** The clock, for the expiry; replaceable in a test. */
  now?: () => number;
}

/**
 * A sign-in that did not go through, with words for the person on the page.
 * `reason` is for whoever reads the browser's console or a report: the
 * provider's error code, or one of this module's.
 */
export class SignInError extends Error {
  constructor(
    message: string,
    readonly reason: string
  ) {
    super(message);
    this.name = 'SignInError';
  }
}

/** The key the pending sign-in is kept under; one per tab, so two tabs do not take each other's. */
export const PENDING_KEY = 'armature.sign-in.pending';

/** Each request to the provider ends within this, so a provider that does not answer says so. */
const PROVIDER_TIMEOUT_MS = 10_000;

// OpenID Connect's scope names, which the hub reads `sub`, `email` and `email_verified` from (ADR-0067 decision 1).
// vocabulary-allow: profile
const SCOPE = 'openid profile email';

interface Pending {
  verifier: string;
  state: string;
  redirectUri: string;
  issuer: string;
  clientId: string;
}

function requestOptions(settings: SignInSettings, fetch: FetchLike | undefined) {
  return {
    signal: () => AbortSignal.timeout(PROVIDER_TIMEOUT_MS),
    ...(fetch ? { [oauth.customFetch]: fetch } : {}),
    // oauth4webapi refuses plain http; the hub's rule is the same, loopback and rehearsals excepted (lib/api/config.ts).
    ...(allowsHttp(settings) ? { [oauth.allowInsecureRequests]: true } : {}),
  };
}

/** Whether plain http is allowed: on loopback, or under ARMATURE_REHEARSAL=1, the rule the hub and the viewer's credential apply. */
function allowsHttp(settings: SignInSettings): boolean {
  if (settings.rehearsal) return true;
  const { hostname } = new URL(settings.issuer);
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]' || hostname.endsWith('.localhost');
}

async function metadata(settings: SignInSettings, fetch: FetchLike | undefined): Promise<oauth.AuthorizationServer> {
  const issuer = new URL(settings.issuer);
  if (issuer.protocol !== 'https:' && !allowsHttp(settings)) {
    throw new SignInError(`The sign-in provider ${settings.issuer} is not https`, 'insecure_issuer');
  }
  let response: Response;
  try {
    response = await oauth.discoveryRequest(issuer, { algorithm: 'oidc', ...requestOptions(settings, fetch) });
  } catch {
    throw new SignInError('The sign-in provider did not answer. Try again in a moment.', 'issuer_unreachable');
  }
  try {
    return await oauth.processDiscoveryResponse(issuer, response);
  } catch (err) {
    // The most likely cause is a provider that names another issuer than the one configured.
    throw new SignInError(`The sign-in provider's settings could not be read (${describe(err)})`, 'issuer_metadata');
  }
}

/**
 * Starts a sign-in: keeps the verifier and `state` and answers the address to
 * send the browser to. `redirectUri` is the page's own address, registered at
 * the provider for this client.
 */
export async function beginSignIn(settings: SignInSettings, redirectUri: string, options: Options): Promise<URL> {
  const as = await metadata(settings, options.fetch);
  if (!as.authorization_endpoint) throw new SignInError('The sign-in provider names no authorization endpoint', 'issuer_metadata');
  const verifier = oauth.generateRandomCodeVerifier();
  const state = oauth.generateRandomState();
  const pending: Pending = { verifier, state, redirectUri, issuer: settings.issuer, clientId: settings.clientId };
  options.store.setItem(PENDING_KEY, JSON.stringify(pending));

  const url = new URL(as.authorization_endpoint);
  url.searchParams.set('client_id', settings.clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', settings.scope ? `${SCOPE} ${settings.scope}` : SCOPE);
  url.searchParams.set('code_challenge', await oauth.calculatePKCECodeChallenge(verifier));
  url.searchParams.set('code_challenge_method', 'S256');
  url.searchParams.set('state', state);
  return url;
}

/** Whether an address is the provider's answer to a sign-in: it carries a code or an error. */
export function isSignInAnswer(url: URL): boolean {
  return url.searchParams.has('code') || url.searchParams.has('error');
}

/**
 * Finishes a sign-in from the address the provider sent the browser back to.
 * The pending sign-in is removed first, so an answer is used once whatever
 * happens. The caller clears the address itself before calling, so the code
 * is in no history entry and no `Referer`.
 */
export async function finishSignIn(settings: SignInSettings, answer: URL, options: Options): Promise<Session> {
  const kept = options.store.getItem(PENDING_KEY);
  options.store.removeItem(PENDING_KEY);
  const pending = parsePending(kept);
  // A sign-in started in another tab, a stale answer reopened from history, or one this page never asked for.
  if (!pending || pending.state !== answer.searchParams.get('state')) {
    throw new SignInError('This sign-in was not started on this page, or it was started again since. Sign in again.', 'state_mismatch');
  }
  if (pending.issuer !== settings.issuer || pending.clientId !== settings.clientId) {
    throw new SignInError("The instance's sign-in settings changed during the sign-in. Sign in again.", 'settings_changed');
  }

  const as = await metadata(settings, options.fetch);
  const client: oauth.Client = { client_id: settings.clientId };
  let params: URLSearchParams;
  try {
    params = oauth.validateAuthResponse(as, client, answer, pending.state);
  } catch (err) {
    if (err instanceof oauth.AuthorizationResponseError) {
      const reason = err.error;
      const description = err.error_description;
      if (reason === 'access_denied') throw new SignInError('The sign-in was cancelled at the sign-in provider.', reason);
      throw new SignInError(`The sign-in provider refused the sign-in${description ? `: ${description}` : ''} (${reason})`, reason);
    }
    throw new SignInError(`The sign-in provider's answer could not be checked (${describe(err)})`, 'invalid_answer');
  }

  let tokens: oauth.TokenEndpointResponse;
  try {
    const response = await oauth.authorizationCodeGrantRequest(as, client, oauth.None(), params, pending.redirectUri, pending.verifier, requestOptions(settings, options.fetch));
    tokens = await oauth.processAuthorizationCodeResponse(as, client, response);
  } catch (err) {
    if (err instanceof oauth.ResponseBodyError) {
      throw new SignInError(`The sign-in provider refused the sign-in${err.error_description ? `: ${err.error_description}` : ''} (${err.error})`, err.error);
    }
    if (err instanceof TypeError) throw new SignInError('The sign-in provider did not answer. Try again in a moment.', 'issuer_unreachable');
    throw new SignInError(`The sign-in provider's answer could not be checked (${describe(err)})`, 'invalid_answer');
  }
  const now = (options.now ?? Date.now)();
  return {
    accessToken: tokens.access_token,
    ...(typeof tokens.expires_in === 'number' ? { expiresAt: now + tokens.expires_in * 1000 } : {}),
    ...(tokens.id_token ? { idToken: tokens.id_token } : {}),
    ...(as.end_session_endpoint ? { endSession: as.end_session_endpoint } : {}),
  };
}

/**
 * Where to send the browser to end the provider's own session as well, so
 * that the next "Sign in" on a shared computer asks for a password; absent
 * when the provider names no end-session endpoint, and the page then only
 * forgets the token. `returnTo` is registered at the provider as a
 * post-logout address for this client.
 */
export function signOutAddress(settings: SignInSettings, session: Session, returnTo: string): URL | undefined {
  if (!session.endSession) return undefined;
  const url = new URL(session.endSession);
  url.searchParams.set('client_id', settings.clientId);
  url.searchParams.set('post_logout_redirect_uri', returnTo);
  if (session.idToken) url.searchParams.set('id_token_hint', session.idToken);
  return url;
}

function parsePending(kept: string | null): Pending | undefined {
  if (!kept) return undefined;
  try {
    const value = JSON.parse(kept) as Partial<Pending>;
    const fields = [value.verifier, value.state, value.redirectUri, value.issuer, value.clientId];
    return fields.every((field) => typeof field === 'string' && field) ? (value as Pending) : undefined;
  } catch {
    return undefined;
  }
}

const describe = (err: unknown) => (err instanceof Error ? err.message : String(err));
