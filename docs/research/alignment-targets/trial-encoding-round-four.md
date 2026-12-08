# Trial Encoding, Round Four: An Action Map

A sixth design written out by hand, the first invented one, and the second half of the fork's test: Cathy Moore's worked action-mapping example. It is encoded against the core records drafted on 7 December and against the two shapes the fork leaves open. Follows `trial-encoding-round-three.md`.

- **Status:** run on 7 December 2026. No schema or code changed. No decision taken.
- **Authors:** Amos Glenn, with Claude (encoding, scoring, drafting).
- **Source:** Cathy Moore, "Action mapping example: a full walkthrough, from business goal to job aid", https://blog.cathy-moore.com/action-mapping-example/. The company in it is invented. I read the page's text and looked at its three figures in a browser. Nothing was downloaded.
- **License:** the page is copyright Action Mapping SRL, with no open license. This document describes the example by counts and short labels of my own and copies neither text nor figures. The example can test a model. It cannot ship as seed data or as a fixture file.
- **Held in two places:** the claude.ai project (`claude/trial-encoding-round-four.md`) and the repository (`docs/research/alignment-targets/`), with the same text.

## Result in brief

1. **The action map needs one new kind of target: the action.** Its goal has the shape of a `LearningNeed`. Its diagnosed causes have the shape of a finding with evidence. Both classes are in the schema today.
2. **The fork's condition is not met.** Goal, actions and causes do not need to sit in one set of targets. Three families fits this design cleanly, and so does one type with kind fields.
3. **By the rule as written, the fork still goes to one type, on round three's single finding.** That is thin. Section 9 proposes narrowing the fork before deciding it.
4. **"Don't train" turns out to be two things.** Leaving a knowledge statement to a job aid is `Delegated`, and ADR-0077 holds it. Meeting an action that stays in scope without training is the response to a cause, and no field holds its kind.
5. **Default coverage reads zero and always will.** The design has no questions, on purpose. Its own measure is practice per action.
6. **A design that says it has no course needs a placeholder course and module** to hold its three activities.
7. **It is the fullest scoping record of the six designs.** Everything left out has a stated reason and a stated decider.
8. **One question the core drafts cannot phrase:** which activities were built to answer which cause. Both fork shapes can.

---

## 1. What was compared

- **Core drafts:** ADR-0076 to ADR-0079 and ADR-0071 as revised, with today's schema beneath them.
- **Three families:** Candidate A of the earlier rounds with its amendments.
- **One type with kind fields:** Candidate B of the earlier rounds.

---

## 2. What the source contains

| Thing | Count | Notes |
| --- | --- | --- |
| Goal | 1 | A business measure with a baseline, a target and a date, tied to what one job role does. The sponsor owns it |
| Actions | 5 | Each observable on the job, each linked to the goal |
| Statements set aside | 3 | Two for being knowledge, not action; one for not bearing on the goal |
| Diagnosed causes | 5 | Two in the environment, one of knowledge that belongs on a job aid, one of skill, one of unseen consequences |
| Evidence for the diagnosis | 2 bodies | Interviews with six people in the role; a week of work transcripts |
| Practice activities | 3 | A simulation lab, a branching scenario, weekly challenges for a month |
| Activity-to-action links drawn | 3 | All on one action's branch. The other four branches are not drawn |
| Information | 1 job aid | Used inside all three activities and on the job |
| Responses that are not training | 6 | Four in the figure (the job aid, a knowledge-base article, a management decision, a weekly report). The text adds a tool change and the sponsor's explanation on day one |
| Assessments and questions | 0 | The check is the business measure, monthly |
| Courses | 0 | The source says there is none. Activities run in team meetings and inside the work tool |

- **Causes are reported by cause, not by action.** Which action each one blocks is left to the reader.
- **The map's figure shows the goal and five actions only.** The text says sub-actions and notes hang off the branches. None is drawn.
- **The design is decided with the sponsor and a subject-matter expert in the room.** The source says so.

---

## 3. Encoding in the core drafts

