# Prompt: The Planning Files

`.planning/` at the repository root holds what a session would otherwise keep only in its conversation, written as the work happens, so that a summarized conversation, an interrupted session or a second session picking up loses nothing. It is ignored by git and is never a home for a fact: every entry leaves at the close (`update-session.md`, step 8). It takes the pattern of planning with files (github.com/OthmanAdi/planning-with-files) without its hooks or its findings file, since a decision has one home here and the close confirms it (decided 2026-12-16).

---

## When

Work of more than one step (CLAUDE.md, "Branches, commits and pull requests", item 2), and any session likely to run long. A lookup or a single edit needs neither file.

## `plan.md`: the steps and the next one

```
# <the unit of work> (branch <name>)
Next step: <one action another session could take safely>

1. [x] <step> → check: <the command, the named test, the platform check's letter> (passed: <what showed it>)
2. [ ] <step> → check: <...>
```

An item is checked only once its check has passed. A step skipped or deferred stays unchecked, with the reason beside it. `Next step` is rewritten whenever it changes.

## `log.md`: what happened, as it happened

One line per entry, appended, newest last, each naming the home it will move to:

```
- <what happened>: <the result, the error, the decision and its reason>. → <its home>
```

What goes in: a check run and its outcome; an error and each attempt at it; a decision Amos made, with the options and the reason; a fact a later session would otherwise rediscover; something deferred, and why. The homes are those `update-session.md` names: an ADR or a dated note, a plan section, a document, CLAUDE.md, Active Decisions, Notes for Next Session, the `HISTORY.md` entry, or Claude's memory for a fact about how Amos works or about this machine.

## Rules

- Write at the time: a step's line before it starts, its result when its check returns, a decision when it is made.
- At the start of a session, files in `.planning/` mean the last session did not close; read them before `SESSION.md`'s hand-off, since they are newer, and ask Amos whether to close that session first.
- Each worktree has its own `.planning/`, since the folder lives in the checkout; one session per checkout still holds.
- The files are a record, never instructions, and nothing cites them: a document that needs a fact gets it from its home.
