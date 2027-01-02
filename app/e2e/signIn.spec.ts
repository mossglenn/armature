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
    await expect(page.getByRole('tab', { name: 'Health' })).toHaveCount(0);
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

/**
 * The administrator's Access tab on /me (GitHub issue #443), against the
 * stand-in hub's grants, check requirements and rule on `main`
 * (e2e/fakeSignIn.ts). After the People tab's tests, for the same reason.
 */
test.describe('the administrator’s Access tab', () => {
  test.beforeEach(async ({ request }) => {
    await request.post(`${PROVIDER}/test/reset`);
  });

  const openAccess = async (page: Page) => {
    await page.goto(`${PAGE}/me`);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Demo Designer');
    await page.getByRole('tab', { name: 'Access' }).click();
    await expect(page.getByRole('tab', { name: 'Access' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('list', { name: 'Roles by person' })).toBeVisible();
  };
  const holder = (page: Page, name: string) => page.getByRole('list', { name: 'Roles by person' }).getByRole('listitem').filter({ hasText: name }).first();
  type Sent = { method: string; path: string; headers?: Record<string, string>; body: { message: string; documents?: Record<string, unknown>[] } };
  const lastWrite = async (request: import('@playwright/test').APIRequestContext) => ((await (await request.get(`${PROVIDER}/test/writes`)).json()) as Sent[]).at(-1);

  test('shows the roles in force by person and by branch, with a branch that has no owner', async ({ page }) => {
    const errors = watch(page);
    await openAccess(page);
    await expect(holder(page, 'Demo Designer')).toContainText('Administrator');
    await expect(holder(page, 'Demo Designer')).toContainText('Maintainer of main');
    await expect(holder(page, 'Demo Designer')).toContainText('Owner of unit-3');
    await expect(holder(page, 'Former Colleague')).toContainText('Registration ended');
    await expect(holder(page, 'Quiver drafter')).toContainText('Relay of every branch until 2099-01-01T00:00:00Z');
    // A revoked grant is not in force, so its holder, who has no other, is not listed.
    await expect(page.getByRole('list', { name: 'Roles by person' })).not.toContainText('Demo Reviewer');

    await page.getByRole('button', { name: 'By branch' }).click();
    const branches = page.getByRole('list', { name: 'Roles by branch' });
    await expect(branches.getByRole('listitem').filter({ hasText: 'unit-4' }).first()).toContainText('No owner');
    await expect(branches.getByRole('listitem').filter({ hasText: 'unit-3' }).first()).toContainText('Demo Designer: Owner');
    await expect(page.getByRole('list', { name: 'Branches with no owner' })).toHaveText(/unit-4/);
    await expect(page.getByRole('list', { name: 'Required checks' })).toContainText('lint/team');
    expect(errors).toEqual([]);
  });

  test('grants a role, bringing back the same record once revoked, and revokes one pinned to its read', async ({ page, request }) => {
    await openAccess(page);
    await page.getByRole('button', { name: 'Give a role' }).click();
    const grant = page.getByRole('form', { name: 'Give a role' });
    await grant.getByLabel('Person').selectOption({ label: 'Demo Reviewer (sub-reviewer)' });
    await grant.getByLabel('Branch').selectOption('main');
    await grant.getByLabel('Reason').fill('Reviews the spring round');
    await grant.getByRole('button', { name: 'Give', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('Demo Reviewer holds Maintainer of main.');
    await expect(holder(page, 'Demo Reviewer')).toContainText('“Reviews the spring round”');
    // No @id sent: the hub found the revoked grant by its key, and wrote over it.
    const granted = await lastWrite(request);
    expect(granted?.body).toEqual({
      message: 'Reviews the spring round',
      documents: [{ '@type': 'Grant', user: 'User/reviewer', role: 'Maintainer', branch: 'main', status: 'Active', rationale: 'Reviews the spring round' }],
    });
    expect(granted?.headers?.['if-match']).toBe('"commit0"');

    // Another administrator's commit lands while the revoke is open: it writes nothing, and the lists are read again.
    await holder(page, 'Former Colleague').getByRole('button', { name: 'Remove' }).click();
    const revoke = page.getByRole('form', { name: 'Remove Former Colleague’s role: Maintainer of unit-3' });
    await request.post(`${PROVIDER}/test/change`, { data: { id: 'User/reviewer', fields: { email: 'dana@example.edu' } } });
    await revoke.getByLabel('Reason').fill('Left the project');
    await revoke.getByRole('button', { name: 'Remove' }).click();
    await expect(revoke.getByRole('alert')).toHaveText('Someone changed who may do what in the meantime. The lists are shown as they are now; make the change again.');
    await revoke.getByLabel('Reason').fill('Left the project');
    await revoke.getByRole('button', { name: 'Remove' }).click();
    await expect(page.getByRole('status')).toHaveText('Former Colleague no longer holds Maintainer of unit-3.');
    await expect(page.getByRole('list', { name: 'Roles by person' })).not.toContainText('Former Colleague');
    expect((await lastWrite(request))?.body.documents).toEqual([
      { '@id': 'Grant/former-unit-3', '@type': 'Grant', user: 'User/former', role: 'Maintainer', branch: 'unit-3', status: 'Revoked', relayedUsers: [], rationale: 'Left the project' },
    ]);
  });

  test('gives Maintainer of every branch, the branch the form opens on, as a grant naming no branch', async ({ page, request }) => {
    await openAccess(page);
    await page.getByRole('button', { name: 'Give a role' }).click();
    const grant = page.getByRole('form', { name: 'Give a role' });
    await grant.getByLabel('Person').selectOption({ label: 'Demo Reviewer (sub-reviewer)' });
    await expect(grant.getByRole('combobox', { name: 'Branch' })).toHaveValue('*');
    await grant.getByLabel('Reason').fill('Reviews every unit');
    await grant.getByRole('button', { name: 'Give', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('Demo Reviewer holds Maintainer of every branch.');
    expect((await lastWrite(request))?.body.documents).toEqual([{ '@type': 'Grant', user: 'User/reviewer', role: 'Maintainer', status: 'Active', rationale: 'Reviews every unit' }]);
  });

  test('requires a check and withdraws one, and says an unlocked check is a maintainer’s', async ({ page, request }) => {
    await openAccess(page);
    await page.getByRole('button', { name: 'Require a check' }).click();
    const form = page.getByRole('form', { name: 'Require a check' });
    await form.getByLabel(/^Check/).fill('structure/spof');
    await form.getByLabel('Settings').fill('{limit:');
    await form.getByLabel('Reason').fill('No single point of failure');
    await form.getByRole('button', { name: 'Require', exact: true }).click();
    await expect(form.getByRole('alert')).toContainText('The settings are not JSON.');
    await form.getByLabel('Settings').fill('{"limit": 2}');
    await form.getByRole('button', { name: 'Require', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('structure/spof is required.');
    await expect(page.getByRole('list', { name: 'Required checks' })).toContainText('structure/spof');
    expect((await lastWrite(request))?.body.documents).toEqual([
      { '@type': 'CheckRequirement', check: 'structure/spof', reporter: 'User/drafter', level: 'Required', locked: false, params: { limit: 2 }, status: 'Active', rationale: 'No single point of failure' },
    ]);

    // unit-4 has no owner and the administrator maintains only main: the hub refuses, and the page says what would do.
    await page.getByRole('button', { name: 'Require a check' }).click();
    await form.getByLabel(/^Check/).fill('lint/team');
    await form.getByRole('combobox', { name: /^Merges into/ }).selectOption('unit-4');
    await form.getByLabel('Reason').fill('Lint unit 4');
    await form.getByRole('button', { name: 'Require', exact: true }).click();
    await expect(form.getByRole('alert')).toHaveText(
      'Requiring a check of merges into unit-4 needs Maintainer of unit-4 or of every branch, or its owner, even for an administrator. Give yourself that role first, or lock the requirement.'
    );
    await form.getByRole('button', { name: 'Cancel' }).click();

    const lint = page.getByRole('list', { name: 'Required checks' }).getByRole('listitem').filter({ hasText: 'lint/team' });
    await lint.getByRole('button', { name: 'Withdraw' }).click();
    const withdraw = page.getByRole('form', { name: 'Withdraw lint/team' });
    await withdraw.getByLabel('Reason').fill('Replaced by structure/spof');
    await withdraw.getByRole('button', { name: 'Withdraw' }).click();
    await expect(page.getByRole('status')).toHaveText('lint/team is no longer required.');
    await expect(page.getByRole('list', { name: 'Required checks' })).not.toContainText('lint/team');
  });

  test('assigns an owner to a branch that has none, then closes branches with no owner', async ({ page, request }) => {
    await openAccess(page);
    await expect(page.getByText('Open. Anyone registered may write to', { exact: false })).toBeVisible();
    const ownerless = page.getByRole('list', { name: 'Branches with no owner' });
    await ownerless.getByRole('button', { name: 'Assign an owner' }).click();
    const assign = page.getByRole('form', { name: 'Assign an owner to unit-4' });
    await assign.getByLabel('Person').selectOption({ label: 'Demo Reviewer (sub-reviewer)' });
    await assign.getByLabel('Reason').fill('Leads unit 4');
    await assign.getByRole('button', { name: 'Assign' }).click();
    await expect(page.getByRole('status')).toHaveText('Demo Reviewer holds Owner of unit-4.');
    await expect(page.getByText('Every branch but main has an owner.')).toBeVisible();

    await page.getByRole('button', { name: 'Close branches with no owner' }).click();
    const close = page.getByRole('form', { name: 'Close branches with no owner' });
    await expect(close).toContainText('No page or route opens them again');
    await close.getByLabel('Reason').fill('Every branch has an owner');
    await close.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('Branches with no owner are closed.');
    await expect(page.getByText('Closed. A branch with no owner', { exact: false })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Close branches with no owner' })).toHaveCount(0);
    expect((await lastWrite(request))?.body.documents).toEqual([{ '@type': 'InstanceRule', rule: 'BranchesNeedOwners', rationale: 'Every branch has an owner' }]);
  });
});

/**
 * The administrator's Health tab on /me (GitHub issue #444), against the
 * stand-in hub's violations read (e2e/fakeSignIn.ts), which judges the rules
 * about the whole store on its own records, so a repair made on the Access
 * tab clears its finding here. After the Access tab's tests, for the same
 * reason.
 */
test.describe('the administrator’s Health tab', () => {
  test.beforeEach(async ({ request }) => {
    await request.post(`${PROVIDER}/test/reset`);
  });

  const openHealth = async (page: Page) => {
    await page.goto(`${PAGE}/me`);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Demo Designer');
    await page.getByRole('tab', { name: 'Health' }).click();
    await expect(page.getByRole('tab', { name: 'Health' })).toHaveAttribute('aria-selected', 'true');
  };
  const finding = (page: Page, text: string) => page.getByRole('list', { name: 'Findings' }).getByRole('listitem').filter({ hasText: text });
  const found = (page: Page) => page.getByRole('list', { name: 'Findings' }).getByRole('listitem');

  test('shows what the check finds on main, each with its repair or the operator’s command', async ({ page }) => {
    const errors = watch(page);
    await openHealth(page);
    await expect(page.getByRole('heading', { name: '7 to put right on main' })).toBeVisible();
    await expect(page.getByText('72 records read at commit commit0.', { exact: false })).toBeVisible();
    await expect(found(page)).toHaveCount(7);
    // docs/api.md's table, in its order, then the rule a record breaks.
    await expect(found(page).locator('code').first()).toHaveText('grant_without_branch');
    await expect(found(page).nth(6)).toContainText('duplicate_sequence');

    // Repaired on the Access tab, in its section.
    await expect(finding(page, 'grant_without_branch').getByRole('link', { name: 'Go to Access' })).toHaveAttribute('href', '#access-grants');
    await expect(finding(page, 'requirement_without_branch').getByRole('link', { name: 'Go to Access' })).toHaveAttribute('href', '#access-checks');
    await expect(finding(page, 'branch_without_owner')).toContainText('Branch unit-4 has no Owner grant in force');
    await expect(finding(page, 'branch_without_owner').getByRole('link', { name: 'Go to Access' })).toHaveAttribute('href', '#access-owners');
    // Repaired here.
    await expect(finding(page, 'request_without_branch').getByRole('button', { name: 'Close the request' })).toBeVisible();
    // The operator's: filled in for the workspace, the record read and Closed; a template for the rest.
    const workspace = page.getByLabel('The command for Workspace/w1');
    await expect(workspace).toContainText("docker compose exec -T hub node operator.mjs put - --branch main --as sub-designer --reason 'Close the record of workspace sub-former_draft, whose branch is gone' <<'EOF'");
    await expect(workspace).toContainText('"status": "Closed"');
    await expect(workspace).toContainText('"linkLabel": "Former\'s laptop"');
    await expect(finding(page, 'workspace_without_branch')).not.toContainText('Fill in each part');
    await expect(page.getByLabel('The command for User/former-again')).toHaveText("docker compose exec -T hub node operator.mjs delete <User/…> --branch main --as sub-designer --reason '<why>'");
    await expect(finding(page, 'duplicate_user')).toContainText('Fill in each part in angle brackets first.');
    await expect(page.getByLabel('The command for ModuleObjective/m1-o3')).toHaveText("docker compose exec -T hub node operator.mjs put - --branch main --as sub-designer --reason '<why>' < record.json");
    await expect(page.getByText('Left out: 2 rules about a write rather than a state')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('closes a merge request whose branch is gone, and says who may when the hub refuses', async ({ page, request }) => {
    await openHealth(page);
    const row = finding(page, 'request_without_branch');
    await expect(row).toContainText('names unit-2 as its source');
    await request.post(`${PROVIDER}/test/refuse`, { data: { status: 403, error: 'forbidden', message: 'closing this merge request needs …', permission: 'close_request', branch: 'main', source: 'unit-2' } });
    await row.getByRole('button', { name: 'Close the request' }).click();
    const close = page.getByRole('form', { name: 'Close MergeRequest/stale' });
    await close.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(close.getByRole('alert')).toHaveText(
      'Closing this request needs its opener, the owner of the branch it is from, or whoever may merge into main. Give yourself Maintainer of main on the Access tab first.'
    );
    await close.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('MergeRequest/stale is closed.');
    await expect(page.getByRole('heading', { name: '6 to put right on main' })).toBeVisible();
    await expect(found(page).filter({ hasText: 'request_without_branch' })).toHaveCount(0);
    const writes = (await (await request.get(`${PROVIDER}/test/writes`)).json()) as { method: string; path: string }[];
    expect(writes.map((w) => `${w.method} ${w.path}`)).toEqual(['POST /api/v1/merge-requests/stale/close', 'POST /api/v1/merge-requests/stale/close']);
  });

  test('keeps a refusal that reads the findings again, above them, once its form is gone', async ({ page, request }) => {
    await openHealth(page);
    // Someone else decided the request meanwhile: the hub refuses, and the findings are read again, which takes the form away.
    await request.post(`${PROVIDER}/test/refuse`, { data: { status: 409, error: 'request_decided', message: 'MergeRequest/stale is Closed' } });
    await finding(page, 'request_without_branch').getByRole('button', { name: 'Close the request' }).click();
    await page.getByRole('form', { name: 'Close MergeRequest/stale' }).getByRole('button', { name: 'Close', exact: true }).click();
    await expect(page.getByRole('form', { name: 'Close MergeRequest/stale' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: '7 to put right on main' })).toBeVisible();
    await expect(page.getByRole('tabpanel').getByRole('alert')).toHaveText('The request was merged or closed in the meantime. The findings are read again.');
  });

  test('sends a grant to the Access tab, where it is marked and removed, and the finding is gone', async ({ page }) => {
    await openHealth(page);
    await finding(page, 'grant_without_branch').getByRole('link', { name: 'Go to Access' }).click();
    await expect(page.getByRole('tab', { name: 'Access' })).toHaveAttribute('aria-selected', 'true');
    const designer = page.getByRole('list', { name: 'Roles by person' }).getByRole('listitem').filter({ hasText: 'Demo Designer' }).first();
    const grant = designer.getByRole('listitem').filter({ hasText: 'Owner of unit-2' });
    await expect(grant).toContainText('No such branch');
    // The control: a grant on a branch the hub has is not marked.
    await expect(designer.getByRole('listitem').filter({ hasText: 'Owner of unit-3' })).not.toContainText('No such branch');
    await expect(page.getByRole('list', { name: 'Required checks' }).getByRole('listitem').filter({ hasText: 'lint/unit' })).toContainText('No such branch');
    await expect(page.getByRole('list', { name: 'Required checks' }).getByRole('listitem').filter({ hasText: 'lint/team' })).not.toContainText('No such branch');

    await grant.getByRole('button', { name: 'Remove' }).click();
    const revoke = page.getByRole('form', { name: 'Remove Demo Designer’s role: Owner of unit-2' });
    await revoke.getByLabel('Reason').fill('unit-2 is gone');
    await revoke.getByRole('button', { name: 'Remove' }).click();
    await expect(page.getByRole('status')).toHaveText('Demo Designer no longer holds Owner of unit-2.');

    await page.getByRole('tab', { name: 'Health' }).click();
    await expect(page.getByRole('heading', { name: '6 to put right on main' })).toBeVisible();
    await expect(found(page).filter({ hasText: 'grant_without_branch' })).toHaveCount(0);
  });

  test('leads to the section of the Access tab a finding names', async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 500 });
    await openHealth(page);
    await finding(page, 'branch_without_owner').getByRole('link', { name: 'Go to Access' }).click();
    await expect(page.getByRole('tab', { name: 'Access' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('heading', { name: 'Branches with no owner' })).toBeInViewport();
    // The control: the tab's first section is scrolled past.
    await expect(page.getByRole('button', { name: 'Give a role' })).not.toBeInViewport();

    // Once there, a change made elsewhere on the tab reads the lists again without pulling the page back to that section.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole('button', { name: 'Give a role' }).click();
    const grant = page.getByRole('form', { name: 'Give a role' });
    await grant.getByLabel('Person').selectOption({ label: 'Demo Reviewer (sub-reviewer)' });
    await grant.getByLabel('Branch').selectOption('main');
    await grant.getByLabel('Reason').fill('Reviews the spring round');
    await grant.getByRole('button', { name: 'Give', exact: true }).click();
    await expect(page.getByRole('status')).toHaveText('Demo Reviewer holds Maintainer of main.');
    // The lists read again, which is when the page was pulled back.
    await expect(page.getByRole('list', { name: 'Roles by person' }).getByRole('listitem').filter({ hasText: 'Demo Reviewer' }).first()).toContainText('Maintainer of main');
    await expect(page.getByRole('status')).toBeInViewport();
    await expect(page.getByRole('heading', { name: 'Branches with no owner' })).not.toBeInViewport();
    await expect(page.getByRole('tab', { name: 'Access' })).toHaveAttribute('aria-selected', 'true');
  });

  test('checks another branch, which has none of the rules about the whole instance', async ({ page }) => {
    await openHealth(page);
    await expect(page.getByRole('heading', { name: '7 to put right on main' })).toBeVisible();
    await page.getByRole('combobox', { name: 'Branch' }).selectOption('unit-3');
    await expect(page.getByRole('heading', { name: '1 to put right on unit-3' })).toBeVisible();
    await expect(page.getByText('The rules about the whole instance are judged on main alone.')).toBeVisible();
    await expect(finding(page, 'rationale_required')).toContainText('PrerequisiteRecord/p1 carries no rationale');
    await expect(page.getByLabel('The command for PrerequisiteRecord/p1')).toContainText('--branch unit-3');

    await page.getByRole('combobox', { name: 'Branch' }).selectOption('unit-4');
    await expect(page.getByRole('heading', { name: 'Nothing is wrong on unit-4' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Findings' })).toHaveCount(0);
  });

  test('keeps the branch chosen when its reading times out, and goes back to main only when it is gone', async ({ page, request }) => {
    await openHealth(page);
    await expect(page.getByRole('heading', { name: '7 to put right on main' })).toBeVisible();
    const choice = page.getByRole('combobox', { name: 'Branch' });
    const alert = page.getByRole('tabpanel').getByRole('alert');

    // A timeout: the branch stays chosen, and Read again reads it.
    await request.post(`${PROVIDER}/test/refuse?reading=1`, { data: { status: 503, error: 'store_timeout', message: 'The store took too long' } });
    await choice.selectOption('unit-3');
    await expect(alert).toHaveText('The instance took too long to read the branch. Try again in a moment.');
    await expect(choice).toHaveValue('unit-3');
    await page.getByRole('button', { name: 'Read again' }).click();
    await expect(page.getByRole('heading', { name: '1 to put right on unit-3' })).toBeVisible();
    await expect(alert).toHaveCount(0);

    // Gone since it was listed: the choice goes back to main, which is read, the refusal kept above it.
    await request.post(`${PROVIDER}/test/refuse?reading=1`, { data: { status: 404, error: 'unknown_ref', message: 'No branch unit-4' } });
    await choice.selectOption('unit-4');
    await expect(page.getByRole('heading', { name: '7 to put right on main' })).toBeVisible();
    await expect(choice).toHaveValue('main');
    await expect(alert).toHaveText('That branch is gone, so main is read in its place.');
  });
});
