## 2027-01-01, evening (why a trace read took over a second for a record with no lifecycle links, GitHub issue #422; PR #440)

**Where things stood at the close.** See `SESSION.md`'s Current Phase as this close left it: "Phase 8, 2027-01-01; `main` at `d8fbd2c`, client revision 2026-12-23", the previous paragraph's text kept, with one sentence added for the intelligence reads' kept listings and GitHub issue #439. The session began at `a9811cb` (CI green) in the Orca workspace `Find-why-a-trace-read-takes-over-a-second-for-a-record-with-no-lifecycle-links`, its branch renamed `phase-8/trace-read-cost`; the layout-order session (PR #438) closed beside it.

### Done

- **The cost measured and named** (GitHub issue #422's comment of 2027-01-01): a trace read made about nine store calls even when its walk found nothing, seven of them document queries (six whole-type listings, one template query). TerminusDB 12.0.7 costs about 10 ms per query whatever it returns (5 bytes as much as 21 KB) and answers them about one at a time, so eight reads at once wait in line (about 85 ms a query). The listings' size was not the cost: the spike's curriculum (83 courses, 510 objectives, 510 `CourseObjective`, 170 `CoursePrerequisite`) had no items, activities, notes or metrics, so every listing was empty.
- **The fix** (`app/lib/api/intelligence/graph.ts`; PR #440, merged by rebase as `d8fbd2c`, GitHub issue #422 closed): `Graph` keeps a type's listing at a commit across requests in a `CommitMemo` of 200 lists (ADR-0025: a read at a commit never changes), a read in flight shared and a failed one not kept, as `namedAt` in `authorization.ts` does; at a commit a required scalar reference is answered from the type's kept list rather than a template per id; the kept documents are frozen and each caller gets its own array. On a branch with no commit nothing changes. 517 traces eight at a time: 39 s in 4,729 calls before, 14.6 s in 1,079 after; the seed's trace one at a time 600 ms to 252 ms.
- **The test** (`app/lib/api/intelligence/graph.test.ts`, six tests, no store): its three tests of the new behavior seen to fail against the old `graph.ts`; the control lists again at another commit.
- **Documents:** `docs/development-plan.md` §9 and CLAUDE.md's map line for `graph.ts` no longer say "per request" (CLAUDE.md now 43,006 of 43,008 bytes). No client revision.
- **GitHub issue #439 filed** (milestone armature 0.3.2, under GitHub issue #432, in the project): the store's stall on a reused connection.
- **Checks:** the contract suite 972 of 973, the one failure the measurement's own scratch branch (below), its file 13 of 13 on the reseeded database; typecheck, lint, context budgets; `/code-review medium`, one round, no findings; all nine CI checks on PR #440.

### Session notes

- Amos asked for the approach before the first edit. The hypothesis from reading the code, whole-type listings growing with the graph, was wrong: the breakdown showed call times alternating about 50 and 10 ms regardless of size, which led to the connection, and the spike's data showed the listings empty.
- Three options went to Amos with the numbers (keep listings by commit; a WOQL query, which amends ADR-0055; the Focus page computing the trace from its export); he took the first, the stall as its own issue, and the comment on GitHub issue #422.
- Docker Desktop did not start from `open -a` in the session's shell after three tries; Amos started it by hand.
- The first full suite run failed one test because the measurement's branch `scratch-trace-cost` left an `Owner` grant on `main` that the file store copied without the branch; the operator's `deleteScratchBranch` refused the name, so the worktree's database was reset with `--database`.

### Facts from 2027-01-01 worth keeping

- **The store's cost per query** (TerminusDB 12.0.7 under Docker Desktop on the Mac): about 10 ms of the store's time per document query whatever it returns, queries answered about one at a time under concurrency, a GET by id cheaper and less queued (about 17 ms at eight in flight). Home: `graph.ts`'s comment on `keptLists`.
- **The stall on a reused connection:** about 50 ms after the first request against about 8 ms fresh, inside the compose network, whether Nagle is on or off in the client; likely the store's side (Nagle against a delayed ACK), not shown by a packet capture. Home: GitHub issue #439.
- **The remaining cost under load** after PR #440 is the log read each request makes to resolve the branch head (about 160 ms at eight in flight). No issue: no case needs it yet.
- **A measurement branch is named `test-…`:** `deleteScratchBranch` (`app/lib/operator/repair.ts`) refuses any name without a scratch prefix (`test-`, `warmup-`, `anon-`, `future-`, `operator-`), and a branch left on a worktree's database fails `filestore/contract.test.ts`'s check of `main`. The worktree's database is reset with `bash scripts/worktree-setup.sh --database`. Home: here.
- **The measuring harness:** a script in the scratchpad importing `createApp` by absolute path, bundled with the worktree's `esbuild` (`NODE_PATH` at its `node_modules`, a `createRequire` banner), run with `app/.env.local` and `TERMINUS_PASS` in the environment, wrapping `globalThis.fetch` to count and time each store call. Home: Claude's memory for this project.

### Decisions taken

- Keep the intelligence reads' listings by commit across requests, over a WOQL query or the trace computed in the Focus page (Amos, 2027-01-01): `graph.ts`, PR #440.
- The connection stall as its own issue, a platform check first, a report to TerminusDB only on Amos's word: GitHub issue #439.

### Moved from SESSION.md

- Item 67's standing detail, to keep `SESSION.md` in its budget: "The self-test runs in CI's `app` job, before the install, on every push and pull request. The count is stated nowhere but the script's own output, which prints it" (the self-test of `scripts/worktree-setup.sh`, PR #342).
