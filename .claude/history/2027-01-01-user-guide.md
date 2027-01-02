## 2027-01-01, evening (the user guide in docs/guide/, on the Pages site; PR #453)

**Where things stood at the close.** See `SESSION.md`'s Current Phase as this close left it: "Phase 8, 2027-01-01; `main` at `5090c40`, client revision 2027-01-01", the previous paragraph's text kept, with one sentence added after the `/me` tabs: the user guide is `docs/guide/` on the Pages site, describing the released Armature and Armature Desktop, held by `check:vocabulary` and `check:guide` (PR #453). The session ran in the Orca workspace `Fix-the-operator-s-put-skipping-the-carried-copy-check-when-it-only-removes-a-field` after PR #450 had merged, on a new branch `docs/user-guide` from `4a7d3d1`.

### Done

- **The user guide** (`docs/guide/`, ten pages; PR #453, merged by rebase, `31c62a7` to `5090c40`): `index.md` (the contents, the versions it covers: Armature 0.3.1, Armature Desktop 0.3.0), `concepts.md` (explanation), `getting-started.md` (tutorial, eight steps to a first merge request), the how-to pages `viewer.md`, `connect.md`, `workspaces.md`, `tools.md`, `checks.md`, `running-the-app.md`, and the reference pages `refusals.md` (every code by what one was doing, 15 codes beyond the old guide's 28) and `older-versions.md` (the retired names, what came in which version). `docs/index.md` gives the Pages site a front page; its root had answered 404.
- **The old guide and its readers:** `docs/desktop-program.md` is a pointer keeping every old heading, each linking to where its text went; the README, `deployment.md`, `install-desktop.md`, `naming-vocabulary.md`, `desktop/README.md` (its release steps bring the guide along), a comment in `bundle.test.ts` and Desktop's release-notes template (now https://mossglenn.github.io/armature/guide/) point into the guide.
- **The checks:** `check:vocabulary` reads the guide's Markdown (`markdownStrings` in `scripts/check_vocabulary.js`: fences, inline code, link targets, autolinks, tags and HTML comments skipped; `older-versions.md` excluded; two tests in `packages/vocabulary/test/check.test.js`, 41 pass). `check:guide` is new (`scripts/check_guide.js`, four tests): a missing page or heading, a relative link outside `docs/`, and `{{` or `{%` on any line. Both run in CI's `app` job. Each failed on a planted problem in a real page and passed once it was removed.
- **Verified:** `docs/` rendered with the `github-pages` gem; the 102 links of the rendered guide resolve, anchors included, and every table renders; only the theme's favicon is missing, as before. Two fresh readers fact-checked the pages against the code (the viewer against the `v0.3.1` tag): 26 problems, every important one confirmed in the code, all fixed. `/code-review medium`, two rounds: round 1's one finding built as `1ea92bf`, round 2 none. CI's jobs all passed on the pull request.
- **CLAUDE.md:** the map, the checks and the documents that follow a change name the guide; the explainer's rule points to its own header and "About this document", which already state its voice and markers, leaving the file 9 bytes under its budget.
- **Filed at this close:** GitHub issues #454 to #457 ("Decisions taken").

### Session notes

- Amos asked how to plan, write, keep current and publish user documentation on armatureproject.org; the answer recommended Diátaxis, docs as code in this repository, and Starlight in the site. He then asked whether Starlight works with the latest Astro, and whether the site plan allowed it; it does, but the site is a pre-release that offers no tools yet (the site plan's decision 40). He chose to write the guide here and view it on GitHub Pages until a later release.
- The vocabulary check caught about 50 slips as the pages were written ("server", "saves", "publish", "design notes" in the plural); it needed a Markdown reader so that code, link targets and comments were not read as prose.
- The fact-check changed what the old guide and the 0.3.0 release notes had said: a plain **Remove** is refused signed out (only a discard works then), and a push with a pending personal check is refused at once rather than held.
- The review's Liquid finding was proven with the gem before it was fixed: a code span protects nothing.

### Facts from 2027-01-01 worth keeping

- **GitHub Pages here** is the legacy Jekyll 3.10 build from `docs/` on `main`: the primer theme, no sidebar; `jekyll-relative-links` turns a `.md` link into `.html`; kramdown's GFM heading ids (lowercase; punctuation but `-` and `_` dropped; spaces to `-`; a repeated id gains `-1`); Liquid runs over the whole page before Markdown, code spans and fences included. `scripts/check_guide.js`'s header holds what it checks.
- **Rendering locally:** the `github-pages` gem through Bundler, with `PAGES_REPO_NWO=mossglenn/armature` (without it "No repo name found"; an empty `JEKYLL_GITHUB_TOKEN` breaks it), `bundle exec jekyll build --source docs --destination <scratch> --baseurl /armature`.
- **`docs/install-desktop.md` cannot move:** its Pages address is `PROGRAM_RELEASES`, in every hub's `/discover` and every installed app.
- **Vocabulary markers** name the entry's base word (`deliver`, not `delivered`; `save`), and are read from the line or the line above; the marker's text is split on commas, so a reason goes in a comment of its own on the line above. `docs/guide/viewer.md`'s comment near its top says so.
- **Starlight** 0.43.4 requires Astro ^7.2.10 and built with Astro 7.5.8 in a scratch site; beside a site's own `404.astro` it needs `disable404Route: true`; the two root catch-all routes coexist. For the site's session when the guide moves (What's Next item 70).
- **Published releases cannot be edited** since the lockdown of 2026-12-30, so the 0.3.0 notes' claim that removal works signed out stands; the guide is correct.

### Decisions taken

- The guide lives in `docs/guide/`, on the Pages site, until the website offers tools (Amos; the guide's index comment; What's Next item 70).
- It describes released versions only; unreleased features (the viewer's `/me` and its tabs, the start page's "You on this instance") are left out (CLAUDE.md, "Documents that follow a change"; `desktop/README.md`, Releasing).
- Diátaxis page types; `install-desktop.md` kept where it is; `desktop-program.md` a pointer keeping its headings (PR #453).
- The Liquid check reports the syntax anywhere, no `{% raw %}` exemption (Amos, option 1 of two; `1ea92bf`).
- Four issues filed at this close: GitHub issue #454, the Walkthrough's Coverage View link at a commit (armature 0.3.2, under GitHub issue #432); #455, Desktop's update notice words (desktop 0.3.1, under #433); #456, the viewer's labels and the vocabulary; #457, the time zone on History and the panel. Not filed: the tray's click on Linux, unverified, on PR #453's "not checked" line, the guide claiming nothing for Linux.
