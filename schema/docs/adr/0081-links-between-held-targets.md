# ADR-0081: A Link Between Two Targets a Design Holds, and What Nesting Says Without One

> **In brief.** Designs state what they are for at more than one level: a course has outcomes and
> its modules have objectives; a goal has behaviors under it. With units nested freely (ADR-0080)
> the graph knows which unit sits under which, so it knows that a module's objectives sit
> somewhere under its course's outcomes. It cannot know which objective serves which outcome: a
> course with five outcomes and a module with three objectives has fifteen possible pairs.
> Designers state the pairs that hold, in a course map for instance, and until now the schema
> could link two targets a design holds only as a prerequisite. This record says how such a pair
> is written: as a *target alignment*, the record ADR-0071 uses for targets owned elsewhere,
> widened so that its far end may be another target of the design. It also says what needs no
> link at all. A level may take on the level above's own target, or state nothing and be read
> from below. A link is never required: a target with none reads as unanchored, which is not a fault.
> Proposed on 7 December 2026 with ADR-0080, and revised twice that day, once the next and once on 11
> December, after the core it depends on was accepted. Accepted on 11 December 2026 with ADR-0071 and
> ADR-0083; not yet built. No open question.
> (ADR stands for Architecture Decision Record.)

## Status

Accepted (2026-12-11, Amos), with ADR-0071 and ADR-0083, the records that follow the core release
(ADR-0080 decision 9), after a readiness review against the accepted core that day, its fixes made
while Proposed, the direction a read follows (decision 7) and its open question settled by Amos as
recommended. Nothing is built. The paragraphs below record how it was proposed and revised.

Proposed (2026-12-07), drafted at Amos's request with ADR-0080. It follows from a finding of that
day's hand encodings: a real action map has a goal, six behaviors under it and eight practice
opportunities under those, and the drafts had no way to join two held targets except as
prerequisite (`trial-encoding-round-five.md`). Amos set out the three cases of decision 1 in
conversation. No schema change, route or client revision has been made; nothing is built on it.
The documents cited here by file name alone are in `docs/research/alignment-targets/`.

**Revised twice on 2026-12-07.**

1. **After the paper test:** the relation between the two targets became optional, since every
   pair the test's designs state is bare (Verification).
2. **By Amos's decision after the test:** the link is not a record of its own. The first draft
   proposed `TargetLink` beside ADR-0071's record. The two are merged as `TargetAlignment`, which
   ADR-0071 defines (its second revision and its decision 13). Decision 3 here now says how that
   record is used between two held targets.

**Revised a third time (2026-12-08), after the review of that date**
(`docs/armature-adr-review-2026-12-08.md`). Two open questions are closed, since ADR-0071 already
decided them. Decision 3 says that a pair may be stated in both directions, decision 4 names what the
engine refuses, and the paper test's first condition is reported as met after a change and not tried
again.

**Revised a fourth time (2026-12-11, later), after the core release was accepted.** A readiness review
read it against the accepted ADR-0076, 0077, 0079, 0080 and 0085. Decision 7 now says `Active` and
"takes on", as ADR-0079's `anchored` relation does, and points at ADR-0079 for a unit with several
parents; decision 3 says that an alignment written by mistake is removed (ADR-0085); a target with no
link reads as unanchored, the word ADR-0079 uses, where the drafts said "unstated"; decision 4 and the
Consequences agree that no read of the hub reports a link between units that are not nested; and the
list of what acceptance changes is below.

It depends on ADR-0071 (the record), ADR-0076 (alignment targets) and ADR-0077 (declarations),
and is read with ADR-0080. ADR-0076, ADR-0077 and ADR-0080 were accepted on 2026-12-11 and are not
built. This record is accepted with ADR-0071, the second of ADR-0080 decision 9's three steps, on the same
day as ADR-0083, the third, and built after the breaking release, which it changes nothing in: it is additive. The prerequisite record
stays as it is, but for the field ADR-0076 renames and the two ends it widens to alignment targets.

Accepted, it annotates **ADR-0079** with a dated note of 2026-12-11: the condition in its Status is met, so
the `anchored` relation's ties and decision 5 stand, and they apply once ADR-0071 and
this record are built (until then `anchored` finds shared targets only); and decision 4's "an
alignment joins it to one a unit above has taken on" means an `Active` alignment whose subject is the
target and whose target is the one above (decision 7).

## Context

- **The schema joins two held targets one way.** A `PrerequisiteRecord` says one objective is
  required before another. Nothing says one serves another.
- **The decisions of 4 December had such links** (part of, contributes to, frames) between
  intents (`intent-frameworks-review.md`, Section 8.2). The core affirmed on 7 December did not
  carry them, and no design had yet needed one.
- **One now does.** The action-map case holds targets at three grains. Its tiers could be written
  only through which unit declares what, and that works there because each lesson has one
  behavior.
