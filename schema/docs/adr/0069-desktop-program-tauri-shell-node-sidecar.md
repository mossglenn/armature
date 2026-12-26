# ADR-0069: The Desktop Program Is a Tauri Shell Over the Hub on a Node Sidecar

> **In brief.** This decision answers: what is the program a designer installs to run a workspace
> hub (ADR-0065) on their own machine? It is two pieces. A small native shell, built with Tauri,
> does what needs the operating system: the windows, the tray icon, the keychain, the
> `armature://` link and updates. Beside it runs the hub itself, the same code the shared server
> runs, on Node.js, which the program carries with it. The two talk over a private channel that
> nothing else on the machine can reach. It was decided on 5 November 2026 and checked by a spike
> on four machines on 5 and 6 November; nothing of the program is built yet.
> As of 11 December 2026 it is built and still holds: the program has been released since
> 11 November 2026 (version 0.2.2 by this date), and since version 0.2.0 it links each workspace to
> one computer and sends work back by merge request (ADR-0072).

## Status

Accepted (2026-11-05, Amos, on `docs/desktop-program-plan.md` §15 questions 1 and 13; verified by
the spike of 2026-11-05 and 06, Verification). Not built: the program is the plan's §14 steps 2 to
5. Decisions 4 and 6 are the spike's findings, written as rules here because the program cannot
work without them; the names in them (`armature-node`) are chosen without a separate decision and
open to overrule.

**Note (2026-12-11), closing a choice left open to overrule (the review of 2026-12-08, step 7):**
the name `armature-node` is in decision 2, not decisions 4 and 6, and it stands as built.

