# Trial Encoding, Round Seven: A Cause Beside a Need

A desk test of one question ADR-0083 left open: whether a diagnosed cause gets a class of its own, or is the first kind of a wider record for what an analysis concluded. No new design was read. The second kind tried is one the schema already holds, the learning need. Follows `trial-encoding-round-six.md`.

- **Status:** run on 9 December 2026. The condition was written into ADR-0083 (Verification) and approved by Amos before anything was encoded. Conditions 1 to 4 are scored below; Amos judged condition 5 and decided the result the same day, then withdrew it for a better one (Sections 7 and 8). No schema or code changed.
- **Authors:** Amos Glenn, with Claude (encoding, scoring, drafting).
- **Sources:**
  - **The action-map example of round four.** Cathy Moore, "Action mapping example: a full walkthrough, from business goal to job aid", https://blog.cathy-moore.com/action-mapping-example/. Read again for this round, as text. The company in it is invented.
  - **The seed** (`scripts/seed_data.js`): two learning needs, each resting on one piece of descriptive evidence.
- **License:** the example is copyright Action Mapping SRL, with no open license. It is described here by counts and short labels of my own.
- **Held in:** the repository only.

## Result in brief

1. **Decided in the end (Amos): a diagnosis is a class of its own, for both approaches, with no parent shared with the need.** A parent over the two was chosen first and withdrawn the same day (Section 8).
2. **By the condition as written, a cause would get a class of its own.** Condition 1 fails: three fields of the one record are used by causes alone.
3. **Evidence attaches one way to both.** The link with a confidence serves a cause as it serves a need.
4. **The answer attaches one way only by reversing an accepted field.** A need's answer is named on the objective, as a child names its parent. A cause's answer is not its child.
5. **A need and a cause are not two of a kind. One explains the other.** The source ties every cause to the goal and only some to an action. The link a cause most surely has is to the need.
6. **One question spans both, weakly.** Its answer splits by kind at once.
7. **Conditions 1 and 5 disagreed, and the rule hid it.** One asks how the two are built, the other how they read. A parent class with a class for each answers both.
8. **This does not show that no wider record exists.** It shows the need is not its second kind.

---

## 1. Why this test

- ADR-0083's Status named the i-JAC case as what would settle the question. Round five had encoded it two days earlier. It reports no diagnosis.
- A second design with causes would show whether a cause's fields are stable. Whether its record should be wider turns on a second kind of thing, not a second design.
- A cause, as round four found it, has four properties:
  1. It is a conclusion of analysis, not the evidence. Five causes rest on a few bodies of evidence.
  2. It is about the world, not a flaw in the design.
  3. It bears on a design record.
  4. Work is built to answer it.
- `LearningNeed` has the first, second and fourth. ADR-0083 weighed three homes for a cause and never weighed it beside the need.

---

## 2. What was compared

Eight records.

| | Record | From |
| --- | --- | --- |
| N1 | A need: designers do not know how AI systems work | The seed |
| N2 | A need: designers cannot judge AI output | The seed |
| G1 | A need: too many orders are returned, with a baseline, a target and a date | The example's goal, read as a need in round four |
| C1 | A cause in the environment: the scorecard rewards short conversations | The example |
| C2 | A cause in the environment: the fit notes cannot be searched during a chat | The example |
| C3 | A cause of knowledge: two rules are needed at hand, not in memory | The example |
| C4 | A cause of skill: the conversation takes judgment that comes with practice | The example |
| C5 | A cause of consequences: nobody sees what a poor recommendation leads to | The example |

Two shapes.

| Shape | What it is |
| --- | --- |
| **B** | `LearningNeed` as it stands, and a class of its own for a cause |
| **C** | One record for a conclusion of analysis, with a kind (need, cause). "Conclusion" is a working word here, not a proposed name |

---

## 3. The condition

As written in ADR-0083 before the encoding. C is chosen if all five hold. B is chosen if any of 1 to 3 fails. If 1 to 3 hold and 4 or 5 does not, it is a tie, and a design from another approach is encoded next.

1. **No dead fields.** Every field of the one record means something for both kinds, or is optional with no rule by kind. One field used by a single kind is allowed; two is a fail.
2. **Evidence attaches one way.**
3. **The answer attaches one way.** Keeping two directions, by kind, is a fail.
4. **One question spans the kinds.**
5. **Amos judges them one sort of thing,** listed together.

---

## 4. The eight in one record (shape C)

```
Conclusion, kind need × 3
  N1   evidence: 1 link, confidence High         answered by 4 objectives
  N2   evidence: 1 link, confidence Medium       answered by 3 objectives
  G1   evidence: 2 links (the baseline figure, the sales data)
                                                 answered by 5 actions
       its target value, date and owner          ← no field, in either shape

Conclusion, kind cause × 5
  C1   bears on G1                               status: answered; a management decision, in text
  C2   bears on one action                       status: answered; a change to a tool, in text
  C3   bears on two actions                      status: answered; a job aid, in text
  C4   bears on one action                       answered by practice activities
  C5   bears on G1                               answered by one scenario; and an explanation, in text
       evidence: three bodies (six interviews, a week of transcripts, the expert)
                 the source does not say which cause rests on which
       confidence: not stated
       kind of cause                             ← text (ADR-0083 open question 3)
```

