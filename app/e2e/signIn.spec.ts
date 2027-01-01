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

/**
 * The administrator's People tab on /me (GitHub issue #442), against the
 * stand-in hub's registry (e2e/fakeSignIn.ts), which answers with the codes
 * docs/api.md gives. In this file so that it runs after the tests above, one
 * at a time: the stand-in's next answer is shared, and a cancelled sign-in
 * there would land on a test here.
 */
test.describe('the administrator’s People tab', () => {
  test.beforeEach(async ({ request }) => {
    await request.post(`${PROVIDER}/test/reset`);
  });

  const signIn = async (page: Page) => {
    await page.goto(`${PAGE}/me`);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Demo Designer');
    return page.getByRole('list', { name: 'Registered' });
  };
  const row = (page: Page, name: string) => page.getByRole('list', { name: 'Registered' }).getByRole('listitem').filter({ hasText: name });
  const writes = async (request: import('@playwright/test').APIRequestContext) =>
    (await (await request.get(`${PROVIDER}/test/writes`)).json()) as { method: string; path: string; body: { message: string; user?: Record<string, unknown>; grants?: string; shown?: string } }[];

  test('is shown to an administrator alone', async ({ page, request }) => {
    const errors = watch(page);
    await request.post(`${PROVIDER}/test/next?answer=reader`);
    await page.goto(`${PAGE}/me`);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('You hold no role here.', { exact: false })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'People' })).toHaveCount(0);
    await expect(page.getByRole('list', { name: 'Registered' })).toHaveCount(0);

    // The control: the same page, signed in as the administrator, shows them.
    await page.getByRole('button', { name: 'Sign out' }).click();
    await request.post(`${PROVIDER}/test/next?answer=sign-in`);
    const list = await signIn(page);
    await expect(page.getByRole('tab', { name: 'People' })).toHaveAttribute('aria-selected', 'true');
    // People first, then agents, each by name; an ended registration says so; one's own row ends nothing.
    await expect(list.getByRole('listitem')).toHaveCount(4);
    await expect(list.getByRole('listitem').first()).toContainText('Demo Designer');
    await expect(list.getByRole('listitem').last()).toContainText('Quiver drafter');
    await expect(row(page, 'Former Colleague')).toContainText('Registration ended');
    await expect(row(page, 'Demo Designer').getByRole('button', { name: 'End registration' })).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('registers a person with the instance’s sign-in provider, and an agent without it', async ({ page, request }) => {
    await signIn(page);
    await page.getByRole('button', { name: 'Register a person' }).click();
    const form = page.getByRole('form', { name: 'Register a person' });
    await form.getByLabel('Name', { exact: true }).fill('New Colleague');
    await form.getByLabel('ID').fill('sub-new');
    await form.getByLabel('Email').fill('new@example.edu');
    await form.getByLabel('Reason').fill('Joins the unit 3 team');
    await form.getByRole('button', { name: 'Register' }).click();
    await expect(page.getByRole('status')).toHaveText('New Colleague is registered.');
    await expect(row(page, 'New Colleague')).toContainText('new@example.edu');

    await page.getByRole('button', { name: 'Register a person' }).click();
    await form.getByLabel('Name', { exact: true }).fill('Lint bot');
    await form.getByLabel('ID').fill('agent:lint/bot');
    await form.getByLabel('Reason').fill('Checks each push');
    await form.getByRole('button', { name: 'Register' }).click();
    await expect(page.getByRole('status')).toHaveText('Lint bot is registered.');

    const sent = (await writes(request)).map((w) => w.body);
    expect(sent[0]).toEqual({ message: 'Joins the unit 3 team', user: { displayName: 'New Colleague', externalId: 'sub-new', email: 'new@example.edu', issuer: 'http://localhost:3102/realms/test' } });
    expect(sent[1].user).toEqual({ displayName: 'Lint bot', externalId: 'agent:lint/bot' });

    // An ID registered already is refused, in words.
    await page.getByRole('button', { name: 'Register a person' }).click();
    await form.getByLabel('Name', { exact: true }).fill('Someone');
    await form.getByLabel('ID').fill('sub-reviewer');
    await form.getByLabel('Reason').fill('Again');
    await form.getByRole('button', { name: 'Register' }).click();
    await expect(form.getByRole('alert')).toHaveText('Someone is already registered with that ID.');
  });

  test('corrects a person’s record, and says which branches must go first when one holds a copy', async ({ page, request }) => {
    await signIn(page);
    await row(page, 'Demo Reviewer').getByRole('button', { name: 'Correct' }).click();
    const form = page.getByRole('form', { name: 'Correct Demo Reviewer' });
    await expect(form.getByLabel('Email')).toHaveValue('reviewer@example.edu');
    // Nothing changed writes nothing.
    await form.getByLabel('Reason').fill('Looking');
    await form.getByRole('button', { name: 'Correct' }).click();
    await expect(page.getByRole('status')).toHaveText('Nothing changed, so nothing was written.');

    await row(page, 'Demo Reviewer').getByRole('button', { name: 'Correct' }).click();
    await form.getByLabel('Name', { exact: true }).fill('Dana Reviewer');
    await form.getByLabel('Email').fill('');
    await form.getByLabel('Institution').fill('Example University');
    await form.getByLabel('Reason').fill('Her name and institution as she gave them');
    await form.getByRole('button', { name: 'Correct' }).click();
    await expect(page.getByRole('status')).toHaveText('Dana Reviewer’s record is corrected.');
    await expect(row(page, 'Dana Reviewer')).toContainText('Example University');
    await expect(row(page, 'Dana Reviewer')).not.toContainText('reviewer@example.edu');
    // The whole record as it should be, the ID and the provider left out so the hub keeps them.
    const corrected = (await writes(request)).at(-1)!;
    expect(corrected).toMatchObject({ method: 'PUT', path: '/api/v1/users/reviewer' });
    expect(corrected.body.user).toEqual({ displayName: 'Dana Reviewer', institution: 'Example University' });

    // Another administrator changes the person while the form is open: the correction, pinned to the
    // list's read, writes nothing, and the form is filled again with the person as they are now.
    await row(page, 'Dana Reviewer').getByRole('button', { name: 'Correct' }).click();
    const stale = page.getByRole('form', { name: 'Correct Dana Reviewer' });
    await request.post(`${PROVIDER}/test/change`, { data: { id: 'User/reviewer', fields: { email: 'dana@example.edu' } } });
    await stale.getByLabel('Institution').fill('Example College');
    await stale.getByLabel('Reason').fill('The institution’s new name');
    await stale.getByRole('button', { name: 'Correct' }).click();
    await expect(stale.getByRole('alert')).toHaveText('Someone changed this person in the meantime. Their details are shown as they are now; make the change again.');
    await expect(stale.getByLabel('Email')).toHaveValue('dana@example.edu');
    await expect(stale.getByLabel('Institution')).toHaveValue('Example University');
    await stale.getByLabel('Institution').fill('Example College');
    await stale.getByLabel('Reason').fill('The institution’s new name');
    await stale.getByRole('button', { name: 'Correct' }).click();
    await expect(page.getByRole('status')).toHaveText('Dana Reviewer’s record is corrected.');
    await expect(row(page, 'Dana Reviewer')).toContainText('dana@example.edu');
    await expect(row(page, 'Dana Reviewer')).toContainText('Example College');

    await request.post(`${PROVIDER}/test/refuse`, { data: { status: 409, error: 'user_carried', message: 'carried', id: 'User/reviewer', branches: ['unit-3', 'unit-4'] } });
    await row(page, 'Dana Reviewer').getByRole('button', { name: 'Correct' }).click();
    const again = page.getByRole('form', { name: 'Correct Dana Reviewer' });
    await again.getByLabel('Name', { exact: true }).fill('Dana R.');
    await again.getByLabel('Reason').fill('Shorter');
    await again.getByRole('button', { name: 'Correct' }).click();
    await expect(again.getByRole('alert')).toContainText('Branches unit-3, unit-4 hold a copy of this person');
  });

  test('ends a registration with a reason, refuses one’s own, and restores one with its roles', async ({ page, request }) => {
    await signIn(page);
    await row(page, 'Demo Reviewer').getByRole('button', { name: 'End registration' }).click();
    const end = page.getByRole('form', { name: 'End Demo Reviewer’s registration' });
    await end.getByLabel('Reason').fill('The registration ended');
    await end.getByRole('button', { name: 'End registration' }).click();
    await expect(page.getByRole('status')).toHaveText('Demo Reviewer’s registration has ended.');
    await expect(row(page, 'Demo Reviewer')).toContainText('Registration ended');

    // The roles the person held are shown, and the choice sent with what was shown.
    await row(page, 'Former Colleague').getByRole('button', { name: 'Restore registration' }).click();
    const restore = page.getByRole('form', { name: 'Restore Former Colleague’s registration' });
    await expect(restore.getByText('Maintainer of unit-3')).toBeVisible();
    await expect(restore.getByLabel('Bring these roles back')).toBeChecked();
    await restore.getByLabel('Reason').fill('Back for the spring term');
    await restore.getByRole('button', { name: 'Restore registration' }).click();
    await expect(page.getByRole('status')).toHaveText('Former Colleague’s registration is restored.');
    await expect(row(page, 'Former Colleague')).not.toContainText('Registration ended');
    expect((await writes(request)).at(-1)).toMatchObject({ path: '/api/v1/users/former/restore', body: { grants: 'affirm', shown: 'Grant/former-unit-3' } });

    // A reviewer ended without a role comes back without the choice.
    await row(page, 'Demo Reviewer').getByRole('button', { name: 'Restore registration' }).click();
    const back = page.getByRole('form', { name: 'Restore Demo Reviewer’s registration' });
    await expect(back.getByText('They hold no role')).toBeVisible();
    await back.getByLabel('Reason').fill('Ended by mistake');
    await back.getByRole('button', { name: 'Restore registration' }).click();
    await expect(page.getByRole('status')).toHaveText('Demo Reviewer’s registration is restored.');
    expect((await writes(request)).at(-1)?.body).toEqual({ message: 'Ended by mistake' });
  });

  test('goes back to signing in when the sign-in has ended', async ({ page, request }) => {
    await signIn(page);
    await request.post(`${PROVIDER}/test/refuse`, { data: { status: 401, error: 'invalid_token', message: 'The token has expired' } });
    await row(page, 'Demo Reviewer').getByRole('button', { name: 'End registration' }).click();
    const end = page.getByRole('form', { name: 'End Demo Reviewer’s registration' });
    await end.getByLabel('Reason').fill('The registration ended');
    await end.getByRole('button', { name: 'End registration' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in');
    await expect(page.getByRole('status')).toHaveText('Your sign-in has ended. Sign in again.');
  });
});
