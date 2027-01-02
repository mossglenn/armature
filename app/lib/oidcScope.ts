/**
 * ARMATURE_OIDC_SCOPE: what the viewer adds to the scope of its requests for
 * a token, so that the provider issues one for the hub (GitHub issue #436).
 *
 * The hub takes only tokens whose audience is its own, ARMATURE_OIDC_AUDIENCE.
 * Keycloak puts that audience into every token of a client through a mapper,
 * whatever the request asks for, so the viewer asked only for OpenID Connect's
 * own scopes. Microsoft Entra issues a token for an application only when the
 * request names it in the scope (`api://<application>/.default`; a sign-in
 * asking for nothing more gets a token for Microsoft Graph, by Microsoft's
 * documentation, which the hub would refuse as `audience`), and so do Okta's
 * custom scopes and Zitadel's project scope. Both of the viewer's requests
 * carry it: the person's sign-in on `/me` (./browserSignIn.ts), after `openid
 * profile email`, and the viewer's own client credentials (./viewerToken.ts),
 * alone, which Entra refuses without a scope (`AADSTS90014`, seen in the
 * rehearsal of 2027-01-01). `.default` serves both, since it asks for what the
 * client was granted on that application, delegated or not; the rehearsal
 * used it for both (docs/deployment.md, "Signing in on the web").
 *
 * The desktop app signs in with the scope it chooses itself, so this setting
 * does not reach it. A provider that takes the audience as a parameter of its
 * own (Auth0's `audience`) is not covered either.
 *
 * Space-separated scope tokens (RFC 6749 §3.3); unset or empty, nothing is
 * added, as before. A value that is not one throws, naming the setting, so a
 * typo is said rather than sent to the provider.
 */

/** One scope token: printable ASCII but the space, `"` and `\` (RFC 6749 §3.3, `scope-token`). */
const SCOPE_TOKEN = /^[\x21\x23-\x5b\x5d-\x7e]+$/;

export function hubScope(raw: string | undefined): string | undefined {
  const tokens = raw?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (tokens.length === 0) return undefined;
  const wrong = tokens.find((token) => !SCOPE_TOKEN.test(token));
  if (wrong !== undefined) throw new Error(`ARMATURE_OIDC_SCOPE holds ${JSON.stringify(wrong)}, which is not a scope (RFC 6749 §3.3)`);
  return tokens.join(' ');
}
