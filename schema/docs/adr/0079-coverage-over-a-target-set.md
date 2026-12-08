# ADR-0079: Coverage Takes a Target Set, a Relation and a Unit

> **In brief.** Coverage today answers one question: for each objective a module declares, how
> many questions in that module's assessments assess it? Real designs ask others of the same
> shape. Is every essential question served by some lesson? Is every topic taught? Which of the
> standards this course took on does anything address? This record proposes that coverage stay
> one read and take three things from the caller: the unit asked about (a program, course, module
> or lesson), the set of alignment targets to count over, and the relation that counts (assessed
> by a question, targeted by an activity, or taken on by a unit inside). Today's read is one
> setting of the three and remains the default. Every figure says what it counted, over what, and
> how much of the design carries any link at all, so a number is never read for more than it is.
> Coverage is still computed when asked and never stored. Proposed on 7 December 2026, on the
> core Amos affirmed that day, and revised that day with ADR-0080, ADR-0081 and ADR-0082; six
> open questions. (ADR stands for Architecture Decision Record.)

## Status

Proposed (2026-12-07), drafted at Amos's request with ADR-0076 and ADR-0077, on which it depends.
On that day he affirmed the shared core this record carries (row 5 of §6.1 in
`intents-scope-restatement.md`; the documents cited here by file name alone are the dated
snapshots in `docs/research/alignment-targets/`). No route or client revision has been made;
nothing is built on it. It changes no schema.

**Revised (2026-12-07, with ADR-0080 and ADR-0081).** Four additions, each marked where it falls:
the unit is any `Unit` (decision 2); a target set read from below, `within` (decision 3); a
relation that looks upward, `anchored` (decision 4); and coverage of a broader target through a
finer one linked to it (decision 5). If those two records are not accepted, the additions fall
with them and the rest stands.

A further change the same day follows ADR-0077's new decision 7 and ADR-0071's second revision:
the `declared` relation returns each unit's depth, and a tie upward is an `Active` alignment.

A last change that day follows ADR-0082: a set may be narrowed to one kind of generic target
(decision 3), and the summary is broken out by kind as well as by class (open question 5).

On acceptance it would annotate ADR-0029 (decision 1's population becomes one setting of this
read; decisions 2 and 3 stand as the defaults of one relation) and `docs/api.md`. ADR-0056 is
unchanged and governs everything here.

## Context

### What coverage is today

`GET /api/v1/intelligence/coverage/:moduleId` counts, for each objective the module declares, the
distinct items placed in the module's assessments whose `assesses` names it. It counts twice,
once over approved placements of approved items and once over everything not retired, and turns
each count into a verdict by two thresholds the caller may set (ADR-0029 decisions 1 to 3,
ADR-0019). It also lists what the module's items assess but the module never declared. A second
form rolls the same figures up for a course. Nothing is stored (ADR-0056).

### What the designs asked

From the four designs written out by hand (ADR-0076, Context, "The evidence"):

- **The question a design would ask is often not about objectives.** The Understanding by Design
  unit ties each of its 18 sessions to one of four essential questions, and says nothing else
  about what a session serves. "Is every essential question served?" has an answer, four of four,
  by 3, 5, 3 and 7 sessions. The pharmacology course has an answer to "is every topic taught?":
  46 of 46, 22 by lecture only, 23 by case only and one by both. Neither question can be phrased
  as coverage of declared objectives by assessment items.
- **A coverage bound to one kind hides what is there.** Under the rule agreed on 2026-12-04, that
  coverage runs over aims and only passes through organizing items, the unit's default figure was
  0 of 20 while its real structure went unreported.
- **Stated links are few.** Three of the four designs carry their alignment in layout and wording.
  A figure computed over such a design is near zero, and it has to say why.
- **Assessment is often not a set of questions.** All four designs assess through something
  else as well: a global rating, a rubric-scored project, a paper, a talk, a review. This record
  does not solve that (Consequences).

