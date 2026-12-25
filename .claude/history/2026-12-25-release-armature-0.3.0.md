## 2026-12-25 (Armature 0.3.0 released: GitHub issue #360; PRs #400, #401)

**Where things stood at the close.** **Phase 8, 2026-12-25; `main` at `1a355dc`, client revision 2026-12-23.** Armature's own development still waits for TerminusDB 12.1.0 (`rc9` out 2026-12-15, no final as of 2026-12-22; GitHub issues #270 to #275); tools meanwhile. The two products are named and their release lines set (ADR-0094, accepted 2026-12-22 in PR #350; built but for Desktop's side; **Armature 0.3.0 released 2026-12-25** (GitHub issue #360, PRs #400 and #401; the first published `curl` and a fresh VM install in `docs/deployment.md` "Releasing Armature"): a `v*` tag publishes both images and drafts the release, with the archive an instance runs from, once Amos approves under the `images` environment, PR #388; an instance is installed and updated by version with no checkout, PR #390; `GET /discover`'s `release` and the start page say which release a hub runs, PR #391; `scripts/compatibility.js` holds Desktop to every Armature under its number, PR #392; `app/package.json` holds 0.3.0): **Armature**, the server product, two images on `v*` tags, and **Armature Desktop**, the app, on `desktop-v*`; one number of their versions always matches, saying which work together, and 0.4.0 is the breaking release on 12.1.0. The rest of the paragraph as SESSION.md carries it.

### Done

- **PR #400** (`2fa77ad`, `79fa30b`; closes GitHub issues #382 and #394), the last open issues of the `armature 0.3.0` milestone: `app/README.md`'s `lib/graph/` line names all fourteen modules and points at `docs/graph-view-plan.md` §9.2; `app/lib/graph/history.ts`'s header names `app/app/(design)/history/page.tsx`; `docs/browser-repair-plan.md` names `app/lib/api/violations.ts`, moved from `app/lib/operator/check.ts` on 2026-12-22 (PR #376). GitHub issue #395 needed no edit: PR #380 (`fa31795`) had fixed `docs/visual-language.md` hours before the issue was filed against the older text; closed with that pointer.
- **The release:** `v0.3.0` tagged on `79fa30b` once `main`'s CI on that commit was green; the four builds passed, Amos approved the publish job, the images were pushed and the release drafted with its archive (57,017 bytes). The draft's notes gained "What it holds" and "Known limits"; published with GitHub's "Latest" label, taken from Desktop 0.2.2.
- **A fresh Lima VM install from the published release** (arm64, Ubuntu 24.04, 2 CPUs, 4 GB): § "The steps" as written, the archive by `curl` from the download address with no sign-in; the results are `docs/deployment.md`'s "Released 2026-12-25 as 0.3.0" paragraph. VM deleted.
- **PR #401** (`1a355dc`; closes GitHub issue #360): that paragraph, the rehearsal paragraph's "first tried on the first published release" now past, and `README.md`'s Releases row linking the release.
- **The release shipped in the project** (`roadmap.md` § "A release ships"): #360 commented with the release's link, milestone 2 closed (25 of 25), Horizon Shipped, `armature 0.3.0` dropped from the *Ready* view's filter, `order-releases.py --apply`, `check-project.py` with nothing to report. No release added to Now.

### Session notes

- The workspace was made for GitHub issue #360. The start found most of the release's preparation already on `main` (the version, the lockfile line, `compatibility.json`'s `"0.3": "2026-12-23"`), so the work was the milestone's three open corrections, then `deployment.md`'s steps 2 to 4 of "To release", then the install the issue's "Done when" names.
- Each step outward waited for Amos's word: the merge of each pull request, the tag, the approval of the publish job (his alone, in the browser), the publish with "Latest", the VM run.
- Everything passed the first time. The published install took under a minute after the VM booted (a release builds nothing), against about five for a checkout's.
- The sweep for wording that still treated 0.3.0 as upcoming found two places; the other hits were Desktop's first releases or dated records, left as written.

### Facts from 2026-12-25 worth keeping

- GitHub took the release's images under the package names the rehearsals' deleted versions had held: the standing fact's worry did not happen. In `docs/deployment.md`'s "Released" paragraph.
- Publishing an Armature release as "Latest" leaves Desktop's updates alone: an installed app reads the fixed `desktop-channel` release's `latest.json` (`tauri.conf.json`, `desktop-channel.yml`), which still offered 0.2.2 afterwards. In the same paragraph.
- After `gh project item-edit … --field Horizon`, the project's `horizon:Now` search still listed the item for a while; the item's own field, read through `gh project item-list --jq`, had the new value. Likewise `gh issue list --milestone` counted a just-closed issue open, where `gh api repos/…/milestones/<n>` did not. Not yet in `roadmap.md`; here until a session meets it again.
- The published install's measures: `up` in 17 seconds, the four containers about 155 MiB, the VM 677 MB. In `docs/deployment.md`.
- The amd64 images have been built and tested by the release workflow only, never installed on an amd64 machine. In `docs/deployment.md`, and SESSION.md item 1.

### Decisions taken

- The milestone's corrections went in before the tag, so the tagged commit holds the whole milestone (Amos, at the start): PR #400.
- The tag waited for `main`'s CI on the exact commit, not only the pull request's equal tree (Amos): `docs/deployment.md`'s "Released" paragraph.
- The notes as drafted, published with "Latest" (Amos): the release page.
- No Armature release moved into Now: 0.4.0 (GitHub issue #361) waits on TerminusDB 12.1.0 (Amos): the project.
- No issue for the amd64 install: item 1's kept Droplet is where it happens.

### Moved from SESSION.md

- The standing fact on whether GitHub keeps a deleted package's name from reuse (it does not; above).
- The standing fact on the rehearsal's image versions moved to "Also waiting on Amos", its expiry, the tag, having come.
- The hand-off's line on the `Make-an-instance-safe-to-hold-real-work` workspace (gone).
