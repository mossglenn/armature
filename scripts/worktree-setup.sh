#!/bin/bash
# worktree-setup.sh
# Prepares a fresh Orca worktree of this repository: installs dependencies, gives
# the worktree its own store database and ports, and seeds that database.
# Called by orca.yaml's scripts.setup (orca.dev/docs/model/orca-yaml); it is a
# repository file, not an inline heredoc, so that it can be read, reviewed and
# self-tested like any other script here.
#
# Usage:
#   bash scripts/worktree-setup.sh              # prepare the worktree named by the environment
#   bash scripts/worktree-setup.sh --self-test  # check the guard and the naming; reaches no
#                                               # store and no worktree, and the directories it
#                                               # makes are under mktemp and removed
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
  local db expected got dir repo tmp dupes s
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
echo "Preparing $name in $worktree"

npm ci

# scripts/ is outside the npm workspace (the root package.json lists app and packages/* only)
# and keeps its own lockfile, so the install above does not reach it and load_schema.js could
# not resolve the terminusdb client. desktop/ is outside it too, but nothing here needs it.
(cd scripts && npm ci)

# The database is named for the worktree; the ports are derived from the same name, so they are
# stable across rebuilds and need no shared allocator. Orca does not reserve ports per worktree
# (orca.dev/docs/model/orca-yaml), and `orca ports` reports what is actually listening.
database="armature_wt_$name"
slot=$((($(printf '%s' "$name" | cksum | cut -d' ' -f1) % 40) + 1))
read -r hub viewer <<<"$(ports_for_slot "$slot")"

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
