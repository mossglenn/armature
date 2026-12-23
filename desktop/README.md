# Armature Desktop's shell

Armature Desktop, the app a designer installs to work on their own computer (ADR-0069, ADR-0094; [the plan](../docs/desktop-program-plan.md)). It is a [Tauri 2](https://tauri.app) shell over the **core**, `app/desktop.ts`, which hosts a workspace hub on `127.0.0.1:3101` over the file-backed store in the program's data folder. The shell owns what needs the operating system: the window and the tray, the keychain, the `armature://` link, opening the browser for the sign-in, and starting and stopping the core. It holds no logic about workspaces, tokens or the hub beyond relaying: the core decides, and answers as the hub's routes would.

Status: the shell and its pages are built (the plan's step 4; the Tools page, step 5b, on 2026-11-26), rehearsed on the Mac and a Windows PC against a remote on the tailnet and under the Keycloak realm; the updater, starting at login and the release workflow are built (step 5, 2026-11-08), the Droplet run their acceptance. [`docs/desktop-program.md`](../docs/desktop-program.md) is the guide for the person who installs it.

## How it fits together

```
the page (src/, React)  ──invoke core_request──▶  the shell (src-tauri/, Rust)  ──JSON lines──▶  the core (Node, armature-node desktop.mjs)
                        ◀──── core-event ───────                                ◀──────────────
```

- **The core** runs as a sidecar: Node itself, named `armature-node`, with the core's bundle as its one argument. It reads requests on its standard input and writes replies and events on its standard output (`app/lib/desktop/protocol.ts`). Nothing secret goes in its arguments or environment, and the shell clears that environment before the start, passing only the home and temporary folders, the OneDrive client's folders (for the synced-folder warning), `SystemRoot` and `NODE_EXTRA_CA_CERTS`, so a `NODE_OPTIONS` or `NODE_TLS_REJECT_UNAUTHORIZED` set on the machine never reaches the process that holds the tokens (`KEPT_ENVIRONMENT` in `core.rs`; since 2026-11-09, the review's S1). Node runs with `--use-system-ca`, so the machine's trusted certificate authorities (an institution's TLS inspection among them) count beside Node's own list, as they do for the browser (`sidecar_arguments`; since 2026-11-11, the review's S7). A push, bring-in, deliver, create, clone or remove in flight is let finish before the hub is stopped for a quit or an update, up to thirty seconds (`ACTIONS`, `ACTION_WAIT`; the review's S2, S3). The core's modules, in `app/lib/desktop/`: `protocol.ts` (JSON lines, a reply as the route's), `settings.ts` (the file is the core's), `checks.ts` (`checks.json`'s one writer), `folder.ts` (the synced-folder warning), `signIn.ts` (PKCE on loopback), `credential.ts` (`hub.remoteToken`), `tools.ts` (the Tools list: `tools.json` and the supervisor of the tools it starts) and `core.ts` (the requests).
- **The shell** (`src-tauri/src/`) starts the core and sends it `start` with the data folder and the keychain's pairing key, then `credential` with the refresh token the keychain keeps for the remote. It keeps what the core hands back in the keychain: a drawn pairing key and a rotated refresh token. A page reaches the core only through `core_request`, which refuses the shell's own requests (`start`, `stop`, `credential`; `relay.rs`). The core's `credential` events never reach the page. A page's `addTool`, the one request that runs a program (the Tools list), is forwarded only after the person confirms the command in a window of the shell's own (`relay::confirmation`, shown with `tauri-plugin-dialog` from Rust; the webview's capabilities grant none of that plugin's commands; since 2026-11-26).
- **The pages** (`src/pages/`: Connect, Sign in, Workspaces, a workspace, Pairing, Tools, Settings, Log) call the core only through `src/lib/backend.ts`: Tauri's `invoke` in the shell, a fake core in a plain browser (`src/lib/fakeCore.ts`, a small model of the core with its replies' shapes and refusal codes), so the pages run and are tested without the shell, as Quiver's are. `?scenario=fresh|header|tools|oidc|oidc-scope|oidc-unregistered|oidc-ended` in the address picks where the fake core starts, and `?update=available|fails` adds an update on offer. Required checks (ADR-0070) are in two components, `src/components/CheckVerdicts.tsx` (a gate's verdicts and the reasons that set them aside, on the workspace page) and `PersonalChecksEditor.tsx` (the person's own checks, on Settings, through the core's `checks` request); the fake core models both gates, and a test sets them up through `window.__fakeCore` (`reportRun`, `remoteRequires`, `remoteReports`, `breakChecksFile`). The fake is held to the real core by a test in `app/lib/desktop/core.test.ts`, which sends one script of requests to both and compares each answer's status, code and keys (the 2026-11-09 review's D8): when the core's answer to a request changes, change the fake until that test passes. The workspace types the pages read are `@armature/client`'s own, re-exported by `src/lib/types.ts`.

