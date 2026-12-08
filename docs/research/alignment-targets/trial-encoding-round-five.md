# Trial Encoding, Round Five: A Real Action Map

A seventh design written out by hand: the action map from a published case study of a real project. It is the check on round four, which used a teaching example written by the method's author. Follows `trial-encoding-round-four.md`.

- **Status:** run on 7 December 2026. No schema or code changed. No decision taken.
- **Authors:** Amos Glenn, with Claude (encoding, scoring, drafting).
- **Source:** Benoit, A. (2025). From Blueprinting to Action Mapping. *International Journal of Advanced Corporate Learning*, 18(4), 42–54. https://doi.org/10.3991/ijac.v18i4.58579. CC BY 4.0, copyright retained by the author.
- **How it was read:** in the journal's own viewer, in a browser. The full text was extracted and all nine figures were looked at, the full map at magnification. Node counts by color were checked by a script over the figure's pixels. Neither shell open to the session could reach the journal's site, so no copy of the PDF is saved.
- **Held in two places:** the claude.ai project (`claude/trial-encoding-round-five.md`) and the repository (`docs/research/alignment-targets/`), with the same text.

## Result in brief

1. **The real map is not the method's map.** It has no measured goal, no diagnosis and no responses outside training, and its designer added four kinds of element. Several of round four's results do not carry over (Section 10).
2. **The goal here is a target, not a need.** It stands where a learning outcome stood. Round four said a goal is a need; that holds for the teaching example only.
3. **The design needs tiers among targets it holds:** a goal, six behaviors under it, eight practice opportunities under those. The core drafts have no link between two held targets except prerequisite. Declarations by unit and role carry the tiers here, by implication only.
4. **A practice opportunity is two things at once.** It is written as a statement of what is practiced, drawn as an activity, and built as a group of screens. Each way of recording it leaves one question the core drafts cannot phrase.
5. **The fork's condition is not met, a second time.** There are no diagnosed causes at all, and goal and behaviors differ by tier, not by kind.
6. **The units fit exactly, with no placeholder.** A series of micro-credentials, a micro-credential, a micro-learning and a lesson are a program, a course, a module and a lesson.
7. **Questions exist and assessment does not,** as in the tutor. Counting practice is again the figure the design needs.
8. **The paper's counts and its figure disagree.** The text says 13 information items and 12 Challenge items. The figure shows 14 and 14 by label.

---

## 1. What was compared

- **Core drafts:** ADR-0076 to ADR-0079 and ADR-0071 as revised, with today's schema beneath them.
- **Three families** and **one type with kind fields:** the two shapes of the fork, as in rounds three and four.

---

## 2. What the source contains

| Thing | Count | Notes |
| --- | --- | --- |
| Micro-credentials planned | 4 | Each has three micro-learnings, one per learning outcome, each with several lessons |
| Maps made | 4 | One is shown in full, for one micro-learning |
| Goal | 1 | A statement of performance with no measure, baseline, target or date. The paper classes it as an interpersonal skill |
| Job behaviors | 6 | Each joined to the goal by a drawn arrow |
| Practice opportunities | 8 | Three joined to a behavior by a drawn arrow; five by placement, two of those confirmed by a table in the paper |
| Information items | 14 by label | 10 knowledge (3 marked as exemplars), 3 job aids, 1 hook. The paper's text says 13 |
| Challenge items | 14 by label | 12 in the challenge color; 2 in the information color, holding longer notes. The paper's text says 12 |
| Arrows from a practice opportunity to its items | 25 | Two Challenge items have no arrow. One knowledge item hangs from the hook |
| Other links | 3 | The hook to a knowledge item, dashed; a red dashed chain through the three job aids, unexplained |
| Diagnosed causes | 0 | The training slide shown to the expert mentions discussing why people do not act. Nothing is reported |
| Responses that are not training | 0 | The job aids are information inside the course |
| Assessments | 0 | |
| Questions | some | One Challenge is shown as built: three multiple-select questions with feedback. One attitudinal question closes the lesson |
| Lessons described | 1 | One behavior, two practice opportunities, 15 to 20 minutes |
| Versions of that lesson's branch | 2 | The lesson's own figure differs from the full map: labels changed, one item gone, two arrows added |

