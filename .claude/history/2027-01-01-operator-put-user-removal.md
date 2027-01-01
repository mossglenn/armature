## 2027-01-01, night (the operator's `put` and a removed field, GitHub issue #448; PR #450)

**Where things stood at the close.** See `SESSION.md`'s Current Phase as this close left it: "Phase 8, 2027-01-01; `main` at `78dc05b`, client revision 2027-01-01", the previous paragraph's text kept, with one clause added after the sentence on `PUT /users/:id` (the operator's `put` refuses the same, a removed field included, PR #450) and one clause moved out (below). The session began at `a4d6f6c` (CI green) in the Orca workspace `Fix-the-operator-s-put-skipping-the-carried-copy-check-when-it-only-removes-a-field`, its branch renamed `phase-8/operator-put-user-removal`.

### Done

- **The fix** (`app/lib/operator/repair.ts`, `requireUsersWritable`; PR #450, merged by rebase, `a0d733b` to `78dc05b`): whether a `put` of a `User` on `main` edits the person was decided by laying the input over the stored record (`{ ...before, ...user }`), so a field left out came back from the store and the write looked unchanged, skipping the carried-copy scan; the store replaces the whole record, so the removal landed, and a branch holding a carried copy then met a conflict at every merge (ADR-0032 decision 6). The input is now compared whole, as `PUT /users/:id` compares its own. The spread came in with `c73fc48` (2026-11-17) with no stated reason; the pipeline adds nothing to a `User`, so the input is what the store writes.
- **The test** (`app/lib/operator/operator.test.ts`, the carried-copy case): a `put` that only drops `email` is refused with `Branch … holds a copy`, `main` keeping the old email. Run before the fix it failed as expected (the put resolved with a commit). `operator.test.ts` and `userCorrect.test.ts`: 38 passed.
- **The documents:** a dated Status note on ADR-0088 adds the `correct_user` row PR #441 built (an Administrator's; `externalId` and `issuer` stay the operator's `put`; both refuse `user_carried`), and `authorization.ts`'s header table gains the same row.
- **Checks:** lint, typecheck, `check:context`, `check:vocabulary` clean; `/code-review medium`, one round, no important findings; CI's nine checks passed on the pull request and on `main`.

### Session notes

- Amos approved the approach as laid out at the start, then each step (the commits, the push, the merge) on his word.
- At "confirm and merge" eight checks were still running; they were watched to the end and the state read again (`MERGEABLE`, `CLEAN`) before `gh pr merge --rebase`.
- The pull request's "Closes GitHub issue #448" did not close the issue: GitHub's keyword needs `Closes #448`. It is closed by hand at this close.

### Facts from 2027-01-01 worth keeping

- `operator.test.ts` run with `-t` on one case fails its setup (`post(early)` answers 500), as `app.test.ts` does (the entry `2027-01-01-correct-a-user.md`): only a whole-file run shows a test failing for its own reason.
- `scripts/worktree-setup.sh --database` in a Claude Code shell needs `TERMINUS_PASS` exported from the primary checkout's `app/.env.local`, as its message says; the suite then reads it from the environment.
- A pull request body that follows the repository's "GitHub issue #n" wording needs a separate `Closes #n` for GitHub to close the issue on merge.

### Decisions taken

- No note on ADR-0062: its note of 2026-11-16 already says "an edit", and the code now does what it says.
- No `docs/client-changes.md` entry: the operator's `put` is no route, so nothing a client sends or receives changed.

### Moved from SESSION.md

- From Current Phase, Armature Desktop 0.3.0's update rehearsal on Windows: "on Windows with the notes' step that restores the shortcuts an update does not make (`docs/install-desktop.md`)"; its home is `docs/install-desktop.md` and ADR-0094's Verification notes of 2026-12-26 and 27.