It answers `docs/workspace-hub-plan.md` §16 question 1 (the first release candidate is a desktop
program, decided 2026-10-30) in the form the desktop program's plan recommends. It depends on
ADR-0065 (the workspace hub, which this program hosts), ADR-0066 (its folder, the one local store),
ADR-0067 decision 2 (the native sign-in the program performs) and ADR-0054 (the API as a
host-neutral Hono application, which is what lets a third host exist). It amends none of them;
ADR-0065 decision 7 carries a dated note of the same day for the local token kept across starts
(the plan's §15 question 4), a separate decision.

> **Note (2026-11-15):** built since 2026-11-07 and 08 (the plan's §14 steps 2 to 5) and released
> as `desktop-v0.1.0` to `desktop-v0.1.2` on 2026-11-11; "Not built" above is the acceptance's.
> On 2026-11-15 the sign-in findings of the code review of 2026-11-09 were fixed
> (`docs/armature-code-review-2026-11-09.md`, its banner). Three bear on the decisions here.
> Decision 4's exit when the shell goes (C3): the core ends a sign-in waiting on the browser as
> its input closes and waits at most ten seconds for the other requests in flight, where it
> used to hold the port and the folder's lock for the sign-in's five minutes. The keychain (C6):
> the refresh token is kept under the remote, its issuer and the program's client id together,
> and the core refuses one sent for another issuer or client (409 `other_issuer`), so a
> provider changed in the settings file or in a remote's profile is never handed the token;
> a program updated from 0.1.2 or before signs in once. The shell's replies (S4, S5): a
> keychain that refuses to remove a sign-in or keep a new pairing value is said to the person
> on the page, as `keychain` in the reply, and a keychain that cannot be read at a start is
> not overwritten with the value drawn meanwhile.
>
> **Note (2026-11-16):** released as `desktop-v0.1.3` (published 02:18 UTC on 2026-11-17), the
> first release with the fixes of the note above, the discard, the checks pages (ADR-0070) and
> a Windows installer that tells the shell its icons may have changed. Its rehearsal saw the
> keychain's new naming in the real program: an update from 0.1.2 asked for one sign-in, the
> item kept under the remote alone was removed and never read, and the new item carried the
> remote, the issuer and the client id. It also found that the system's login entry is made
> again only when the core's reply carries the settings, which the reply of a hub that started
> does not, so a program moved after the entry was made keeps an entry for the old place;
> held for 0.1.4 (`docs/desktop-program-plan.md` §14, step 5).
>
> **Note (2026-11-16, night):** released as `desktop-v0.1.4` (published 03:46 UTC on 2026-11-17;
> PR #165), with the two faults
> above and one more: the core's `start` reply carries the settings whether or not the hub started,
> so the login entry is made again at every start; under `header` the core's `whoAmI` asks the
> remote whom it takes the identifier for, and the pages say when it knows no such one; the checks
> editor says what it holds that the file does not. The core's protocol gains one refusal, 409
> `not_connected`. Rehearsed on the Mac and the Windows PC first (`docs/desktop-program-plan.md`
> §14 step 5).

> **Note (2026-11-16, later):** the lower findings of the code review of 2026-11-09 on the core,
> the shell and the pages (its banner lists each), on `main` after 0.1.4 and in no release yet.
> Those that bear on the decisions here. Decision 4's life of the core: a `start` waits for a
> `stop` that is still closing the listener and releasing the folder's lock (C11), and when the
> core's process ends unexpectedly the window's **Start the hub** launches it again, where the
> way back was to quit (S10). The core's protocol (decision 3): a request is a line of at most a
> megabyte, an id is used again only after its reply, and no request is read while the shell is
> not reading the replies (C17). The settings file is the core's (the plan's §9): a start no
> longer fails on a file it cannot read whole, each setting being read on its own (C12), and a
> folder named for the workspaces is an empty one or one that already holds a store (C13). The
> credential (ADR-0067 decision 2): a token the remote refuses as invalid is renewed and the
> request sent once more (C15), and a sign-out asks the provider to revoke the refresh token
> (C18). A sign-in the provider granted stands when the remote then does not know the person, or
> cannot be asked (C16, decided by Amos): the credential is kept, the refusal says `signedIn:
> true`, and the page asks the remote again without a new sign-in once an administrator has
> registered them. Left as it was, with the reason: the keychain write for a rotated token stays on the
> shell's reader task, since moved off it the write could land after a sign-out's delete.
>
> **Note (2026-11-19):** released as `desktop-v0.1.5` (published 01:59 UTC on 2026-11-20; PR #184),
> with the fixes of the note above and the names of `@armature/vocabulary` (ADR-0073) on the pages,
> the tray, the core's messages and the shell's lines; the shell depends on that package. The
> window's title and the release's are "Armature Desktop"; the bundle keeps `Armature.app` and its
> identifier, so the install path, the keychain items, the login entry and the updater's channel
> are unchanged. Rehearsed with a debug build on the Mac only; the Mac then updated from 0.1.4
> through the channel (`docs/desktop-program-plan.md` §14 step 5).

> **Note (2026-11-26):** the Tools list (`docs/lint-plan.md` §10, step 1; the plan's §14 step 5b),
> built on `phase-8/desktop-tools-list`, in no release yet. The core starts the commands the person
> adds as its own children, each with a pipe on its standard input, so decision 4's rule reaches
> them: a shell killed outright ends the core, and the core's end closes every tool's pipe (on
> Windows the system ends every tool at once instead, since libuv starts each child in a job object
> killed with the core; CI's first Windows run of the suite, 2026-11-28). One
> addition to decision 1's relaying: a page's `addTool` is forwarded only after the person confirms
> the command in a window the shell draws (`relay::confirmation`, `tauri-plugin-dialog` used from
> Rust, its commands granted to no page), since it is the one request that makes the core run a
> program. The shell decides nothing about the tool; the core checks the command and keeps the list.

> **Note (2026-11-30):** released as `desktop-v0.2.1` (published 19:23 UTC; PR #209), with the Tools
> list of the note above, S10's keychain line of the review's banner and the conflict list before an
> update (issues #169 and #170, `docs/workspace-hub-plan.md` §12.1). Its rehearsal on the Mac and the Windows PC (`docs/desktop-program-plan.md`
> §14 step 5) saw decision 4's rule reach a tool: the shell ended outright, by `kill -9` on the Mac
> and `taskkill /F` on Windows, left neither the core nor Lint's `watch` running. Two changes came
> from it. Decision 3's protocol: the shell now sends `credential` after every `start` under
> `oidc`, with no refresh token when the keychain holds none, and the core starts no tool before
> that word, since a tool's owner is the instance's answer and the core cannot ask before it knows
> whether it is signed in. And the connection card compares the instance's versions with the
> revision the program's hub declares to it (`REMOTE_REVISION`, ADR-0065 decision 5, note of
> 2026-11-20, later), not the one it serves on the machine, which had called an instance the
> program works with not compatible.

> **Note (2026-12-01):** two of Quiver's asks built for 0.2.2 (`docs/workspace-hub-plan.md` §12.1;
> the plan's §14 step 5c), in no release yet. Decision 1's `armature://` scheme carries a second
> link, a tool's hand-over (issue #176): `armature://workspace/<workspace>/<action>`, with `push`,
> `update-from-parent` or `open-merge-request` and an optional `message`, taken as untrusted input
> as the connect link is (`relay::workspace_action`), and kept in the shell's state and announced
> to the page as `workspace-link`. The page opens that workspace with the action marked and the
> message filled in; nothing is done until the person does it, so the action stays the program's
> as ADR-0065 decision 7 has it. And decision 3's protocol gains one request a page may send,
> `registerAgent` (issue #172): the core registers a tool's agent on the instance as the owner and
> refreshes the hub's copy of the instance's users. It needs no confirmation window, unlike
> `addTool`: it runs no program, and writes one record the person asked for on the page.

> **Note (2026-12-03):** released as `desktop-v0.2.2` (published 03:25 UTC on 2026-12-04; PR #219),
> with the two additions of the note above and nothing else. Its rehearsal on the Mac, under `oidc`,
> and the Windows PC, under `header` (`docs/desktop-program-plan.md` §14 step 5), saw both reach a
> real tool: Quiver's drafter, registered from a Tools row, authored a local commit at once, with
> the hub's `Armature-On-Behalf-Of` naming the person, and kept that authorship through the push;
> links from a terminal opened each action with its message, a `message` on `push` was refused by
> the shell, and a link that came during an action waited. Decision 1 keeps the pairing key in the
> keychain, the shell's, so the key survived when the data folder was set aside. One gap in the
> Tools list of the note of 2026-11-26 is left for a later release: a tool that pairs rather than
> being launched has no row of its own, so registering its agent needs a placeholder row.

**Annotated by ADR-0072** (2026-11-20; noted 2026-12-11 after the review of 2026-12-08, G6-07, G6-08):
the program gains an installation identifier, drawn at its first start and kept in its settings,
linking and unlinking a workspace, and a workspace's merge request in place of delivery (ADR-0072
decision 7). The core's requests lose `clone` and `deliver` and gain `link`, `elsewhere`, `unlink`,
`mergeRequest`, `openMergeRequest`, `mergeMergeRequest`, `closeMergeRequest` and `awaitRemoteChange`, so
decision 5's `deliver` and the Context's "push, bring in and deliver" now read as push, the update from
the parent and the merge request. Released as `desktop-v0.2.0` on 2026-11-20 (published 22:54 UTC; PRs
#188 to #190), the first release that removes actions and needs its instance at a new revision
(2026-11-20); rehearsed on the Mac and the Windows PC against the Raspberry Pi's instance, updated that
day with its schema loaded first (`docs/desktop-program-plan.md`, its status line and §14 step 5).

**Choices open to overrule, closed** (2026-12-11, Amos, the review of 2026-12-08, step 7, G5-15 and
G6-27): every choice made in building that this record left open to overrule stands as built, and none
is overruled. Its one, the name `armature-node`, stands with a correction to where the Status places it: the note
under the first paragraph above.

> **Annotated by ADR-0094 (2026-12-22, not built).** The server product is named Armature, and this
> app stays Armature Desktop, its companion. Two things change here from Desktop 0.3.0: the installed
> app, its installers and the updater's files are named Armature Desktop, where the bundle is
> "Armature" today; and one number of the app's version matches Armature's and says that the two work
> together, the second number until 1.0.0 and the first from then on.
>
> **Note (2026-12-26): the bundle is named Armature Desktop** (GitHub issue #356, built for 0.3.0).
> `productName` is "Armature Desktop"; the identifier `com.mossglenn.armature`, and with it the data
> folder, the keychain items and the single-instance socket, stays, so the 2026-11-19 note's
> "unchanged" holds for those and no longer for the bundle's name. What the name reaches: the macOS
> update unpacks into the bundle already installed, which keeps `Armature.app` there; the Windows
> installer keys its folder, uninstall entry and shortcuts by the name, so an update installs beside
> 0.2.2, and the old copy is removed by hand, with its "Delete the application data" box unticked
> since that data is the identifier's (Amos's choice over an installer hook, while nobody outside the
> project uses the app; `docs/install-desktop.md`); the `.deb` becomes `armature-desktop`, which
> conflicts with and replaces `armature`; the login entry, named by the plugin after the product,
> moves to the new name, the shell removing the one under "Armature" (`login.rs`, `FORMER_NAME`);
> and the release's files are named `Armature-Desktop_…`, since GitHub would turn the bundler's
> space into a dot that `latest.json`'s addresses do not follow. The update from 0.2.2 is rehearsed
> under ADR-0094's Verification.

## Context

A workspace hub is the API in a second role on a person's machine (ADR-0065). Until now its hosts
are `app/server.ts`, run by hand, and the `workspace` compose profile, which needs a container
runtime; both are for developers and researchers (`docs/deployment.md`, "A workspace hub on this
machine"). A designer's install needs more than a process: the owner's refresh token kept in the
operating system's keychain (ADR-0067 decision 2), the per-launch secret held and shown on a
pairing screen (ADR-0065 decision 7), push, bring in and deliver as the program's own actions
rather than routes a tool may call (the same decision), a link from the viewer that opens the
program (plan §16 question 12), a visible program that keeps running when its window closes, and
signed updates.

Three facts bear on the shape:

1. **The hub is TypeScript on Node.** Its suites run on Node 22 (CI); `npm run build:hub` bundles it
   into one file with esbuild. A host that runs the hub on another runtime runs a hub the tests do
   not cover.
2. **What needs the operating system is small and native.** The keychain (Keychain Services, the
   Credential Manager, the Secret Service), a URL scheme registered at install, a tray icon,
   installers and a signed updater. Node offers none of them without a native addon per platform.
3. **Quiver, the first local client, is already a Tauri 2 program** (`~/Dev/quiver`, its plan's
   §5.1), with Tauri's updater and a release workflow.

## Decision

1. **A Tauri 2 shell for what needs the operating system.** The shell owns the windows and the
   tray, the keychain (the Rust `keyring` crate), the `armature://` scheme
   (`tauri-plugin-deep-link` with `tauri-plugin-single-instance`), opening the browser, the
   updater, and starting and stopping the core. It holds no logic about workspaces, tokens or the
   hub beyond relaying. Its pages run in the system's webview.

2. **The core is the hub's host, on the Node executable the program carries.** One esbuild bundle,
   `app/desktop.ts`, does what `app/server.ts` does (the folder's lock, the file-backed store,
   `startHub` in the workspace role under `header` on loopback) and what the program adds (the
   sign-in flow and the token source behind `hub.remoteToken`, the actions in-process, the local
   token). It runs on Node's official build for each target, shipped as a Tauri sidecar named
   `armature-node`, with the bundle as a resource; the Node line is the one CI runs (22 at
   writing). Nothing under `app/lib/api/` learns about the program.

3. **The channel is JSON lines over the sidecar's standard input and output.** The shell asks
   (`start` with the settings and the credentials the keychain held, the workspace actions,
   `stop`); the core answers with what the routes would have answered, an `ApiError` as the route
   would send it, and sends events (a rotated refresh token for the shell to keep, log lines). A
   child's pipes are readable by its parent alone, so nothing crosses the network or a file, and
   no secret is put in the sidecar's arguments or environment.

   > **Note (2026-11-09):** the shell also clears the sidecar's environment and passes only what
   > the core and Node need (the home and temporary folders, the OneDrive client's folders,
   > `SystemRoot`, `NODE_EXTRA_CA_CERTS`; `KEPT_ENVIRONMENT` in `core.rs`), since Node reads
   > `NODE_OPTIONS` and `NODE_TLS_REJECT_UNAUTHORIZED` from it, and a developer's machine may set
   > either (the code review of 2026-11-09, S1). The carried Node is checked against a checksum
   > pinned in `prepare.mjs` rather than one fetched from the same origin (S6).

4. **The core's life is bound to the shell's.** The core treats its standard input closing as a
   `stop`: it closes the listener and releases the folder's lock, so a shell killed outright leaves
   neither a process nor a lock. The shell's quit sends `stop` and waits for the core to exit, up
   to a few seconds, then kills it; on macOS and Linux the shell also treats SIGTERM as a quit. A
   core killed outright leaves its lock, which the next start takes over (`lockFolder`, ADR-0066
   decision 2).

   > **Note (2026-11-07), the shell built** (`desktop/src-tauri/`; the plan's step 4, its first
   > part): one exit the spike did not try. macOS's quit, the Apple Event Cmd-Q and the Dock send,
   > ends Tauri's event loop with `Exit` and no `ExitRequested`, so the quit path above never ran;
   > run on the Mac's debug bundle, the core stopped and released the lock only because its input
   > closed when the shell ended, and nothing recorded it. Waiting there for `stop`'s reply
   > deadlocked: the handler runs on the main thread, which the tray and the page need. So on
   > `Exit` the shell closes the core's input itself, the stop this decision already defines, and
   > waits up to five seconds for the process to end, writing only the log file. Run again, the
   > quit and SIGTERM each left neither process nor lock, both recorded. Also built: the
   > `credential` request after `start` (the plan's §6), the keychain with the `keyring` crate's
   > 3.6 line, and the `armature://connect` link taken only as a plain web address.

5. **The hub inside is unchanged.** `actionRoutes` is never set on the program's hub, so its
   `GET /discover` says `actions: program` and the action routes are refused; the core calls
   `pushWorkspace`, `bringIn` and `deliver` as the routes do.

   > **Note (2026-11-07), the core built** (`app/desktop.ts`, `app/lib/desktop/`; the plan's step
   > 3): three choices made in building it (Amos, on the session's recommendations). (1) The core
   > reaches the actions through the routes themselves rather than calling the modules: a second
   > Hono app over the same configuration with `actionRoutes` on, never bound to a port, called
   > with `app.request()` as the owner with the local token, so a reply is the route's own and the
   > owner check is the route's, not repeated in the core. The hub on the port is as this decision
   > says. Both apps share the one file-backed store and its write queue. (2) The settings file
   > (`settings.json` in the data folder the shell names) is the core's, not the shell's, so the
   > shell stays the relay decision 1 describes and the core run in a terminal reads the same
   > file; it also keeps the remote's identity (`header`, or `oidc` with its issuer and client
   > id), so the program starts offline. (3) A local token the keychain kept is used as sent; when
   > none is kept, the core draws one and returns it in the reply to `start`, for the shell to
   > keep, and writes it to no log. Decision 3's replies are `{ id, status, body }`, the status and
   > body a route would answer, and its events `{ event, ... }`; the requests are `start`, `stop`,
   > `profile`, `connect`, `settings`, `signIn`, `signOut`, `resetPairing` and the seven workspace
   > requests, listed in `app/lib/desktop/core.ts`.

   > **Note (2026-11-08), after the Keycloak rehearsal:** one request more, `toolIdentity`,
   > answering `{ user }`, what a paired tool sends as `Armature-User` beside the pairing value: the
   > identifier under `header`, the remote's `externalId` for the signed-in person under `oidc`
   > (the provider's `sub`, which a person found only as the grey line on Signed in); the pairing
   > page shows it with a copy button, and the shell's relay lets a page send it. And `connect` to
   > a remote under `oidc` drops an identifier kept for one under `header`, which had stayed in the
   > settings file.

6. **Platform rules the spike found.** On Windows the shell gives Node the core's path without the
   extended-length prefix Tauri resolves resources with (`\\?\C:\...`), which Node cannot load as
   its entry script (the `dunce` crate). On macOS the program is signed with the hardened runtime
   and Tauri re-signs the sidecar with the program's identity and entitlements, of which Node needs
   only `com.apple.security.cs.allow-jit`; Node's own signature carries a debugging entitlement
   Apple's notary service refuses, so the sidecar is always re-signed. macOS builds are one per
   architecture rather than universal, since a universal build carries two copies of Node. The
   program runs in a person's signed-in session: without a desktop, as over SSH, the webview has no
   window and the shell stops at setup.

## Alternatives considered

- **Electron.** Node is built in, so the hub would run in the main process and the core would be a
  module, with no channel and no sidecar; the keychain through `safeStorage`. Simpler to build, and
  said so in the plan. Declined for the shell's memory and size (Chromium beside a program that
  mostly sits in the tray), and for a second toolchain beside Quiver's. The core is written to move
  across unchanged if the sidecar path fails on a platform.
- **No shell: the core alone as a background service, its pages served on loopback** (Syncthing's
  shape). One language, one process, no Rust. Declined because it loses the keychain, a visible
  program, installers and signed updates, each with a worse substitute (a native addon, a launchd,
  Task Scheduler and systemd unit apiece, hand-rolled updates), and because a designer installs a
  program, not a service. The core still runs without a shell in development (the plan's step 3).
- **Node's single-executable feature.** One file per target with the bundle injected; marked
  active development (stability 1.1) and adding a build and signing step per platform. Kept as the
  later choice if one file is wanted.
- **Bun, Deno or `pkg`.** Runtimes or loaders the suites do not run on. Declined.
- **The sign-in and the token source in Rust**, the access token pushed to the core. Puts the most
  logic where the fewest tests are; the flow lives in the core beside `app/lib/viewerToken.ts`.

## Verification

The spike (`spike/desktop-sidecar`, on that branch's history up to commit `fd50f8c`, removed before
it merged): a throwaway Tauri shell starting Node 22.23.4 as the sidecar with a core that hosted
the real hub over the file-backed store, measured by one script on each machine against the
installed program.

> **Note (2026-11-06):** `fd50f8c` was the commit's identifier on the spike's branch, which is
> deleted; the rebase merge (PR #111) gave the commits new identifiers. On `main` the spike is
> `6be705f` (the code, the build step and the check script) to `81014e7` (the Windows PC's results in
> its README), and `aa6035d` removes it; `git show 81014e7:spike/desktop-sidecar/README.md` reads
> the findings as the spike left them.

| | The Mac (M2, macOS, arm64) | GitHub's macOS runner | GitHub's Windows runner | The Windows PC (Windows 11 Pro, i7-8700) | GitHub's Ubuntu 22.04 runner, Xvfb |
|---|---|---|---|---|---|
| What a person downloads | `.dmg` 38 MiB | `.dmg` 38 MiB | installer 24 MiB | installer 24 MiB | `.deb` 47 MiB, AppImage 117 MiB |
| Launch to a listening hub, first | 0.59 s | 6.1 s | 9.8 s | 1.4 s | 0.50 s |
| Launch to a listening hub, after | 0.32 to 0.39 s | 0.76 to 0.80 s | 0.92 to 0.98 s | 0.60 to 0.68 s | 0.24 to 0.25 s |
| `stop` to the core's exit | 7 to 15 ms | 13 to 30 ms | 16 to 17 ms | 14 to 15 ms | 7 to 9 ms |
| The core, resident | 80 MiB | 79 MiB | 60 MiB | 61 MiB | 84 MiB |

- **Every exit case on every machine:** a graceful quit stopped the hub and removed the lock; the
  shell killed outright left neither process nor lock (decision 4's rule, since a killed shell can
  do nothing); the shell closed as the system closes it (SIGTERM on macOS and Linux, where the
  spike's shell did nothing and the core's rule acted; a `taskkill` WM_CLOSE on Windows, which went
  through the shell's own stop in 18 to 70 ms); the core killed with the shell running left its
  lock, which the next start took over.
- **A fresh machine's first launch** is the one slow start: the first spawn of a 108 MiB Node the
  system has not run (macOS), or the webview's first start before Node runs (Windows).
- **Signing on macOS:** unconfigured, Tauri leaves the linker's ad-hoc signature, which fails
  `codesign --verify --deep --strict`, and Node as nodejs.org signed it, with
  `com.apple.security.get-task-allow`; with an identity (ad hoc in the spike), the hardened runtime
  and an entitlements file of `allow-jit` alone, Tauri re-signed the sidecar, the shell and the
  bundle, which verified, and the hub, `fetch`, a WebAssembly compile and `node:crypto` worked.
  Notarization itself is untested until there is a Developer ID.
- **Windows:** the extended-length path failed the core at once on the first Windows run (decision
  6); the Windows PC's install and collection ran over SSH, the checks at its desktop.
- Not observed: SmartScreen on a double-clicked unsigned installer, a console window beside the
  shell, closing the window with its X on Windows. WebKitGTK under Xvfb needed its GPU paths off; a
  Linux desktop is unrehearsed.

## Consequences

- **A Rust toolchain** on the build machines and in CI, and Tauri's configuration and permissions
  to keep; the shell's code is small by decision 1, and the tests stay in the core (the plan's §12).
- **Two processes** with a lifecycle between them; decision 4 is what keeps a crash from leaving
  a hub on the port or a lock in the folder, and the core's tests cover it.
- **The program carries Node** (83 to 108 MiB of the install), so a Node security release is a
  program release, and the program moves to the next Node line with CI's, before Node 22's end of
  life in April 2027.
- **About 190 MiB resident** for the shell and the core together on the Mac (the shell 109, the
  core 80), the webview's shared processes not counted; the core alone 60 MiB on Windows.
- **The core's protocol is a second interface to the hub's workspace actions,** shaped as the
  routes' answers so the suites' expectations apply; a change to an action's answer changes both.
- **Quiver** can be built on the same shell pattern, and its own plan decides whether it is.
