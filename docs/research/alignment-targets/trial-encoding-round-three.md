# Trial Encoding, Round Three: A Tutor and Its Skill Model

A fifth real design written out by hand: an adaptive tutor whose lessons take on knowledge components (KCs). It is encoded against the core records drafted on 7 December and against the two shapes the fork leaves open. Follows `trial-encoding-round-two.md`.

- **Status:** run on 7 December 2026. No schema or code changed. No decision taken.
- **Authors:** Amos Glenn, with Claude (encoding, scoring, drafting).
- **Source:** `docs/research/tutor-fixtures/oatutor/` in the Armature repository, an excerpt of CAHLR/OATutor-Content at commit `1925dec` (CC BY 4.0). Read from the files. Counts were checked by script against the files. Whole-source figures are the fixture README's and were not re-derived.
- **Held in two places:** the claude.ai project (`claude/trial-encoding-round-three.md`) and the repository (`docs/research/alignment-targets/`), with the same text.

## Result in brief

1. **The core records hold on what they cover.** A lesson declares the KCs it takes on, KCs owned elsewhere are outside targets, and the lesson's topic is a target.
2. **The core misses the question this design asks.** "How many problems exercise each KC this lesson takes on?" counts items used inside practice activities. None of ADR-0079's three relations counts that. It is the "practiced" figure ADR-0061 left open, which the knowledge-components plan already schedules as a separate read (stage 6). The two should be one read.
3. **The fork moves toward one type with kind fields, without a knockout.** This is the first design where the class split itself costs something. Its lessons take on KCs directly, which needs 16 wrapper records or a sixth amendment that removes D7. For a course that adopts the content, the skill model is a hypothesis held by reference, which three families must file as one or the other.
4. **One type with kind fields has a defect of its own.** Its `basis` field cannot describe a skill an author asserted and nobody has fitted.
5. **Two sightings.** Depth appears for the first time, as a mastery threshold on every declaration, with one value throughout. A course runs straight to lessons with no module, for the second time in five designs.
6. **One gap in ADR-0071.** An outside target's key is its system and identifier. A KC has only a name, so two skill models that both name `addition_rule` would share one record unless the writing tool puts the framework into the identifier.

---

## 1. What was compared

- **Core drafts:** ADR-0076 (alignment targets), ADR-0077 (declarations), ADR-0078 (a unit above the course), ADR-0079 (coverage) and ADR-0071 as revised (outside targets), all Proposed on 7 December.
- **Three families:** Candidate A of the earlier rounds with its five amendments. Targets a design holds are intents or model elements; outside targets are reference items; sets split the same three ways.
- **One type with kind fields:** Candidate B of the earlier rounds. One class of target with a kind and a basis; a set is held or referenced; a unit commits to targets directly.

---

## 2. What the source contains

| Thing | Count | Notes |
| --- | --- | --- |
| Courses | 3 | Each names OpenStax as its source; one names its book |
| Lessons | 2, placed 3 times | One lesson sits in two courses under two names, "Lesson 3.3" and "Lesson 3.4" |
| Topics | 2 | One string per lesson; it matches a section title of the book |
| KCs a lesson takes on | 7 and 9, 16 in all | The source's field for them is named `learningObjectives` |
| Mastery thresholds | 16 | One per KC per lesson; every value is 0.85 |
| Problems | 3 | Two in the first lesson, one in the second; each names a generic course as its own |
| Steps | 9 | 4, 2 and 3 per problem |
| Step-to-KC links | 21 | Every step carries two or three KCs; 7 links if counted per problem |
| Hints and scaffolds | 15 and 20 | 26 of the 35 depend on an earlier one |
| Default learner-model parameters | 64 | Four per KC; every value is 0.1 |

