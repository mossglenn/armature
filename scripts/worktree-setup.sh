#!/bin/bash
# worktree-setup.sh
# Prepares a fresh Orca worktree of this repository: installs dependencies, gives
# the worktree its own store database and ports, seeds that database, and links
# the shared github-issues skill into it. With --archive it is the other end:
# the worktree's own database goes when the worktree does.
# Called by orca.yaml's scripts.setup (orca.dev/docs/model/orca-yaml); it is a
# repository file, not an inline heredoc, so that it can be read, reviewed and
# self-tested like any other script here.
#
# Usage:
#   bash scripts/worktree-setup.sh              # prepare the worktree named by the environment
#   bash scripts/worktree-setup.sh --archive    # drop this worktree's own database, before Orca
#                                               # removes the worktree; refuses every other name
#                                               # and never exits non-zero, since a failed archive
#                                               # hook blocks the removal outright
#   bash scripts/worktree-setup.sh --self-test  # check the guard, the naming, the ports, the
#                                               # clash and the shared skill's link; reaches no
#                                               # store, no worktree and no linker, the
#                                               # directories it makes are under mktemp and
#                                               # removed, and the one port it binds is ephemeral
#
# Environment variables:
#   ORCA_WORKTREE_PATH  - the new worktree (Orca sets it; defaults to this file's repository)
#   ORCA_ROOT_PATH      - the primary checkout (Orca sets it; defaults to git's common directory).
#                         Its name is the one name a workspace may not take; see "The worktree's
#                         name". ORCA_WORKSPACE_NAME is deliberately not read: it is the member
#                         repository's name in a task folder, the same in every such workspace
#   TERMINUS_URL        - the store (default: http://localhost:6363)
#   TERMINUS_USER       - the store's user (default: admin)
#   TERMINUS_PASS       - REQUIRED, and never written to disk: it comes from Orca's Local Vault,
#                         declared by name in Project Settings, resolved per host from the
#                         keychain. Every script under scripts/ defaults it to "admin", so an
#                         unresolved secret would silently try admin/admin; this script refuses.
#   ARMATURE_WT_SKIP_SEED - set to 1 to skip creating and seeding the database
#
# Why a database per worktree: the store keeps one commit graph per database, which is why the
# contract suite runs one file at a time (app/vitest.config.mts, fileParallelism). Two worktrees
# running that suite against one database would contend for the same transaction.
#
# Why the ports are probed: a slot is derived from the workspace's name, and forty slots cannot
# tell every name apart, so two workspaces can be sent to one pair of ports (GitHub issue #338).
# Setup refuses that slot rather than writing a hub port the hub cannot bind; the alternative,
# moving to the next free slot, was declined because it makes a worktree's ports depend on what
# happened to be listening when it was prepared (Amos, 2026-12-18).
#
# Why no password in app/.env.local: both loaders let a variable already present in the
# environment win (app/lib/envLocal.ts; app/vitest.env.ts, whose comment explains why), so the
# value Orca injects is used and the file carries only non-secret, per-worktree settings. This is
# the arrangement CI already runs under, where there is no .env.local at all.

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
# Which directory is the Orca workspace. Orca sets ORCA_WORKSPACE_NAME to the basename of the
# checkout it starts in. In a task folder — several repositories opened as one workspace — that
# checkout is the member repository's own directory, so the name is "armature" in every task
# folder of this repository, and a name shared between workspaces would put them on one database
# and one pair of ports. The workspace there is the task folder above the checkout, which Orca
# marks with .orca-task-folder.json. ORCA_WORKSPACE_NAME is therefore not read at all.
orca_workspace_dir() {
  local worktree=${1-} parent
  parent=$(dirname "$worktree")
  if [ -f "$parent/.orca-task-folder.json" ]; then
    printf '%s\n' "$parent"
  else
    printf '%s\n' "$worktree"
  fi
}

# The workspace directory's basename, with everything a database name will not take replaced.
# Refused when nothing is left, and when it is the name the repository's own directory gives:
# that is what a task folder collapses to, and it cannot tell two workspaces apart.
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
# The shared skill's link
# ---------------------------------------------------------------------------
# The github-issues skill is one copy, in armature-practice, linked into each checkout's
# .claude/skills/ and kept out of git through that checkout's info/exclude (CLAUDE.md, "Where
# this repo's instructions live"). A worktree shares the exclude but has no link of its own: the
# link is untracked, so a new worktree never carries it, and .worktreeinclude copies the files
# git ignores, which a symlink git never hears about is not. Without it a session here has no
# issue procedure and nothing tells it so (armature-practice GitHub issue #39).
SKILL_LINKER=$HOME/Dev/armature-practice/scripts/link-skill.sh