- **The literature review asked for it:** tiers with parent and child links, and a check for
  orphans (`docs/research/learning-objectives-literature.md`, requirement R11).
- **ADR-0071 already has the record and the words.** An alignment to a target owned elsewhere
  says exact, close, broad, narrow, related or contributes. The same claims can be made between
  two targets a design holds.
- **Whose a target is depends on whose hub it is.** A curriculum map aligns six program outcomes
  to institutional ones. On the university's hub both are held; on the department's the
  institutional outcomes are owned elsewhere. Two records would make the same eight pairs two
  different things (`trial-encoding-round-six.md`).

## Decision

### 1. Two levels relate in one of three ways, and only one needs a link

| How the levels relate | What the graph holds | A link? |
|---|---|---|
| **Shared.** A unit takes on a target that a unit above it also takes on | Two declarations of one target | No |
| **Linked.** A unit takes on its own, finer target, and the designer says which broader target it serves | Two targets and a target alignment | Yes |
| **Read from below.** The unit above states nothing, and a reader may ask what the units inside it take on | Declarations below only | No |

A curriculum map that marks each course against the program's outcomes is the first. A course
map that lists module objectives against course outcomes is the second. A course assembled from
modules that each state their own aims is the third. The coverage read gives the third only when it is
asked (the set `within`); by default it answers that the unit above has taken nothing on (ADR-0079
decision 7).

### 2. Nesting relates targets without any record

A target that a unit takes on is *under* every target that the units above it take on. This is a
fact about the design, derived from declarations (ADR-0077) and placements (ADR-0080), computed
when asked and never stored (ADR-0056). It says where to look for what a target serves. It does
not say which.

### 3. A target alignment says which

The claim that one held target serves or matches another is a `TargetAlignment` (ADR-0071,
decisions 1 and 13) whose `target` is a target the design holds.

| Field | Between two held targets |
|---|---|
| `subject` | The target the claim is about: the finer one, where the two differ in grain |
| `target` | The target it serves or matches |
| `relation` | How, where the design says. Absent means the design says the two are aligned and does not say how |
| `rationale` | Why, in the designer's words |
| `status` | `Active` for a link the design claims; `Proposed` for one a person or a tool has suggested and the design does not claim yet; `Ended` for one no longer claimed (ADR-0071 decision 6). A link written by mistake is removed instead (ADR-0085 decision 2) |
| `judgedHash`, `hashAlgorithm` | Absent. Both statements have their history in the store |
| `confidence`, `replacedBy` | As for any alignment (ADR-0071 decision 13) |

There is one alignment for a subject and a target, as ADR-0071 decides for every alignment. The
opposite pair, with the two ends exchanged, is a different claim and a different record, and nothing
refuses both.

`relation` is optional because designs state pairs bare. In the paper test every one of 13
stated pairs was a tag or a row headed "aligned", with nothing about the kind (Verification).

### 4. The subject is held, the two ends differ, and their units need not be nested

The subject is always a target the design holds, and a target is not aligned to itself. The engine
refuses both, and a `judgedHash` on an alignment between two held targets (ADR-0071 decision 14).
Nothing refuses an alignment between targets whose units are not nested: a lesson's objective may
serve an outcome of a program the lesson's course is not placed in. No read reports that today. The
`anchored` relation does not count it, since no unit above has taken the outcome on, and a linter can
compare the two.

### 5. A link is a claim, and nothing chains

The hub infers nothing from an alignment (ADR-0071 decision 2): if a practice opportunity
contributes to a behavior and the behavior to a goal, the hub does not conclude that the practice
opportunity contributes to the goal. A path read can walk the links (ADR-0074), and a caller that
walks two has said so.

### 6. A link is never required, and none is not a fault

A design may nest units and state no links. Three of the first four designs written out by hand
carried their alignment in layout and wording alone. In such a design the finer targets read as
unanchored (ADR-0079 decision 4), which says that no tie is stated, not that one is wrong. Whether that is a defect is for the approach a design follows to say, as a
check that reports and never refuses.

### 7. What reads the links

ADR-0079, as revised with this record, uses them twice, and follows a link one way only: from its
`subject` to its `target` (Amos, 2026-12-11). The finer target is the subject (decision 3), so a link
written the other way round, a course outcome as the subject and a module objective as the target,
neither anchors the objective nor serves the outcome. The engine does not refuse it (ADR-0071
decision 14), and a linter can flag a subject that sits above its target.

- **Anchoring.** For each target a unit takes on, the targets taken on above it that it shares or is
  tied to by an `Active` alignment. A target with none is unanchored. If no unit above takes anything
  on, there is nothing to anchor to and the read says that instead (a unit above that only declined
  or delegated has taken nothing on; ADR-0077 decision 4). A unit placed in several units is answered
  for every chain above it, each named (ADR-0079, open question 6).
- **Coverage through a link.** A broader target is served directly, or through a finer target
  that an `Active` alignment relates to it, and the two are reported apart, one link deep.

### 8. Prerequisites are unchanged

