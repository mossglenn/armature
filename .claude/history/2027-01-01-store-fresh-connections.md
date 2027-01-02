## 2027-01-01, later (the store's stall on a reused connection, GitHub issue #439; PR #452)

**Where things stood at the close.** See `SESSION.md`'s Current Phase as this close left it: "Phase 8, 2027-01-01; `main` at `8b049ac`, client revision 2027-01-01", the paragraph the Access tab's close wrote kept, its clause on GitHub issue #439 replaced by one for the fresh connections. The session began at `a4d6f6c` (CI green) in the Orca workspace `Stop-the-store-s-40-ms-stall-on-a-reused-connection`, its branch renamed `phase-8/store-fresh-connections`; the sessions for GitHub issues #448 and #443 (PRs #450, #451) closed beside it.

### Done

- **The mechanism found** (`docs/development-plan.md` §9, "Connections", the entry of 2027-01-01): on a kept connection TerminusDB 12.0.7 sends a chunked answer's body, then holds its five-byte last chunk (`0\r\n\r\n`) behind Nagle's algorithm until the hub acknowledges the body, which the hub's kernel delays 40.4 ms once the connection is past its first exchanges. A packet capture from `docker-hub-1`'s network namespace showed it; on a fresh connection the acknowledgment goes at once. Every answer carrying documents is chunked, a read by id included; only refusals carry a `Content-Length`, and they are not late.
- **Platform check BH** (`scripts/platform_checks.js`): BH1a and BH1b the stall for a listing and a read by id (about 50 ms kept, about 8 fresh), BH2 the control (a refusal, not late), BH3 fetch pooled (3 of 7 late) against `Connection: close` (none), BH4 the store closing the connection after such a request. All pass inside the compose network and from the Mac; the file's other 16 FAILs are 12.0.7's known state (AO, AY, BA, BB, BF).
- **The adapter** (`app/lib/api/store.ts`; PR #452, merged by rebase as `64100c5`, `8916a75`, `8b049ac`, GitHub issue #439 closed): `Connection: close` on every call; the resend of a dropped read removed with `isDroppedConnection` and the request's `read` option. The seed's trace read through a hub on the Mac, one at a time, 495 to 242 ms (medians of 15).
- **Tests** (`store.test.ts`): three calls to a server of the test's own on three sockets, each saying `close` (two sockets without the change), and a dropped read sent once; both seen to fail against the old adapter. They replace the resend's six.
- **Records:** ADR-0087 decision 8, later change of 2027-01-01, and its index row; §9's BH entry and a dated note on AG; CLAUDE.md's map line for `store.ts` (3 bytes shorter). No client revision.
- **Reported upstream** as terminusdb/terminusdb#2773 (Amos's word; Armature not named): a self-contained Node script, the capture, the same stall on v12.1.0-rc9 (about 53 ms kept, about 10.5 fresh, from the Mac), `TCP_NODELAY` or the last chunk written with the body as possible fixes, `Connection: close` as the workaround.
- **Checks:** the contract suite 994 of 994 in 68 files on the worktree's database; lint, typecheck, vocabulary, context budgets; `/code-review medium`, one round, no important findings; all nine CI checks on PR #452.

### Session notes

- Amos asked for the approach before the first edit and chose removing the resend (option a) over keeping it for a store restarting mid-read.
- Two wrong turns, both caught by controls: the first spike read an id the seed does not have, so it timed a 404 (framed by `Content-Length`, never late) and showed no stall; and from that and an answer spanning two segments I told Amos that Docker Desktop's port forward hid the stall. Check BH's run from the Mac showed it there too, and BH2's control was rewritten as a refusal once a read by id proved chunked.
- Amos asked whether the delay is TerminusDB's on purpose and whether handling it is the client's job: neither side chose it (Nagle is TCP's default, `main.pl` passes no socket option; the delayed acknowledgment is the hub's kernel's default); the server is where the usual fix lies (nginx and Go set `TCP_NODELAY`), and the hub handles it for itself without waiting. Then why the hub cannot remove its half: the acknowledgment is the kernel's, Node exposes no `TCP_QUICKACK`, which does not stick anyway, so a fresh connection is the hub's one lever.

### Facts from 2027-01-01 worth keeping

- **The stall's mechanism and numbers:** home `docs/development-plan.md` §9, "Connections", and check BH. The previous session's fact "likely the store's side, not shown by a packet capture" (`2027-01-01-trace-read-cost.md`) is settled there.
- **Running the platform checks on the store's network** without compose (whose `run` could recreate the project's containers): `docker run --rm --network armature-store -e TERMINUS_URL=http://terminusdb:6363 -e TERMINUS_USER=admin -e TERMINUS_PASS -v "$PWD":/repo:ro -w /repo node:22-alpine node scripts/platform_checks.js`; the file imports only Node's built-ins. About two minutes. Home: Claude's memory for this project.
- **A packet capture of the hub's calls:** `docker run -d --name <n> --net container:docker-hub-1 -v <dir>:/c alpine sh -c "apk add -q tcpdump && tcpdump -i any -nn -tt -U -w /c/cap.pcap tcp port 6363"`, the requests made with `docker exec -i docker-hub-1 node --input-type=module - < script.mjs`, the file read with `tcpdump -nn -ttt -r`. Home: Claude's memory for this project.

### Decisions taken

- The resend of a dropped read removed with the kept connections: ADR-0087 decision 8, later change of 2027-01-01 (Amos, option a).
- The report to TerminusDB filed as drafted, not naming Armature: terminusdb/terminusdb#2773 (Amos).
- No issue for keeping connections again once TerminusDB fixes its side: the saving is a handshake per call; §9 records the possibility.

### Moved from SESSION.md

- Item 6's text, as it stood: "A keep-alive timeout under two seconds on the hub's fetch, if a dropped write is ever seen (plan §9 "Connections"): closes the race for writes too, at the cost of `undici` as a dependency. The adapter's 30-second deadline is built (PR #85); passing an inbound request's abort through to the store is the remaining step (review H7)".
