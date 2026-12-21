#!/bin/bash
# worktree-setup.sh
# Prepares a fresh Orca worktree of this repository: installs dependencies and gives the
# worktree its own name, ports and app/.env.local. The worktree's own store database is made
# only when a session asks for it (--database), since most sessions never run the contract
# suite, and every database made at setup was one more to clean up (GitHub issue #345). With
# --archive it is the other end: the worktree's database, if it has one, goes when the worktree
# does. Called by orca.yaml's scripts.setup and scripts.archive (orca.dev/docs/model/orca-yaml);
# it is a repository file, not an inline heredoc, so that it can be read, reviewed and
# self-tested like any other script here.
#
# Each Orca workspace of this repository is a plain git worktree, its own checkout at the
# workspace's root, and never a multi-repo task folder (armature-practice's practice.md,
# Branches item 2, 2026-12-21): a session started a level above the checkout loads none of the
# repository's instructions. So the worktree is the workspace, and its directory's name is the
# workspace's.
#
# Usage:
#   bash scripts/worktree-setup.sh              # prepare this worktree: name, ports, install, env
#   bash scripts/worktree-setup.sh --database   # create and seed this worktree's own database, or
#                                               # reset it to the seed; needs TERMINUS_PASS
#   bash scripts/worktree-setup.sh --archive    # drop this worktree's own database, before Orca
#                                               # removes the worktree; refuses every other name
#                                               # and never exits non-zero, since a failed archive
#                                               # hook blocks the removal outright
#   bash scripts/worktree-setup.sh --self-test  # check the guard, the naming, the ports, the
#                                               # clash and the recorded name; reaches no store and
#                                               # no worktree, the files it makes are under mktemp
#                                               # and removed, and the one port it binds is ephemeral
#
# Environment variables:
#   ORCA_WORKTREE_PATH  - the new worktree (Orca sets it for setup; defaults to this file's
#                         repository). --database and --archive always use this file's own
#                         checkout, which cannot be wrong
#   ORCA_ROOT_PATH      - the primary checkout (Orca sets it; defaults to git's common directory).
#                         Its name is the one name a worktree may not take; see "The worktree's
#                         name"
#   TERMINUS_URL        - the store (default: http://localhost:6363)
#   TERMINUS_USER       - the store's user (default: admin)
#   TERMINUS_PASS       - needed by --database and --archive only, and never written to disk: it
#                         comes from Orca's Local Vault, declared by name in Project Settings,
#                         resolved per host from the keychain. Every script under scripts/
#                         defaults it to "admin", so an unresolved secret would silently try
#                         admin/admin; --database refuses instead.
#
# Why a database per worktree: the store keeps one commit graph per database, which is why the
# contract suite runs one file at a time (app/vitest.config.mts, fileParallelism). Two worktrees
# running that suite against one database would contend for the same transaction.
#
# Why the ports are probed: a slot is derived from the worktree's name, and forty slots cannot
# tell every name apart, so two workspaces can be sent to one pair of ports (GitHub issue #338).
# Setup refuses that slot rather than writing a hub port the hub cannot bind; the alternative,
# moving to the next free slot, was declined because it makes a worktree's ports depend on what
# happened to be listening when it was prepared (Amos, 2026-12-18).
#
# Why no password in app/.env.local: both loaders let a variable already present in the
# environment win (app/lib/envLocal.ts; app/vitest.env.ts, whose comment explains why), so the
# value Orca injects is used and the file carries only non-secret, per-worktree settings. This is
# the arrangement CI already runs under, where there is no .env.local at all.
#
# The github-issues skill is not linked here: it is one personal link, ~/.claude/skills/
# github-issues, made once per machine by armature-practice's scripts/link-skill.sh, so a
# worktree needs nothing of its own for it (decided 2026-12-21).

set -euo pipefail

# ---------------------------------------------------------------------------
# The guard
# ---------------------------------------------------------------------------
# load_schema.js --recreate deletes a database outright: its data, its branches and its commit
# log. Its TERMINUS_DB defaults to "armature", the real local database, so a dropped or misspelt
# variable would destroy it. This store also holds armature_test, armature_icicle, armature_e2e,
# armature_mcp_contract, armature_lint, armature_oidc, armature_coqui, armature_seed_gf and
# bb_probe. A list of names to refuse would therefore have to be kept in step with every database
# anyone adds, so this allows instead: a worktree may recreate its own database and nothing else.
is_worktree_database() {
  case "${1-}" in
    armature_wt_?*) return 0 ;;
    *) return 1 ;;
  esac
}

