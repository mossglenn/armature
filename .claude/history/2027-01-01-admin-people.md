## 2027-01-01, night (the administrator's People tab, GitHub issue #442; PR #445)

**Where things stood at the close.** See `SESSION.md`'s Current Phase as this close left it: "Phase 8, 2027-01-01; `main` at `75147d3`, client revision 2027-01-01", the correcting session's paragraph kept, with one sentence added: to whoever holds the Administrator role, `/me` also shows a People tab, to register, correct, end and restore (PR #445). The session began at `3d7ecac` in the Orca workspace `Add-the-People-Access-and-Health-pages-for-administrators`, created for GitHub issue #374, its branch named `phase-8/admin-people`; the session correcting a person (PR #441) ran and closed beside it.

### Done

- **The People tab** (PR #445, merged by rebase, `c84016d` to `75147d3`; GitHub issue #442 closed). `app/app/me/Administration.tsx` holds the tabs, the tab in the address's fragment; `People.tsx` lists everyone registered, people before agents, an ended registration marked, and registers a person or an agent, corrects a name, email or institution, ends a registration and restores it with the roles held shown. Every change takes a reason. `SignIn.tsx` shows the tabs when `/users/me`'s grants hold `Administrator`; a refusal that ends the sign-in returns to its button. `app/lib/people.ts` holds the refusals in words and the list's order, tested alone (9 cases).
- **Two client fixes:** `RegisterUser` takes `issuer` (the route has since 2026-11-05) and `users.correct` takes `ifMatch` (the route always honored `If-Match`). Neither is a revision.
- **Tests:** the stand-in hub of `app/e2e/fakeSignIn.ts` keeps a registry answering `docs/api.md`'s codes, a sign-in as a reader holding no role, and test addresses to reset it, read what the page sent, refuse the next write and make another administrator's change; five browser tests in `signIn.spec.ts`, 12 of 12 passing; a pinned correction in `client.test.ts` against the real hub, seen failing with the client sending no pin. `/code-review medium`, two rounds: the first found two important issues, both built (a correction from an older read wrote back another administrator's change, now pinned to the list's commit; the form kept old values after that refusal, now refilled); the second found none. CI's nine checks passed.
- **Documents:** `docs/deployment.md` ("Signing in on the web", and its registration step no longer saying no route edits a user), `docs/schema-guide.md` §10 (the same), `docs/browser-repair-plan.md` (status, §6 step 5's decision), the comment in `app/proxy.ts`.
- **Filed:** GitHub issues #442 (People), #443 (Access, blocked by #442) and #444 (Health, blocked by #443), under #374, which became a Feature; milestone `armature 0.3.2`; `check-project.py` clean. Filed at this close: GitHub issue #448, the operator's `put` skipping its carried-copy check when it only removes a field, with the ADR-0088 note for `correct_user` (both PR #441 follow-ups), in `armature 0.3.2` under #432.

### Session notes

- Amos approved the approach at the start with all its recommendations, including building `PUT /users/:id` (GitHub issue #279) first. A parallel session built it; this one compared its own version with PR #441, found PR #441's sound and three of its own review findings avoided there, set its own aside as a patch, and built on the merge.
- Building turned up the decision on where the pages live: Amos chose tabs on `/me` over an `/admin` page, which would have needed a second sign-in, a redirect address at every instance's provider and a Caddy change with its rehearsal.
- The shared TerminusDB container aborted twice in its garbage collection (SIGABRT, 22:13 and 22:23 UTC) and every database then answered 400 "Bad descriptor path", their files intact. Amos chose a restart, then recreating if needed: the restart alone restored all of them. This worktree's database was recreated from the seed later, when `client.test.ts`'s merge case timed out twice from drift; 22 of 22 after.
- Every step (the five commits, the push, the pull request, the merge) was on Amos's word; the merge after all nine checks had passed.

### Facts from 2027-01-01 worth keeping

- Under `oidc` the hub finds a person by issuer and ID together (`findUserByExternalId`), so a `User` registered without `issuer` is never found at their sign-in; the page registers a person with the administrator's own `issuer`. `docs/api.md` (`POST /users`) already says so; `docs/deployment.md` now does too.
- A `vocabulary-allow:` marker takes every word after it to the end of its line or comment, so its reason goes before it (`packages/vocabulary/src/index.ts`, `MARKER`).
- `app/playwright.config.ts` reuses a server already on its ports locally; the Mac's `docker-hub-1` holds 3100, so the graph and start tests would run against it. GitHub issue #280 covers the ports.
- `react-hooks/set-state-in-effect` fires on an effect calling an async loader even when every `setState` follows an `await`; the disable carries the reason (`People.tsx`).
- This close left `SESSION.md` 6 bytes under its budget, after the moves below.

### Decisions taken

- Amos, 2027-01-01: the administrator's tabs on `/me`; recorded in `docs/browser-repair-plan.md` §6 step 5 and PR #445.
- A person is registered with the administrator's own `issuer`, an agent with none; recorded in `People.tsx`'s `Register`.
- A correction is pinned to the commit the list was read at (the review's finding 1, option A, on Amos's word); recorded in PR #445 and `users.correct`'s comment.
- The People tests live in `signIn.spec.ts`, since the stand-in's next answer is shared across files; recorded in the spec.
- Left for a small documentation pull request after this close: `app/README.md`'s map (`People.tsx`, `Administration.tsx`, `lib/people.ts`) and a "Toolkit notice, 2027-01-01" in `docs/client-changes.md` for the two client fixes.

### Moved from SESSION.md

- Item 56's done clauses: "*Step 2, ADR-0092's end and restore, done 2026-12-13 (PR #251), its desktop side 2026-12-14 (PRs #253, #254; HISTORY.md, those entries).* *Step 1, the operator's `check` as a read, done 2026-12-14, evening (PR #255; HISTORY.md, that entry).* *Step 4, the sign-in, done 2027-01-01 (PR #434).* *Step 3, `PUT /users/:id`, done 2027-01-01 (PR #441).*", now one clause.
- From Current Phase, pull request numbers whose facts stay: ADR-0094 accepted in PR #350; Armature 0.3.1's PRs #424, #425 and #427; the install by version rehearsed in PR #390; the start page's release in PR #391; Desktop 0.3.0's PRs #402, #403, #408 and #409.
- From the hand-off: "GitHub issue #374's workspace is gone; its blocker #373 closed (PR #434), so its work starts from `main` in a new one."