- **The counts reconcile if the hook is not counted as information** and the two long notes are not counted as Challenges. That is my inference. The lesson's figure shows the same gap of one.
- **The designer sets his two approaches side by side** in one figure. Learning outcome, learning steps, activities and assessments, and instructional content on one side. Performance goal, job behaviors, practice opportunities, and information on the other.
- **The approach changed during the project.** Work began from learning outcomes and moved to action maps, on three stated criteria and after weighing one alternative.
- **Two people made the maps:** the curriculum developer and one subject-matter expert. Three other roles reviewed.

---

## 3. What a practice opportunity is

| Reading | A practice opportunity is | A Challenge is | Information is | What the core drafts cannot phrase |
| --- | --- | --- | --- | --- |
| **(a) An activity** | A practice activity that targets a behavior | Questions used inside it | Other activities in the lesson, with no link to the practice | "Which information supports which practice?" |
| **(b) A target** | A third tier under the behavior | A practice activity that targets it | Activities that target it too | "Is every behavior served by practice?", which needs a roll-up through tiers |

- **For (a):** the method and the map both call it practice.
- **For (b):**
  - Its labels are statements of what is practiced.
  - A table in the paper lines up goal, behavior and practice opportunity as three columns.
  - The one built example is three screens, and the schema has no group between a lesson and an activity.
  - The designer added Challenges because the practice opportunities needed spelling out.

I encoded reading (b). Reading (a) changes the lines marked below.

---

## 4. Encoding in the core drafts

```
Program    the series of four micro-credentials          ADR-0078's own example
 └ Course   one micro-credential
    └ Module  one micro-learning                          declares the goal
       └ Lesson × 6, one per behavior                     declares its behavior (Primary)
                                                          and its practice opportunities (Supporting)

Targets    1 goal, 6 behaviors, 8 practice opportunities  15, in three tiers; all `LearningObjective` today
Tiers      carried by which unit declares what, and by role   ← no link between two held targets
                                                                except prerequisite
The goal's class, "interpersonal skill"                   ← no field; `bloomsLevel` is another scheme

Activities
  14 Challenges ─targets─▶ their practice opportunity     12 drawn, 2 by placement
  14 information items ─targets─▶ theirs                  13 drawn, 1 through the hook
  activity type: Practice for a Challenge; Reading or Video for knowledge;
                 no value for hook, exemplar, job aid or reflection
Questions
  the Challenge shown as built: 3 multiple-select questions, used inside the activity
  the closing attitudinal question                        ← no item type lacks a right answer
Lesson     order of activities: `sequence`                duration: no field
Approach   a `DesignNote` on the course, category Other: the criteria, the alternative, the switch

Coverage, unit = the micro-learning
  assessed    0 of 15                                     no assessment exists
  targeted    practice opportunities: 8 of 8 (by practice: 8; by information: 7)
              behaviors: 0 of 6          goal: 0 of 1     everything hangs one tier down
  the design's question, "is every behavior served by practice?": not without a roll-up
```

Under reading (a) the eight practice opportunities are activities that target the behaviors, so `targeted` reads 6 of 6 for behaviors. The Challenges become questions inside them, and the 14 information items lose their link to the practice they serve.

---

## 5. Encoding in three families

```
F1  action map      IntentFramework     goal, 6 behaviors, 8 practice opportunities: Intent · Work
                                        joined by partOf: the tiers are links, not implications
Units declare as above
No domain model: nothing was diagnosed.   No reference framework: nothing outside is cited.
Coverage over Work items; a roll-up along partOf can be defined
```

- **One family is in use.** Nothing strains and nothing is tested.
- **The profile has to admit a practice opportunity as an item,** which the method's own profile would not. That is the local variant the fixture list expected.

---

## 6. Encoding in one type with kind fields

```
Set "micro-learning action map", held
  kinds: goal, behavior, practice opportunity       basis: decided, for all 15
  links between targets by rule: part of
Units commit as above
```

- **`basis` says nothing here.** Every value is the same.
- **The three kinds differ only by tier.** They carry no fields of their own.