# ---------------------------------------------------------------------------
# The worktree's name
# ---------------------------------------------------------------------------
# The worktree directory's basename, which is the Orca workspace's (ORCA_WORKSPACE_NAME holds the
# same), with everything a database name will not take replaced. Refused when nothing is left, and
# when it is the name the repository's own directory gives: setup run in the primary checkout
# would otherwise overwrite the app/.env.local that holds that checkout's own settings, and a
# multi-repo task folder, whose member checkout carries the repository's name in every
# workspace, would put them all on one database and one pair of ports.
workspace_name() {
  local dir=${1-} repo=${2-} name repo_name
  name=$(basename "$dir" | tr -c 'A-Za-z0-9' '_' | sed 's/^_*//; s/_*$//')
  [ -n "$name" ] || return 1
  repo_name=$(basename "$repo" | tr -c 'A-Za-z0-9' '_' | sed 's/^_*//; s/_*$//')
  [ "$name" != "$repo_name" ] || return 1
  printf '%s\n' "$name"
}

# The hub and viewer ports a slot takes: one decade each, 3110-3119 for slot 1 up to 3500-3509 for
# slot 40, so no port belongs to two slots. The first scheme put the hubs at 3100 + 10 x slot and
# the viewers at 3000 + 10 x slot, ranges that overlap between 3110 and 3400, so one worktree's hub
# was another's viewer whenever their slots differed by ten: thirty ports with two owners.
ports_for_slot() {
  local slot=${1-} hub
  hub=$((3100 + slot * 10))
  printf '%s %s\n' "$hub" "$((hub + 1))"
}

# Whether anything answers on a loopback port. bash's own /dev/tcp is used rather than nc or
# lsof: it is in every bash this script runs under (checked on 3.2.57, which is macOS's
# /bin/bash and this file's shebang, and on 5.2.37), while nc's flags differ between the macOS
# and GNU builds. zsh has no /dev/tcp and would report every port free, which is why the
# self-test proves this against a real listener rather than on its own.
port_taken() {
  local port=${1-}
  if (exec 3<>"/dev/tcp/127.0.0.1/$port") 2>/dev/null; then
    printf 'taken\n'
  else
    printf 'free\n'
  fi
}

# The hub port this worktree recorded in an app/.env.local an earlier run wrote. Empty when there
# is no such file or it names no port, which is a fresh worktree: .worktreeinclude deliberately
# does not carry that file.
claimed_hub_port() {
  local file=${1-}
  [ -f "$file" ] || return 0
  sed -n 's/^PORT=\([0-9][0-9]*\)[[:space:]]*$/\1/p' "$file" | tail -n 1
}

# Whether this worktree may take a slot's ports. Forty slots cannot tell every workspace name
# apart — two names in forty hash alike, about one chance in fourteen with three workspaces — and
# the second workspace prepared would otherwise write a hub port its own hub cannot bind, or
# point its suite at the first workspace's hub, with nothing saying so (GitHub issue #338).
# A port that answers belongs to this worktree only when its app/.env.local already records this
# slot's hub port, which is a setup re-run while its own hub is still up; anything else is
# another workspace and is refused. The claim is read as being about the slot, not the single
# port, so a worktree that recorded this slot proceeds even if only its viewer port answers.
slot_verdict() {
  local hub=${1-} hub_state=${2-} viewer_state=${3-} claimed=${4-}
  if [ "$hub_state" = free ] && [ "$viewer_state" = free ]; then
    printf 'free\n'
  elif [ -n "$claimed" ] && [ "$claimed" = "$hub" ]; then
    printf 'ours\n'
  else
    printf 'taken\n'
  fi
}

# ---------------------------------------------------------------------------
# The worktree's database
# ---------------------------------------------------------------------------
# The database setup recorded in app/.env.local, which is the one --database seeds and --archive
# drops. Reading what setup wrote beats deriving the name again: a workspace renamed after setup
# derives a second name, while the file names the one the worktree's suite reads. Empty when there
# is no such file or it names no database, which is a worktree setup never finished.
recorded_database() {
  local file=${1-}
  [ -f "$file" ] || return 0
  sed -n 's/^TERMINUS_DB=\([A-Za-z0-9_]*\)[[:space:]]*$/\1/p' "$file" | tail -n 1
}