| Module | What it does |
|---|---|
| `src-tauri/src/core.rs` | The core's life: spawn, `start`, `credential`, `stop`, quit (stop, wait five seconds, end it), and the exit macOS sends without asking |
| `src-tauri/src/relay.rs` | The rules: what a page may ask, what the person confirms first (a tool's command, shown as it will run), what happens to each core event, the `armature://connect` link's remote and the `armature://workspace/<workspace>/<action>` link's action (a tool's hand-over, since 2026-12-01), whole lines from the pipe |
| `src-tauri/src/keychain.rs` | The refresh token under `refresh:<remote>\|<issuer>\|<client id>` (bound to the provider that issued it; the earlier `refresh:<remote>` is removed, never read) and the pairing key under `local-token`, service `com.mossglenn.armature` |
| `src-tauri/src/logs.rs` | The core's log, one file per day, seven kept |
| `src-tauri/src/tray.rs` | The tray: Open, Pause or Resume the hub, Quit |
| `src-tauri/src/update.rs` | The updater: the release channel checked at start and daily, an update installed when asked (downloaded, the core ended, installed, restarted) |
| `src-tauri/src/login.rs` | Starting at login: the system's entry follows the core's `startAtLogin`, made again at every start so it names the program where it is (since 0.1.4 the core's `start` reply carries the settings whether or not the hub started; until then the reply of a hub that started had none, so an ordinary start left the entry as it was, found at 0.1.3's rehearsal on 2026-11-16); a start at login passes `--hidden` and stays in the tray; a restart after an update drops it |
| `scripts/prepare.mjs` | `npm run sidecar`: bundles the core with app's `build:desktop` and fetches Node 22.23.4 for the target, checked against the checksum pinned in the script (since 2026-11-09, the review's S6) |

## Running it

It is installed on its own, outside the repository's npm workspace (decided 2026-11-07), and the core is bundled from the workspace, so both are installed:

```sh
npm ci                      # at the repository root: the core is built there
cd desktop && npm ci        # the shell's own packages
npm run tauri dev           # prepares the sidecar, starts Vite on port 1430 and opens the program
```

Rust (stable) is required, and on Linux Tauri's prerequisites (WebKitGTK 4.1 and the packages in `../.github/workflows/desktop.yml`). `npm run dev` alone serves the pages in a browser against the fake core, at <http://localhost:1430/?scenario=header>.

