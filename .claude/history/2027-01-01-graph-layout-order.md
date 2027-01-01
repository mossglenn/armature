## 2027-01-01, later (the Design Graph's layout independent of the records' order, GitHub issue #421; PR #438)

**Where things stood at the close.** See `SESSION.md`'s Current Phase as this close left it: "Phase 8, 2027-01-01; `main` at `ae6246e`, client revision 2026-12-23", the previous paragraph's text kept, with one sentence added for the layout's order. The session began at `a9811cb` (CI green) in the Orca workspace `Make-the-Design-Graph-s-layout-independent-of-the-order-of-the-records`, its branch renamed `phase-8/graph-layout-order`; three other workspaces were open beside it (`PUT /users/:id`, the People pages, the trace read).

### Done

- **`layout()` sorts its input** (`app/lib/graph/layout.ts`; GitHub issue #421, closed by PR #438, merged by rebase 2027-01-01 as `ae6246e`): nodes by id, edges by source then target, before they go to dagre, compared by code unit and never `localeCompare`, since the page is laid out on the server and again in the browser. The columns were never affected (the anchor chain pins them); the order within a column was.
- **The test** (`app/lib/graph/layout.test.ts`): the fixture reversed and in five seeded shuffles (mulberry32, Fisher–Yates) lays out to the same positions, columns and size. Seen to fail before the sort: the reversed fixture moved `LearningNeed/n` (y 129 to 152) and both objectives. Its control, that each order reaches `layout()` as different input, was seen to fail on an unshuffled copy. The seed test's comment no longer says the layout depends on the store's order.
- **Documents:** `docs/graph-view-plan.md` §9.2's `layout.ts` entry. No `docs/client-changes.md` entry: the pages alone changed.
- **Checks:** `lib/graph/` (11 files, 82 tests) on this worktree's seeded database, lint, typecheck; `/code-review medium`, one round; all nine CI checks on PR #438.

### Session notes

- Amos asked for the approach before the first edit and took it as proposed: test first, the sort in `layout()`, the branch renamed.
- The review's one finding: the test might never have failed. It had (seen in the session), and the proof is now in the test as a control; option A of three, the others an unsorted dagre run kept in the test (it would test dagre's tie-breaking) or nothing.
- No second review round: the change after it touched the test only.

### Facts from 2027-01-01 worth keeping

- Docker Desktop was stopped at the start, and `scripts/session-preflight.sh` does not say so; `worktree-setup.sh --database` then fails with `ECONNREFUSED` from `load_schema.js`. Starting Docker Desktop brought the store and `docker-hub-1` back by their restart policy.
- The fresh seed (76 documents at export) lays out with 9 crossings and a height of 1648, in its order and reversed (the seed test's comment).
- `lib/graph/layout.test.ts` needs the store even for its fixture tests (it imports the app for the seed test), as Claude's memory for this project already says.

### Decisions taken

- The sort in `layout()`, not `derive()`, so everything that reads `derive()`'s output is unchanged (the code comment; PR #438's body).
- A control inside the test answers the review's finding (Amos, 2027-01-01; PR #438's body).

### Moved from SESSION.md

- Item 68: GitHub issue #421 done (PR #438); #420 and #422 are what it names now.