```
LearningNeed G1                         the goal's text in `rationale`; `priority`
  NeedEvidenceLink ─▶ LearningMetric    the baseline figure
  NeedEvidenceLink ─▶ DescriptiveEvidence   what the sales data showed
  the target value and its date         ← no field
  who owns the result                   ← no field

Actions A1–A5                           alignment targets; no class of their own until the fork's record
  as `LearningObjective` today: generatedBy ─▶ G1      "every action links to the goal"

Statements set aside × 3                `LearningObjective` × 3, kept so a declaration can name them

Declarations by the project
  takes on A1–A5
  Delegated × 2                         two knowledge statements, to a job aid and to an article; reasons given
  Declined × 1                          does not bear on the goal; reason given

Diagnosis
  DescriptiveEvidence × 2               the interviews; the transcripts
  DesignFinding × 5                     subject: the actions blocked; evidence: the two above;
                                        status Addressed; resolutionRationale: what was done
  kind of cause, kind of response       ← text only

LearningActivity × 3 ─targets─▶ A3      the one branch drawn; four actions have no stated link
  easier and harder paths by experience ← no field
Job aid                                 ← no class: an Attachment on three activities, or an "activity" nobody does
Non-training responses × 6              ← no records; they live in the findings' text

Unit                                    Program ─ Course (placeholder) ─ Module (placeholder) ─ activities
After launch                            LearningMetric, monthly, subject G1

Coverage over the five actions
  assessed    0 of 5                    no questions exist and none are planned
  targeted    1 of 5                    by stated links
  the design's question: is each action practiced, or met another way on purpose?
```

Two homes fit a diagnosed cause, and each misses something.

| Home | Fits | Misses |
| --- | --- | --- |
| `DescriptiveEvidence` on the need | The meaning: a finding from a needs analysis, with its method and source | It cannot name the action it blocks or say what was done about it |
| `DesignFinding` on the actions | The structure: subject, evidence, status, resolution | The meaning: a finding is a concern about a design record. A cause is a concern about the workplace. A client that lists findings as defects in the design would show five that are not |

---

## 4. Encoding in three families

```
F1  action map        IntentFramework     G1 Intent · Purpose ─measuredBy─▶ metric
                                          A1–A5 Intent · Work ─contributesTo─▶ G1
                                          3 statements set aside, held here for want of another framework
F2  diagnosis         DomainModel         5 ModelElement, status supported, basedOn the interviews and transcripts,
                                          ─interferesWith─▶ actions
Project ─declares─▶ F1 (primary), F2 (secondary); takes on G1 and A1–A5; delegates 2; declines 1
activity ─targets─▶ A3 × 3              scenario ─addresses─▶ the unseen-consequences cause
Coverage over Work items by `targets`: 1 of 5
```

- **No wrappers and no double filing.** Nothing here is owned elsewhere.
- **The two families follow the method's own two steps.** What people should do is decided. Why they do not is found out, and the source says the diagnosis is revisited if the measure does not move.
- **One cost.** The goal is a Purpose intent here and a `LearningNeed` in the schema. One of them is redundant.

---

## 5. Encoding in one type with kind fields

```
Set "action map", held
  G1      kind goal     · basis decided
  A1–A5   kind action   · basis decided
  5 causes kind barrier · basis evidenced       in this set or a second one; nothing decides
  3 set aside           · basis decided
Rules by kind: action ─contributes to─▶ goal; barrier ─interferes with─▶ action; coverage defaults to actions
Commitments: takes on A1–A5; delegates 2; declines 1
```

- **`basis` has a value for everything here.** The defect round three found does not recur.
- **The cost is the predicted one.** Three kinds, each handled differently, and every difference is an API rule.
- **The same redundancy:** a goal kind beside `LearningNeed`.

---

## 6. Encoder decisions