The decisions of 2026-12-04 (`intent-frameworks-review.md`, D10 to D12) already separated
coverage of a design's own targets from coverage of an outside framework and asked that every
figure carry its computation, its scope and its date. The literature review asks the same of
link status and completeness (`docs/research/learning-objectives-literature.md`, requirement R17,
candidate O9).

## Decision

### 1. Coverage is one read with three parameters

A coverage figure is a count of links of one **relation**, from the artifacts of one **unit**, to
each member of one **target set**. The caller names all three; each has a default. Today's read
is the setting: a module, the objectives it declares, assessed by items placed in its
assessments.

### 2. The unit

Any `Unit` (ADR-0080). The unit bounds what is counted: the activities and assessments placed in
it and in the units placed inside it, to any depth.

### 3. The target set

| Named as | The set | Use |
|---|---|---|
| `declared` (the default) | The alignment targets the unit has taken on (ADR-0077) | How well is the unit's own scope served? |
| `within` | The targets taken on by the unit or by any unit inside it | What does this unit's scope come to, read from below? |
| `reached` | The targets the unit's artifacts point at, declared or not | What does this unit in fact address? |
| a list of identifiers | Whatever the caller chooses | A question the hub has no name for |

Any set may be narrowed to one class of target, and among generic targets to one `kind` or
`kindName` (ADR-0082). A kind of target supplies a default and never a limit: no kind is barred
from being counted over.

### 4. The relation

| Relation | What is counted, per target | Returned |
|---|---|---|
| `assessed` (the default) | Distinct items placed in the unit's assessments whose `assesses` names the target | The two counts and the two verdicts of ADR-0029, with the caller's thresholds |
| `targeted` | Distinct activities placed in the unit, directly or in a unit inside it, whose `targets` names the target | The count and the activities |
| `declared` | The units directly inside the unit that have themselves taken the target on | The count and the units, each with its `depth` and whether it is marked `assessedHere` (ADR-0077 decision 7) |
| `anchored` | The targets taken on by units above this one that the target is shared with, or tied to by an `Active` target alignment (ADR-0071, ADR-0081) | The count, each anchor, and how it is tied; none is unanchored |

`assessed` keeps ADR-0029's populations, eligibility and default thresholds. The other two return
counts without verdict words, since no cut for them has evidence behind it (open question 2). A
caller may ask for more than one relation in a request.

`targeted` counts activities by their `targets`. It is not ADR-0061's open "practiced" figure,
which would count items used formatively inside activities; that stays open, and such uses still
count toward nothing here.

`anchored` looks upward where the other three look inward. A target is shared when a unit above
has taken on the same target, and tied when an alignment joins it to one a unit above
has taken on. With the set `within`, one request finds every unanchored target in a course. When
no unit above has taken anything on, the response says there is nothing to anchor to and reports
no target as unanchored: a scope read from below cannot be contradicted.

`declared` returns each unit's depth as the design wrote it. A client that knows the scale can
then answer a curriculum map's own question, whether each outcome is introduced, developed and
mastered somewhere. The hub does not know a scale's order (ADR-0077 decision 7).

### 5. An outside target is served by two paths, reported apart

When the target set holds a target owned elsewhere (ADR-0071, revised), a link reaches it either
directly, from an artifact that names it, or through one of the design's own targets that an
`Active` external alignment relates to it. The read reports the two as separate counts and gives
the relation of each alignment it passed through. It never adds them, and it follows no more than
one alignment, since nothing chains (ADR-0071 decision 2).

A broader target the design holds is served the same two ways: directly, or through a finer target
that an `Active` alignment relates to it (ADR-0081). The two are reported apart, one link deep.

What an outside framework holds that the design never cites is not known to the hub (ADR-0071
decision 10), so gaps against a whole framework remain the mapping tool's to compute.

### 6. Every figure names itself

A response repeats what it computed: the unit, how the target set was named and how many targets
it held, the relation, the populations and thresholds, and the commit it read. Beside the counts
it reports completeness:

- of the items and activities counted in the unit, how many name no target at all;
- of the targets in the set, how many nothing in the unit reaches.

A design whose links are mostly unstated then reads as that, not as a design that fails.

### 7. Nothing declared is not full coverage