The fields the one record needs to hold all eight without loss:

| Field | Used by a need | Used by a cause |
| --- | --- | --- |
| Label, description | 3 of 3 | 5 of 5 |
| The reasoning from evidence (`rationale` today) | 3 of 3 | 5 of 5 |
| Kind | 3 of 3 | 5 of 5 |
| Evidence, by a link with a confidence | 3 of 3 | 5 of 5, by the encoder's guess at which body |
| What answered it, as records | 3 of 3 | 2 of 5 |
| Priority | 0 of 3 | 0 of 5 |
| What it bears on | 0 of 3 | 5 of 5 |
| Status | 0 of 3 | 5 of 5 |
| What was done, as text | 0 of 3 | 4 of 5 |

- **A need has no status because it needs none.** Whether it was answered is read from its objectives. A cause needs one because four of the five were answered partly or wholly outside the design, where there is no record to name.
- **A need bears on nothing.** It is where the design starts. A cause always bears on something.
- **`priority` is used by neither kind here.** The seed sets none and the example ranks nothing.

---

## 5. The conditions, scored

| Condition | Result | Why |
| --- | --- | --- |
| 1. No dead fields | **Fails** | Three fields are used by causes alone: what it bears on, status, and what was done as text. Counting status and its text as one, two. The limit is one |
| 2. Evidence one way | **Holds** | The link with a confidence serves both. The cost for a cause: up to fifteen link records where a set would be five fields, and a confidence per pair that this source never states |
| 3. The answer one way | **Holds, at a cost** | Naming the answers on the conclusion serves both on paper. For a need it reverses `LearningObjective.generatedBy`, which is accepted and built, against ADR-0004, and it drops "one need per objective". Naming them on the answer gives every class of design record a new field, which ADR-0083 already weighed and set aside |
| 4. One question spans the kinds | **Holds, weakly** | "What did the analysis conclude that nothing answers?" is one query over one record and two over two classes. No evidence in these eight supports both a need and a cause, so "what rests on this evidence?" has nothing to span |
| 5. One sort of thing | **Holds** (Amos) | "Different shapes that serve similar purposes"; Section 7 |

**By the rule, shape B.** Condition 1 fails, whatever condition 5 says. The rule was not followed; Section 7 says why.

Amos approved the condition with its threshold, and I said the threshold was the part I was least sure of. So the reading of each of the three fields is set out above for overruling. Could each mean something for a need? A status and its text could: a need the project decided not to pursue has nowhere to say so today. What it bears on could not.

---

## 6. What this round shows

### A cause explains a need

- **The source ties causes to the goal first.** It reports them as reasons the measure is where it is. It names an action for three of the five. Round four noted the same: causes are reported by cause, not by action.
- **So the two are not peers.** In the one record, five of the eight would point at one of the other three. Records of one class that explain each other differ in role, and the differences in Section 4 follow from that: the thing explained has a measure and a target; the thing that explains it has something it bears on and a state.
- **The method agrees.** It asks what the gap is, then why it exists, as two steps.

### The two answers are two relations

- **An objective is derived from a need.** It restates part of the need as intent. That is why the objective names the need, as a child names its parent (ADR-0004).
- **An activity built to answer a cause is not derived from it.** Its place is in its module, and it is aimed at the action (ADR-0082 decision 8). The cause is why it exists.
- **One field can hold both. One meaning cannot.** A need's answers are targets. A cause's answers are artifacts, and often nothing in the graph.

### For ADR-0083

| Point | What it suggests |
| --- | --- |
| A cause's surest link is to the need | Its "bears on" is the need, or the targets it blocks where the design says which. ADR-0083 decision 1 had it the other way round |
| The link with a confidence fits a cause | A cause could rest on evidence as a need does. But this source states no confidence, per pair or at all |
| The example names a source for one cause of five | "Which evidence supports which cause" may be as rarely stated as the diagnosis itself |
| Decision 2, the link to what answered a design issue | Untouched. A cause's class would want the same link |

### For the wider record

- **The need is not its second kind.** That is all this round can say.
- **Whether another approach holds one** (what is known about the learners, a result of task analysis, a conjecture) is still open, and no fixture in the corpus has one.
- **If one is found later,** a parent class over it and the cause could be added then. Whether a loaded class can change its parent in place is not verified (ADR-0076, Verification).

---

## 7. For Amos: condition 5

The eight, listed as one client would list them, with the kind shown. The question: do these read as one sort of artifact, differing in kind?