- **The goal as a need, not a target.** Nothing is aimed at the goal and no unit takes on part of it. It is a gap grounded in evidence that generates the actions, which is the definition of `LearningNeed`.
- **Actions as objectives for now.** Today's only class for a held target.
- **Causes as findings.** Chosen over evidence on the need because the response has to be recorded somewhere.
- **Two of the three statements set aside are recorded as delegated.** The source sets them aside as knowledge, and elsewhere says their content went to a job aid and an article. Joining the two passages is my reading. The third is declined.
- **The project as a program.** ADR-0078 defines a program as a body of courses. This one has none.
- **Activity types.** The lab and the scenario are simulations by medium and practice by function. `ActivityType` takes one value. I recorded the medium.
- **The weekly challenges as one activity.** The source does not list them, so no items were written.

---

## 7. Scores

| Question | Core drafts | Three families | One type with kind fields |
| --- | --- | --- | --- |
| 1. No home | The goal's target value, date and owner; an action's class, until the fork; the kind of cause and of response; the job aid; six non-training responses; activity paths by experience | The same, less the action's class | The same, less the action's class |
| 2. Forced duplication | A placeholder course and module; three discarded statements kept as records | The same; the goal twice if the need is kept | The same; the goal twice if the need is kept |
| 3. Two roles or kinds | None. The goal is a need and the causes are findings | The goal is a Purpose intent and a need | The goal is a kind of target and a need |
| 4. Unphrasable | "Which actions are met without training, and how?" (text only); "did the measure reach its target by the date?"; "which activity was built to answer which cause?" (text only); "is every action practiced?" needs ADR-0079's open question 4 | The first two | The first two |
| 5. Scoping | Selected: five actions, each tied to the goal. Left out: three statements and the course itself, each with a reason. Decided by: the designer with the sponsor and an expert, stated | The same | The same |

---

## 8. What this round shows

### About the core drafts

| Record | Finding | Change it suggests |
| --- | --- | --- |
| ADR-0076, open question 5 | The business goal is a need. Each action is generated by it | Widen `generatedBy` to any alignment target when actions get a class. The question can close |
| ADR-0076, decision 6 | A goal passes the identity test and is not a target. A diagnosed cause passes it and may not be one | Reword: identity is necessary, not sufficient. A target is also something artifacts are aimed at or units take on |
| ADR-0077 | `Delegated` and `Declined` with a required reason fit. The draft's own example, a job aid in place of training, now has a source | None |
| ADR-0077 | An action that stays in scope and is met without training is not a disposition. It is the response to a cause | Say so in the record. The response belongs with the finding, and its kind has no field |
| ADR-0078 | A program is defined as a body of courses. This project has none, and its activities reach it only through a placeholder course and module | Open question 2 gains a third case, and the first where the course itself is the placeholder |
| ADR-0079 | `assessed` is the default relation and reads 0 of 5 for good | Have the response say when a unit holds no assessment, or let the approach supply the default relation |
| ADR-0079, open question 4 | "Which actions have no practice activity?" is this design's own question, so the second client it waited for exists | Take it up. Note that `ActivityType` cannot say practice for a simulation |
| The schema | `LearningNeed` has no target value, date or owner. A measured goal has all three | A candidate ADR, small |

### About the artifact side (Problem 7)

- **No questions anywhere,** for the first time in six designs. The tutor had questions and no tests, and the first four assess by something other than questions. This one checks a business measure.
- **A job aid, an article, a report and a management decision are part of the design** and have no records.
- **One activity type per activity** hides that a simulation is practice.

### About what an approach is

The source shows what the action-mapping approach adds on top of the records. None of it is a class.

| The approach supplies | In this design |
| --- | --- |
| A test for a well-formed target | Observable on the job. Knowledge statements are set aside |
| A required link | Every action is generated by the measured goal |
| A required step | Each action is diagnosed before anything is built |
| A default relation for coverage | Practice per action, with no assessment expected |
| A rule for information | It attaches to activities, and as little as possible |

That is input for the record on approaches: an approach reads as a named bundle of checks and defaults over records that exist anyway.

### About the fork

The test was stated in ADR-0076 decision 7 before this round.

