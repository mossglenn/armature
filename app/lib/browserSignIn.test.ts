/**
 * The browser sign-in's flow (./browserSignIn.ts) against the stand-in
 * provider of e2e/fakeSignIn.ts, in-process: the provider checks the client,
 * the redirect and the PKCE challenge as a real one does, so a flow that sends
 * the wrong verifier or reuses a code fails here. Needs no store.
 */
import { describe, expect, it } from 'vitest';
import { CLIENT_ID, fakeSignIn } from '../e2e/fakeSignIn';
import { PENDING_KEY, SignInError, beginSignIn, finishSignIn, isSignInAnswer, signOutAddress, type PendingStore, type SignInSettings } from './browserSignIn';

const PAGE = 'http://localhost:3002';
const REDIRECT = `${PAGE}/me`;

function setup() {
  const fake = fakeSignIn({ providerOrigin: 'http://localhost:3102', hubOrigin: 'http://localhost:3103', pageOrigin: PAGE });
  const kept = new Map<string, string>();
  const store: PendingStore = {
    getItem: (key) => kept.get(key) ?? null,
    setItem: (key, value) => void kept.set(key, value),
    removeItem: (key) => void kept.delete(key),
  };
  const fetch = (input: string | URL | Request, init?: RequestInit) => fake.handle(new Request(input, init));
  const settings: SignInSettings = { issuer: fake.issuer, clientId: CLIENT_ID };
  const options = { store, fetch, now: () => 1_000 };
  /** What the browser does at the provider: follow the address to the redirect it answers. */
  const authorize = async (url: URL) => {
    const answer = await fake.handle(new Request(url));
    expect(answer.status).toBe(302);
    return new URL(answer.headers.get('Location') as string);
  };
  return { fake, kept, store, fetch, settings, options, authorize };
}

