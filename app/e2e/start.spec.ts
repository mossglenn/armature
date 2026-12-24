/**
 * The start page in a browser (docs/deployment.md, "The start page"): the
 * instance from the hub's profile, the link the desktop app registers for, the
 * tools of `e2e/start-tools.json`, and nothing of the design. The hub here runs
 * on the machine under `header`, so it publishes no address and the page offers
 * the one a browser reaches it at.
 */
import { expect, test } from '@playwright/test';
import { version } from '../package.json';

test("offers the desktop app, from the hub's profile, and the project's tools", async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto('/');
  // Every page's title is the instance's own name, here the hub's host name.
  await expect(page).toHaveTitle('localhost');
  // That is no name for a person, so the heading does not use it.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Armature');
  await expect(page.getByRole('link', { name: 'Open in Armature Desktop' })).toHaveAttribute('href', 'armature://connect?remote=http%3A%2F%2Flocalhost%3A3100');
  await expect(page.getByRole('link', { name: 'Get the app' })).toHaveAttribute('href', /\/install-desktop\.html$/);
  await expect(page.getByRole('region', { name: 'On the web' }).getByRole('link', { name: 'Item review' })).toHaveAttribute('href', 'https://review.example.org');
  await expect(page.getByRole('region', { name: 'Work from your own computer' }).getByRole('link', { name: 'Get Lint' })).toHaveAttribute('href', 'https://tools.example.org/lint');
  // The release the hub runs, the version its bundle carries from app/package.json, and its newest revision (ADR-0094 decision 7).
  const discovery = await (await page.request.get('http://localhost:3100/api/v1/discover')).json();
  expect(discovery.release).toEqual({ product: 'Armature', version });
  await expect(page.getByRole('contentinfo')).toHaveText(`Armature ${version} · API revision ${discovery.versions[0]}`);
  expect(errors).toEqual([]);
});

test('leads to the design pages and back', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Modules' }).click();
  await expect(page.getByRole('heading', { name: 'Modules' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Armature' }).getByRole('link', { name: 'Start page' }).click();
  await expect(page.getByRole('heading', { name: 'Work from your own computer' })).toBeVisible();
  // The page's address before it was the start page.
  await page.goto('/connect');
  await expect(page).toHaveURL('http://localhost:3000/');
});

test('carries nothing of the design, and no link to it where the instance does not publish it', async ({ request }) => {
  const main = await (await request.get('http://localhost:3100/api/v1/branches', { headers: { 'Armature-User': 'demo-designer@example.edu' } })).json();
  const head = (main.data ?? main).find((b: { name: string }) => b.name === 'main').head.commit as string;
  // The branch picker's commit is on the design pages, so the absence below means something.
  expect(await (await request.get('/modules')).text()).toContain(head.slice(0, 8));
  const open = await (await request.get('/')).text();
  expect(open).not.toContain(head.slice(0, 8));
  expect(open).toContain('href="/graph"');
  // What Caddy adds where ARMATURE_VIEWER_PUBLIC is not 1 (docker/caddy/viewer-0.caddy).
  const closed = await (await request.get('/', { headers: { 'Armature-Design-Published': '0' } })).text();
  expect(closed).not.toContain('href="/graph"');
  expect(closed).toContain('Work from your own computer');
});
