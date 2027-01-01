# ADR-0094: Armature and Armature Desktop: Product Names and Two Release Lines

> **In brief.** This record answers two questions: what are the two things a person can install from
> this repository called, and how is each released? One is what an institution or a project runs on a
> server: it holds the official, accepted work and does all the administration. The other is the app
> a designer runs on their own computer. The first is named **Armature**. The second keeps its name,
> **Armature Desktop**, and is Armature's companion app. A running copy of Armature is still called an
> **instance**. Both stay in this repository, because they run the same hub, and each has releases of
> its own. One of their numbers always matches, and it says whether the two work together: the second
> number until version 1.0.0 is released (Desktop 0.3 goes with Armature 0.3), and the first number
> from then on. Armature's first release is numbered 0.3.0, on purpose, so that it matches the app and
> does not look like a first release. 0.4.0 is the breaking release that waits for TerminusDB 12.1.0.
> An instance will say which release it runs. Accepted on 22 December 2026; nothing is built.
> (ADR stands for Architecture Decision Record.)

## Status

Accepted (2026-12-22, Amos), the day it was drafted at his request. Not built. He decided:

- the server product is named Armature (decision 1);
- one number says what works with what: the second until 1.0.0, the first from then on (decision 3).
  A first draft had independent numbers, and a second had the two products share every minor version;
- Armature's first release takes a number that does not look like a first release (decision 5);
- the installed app is renamed Armature Desktop (decision 6);
- an instance reports its release and its API revision (decision 7);
- Armature is published as two images (decision 8).

The rest was drafted as a recommendation and accepted with the record. The two checks under
Verification were not run before acceptance. Each is owed before the release that relies on it.