describe('the browser sign-in', () => {
  it('signs in with PKCE and keeps nothing once it is done', async () => {
    const { fake, kept, settings, options, authorize } = setup();
    const address = await beginSignIn(settings, REDIRECT, options);
    expect(address.origin + address.pathname).toBe(`${fake.issuer}/auth`);
    expect(Object.fromEntries(address.searchParams)).toMatchObject({ client_id: CLIENT_ID, redirect_uri: REDIRECT, response_type: 'code', scope: 'openid profile email', code_challenge_method: 'S256' });
    // The verifier waits in the tab's storage, never in the address the provider sees.
    const pending = JSON.parse(kept.get(PENDING_KEY) as string);
    expect(address.href).not.toContain(pending.verifier);
    expect(address.searchParams.get('state')).toBe(pending.state);

    const answer = await authorize(address);
    expect(isSignInAnswer(answer)).toBe(true);
    const session = await finishSignIn(settings, answer, options);
    expect(session.accessToken).toBe(fake.issued[0]);
    expect(session.expiresAt).toBe(1_000 + 300_000);
    expect(session.endSession).toBe(`${fake.issuer}/logout`);
    expect(kept.size).toBe(0);
  });

  it('asks for the scope the instance names after OpenID Connect’s own, so the provider issues a token for the hub (GitHub issue #436)', async () => {
    const { settings, options } = setup();
    const address = await beginSignIn({ ...settings, scope: 'api://hub/.default' }, REDIRECT, options);
    expect(address.searchParams.get('scope')).toBe('openid profile email api://hub/.default');
  });

  it('uses an answer once', async () => {
    const { settings, options, authorize } = setup();
    const answer = await authorize(await beginSignIn(settings, REDIRECT, options));
    await finishSignIn(settings, answer, options);
    // The same address again, as from the browser's history: nothing is pending now.
    await expect(finishSignIn(settings, answer, options)).rejects.toMatchObject({ reason: 'state_mismatch' });
  });

  it('refuses an answer to a sign-in started elsewhere, and forgets its own', async () => {
    const { kept, settings, options, authorize } = setup();
    const answer = await authorize(await beginSignIn(settings, REDIRECT, options));
    answer.searchParams.set('state', 'another-tab');
    await expect(finishSignIn(settings, answer, options)).rejects.toMatchObject({ reason: 'state_mismatch' });
    expect(kept.size).toBe(0);
  });

  it('is refused by the provider when the verifier is not the one the challenge was made from', async () => {
    const { kept, settings, options, authorize } = setup();
    const address = await beginSignIn(settings, REDIRECT, options);
    const answer = await authorize(address);
    // The first test is the control: the same flow with the kept verifier goes through.
    const pending = JSON.parse(kept.get(PENDING_KEY) as string);
    kept.set(PENDING_KEY, JSON.stringify({ ...pending, verifier: 'a'.repeat(43) }));
    const refused = await finishSignIn(settings, answer, options).catch((err: unknown) => err);
    expect(refused).toBeInstanceOf(SignInError);
    expect(refused).toMatchObject({ reason: 'invalid_grant' });
  });

  it('says when the person cancels at the provider', async () => {
    const { fake, settings, options, authorize } = setup();
    fake.next = 'deny';
    const answer = await authorize(await beginSignIn(settings, REDIRECT, options));
    expect(isSignInAnswer(answer)).toBe(true);
    await expect(finishSignIn(settings, answer, options)).rejects.toMatchObject({ reason: 'access_denied', message: 'The sign-in was cancelled at the sign-in provider.' });
  });

  it('refuses an answer that names another issuer', async () => {
    const { settings, options, authorize } = setup();
    const answer = await authorize(await beginSignIn(settings, REDIRECT, options));
    answer.searchParams.set('iss', 'https://elsewhere.example.org/realms/test');
    await expect(finishSignIn(settings, answer, options)).rejects.toMatchObject({ reason: 'invalid_answer' });
  });

  it('refuses a provider whose metadata names another issuer', async () => {
    const { fake, options } = setup();
    // The provider answers at the address asked for, but its metadata says it is `.../realms/test`.
    const settings: SignInSettings = { issuer: `${fake.issuer}-other`, clientId: CLIENT_ID };
    const fetch = (input: string | URL | Request, init?: RequestInit) => fake.handle(new Request(String(input).replace('/realms/test-other/', '/realms/test/'), init));
    await expect(beginSignIn(settings, REDIRECT, { ...options, fetch })).rejects.toMatchObject({ reason: 'issuer_metadata' });
  });

  it('refuses a provider over plain http off loopback, unless the instance is a rehearsal', async () => {
    const { store } = setup();
    const unreachable = () => Promise.reject(new TypeError('fetch failed'));
    const settings: SignInSettings = { issuer: 'http://login.example.org/realms/x', clientId: CLIENT_ID };
    await expect(beginSignIn(settings, REDIRECT, { store, fetch: unreachable })).rejects.toMatchObject({ reason: 'insecure_issuer' });
    // Under a rehearsal the address is allowed, and the failure is then the provider's silence.
    await expect(beginSignIn({ ...settings, rehearsal: true }, REDIRECT, { store, fetch: unreachable })).rejects.toMatchObject({ reason: 'issuer_unreachable' });
  });

  it('knows a plain visit from an answer', () => {
    expect(isSignInAnswer(new URL(REDIRECT))).toBe(false);
    expect(isSignInAnswer(new URL(`${REDIRECT}?error=login_required&state=x`))).toBe(true);
  });

  it('signs out at the provider when it names an end-session endpoint', () => {
    const settings: SignInSettings = { issuer: 'https://login.example.org/realms/x', clientId: CLIENT_ID };
    const address = signOutAddress(settings, { accessToken: 'the-access-token', idToken: 'id.token.here', endSession: 'https://login.example.org/realms/x/logout' }, REDIRECT);
    expect(Object.fromEntries(address?.searchParams ?? [])).toEqual({ client_id: CLIENT_ID, post_logout_redirect_uri: REDIRECT, id_token_hint: 'id.token.here' });
    // The access token is never in that address.
    expect(address?.href).not.toContain('the-access-token');
    expect(signOutAddress(settings, { accessToken: 'the-access-token' }, REDIRECT)).toBeUndefined();
  });
});