| Condition for choosing one type with kind fields | Result |
| --- | --- |
| Goals, actions and diagnosed causes must sit in one set and be handled differently | Not met. The goal is a need, the causes are a second body with their own evidence, and the set of targets holds one kind |

- **Three families has its best case here.** The line between decided and found-out is the line between the method's two steps.
- **One type fits equally,** at the cost of more rules by kind.
- **Neither can phrase anything the other cannot.**
- **The core drafts fit nearly as well as either,** because the schema already separates a need, a target and a finding. They fall one question short: a finding records what was built to answer a cause only as text, where both fork shapes hold a link.

---

## 9. Where the two halves leave the fork

| Half | Result | Weight |
| --- | --- | --- |
| The tutor (round three) | One condition of three met: an adopted skill model is a hypothesis and is held by reference | Rests on a reading I partly constructed, from a three-problem excerpt |
| The action map (this round) | Condition not met; three families fits cleanly | A tidy example written by the method's author to teach it |

By the rule as written, one met condition chooses one type with kind fields. The rule was meant to give a clear result, and this is not one.

Three ways to go on:

| Option | What it means | For | Against |
| --- | --- | --- | --- |
| **A. Apply the rule** | One type with kind fields | The test was stated in advance, and its result should count | It rests on one constructed reading; `basis` already failed once |
| **B. Keep three families** | The 4 December model with six amendments | This round; the names you chose | Double filing of an adopted hypothesis stays unsolved; the sixth amendment removes D7 |
| **C. Narrow the fork, then decide** | Write the fork's record around what both rounds agree on, and leave one small question | Both rounds moved the same way: the schema and the core drafts absorb more than either candidate assumed | It sets aside the test as stated; one more round is needed for the question that is left |

What both rounds agree on, which option C would write down:

1. **Whose a target is stays a class boundary,** as ADR-0071 has it. An outside target says nothing about what sort of claim it is. Its framework does.
2. **A goal is a need, not a target.** No Purpose kind.
3. **A unit declares any target directly** (ADR-0077). No wrappers, so D7 has nothing left to do.
4. **`basis` is dropped.** Evidence about a target is carried by findings and metrics, as it was in both rounds.

The question left: how a design holds things that rest on evidence and that artifacts are built to answer. Knowledge components, misconceptions and diagnosed causes are the three seen or expected. Each could be a class of target, a kind term on one class, or, for causes, a finding. This design has one activity and one job aid built to answer a cause. No design so far holds a misconception.

I lean to C, with a kind term as the default answer to the question left. I leaned to one type before either round, so weigh that.

---

## 10. Corrections to earlier claims

- **The review's action-map example (§8.4).** It made the goal a Purpose intent and left the barrier's role open inside the intent framework. Written out from a source, the goal is a need, and the barrier is a second body resting on evidence.
- **The test's premise.** "One set with goals, actions and barriers" came from that sketch, not from a map.
- **ADR-0077's example of delegation.** Right for a knowledge statement. It does not cover an action that stays in scope.
- **"Reasons for leaving things out are rare."** True of the first four designs. This one gives a reason for everything, but it was written to teach exactly that.
- **The restatement's open item 4,** need or purpose statement. This design says need.

---

## 11. Limits

- **A teaching example,** invented and tidy by construction. One goal, five actions, one branch drawn.
- **The real case was not encoded.** The i-JAC case study departs from the method: its root is a goal about relationships, and its author added twelve items of a kind the method does not have. It is the check on this round.
- **Causes as findings was not tried against a client** that reads findings.
- **On paper.** Nothing was written to a store.

---

## 12. Next

1. **Choose how to close the fork** (Section 9).
2. **Encode the i-JAC case** as the check on this one. It is a real client and CC BY. Its map is a figure in a PDF, which needs downloading.
3. **Decide the changes the two rounds suggest to the drafts.** From this round: close ADR-0076's open question 5, reword its decision 6, note the response in ADR-0077, and take up ADR-0079's open question 4.
4. **Start the record on approaches** from the table in Section 8.
