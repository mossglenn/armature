## 2027-01-01 (signing in on the web pages, GitHub issue #373; PRs #434 and #435)

**Where things stood at the close.** See `SESSION.md`'s Current Phase as this close left it: "Phase 8, 2027-01-01; `main` at `8bf5a8e`, client revision 2026-12-23", the previous paragraph's text kept, with one sentence added for the sign-in page. The session began on 2026-12-31 at `4f68b93` (CI green) in the Orca workspace `Sign-in-to-the-web-pages-in-a-browser`, its branch renamed `phase-8/browser-sign-in`.

### Done

- **`/me`, the page a person signs in on in their own browser** (`docs/browser-repair-plan.md` §6 step 4; GitHub issue #373, closed by PR #434, merged by rebase 2027-01-01 as `ef0529d` to `8bf5a8e`). The authorization code flow with PKCE for a public client through `oauth4webapi` 3.8.9 (pinned), the answer's issuer checked (RFC 9207), RP-initiated logout; the token in the page's memory only (`app/lib/browserSignIn.ts`). The setup from the viewer's settings, `ARMATURE_OIDC_ISSUER` and the new `ARMATURE_OIDC_WEB_CLIENT_ID`, the hub's discovery read without a credential and within 5 s (`app/lib/signInSettings.ts`). `app/proxy.ts`: a nonce-based Content Security Policy per request, the setup handed to the page in a request header it always overwrites, no-referrer, no-store. The start page links to `/me` under `oidc`.
- **The hub** serves the origin of `ARMATURE_SITE` under `oidc` (`siteOrigins` in `app/lib/api/config.ts`). **Docker:** Caddy publishes `/me`; the hub gets `ARMATURE_SITE` (default `localhost`), the viewer the browser client's id; Keycloak's rehearsal realm gains `armature-web`.
- **Tests:** `browserSignIn.test.ts` 10, `signInSettings.test.ts` 9, a site-origin test in `boundary.test.ts`; `e2e/signIn.spec.ts` 7 against a stand-in provider and hub under `oidc` (`e2e/fakeSignIn.ts`, a second viewer on port 3002). All nine CI checks passed.
- **Rehearsed** on a fresh Lima VM with the `public` and `rehearsal-oidc` profiles (`docs/deployment.md`, "Signing in on the web"); the VM deleted after.
- **Documents:** `docs/deployment.md`, `docs/how-armature-works.md` (since 31 December 2026 one page signs a person in), `docs/browser-repair-plan.md` (step 4 done; dated notes that steps 4 and 5 are in Armature 0.3.2), `docs/api.md`, the READMEs.
- **PR #435** (open at the close): a comment in `app/proxy.ts` corrected, on where Next.js takes the nonce.
- **Filed:** GitHub issue #436 (the Droplet and a second provider; armature 0.3.2) and #437 (`CLAUDE.md`'s map).

### Session notes

- Amos asked for the approach before any edit, and took all four recommendations in one word; later, both review rounds' fixes as recommended, and no third round.
- The rehearsal found what the stand-ins could not: the policy named no hub while Keycloak started (discovery went through the viewer's own credential), a plain-http page has no Web Crypto for PKCE, and the button answered nothing before the page's scripts ran. All three fixed in PR #434.
- `/code-review medium`, two rounds, four findings, all built: one discovery per request handed from the proxy to the page, malformed addresses named for the operator, the hub's site default, a time limit on discovery. Each new test was shown to fail without its fix.
- Most of the rehearsal's time went to the browser harness, not the page (facts below).

### Facts from 2027-01-01 worth keeping

- Next.js 16 puts on its scripts the nonce of the policy the proxy sends back to the browser: a wrong nonce in the request's copy changed nothing. A control that proves the policy is enforced is a policy that omits the nonce, or the hub from `connect-src`, each of which breaks the flow (the code comment, PR #435).
- Playwright's bundled headless shell ignores `--unsafely-treat-insecure-origin-as-secure`; installed Chrome with a persistent profile honors it. On the VM a click after the return from Keycloak's logout reached no listener; the same step passes in `signIn.spec.ts`. The recipe is in Claude's memory (`armature-tooling-facts.md`).
- A stand-in provider redirects so fast that `page.waitForURL(provider)` misses it: assert the state the page ends in.
- `extraHTTPHeaders` adds a header to every request, the page's CORS calls too, which then ask for a preflight a provider may refuse: add a test header to one route only (`context.route`).

### Decisions taken

- The browser client's id is the viewer's setting, not published by `GET /discover`; `oauth4webapi` rather than a flow written by hand; a nonce-based policy set in `proxy.ts`; the hub derives the site's origin (Amos, 2026-12-31). Homes: `docs/browser-repair-plan.md` §6 step 4's note, the code comments, PR #434's body.
- No third review round (Amos, 2027-01-01; PR #434's body).

### Moved from SESSION.md

- Item 56: step 4 done (PR #434). Item 69: its `docs/browser-repair-plan.md` part done in PR #434; `docs/ledger-plan.md` line 27 is what it leaves.
- "Also waiting on Amos": `armature-practice` PR #45 and PR #52, merged, and its GitHub issue #46, closed, removed.
- The hand-off's workspace lines, for the workspaces no longer in `git worktree list` at the close: `Add-the-People-Access-and-Health-pages-for-administrators` (GitHub issue #374, whose blocker #373 is closed; a new workspace starts it from `main`), `Build-the-core-breaking-release`, `Rename-the-packages-from-armature-to-armatureproject`, `Move-ESLint-off-the-unsupported-9.39.5` (GitHub issue #335 keeps its trigger) and GitHub issue #415's spike (its leftover database `armature_wt_spike_seedcheck` kept as a one-line note, unchecked with no Docker running).
