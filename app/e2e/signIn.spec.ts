/**
 * Signing in on the web pages (app/app/me/; GitHub issue #373), in a browser
 * with its Content Security Policy enforced. A second viewer, on port 3002,
 * reads a stand-in hub under `oidc` and signs in at a stand-in provider
 * (e2e/fakeSignInServer.mjs), each on its own port, as an instance's are on
 * their own names. The stand-ins check what a real provider checks (the
 * client, the redirect, PKCE); the real provider is the Keycloak rehearsal's
 * (docs/deployment.md).
 *
 * A page the policy broke would not sign in at all: the clicks below are the
 * control that its scripts ran, and the console is read for any refusal.
 */
import { expect, test, type Page } from '@playwright/test';

const PAGE = 'http://localhost:3002';
const PROVIDER = 'http://localhost:3102';
const HUB = 'http://localhost:3103';

function watch(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

test.afterEach(async ({ request }) => {
  await request.post(`${PROVIDER}/test/next?answer=sign-in`);
});

test('is sent with its policy: scripts by nonce, connections to the hub and the provider only', async ({ page }) => {
  const response = await page.goto(`${PAGE}/me`);
  const headers = response?.headers() ?? {};
  const policy = headers['content-security-policy'] ?? '';
  const nonce = policy.match(/script-src 'self' 'nonce-([A-Za-z0-9+/=]+)' 'strict-dynamic'/)?.[1];
  expect(nonce).toBeTruthy();
  // Next.js puts the nonce it reads from that policy on every script it sends.
  const scripts = await page.locator('script').evaluateAll((all) => all.map((s) => (s as HTMLScriptElement).nonce));
  expect(scripts.length).toBeGreaterThan(0);
  expect(scripts.every((n) => n === nonce)).toBe(true);
  expect(policy).toContain(`connect-src 'self' ${HUB} ${PROVIDER};`);
  expect(policy).toContain("frame-ancestors 'none'");
  expect(headers['referrer-policy']).toBe('no-referrer');
  expect(headers['cache-control']).toContain('no-store');
});

// Tested apart from the headers above, so that a policy that broke the page fails here on its own.
test('signs a person in, shows their roles, holds the token nowhere but in the page, and signs out', async ({ page, request }) => {
  const errors = watch(page);
  await page.goto(`${PAGE}/me`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in');
  await page.getByRole('button', { name: 'Sign in' }).click();
  // Through the provider and back: the person, and the grants the hub gave for their token.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Demo Designer');
  await expect(page.getByText('Signed in as designer@example.edu.')).toBeVisible();
  const roles = page.getByRole('region', { name: 'Your roles' });
  await expect(roles.getByText('Administrator', { exact: true })).toBeVisible();
  await expect(roles.getByText('Maintainer of main', { exact: true })).toBeVisible();
  await expect(roles.getByText('“Runs the rehearsal”')).toBeVisible();

  // The provider's answer is gone from the address, and nothing of the sign-in is kept in the browser.
  expect(page.url()).toBe(`${PAGE}/me`);
  const [token] = (await (await request.get(`${PROVIDER}/test/issued`)).json()) as string[];
  expect(token).toMatch(/^token-/);
  const kept = await page.evaluate(() => ({
    session: JSON.stringify({ ...sessionStorage }),
    local: JSON.stringify({ ...localStorage }),
    cookie: document.cookie,
    html: document.documentElement.outerHTML,
  }));
  expect(kept.session).toBe('{}');
  expect(kept.local).toBe('{}');
  expect(kept.cookie).toBe('');
  expect(kept.html).not.toContain(token);
  expect((await page.context().cookies()).length).toBe(0);

  await page.getByRole('button', { name: 'Sign out' }).click();
  // Back from the provider's end-session address, signed out.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in');
  expect(page.url()).toBe(`${PAGE}/me`);
  // And the page, come back from the provider, signs in again.
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Demo Designer');
  expect(errors).toEqual([]);
});

test('says so when the person cancels at the provider', async ({ page, request }) => {
  const errors = watch(page);
  await request.post(`${PROVIDER}/test/next?answer=deny`);
  await page.goto(`${PAGE}/me`);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('status')).toHaveText('The sign-in was cancelled at the sign-in provider.');
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeEnabled();
  expect(page.url()).toBe(`${PAGE}/me`);
  // The page logs the reason for whoever reads the console; nothing else went wrong.
  expect(errors.filter((e) => !e.startsWith('Sign-in failed'))).toEqual([]);
});

test('refuses an answer the page did not ask for', async ({ page }) => {
  watch(page);
  await page.goto(`${PAGE}/me?code=made-up&state=made-up`);
  await expect(page.getByRole('status')).toHaveText('This sign-in was not started on this page, or it was started again since. Sign in again.');
  expect(page.url()).toBe(`${PAGE}/me`);
});

test('the start page leads to it when the instance signs people in', async ({ page }) => {
  await page.goto(`${PAGE}/`);
  await page.getByRole('region', { name: 'You on this instance' }).getByRole('link', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in');
});

test('offers nothing to sign in to on an instance with no sign-in', async ({ page }) => {
  // The first viewer, on the hub under `header`.
  const response = await page.goto('/me');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('No sign-in (for testing only)');
  expect(response?.headers()['content-security-policy']).toContain("connect-src 'self';");
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'You on this instance' })).toHaveCount(0);
});

test('takes its setup from the viewer alone, never from a header the browser sends', async ({ browser }) => {
  // A setup claiming a sign-in somewhere else, in the header app/proxy.ts hands the page its own in.
  const forged = encodeURIComponent(
    JSON.stringify({ state: 'ready', hub: 'https://hub.elsewhere.example', issuer: 'https://login.elsewhere.example', clientId: 'x' })
  );
  const context = await browser.newContext();
  // On the page's own requests only: on its calls to the provider, a header of its own would ask for a preflight.
  await context.route('**/me', (route) => route.continue({ headers: { ...route.request().headers(), 'x-armature-sign-in-setup': forged } }));
  const page = await context.newPage();
  // On the viewer with no sign-in the forged setup would offer one; it offers none.
  await page.goto('/me');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('No sign-in (for testing only)');
  // On the viewer that signs people in, it signs in where the viewer says: at the stand-in, who answers with its person.
  await page.goto(`${PAGE}/me`);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Demo Designer');
  await context.close();
});