- **Problems are practice.** The tutor has no tests. A lesson is a pool of problems chosen by the learner's estimated mastery.
- **The source does not separate objectives from KCs.** What a lesson calls its learning objectives are the skill model's KC names, one to one.
- **Names drift.** One lesson takes on both `addition_rule` and `the_addition_rule`, and both `multiplication_rule` and `the_multiplication_rule`.
- **One name was split into three.** "Determining whether a linear function is increasing, decreasing, or constant" appears as three KCs, cut at its commas.
- **Nothing is stated about choice.** The source does not say who chose a lesson's KCs, why, or what was left out.
- **In the excerpt, 4 of the first lesson's 7 KCs have a problem,** and 3 of the second lesson's 9. Problems per KC in the first lesson: 1, 1, 0, 0, 0, 1, 1. Steps per KC: 2, 2, 0, 0, 0, 4, 4.

---

## 3. Two readings of who holds what

The source is one repository, so one team holds the courses, the problems and the skill model. But one of its three courses is an institution's own (Mission College), built over a lesson and problems of a generic one. So there are two honest readings.

- **Reading 1, the content team.** Everything is held here: courses, lessons, problems, KCs.
- **Reading 2, a course that adopts the content.** The course and its choices are held here. The problems and the skill model are someone else's.

Reading 2 is partly my construction. The excerpt shows that a second course uses the lesson. It does not say who wrote that course's plan.

---

## 4. Encoding in the core drafts

### Reading 1

```
Course × 3                                      externalRefs: the book
 └ Module × 3, one placeholder per course       ← forced: only a module ties a lesson to a course
     └ ModuleLessonLink ─▶ Lesson L1 "Two Basic Rules of Probability"     in two courses; its two names have no field
     └ ModuleLessonLink ─▶ Lesson L2 "Linear Functions"                   in one course

Lesson L1
 └ LessonActivityLink ─▶ LearningActivity "problem pool" (Practice)
      └ ActivityItemLink, no sequence ─▶ AssessmentItem × 2               4 and 2 steps
Lesson L2
 └ the same ─▶ AssessmentItem × 1                                         3 steps

Alignment targets
  16 KCs, 2 topics                              ← no class of their own until the fork's record

Declarations
  L1 ─takes on─▶ 7 KCs      L2 ─takes on─▶ 9 KCs                          16; the 0.85 has no field

Links
  item ─assesses─▶ KC                           7, at item grain; the source states 21, per step

Coverage of L1 over what it declares
  assessed    0 of 7        there is no assessment; the problems are practice
  targeted    7 of 7        one activity each, if the pool repeats the declaration; it says nothing
  declared    not applicable; nothing sits inside a lesson
  problems per KC, the question the design asks: not one of the three relations
```

Until the fork's record, a held KC or topic can only be written as a `LearningObjective`. That is the mislabel ADR-0076 exists to end, and it is what the source itself does.

### Reading 2

```
Outside targets × 16        `ExternalTarget`: system `Other`; identifier minted from the KC's name,
                            and it must carry the framework to be unique;
                            framework "OATutor-Content skill model", version `1925dec`
Declarations                as above, naming the outside targets directly
Items                       held copies, each with an `ExternalRef` to its source problem;
                            assesses ─▶ outside targets
Two names for one skill     a `DesignFinding` naming both; two outside items cannot be aligned
A change upstream           one write to the outside target
```

Under Reading 2 every target and link can be written with the core drafts as they stand.

---

## 5. Encoding in three families

### Reading 1

```
F1      skill model                       DomainModel        16 ModelElement, evidence status asserted
F2, F3  "mastery objectives", per lesson  IntentFramework    16 Intent · Aspiration, each restating one KC   ← wrappers
        KC ─supports─▶ its wrapper        16
Lesson ─declares─▶ wrapper                16
item ─exercises─▶ ModelElement            7

Coverage over the wrappers: no item assesses one; implied through `supports`
Topics: Intent · Organizer
```

The wrappers follow from two rules. Only an intent framework can be what a unit is checked against (D7). Adoption, the first amendment, reaches reference items and not model elements. A sixth amendment would let a declaration name a model element, which is ADR-0077 as drafted and leaves nothing of D7.

### Reading 2

The adopted skill model has to be filed as one of two things.