`PrerequisiteRecord` keeps its class, its required rationale and its type; ADR-0076 renames one field
and widens both ends to alignment targets. Order of learning is a different claim from serving.

### 9. Contract

No type of its own. The record and its contract are ADR-0071's.

## Alternatives considered

- **Derive every relation from nesting.** It cannot give pairs, and it has nothing to say inside
  one unit, where a design relates an essential question to an understanding.
- **A parent field on the target.** A finer target may serve several broader ones, and the same
  target may sit in more than one design. A field also has no rationale of its own.
- **A record of its own for held targets** (`TargetLink`), as first drafted. Two records would
  say the same thing, and which one a pair needed would depend on whose hub held it.
- **Fold serving into the prerequisite record** with a type. Two different claims would share a
  required rationale and a key, and every reader of prerequisites would have to filter.
- **One relation only,** a `ContributionRecord` beside the prerequisite record. Smaller, and it
  would need a second class the day a design marks two of its own targets as the same.

## Open questions

None.

Closed on 2026-12-11 by Amos's decision, as recommended: **an alignment between targets whose units
are not nested** is allowed, as decision 4 has it, and not reported by any read of the hub; a linter
can compare the two. Refusing it would make a link depend on placement, which can change.

Decided on 2026-12-07 by Amos, and removed from this list: whether the link is one record with
ADR-0071's (it is), and with that whether it carries a status (it does, as every alignment does).

Closed on 2026-12-08, as ADR-0071 decides them: whether links chain (they do not; its decision 2) and
which end is the subject (the finer of the two, where they differ in grain; its decision 13).

## Verification

**The paper test, stated before either source was opened,** with ADR-0080's: a completed course
map (University of Arizona) and a curriculum map with levels (California State University, East
Bay, B.A. History). It was run against the first draft, in which the link was its own record;
nothing in the conditions depends on that.

This record passes if:

1. every pairing of two targets that the course map states is written as one link, and the link
   claims no more than the source does;
2. every cell of the curriculum map is written as a course's declaration of the program's own
   outcome, with no link. What the cell's level needs is noted against ADR-0077's open question
   on depth;
3. the anchoring read returns what each source's own layout shows: finer targets tied to nothing
   above, and broader targets nothing below takes on.

It also counts one thing: how many of the course map's finer targets sit in a unit whose parent
takes on more than one broader target. If most do, the link is doing work that nesting cannot.

It fails if a relation a source states between two targets can be written neither as a shared
declaration nor as a link, or if a link has to claim more than the source states.

**Result (2026-12-07; `trial-encoding-round-six.md`).** Three designs were written out: the
Arizona course map, a small instructional course map from Eastern Illinois University, added
because the Arizona map states no pairs at all, and the curriculum map.

| Condition | Result |
|---|---|
| 1. Stated pairs as links that claim no more | Not met as first drafted: 13 pairs are stated, 5 in the added course map and 8 in the curriculum map's header, and all are bare. Met after revision, with `relation` optional, and not tried again on a design unseen at the time |
| 2. Cells as declarations, with no link | Met: 35 cells, 35 declarations. The open question on depth it was noted against became ADR-0077 decision 7 |
| 3. Anchoring returns what the layout shows | Met in all three. The Arizona map's 16 module outcomes read as unanchored, which is what its empty alignment column shows |
| The count | 21 of 21 finer targets sit under a parent that takes on more than one broader target |

**The verdict: two conditions passed, and the first passed only after the record was changed to fit what
the test showed.** The source that showed it was added during the test.

Three things the test adds. The named course map tested the link only by its absence. The
curriculum map's 8 pairs are alignments between held targets if the hub is the university's and
external alignments if it is the department's, which is why the two records were merged. And
four of the five links in the added course map look wrong by content, which a link cannot know.

## Consequences

**Positive**

- A course map's central column, which objective serves which outcome, has a record.
- One record relates a target to any other, whoever holds the far end.
- Tiers of targets no longer depend on each unit having one parent target.
- An orphan check becomes a read over nesting, declarations and alignments.
- Two of a design's own targets that say the same thing can be marked as such.
- A link an agent proposes has a status, and a person can affirm it.

**Negative**

- Links can disagree with nesting, and the hub does not report it; a linter can.
- A stated link can be wrong, and the hub cannot know.
- More to state. A designer who links nothing gets finer targets that read as unanchored.

**Neutral**

- A design with one level of targets is unaffected.
- Prerequisites remain a second record that relates two targets.

## Related

- ADR-0028 — sign-offs, which can name an alignment
- ADR-0056 — computed on read, never stored
- ADR-0071 — the record, `TargetAlignment`, and its relation words
- ADR-0074 — the path read that can walk a link
- ADR-0076, ADR-0077 — alignment targets and declarations
- ADR-0079 — coverage, anchoring and the set read from below
- ADR-0080 — units, and the nesting this record reads
- ADR-0085 — how a record ends
