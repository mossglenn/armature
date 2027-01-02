/**
 * What the sign-in page (app/me/) is given, read on the viewer's server for
 * each request (docs/browser-repair-plan.md §6 step 4; GitHub issue #373).
 *
 * The provider and the client come from the viewer's own settings, never from
 * the hub, so the hub cannot say where a person is sent to sign in, as it
 * cannot say where the viewer's own secret goes (./viewerToken.ts, the
 * 2026-11-09 review's V1):
 *
 *   ARMATURE_OIDC_ISSUER          the sign-in provider, the hub's own setting, which the
 *                                 compose file passes to the viewer as well
 *   ARMATURE_OIDC_WEB_CLIENT_ID   the browser client registered at the provider: public,
 *                                 with PKCE, its redirect and post-logout address the
 *                                 site's `/me`, its web origin the site's, and the hub as
 *                                 its tokens' audience (docs/deployment.md)
 *   ARMATURE_OIDC_SCOPE           optional: what the sign-in asks for besides `openid
 *                                 profile email`, for a provider that issues a token for
 *                                 the hub only when asked (Microsoft Entra; ./oidcScope.ts)
 *   ARMATURE_REHEARSAL            `1` lets the provider be plain http off loopback
 *
 * The hub's address is the one its connection profile publishes
 * (`instance.api` in `GET /discover`), where a browser reaches it, else
 * ARMATURE_HUB_PUBLIC_URL as the start page has it (./viewer.ts). The hub must
 * say it runs under `oidc` with the same issuer: under `header` it believes
 * whatever name a request gives, so a page there would protect nothing (the
 * plan's §5), and a hub naming another issuer would refuse every token the
 * page got.
 *
 * Discovery is read without the viewer's own credential, which it does not
 * need: the page then does not depend on that credential, which fails while
 * the provider is starting (seen in the rehearsal of 2026-12-31, the page's
 * policy naming no hub for its first request) or before its agent is
 * registered.
 *
 * It is read once for each request, by app/proxy.ts, which builds the page's
 * Content Security Policy from it and hands it to the page in a request header
 * (SETUP_HEADER): two reads could disagree, and a page offering a sign-in its
 * own policy refuses fails with no reason a person can act on (the review of
 * 2026-12-31).
 */
import { createClient } from '@armatureproject/client';
import type { SignInSettings } from './browserSignIn';
import { hubScope } from './oidcScope';
import { hubPublicUrl, hubUrl } from './viewer';

export type SignInSetup =
  | ({ state: 'ready'; hub: string } & SignInSettings)
  /** The hub trusts the name a request gives (`header`): there is nothing to sign in to. */
  | { state: 'no-sign-in' }
  /** Something for the operator to set or correct, said in `problem`; the page shows it. */
  | { state: 'unavailable'; problem: string };

type Env = Readonly<Record<string, string | undefined>>;
type Discovery = { identity?: { resolver?: string; issuer?: string }; instance?: { api?: string } };

/**
 * How long the read of the hub's discovery may take: every request for the
 * page waits on it (app/proxy.ts), and a hub that takes a connection and never
 * answers would otherwise hold the page with it, never saying "The hub does
 * not answer." (the review of 2026-12-31).
 */
export const DISCOVERY_TIMEOUT_MS = 5000;

/** The hub's discovery, read without a credential (above), within `timeout`. */
export async function readDiscovery(timeout = DISCOVERY_TIMEOUT_MS): Promise<Discovery> {
  return (await createClient({ baseUrl: hubUrl(), timeout }).discover()).data as Discovery;
}

const trimmed = (value: string | undefined) => value?.trim().replace(/\/+$/, '') || undefined;

