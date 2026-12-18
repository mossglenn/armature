# Ledger: decision tracking for Armature

*Status (2026-12-17): a stub. Ledger's plan moved on 2026-12-17 to its own repository, [`mossglenn/armature-ledger`](https://github.com/mossglenn/armature-ledger) (private), as its `docs/plan.md` (GitHub issue #3 there; here GitHub issue #313), where Ledger's development and issues are managed. That plan keeps this file's section numbers, so a record here that cites `docs/ledger-plan.md` §n means the section of that number there. The plan as it stood here, whole, is [this file at `e40fde6`](https://github.com/mossglenn/armature/blob/e40fde612e11b46d9a49a09ffbc1622667268e88/docs/ledger-plan.md); its drafts are in this file's history (`git log -- docs/ledger-plan.md`). This file keeps what Armature needs: what Ledger is, and §11, what it asks of this repository, which ADR-0083 and ADR-0086 cite.*

Abbreviations: LEED (Learning Engineering Evidence and Decision, the MIT tracker), ADR (Architecture Decision Record).

---

## 1. What Ledger is

Ledger is a LEED tracker kept in Armature: the decisions of one design project, each a record that can be linked to what it is about, what it rests on and what it changed, and that a team returns to. Its three jobs are the three benefits Totino & Kessler (2024) give the tracker: record a decision at the moment it is made, revisit it when there is a reason to look again, and share the log as a table. Its record is a `DesignDecision` in a `DecisionLog` (ADR-0093, proposed). It is a client of the hub, built in its own repository.

---

## 11. What Armature's repository is asked for

The earlier drafts of this section proposed a `DesignDecision` class once fifty decisions existed as notes; ADR-0083 and ADR-0086 cite it for that. ADR-0093 took the class up directly, and each of Ledger's asks is now an issue in the repository that would build it. Those asked of this one:

| Ask | Where it is |
|---|---|
| ADR-0093 accepted and built: both classes, decision 6's rules, what decision 9 lists; and the hub read of where decisions stand (decision 3), with `standing`'s vectors as its contract tests | GitHub issue #314 |
| The desktop program routing `armature://decide` to a paired tool | GitHub issue #176 |
| `ExternalSystem` values once a second client names its system; LEED rows stay on `Other` until then | GitHub issue #315 |

Its asks of the MCP server and of Lint are in its own §11. The documents in Armature that described Ledger or a decision in a form 14 and 15 December ended, which `docs/ledger-and-adr-0093-review-2026-12-15.md` §6 lists, were brought into line on 2026-12-15 (PR #258).

**What Ledger builds against meanwhile.** Armature's own development waits for TerminusDB 12.1.0. Ledger is built against a hub from this repository's spike branch `spike/adr-0093-design-decision`, with its own database and port (Amos, 2026-12-15). The class goes onto `main` on its own, after the authors have seen the demonstration and before the breaking release.
