import { defineConfig } from '@playwright/test';

/**
 * The viewer's browser smoke test (docs/graph-view-plan.md §13): Playwright
 * drives the built viewer against a running hub over a seeded store, the same
 * store the contract suite uses. Two servers are started here unless they are
 * already running: the bundled hub (`npm run build:hub` first; it reads the
 * TERMINUS_* variables, from .env.local locally and from the job in CI) and
 * the built viewer (`npm run build` first), pointed at it. For the sign-in
 * (e2e/signIn.spec.ts), a stand-in provider and hub under `oidc`
 * (e2e/fakeSignInServer.mjs) and a second viewer from the same build, pointed
 * at them.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  webServer: [
    {
      command: 'node dist/server.mjs',
      url: 'http://localhost:3100/api/v1/discover',
      reuseExistingServer: !process.env.CI,
      env: { PORT: '3100', HOST: '127.0.0.1' },
      timeout: 60_000,
    },
    {
      command: 'npx next start -p 3000',
      url: 'http://localhost:3000/',
      reuseExistingServer: !process.env.CI,
      env: { ARMATURE_HUB_URL: 'http://localhost:3100', ARMATURE_START_TOOLS: 'e2e/start-tools.json' },
      timeout: 120_000,
    },
    {
      command: 'node e2e/fakeSignInServer.mjs',
      url: 'http://localhost:3103/api/v1/discover',
      reuseExistingServer: !process.env.CI,
      timeout: 30_000,
    },
    {
      command: 'npx next start -p 3002',
      url: 'http://localhost:3002/',
      reuseExistingServer: !process.env.CI,
      env: { ARMATURE_HUB_URL: 'http://localhost:3103', ARMATURE_OIDC_ISSUER: 'http://localhost:3102/realms/test', ARMATURE_OIDC_WEB_CLIENT_ID: 'armature-web' },
      timeout: 120_000,
    },
  ],
});
