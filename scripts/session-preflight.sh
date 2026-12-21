#!/bin/bash
# session-preflight.sh
# The session-start check: run by Claude Code as a SessionStart hook (.claude/settings.json),
# before the session's first prompt, it says whether this checkout has what a session here
# expects, and tells the session to report anything missing in the start's report.
#
# Every failure it looks for has happened, and each was silent: a session started a level above
# the checkout loaded none of the repository's instructions; the outside import of the shared
# practice was never approved, so practice.md was dropped without a word; a worktree had no
# github-issues skill and no setup, so it had no issue procedure, no app/.env.local and a CodeGraph
# index of 4 KB (armature-practice's tooling.md, § Claude Code and § Orca). A session cannot tell
# a rule it never loaded from one that does not exist, so the check is made outside it, from the
# files themselves, and its answer is put in front of it.
#
# It reads files only: no network, no store, no git fetch, so it costs a fraction of a second and
# works offline. It never fails the session: whatever goes wrong inside it, it exits 0.
#
# Usage:
#   bash scripts/session-preflight.sh              # the hook: JSON for Claude Code on stdout
#   bash scripts/session-preflight.sh --text       # the same findings as plain lines
#   bash scripts/session-preflight.sh --self-test  # every check against temporary checkouts and a
#                                                  # temporary home; nothing outside mktemp touched

set -uo pipefail

# The findings for one checkout, one per line: "missing <what>" for something a session here
# would silently lack, "note <what>" for something to know. Nothing is printed when all is well.
#   $1  the checkout (this script's own, in the hook)
#   $2  the home directory to look in (the real one, in the hook)
findings() {
  local project=${1-} home=${2-} git_dir common_dir main branch
  local practice="$home/Dev/armature-practice/claude/practice.md"

  # The shared practice, imported by CLAUDE.md from outside the repository.
  if [ ! -f "$practice" ]; then
    echo "missing ~/Dev/armature-practice is not on this machine, so practice.md and the close load nothing (CLAUDE.md, \"Where this repo's instructions live\")"
  fi

  # The import's approval, which Claude Code keeps per project folder in ~/.claude.json. A
  # worktree has no entry of its own and is covered by its main checkout's (tooling.md, § Claude
  # Code), so either is enough.
  if git_dir=$(git -C "$project" rev-parse --path-format=absolute --git-dir 2>/dev/null) &&
     common_dir=$(git -C "$project" rev-parse --path-format=absolute --git-common-dir 2>/dev/null); then
    main=$(dirname "$common_dir")
  else
    git_dir="" common_dir="" main=$project
  fi
  if [ -f "$practice" ]; then
    case "$(import_approval "$home/.claude.json" "$project" "$main")" in
      approved) ;;
      unreadable) echo "note ~/.claude.json could not be read, so whether practice.md's import is approved is not known; ask the session to quote a line only practice.md holds" ;;
      *) echo "missing practice.md's import is not approved for this folder or for $main, so Claude Code drops it without a word; tooling.md, § Claude Code, has the check and the fix" ;;
    esac
  fi

  # The github-issues skill: one personal link, or a project one from before 2026-12-21.
  if [ ! -f "$home/.claude/skills/github-issues/SKILL.md" ] &&
     [ ! -f "$project/.claude/skills/github-issues/SKILL.md" ]; then
    echo "missing the github-issues skill, so this session has no issue procedure: run ~/Dev/armature-practice/scripts/link-skill.sh"
  fi

  # A linked worktree, which is every Orca workspace, starts with only what git tracks; setup
  # (orca.yaml, scripts/worktree-setup.sh) adds the rest.
  if [ -n "$git_dir" ] && [ "$git_dir" != "$common_dir" ]; then
    if [ ! -f "$project/app/.env.local" ]; then
      echo "missing setup has not run in this worktree (no app/.env.local): run bash scripts/worktree-setup.sh, or check Orca's Project Settings -> Worktree hooks"
    elif [ ! -d "$project/node_modules" ] || [ ! -d "$project/scripts/node_modules" ]; then
      echo "missing setup's install did not finish (no node_modules): run bash scripts/worktree-setup.sh again"
    fi
    if [ ! -f "$project/.codegraph/codegraph.db" ]; then
      echo "missing no CodeGraph index in this worktree, so codegraph_explore has nothing to search: .worktreeinclude carries it from the primary checkout at creation"
    fi
    echo "note this worktree's store database is made on demand: bash scripts/worktree-setup.sh --database before the contract suite, the hub or the operator tools"
  fi

  # The branch. Orca names a new workspace's branch for the workspace; the practice names it for
  # the unit of work, before the first edit (practice.md, Branches item 1).
  branch=$(git -C "$project" symbolic-ref --quiet --short HEAD 2>/dev/null || echo "")
  if [ -z "$branch" ]; then
    echo "note HEAD is detached; branch before the first edit"
  elif [ "$branch" != main ] && ! branch_named_for_work "$branch"; then
    echo "note the branch \"$branch\" is not named for its work (phase-<n>/<topic>, spike/adr-<nnnn>-<topic>, docs/<topic>): once the work is chosen, rename it with git branch -m before the first edit"
  fi
}