# What --database and --archive may do with a recorded name: a worktree's own database is theirs,
# anything else is refused by the guard above, and a worktree that recorded none has nothing.
database_verdict() {
  local db=${1-}
  if [ -z "$db" ]; then
    printf 'nothing\n'
  elif is_worktree_database "$db"; then
    printf 'own\n'
  else
    printf 'refuse\n'
  fi
}

# Creates this worktree's database and loads the seed, or resets an existing one to the seed:
# load_schema.js --recreate deletes it first, branches and log included. A session runs this
# before it first needs the store (the contract suite, the hub, the operator tools), and again
# whenever it wants a clean seed. Unlike --archive it fails loudly, since a session that asked
# for a database and silently got none would run the suite against whatever TERMINUS_DB said.
database() {
  local worktree=${1-} db verdict
  db=$(recorded_database "$worktree/app/.env.local")
  verdict=$(database_verdict "$db")
  if [ "$verdict" = nothing ]; then
    echo "No app/.env.local naming a database in $worktree: setup has not run here." >&2
    echo "Run it first: bash scripts/worktree-setup.sh" >&2
    return 1
  fi
  if [ "$verdict" = refuse ]; then
    echo "Refusing to recreate $db: only a worktree's own armature_wt_<name> database may be" >&2
    echo "recreated, and app/.env.local names another. It is left alone." >&2
    return 1
  fi
  : "${TERMINUS_PASS:?TERMINUS_PASS did not resolve. In an Orca terminal it comes from Project Settings -> Secrets; elsewhere take the one variable from the primary checkout (see app/.env.local), never the whole file.}"
  if [ ! -d "$worktree/scripts/node_modules" ]; then
    echo "scripts/node_modules is missing: setup's install did not finish. Run setup again." >&2
    return 1
  fi
  echo "Creating $db, this worktree's own database, from the seed"
  (cd "$worktree" && TERMINUS_DB="$db" node scripts/load_schema.js --recreate \
    && TERMINUS_DB="$db" node scripts/seed_data.js)
  echo "Ready. The suite reads app/.env.local; the password comes from the environment."
}

# Drops this worktree's database before Orca removes the worktree (orca.yaml's scripts.archive).
# Nothing here is a reason to keep a worktree: `orca worktree rm --run-hooks` lets a failed
# archive hook block the removal outright, which --force does not waive, so a store that is not
# running, a password that did not resolve, an install that never happened and a refused name are
# each reported with the command to finish the job by hand, and the status stays 0. A worktree
# whose session never ran --database has no database, which load_schema.js --drop reports and
# stops at. What is lost is the seed, which --database writes again in under a minute.
archive() {
  local worktree=${1-} db verdict
  db=$(recorded_database "$worktree/app/.env.local")
  verdict=$(database_verdict "$db")
  if [ "$verdict" = nothing ]; then
    echo "No app/.env.local naming a database in $worktree, so none is dropped."
    return 0
  fi
  if [ "$verdict" = refuse ]; then
    echo "Refusing to drop $db: only a worktree's own armature_wt_<name> database may be dropped" >&2
    echo "on teardown. It is left alone." >&2
    return 0
  fi
  if [ -z "${TERMINUS_PASS-}" ]; then
    echo "TERMINUS_PASS did not resolve, so $db stays if it exists. Drop it with:"
    echo "  TERMINUS_DB=$db node scripts/load_schema.js --drop"
    return 0
  fi
  echo "Dropping $db, this worktree's own database, if it was made"
  if ! (cd "$worktree" && TERMINUS_DB="$db" node scripts/load_schema.js --drop); then
    echo "  $db was not dropped, so it stays; the store may not be running. Drop it with:" >&2
    echo "  TERMINUS_DB=$db node scripts/load_schema.js --drop" >&2
  fi
  return 0
}

self_test_fails=0

# Compare one result against what it should be, and count the misses.
check() {
  local label=$1 got=$2 expected=$3
  if [ "$got" = "$expected" ]; then
    printf '  ok    %-26s %s\n' "$label" "$got"
  else
    printf '  FAIL  %-26s %s, expected %s\n' "$label" "$got" "$expected"
    self_test_fails=$((self_test_fails + 1))
  fi
}

