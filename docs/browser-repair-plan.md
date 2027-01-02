# Repair and administration in the browser: plan

*Status: drafted and accepted 2026-12-12 (Amos), its five questions decided as recommended (§7). Of §6, steps 1 and 2 are built (2026-12-14 and 13), step 4, the sign-in, on 2026-12-31 (GitHub issue #373) and step 3, correcting a person, on 2027-01-01 (GitHub issue #279); step 5 is in Armature 0.3.2 (GitHub issue #374), its People, Access and Health tabs built on 2027-01-01 (GitHub issues #442, #443 and #444), step 6 waits for the breaking release. Amos chose that day to plan this now rather than wait for an instance with real sign-in to ask for it. It says what an administrator still needs a server shell for, what has to be built to change that, and in what order (§6). The decisions are noted on ADR-0062; ending a registration (§3.3) has a record of its own, ADR-0092.*

Abbreviations: ADR (Architecture Decision Record, `schema/docs/adr/`), API (application programming interface), OIDC (OpenID Connect), PKCE (Proof Key for Code Exchange, the sign-in flow for an app that can keep no secret).

## 1. In brief

**Most of what an administrator does needs no new power, only a page.** Registering people, granting and revoking, requiring a check and closing the ownerless window are all API routes today, with permissions and tests. No page in the viewer or the desktop app offers them, so in practice they are `curl` commands.

**Three things do need something new in the hub:** seeing what is wrong with an instance (`check`), correcting a person's record, and ending a person's registration. The last is already a condition on keeping a real project's work (ADR-0067 open question 3).

**Decided:** those three are built as administrator-only hub operations, the pages are in the browser, as a client that signs the administrator in and calls the hub as any tool does, and everything that bypasses a rule stays in the shell. No web page ever holds the store's credentials.

## 2. What sends an administrator to a shell today

| Situation | Today | What would put it in a browser |
|---|---|---|
| Register a person; grant or revoke; require a check; close branches with no owner | A route | A page only |
| A grant or a required check naming a branch that is gone; a branch with no owner | Found by `check`; repaired by a route (revoke, or grant an owner) | Seeing it (§3.1) and a page |
| A merge request naming a branch that is gone | Found by `check`; documented as the operator's `put`. `POST /merge-requests/:id/close` does it, since it never looks at the branches (tested 2026-12-14, with the source gone, the target gone, and a workspace gone). | Seeing it, and a page |
| A workspace record whose branch was never made | Found by `check`; closes itself if the name is used again, else the operator's `put` | Seeing it, and one small route (§3.4) |
| A person's name, email or issuer is wrong | A route for the name and email (§3.2, since 2027-01-01); the operator's `put` on `main` for the issuer | A page |
| A person has left the project | An administrator ends their registration, through the API (since 2026-12-13; ADR-0092) | A page (§3.3) |
| A record made by mistake, or written under the wrong class | The operator's `delete` | ADR-0085's removals (accepted, built with the breaking release), and a page |
| A record that breaks a rule it predates | An ordinary write that fixes it; `put --unchecked` when the fix needs a state the rules refuse | The first needs a tool's page; the second stays in the shell |
| Two records for one person | The operator's `delete` or `put` | Stays in the shell |
| A scratch or crashed branch holding commits nobody else has | `delete --scratch-branch` | Stays in the shell |
| Undoing the close of the ownerless window | The operator's `delete`, by decision (ADR-0090) | Stays in the shell |
| The first administrator; loading or migrating the schema; backup and restore | Shell | Stays in the shell |

The first row is where the everyday cost is. The last four are rare, and each is in the shell because no route may do it, or because there is no administrator yet to ask.

## 3. What the hub would gain

Each is an ordinary route: the caller is a signed-in person, the permission is a grant in force on `main` (ADR-0068), and every change is a commit by that person with a reason.

1. **The check as a read.** *Built 2026-12-14 as `GET /branches/:name/violations`, the word "check" being kept for the tools of ADR-0070 (ADR-0062, note of that day; [API reference](api.md), Branches).* The operator's `check` over `main` or a named branch, for an Administrator. It writes nothing and the code exists (`app/lib/api/violations.ts`, moved there from `app/lib/operator/check.ts` on 2026-12-22, PR #376); a merge already runs it inside the hub. It reads the whole branch and takes seconds, so its answer is kept by commit, as a merge's dry run is. That part must not be kept for the rules that compare records with the branches that exist, since a branch can go without a commit on `main`.
2. **Correcting a person.** *Built 2027-01-01 ([API reference](api.md), Users; ADR-0062 decision 8, note of that day).* `PUT /users/:id`, which ADR-0062 decision 8 foresaw "when a client needs it". It carries over both refusals the operator's tool makes: no second record under one identity, and no edit while another branch holds a carried copy of the person, since every merge of that branch would then conflict. The second will surprise people, so the answer names the branches. Changing `externalId` or `issuer` changes who signs in as that person, so those two stay in the shell (§7, question 4).
3. **Ending and restoring a registration.** Built 2026-12-13 (ADR-0092). `POST /users/:id/end` refuses the person everything, reading included, through any tool; `POST /users/:id/restore` takes that back. The page then shows the grants the person had, and the administrator either confirms them or removes them all, after which permissions are granted the standard way. It is worth having without any page.

   > **A possible addition, not decided (Amos, 2026-12-14): clearing up the person's workspaces.** When an administrator ends a registration, offer as a further choice to unlink all of that person's workspaces and to delete the ones that were never merged. Today ending leaves both as they are: each branch stays, still linked to a computer whose person can no longer unlink it. The two halves are not alike:
   >
   > - **Unlinking** needs no new power. An administrator may list anyone's workspaces and unlink them one at a time (ADR-0072; `POST /workspaces/:branch/unlink`), so this is the same act over a list. Commits on that computer that were never pushed can then no longer be pushed, even if the person is restored.
   > - **Deleting unmerged workspaces** goes against a standing rule: a branch is deleted only when another branch holds its latest commit, because shared history is never removed (ADR-0025 decision 6). Commit identifiers kept in records (`asOf`) rely on it. It would need a decision of its own, and it could not be undone by restoring the person. Closing the workspace's record while keeping its branch is an alternative to weigh.
   >
   > To settle if it is taken up: whether the choice names each workspace or takes them all; what happens to an open merge request from one; and that a colleague may be relying on a branch the person owned.
4. **Closing a workspace record whose branch is gone.** One route, or the existing unlink route extended. Small, and only if the case is ever met outside a test.

## 4. Where the authority comes from

| | A. The hub's routes, under grants | B. A page over the operator's tools |
|---|---|---|
| How | The page is a client; the hub decides from grants on `main` | A separate service beside the hub, holding the store's credentials, running `check`, `put` and `delete` |
| Covers | §2 down to the removals row | Everything the tools do, `--unchecked` included |
| Pros | One permission table, one write pipeline, one kind of commit; any tool can use the routes; ADR-0062 stands unchanged | No new routes; nothing left over but migration and bootstrap |
| Cons | New routes to write and keep; the rare repairs stay in a shell | A web page with the power to skip every rule; a second place that decides who is an administrator; one more container to update and defend |

**Decided: A.** ADR-0062 allows B in principle ("an admin tab over the three tools, deployed only where store credentials are"), but what B adds over A is the rare and dangerous half, and that is the half a deliberate step onto the server protects.

## 5. Where the pages live

Both need an instance under `oidc`: under `header` the hub believes whatever name a request gives, so a page there would protect nothing.

| | In the browser | In the desktop app |
|---|---|---|
| Sign-in | New: the page signs the person in with PKCE and calls the hub at `api.<site>` directly. The hub already answers a listed web origin and accepts its bearer token (`ARMATURE_ALLOWED_ORIGINS`, `boundary.ts`) | Built: PKCE, the refresh token in the keychain |
| Server side | None, if the token stays in the page's memory. The viewer keeps its own read-only credential and never sees the person's | None |
| Pros | Nothing to install; works from any computer; the sign-in could later serve other pages | Least to build; a token never in a web page |
| Cons | The first Armature page that can write, so its scripts, headers and sign-out matter; the provider needs one more client registered | An administrator must install a designer's program; the app is about one person's workspaces; a release for every change |

**Decided: the browser**, as pages the viewer serves and the administrator's own browser runs. An administrator may never write a design and should not need the app to add a person. One thing must be checked before relying on it: that the provider gives a browser client a token with the hub's audience (Keycloak can be tried in the rehearsal; no other has been).

> **Note (2026-12-12):** by ADR-0092 decision 8 the design's pages are off the public address unless an instance sets `ARMATURE_VIEWER_PUBLIC=1`. The start page is there either way (`docs/deployment.md`), so step 4 has a page to put the sign-in on. It still has to publish the administrator's pages apart from the design's, each path named in `docker/caddy/viewer-0.caddy`, or have the viewer sign in all its readers, and that decision is looked at again then. *Step 4 took the first way (2026-12-31): `/me` is named there.* Keeping the start page's list of tools in a record an administrator edits, in place of a file on the server, waits for those pages and an ADR (Amos, the same day).

## 6. Order of work

Each step is useful if the next is never taken.

1. **The check as a read** (§3.1), in `@armatureproject/client` too. *Done 2026-12-14, with the test of closing a merge request whose branch is gone, which works, and the deployment guide corrected.*
2. **Ending a registration** (§3.3): the decision record (ADR-0092, done 2026-12-12), then the build (done 2026-12-13; the desktop app's words for the refusal 2026-12-14, in its next release). First if an instance is about to hold a project's work.
3. **Correcting a person** (§3.2). *Done 2027-01-01 (GitHub issue #279): `PUT /users/:id`, `users.correct` in the client; the two refusals are one module the operator's `put` calls too (`app/lib/api/userEdits.ts`). Decided in building it (Amos, 2027-01-01): an administrator's alone, an agent's record included; the body is the whole record, so a field left out is cleared; the codes `identity_fields` and `user_carried`.*
4. **Sign-in in the browser,** on one page that only shows who the hub says you are and which grants you hold. Rehearsed on a fresh virtual machine with the Keycloak profile, since authentication changes. *Done 2026-12-31 (GitHub issue #373): `/me`, a public client with PKCE through `oauth4webapi`, the token in the page's memory only, the page's own Content Security Policy, the hub serving the site's origin under `oidc`; [`deployment.md`](deployment.md), "Signing in on the web". Decided in building it (Amos, 2026-12-31): the browser client's id is the viewer's setting, `ARMATURE_OIDC_WEB_CLIENT_ID`, not published by `GET /discover`, since no other page needs it yet; §5's check of the audience holds for Keycloak, and for Microsoft Entra with `ARMATURE_OIDC_SCOPE` (rehearsed on a Droplet 2027-01-01, GitHub issue #436).*
5. **The pages:** People (register, correct, end), Access (grants, required checks, the ownerless window), Health (what `check` finds, each with its repair or the shell command for it). *Decided in building it (Amos, 2027-01-01): they are tabs on `/me`, shown to whoever holds the Administrator role, not a page of their own: the token lives in one page's memory, so a second page would sign the administrator in again, and its address would be one more the instance registers at its provider and names in Caddy. People is done 2027-01-01 (GitHub issue #442): register, with the provider's issuer for a person so their first sign-in finds the record; correct; end; restore with the roles shown. Access is done 2027-01-01 (GitHub issue #443): the roles in force by person and by branch, given and removed; required checks, required and withdrawn; branches with no owner, each given an owner in place, and the rule that closes them. No route was added: every change is a document write on `main`. Decided in building it (Amos, 2027-01-01): the tab gives `Maintainer`, `Administrator` and `Owner`, and shows and removes a `Relay` grant without giving one, since that names the people a service speaks for and an expiry; every change is pinned to the commit the lists were read at, as a correction on People is; and the branches with no owner are listed on Access, Health pointing to it rather than repeating it. Health is done 2027-01-01 (GitHub issue #444): what `GET /branches/:name/violations` finds, on `main` or any branch chosen, each finding with its repair; a merge request whose branch is gone closed in place, which needs its opener, the owner of the branch it is from, or whoever may merge into its target, not the Administrator role alone. Decided in building it (Amos, 2027-01-01): a grant or a requirement naming a branch that is gone is removed on Access, which marks it and which the finding links to, rather than from Health, so each change has one place, as a branch with no owner does; the operator's command is filled in for a workspace record whose branch is gone, where the repair is mechanical, and has parts to fill in for two users under one identity and for a record that breaks a rule, where the choice is someone's; and any branch may be checked, `main` by default.*
6. **Removals,** once the breaking release has built them.

Steps 1 to 3 wait for nothing. Steps 4 and 5 come after the breaking release by decision (§7, question 5), though it renames no class these pages use; only step 6 needs it.

> **Note (2026-12-31):** steps 4 and 5 are in Armature 0.3.2, before the breaking release (GitHub issues #373 and #374), since Armature's development resumed before TerminusDB 12.1.0 that day (Amos) and these pages use no class the breaking release renames. Step 4 is built.

## 7. The five questions, decided

Amos decided all five on 2026-12-12, each as recommended.

1. **Does the authority come from grants (A) or the store's credentials (B)?** *Decided:* A (§4).
2. **Browser or desktop app first?** *Decided:* the browser (§5).
3. **How far does this go?** Only repair (Health), or the everyday administration as well (People, Access)? *Decided:* both. The sign-in is most of the work either way, and the everyday pages are the ones that will be used.
4. **May an administrator change who signs in as a person** (`externalId`, `issuer`) from a page? *Decided:* no. It hands one person's authorship and grants to another account, so it stays in the shell.
5. **When?** *Decided:* step 2 before any instance holds a project's work; step 1 whenever convenient; steps 4 and 5 after the breaking release, unless an instance has an administrator without shell access sooner. *Changed 2026-12-31 (Amos): steps 4 and 5 in Armature 0.3.2 (§6's note).*

## 8. What stays as it is

- The operator's tools stay, in the hub's container, for everything (ADR-0062).
- No route or page skips a rule (ADR-0091), and none can reopen the ownerless window (ADR-0090).
- A workspace hub has no administration: its remote does (ADR-0065).
