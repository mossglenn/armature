# ADR-0091: Rules the Store Cannot Hold Are the Hub's

> **In brief.** This record answers one question: when Armature has a rule about what the design may
> hold, who checks it? The database checks what it is able to: that each field holds the right kind of
> value, that required fields are there, and that a record another one names exists. Everything else,
> such as "a question still in draft may not be cleared for use in a test", is checked by the hub on
> every change, whichever tool sends it. A change that breaks a rule is refused whole, and the refusal
> lists every rule it breaks, so it can be put right in one go. Armature has worked this way from the
> start, and many records rely on it, but the only record that said so (ADR-0006) was replaced over
> another matter. This one gives the principle a place of its own and decides nothing new. Accepted on 12 December 2026; it holds as built.
> (ADR stands for Architecture Decision Record.)

## Status

Accepted (2026-12-12, Amos), as proposed the same day at his request after the review of 2026-12-08
(finding G1-21). No schema change, route or client revision: it restates what is built, as ADR-0087
to ADR-0089 do.

It **annotates ADR-0006**, which is superseded by ADR-0013 and stays so. ADR-0014, ADR-0016,
ADR-0017, ADR-0018, ADR-0019, ADR-0020, ADR-0022 and ADR-0029 cite ADR-0006 for this principle and
are read as citing this record. They are not edited one by one: the note on ADR-0006 says it for all.

## Context

ADR-0006 decided one rule and stated a principle. The rule, that a question and an activity each
name at least one objective, was given to the application programming interface (API) because the
store, TerminusDB, could not hold it. The principle was that any rule the store cannot express is the
API's to check. In February 2026 the store turned out to hold minimum counts after all, ADR-0013 moved
the rule into the schema, and ADR-0006 was superseded. The principle went on being used: eight
records cite it, the invariants engine is built on it, and since October a note on ADR-0006 has said
that no live record carries it.

Two facts about the store set the line. It checks that a referenced document exists and not what class
it is (platform check L). It cannot express a rule that depends on another document or on another
field's value.

## Decision

The rule in force, as the records rely on it and the hub builds it.

1. **The store checks what its schema can express**, and the schema says it there: field types,
   required fields, enum values, minimum counts (`@min_cardinality`, ADR-0013), the identity a key
   gives a record (ADR-0016, ADR-0024), and that a referenced document exists. A rule that the schema
   can express is written in the schema.

2. **The hub checks the rest, on every write, whichever route or tool sends it.** There are three places:

   | Where | What | Refusal |
   |---|---|---|
   | The request schemas generated from `schema.json` | The shape: known fields, types, required fields, minimum counts | 400, before the store is asked |
   | The write pipeline (`write.ts`) | Rules about the request itself: a class kept on `main` written elsewhere (constraints 21, 23, 27, 34), an id held by another class (constraint 12) | 400; 409 `type_conflict` |
   | The invariants engine (`app/lib/api/invariants/`) | Every other numbered constraint: the class of a referenced document, and the conditional and cross-document rules | 422 `invariant_violation` |

3. **The engine reports every violation at once.** It checks the whole request against the branch as
   the write would leave it, and the 422 carries one entry per violation, with a stable code, the
   record and the field. Nothing is written when one rule is broken.

4. **A merge is checked as a write is.** The merged state is made on a transient branch and the engine
   runs over all of it; if it breaks a rule the target is unchanged (ADR-0025 decision 5; ADR-0089 for
   the order of a merge's refusals).

5. **Each rule is numbered, documented and tested.** It has a number in `.claude/CLAUDE.md` and
   `docs/api.md`, a place named in `invariants/index.ts`, a sentence in the `@documentation` of the field
   it governs, and a test of it failing and passing. The schema comment says that the API enforces it,
   so that no reader takes it for the store's.

6. **A rule may move into the store when the store learns it**, after a platform check has shown that
   it does. ADR-0013 is the case. The generated request schemas follow the schema, so a client sees the
   same 400 as before.

7. **What skips the engine is named and bounded.** An operator's `put --unchecked` leaves out the
   engine and nothing else, and its commit says so (ADR-0062 decision 5). A workspace hub's clone,
   bring-in and snapshots write documents that their own remote already checked (ADR-0062, notes of
   2026-11-01 and 2026-11-02). No route offers a way to skip a rule, and a test reads the API's modules
   for it.

A value that can be worked out is not a rule to keep true: it is computed when someone asks and never
stored (ADR-0056). Whether a design is a *good* one is not the hub's to refuse either: that is a check
a plugin runs and an instance may require (ADR-0070).

## Where the records and the code differed

1. **ADR-0006 and the records citing it say "the API enforces it" as if in one place.** It is three
   (decision 2), and the status code tells a client which: 400 for the request's own form, 422 for the
   design's rules.
2. **`invariants/index.ts` cites ADR-0006 in its header.** It is to cite this record at the next
   change to that file; the header's list is otherwise right.

## Alternatives considered

- **Leave the principle to the context file and the code.** It is there already, and it is how the work
  was done for ten months. But a context file says what to do and not why, and eight records cite a
  superseded one for their reason.
- **Reinstate ADR-0006.** Its decision is replaced and its title names the minimum counts. A status of
  "superseded, except its principle" is what the notes say today, and is what the review found unclear.
- **Check every rule in both places.** The shape is checked twice on purpose, for a better message. The
  rest cannot be, since the store has no way to say them.

## Verification

No new check was needed: the behavior is built and tested. Each numbered constraint has a
failing and a passing test in the contract suite (`write.test.ts` and the suites named for each
record); `operator.test.ts` covers `put --unchecked`, and a test reads every module under
`app/lib/api/` for the skip. Platform check **L** (`scripts/platform_checks.js`) is the store behavior
relied on.

## Consequences

- The principle can be cited by number. A new rule's record cites this one and says which of the three
  places holds it.
- ADR-0006 keeps its text and its status; the older citations resolve through its note.
- The hub is the only way in for a tool, since a direct write to the store would meet decision 1's
  rules and none of decision 2's. The operator's `check` finds what such a write broke (ADR-0062).
- No code changes. The header in `invariants/index.ts` is owed one line (item 2).

## Related

- ADR-0006, the decision whose principle this keeps; ADR-0013, the rule that moved into the store
- ADR-0024, the write pipeline; ADR-0025 decision 5 and ADR-0089, merges; ADR-0062, the operator's tools
- ADR-0056, derived values; ADR-0070, checks that are not the hub's rules
- `app/lib/api/invariants/index.ts`; `docs/api.md`, the constraints' codes
