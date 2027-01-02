## 2027-01-01, later (the web sign-in on a Droplet with Keycloak and Microsoft Entra; PR #459)

**Where things stood at the close.** Unchanged from the close before it (`.claude/history/2027-01-01-user-guide.md` and `SESSION.md`'s Current Phase at `5090c40`): nothing of this session is merged yet. PR #459 waits for Amos's merge; until then the Current Phase still says the web sign-in was "rehearsed with Keycloak only (GitHub issue #436)", which the close after the merge corrects.

### Done

- **PR #459, open, on `phase-8/web-sign-in-second-provider`** (GitHub issue #436; CI green at the close): `f1235c0 feat(viewer)`, `ARMATURE_OIDC_SCOPE` (`app/lib/oidcScope.ts`), added after `openid profile email` to the sign-in on `/me` and sent alone with the viewer's own client credentials; unset, nothing changes; a value that is not a scope named rather than sent; tests in `oidcScope.test.ts`, `signInSettings.test.ts`, `browserSignIn.test.ts` and `viewerToken.test.ts`, the two request tests seen to fail without the change; the compose file passes it to the viewer; `app/README.md` and `docs/deployment.md` describe it. `58fedcf docs`, the rehearsal's record (`docs/deployment.md`, "Signing in on the web"; `docs/browser-repair-plan.md` §6 step 4). `0236269 docs`, the review's one finding.
- **The Droplet** (`armature-signin`, `s-2vcpu-4gb`, `nyc3`), created on Amos's word, from an uncommitted copy of the branch; three `A` records (the site, `api.`, `login.`) at GoDaddy. Keycloak first, then Entra on the same store with the settings swapped; Amos signed in on `/me` in his own browser under both, saw the roles, looked at the People and Access tabs by eye, and made two changes under Keycloak. Deleted with its firewall and its `known_hosts` entry at the close.
- **GitHub issue #458** filed: the desktop app's sign-in under Entra (the scope in `GET /discover`, a client revision), edited at the close to include a change through `/me`'s tabs under Entra.
- **`/code-review medium`,** one round: one nit, that the guide's rule "the audience is never a client's id" contradicted the Entra record, which sets it to the hub application's client id; fixed in the rule itself. No second round, since the fix changes no behavior.

### Session notes

- Reading the code before the run showed the second provider could not work: every one of the three clients asked the provider only for `openid profile email` (with `offline_access` for the app), and Keycloak hides that by putting the audience in every token through a mapper. Amos chose Entra with the setting built first, over a provider that needs none (Okta, Authentik) or running Entra as it was.
- The viewer's own credential had the same gap as the web sign-in and went into the same setting; the desktop app's did not, since it would need the scope from the hub, a client revision, and went to GitHub issue #458.
- Entra confirmed the gap: client credentials with no scope were refused (`AADSTS90014`). With `api://<hub>/.default` its token carried the version-2 issuer, the hub application's client id as audience, the viewer in `azp` and the `Reader` role; the viewer's pages then answered 200.
- Amos registered the three applications himself, with step-by-step help; the Keychain first held the client secret's "Secret ID", found by checking the stored value's shape (36 characters, a GUID) without printing it, and he made a new secret.
- A change Amos reported making under Entra was not in the store's log, and the instance could not say why (below); on his word the check was skipped, and the record says no change through the tabs was made under Entra.

### Facts from 2027-01-01 worth keeping

- **What Entra needs for an instance,** its app registrations and settings: `docs/deployment.md`, "Signing in on the web", the rehearsal of 2027-01-01. The hub's application stays without a platform, since under version-2 tokens its client id is the audience (step 1 of "An instance under `oidc`" since `0236269`).
- **A person's `externalId` under Entra is its `sub`,** pairwise per application, not the directory's `oid`; whether it is the same across clients is GitHub issue #458's.
- **Caddy on an instance logs only errors,** and the hub logs no request: what became of a person's request cannot be read on the server afterward. The store's commit log (`/api/log/admin/<db>`, read from the operator's container) is what shows whether a write landed.
- **A new `login.` name is scanned by bots within minutes** (`/AGENTS.md`, `/CLAUDE.md`, the realm's metadata), 502 while Keycloak was stopped; harmless on a rehearsal's Droplet.
- **Timings on a fresh `s-2vcpu-4gb`:** Docker and the `armature` user about 90 seconds after creation; the images built in 101 seconds; Keycloak answered about 10 seconds after Caddy; all three certificates on the first attempt.
- **The DigitalOcean token still worked on 2027-01-01;** the Entra tenant, its three applications and the Keychain item `armature-entra-viewer` are in Claude's memory for this project, not in the repository.

### Decisions taken

- **Entra as the second provider, with `ARMATURE_OIDC_SCOPE` built first** (Amos, 2027-01-01): PR #459's body, `docs/deployment.md`.
- **The desktop app's scope is its own issue,** GitHub issue #458, not this pull request: it changes what a client receives.
- **No `docs/client-changes.md` entry:** the setting is the viewer's alone.
- **The Droplet run stands for the fresh-VM rehearsal** a `docker/docker-compose.yml` change asks for (one passed-through variable): PR #459's body.
- **GitHub issue #449 and ending a registration on a Droplet were not run** on this one; both stay where they were (GitHub issue #449, What's Next item 58).
- **The change through the tabs under Entra skipped** (Amos): the record's "Not rehearsed", GitHub issue #458.

### Moved from SESSION.md

- Item 17's account of what was built: *Built and released through 0.2.2 (HISTORY.md, 2026-10-31 to 2026-12-03); Quiver's handoff asks decided 2026-12-01, four built (PRs #216 to #218; the plan's §12.1 says each row), GitHub issues #172 and #176's first half released in 0.2.2 (PRs #219, #220; HISTORY.md, 2026-12-03).*
- Item 66's last clause: *Done since: PRs #340, #343, #344 and #347 (`.claude/history/2026-12-31-rename-the-packages.md`, "Moved from SESSION.md").*
- Item 53's account of what was done: *Steps 1 to 7 and every decision item done 2026-12-09 to 12 (PRs #229 to #246; HISTORY.md, 2026-12-11, later, to 2026-12-12, night).*
