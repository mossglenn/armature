/**
 * A stand-in sign-in provider and a stand-in hub under `oidc`, for the tests of
 * the browser sign-in (lib/browserSignIn.test.ts in-process, e2e/signIn.spec.ts
 * over HTTP through ./fakeSignInServer.ts). Web-standard Request and Response
 * only, so one handler serves both.
 *
 * The provider does what the flow needs of a real one and checks what a real one
 * checks: its metadata at the issuer's well-known address, an authorization
 * endpoint that "signs in" its one person at once and sends the browser back
 * with `code`, `state` and `iss` (RFC 9207), a token endpoint that holds the
 * code to its client, its redirect and its PKCE (Proof Key for Code Exchange)
 * challenge, once, and an end-session endpoint. The hub answers `GET /discover`
 * as a hub under `oidc` and `GET /users/me` for the tokens the provider issued,
 * with the CORS (cross-origin resource sharing) answers the real hub gives a
 * listed origin (lib/api/boundary.ts). Neither is ever anything but a test's.
 */
import { createHash, randomBytes } from 'node:crypto';

export const CLIENT_ID = 'armature-web';

export const PERSON = {
  '@id': 'User/designer',
  '@type': 'User',
  displayName: 'Demo Designer',
  externalId: 'sub-designer',
  email: 'designer@example.edu',
};

export const GRANTS = [
  { '@id': 'Grant/admin', '@type': 'Grant', user: PERSON['@id'], role: 'Administrator', status: 'Active', relayedUsers: [], rationale: 'Runs the rehearsal' },
  { '@id': 'Grant/main', '@type': 'Grant', user: PERSON['@id'], role: 'Maintainer', branch: 'main', status: 'Active', relayedUsers: [] },
];

interface Code {
  clientId: string;
  redirectUri: string;
  challenge: string;
}

export interface FakeSignIn {
  /** The provider's issuer, `<providerOrigin>/realms/test`. */
  issuer: string;
  /** Answers a request to either origin. */
  handle(request: Request): Promise<Response>;
  /** The tokens issued so far, for a test to see what the page holds. */
  issued: string[];
  /** The answer the authorization endpoint gives next: a sign-in, or the person cancelling. */
  next: 'sign-in' | 'deny';
}

const json = (body: unknown, init: ResponseInit & { headers?: Record<string, string> } = {}) =>
  new Response(JSON.stringify(body), { ...init, headers: { 'Content-Type': 'application/json', ...init.headers } });

const s256 = (verifier: string) => createHash('sha256').update(verifier).digest('base64url');

/**
 * The provider at `providerOrigin` and the hub at `hubOrigin`; `pageOrigin` is
 * the viewer's, the one origin the hub answers with CORS.
 */
export function fakeSignIn({ providerOrigin, hubOrigin, pageOrigin }: { providerOrigin: string; hubOrigin: string; pageOrigin: string }): FakeSignIn {
  const issuer = `${providerOrigin}/realms/test`;
  const codes = new Map<string, Code>();
  const tokens = new Set<string>();
  const fake: FakeSignIn = { issuer, handle, issued: [], next: 'sign-in' };
  const providerCors = { 'Access-Control-Allow-Origin': '*' };
  const hubCors = { 'Access-Control-Allow-Origin': pageOrigin, 'Access-Control-Expose-Headers': 'ETag, Armature-Version', Vary: 'Origin' };

  async function handle(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.origin === providerOrigin) return provider(request, url);
    if (url.origin === hubOrigin) return hub(request, url);
    return new Response('not found', { status: 404 });
  }

  async function provider(request: Request, url: URL): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: { ...providerCors, 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET, POST' } });
    }
    switch (url.pathname) {
      case '/realms/test/.well-known/openid-configuration':
        return json(
          {
            issuer,
            authorization_endpoint: `${issuer}/auth`,
            token_endpoint: `${issuer}/token`,
            end_session_endpoint: `${issuer}/logout`,
            response_types_supported: ['code'],
            code_challenge_methods_supported: ['S256'],
            authorization_response_iss_parameter_supported: true,
          },
          { headers: providerCors }
        );
      case '/realms/test/auth': {
        const q = url.searchParams;
        const redirectUri = q.get('redirect_uri') ?? '';
        if (q.get('client_id') !== CLIENT_ID || !redirectUri.startsWith(pageOrigin)) return new Response('unknown client or redirect', { status: 400 });
        const back = new URL(redirectUri);
        back.searchParams.set('state', q.get('state') ?? '');
        back.searchParams.set('iss', issuer);
        if (fake.next === 'deny') {
          back.searchParams.set('error', 'access_denied');
        } else {
          if (q.get('code_challenge_method') !== 'S256' || !q.get('code_challenge')) return new Response('PKCE required', { status: 400 });
          const code = randomBytes(16).toString('base64url');
          codes.set(code, { clientId: CLIENT_ID, redirectUri, challenge: q.get('code_challenge') as string });
          back.searchParams.set('code', code);
        }
        return new Response(null, { status: 302, headers: { Location: back.href } });
      }
      case '/realms/test/token': {
        const form = new URLSearchParams(await request.text());
        const code = codes.get(form.get('code') ?? '');
        codes.delete(form.get('code') ?? '');
        const ok =
          request.method === 'POST' &&
          form.get('grant_type') === 'authorization_code' &&
          code !== undefined &&
          form.get('client_id') === code.clientId &&
          form.get('redirect_uri') === code.redirectUri &&
          s256(form.get('code_verifier') ?? '') === code.challenge;
        if (!ok) return json({ error: 'invalid_grant', error_description: 'Code not valid' }, { status: 400, headers: providerCors });
        const token = `token-${randomBytes(12).toString('hex')}`;
        tokens.add(token);
        fake.issued.push(token);
        return json({ access_token: token, token_type: 'Bearer', expires_in: 300 }, { headers: { ...providerCors, 'Cache-Control': 'no-store' } });
      }
      case '/realms/test/logout': {
        const to = url.searchParams.get('post_logout_redirect_uri');
        if (url.searchParams.get('client_id') !== CLIENT_ID || !to?.startsWith(pageOrigin)) return new Response('unknown client or address', { status: 400 });
        return new Response(null, { status: 302, headers: { Location: to } });
      }
    }
    return new Response('not found', { status: 404 });
  }

  async function hub(request: Request, url: URL): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: { ...hubCors, 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE', 'Access-Control-Allow-Headers': 'Content-Type, Authorization, If-Match, Armature-User, Armature-Agent, Armature-Local-Token, Armature-Version, Armature-Capabilities' },
      });
    }
    if (url.pathname === '/api/v1/discover') {
      return json({
        role: 'remote',
        versions: ['2026-12-23'],
        identity: { resolver: 'oidc', issuer, audience: 'armature-hub' },
        instance: { name: 'Sign-in test', api: hubOrigin, program: { releases: 'https://example.org/install-desktop.html' } },
      });
    }
    if (url.pathname === '/api/v1/users/me') {
      const token = request.headers.get('Authorization')?.replace(/^Bearer /, '');
      if (!token) return json({ error: 'identity_required', message: 'A bearer token is required' }, { status: 401, headers: hubCors });
      if (!tokens.has(token)) return json({ error: 'invalid_token', message: 'The token is not valid' }, { status: 401, headers: hubCors });
      return json({ ...PERSON, issuer, grants: GRANTS }, { headers: { ...hubCors, ETag: '"c1"', 'Armature-Version': '2026-12-23' } });
    }
    return json({ error: 'not_found' }, { status: 404, headers: hubCors });
  }

  return fake;
}