| Filed as | Keeps | Loses |
| --- | --- | --- |
| Reference framework: 16 stubs; wrappers adopt them; items `cover` them | Version and fingerprint; nothing copied; the publisher revises it | `exercises`; evidence status; competing models as siblings; the guard that types relations by family, since a stub of a KC and a stub of a standard are one class |
| Domain model: 16 model elements copied in | `exercises`; evidence status; siblings | Version and fingerprint; a local fix, such as merging the two addition rules, drifts from the source unseen |

Neither filing is wrong. Each drops what the other keeps.

---

## 6. Encoding in one type with kind fields

```
Set "skill model", held (Reading 1) or referenced (Reading 2)
Items × 16      kind KC · basis ?          ← none of decided, evidenced, published fits
Commitments     L1 ─takes on─▶ 7 KCs, depth 0.85       L2 ─takes on─▶ 9 KCs, depth 0.85        no wrappers
item ─assesses─▶ KC                        7

Coverage, target L1's commitments, relation assesses, over the pool: 4 of 7 in the excerpt
```

The two readings differ only in the set's custody. The `basis` field fails: an author's asserted skill is a hypothesis with no evidence yet, which is neither decided nor evidenced, and "published" is about who holds it, not what sort of claim it is.

---

## 7. Encoder decisions

- **Practice, not assessment.** The problems sit in a practice activity as formative uses, as the knowledge-components plan maps a tutor's problem set. Nothing is placed in an assessment.
- **Item grain.** Links are recorded per problem, because no field holds a link from a step. Counts are given at both grains.
- **Names kept as the source has them.** The split name stays three KCs and the two addition rules stay two. A design is recorded in its own terms, and the defects are findings about it.
- **One lesson, placed twice.** Its seven declarations are written once and travel with it.
- **Thresholds and parameters left out.** The plan treats their values as the delivery tool's configuration and their intent and rationale as design data. The source gives no rationale, and one value throughout reads as a default.
- **Mission College as an adopter.** The excerpt lists its course over the shared lesson. I took that as evidence that adopting courses exist.

---

## 8. Scores

| Question | Core drafts | Three families | One type with kind fields |
| --- | --- | --- | --- |
| 1. No home | A held KC or topic, except as an objective, until the fork's record; the threshold; a step as the source of a link; a lesson's name per course; hint dependencies | The threshold; step; lesson name; hint dependencies | Step; lesson name; hint dependencies; `basis` has no value for an asserted skill |
| 2. Forced duplication | 3 placeholder modules | 3 placeholder modules; 16 wrappers | 3 placeholder modules |
| 3. Two roles or kinds | None: targets are untyped until the fork | A KC is the lesson's objective and a model element, so two records each. The adopted skill model is a domain model and a reference framework, and one must be chosen | One record; nothing blocks either use |
| 4. Unphrasable | "How many problems exercise each KC?"; "which step exercises which KC?"; "what mastery does the lesson ask for?" | "Which step?"; "what mastery?" | "Which step?" |
| 5. Scoping | Selected: 7 and 9 KCs, each with a threshold. Declined: nothing stated. Decided by: not stated. The selection belongs to the lesson and travels into a second course | The same, recorded on wrappers | The same, recorded directly, with depth |

---

## 9. What this round shows

### About the core drafts

| Record | Finding | Change it suggests |
| --- | --- | --- |
| ADR-0079 | The design's own question is problems per KC, counted over items used inside practice activities. None of the three relations counts that. The knowledge-components plan schedules the same count as "opportunity coverage" (stage 6), a read with its own ADR | Decide whether it is a fourth relation, `practiced`, on the one coverage read, or a second read. I would make it a relation: it takes the same unit and the same target set |
| ADR-0079 | Narrowing a target set by class cannot tell an outside KC from an outside topic; both are `ExternalTarget` | Allow narrowing by `framework` as well |
| ADR-0077 | A lesson is a declaring unit, and its declarations travel with it when it is reused | None; confirmed |
| ADR-0077 | Depth is sighted for the first time, as a number on each declaration. All 16 are 0.85, and the knowledge-components plan treats the values as delivery configuration | Reword open question 1: the question is now whether this depth is design data, not whether depth occurs |
| ADR-0078 | A course runs to lessons with no module, the second design of five to need a placeholder | Open question 2 has two cases |
| ADR-0076 | Until the fork's record, a held KC or topic can only be written as an objective | Say so in the record; the fork is on the critical path |
| ADR-0071 | Held up: the version as a commit, one write on a change upstream, a finding for two names of one skill | None |
| ADR-0071 | The key is system and identifier. Every skill model falls under `Other`, and a KC has only a name | Say that a minted identifier carries its framework, or add `framework` to the key |
| ADR-0071 | What would say "this is a hypothesis" is the set, not each item, and an outside framework has no record yet (decision 10) | Carry to the decision on sets |