**The data and where it lives.** The program's data folder holds `settings.json` (the core's; `app/lib/desktop/settings.ts`), `tools.json` (the Tools list, the core's too; `app/lib/desktop/tools.ts`) and `workspaces/`; its log folder the daily logs. On macOS these are `~/Library/Application Support/com.mossglenn.armature` and `~/Library/Logs/com.mossglenn.armature`. The connect page points the program at a remote, for example a hub under `header` on this machine at `http://127.0.0.1:3100`; the program then needs a remote at its own contract revision or later (the connect page says when it is not).

To start from nothing, quit the program, remove the data folder, and remove the keychain's items for the service `com.mossglenn.armature` (on macOS, `security delete-generic-password -s com.mossglenn.armature -a local-token`, and the same with `-a 'refresh:<remote>|<issuer>|<client id>'`).

**A link** (`armature://connect?remote=https://api.<site>`, or a tool's hand-over, `armature://workspace/<workspace>/push`) reaches the program on macOS only from a bundle, since the scheme is registered from its `Info.plist`: `npm run tauri build -- --debug --bundles app`, open the `.app` under `src-tauri/target/debug/bundle/macos/`, then `open "armature://connect?remote=..."`. Windows and Linux register it at run time.

## Checks

| Command | What |
|---|---|
| `npm run typecheck` | The pages |
| `npm run test:e2e` | The pages in Chromium against the fake core (`e2e/`; `npx playwright install chromium` once) |
| `cargo clippy --all-targets -- -D warnings` (in `src-tauri/`) | The Rust side, warnings as errors |
| `cargo test` (in `src-tauri/`) | The relay's rules and the tool confirmation's text, the link, the keychain's naming and the order of its calls, the log files, the update check's timing, the start at login's argument and its entry's state, the actions a stop waits for, the sidecar's arguments |
| `npm run tauri build -- --debug` | A debug bundle |

CI runs all five on Ubuntu (`../.github/workflows/desktop.yml`) when the shell or the core changes; the core's own suites run in `ci.yml`. A Windows debug installer (NSIS, per user) is built only when the workflow is started by hand, `gh workflow run desktop.yml --ref <branch>`, and kept as the run's artifact `armature-desktop-debug-windows` for a week.

## Releasing

A release is a commit of this repository: the shell and the hub it carries come from the same tag (plan §10).

1. Set the version in `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` and `package.json` (the workflow refuses a tag when they differ), merge, then on `main`: `git tag desktop-v<version> && git push origin desktop-v<version>`.
2. `../.github/workflows/desktop-release.yml` builds macOS for Apple silicon and Intel, the Windows NSIS installer and the Linux AppImage and `.deb` on their own runners with no secret in reach (`contents: read`, no key, nothing restored from a cache, Cargo `--locked`; a `desktop-v*` tag must name a commit on `main`, checked before anything is built), then one job under the `release` environment, which Amos approves in the Actions tab, signs the updater's artifacts (`tauri signer sign`, bound to the version), writes `latest.json` from the signatures (`scripts/latest-json.mjs`, which refuses a manifest missing a platform) and attaches everything to a **draft** release. Try the installers, then publish the draft: publishing copies its `latest.json` onto the `desktop-channel` release (`desktop-channel.yml`), the fixed feed every installed program reads (`releases/download/desktop-channel/latest.json`), so a draft, a prerelease or a release of anything else never reaches a program (since 2026-11-09; the review's R1 and R3).
3. Once the release is published, point `docs/install-desktop.md` at it: its first sentence names the newest release and links its tag. That page is where an instance sends a person for the app (`PROGRAM_RELEASES` in `app/lib/api/version.ts`, served by the Pages site), so a release it does not name is one a new person does not find.
4. A branch is rehearsed before it merges by a tag `desktop-rehearsal-<n>` on its head, which builds the same into a prerelease draft of that name, signed under the `rehearsal` environment with a scratch key (`~/.tauri/armature-rehearsal.key`; its public half and the rehearsal channel in `src-tauri/tauri.rehearsal.conf.json`, applied as a `--config` overlay), so a rehearsal build updates only from `desktop-rehearsal-channel`, which publishing the rehearsal draft moves; delete the draft and the tag afterwards, `gh release delete desktop-rehearsal-<n> --cleanup-tag`.

The updater's key is `~/.tauri/armature.key` on Amos's Mac, its public half in `tauri.conf.json`, the private half and its password the `release` environment's secrets `TAURI_SIGNING_PRIVATE_KEY` and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` (an environment's secrets reach only a job that names the environment, and the environment admits only `desktop-v*` tags and waits for Amos's approval; the key was a repository secret, readable by every job, until 2026-11-09). A lost key means every installed program must be reinstalled by hand, since it accepts only updates signed by it. `requireSignedVersion` is on: the signature names the version it was made for, so a feed cannot offer an older genuine build as a newer one.

The updater can be tried without a release: build an older version with a `--config` overlay pointing `plugins.updater` at a feed on loopback (`dangerousInsecureTransportProtocol`, a scratch key's `pubkey`), build a newer one signed with that key (`TAURI_SIGNING_PRIVATE_KEY`, the overlay with `createUpdaterArtifacts`), serve its `.app.tar.gz` and a `latest.json` naming it, and open the older one (rehearsed on the Mac 2026-11-08).

The icon (since 2026-11-12, replacing the placeholder of 2026-11-08) is the cutaway A in Paper on a Graphite tile, in two forms since 2026-11-16: from 128 px up, the dimensional symbol (the A extruded and cut by a section plane that leans back through it, the wire leaving the hatched cut face, every face a flat fill); below 128 px, the flat symbol, which stays legible at list, title-bar and taskbar sizes. Each `.icns` and `.ico` slot carries its own drawing. `src-tauri/icons/source.svg` is the macOS master for the large sizes; every file there comes from a build script kept with the brand's sources outside this repository, which draws the small sizes and the Windows plate separately, so the files are replaced together. On Windows the installer tells the shell afterwards that icons may have changed (`src-tauri/windows/hooks.nsh`, an NSIS hook named in `tauri.conf.json`; since 0.1.3), since Explorer caches an icon by the executable's path and an update replaces the executable in place.