> **Note (2026-12-23):** the release workflow is built: a `v*` tag publishes both images and drafts
> the release (decision 8's note of this day; GitHub issue #352). The rest of "To build" is not.
>
> **Note (2026-12-23, later):** the compose file names the images by version, a release carries the
> archive an instance runs from, and `docs/deployment.md` installs and updates by version (decision
> 8's second note of this day; GitHub issue #353). `GET /discover` names the release, as `release`,
> and the start page shows it with the API revision (decision 7; revision 2026-12-23, GitHub issue
> #354; ADR-0059's note of this day).
>
> **Note (2026-12-23, the third):** the test that holds `REMOTE_REVISION` within a compatibility number is built
> (decision 3's note of this day; GitHub issue #359).
>
> **Note (2026-12-26):** Desktop's releases are published without the "Latest" label (decision 3;
> GitHub issue #357): `desktop-release.yml` makes the draft with `--latest=false`, `desktop/README.md`
> § Releasing publishes it by `gh release edit <tag> --draft=false --latest=false`, and
> `desktop-channel.yml` gives the label back to Armature's most recently published release if a
> published Desktop release took it. Whether the label stays off is seen at Desktop 0.3.0's
> publication, the first since Armature 0.3.0.

It, each with a dated note on the record named:

- **annotates ADR-0069** (the desktop app): one number of the app's version matches Armature's, and
  the bundle's name changes;
- **annotates ADR-0073** (the shared vocabulary): one term is added, *Armature*, and *instance*
  is defined against it;
- **annotates ADR-0059** (the version contract): `GET /discover` gains the release;
- **annotates ADR-0084** (how a breaking change is made): the first breaking revision after it
  ships as Armature 0.4.0.

It keeps the decision of 5 November 2026 that the desktop app lives in this repository
(`docs/desktop-program-plan.md` §15 question 3), and replaces one of its reasons, that the app's
"version is the hub's revision".

## Context

**One hub, two products.** The hub is one body of code with two roles, `remote` and `workspace`
(ADR-0065 decision 1). What is built around it differs:

| | On a server | On a person's computer |
|---|---|---|
| The hub's role | `remote` | `workspace` |
| Its store | TerminusDB | A folder of files (ADR-0066) |
| Around it | The viewer, the operator tools, Caddy | The Tauri shell, sign-in, the Tools list, the updater (ADR-0069) |
| It is packaged as | Container images and a compose file | Installers for macOS, Windows and Linux |
| What it alone does | Merges, merge requests, grants, registrations | Holds a person's workspaces, online or offline |

**Only one of them has been released.** By 22 December 2026 the repository had nine `desktop-v*`
releases and none of the server product. Continuous integration builds the hub and viewer images and
publishes neither, and an instance is updated by `git pull` (`docs/deployment.md`). A reader of the
releases page sees a companion app with nothing for it to accompany.

**The server product has no name.** The documents call it a remote hub, a hub or an instance. None of
the three is a product's name:

- *Hub* is in both products, and the vocabulary keeps it for administrators and developers.
- *Instance* is one running copy. "Armature Instance 0.3.0" would name a copy as if it were the thing
  copied, and would set the two products side by side as equals. They are not: work is official
  only once it is on an instance.
- *Server* is a machine in the deployment guide, and an avoided word for people.

**The code changes together.** Of the 160 pull requests most recently merged on 22 December 2026, 42
changed the desktop app, and 20 of those 42 also changed the hub, its packages or the schema.

## Decision

### 1. The names

| Name | Means |
|---|---|
| **Armature** | The product an operator installs and an administrator runs: the hub in its `remote` role, its store, the viewer and the operator tools |
| **An instance** | One running copy of Armature, called by its own name where it has one. Unchanged |
| **Armature Desktop** | The companion app a person installs on their computer. Unchanged |
| **Hub** | The application programming interface (API) and its store, inside both. For administrators and developers. Unchanged |

Armature is also the name of the project and of the schema. Where a sentence could be read either
way, it says "an Armature instance" or "the Armature schema".

Documents for people describe the two by what each is for: Armature Desktop is where a person works,
and the instance is where work becomes official.

> **Note (2026-12-31): the packages' scope is `@armatureproject`.** npm publishes a scoped package only
> under a scope its publisher holds, and `@armature` was not available; Amos registered the npm
> organization `armatureproject` (2026-12-26, `README.md`, "Armature's names online"). So the three
> packages are `@armatureproject/types`, `@armatureproject/client` and `@armatureproject/vocabulary`,
> renamed before their first publish (GitHub issues #405 and #303). Only the scope changes: the product,
> the project and the schema are still Armature, and a package is still installed by its path in this
> repository until it is published. The records accepted before this date keep the names they were
> written with; `docs/client-changes.md` tells tools what to change.

### 2. One repository

Both products stay in `mossglenn/armature`, built from the same commit as the hub they carry.

> **Note (2026-12-22): the layout stays, and says what it is.** Asked whether `app/` should be
> reorganized to show the two products, Amos chose to keep it one package for now, out of four
> options: keep the layout; move the viewer out; split `app/` by what each folder ships; split the
> hub by role and by store. Two release lines need no split: Desktop's already runs from this
> layout, on a tag, version files and a workflow of its own, and Armature's needs one place for its
> number, checked against its tag (GitHub issue #352). The products were already apart where it
> counts, in what each bundle and image carries; the layout did not say so. Now `app/README.md` maps
> each part to its product ("The parts and the products"), and `app/lib/boundaries.test.ts` holds
> what each may import: the hub, `app/lib/api/`, imports only itself and packages, never `next` or
> React, and nothing a page reaches is in `lib/api/`, `lib/desktop/` or `lib/operator/`, each rule
> run on a planted violation as well. Holding the first ended the one loop between the hub and the
> operator tools: the whole-branch check moved into the hub as `app/lib/api/violations.ts`
> (ADR-0062, note of this day), and the merge base out of the branches route into
> `app/lib/api/ancestry.ts`. A split by deliverable, with the hub, the server's host and its
> operator tools, the viewer, and Desktop's core beside its shell each in a folder of its own, is
> reconsidered when the 0.4.0 work starts: by then 0.3.0's images let the tools that build the hub
> from a checkout of this repository use them instead, which removes most of what a move costs
> elsewhere, and 0.4.0 is built in its new place. It is reconsidered sooner if a second maintainer
> joins, especially one for Desktop; if the viewer's dependencies and the hub's start to conflict,
> as a Next.js upgrade the hub does not want would; or if a list of the paths that make up a
> product, in CI or for a release, misses a change.

### 3. Two release lines, and one number that says they work together

| | Armature | Armature Desktop |
|---|---|---|
| Tag | `v<version>` | `desktop-v<version>`, as now |
| Release title | Armature 0.3.0 | Armature Desktop 0.3.0 |
| It publishes | The hub and viewer images, and the compose file that names them by version | The installers and the updater's files, as now |
| Its notes say | The API revision it serves, the TerminusDB version it is tested on, and the steps to update an instance | The API revision its hub serves, and the oldest API revision an instance must serve |

**The compatibility number:**

| | It is | So |
|---|---|---|
| Until 1.0.0 is released | The second number | Every Desktop 0.3.x works with every Armature 0.3.x |
| From 1.0.0 on | The first number | Every Desktop 1.x works with every Armature 1.x |

- **It moves when compatibility changes, not when much has been built.** It moves for a breaking
  revision, and when Desktop comes to need something that not every Armature under the same number
  serves.
- **When it moves, both products are released.** Desktop has changed in both cases: a breaking
  revision refuses the older revision a Desktop asks for (ADR-0084 decision 2), so no Desktop is
  released only to keep the numbers equal.
- **Otherwise each product is released alone, when it has something to release.** A large change to the
  viewer is Armature 0.3.1, with no Desktop release. The numbers after the compatibility number are
  each product's own and need not match. From 1.0.0 the second number is free to mark features.
- **Both reach 1.0.0 together,** since that release moves the number the match is read from.
- **A test holds the promise.** The oldest revision Desktop accepts is already in the code, as
  `REMOTE_REVISION`; on 22 December 2026 it is 2026-11-20. It may not pass the revision served by the
  first Armature release under the same compatibility number.
- **Tools are not numbered this way.** They go on deciding by API revision and capability (ADR-0059).

> **Note (2026-12-23): the test is built** (GitHub issue #359). `scripts/compatibility.json` records,
> for each compatibility number, the API revision the first Armature release under it serves: 0.3 is
> recorded as 2026-12-23 before 0.3.0 is tagged, and that tag is refused unless the record names the
> revision it serves (`scripts/release_notes.js`), so the record is true once the release is out.
> `scripts/compatibility.js --check`, in CI's app job, fails when `REMOTE_REVISION` passes the
> revision recorded for Desktop's number, read from `desktop/src-tauri/tauri.conf.json`, and says to
> move the number and release both products. A number with nothing recorded has no Armature release
> to keep to, as Desktop 0.2.2's has none.

The rest of how a release is made:

- **An Armature release is a commit of `main`,** rehearsed as `docs/deployment.md` requires, and
  published by hand from a draft, as Desktop's is.
- **GitHub's "Latest" label goes to Armature.** Desktop's releases are published without it. The
  updater reads the fixed `desktop-channel` release, so nothing installed depends on the label.

### 4. When the compatibility number moves

Both releases are ready before either is published. Armature is published first, then Desktop the
same day, since the app relies on what an instance serves.

This matters most for a breaking revision. From that revision the hub refuses earlier ones (ADR-0084
decision 2), so a Desktop from before it stops working with an instance the moment the instance is
updated. The notes tell an operator to have people push their work first, and to update the app
straight after.

### 5. The first numbers

| Version | What it is |
|---|---|
| **0.3.0** | The hub as it stands on `main`, on TerminusDB 12.0.7. Armature's first release, and the next of Desktop after 0.2.2 |
| **0.4.0** | The breaking release (GitHub issue #275), on TerminusDB 12.1.0 |
| **0.5.0** | What follows: design decisions (ADR-0093, if accepted) and what the tools have asked for |

**0.3.0 is chosen so that it does not look like a first release.** Armature has been built, run and
rehearsed since October 2026, and Desktop is already at 0.2.2. 0.1.0 would put the main product behind
its companion. There is no Armature 0.1 or 0.2, and the notes of 0.3.0 say so, so that nobody looks for
them.

0.5.0 is a plan. If what it holds turns out to need no change of compatibility, it is released as
0.4.x.

### 6. The installed app is named Armature Desktop

The bundle's `productName` is "Armature" today, so a person downloads `Armature_0.2.2_aarch64.dmg`
and drags Armature into Applications. Beside a server product called Armature, that file looks like
the server product's. From Desktop 0.3.0 the installed app, its installers and the updater's files
are named Armature Desktop. The window, the tray and the page title already are.

The identifier `com.mossglenn.armature` stays, since the data folder and the keychain entries are kept
under it.

### 7. An instance says which release it runs

`GET /discover` gives the product and its version beside the API revisions it already lists
(`versions`), and the viewer's start page shows both. On a desktop hub it gives Armature Desktop and
the app's version. It is additive, and an administrator reads it; a client does not decide by it.

### 8. Two images, one product

Armature is published as two images under one version, with the names continuous integration builds
under now:

| Image | What it holds | What it can reach |
|---|---|---|
| `armature-hub` | The API and the operator tools, one bundled file each | The store, with the store's administrator password |
| `armature-viewer` | The web pages: the start page, Coverage View and the Design Graph, on Next.js | The hub, over HTTP, with a credential of its own. It never has the store's |

They are two programs, and the pages are a client of the API as any tool is. The site a visitor can
reach never holds the store's password, and an instance can run the API without the pages. The compose
file names both, so an operator runs one command and never handles an image by name.

An image's address includes the repository's owner. If the repository is to move to a GitHub
organization, that is decided before 0.3.0.

> **Note (2026-12-23): how the images are published** (GitHub issue #352; Amos's choices). The
> repository stays under `mossglenn`, so the images are `ghcr.io/mossglenn/armature-hub` and
> `ghcr.io/mossglenn/armature-viewer`, in GitHub's registry, which the release workflow reaches with
> its own token and so with no stored secret; Docker Hub, the alternative, would need one, and its
> pull limit had stopped CI for about twenty minutes on 2026-12-16. Each image is built for amd64 and
> arm64, each on a runner of its own processor, since the Raspberry Pi that runs a test instance and
> the cheap servers in view for a kept one are arm64. The push waits for Amos's approval under a
> GitHub environment, `images`, since an image is public from its push while the release is still a
> draft. Armature's version lives in `app/package.json` alone; an image is tagged with the version
> and its line (`0.3`, the newest 0.3.x), never `latest`, so a compose file always names a version;
> a rehearsal is a tag `v<version>-rehearsal.<n>`, whose images take that name alone.
> `.github/workflows/release.yml` builds it, and `docs/deployment.md`, "Releasing Armature", says how
> a release is made.
>
> **Note (2026-12-23, later): what an instance runs from** (GitHub issue #353; Amos's choice of three).
> An instance needs files beside the images: the compose file, Caddy's configuration, and the
> operator's scripts with the schema they load, since the `operator` service runs `scripts/` from the
> folder above `docker/`. A release carries them as one archive, `armature-<version>.tar.gz`, in the
> repository's own layout, so every command in `docs/deployment.md` runs unchanged; an update
> unpacks the next archive over the last. Set aside: a checkout of the release's tag, which keeps a
> whole repository on the server and an update by `git checkout`; and the scripts inside the hub
> image with only the compose file published, cleaner for an operator but the most work, and the
> TerminusDB client's scripts in the hub's image. The compose file names each image
> `:${ARMATURE_VERSION:-checkout}`: a checkout's build is named `:checkout`, a tag no release pushes,
> because Compose names a build by its image and would otherwise overwrite a published version on
> the same machine; `scripts/release_bundle.js` makes the release's version the default in the
> archive's copy, counting every name it changes, and CI builds the archive on every push.

## Alternatives considered

- **A name of its own for the server product.** Rejected. It would have to be explained by its
  relation to Armature, and it would read as a plugin, since plugins are what carry names of their
  own. It would also leave "Armature" naming a family with no product in it. A hosted service, if
  there is ever one, would be a different thing and could have its own name.
- **Armature Hub.** Rejected: Desktop contains a hub too.
- **Armature Instance.** Rejected, for the reasons in Context.
- **Desktop as a small repository that imports this one.** Rejected. The app is not a thin wrapper:
  its core calls the hub's own modules (the file-backed store, clone, checks, the event feed), which
  no package exports. Each change to both would become two pull requests and a moved pin.
- **Three repositories: the shared hub, Armature and Desktop.** Rejected for now. The hub's internals
  would have to be published and versioned for two users, both in this project.
- **Independent versions** (the first draft). Rejected by Amos. Desktop 0.3.0 would have
  gone with Armature 0.1.0, and an Armature 0.3.0 would have come later, so equal numbers would have
  meant nothing and looked as if they did.
- **Every minor version shared** (the second draft). Rejected. A large change to the viewer would have
  released a Desktop with nothing new in it, prompted everyone to update, and asked for a rehearsal on
  three operating systems.
- **Only the first number shared, from the start.** Rejected. It is 0 for both products until 1.0.0,
  across the breaking release too, so it would say that Desktop 0.3 works with Armature 0.4.
- **One version for both, patches included.** Rejected, for the reason the second draft was.
- **Armature 0.1.0 as the first release.** Rejected (decision 5).
- **One image.** Rejected. There would be one thing to publish and name, but the public pages and the
  store's password would share a container, and one container would run two programs.

**What would reopen decision 2:** Desktop has a maintainer of its own, needs a different license or
visibility, or goes months without touching the hub's modules.

## Verification

None is run yet:

- **owed before Desktop 0.3.0:** a rehearsal update from 0.2.2 to a build with the new `productName`, on
  macOS, Windows and Linux. What the updater does when the name changes is not known: on macOS the
  update's archive holds `Armature.app`, and on Windows a new name may install a second copy
  (decision 6). If it cannot update in place, the notes ask people to reinstall, which costs least
  now, while nobody outside the project depends on the app;
- **owed before Armature 0.3.0:** an instance started on a fresh virtual machine from published images
  and no checkout.

> **Note (2026-12-23, later): Armature's check is run.** An instance was installed on a fresh virtual
> machine from a rehearsal's published images and archive, with no checkout, seeded and checked, then
> updated to a second rehearsal with its data kept (`docs/deployment.md`, "Releasing Armature";
> GitHub issue #355). One step is left to the first published release: the archive fetched from its
> public download address, which a draft does not have. Desktop's check is still owed.

> **Note (2026-12-26): Desktop's check is run on macOS and Linux; Windows is owed.** A rehearsal 0.2.2
> updated to a rehearsal 0.3.0 named Armature Desktop through the rehearsal channel (GitHub issue
> #356). On macOS the update installed in place: the bundle stays at `Armature.app`, with the new name
> inside and the identifier kept, so the data, the keychain items and the workspace's records were
> untouched; the login entry under the former name was removed and one under the new name made. On
> Linux, in an amd64 Ubuntu 22.04 container, the new `.deb` (package `armature-desktop`, with
> `Conflicts` and `Replaces` on `armature`) removed the old package in one `apt install`. The AppImage's
> update, which writes over the file where it is, was not rehearsed. Windows waits for the Windows PC:
> the installer keys its folder, its uninstall entry and its shortcuts by the name, so the update
> installs a second copy, and the notes ask people to remove the old one with **Delete the application
> data** unticked (`docs/install-desktop.md`, "Updating from 0.2.2 or earlier"). The rehearsal also
> found that creating a release at a commit whose workflows differ from `main`'s needs a permission the
> workflows' token lacks; the drafts and the update channel are now created without a target.

> **Note (2026-12-27): Desktop's check is run on Windows.** On the Windows PC (Windows 11, NSIS, per
> user), the rehearsal 0.2.2 with start at login on was offered the rehearsal 0.3.0 at its start and
> installed it in `%LOCALAPPDATA%\Armature Desktop`, beside `%LOCALAPPDATA%\Armature`, each with its
> uninstall entry, and the updater started the new copy. The data in
> `%LOCALAPPDATA%\com.mossglenn.armature` was untouched (its settings, tool list and workspace files
> hashed alike before and after), the person still signed in with the workspace there, and the login
> entry moved: the Run value `Armature` removed, `Armature Desktop` set. What was not expected: the
> update made **no shortcut**. Tauri's installer template (tauri-cli 2.12.4) creates shortcuts only
> outside update mode; in an update it points an existing shortcut named after the product at the new
> executable, and there is none under the new name, so the Start menu's and the desktop's
> `Armature.lnk` went on opening 0.2.2. Removing the old copy in Settings → Apps, its data box
> unticked, kept the data and removed those shortcuts, leaving none; running the 0.3.0 installer once
> by hand then installed over Armature Desktop in place, kept the data and made `Armature Desktop.lnk`
> in both. `docs/install-desktop.md`, "Updating from 0.2.2 or earlier", gives the person those steps
> (Amos's choice over a second installer hook, while the project's PC is the only Windows install). The
> rehearsal also found that the update channel's own tag, `desktop-rehearsal-channel`, matched the
> release workflow's `desktop-rehearsal-*`: creating that release by hand built the commit it was made
> on (0.2.2) and wrote its `latest.json` over the channel's, so both workflows now leave that tag out.
> Every system's update from 0.2.2 is run, but the AppImage's.

## Consequences

- An operator can install and update Armature by version, without a checkout of `main`.
- The releases page shows the product and its companion, and one number says whether they work
  together.
- Until 1.0.0 a large feature can arrive as a third number (0.3.1), which looks small. The release's
  title and notes have to say what it is.
- When Desktop comes to need something Armature has already released, Armature is released again under
  the new number with little in it. From 1.0.0 the same case is a new first number, which is a strong
  signal for a small need.
- There is a second release to rehearse, write notes for and publish.
- "Armature" carries three meanings (the project, the schema, the product). Documents have to say
  which where it matters.
- Existing records and plans keep "remote hub" and "workspace hub" as names of roles. They are not
  rewritten.

**To build:**

- a release workflow on a `v*` tag, which publishes both images and drafts the release;
- the compose file naming published images by version, with building from a checkout kept for
  development;
- `docs/deployment.md`'s update steps, by version;
- the address an instance gives for the app (`PROGRAM_RELEASES` in `app/lib/api/version.ts`), which
  points at a page that will list both products, pointed at Desktop's releases alone;
- Desktop's release workflow publishing without the "Latest" label;
- Desktop's `productName`, and every place that names `Armature.app` or `Armature_`: the release
  workflow, `docs/desktop-program.md` and the login entry's tests;
- the release in `GET /discover` and on the start page, with an entry in `docs/client-changes.md`;
- the test that holds `REMOTE_REVISION` within a compatibility number;
- the term *Armature* in `docs/naming-vocabulary.md` and `@armature/vocabulary`;
- the README's opening, saying what each product is and which to install.

## Related

- ADR-0059 (the version contract), ADR-0065 (the workspace hub and the two roles), ADR-0066 (its
  store), ADR-0069 (the desktop app), ADR-0073 (the vocabulary), ADR-0084 (breaking changes)
- `docs/desktop-program-plan.md` §10 and §15 question 3; `docs/deployment.md`; `docs/roadmap-plan.md`
- GitHub issues #270 to #275 (TerminusDB 12.1.0 and the breaking release) and #308 (the next Desktop
  release)