### About the knowledge-components plan

This round is the OATutor third of the plan's stage 1 survey, done on paper. The no-schema exercise on a store is still to do.

- **KC labels attach to steps and nowhere else.** Stage 1's gate moves steps ahead of item-grain KCs if that holds in every source. One source of three now says so.
- **The source uses KC names as the lesson's learning objectives, one to one.** That bears on the gate's other branch, "objectives are enough". The names are not objective-shaped: three of them are pieces of one sentence.
- **The link from a step, not from a whole problem,** stays with the plan's stage 7. It is outside the core.

### About the fork

The test was stated in ADR-0076 decision 7 before this round.

| Condition for choosing one type with kind fields | Result |
| --- | --- |
| An outside target must say that it is a KC | Not forced. Each lesson declares only KCs, and `framework` tells KCs from the book's sections. It would be forced the day a lesson declares both |
| It must carry evidence status | Not forced. A finding and a metric about the outside target do the work |
| The skill model must be both a domain model and a reference framework | Met on Reading 2. It is a hypothesis and it is held by reference, and three families must file it as one |

By the rule as written, the third condition is met, so this round points to one type with kind fields. Four things keep it from being a clean result.

1. **Reading 2 is partly constructed.** On Reading 1 the skill model is simply a held domain model, and the cost of three families is the 16 wrappers.
2. **Nothing is unphrasable under three families after a sixth amendment.** The rule's other branch, "nothing a designer would ask left unphrasable", is also nearly met.
3. **The excerpt is small and was chosen to show naming defects.**
4. **I predicted this.** Round two said this was the case where I expected three families to strain, and I did the encoding.

What the round does show is the price of the class split. After six amendments, what is left of three families is `Intent` against `ModelElement` and three classes of set. This design pays for that split, in wrappers or in a set filed under one of two true descriptions. It does not collect the benefit claimed for it. Relations typed by family were meant to keep coverage from running over KCs by accident, and that guard does not apply to a KC someone else owns.

### Corrections to earlier claims

- **D7.** Round two withdrew my criticism in its strong form, because no design then needed a unit to be checked against anything but intents. This design does. The cost is 16 wrappers, not an impossibility. This is my third position on D7, and it rests on one design.
- **Depth.** "Still not seen in any fixture" is no longer true. It is seen once, in a different form from the one I expected: a mastery threshold, not Introduced, Reinforced, Mastered.
- **The authority split.** No longer untested. Tested once.
- **My own lean.** I lean to one type with kind fields. The defect in `basis` is the finding against that lean.

---

## 10. Limits

- **An excerpt.** Three problems from a source of 18,054 steps. All nine steps here carry more than one KC, against 4% in the whole source, so shared and misnamed KCs are over-represented.
- **Coverage figures describe the excerpt,** not the lessons.
- **One skill model.** Competing models over the same steps are still untested.
- **Reading 2** rests on one course's name.
- **On paper.** Nothing was written to a store.

---

## 11. Next

1. **Encode an action map,** the other half of the test.
2. **Then decide the fork.**
3. **Decide the changes this round suggests to the drafts:** the `practiced` relation and narrowing by framework in ADR-0079, the reworded depth question in ADR-0077, the note on the critical path in ADR-0076, and the minted identifier in ADR-0071.
4. **If one type with kind fields is chosen, replace `basis`** with the sort of claim (a commitment or a hypothesis), and keep custody on the set.