When the target set is `declared` and the unit has taken nothing on, the response says so and
lists the targets the unit reaches, as today's undeclared list does. A client does not show an
empty set as covered.

### 8. Route and contract

`GET /api/v1/intelligence/coverage?unit=<id>` with optional `targets`, `relation` and the two
threshold parameters replaces `/intelligence/coverage/:moduleId` and
`/intelligence/coverage?course=` (open question 1). A dated entry in `docs/client-changes.md` and
a revision in `REVISIONS`; the Model Context Protocol server's coverage tools, Lint's rules and
the viewer's Coverage View follow.

### 9. Unchanged

Coverage is computed on read at any commit and never stored, counts are returned beside every
verdict so a client can apply its own cut, and the thresholds stay provisional (ADR-0056,
ADR-0029 decision 3).

## Alternatives considered

- **Coverage bound to a role**, as agreed on 2026-12-04: computed over aims, with organizing
  items only passed through. It hid the working structure of two of four designs.
- **A read for each kind of target or each approach** ("coverage under the action-map profile").
  The reads would share one shape and differ in one parameter, and each new kind would need a
  route.
- **Keep the module read and add one read per new question.** The same, question by question.
- **A general query.** The path read answers walks (ADR-0074), and ADR-0062 decision 6 declines a
  raw query route. Coverage is counting with eligibility rules, which a walk does not express.
- **Storing figures.** Declined by ADR-0056, for reasons that grow with every parameter added.

## Open questions

1. **The route.** *Recommendation:* replace the two existing forms with `?unit=`, since nothing
   has to keep working. Alternative: keep `/coverage/:moduleId` as the module default beside it.
2. **Verdict words for `targeted` and `declared`.** *Recommendation:* counts only, until a client
   shows which cuts it applies.
3. **Sign-offs on a figure.** A link in `assesses` or `targets` is a field, not a record, so a
   figure cannot yet say how many of its links a person has affirmed. *Recommendation:* report
   completeness now, and take up the mix of affirmed and unaffirmed links with review
   candidate O9.
4. **`targeted` narrowed by activity type**, for "which targets have no practice activity".
   *Recommendation:* an optional filter when a second client asks (the alignment read's
   `objectivesWithoutActivity` is the first).
5. **The default set when a unit has taken on several kinds.** *Recommendation:* all of them,
   with the response's summary broken out by class and, for generic targets, by kind
   (ADR-0082).
6. **`anchored` for a unit placed in several units.** *Recommendation:* answer for every chain
   of units above it and name each, as ADR-0080 recommends for any read that looks upward.

## Verification

None needed: the record relies on no database behavior. The counts come from the records the
coverage, alignment and module-content reads already load at a commit.

## Consequences

**Positive**

- A design is asked the question it would ask of itself, whatever its targets are.
- One read to learn, test and explain in place of one per question.
- A low figure on an imported design reads as "few links are stated", which is what it means.
- Coverage of an outside framework's cited items needs no second mechanism.

**Negative**

- A bare coverage number no longer explains itself; every surface that shows one has to show its
  three settings, and people may skip them.
- The read can be asked for a set and a relation that make no sense together. Defaults guard the
  common cases; nothing guards the rest.
- More to test: three relations at four levels.

**Neutral**

- `assessed` still counts questions. A rubric-scored project, a paper or a review holds none, so
  by this count it serves nothing. That is a gap in what an assessment is, recorded as its own
  problem (`intents-scope-restatement.md`, Problem 7), not in this read.
- The thresholds are as provisional as they were.

## Related

- ADR-0019, ADR-0029 — eligibility, populations and thresholds, kept for `assessed`
- ADR-0056 — computed on read, never stored
- ADR-0060, ADR-0061 — items that assess nothing; formative uses and their open "practiced" figure
- ADR-0062, ADR-0074 — no raw query; the path read
- ADR-0071 (revised), ADR-0076, ADR-0077, ADR-0078 — drafted with this record
- ADR-0080, ADR-0081 — units and target links; this record revised with them
- `docs/research/learning-objectives-literature.md` — requirement R17 and candidate O9