---

## 7. Encoder decisions

- **A practice opportunity as a target** (Section 3).
- **One lesson per behavior.** Assumed from the one lesson described.
- **Five practice-to-behavior links taken from placement.** The concise-conversations practice under the professionalism behavior is the least certain.
- **The goal as one record.** The paper does not say whether it is the micro-learning's learning outcome or replaced it.
- **The two long notes counted as Challenges,** by their labels.
- **Labels reworded and shortened** in the appendix.

---

## 8. Scores

| Question | Core drafts | Three families | One type with kind fields |
| --- | --- | --- | --- |
| 1. No home | A link between two held targets; the goal's classification and the steps it prescribes; the kind of an information item; an attitudinal question; a lesson's duration; the red chain through the job aids; the choice of approach, except as a note | The same, less the link | The same, less the link |
| 2. Forced duplication | None | None | None |
| 3. Two roles or kinds | A practice opportunity is a statement and a group of activities | The same | The same |
| 4. Unphrasable | "Is every behavior served by practice?" under reading (b), or "which information supports which practice?" under reading (a); "were the prescribed steps applied to every practice opportunity?" | The last. Under reading (a), the second as well | The last. Under reading (a), the second as well |
| 5. Scoping | Selected: one goal per micro-learning, six behaviors, eight practice opportunities. Left out: nothing stated. Decided by: the developer and one expert, stated | The same | The same |

---

## 9. What this round shows

### About the core drafts

| Record | Finding | Change it suggests |
| --- | --- | --- |
| ADR-0078 | The four levels fit with no placeholder. A set of micro-credentials is one of the record's own examples of a program | None; confirmed |
| ADR-0077 | Declarations at module and lesson, with `role`, carry three tiers of target. This is the first use seen for `Supporting` at lesson level | None |
| ADR-0077, ADR-0076 | The tiers are only implied. A unit that declares two parents would lose which child belongs to which | A candidate record: a link between two held targets, or a decision that declarations are enough. ADR-0071's relations already include broad, narrow and contributes, toward outside targets only |
| ADR-0076, open question 5 | This goal is not a need. Round four's answer, widen `generatedBy`, covers a measured goal and not this one | Keep the question open, with two cases |
| ADR-0079 | Questions sit inside practice and no assessment exists, as in the tutor | The `practiced` relation, now asked for by two designs |
| ADR-0079 | "Is every behavior served?" needs a roll-up through tiers of held targets. ADR-0071 defers a roll-up read until a second client | This design is a client for it |
| ADR-0071 | Not exercised. Nothing outside is cited as a target | None |
| Review candidate O2 | The goal is classed by a scheme that is not Bloom's, and the class prescribes four steps of instruction | Evidence for classification as scheme and value |

### About the artifact side (Problem 7)

- **Five kinds of information** in one map: knowledge, exemplar, hook, job aid and, in the later version, reflection. `ActivityType` can say reading or video.
- **A question with no right answer** has no item type.
- **Nothing groups activities inside a lesson.** A practice opportunity built as three screens has no record unless it is a target.
- **No assessment,** in a design for a credential. The paper says its former approach may over-attend to aligning outcomes with assessments.

### About what an approach is

| Round four said the approach supplies | In the real case |
| --- | --- |
| A test for a well-formed target | Kept. The behaviors are observable on the job |
| A link from every action to a measured goal | The link is kept. The measure is gone |
| A diagnosis before anything is built | Not reported |
| Practice as the default relation for coverage | Kept |
| Information attached to practice, and little of it | Kept |

The designer also added four kinds of element, a classification with prescribed steps, and a comparison of approaches before choosing. Three things follow for the record on approaches.

- **Its checks should report and never refuse.** A real design that names the method skipped two of its five features.
- **An approach is a dated decision of a unit, with reasons.** It changed once during this project.
- **A designer's vocabulary of elements is open** and changed between two versions of one branch. Most of it names artifacts, not targets.

### About the fork

| Condition for choosing one type with kind fields | Result |
| --- | --- |
| Goals, actions and diagnosed causes must sit in one set and be handled differently | Not met. There are no causes. Goal, behaviors and practice opportunities sit in one set and are handled alike, tier apart |