| Kind | Label | Rests on | Bears on | What answered it |
| --- | --- | --- | --- | --- |
| Need | Designers do not know how AI systems work | A conference survey of 47 designers (High) | | 4 objectives |
| Need | Designers cannot judge AI output | Observation in three organizations (Medium) | | 3 objectives |
| Need | Too many online orders are returned; a baseline, a target and a date | The baseline figure; the sales data | | 5 actions |
| Cause | The scorecard rewards short conversations | Interviews, transcripts | The returns need | A quality measure added by the manager (text) |
| Cause | The fit notes cannot be searched during a chat | Interviews, transcripts | One action | The notes put into the chat tool (text) |
| Cause | Two rules are needed at hand, not in memory | The expert | Two actions | A one-page job aid (text) |
| Cause | The conversation takes judgment that comes with practice | Interviews, transcripts | One action | A simulation, a scenario, weekly challenges |
| Cause | Nobody sees what a poor recommendation leads to | Interviews, transcripts | The returns need | A scenario; the sponsor's explanation (text) |

**Amos's judgment (9 December 2026):** needs and causes are different shapes that serve similar purposes.

### What followed

- **Conditions 1 and 5 argue for different shapes,** as Amos pointed out before judging. Condition 1 asks whether the two are built alike, and they are not. Condition 5 asks whether they read as one sort of thing, and they do. The rule let condition 1 decide and so hid the disagreement.
- **The test compared two shapes and left out a third,** which the schema already uses for this: an abstract parent with a class for each kind. `LearningEvidence` stands over `LearningMetric` and `DescriptiveEvidence` in the same way.

| Condition | Under a parent with two classes |
| --- | --- |
| 1 | Met. Each class keeps its own fields; the parent holds what both use |
| 2 | Met, if the evidence link points at the parent |
| 3 | No longer asked. Each class keeps its own direction |
| 4 | Met. The spanning question is one query over the parent |
| 5 | Met. A client lists the parent and shows the kind |

- **Three ways on were set out:** a class for the cause alone; that class now and a parent when a third kind appears; the parent now. Claude leaned to the second.
- **Amos decided: the parent now,** over `LearningNeed` and a class for the cause, while it is cheap, expecting more kinds to come. Withdrawn later the same day (Section 8).

---

## 8. Later the same day: the parent withdrawn

- **Amos asked where "cause" came from.** The example's page was read again. It uses neither "cause" nor "barrier". Its step is "find out why they aren't doing it", and it says "problems" and, twice, "findings". "Diagnosed causes" was round four's wording, taken unsaid from human performance technology, where cause analysis follows the measuring of a gap.
- **Amos's observation.** The need and the goal are the two records that serve similar purposes in the two approaches. The approach from needs to objectives has no place for a diagnosis of the need, which is a fault in it, and both approaches need one.

| Role | From needs to objectives | Action mapping |
| --- | --- | --- |
| The gap, with its evidence | A need | A goal |
| What people should come to do | An objective | An action |
| Why the gap exists | No place | "Find out why they aren't doing it" |
| What is built in answer | Activities and questions | Practice, job aids, changes to the work |

- **The seed bears it out.** Each of its two needs ends its `rationale` in a diagnosis: knowledge "absent rather than merely incomplete", and the "absence of evaluative criteria rather than poor judgment". Each rules one explanation out.
- **So this round's test compared two rows of that table,** not two kinds of one thing. Its eight records are three needs and five diagnoses of one of them. Section 6's "a cause explains a need" was the same point, not followed through.
- **A misconception is close kin:** an evidenced explanation of why learners get an objective wrong, with work built to answer it. ADR-0082 decision 7 makes it a target and decision 8 says a diagnosis is not one.
- **Decided (Amos):**
  1. No common parent for a need and a diagnosis.
  2. A diagnosis is a class of its own, `Diagnosis`, for any approach. ADR-0083 is revised for it.
  3. A misconception is left out of the class for now, as an open question.
- **Raised by Amos, and decided the same day:** a need and a goal want neither a common parent nor a kind. A measured goal is a need, as round four had it; round five's published goal was a target and not a need (ADR-0082 decision 11). `LearningNeed` is renamed `Need` by the same decision, since the old name supposes the diagnosis.

---

## 9. Encoder decisions

- **G1 as a need,** as in round four.
- **Which cause bears on what.** The source names an action for C2, C3 and C4. C1 and C5 are tied to the goal only.
- **Which evidence each cause rests on.** The source names the expert for C3 and nothing for the rest. The other four are given the interviews and transcripts, as a guess.
- **Answers by record.** C4 by the three practice activities and C5 by the scenario. ADR-0083's Context counts one activity built to answer one cause; this reading counts two causes with records to name. Nothing above turns on it.
- **Status and its text counted as two fields.** Counted as one, condition 1 still fails.

---

## 10. Limits

- **One teaching example for the causes,** invented and tidy, the same one as round four.
- **The seed's needs are fixtures,** written to show the schema.
- **On paper.** Nothing was written to a store and no client was tried.
- **The encoder scored four of the five conditions.** Claude drafted the condition and the encoding both.
- **It tests one candidate for a second kind.** It cannot show there is none.
- **The diagnosis as a record for both approaches rests on one teaching example and two sentences of the seed.**

---

## 11. Next

1. **ADR-0083, revised the same day,** holds the class. Six of its questions were settled that day as recommended; the misconception is left open.
2. **The core's open questions,** before its records are accepted.
3. **The misconception,** with the first design that holds one.
