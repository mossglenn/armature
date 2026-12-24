## 2026-12-23, night (Armature's release workflow; PR #388)

**Where things stood at the close.** Phase 8, 2026-12-23; `main` at `db4a684`, client revision 2026-12-16. The rest of Current Phase is as the day's earlier closes left it, and still true: Armature's own development waits for TerminusDB 12.1.0 (GitHub issues #270 to #275); the two products and their release lines are ADR-0094's; the layout stays one package; the Design Graph's design systems are `docs/graph-view-plan.md` §15, built after the breaking release. New: ADR-0094 is built in part, a `v*` tag publishing both images and drafting the release once Amos approves under the `images` environment (PR #388; `docs/deployment.md`, "Releasing Armature"), and `app/package.json` holds 0.3.0. Amos chooses among the hand-off's options next.

### Done

- **PR #388** (closes GitHub issue #352; `8e74f56` to `c2b469a`, rebase-merged 2026-12-24 00:02 UTC): `.github/workflows/release.yml`, three jobs. `check` reads the tag against the version with `scripts/release_notes.js`, writes the draft's notes from the files that hold each value and requires a commit on `main`, a rehearsal excused. `build` makes each image for amd64 and arm64 on a native runner (`ubuntu-24.04`, `ubuntu-24.04-arm`) and tests it as CI's `images` job does (the hub's refusal without `ARMATURE_TRUST_NETWORK`, `GET /discover`, the operator tools; the viewer answering). `publish`, under the environment `images`, pushes with the job's own token, joins each name's two processors under each tag with `docker buildx imagetools create` and drafts the release; no third-party action. `scripts/release_notes.js` and `release_notes.test.js` (11 cases, three refusals each against an unchanged copy as the control), run in CI's `app` job; `app/package.json` at 0.3.0; ADR-0094's dated notes (Status, decision 8); `docs/deployment.md` § "Releasing Armature" with the rehearsal's record and the "not there yet" bullet corrected; a line each in `README.md` and `CLAUDE.md` (75 bytes free after it).
- **The `images` environment** created through the API: reviewer mossglenn, a deployment rule admitting `v*` tags only.
- **The rehearsal, `v0.3.0-rehearsal.1`** (run 51464649348), green: builds of 1 to 1.5 minutes each, arm64 as fast as amd64; the publish job waited for Amos's approval; each tag an index of `linux/amd64` and `linux/arm64`, no `0.3` tag; a prerelease draft with the notes as written; the hub pulled onto the Mac was the arm64 image, labeled 0.3.0 and its commit, and answered `GET /discover` at revision 2026-12-16. The draft, the tag and both packages were deleted afterwards.

### Session notes

- The start's report included the cross-repo view; Amos chose GitHub issue #352 and asked for the approach before any edit. The approach named four decisions of his and a block of defaults, which he took as proposed.
- `actionlint`, run through its Docker image, was trusted only after a copy with four planted errors gave four errors; it passes `release.yml` and reports two older shellcheck warnings in `ci.yml` (the Caddy start-page step, line 465), left as they are, not an issue: nothing fails.
- The job logs stay closed until a whole run ends, so the build jobs' steps were read from the jobs API while the publish job waited.
- The `gh` token lacked the package scopes; `gh auth refresh -s read:packages,delete:packages` ran through the device flow with Amos entering the code, and both packages were deleted whole (each held only the rehearsal's three versions), 404 afterwards as a package never made is.

### Facts from 2026-12-23 worth keeping

- A workflow that names an environment that does not exist creates it with no rules, so `images` had to exist before the first tag (`docs/deployment.md`, "Releasing Armature").
- Packages the workflow's token pushes came out public, as the repository is: an anonymous pull answered 200 and a tag that does not exist 404 (`docs/deployment.md`).
- The `release` environment admits `desktop-v*` and holds Desktop's signing key, which is why Armature's images have an environment of their own (`docs/deployment.md`; the workflow's header).
- Unverified: whether GitHub keeps a deleted package's name from reuse; the first `v0.3.0` push shows it (SESSION.md's hand-off until then).

### Decisions taken

- Amos's: the repository stays under `mossglenn`; GitHub's registry; amd64 and arm64; an approval before the push. The defaults he took: the version in `app/package.json`; tags `<version>` and `<major>.<minor>`, never `latest`; a rehearsal `v<version>-rehearsal.<n>`, its images under that name alone. All in ADR-0094 decision 8's note of 2026-12-23 and `docs/deployment.md`.