# Whether a branch follows CLAUDE.md's naming (Branches and commits).
branch_named_for_work() {
  case "${1-}" in
    phase-[0-9]*/?*|spike/adr-[0-9][0-9][0-9][0-9]-?*|docs/?*) return 0 ;;
    *) return 1 ;;
  esac
}

# "approved" when ~/.claude.json records the outside imports as approved for either folder,
# "unreadable" when the file cannot be parsed, anything else otherwise.
import_approval() {
  local file=${1-} a=${2-} b=${3-}
  [ -f "$file" ] || { echo absent; return 0; }
  command -v python3 >/dev/null 2>&1 || { echo unreadable; return 0; }
  python3 -I - "$file" "$a" "$b" <<'PY' 2>/dev/null || echo unreadable
import json, sys
path, *folders = sys.argv[1:]
try:
    projects = json.load(open(path)).get("projects", {})
except Exception:
    print("unreadable"); sys.exit(0)
ok = any(projects.get(f, {}).get("hasClaudeMdExternalIncludesApproved") is True for f in folders)
print("approved" if ok else "not-approved")
PY
}

# The findings as the text the session reads.
report() {
  local lines=${1-} missing
  missing=$(printf '%s\n' "$lines" | grep -c '^missing ' || true)
  echo "Session-start check (scripts/session-preflight.sh, run by .claude/settings.json):"
  if [ "$missing" -eq 0 ]; then
    echo "- everything a session here expects is present: the shared practice, its approval, the github-issues skill, and in a worktree its setup and CodeGraph index"
  fi
  printf '%s\n' "$lines" | sed -n 's/^missing \(.*\)/- MISSING: \1/p; s/^note \(.*\)/- \1/p'
  if [ "$missing" -gt 0 ]; then
    echo "Report each MISSING line in the start's report, before anything else: each is something this session would otherwise lack without knowing it."
  fi
}

self_test_fails=0
check() {
  local label=$1 got=$2 expected=$3
  if [ "$got" = "$expected" ]; then
    printf '  ok    %-34s %s\n' "$label" "$got"
  else
    printf '  FAIL  %-34s %s, expected %s\n' "$label" "$got" "$expected"
    self_test_fails=$((self_test_fails + 1))
  fi
}

# Whether the findings for a checkout include a line starting with the given text.
has() {
  if printf '%s\n' "$1" | grep -q "^$2"; then echo yes; else echo no; fi
}

