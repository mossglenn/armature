## 2027-01-01, evening (correcting a person's record, GitHub issue #279; PR #441)

**Where things stood at the close.** See `SESSION.md`'s Current Phase as this close left it: "Phase 8, 2027-01-01; `main` at `3d7ecac`, client revision 2027-01-01", the previous paragraph's text kept, with one sentence added: an administrator corrects a person's name, email and institution by `PUT /users/:id` (PR #441). The session began at `a9811cb` (CI green) in the Orca workspace `Add-PUT-users-id-to-correct-a-person-s-record`, its branch renamed `phase-8/correct-a-user`; the layout-order and trace-read sessions (PRs #438 and #440) closed beside it.

### Done

- **`PUT /users/:id`** (`app/lib/api/routes/users.ts`; PR #441, merged by rebase, `02a40dd` to `3d7ecac`, GitHub issue #279 closed): an administrator corrects a `User`'s `displayName`, `email` and `institution` on `main`, a person's or an agent's (`permission: "correct_user"` in `authorization.ts`), as a commit by them. The body is the whole record, so a field left out is cleared. `externalId` and `issuer` may be repeated but not changed (400 `identity_fields`, with `field`). It refuses 409 `user_exists` when another `User` holds the same identity, and 409 `user_carried`, with `branches`, while branches hold a copy of the person carried there after they were cut. 412 on a stale `If-Match`, 409 `document_moved` when another hub changed the person meanwhile, a no-op answered without `commit`, 400 `remote_only` on a workspace hub (`role.ts`).
- **The two refusals as one module** (`app/lib/api/userEdits.ts`: `twinOf`, `carriedCopies`), moved from `operator/repair.ts`, whose `put` now calls it, since the hub may import nothing from the operator tools. Three small changes to `put` came with it: every branch holding a carried copy is named, not the first; a read that fails for any reason but a missing ref is passed on, where it counted as "no copy"; the transient branches skipped are the hub's own by `isTransientBranch`, not any `operator-…` name.
- **The client:** `users.correct(id, { message, user })` and `CorrectUser`; `CLIENT_REVISION` and `REVISIONS` 2027-01-01, with its entry in `docs/client-changes.md`. Desktop asks an instance for 2026-11-20, so nothing in it needs more than Armature 0.3.0.
- **Documents:** `docs/api.md` (Users, a new section), `docs/deployment.md`, `docs/how-armature-works.md` (its route table), `docs/browser-repair-plan.md` (status, §2's table, §3.2, §6 step 3), ADR-0062 decision 8's note of 2027-01-01.
- **Tests:** `userCorrect.test.ts` (11 cases) and a case in `client.test.ts`; `role.test.ts` and `queue.test.ts` (users.ts now commits twice) updated. Each of the four refusals (carried copy, duplicate, identity fields, permission) was switched off in turn and its test seen failing. `/code-review medium`, one round: no important findings. CI's nine checks passed on the pull request.

### Session notes

- Amos approved the approach as laid out at the start, with its three choices as recommended, then each step (the five commits, the push, the merge) on his word.
- The design turned on the hub's boundary: the operator's refusals could not be imported from `lib/operator/`, so they moved into the hub rather than being written twice.
- The first full local run had two failures (`race.test.ts`, `writeQueue.test.ts`, 500s) while the store dropped its connections ("other side closed"); both passed when rerun. An earlier `app.test.ts` timeout was the same load.
- The merge waited for CI: at "confirm and merge" eight checks were still running, so they were watched to the end, then the state read again (`MERGEABLE`, `CLEAN`) before `gh pr merge --rebase`.

### Facts from 2027-01-01 worth keeping

- `app.test.ts`'s "merges once only what the hub filled differs" fails when run alone with `-t`, on `main`'s code as on a branch (`createdBy` undefined): it depends on earlier tests in the file. Only a whole-file run compares two versions fairly.
- A scratch worktree of `origin/main` with the checkout's `node_modules` and `app/node_modules` linked in, and its `app/.env.local` copied, runs a test file of `main`'s code against the same database, for a comparison; remove it with `git worktree remove --force`.
- The check of budgets counts 32 KB as 32,768 bytes; this close left `SESSION.md` 9 bytes under it, so the next close that adds needs a move first.

### Decisions taken

- Amos, 2027-01-01: a correction is an administrator's alone, an agent's record included; the body is the whole record, so a field left out is cleared; the codes `identity_fields` and `user_carried`. Recorded in `docs/browser-repair-plan.md` §6, step 3, and ADR-0062 decision 8's note.
- The narrow race (a write elsewhere reading the person just before a correction and carrying them just after) is left, as for `put`: closing it would mean holding every branch's queue at once (ADR-0087). Recorded in `userEdits.ts` and the ADR note.
- No issue filed for the two things not checked: a carry made by a real write (the test inserts the same copy the pipeline would, ADR-0032 decision 4; platform check W2d covers the conflict), and a run under `oidc` (the route adds one permission row, and `authorization.test.ts` runs the table under `oidc`). GitHub issue #437 names `app/lib/api/userEdits.ts` too, for `CLAUDE.md`'s map, which has 2 bytes free.

### Moved from SESSION.md

- Item 69's done clause: "*The browser-repair plan's part done 2027-01-01 (PR #434).*"
- Item 56's "Step 3, `PUT /users/:id` → GitHub issue #279; the pages → GitHub issue #374; both in Armature 0.3.2", now step 3 done (PR #441) and the pages alone in 0.3.2.