/** An http or https address, or undefined: the policy and the sign-in both parse it, and an operator's typo should say so rather than fail the page. */
function webAddress(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function signInSetup(
  env: Env = process.env,
  discover: () => Promise<Discovery> = readDiscovery,
  publicHub: () => string | undefined = hubPublicUrl
): Promise<SignInSetup> {
  let profile: Discovery;
  try {
    profile = await discover();
  } catch {
    return { state: 'unavailable', problem: 'The hub does not answer.' };
  }
  if (profile.identity?.resolver !== 'oidc') return { state: 'no-sign-in' };

  // Without a trailing slash, as the hub keeps its own (lib/api/config.ts) and ./viewerToken.ts compares them.
  const issuer = trimmed(env.ARMATURE_OIDC_ISSUER);
  const clientId = env.ARMATURE_OIDC_WEB_CLIENT_ID?.trim();
  if (!issuer) return { state: 'unavailable', problem: 'The viewer has no ARMATURE_OIDC_ISSUER, the sign-in provider.' };
  if (!clientId) return { state: 'unavailable', problem: 'The viewer has no ARMATURE_OIDC_WEB_CLIENT_ID, the client the web pages sign in with.' };
  if (!webAddress(issuer)) return { state: 'unavailable', problem: `The viewer's ARMATURE_OIDC_ISSUER, ${issuer}, is not an http or https address.` };
  if (trimmed(profile.identity.issuer) !== issuer) {
    return { state: 'unavailable', problem: `The viewer signs in at ${issuer}, but the hub accepts tokens from ${profile.identity.issuer ?? 'no issuer'}.` };
  }
  const hub = trimmed(profile.instance?.api) ?? publicHub();
  if (!hub) return { state: 'unavailable', problem: 'The hub publishes no address a browser can reach (ARMATURE_PUBLIC_URL).' };
  if (!webAddress(hub)) return { state: 'unavailable', problem: `The hub's address, ${hub}, is not an http or https address.` };
  let scope: string | undefined;
  try {
    scope = hubScope(env.ARMATURE_OIDC_SCOPE);
  } catch (err) {
    return { state: 'unavailable', problem: `The viewer's ${(err as Error).message}.` };
  }
  return { state: 'ready', issuer, clientId, hub, ...(scope ? { scope } : {}), ...(env.ARMATURE_REHEARSAL === '1' ? { rehearsal: true } : {}) };
}

/** The request header app/proxy.ts hands the setup to the page in; it replaces any a browser sent. */
export const SETUP_HEADER = 'x-armature-sign-in-setup';

/** The setup as a header value: JSON, percent-encoded, since a header carries no more than Latin-1. */
export const encodeSetup = (setup: SignInSetup): string => encodeURIComponent(JSON.stringify(setup));

/**
 * The setup the proxy handed on, or `unavailable` when there is none or it does
 * not read as one: the page then offers no sign-in, as its policy would refuse it.
 */
export function decodeSetup(value: string | null): SignInSetup {
  const none: SignInSetup = { state: 'unavailable', problem: 'The viewer did not prepare this page (app/proxy.ts did not run for it).' };
  if (!value) return none;
  try {
    const setup = JSON.parse(decodeURIComponent(value)) as SignInSetup;
    if (setup.state === 'no-sign-in') return { state: 'no-sign-in' };
    if (setup.state === 'unavailable' && typeof setup.problem === 'string') return { state: 'unavailable', problem: setup.problem };
    if (setup.state === 'ready' && [setup.hub, setup.issuer, setup.clientId].every((v) => typeof v === 'string' && v !== '')) {
      return {
        state: 'ready',
        hub: setup.hub,
        issuer: setup.issuer,
        clientId: setup.clientId,
        ...(typeof setup.scope === 'string' && setup.scope !== '' ? { scope: setup.scope } : {}),
        ...(setup.rehearsal === true ? { rehearsal: true } : {}),
      };
    }
  } catch {
    // Not JSON: the same as none.
  }
  return none;
}

/**
 * The page's Content Security Policy (Next.js's nonce pattern, app/proxy.ts):
 * scripts only from the viewer itself with this request's nonce, and
 * connections only to the viewer, the hub and the provider, so a script that
 * got in anyway could not send the token elsewhere. The token endpoint is
 * expected at the issuer's origin, as Keycloak and Microsoft Entra place it; a
 * provider that puts it elsewhere is refused by the browser, and its origin
 * would be added here. No frame may hold the page.
 */
export function contentSecurityPolicy(nonce: string, setup: SignInSetup, development = false): string {
  const connect = ["'self'"];
  if (setup.state === 'ready') connect.push(new URL(setup.hub).origin, new URL(setup.issuer).origin);
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${development ? " 'unsafe-eval'" : ''}`,
    `style-src 'self' ${development ? "'unsafe-inline'" : `'nonce-${nonce}'`}`,
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src ${[...new Set(connect)].join(' ')}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}
