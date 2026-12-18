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
#   bash scripts/worktree-setup.sh --self-test  # check the guard alone; touches nothing
#
# Environment variables:
#   ORCA_WORKTREE_PATH  - the new worktree (Orca sets it; defaults to this file's repository)
#   ORCA_WORKSPACE_NAME - the worktree's directory basename, which names its database and ports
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

self_test() {
  local fails=0 label db expected got
  echo "worktree-setup.sh --self-test: only armature_wt_<name> may be recreated"
  while IFS='|' read -r db expected; do
    [ -n "$db$expected" ] || continue
    if is_worktree_database "$db"; then got=allow; else got=refuse; fi
    if [ "$got" = "$expected" ]; then
      printf '  ok    %-24s %s\n' "${db:-<empty>}" "$got"
    else
      printf '  FAIL  %-24s %s, expected %s\n' "${db:-<empty>}" "$got" "$expected"
      fails=$((fails + 1))
    fi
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
  if [ "$fails" -ne 0 ]; then
    echo "FAIL  $fails case(s) wrong"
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
name="${ORCA_WORKSPACE_NAME:-$(basename "$worktree")}"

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
database="armature_wt_$(printf '%s' "$name" | tr -c 'A-Za-z0-9' '_')"
slot=$((($(printf '%s' "$name" | cksum | cut -d' ' -f1) % 40) + 1))
hub=$((3100 + slot * 10))
viewer=$((3000 + slot * 10))

# Non-secret settings only. TERMINUS_PASS is absent on purpose; see the header.
cat > app/.env.local <<EOF
# Written by scripts/worktree-setup.sh for the worktree "$name". Not secret:
# TERMINUS_PASS reaches the hub, the operator tools and the tests through the
# environment, from Orca's Local Vault, and is deliberately not stored here.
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
