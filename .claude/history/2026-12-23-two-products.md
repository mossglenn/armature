## 2026-12-23, night (the two products in the documents; PRs #383, #386, #387)

**Where things stood at the close.** Phase 8, 2026-12-23; `main` at `96d3e98`, client revision 2026-12-16. The rest of Current Phase is as the day's earlier closes left it, and still true: Armature's own development waits for TerminusDB 12.1.0 (GitHub issues #270 to #275); the two products and their release lines are ADR-0094's, not built; the layout stays one package; the Design Graph's design systems are `docs/graph-view-plan.md` §15, built after the breaking release. New: the README opens with the two products, the vocabulary names Armature, and an instance's "Get the app" leads to `docs/install-desktop.md` on the Pages site (GitHub issue #367). Amos chooses among the hand-off's options next.

### Done

- **GitHub issue #381, "Correct the stale facts in the current guides"**, filed at Amos's word as a Feature under GitHub issue #360 (milestone `armature 0.3.0`, the project), and GitHub issues #325, #326, #327 and #377 moved into it from #367 (#377 gaining the milestone and the project). The `docs-drift` workspace's PR #384 did their work the same evening; all five are closed.
- **PR #383** (part of GitHub issue #351; `493b4e7`, `1735054`): the README's "What there is to install", Armature beside Armature Desktop (what each is for, who installs it, what it holds, administration, releases, its guide), which to install, the shared hub and the one compatibility number, and the installed app's name still "Armature" up to 0.2.2 (GitHub issue #356); two documentation-map rows name the products. The terms tables of `deployment.md` and the explainer drop "usually interchangeable with hub" (an instance is one running copy of Armature; rows for the products), and the explainer's §10 vocabulary paragraph follows. The vocabulary: a §4 row "The server product", Chosen **Armature**; the term `armature` beside `armature-desktop`; `instance`'s meaning names Armature; revision 2026-12-23 in `CHANGES.md`.
- **PR #386** (closes GitHub issue #358; `0fe79f3` to `2e40aca`): `docs/install-desktop.md`, "Installing Armature Desktop", holds what the guide's "Installing it" held, opening with the newest release by its tag; the guide's section points to it; `PROGRAM_RELEASES` (`program.releases` in `GET /discover`, the start page's "Get the app") is `https://mossglenn.github.io/armature/install-desktop.html`, served 200 the same night; a guard test in `app/lib/desktop/settings.test.ts` holds it to the app's address rule; the Connect page says "To get a version of the app that matches, see …" (in the app from Desktop 0.3.0); `desktop/README.md` § Releasing gains step 3, the page's first sentence pointed at each release; the README table, the README's structure and CLAUDE.md's map name the page. No client revision: the field and its meaning are unchanged.
- **PR #387** (closes GitHub issue #351; `96d3e98`): the guides read whole for "hub" meaning a product, 13 sentences changed in the explainer, `desktop/README.md`, the schema guide and `deployment.md`; the explainer's glossary rule range corrected to 0 to 35.
- **GitHub issue #367** closed as completed, both sub-issues closed; `check-project.py` reports nothing.

### Session notes

- The start found #367 a parent of five sub-issues; Amos moved the three document corrections out to a feature of their own (#381) and took #377 with them.
- Amos ruled that the component is rightly the hub, a running copy included: "hub" changes only where it means a product. #351's second checkbox and Done when were reworded to say so, and the sweep of about a thousand uses came to 13 sentences.
- For #358, Amos chose the guide's section on Pages; the unit tests then showed that every installed app refuses an address with a fragment (`address` in `settings.ts`, since 0.1.x), which would have made every instance on the new hub one no app could look up. He chose a page of its own over the guide's address without the fragment.
- The sweep ran as three parallel readers over disjoint files against one brief; each proposal was checked against its sentence before it was applied, and the readers' "desktop program" renames for the developer documents were offered and not taken.
- Two positive controls caught checks that would have reported nothing: the vocabulary check with the new name misspelled failed on both sides of the pair; a sweep whose file list zsh did not split found its control in no file and was rerun with an array.

### Facts from 2026-12-23 worth keeping

- GitHub's releases-page search (`/releases?q=`) reads the notes as well as the titles, and `tag:` matches a whole tag only (`tag:desktop-v` finds nothing; `q=desktop-v` returned only the `desktop-channel` release): no filter of the page shows one product's releases. In `version.ts`'s comment and PR #386.
- Every installed Desktop refuses a profile address with a query or a fragment (`app/lib/desktop/settings.ts`, `address`), so what a hub may serve in `instance` is bounded by the strictest app in use. Held by the guard test in `settings.test.ts`.
- The Pages site is a legacy build from `docs/` on `main`: a Markdown file there is served as `<name>.html` with heading ids, with no workflow, after the push. In `install-desktop.md`'s comment.
- `packages/vocabulary/test/check.test.js` expects `terms[0]` to be `instance`, so a new term goes beside its kin, not first.
- A store-free Vitest config in the scratchpad cannot import `vitest/config` (no `node_modules` beside it); a plain object export works. In Claude's memory, `armature-tooling-facts`.

### Decisions taken

- "Hub" names the component, the API and its store, a running copy included; it changes only where the text means a product (Amos). Homes: GitHub issue #351's revised wording, the vocabulary's §4 row Notes, PRs #383 and #387.
- GitHub issues #325 to #327 and #377 are a feature of their own, #381, not part of #367 (Amos).
- The app's download address is `docs/install-desktop.md` on Pages, a page of its own, over a filtered releases page, the guide's section with a fragment, a release tag from the build, and the releases page as it was (Amos). Homes: `version.ts`'s comment, the page's comment, PR #386.
- "The desktop program" stays in `api.md` and `desktop/README.md`, the vocabulary avoiding "program" for people only (taken in the sweep; PR #387's body).