self_test() {
  local tmp home main wt out
  echo "session-preflight.sh --self-test"
  tmp=$(mktemp -d)
  home="$tmp/home"
  main="$tmp/Dev/armature"
  wt="$tmp/orca/workspaces/armature/oyster"
  mkdir -p "$home/Dev/armature-practice/claude" "$home/.claude/skills/github-issues" "$main"
  printf 'practice\n' > "$home/Dev/armature-practice/claude/practice.md"
  printf 'skill\n' > "$home/.claude/skills/github-issues/SKILL.md"
  git -C "$main" init -q -b main
  git -C "$main" -c user.name=t -c user.email=t@t commit -q --allow-empty -m init
  git -C "$main" worktree add -q -b mossglenn/oyster "$wt"
  main=$(cd "$main" && pwd -P); wt=$(cd "$wt" && pwd -P)
  python3 -I -c 'import json,sys; json.dump({"projects":{sys.argv[2]:{"hasClaudeMdExternalIncludesApproved":True}}},open(sys.argv[1],"w"))' \
    "$home/.claude.json" "$main"

  echo "  the primary checkout, everything present"
  out=$(findings "$main" "$home")
  check "nothing missing" "$(has "$out" missing)" no
  check "no branch note on main" "$(has "$out" 'note the branch')" no

  echo "  a fresh worktree: setup's work and the branch's name"
  out=$(findings "$wt" "$home")
  check "approval found through main" "$(has "$out" 'missing practice.md')" no
  check "setup not run" "$(has "$out" 'missing setup has not run')" yes
  check "no CodeGraph index" "$(has "$out" 'missing no CodeGraph')" yes
  check "the database note" "$(has "$out" 'note this worktree')" yes
  check "Orca's branch name noted" "$(has "$out" 'note the branch')" yes

  echo "  the same worktree once setup has run and the branch is renamed"
  mkdir -p "$wt/app" "$wt/node_modules" "$wt/scripts/node_modules" "$wt/.codegraph"
  : > "$wt/app/.env.local"; : > "$wt/.codegraph/codegraph.db"
  git -C "$wt" branch -q -m phase-8/orca-plain-worktrees
  out=$(findings "$wt" "$home")
  check "nothing missing" "$(has "$out" missing)" no
  check "no branch note" "$(has "$out" 'note the branch')" no
  rm -rf "$wt/node_modules"
  check "an unfinished install" "$(has "$(findings "$wt" "$home")" "missing setup's install")" yes

  echo "  what a home directory can lack"
  rm "$home/.claude/skills/github-issues/SKILL.md"
  check "no skill" "$(has "$(findings "$main" "$home")" 'missing the github-issues skill')" yes
  mkdir -p "$main/.claude/skills/github-issues"; : > "$main/.claude/skills/github-issues/SKILL.md"
  check "a project skill counts" "$(has "$(findings "$main" "$home")" 'missing the github-issues')" no
  printf '{"projects":{}}' > "$home/.claude.json"
  check "no approval" "$(has "$(findings "$main" "$home")" 'missing practice.md')" yes
  printf 'not json' > "$home/.claude.json"
  check "an unreadable ~/.claude.json" "$(has "$(findings "$main" "$home")" 'note ~/.claude.json')" yes
  rm "$home/Dev/armature-practice/claude/practice.md"
  out=$(findings "$main" "$home")
  check "no armature-practice" "$(has "$out" 'missing ~/Dev/armature-practice')" yes
  check "then no approval line" "$(has "$out" 'missing practice.md')" no

  echo "  branch names"
  for b in phase-8/x spike/adr-0094-y docs/z; do
    check "$b" "$(branch_named_for_work "$b" && echo named || echo unnamed)" named
  done
  for b in mossglenn/oyster oyster phase-8 spike/x docs/; do
    check "$b" "$(branch_named_for_work "$b" && echo named || echo unnamed)" unnamed
  done

  echo "  the report"
  check "a MISSING line and the instruction" \
    "$(report "missing x" | grep -c -e '- MISSING: x' -e '^Report each MISSING')" 2
  check "all present, no instruction" "$(report "" | grep -c '^Report each MISSING')" 0

  git -C "$tmp/Dev/armature" worktree remove --force "$wt" 2>/dev/null || true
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

project=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
lines=$(findings "$project" "$HOME" 2>/dev/null || true)
text=$(report "$lines")

if [ "${1-}" = "--text" ]; then
  printf '%s\n' "$text"
  exit 0
fi

# The hook's answer: the findings into the session's context, and a one-line message to the
# person only when something is missing. Without python3 to encode the JSON, plain text on
# stdout, which Claude Code also adds to a SessionStart's context.
if command -v python3 >/dev/null 2>&1; then
  python3 -I - "$text" <<'PY' || printf '%s\n' "$text"
import json, sys
text = sys.argv[1]
missing = sum(1 for line in text.splitlines() if line.startswith("- MISSING: "))
out = {"hookSpecificOutput": {"hookEventName": "SessionStart", "additionalContext": text}}
if missing:
    out["systemMessage"] = f"Session-start check: {missing} missing; the session will report them."
print(json.dumps(out))
PY
else
  printf '%s\n' "$text"
fi
exit 0