self_test() {
  local db expected got dir repo tmp tmpf dupes s
  local hub hub_state viewer_state claimed pypid bound
  echo "worktree-setup.sh --self-test"

  echo "  the guard: only armature_wt_<name> may be recreated"
  while IFS='|' read -r db expected; do
    [ -n "$db$expected" ] || continue
    if is_worktree_database "$db"; then got=allow; else got=refuse; fi
    check "${db:-<empty>}" "$got" "$expected"
  done <<'CASES'
|refuse
armature|refuse
armature_test|refuse
armature_icicle|refuse
armature_seed_gf|refuse
armature_e2e|refuse
armature_mcp_contract|refuse
armature_lint|refuse
armature_oidc|refuse
armature_coqui|refuse
bb_probe|refuse
armature_wt_|refuse
armature_wt_oyster|allow
armature_wt_graph_systems|allow
CASES

  # One name per worktree, its directory's. The repository's own name is refused: it is the
  # primary checkout, whose app/.env.local setup must never overwrite, and it is what a task
  # folder's member checkout is called in every workspace.
  echo "  the name: one per worktree, never the repository's own"
  while IFS='|' read -r dir repo expected; do
    [ -n "$dir$repo$expected" ] || continue
    got=$(workspace_name "$dir" "$repo" 2>/dev/null) || got=refuse
    check "${dir:-<empty>}" "$got" "$expected"
  done <<'NAMES'
/Users/me/orca/workspaces/armature/workspace-test|/Users/me/Dev/armature|workspace_test
/Users/me/orca/workspaces/armature/oyster|/Users/me/Dev/armature|oyster
/Users/me/orca/workspaces/armature/graph systems|/Users/me/Dev/armature|graph_systems
/Users/me/orca/workspaces/armature/armature|/Users/me/Dev/armature|refuse
/Users/me/Dev/armature|/Users/me/Dev/armature|refuse
/|/Users/me/Dev/armature|refuse
|/Users/me/Dev/armature|refuse
NAMES

  # The ports. Each slot must own a band no other slot reaches: the first scheme put the hubs in
  # 3110-3500 and the viewers in 3010-3400, two ranges that overlap, so one worktree's hub was
  # another's viewer whenever their slots differed by ten. Checked over every slot at once.
  echo "  the ports: no port belongs to two slots"
  dupes=$(for s in $(seq 1 40); do ports_for_slot "$s"; done | tr ' ' '\n' | sort | uniq -d | tr '\n' ' ')
  check "a port in two slots" "${dupes:-none}" none
  check "a slot keeps its ports" "$(ports_for_slot 4)" "$(ports_for_slot 4)"
  check "slots differ" "$([ "$(ports_for_slot 4)" != "$(ports_for_slot 14)" ] && echo differ)" differ

  # What this worktree recorded for itself. A fresh worktree has no app/.env.local at all, since
  # .worktreeinclude does not carry it, and the hub's own URL must not be read as the port.
  echo "  the claim: the hub port this worktree recorded"
  tmp=$(mktemp -d)
  printf 'TERMINUS_DB=armature_wt_oyster\nPORT=3250\nARMATURE_HUB_URL=http://localhost:3250\n' \
    > "$tmp/recorded"
  printf 'TERMINUS_DB=armature_wt_oyster\nARMATURE_HUB_URL=http://localhost:3250\n' > "$tmp/none"
  check "a file naming PORT" "$(claimed_hub_port "$tmp/recorded")" 3250
  check "a file naming no port" "$(claimed_hub_port "$tmp/none")" ""
  check "no file at all" "$(claimed_hub_port "$tmp/absent")" ""
  rm -rf "$tmp"

  # The clash (GitHub issue #338). The verdict is a pure function of the two probes and what this
  # worktree recorded, so every case is checked here without binding a port.
  echo "  the clash: a slot another workspace holds is refused"
  while IFS='|' read -r hub hub_state viewer_state claimed expected; do
    [ -n "$hub$expected" ] || continue
    check "$hub_state/$viewer_state/${claimed:-unclaimed}" \
      "$(slot_verdict "$hub" "$hub_state" "$viewer_state" "$claimed")" "$expected"
  done <<'SLOTS'
3250|free|free||free
3250|taken|free||taken
3250|free|taken||taken
3250|taken|taken||taken
3250|taken|free|3250|ours
3250|taken|taken|3250|ours
3250|free|taken|3250|ours
3250|taken|free|3260|taken
3250|free|free|3250|free
SLOTS

  # The probe. A port nothing listens on and a probe that cannot see anything read alike — zsh,
  # which has no /dev/tcp, reports every port free — so the free case is not trusted on its own:
  # python3 binds an ephemeral port on loopback, the probe is asked about that port, and it is
  # closed again. Without python3 the taken case is not exercised, and this says so.
  echo "  the probe: a listening port is seen, a free one is not"
  check "a free port" "$(port_taken 1)" free
  if command -v python3 >/dev/null 2>&1; then
    tmpf=$(mktemp)
    python3 -c 'import socket, time
s = socket.socket(); s.bind(("127.0.0.1", 0)); s.listen(1)
print(s.getsockname()[1], flush=True)
time.sleep(20)' > "$tmpf" &
    pypid=$!
    bound=""
    for s in $(seq 1 50); do
      bound=$(cat "$tmpf")
      if [ -n "$bound" ]; then break; fi
      sleep 0.1
    done
    check "a listening port" "$(port_taken "${bound:-1}")" taken
    kill "$pypid" 2>/dev/null || true
    wait "$pypid" 2>/dev/null || true
    rm -f "$tmpf"
  else
    echo "  skip  python3 absent, so a listening port is not exercised"
  fi

  # The database's name comes from the file setup wrote, and the verdict from the same guard the
  # recreate is held to; nothing here reaches a store.
  echo "  the recorded database: the name setup wrote, not one derived again"
  tmp=$(mktemp -d)
  printf 'TERMINUS_DB=armature_wt_oyster\nPORT=3250\n' > "$tmp/with"
  printf 'PORT=3250\n' > "$tmp/without"
  check "a file naming one" "$(recorded_database "$tmp/with")" armature_wt_oyster
  check "a file naming none" "$(recorded_database "$tmp/without")" ""
  check "no file at all" "$(recorded_database "$tmp/absent")" ""
  rm -rf "$tmp"

  echo "  --database and --archive: a worktree's own database and nothing else"
  check "armature_wt_oyster" "$(database_verdict armature_wt_oyster)" own
  check "armature" "$(database_verdict armature)" refuse
  check "armature_test" "$(database_verdict armature_test)" refuse
  check "<empty>" "$(database_verdict "")" nothing

  # --database refuses before it reads the password or reaches a store, and each case asserts
  # which refusal it met: the later checks (the password, scripts/node_modules) would refuse a
  # temporary directory too, so "it refused" alone would pass with the guard gone. Nothing here
  # can reach a store: the directory has no scripts/, so even a broken guard would fail to start
  # load_schema.js.
  echo "  --database: refused for the right reason, the store never reached"
  tmp=$(mktemp -d)
  got=$( (TERMINUS_PASS= database "$tmp") 2>&1 || true)
  case "$got" in *"setup has not run"*) got=no-setup ;; *) got="other: ${got%%$'\n'*}" ;; esac
  check "no app/.env.local" "$got" no-setup
  mkdir -p "$tmp/app" "$tmp/scripts/node_modules"
  printf 'TERMINUS_DB=armature\n' > "$tmp/app/.env.local"
  got=$( (TERMINUS_PASS=x database "$tmp") 2>&1 || true)
  case "$got" in *"Refusing to recreate armature"*) got=guard ;; *) got="other: ${got%%$'\n'*}" ;; esac
  check "a file naming armature" "$got" guard
  printf 'TERMINUS_DB=armature_wt_oyster\n' > "$tmp/app/.env.local"
  got=$( (unset TERMINUS_PASS; database "$tmp") 2>&1 || true)
  case "$got" in *"TERMINUS_PASS did not resolve"*) got=no-password ;; *) got="other: ${got%%$'\n'*}" ;; esac
  check "its own, no password" "$got" no-password
  rm -rf "$tmp"

  if [ "$self_test_fails" -ne 0 ]; then
    echo "FAIL  $self_test_fails case(s) wrong"
    exit 1
  fi
  echo "PASS  every case"
}

