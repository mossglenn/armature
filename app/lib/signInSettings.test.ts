/**
 * What the sign-in page is given (./signInSettings.ts), from the viewer's
 * settings and the hub's discovery, and the page's Content Security Policy.
 * Needs no store: the discovery is a stand-in.
 */
import { createServer, type Server } from 'node:http';
import { describe, expect, it } from 'vitest';
import { contentSecurityPolicy, decodeSetup, encodeSetup, readDiscovery, signInSetup, type SignInSetup } from './signInSettings';

const ISSUER = 'https://login.example.edu/realms/armature';
const ENV = { ARMATURE_OIDC_ISSUER: ISSUER, ARMATURE_OIDC_WEB_CLIENT_ID: 'armature-web' };
const OIDC = { identity: { resolver: 'oidc', issuer: ISSUER }, instance: { api: 'https://api.armature.example.edu' } };
const answer = (profile: object) => async () => profile;

describe('the sign-in page’s settings', () => {
  it('are ready when the hub is under oidc with the viewer’s issuer and publishes its address', async () => {
    expect(await signInSetup(ENV, answer(OIDC))).toEqual({ state: 'ready', issuer: ISSUER, clientId: 'armature-web', hub: 'https://api.armature.example.edu' });
    // A trailing slash on either side is the same issuer, as the hub keeps it.
    expect(await signInSetup({ ...ENV, ARMATURE_OIDC_ISSUER: `${ISSUER}/` }, answer(OIDC))).toMatchObject({ state: 'ready', issuer: ISSUER });
    expect(await signInSetup({ ...ENV, ARMATURE_REHEARSAL: '1' }, answer(OIDC))).toMatchObject({ state: 'ready', rehearsal: true });
    // The scope a provider such as Microsoft Entra needs before it issues a token for the hub (GitHub issue #436).
    expect(await signInSetup({ ...ENV, ARMATURE_OIDC_SCOPE: ' api://hub/.default ' }, answer(OIDC))).toMatchObject({ state: 'ready', scope: 'api://hub/.default' });
    expect(await signInSetup({ ...ENV, ARMATURE_OIDC_SCOPE: ' ' }, answer(OIDC))).not.toHaveProperty('scope');
  });

  it('offer no sign-in on a hub that believes the name a request gives', async () => {
    expect(await signInSetup(ENV, answer({ identity: { resolver: 'header' } }))).toEqual({ state: 'no-sign-in' });
  });

  it('name what the operator has to set or correct', async () => {
    const problem = async (env: Record<string, string>, profile: object = OIDC) => {
      const setup = await signInSetup(env, answer(profile), () => undefined);
      expect(setup.state).toBe('unavailable');
      return setup.state === 'unavailable' ? setup.problem : '';
    };
    expect(await problem({ ARMATURE_OIDC_WEB_CLIENT_ID: 'armature-web' })).toMatch(/ARMATURE_OIDC_ISSUER/);
    expect(await problem({ ARMATURE_OIDC_ISSUER: ISSUER })).toMatch(/ARMATURE_OIDC_WEB_CLIENT_ID/);
    // The viewer never signs people in at a provider the hub would not take tokens from.
    expect(await problem(ENV, { ...OIDC, identity: { resolver: 'oidc', issuer: 'https://other.example.org' } })).toBe(
      `The viewer signs in at ${ISSUER}, but the hub accepts tokens from https://other.example.org.`
    );
    expect(await problem(ENV, { identity: OIDC.identity })).toMatch(/ARMATURE_PUBLIC_URL/);
    // A hub on this machine, reached at its loopback address, needs no published one (./viewer.ts, hubPublicUrl).
    expect(await signInSetup(ENV, answer({ identity: OIDC.identity }), () => 'http://localhost:3100')).toMatchObject({ state: 'ready', hub: 'http://localhost:3100' });
    // An address without its scheme is a typo to name, not a page that fails: the same typo on both sides still matches.
    const typo = 'login.example.edu/realms/armature';
    expect(await problem({ ...ENV, ARMATURE_OIDC_ISSUER: typo }, { ...OIDC, identity: { resolver: 'oidc', issuer: typo } })).toBe(
      `The viewer's ARMATURE_OIDC_ISSUER, ${typo}, is not an http or https address.`
    );
    expect(await problem(ENV, { ...OIDC, instance: { api: 'api.armature.example.edu' } })).toBe(
      "The hub's address, api.armature.example.edu, is not an http or https address."
    );
    expect(await problem(ENV, { ...OIDC, instance: { api: 'javascript:alert(1)' } })).toMatch(/not an http or https address/);
    expect(await problem({ ...ENV, ARMATURE_OIDC_SCOPE: 'api://hub/"x"' })).toMatch(/^The viewer's ARMATURE_OIDC_SCOPE holds .* which is not a scope/);
    const unreachable = await signInSetup(ENV, () => Promise.reject(new Error('down')));
    expect(unreachable).toEqual({ state: 'unavailable', problem: 'The hub does not answer.' });
  });
});

describe('the read of the hub’s discovery', () => {
  it('gives up on a hub that takes the connection and never answers, so the page says so', async () => {
    const stalled: Server = createServer(() => {}); // Takes every request, answers none.
    await new Promise<void>((resolve) => stalled.listen(0, '127.0.0.1', resolve));
    const address = stalled.address();
    const before = process.env.ARMATURE_HUB_URL;
    process.env.ARMATURE_HUB_URL = `http://127.0.0.1:${typeof address === 'object' && address ? address.port : 0}`;
    try {
      const started = Date.now();
      expect(await signInSetup(ENV, () => readDiscovery(300))).toEqual({ state: 'unavailable', problem: 'The hub does not answer.' });
      expect(Date.now() - started).toBeLessThan(2000);
    } finally {
      if (before === undefined) delete process.env.ARMATURE_HUB_URL;
      else process.env.ARMATURE_HUB_URL = before;
      stalled.closeAllConnections();
      await new Promise((resolve) => stalled.close(resolve));
    }
  });
});

describe('the setup handed from the proxy to the page', () => {
  it('arrives as it was read, each state', () => {
    const ready: SignInSetup = { state: 'ready', issuer: ISSUER, clientId: 'armature-web', hub: 'https://api.armature.example.edu', rehearsal: true };
    const scoped: SignInSetup = { state: 'ready', issuer: ISSUER, clientId: 'armature-web', hub: 'https://api.armature.example.edu', scope: 'api://hub/.default' };
    for (const setup of [ready, scoped, { state: 'no-sign-in' }, { state: 'unavailable', problem: 'The hub does not answer — yet.' }] as SignInSetup[]) {
      const value = encodeSetup(setup);
      expect(value).toMatch(/^[\x21-\x7e]+$/); // A header value in plain ASCII, whatever the problem's text.
      expect(decodeSetup(value)).toEqual(setup);
    }
  });

  it('offers no sign-in when there is none, or it does not read as one', () => {
    const none = { state: 'unavailable', problem: expect.stringMatching(/proxy\.ts/) };
    expect(decodeSetup(null)).toEqual(none);
    expect(decodeSetup('not json')).toEqual(none);
    expect(decodeSetup('%E0%A4%A')).toEqual(none); // Not even percent-encoding.
    expect(decodeSetup(encodeURIComponent(JSON.stringify({ state: 'ready', hub: 'https://api.example.edu' })))).toEqual(none);
    // Only the fields a setup has are kept.
    expect(decodeSetup(encodeURIComponent(JSON.stringify({ state: 'no-sign-in', hub: 'https://elsewhere.example' })))).toEqual({ state: 'no-sign-in' });
  });
});

describe('the sign-in page’s Content Security Policy', () => {
  const directives = (policy: string) => Object.fromEntries(policy.split('; ').map((d) => [d.split(' ')[0], d.slice(d.indexOf(' ') + 1)]));

  it('lets scripts run only with the nonce, and connections go only to the viewer, the hub and the provider', async () => {
    const setup = await signInSetup(ENV, answer(OIDC));
    const policy = directives(contentSecurityPolicy('abc123', setup));
    expect(policy['script-src']).toBe("'self' 'nonce-abc123' 'strict-dynamic'");
    expect(policy['style-src']).toBe("'self' 'nonce-abc123'");
    expect(policy['connect-src']).toBe("'self' https://api.armature.example.edu https://login.example.edu");
    expect(policy['frame-ancestors']).toBe("'none'");
    expect(policy['object-src']).toBe("'none'");
  });

  it('connects nowhere but the viewer when there is nothing to sign in to', () => {
    expect(directives(contentSecurityPolicy('n', { state: 'no-sign-in' }))['connect-src']).toBe("'self'");
  });

  it('allows what React needs in development only', () => {
    const policy = directives(contentSecurityPolicy('n', { state: 'no-sign-in' }, true));
    expect(policy['script-src']).toContain("'unsafe-eval'");
    expect(policy['style-src']).toBe("'self' 'unsafe-inline'");
  });
});