- **Neither shape strains,** because the design holds one sort of thing: statements of performance at three grains.
- **Nothing here asks for a class per kind of target.** The same designer lines up goal, behavior and practice opportunity with outcome, learning step and activity in the approach he left.
- **The question round four left open is untouched.** This design holds nothing that rests on evidence.

### What it changes in round four's option C

Round four listed what both halves of the test agreed on. With this round:

1. **Whose a target is stays a class boundary.** Unchanged.
2. **A goal is a need when it is measured and evidenced, and a top-tier target when it stands where an outcome stood.** Corrected. Neither case needs a Purpose kind.
3. **A unit declares any target directly.** Unchanged, and used at two levels here.
4. **`basis` is dropped.** Unchanged. It said nothing in this design.
5. **Tiers among held targets need an answer,** by declarations alone or by a link. New.

---

## 10. Corrections to earlier claims

- **"A goal is a need, not a target"** (round four, and the restatement's §9.5). True of the teaching example. False here.
- **"The action map needs one new kind of target."** This one needs no new class at all.
- **"A placeholder course and module."** A property of an example with no course. The real project is a course.
- **"No questions anywhere."** The real map has questions, inside practice.
- **Round four's five things an approach supplies.** Two are absent in practice.
- **The fixture list's counts** for this map are the paper's text. The figure shows one more information item and two more Challenge items by label.
- **My caveat on round four holds.** A tidy example written to teach a method showed the method, not its use.

---

## 11. Limits

- **One map of four is shown,** for one micro-learning.
- **Read from a figure 1,770 pixels wide.** A few words inside long labels were unclear. No finding rests on them.
- **Five links are inferred from placement,** and the number of lessons from one example.
- **Readings (a) and (b) are my framing.** The paper does not pose the question.
- **Three screens of the built course were seen,** no more.
- **On paper.** Nothing was written to a store.

---

## 12. Next

1. **Choose how to close the fork.** Option C stands, amended as in Section 9.
2. **Decide how tiers are held:** by declarations alone, or by a link between two held targets.
3. **Decide what a practice opportunity is.** It matters more for an action-mapping tool than for the schema.
4. **Encode the baseline of plan step 4 next:** a course map and a curriculum map with levels. Tiers and depth are now the open questions in the core, and a curriculum map has both.
5. **Decide the changes to the drafts** that rounds three to five suggest.

---

## Appendix: the map as read

After Figure 4 of Benoit (2025), CC BY 4.0. Labels are reworded and shortened. "Drawn" and "placement" say how the practice opportunity is joined to its behavior.

| Behavior | Practice opportunity | Information | Challenges |
| --- | --- | --- | --- |
| Listen actively on a call | Active listening strategies (placement) | Knowledge: what active listening is and is not | An audio mini-scenario |
| Show empathy | Balance empathy with professionalism (drawn) | Knowledge: active against empathic listening. Knowledge: empathic phrases | Identify empathic phrases. Acknowledge the difficulty |
| Be aware of bias | Question your starting point (drawn) | Knowledge: bias | Identify bias |
| Set expectations on a call | Clarify the process and timelines (drawn) | None | Pick out from a transcript what to clarify (information color, with a note) |
| Be professional on a call | Phone etiquette (placement) | Knowledge: jargon to avoid. Exemplars: a video of good and bad cases. Knowledge: etiquette guidelines | Find the jargon. Listen for tone. Match the caller's pace. Mini scenarios. Good and bad examples (no arrow). Let the caller set the pace (information color, no arrow) |
| | Concise conversations (placement) | Exemplars: concise and wordy samples. Job aid: tips for concise messages | Identify concise conversations |
| Build trust on the first call | Curious conversations (placement; stated in the paper's table) | Hook: a video on curiosity, leading to knowledge: what curiosity is. Exemplar: its benefits from the caller's side. Job aid: curious phrases | Mini scenarios with curious phrases |
| | Caring conversations (placement; stated in the paper's table) | Job aid: conversation starters | Mini scenarios with caring phrases |