# Whether that linker is on this machine. A checkout without armature-practice is allowed, and
# then the imports and the close load nothing, so its absence is reported and nothing more.
skill_link_verdict() {
  if [ -f "${1-}" ]; then printf 'link\n'; else printf 'absent\n'; fi
}

# Links the skill into this worktree by its path: link-skill.sh reads the repository from the
# checkout's origin, an Orca worktree's directory being the workspace's name and not the
# repository's. Its refusals are its own to report, and none of them is a reason to leave a
# worktree unprepared, so a non-zero status is said out loud and carried on from.
link_shared_skill() {
  local worktree=${1-} linker=${2-$SKILL_LINKER}
  if [ "$(skill_link_verdict "$linker")" = absent ]; then
    echo "  no armature-practice clone at $linker, so the github-issues skill is not linked"
    return 0
  fi
  if ! bash "$linker" "$worktree"; then
    echo "  the github-issues skill was not linked; the lines above say why" >&2
  fi
}

# ---------------------------------------------------------------------------
# Teardown
# ---------------------------------------------------------------------------
# The database setup recorded in app/.env.local, which is the one to drop. Reading what setup
# wrote beats deriving the name again: a workspace renamed after setup derives a second name,
# while the database that exists is the one that was written. Empty when there is no such file
# or it names no database, which is a worktree setup never finished.
recorded_database() {
  local file=${1-}
  [ -f "$file" ] || return 0
  sed -n 's/^TERMINUS_DB=\([A-Za-z0-9_]*\)[[:space:]]*$/\1/p' "$file" | tail -n 1
}

# What teardown may do with a recorded name: a worktree's own database goes, anything else is
# refused by the guard above, and a worktree that recorded none has nothing to drop.
archive_verdict() {
  local db=${1-}
  if [ -z "$db" ]; then
    printf 'nothing\n'
  elif is_worktree_database "$db"; then
    printf 'drop\n'
  else
    printf 'refuse\n'
  fi
}

