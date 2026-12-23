## 2026-12-23, later (the Design Graph plan's §9.2 as built; PR #380)

**Where things stood at the close.** Phase 8, 2026-12-23; `main` at `5b48b55`, client revision 2026-12-16. The rest of Current Phase is as the earlier close of the day left it, and still true: Armature's own development waits for TerminusDB 12.1.0 (GitHub issues #270 to #275); the two products and their release lines are ADR-0094's, not built; the layout stays one package; the Design Graph's design systems are `docs/graph-view-plan.md` §15, built after the breaking release, and its §9.2 now names the modules as built; Amos chooses among the hand-off's options next.

### Done

- **GitHub issue #331:** `docs/graph-view-plan.md` §9.2 rewritten to the built tree (PR #380, rebase-merged as `fa31795` and `5b48b55`; the issue closed on the merge's `Closes #331`). It lists the pages under `app/app/(design)/graph/` (`GraphView.tsx`, `ArmatureNode.tsx`, `GraphPanel.tsx`, `FilterRail.tsx`, `LensRail.tsx`, `Search.tsx`, `Figure.tsx`, `WalkPanel.tsx`, `reads.ts`, `lensReads.ts`, the Focus page), all fifteen `app/lib/graph/` modules (nine never named before: `glyphs`, `ports`, `headers`, `grid`, `focus`, `lenses`, `state`, `history`, `fixture`), `(design)/layout.tsx` with `BranchPicker.tsx`, and the root `layout.tsx`. A paragraph says what was built otherwise (`GraphCanvas.tsx` is `GraphView.tsx`; `ArmatureNode.tsx` has no `nodes/` folder) or not at all (`edges/JunctionEdge.tsx`, since React Flow's default edge carries the label and `onEdgeClick` selects it; `figure.ts`, PR 5). A dated "Later change (2026-12-23)" under the plan's status; §15.5's parenthetical points at §9.2.
- **The same retired facts elsewhere, in the same PR:** `docs/visual-language.md:3`'s page path, and `app/lib/graph/layout.ts`'s header, which said the layout runs on the server and the client receives positions.
- CI on the pull request: all nine checks passed (the contract shards 3m47s to 6m43s), since the comment made it a code change. Filed at the close: GitHub issue #382.

### Session notes

- Started on GitHub issue #331 at Amos's word; Orca's branch `mossglenn/Correct-the-module-paths-in-the-Design-Graph-plan-s-9.2` was renamed `docs/graph-view-plan-modules` before the first edit.
- The drift was wider than the issue named: nine `lib/graph/` modules were missing, and the plan's claim that the derivation and layout run on the server was wrong. `GraphView.tsx` runs both in the browser (`useMemo`, line 218) so a filter change needs no round trip; only the Walkthrough's steps are built on the server, on the Focus page.
- The sweep for the retired names (`GraphCanvas`, `JunctionEdge`, `nodes/ArmatureNode`, `app/app/graph`, "client receives positions") ran beside a control that finds `GraphView.tsx`; its only remaining hit is the new paragraph that names them on purpose.
- Another session's close (`badbfd1`, the seed's count, PR #379) landed on `main` while this one ran; this close edits its text in place.

### Facts from 2026-12-23 worth keeping

- `app/lib/graph/` imports only types from `@armature/client`, so every module there is pure and could run on either side. Home: `docs/graph-view-plan.md` §9.2
- The `edges/` and `nodes/` folders were never made: one node type (`armature`) and React Flow's `default` edge. Home: §9.2

### Decisions taken

- PR 4's dated built note in the plan's §13 keeps `app/graph/lensReads.ts`, true when written (2026-10-22); the log and the kept deep review keep their paths too. Home: PR #380's body
- The `layout.ts` comment went in the same pull request as the plan, since it carried the fact being retired, at the cost of CI's full run. Home: PR #380
- `app/README.md`'s incomplete module list and `history.ts`'s stale page path, found in the sweep and outside the issue, went to GitHub issue #382 rather than this pull request.