if [ "${1-}" = "--self-test" ]; then
  self_test
  exit 0
fi

# --database and --archive act on this script's own checkout, read from this file rather than
# from ORCA_WORKTREE_PATH: the archive hook runs the copy inside the worktree being removed, a
# session runs --database from its own checkout, and the file's own path cannot name another.
own_checkout=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)

if [ "${1-}" = "--database" ]; then
  database "$own_checkout"
  exit $?
fi

if [ "${1-}" = "--archive" ]; then
  archive "$own_checkout"
  exit 0
fi

# ---------------------------------------------------------------------------
# Prepare the worktree
# ---------------------------------------------------------------------------
worktree="${ORCA_WORKTREE_PATH:-$own_checkout}"

# The repository this worktree is of, whose name a worktree's may not be. Orca sets
# ORCA_ROOT_PATH to the primary checkout; git's common directory gives the same answer when the
# worktree was made by hand, outside Orca.
repo_root="${ORCA_ROOT_PATH:-$(cd "$(git -C "$worktree" rev-parse --path-format=absolute --git-common-dir)/.." && pwd)}"

if ! name=$(workspace_name "$worktree" "$repo_root"); then
  echo "refusing to prepare $worktree: its name gives no database and ports of its own, only" >&2
  echo "\"$(basename "$repo_root")\", the repository's. That is the primary checkout, which" >&2
  echo "setup must not touch, or a multi-repo task folder, which this repository does not use:" >&2
  echo "add ~/Dev/armature to Orca as a plain git project and create the workspace from it." >&2
  exit 1