# Drops this worktree's database before Orca removes the worktree (orca.yaml's scripts.archive).
# Nothing here is a reason to keep a worktree: `orca worktree rm --run-hooks` lets a failed
# archive hook block the removal outright, which --force does not waive, so a store that is not
# running, a password that did not resolve, an install that never happened and a refused name are
# each reported with the command to finish the job by hand, and the status stays 0. What is lost
# is the seed, which load_schema.js --recreate and seed_data.js write again in under a minute.
archive() {
  local worktree=${1-} db verdict
  db=$(recorded_database "$worktree/app/.env.local")
  verdict=$(archive_verdict "$db")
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
    echo "TERMINUS_PASS did not resolve, so $db stays. Drop it with:"
    echo "  TERMINUS_DB=$db node scripts/load_schema.js --drop"
    return 0
  fi
  echo "Dropping $db, this worktree's own database"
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

  # One name per Orca workspace. The name the repository's own directory would give is
  # refused: it is what every task-folder workspace of this repository collapses to, so
  # taking it would put two workspaces on one database and one pair of ports.
  echo "  the name: one per workspace, never the repository's own"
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

  # Which directory is the workspace. Orca sets ORCA_WORKSPACE_NAME to the basename of the
  # checkout, which in a task folder is the member repository's own name, the same for every
  # such workspace; the workspace is the task folder holding it. Checked against real
  # directories, since the answer turns on a marker file. They are made under mktemp and
  # removed; nothing outside that temporary directory is touched.
  echo "  the workspace directory: a task folder's root, not the member checkout"
  tmp=$(mktemp -d)
  mkdir -p "$tmp/workspace-test/armature" "$tmp/oyster"
  printf '{}\n' > "$tmp/workspace-test/.orca-task-folder.json"
  check "a task folder member" "$(orca_workspace_dir "$tmp/workspace-test/armature")" "$tmp/workspace-test"
  check "a plain worktree" "$(orca_workspace_dir "$tmp/oyster")" "$tmp/oyster"
  check "the name it yields" \
    "$(workspace_name "$(orca_workspace_dir "$tmp/workspace-test/armature")" /Users/me/Dev/armature)" \
    workspace_test
  rm -rf "$tmp"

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

  # The shared skill. The linker belongs to another repository, which this machine may not have,
  # so the verdict is about that one file and nothing here runs it: a temporary file stands in
  # for the linker, and the same path answers "absent" once it is gone.
  echo "  the shared skill: linked when armature-practice is on this machine"
  tmpf=$(mktemp)
  check "a linker that is there" "$(skill_link_verdict "$tmpf")" link
  rm -f "$tmpf"
  check "a linker that is not" "$(skill_link_verdict "$tmpf")" absent
  check "no path at all" "$(skill_link_verdict "")" absent

  # Teardown. The name comes from the file setup wrote, and the verdict from the same guard the
  # recreate is held to; nothing here reaches a store.
  echo "  the recorded database: the name setup wrote, not one derived again"
  tmp=$(mktemp -d)
  printf 'TERMINUS_DB=armature_wt_oyster\nPORT=3250\n' > "$tmp/with"
  printf 'PORT=3250\n' > "$tmp/without"
  check "a file naming one" "$(recorded_database "$tmp/with")" armature_wt_oyster
  check "a file naming none" "$(recorded_database "$tmp/without")" ""
  check "no file at all" "$(recorded_database "$tmp/absent")" ""
  rm -rf "$tmp"

  echo "  teardown: a worktree's own database goes and nothing else does"
  check "armature_wt_oyster" "$(archive_verdict armature_wt_oyster)" drop
  check "armature" "$(archive_verdict armature)" refuse
  check "armature_test" "$(archive_verdict armature_test)" refuse
  check "<empty>" "$(archive_verdict "")" nothing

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

# The worktree being removed is this script's own checkout, since the hook runs the copy inside
# it. That location is read from this file rather than from ORCA_WORKTREE_PATH on purpose: in a
# task folder the variable has held the member checkout, but a workspace where it holds the
# folder's root instead would send the archive one directory up, where there is no
# app/.env.local, and it would report that there was nothing to drop and leave the database
# behind. The file's own path cannot be wrong.
if [ "${1-}" = "--archive" ]; then
  archive "$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
  exit 0
fi

# ---------------------------------------------------------------------------
# Prepare the worktree
# ---------------------------------------------------------------------------
worktree="${ORCA_WORKTREE_PATH:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"

# The repository this worktree is of, whose name a workspace's may not be. Orca sets
# ORCA_ROOT_PATH to the primary checkout; git's common directory gives the same answer when the
# worktree was made by hand, outside Orca.
repo_root="${ORCA_ROOT_PATH:-$(cd "$(git -C "$worktree" rev-parse --path-format=absolute --git-common-dir)/.." && pwd)}"

if ! name=$(workspace_name "$(orca_workspace_dir "$worktree")" "$repo_root"); then
  echo "refusing to prepare $worktree: it gives no name of its own to a database and ports," >&2
  echo "only \"$(basename "$repo_root")\", which every workspace of this repository would share." >&2
  echo "Rename the workspace, or open it outside a task folder." >&2
  exit 1
fi

: "${TERMINUS_PASS:?TERMINUS_PASS did not resolve. Declare it in Orca: Project Settings -> Secrets, bound to the Local Vault, then press Check.}"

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

# Before the install, which the link needs nothing from: an install that fails then still leaves
# a worktree whose sessions have the issue procedure.
link_shared_skill "$worktree"

npm ci

# scripts/ is outside the npm workspace (the root package.json lists app and packages/* only)
# and keeps its own lockfile, so the install above does not reach it and load_schema.js could
# not resolve the terminusdb client. desktop/ is outside it too, but nothing here needs it.
(cd scripts && npm ci)

# Non-secret settings only. TERMINUS_PASS is absent on purpose; see the header.
cat > app/.env.local <<EOF
# Written by scripts/worktree-setup.sh for the worktree "$name". Not secret:
# TERMINUS_PASS reaches the hub, the operator tools and the tests through the
# environment, from Orca's Local Vault, and is deliberately not stored here.
#
# Do not get that password by sourcing the primary checkout's app/.env.local.
# It also sets TERMINUS_DB=armature, a variable already in the environment wins
# over this file (app/lib/envLocal.ts, app/vitest.env.ts), and the suite would
# then run against the real database instead of this worktree's, drifting it
# from the seed. Take the one variable:
#   TERMINUS_PASS=\$(grep ^TERMINUS_PASS= ~/Dev/armature/app/.env.local | cut -d= -f2-) npm test
# In an Orca terminal nothing is needed: Orca injects it. An agent chat does
# not get it, so it needs the line above.
TERMINUS_URL=${TERMINUS_URL:-http://localhost:6363}
TERMINUS_USER=${TERMINUS_USER:-admin}
TERMINUS_DB=$database
PORT=$hub
ARMATURE_HUB_URL=http://localhost:$hub
EOF

echo "  database $database, hub $hub, viewer $viewer"

if [ "${ARMATURE_WT_SKIP_SEED-}" = "1" ]; then
  echo "  ARMATURE_WT_SKIP_SEED=1, so the database is neither created nor seeded"
  exit 0
fi

export TERMINUS_DB="$database"
if ! is_worktree_database "$TERMINUS_DB"; then
  echo "refusing to recreate ${TERMINUS_DB:-<empty>}: only a worktree's own armature_wt_<name> database may be recreated" >&2
  exit 1
fi

node scripts/load_schema.js --recreate
node scripts/seed_data.js
echo "Ready. The suite reads app/.env.local; the password comes from the environment."
