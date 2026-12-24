## 2026-12-23, evening (install and update Armature by version, GitHub issue #366; PRs #390, #391, #392)

**Where things stood at the close.** Phase 8, 2026-12-23; `main` at `71bc4ae`, client revision 2026-12-23. The rest of Current Phase is as the day's earlier closes left it, and still true: Armature's own development waits for TerminusDB 12.1.0 (GitHub issues #270 to #275); the layout stays one package; the Design Graph's design systems are `docs/graph-view-plan.md` §15, built after the breaking release. New: ADR-0094 is built but for Desktop's side and the release itself. An instance runs from a release's archive and the images it names, and is installed and updated by version with no checkout (PR #390). `GET /discover` names the release a hub runs, and the start page shows it with the API revision (PR #391). A test holds Desktop to every Armature under its compatibility number (PR #392). GitHub issue #366 is closed. Left before Armature 0.3.0 is tagged (GitHub issue #360): GitHub issues #368, #277 and #278. Amos chooses among the hand-off's options next.

### Done

- **PR #390** (closes GitHub issues #353 and #355; `16500c4` to `e1278bb`):
  - The compose file names `ghcr.io/mossglenn/armature-hub|viewer:${ARMATURE_VERSION:-checkout}` beside `build:`, so a checkout's build is `:checkout`, a tag no release pushes.
  - `scripts/release_bundle.js` (7 tests) writes `armature-<version>.tar.gz`, 18 files: `docker/`'s files with the compose file stamped with the version, the operator's scripts, `schema.json`, `LICENSE` and a `README.txt`. CI builds it on every push (`--check`), and `release.yml` attaches it to the draft.
  - `docs/deployment.md` installs by unpacking a release (`curl … | tar -xz`), runs `up -d` without `--build`, and has a new "Updating to another release" section. The release notes name the archive and both sections.
  - ADR-0094 notes: decision 8's "what an instance runs from" and Verification's "Armature's check is run".
- **The rehearsal** (tags `v0.3.0-rehearsal.2` and `.3`, both published on Amos's approval):
  - On a fresh Lima VM (Ubuntu 24.04, 2 CPUs, 4 GB, nothing mounted), the instance pulled the images anonymously and was seeded and checked (73 documents, no violations). The public site behaved as configured.
  - It was then updated to `.3`, recreating only the hub and the viewer and keeping `.env` and the data.
  - It is recorded in `deployment.md`, "Installed and updated from published images, 2026-12-23", along with the memory it used (657 MB for the VM). The VM was then deleted.
- **PR #391** (closes GitHub issue #354; `51dffe4` to `ffeee82`):
  - `HubConfig.release` and `GET /discover`'s `release` (`{product, version}`), in revision 2026-12-23. That revision moved `REVISIONS` and `CLIENT_REVISION`, added its `client-changes.md` entry, and gave the client's `Discovery` type the field.
  - `startHub` takes a `release`. `server.ts` gives Armature and `app/package.json`'s version. The desktop core gives Armature Desktop and the version the shell passes as `--version` (`sidecar_arguments` in `core.rs`, from Tauri's package info).
  - The start page has a footer, "Armature 0.3.0 · API revision 2026-12-23", which `start.spec.ts` checks.
  - Notes on ADR-0059 and ADR-0094.
- **PR #392** (closes GitHub issue #359; `0e2cc46` to `71bc4ae`):
  - `scripts/compatibility.json`, `{"0.3": "2026-12-23"}`.
  - `compatibility.js --check` runs in CI's app job and fails when `REMOTE_REVISION` passes the revision recorded for Desktop's number, read from `tauri.conf.json`.
  - `release_notes.js --tag` refuses a first release under a number unless the record names the revision it serves, and refuses a later one whose number is missing.
  - 12 tests. Both checks were shown failing on the real files, which were then restored.
  - Notes on ADR-0094's Status and decision 3; `deployment.md` (the `REMOTE_REVISION` paragraph, release step 1); the README; `REMOTE_REVISION`'s comment.
- GitHub issue #366 closed. The issue "Refuse a Desktop tag whose compatibility number has no Armature release" was filed under GitHub issue #364.

### Session notes

- **How the work was ordered.** The workspace was made for GitHub issue #366. Amos accepted the approach: #353 and #355 together on one branch with option A, then #354, then #359. Each was merged on his "confirm and merge" before the next started.
- **The first push of PR #391 failed the images job.** The viewer image builds `app/` without `desktop/`, and Next.js typechecks every file in `app/`, `app/desktop.ts` included. That file had imported `desktop/src-tauri/tauri.conf.json`. The fix, the shell passing the version, was folded into its commit and force-pushed with a lease on the unmerged branch.
- **The start page's footer at first sat inside `<main>`.** The browser test found no `contentinfo` landmark, and the footer was moved beside `<main>`.
- **Two Design Graph browser tests failed after the session's own Vitest runs.** The worktree's database had drifted from the seed. They passed after `worktree-setup.sh --database` reseeded it.
- **An accepted ADR's wording was edited once by mistake and reverted.** I had changed "None is run yet:" in ADR-0094's Verification; the change went into a dated note instead.

### Facts from 2026-12-23 worth keeping

- **Compose with both `image:` and `build:` set** pulls a missing image first and builds only what is still missing, or everything with `--build`. A build takes the image's name, so a local build tagged with a release's version would shadow the published image on that machine. Checked in Compose's source through Context7. The compose comment and ADR-0094 decision 8's note record it.
- **ghcr on this Mac** refused Docker's token request with 403, perhaps because of a stored login. The VM's anonymous pull worked. Unexplained, and with no home.
- **GitHub refuses to delete a package's last version** ("Publicly visible package versions with more than 5000 downloads cannot be deleted"). `0.3.0-rehearsal.3-amd64` is left in both packages: ids 1833929047 for the hub, 1833929849 for the viewer. SESSION.md's standing facts carry it until the `v0.3.0` tag.
- **A draft release's assets need a sign-in to download.** The archive was fetched with `gh` and copied onto the VM, and the `curl` in step 1 waits for the first published release. Recorded in ADR-0094's note and the rehearsal record.
- **`app/` may import nothing outside `app/` and `packages/`**, or the viewer image's build fails, which only CI's images job shows. `app/desktop.ts`'s header records it.
- **`worktree-setup.sh --database` needs `TERMINUS_PASS` in the environment.** Outside an Orca terminal, take that one variable from the primary checkout's `app/.env.local`, never the whole file. The script's own message says so.

### Decisions taken

- **The release archive** (option A) over a tag checkout or scripts in the hub image (Amos). Recorded in ADR-0094 decision 8's note.
- **`:${ARMATURE_VERSION:-checkout}`**, so no build from a checkout ever carries a published version's tag. Recorded in the compose comment and ADR-0094's note.
- **The release in discovery is the starting program's to give**, since `lib/api/` may not read `app/package.json` (`boundaries.test.ts`). `server.ts` always says Armature, a workspace hub in Armature's image included. Recorded in `config.ts`'s comment, ADR-0059's note and the PR #391 body.
- **The desktop version is an argument from the shell, not an import.** It is no secret, and the viewer image lacks `desktop/`. Recorded in `desktop.ts`'s header and `core.rs`.
- **The record of 0.3 is written before 0.3.0 is tagged**, as what that release will serve, and the tag's check makes it true or refuses. A number with nothing recorded holds nothing. Defaults taken and stated in PR #392. Recorded in ADR-0094 decision 3's note.

### Moved from SESSION.md

- **The hand-off's lines for PR #388's and PR #389's workspaces:** both workspaces are gone (`git worktree list`, at this close).
- **"ADR-0094's build toward Armature 0.3.0 (GitHub issue #353 next, then #355, under #366)":** done. The hand-off names what is left in the 0.3.0 milestone.