fi

cd "$worktree"

# The database is named for the worktree; the ports are derived from the same name, so they are
# stable across rebuilds and need no allocator shared between repositories. Orca does not reserve
# ports per worktree (orca.dev/docs/model/orca-yaml), and `orca ports` reports what is actually
# listening. Derived before npm ci, which takes minutes, so that a clash costs nothing.
database="armature_wt_$name"
slot=$((($(printf '%s' "$name" | cksum | cut -d' ' -f1) % 40) + 1))
read -r hub viewer <<<"$(ports_for_slot "$slot")"

hub_state=$(port_taken "$hub")
viewer_state=$(port_taken "$viewer")
verdict=$(slot_verdict "$hub" "$hub_state" "$viewer_state" "$(claimed_hub_port app/.env.local)")
if [ "$verdict" = taken ]; then
  echo "refusing to prepare $name: slot $slot's ports are in use and this worktree has not" >&2
  echo "recorded them, so another workspace holds them (hub $hub: $hub_state, viewer" >&2
  echo "$viewer: $viewer_state)." >&2
  echo >&2
  echo "A workspace's slot is derived from its name, so the two names clash every time and" >&2
  echo "neither hub would bind. Rename the workspace and let Orca run setup again." >&2
  exit 1
fi

echo "Preparing $name in $worktree"
if [ "$verdict" = ours ]; then
  echo "  slot $slot answers and this worktree recorded it: its own hub is still up"
fi

# Non-secret settings only, written before the install so that the session-start check
# (scripts/session-preflight.sh) can tell a worktree setup reached from one it never touched.
# TERMINUS_PASS is absent on purpose; see the header.
mkdir -p app
cat > app/.env.local <<EOF
# Written by scripts/worktree-setup.sh for the worktree "$name". Not secret:
# TERMINUS_PASS reaches the hub, the operator tools and the tests through the
# environment, from Orca's Local Vault, and is deliberately not stored here.
#
# The database named below is not made until a session asks for it:
#   bash scripts/worktree-setup.sh --database
# which also resets it to the seed when run again.
#
# Do not get that password by sourcing the primary checkout's app/.env.local.
# It also sets TERMINUS_DB=armature, a variable already in the environment wins
# over this file (app/lib/envLocal.ts, app/vitest.env.ts), and the suite would
# then run against the real database instead of this worktree's, drifting it
# from the seed. Where the environment lacks it, take the one variable:
#   TERMINUS_PASS=\$(grep ^TERMINUS_PASS= ~/Dev/armature/app/.env.local | cut -d= -f2-) npm test
TERMINUS_URL=${TERMINUS_URL:-http://localhost:6363}
TERMINUS_USER=${TERMINUS_USER:-admin}
TERMINUS_DB=$database
PORT=$hub
ARMATURE_HUB_URL=http://localhost:$hub
EOF

echo "  database $database (made on demand), hub $hub, viewer $viewer"

npm ci

# scripts/ is outside the npm workspace (the root package.json lists app and packages/* only)
# and keeps its own lockfile, so the install above does not reach it and load_schema.js could
# not resolve the terminusdb client. desktop/ is outside it too, but nothing here needs it.
(cd scripts && npm ci)

echo "Ready. Before the store is first needed: bash scripts/worktree-setup.sh --database"
