# Trial Encoding, Round Two: Content-First and Studio

> **Status (2026-12-07): a dated snapshot, kept as written.** This is a copy of the document
> `claude/trial-encoding-round-two.md` from the claude.ai project "Armature Development and Demo",
> placed here so that the architecture decision records that cite it (ADR-0071 as revised, ADR-0076
> to ADR-0079, and the note of 2026-12-07 on ADR-0060) have their evidence in this repository. It
> is not a decision and changes nothing in the schema or the API; where it and a decision record
> disagree, the record holds. Documents it cites as `claude/...` are beside it in this folder under
> the same file names. Its spelling and its terms are its own: "intent", "framework", "scope" and
> "Candidate A and B" are used as they were on the day, and `intents-scope-restatement.md` (Section
> 4) says how those words changed. Copied by retyping from the project's copy, since the project's
> documents cannot be moved as files; the project's copy is the original.

Two more real designs written out by hand against the candidate models, and this time against the real schema as well. Follows `claude/trial-encoding-two-fixtures.md`.

- **Status:** run on 5 December 2026. No schema or code changed. No decision taken.
- **Authors:** Amos Glenn, with Claude (encoding, scoring, drafting).
- **Sources:** read through page fetches that return a structured summary. Statements are short paraphrases. Counts were checked by script against the fetched rows.
- **Schema:** read from `schema/schema.json` in the repo (35 classes, 20 enums), with ADR-0029, ADR-0030 and ADR-0075.

## Result in brief

1. **Across four fixtures, the decided model with five small amendments records these designs as well as the facets model does.** The evidence so far does not justify the larger restructure I leaned toward.
2. **My D7 criticism was not borne out.** Nothing in four designs needed a spine that was not an intent framework. The rule that did the damage is the role binding: coverage only over Aspiration items.
3. **Topics belong in the model as items.** They appear in all four fixtures, and in the content-first course they are the only structure that ties sessions, lectures and cases together.
4. **The real schema cannot save either round-two design.** `LearningActivity.targets` needs at least one objective, and neither source supplies one to link to.
5. **The authority split is still untested.** No fixture so far contains an external hypothesis such as a KC model.

---

## 1. What was compared

- **Real schema:** as it stands in the repo today.
- **Candidate A:** decided model plus adoption, as in round one. Two things from the review are assumed: `targets` is optional and widened to intents, and the objectives profile keeps ADR-0075's intent kinds and its "evidenced by activity" rule.
- **Candidate B:** facets plus commitment record, unchanged from round one.

Schema facts that matter below:

| Fact | Where |
| --- | --- |
| `LearningActivity.targets` needs at least one `LearningObjective` | schema, ADR-0013 |
| `ActivityType` has Reading, Video, Simulation, WorkedExample, Discussion, Practice, Reflection, Other | schema |
| `ItemType` has eight question formats; none is a paper, a talk or a performance | schema |
| `Assessment` requires a `Module`; `Module` requires a `Course` | schema |
| Coverage counts distinct items placed in a module's assessments, per declared objective | ADR-0029 |
| Any document can carry `externalRefs` and hashed `attachments`; neither has identity of its own | ADR-0030 |
| `DesignNoteCategory` includes `ScopeDecision` | schema |

---

## 2. Fixture 3: HST.151 Principles of Pharmacology (MIT OCW, Spring 2005)

Sources: https://ocw.mit.edu/courses/hst-151-principles-of-pharmacology-spring-2005/ (syllabus, calendar and readings pages).

### What the source contains

- **No objectives.** The overview names the subject area. The readings page adds one sentence of emphasis: mechanisms of action and principles of therapy, not detail about individual drugs.
- **17 sessions.** Sixteen carry lectures (30 lecture slots, 23 distinct topics once multi-part topics are merged). Session 11 is also the midterm; session 17 is the final.
- **Topics recur.** Pharmacokinetics runs in session 2 and again in session 7.
- **24 named cases across 13 sessions,** led by students. The syllabus says cases cover topics that lectures skip or treat briefly. One case topic, pharmacogenetics, is also a lecture topic, so there are 46 distinct topics.
- **One required textbook** for all 16 readings, given as page ranges. One page range is assigned in two sessions. Fourteen optional papers across 10 sessions.
- **Graded work:** a case presentation, a drug evaluation report, a problem set, a midterm and a final. No weights. Exam contents are not published.
- **A clinical demonstration session** is mentioned without detail.
- **About 85 activities in all:** 30 lectures, 16 readings, 14 optional papers, 24 case discussions, 1 demonstration.

### Encoding in the real schema

```
Course "HST.151"
└ Module "Course sessions"            forced: assessments and links need a Module
   ├ 17 Lessons
   ├ LearningActivity × 85             lectures get activityType Other: there is no Lecture value
   │    targets: at least one objective required     ← none exist; no activity can be saved
   ├ Assessment × 2 (midterm, final)   no items known
   └ report, problem set, presentation: no ItemType fits

Sanctioned workaround: placeholder objectives (ADR-0011). Every activity would target a placeholder.
Textbook:  ExternalRef (system Other, ISBN) repeated on 16 reading activities; page ranges as text
Emphasis:  DesignNote, category ScopeDecision, on the Course          ← works as designed
Topics:    label and description text only
Coverage:  no declared objectives, so nothing to report
```

### Encoding in Candidate A

```
Course "HST.151"
  └─declares (primary)─▶ F1 "HST.151 topic outline"     IntentFramework (topic-outline profile)
        46 topics      Intent · Organizer
        A1 "mechanisms and principles over drug-by-drug detail"     Intent · Aspiration (Understanding)

Session n ─declares─▶ its topics
Lecture ─targets─▶ topic (30)        Case discussion ─targets─▶ case topic (24)
Readings and papers: no targets; tied to topics only through their session
Exams ─assesses─▶ nothing stated

Spine coverage (Aspiration): one item, A1, with no stated links
Topics: traversal only, because Organizers are not checked
"Not drug-by-drug detail": DesignNote, ScopeDecision
```

### Encoding in Candidate B

```
Unit "HST.151"; sub-units: 17 sessions
  F1 "HST.151 topic outline"   held     46 topics · role Organizer · basis decided;  A1 as in A

Commitments
  Course ─takes on─▶ 46 topics, A1
  Session n ─takes on─▶ its topics
  Course ─declined─▶ "drug-by-drug detail"     rationale: emphasis on mechanisms
                                                ← the first disposition taken from a source

Lecture ─teaches─▶ topic (30)        Case discussion ─teaches─▶ case topic (24)

Coverage, target topics, relation teaches:  46 of 46 (22 by lecture only, 23 by case only, 1 by both)
Coverage, target topics, relation assesses: unknown; exam contents are not published
```

### Encoder decisions

- **Sessions.** Lessons inside one placeholder Module in the real schema; sub-units in B.
- **Topic identity.** Multi-part topics merged into one item each.
- **A1.** I turned the one sentence of emphasis into an aspiration. That is an inference from the source's wording.
- **The textbook.** Encoded as a material reference. It could instead be a referenced framework with chapters as items, since the course selects from it by page range the way a unit selects from standards. Not done here.
- **Case presentations.** Activity and assessment at once. Encoded as an activity plus a separate assessment record.

---

## 3. Fixture 4: MIT Architecture Core 1 Studio

Source: https://architecture.mit.edu/sites/default/files/course-documents/23fa-4.151-syll-var-instr.pdf

### What the source contains

- **Three layers of goals:**
  - Ten "responsibilities and opportunities" whose subject is the teaching team (welcome the cohort, make drawing and making central, build healthy work habits, inspire forms of agency).
  - Three pedagogical objectives (abstract thinking and representation; three-dimensional skill; how structure shapes design).
  - Four completion requirements (turn an idea into a proposition; sustain iterative research; move across modes and scales; use conventions clearly).
- **Four evaluation criteria:** completion, rigor of process, clarity of representation, progress over the term.
- **Three exercises** of about 2, 4 and 8 weeks. Each builds on the last, adding site, program and building systems. Deliverables are not specified.
- **Four reviews.** Thursday workshops, tutorials and talks have no named topics.
- **No stated link** from any exercise or review to any objective or requirement.
- **Left open on purpose:** the design position each student takes.
- **A shared aim across the Core sequence** is stated above the level of this studio.

### Encoding in Candidate A

```
Course "Core 1 Studio"
  └─declares (primary)─▶ F1 "Core 1 studio aims"     IntentFramework (objectives profile with intent kinds)
        P1…P3    pedagogical objectives       Intent · Aspiration (Capability or Understanding)
        R1…R4    completion requirements      Intent · Aspiration (Performance, judged qualitatively)
        O1       a design position of the student's own     Intent · Aspiration (Expressive)
        F1…F10   faculty responsibilities     Intent · none of the four roles fits
        E1…E4    evaluation criteria          no item type

Artifacts
  Exercises × 3      activity and assessed work, in sequence
  Reviews × 4        assessment with no items
  Thursday sessions  activities with unnamed topics

Spine coverage: 0 of 8 aspirations by stated links
ADR-0075's rule would report them "evidenced by activity" once someone links them
Core-wide aim: needs a scope above Course
```

### Encoding in Candidate B

```
Unit "Core 1 Studio"
  F1 "Core 1 studio aims"   held
     P1…P3, R1…R4, O1    role Aspiration · basis decided
     F1…F10              no role fits: the subject is the teaching team
     E1…E4               criteria held as items

Commitments
  Studio ─takes on─▶ P1…P3, R1…R4
  Studio ─delegated to each student─▶ O1       ← records what the syllabus leaves open
  Exercise n ─takes on─▶ nothing stated

Coverage over any target set: nothing by stated links
```

### In the real schema

- Exercises are activities and need a target. Three objectives exist, but the syllabus maps none of them, so saving means inventing links.
- A review is an `Assessment` with no items. Its required `randomize` field has no meaning.
- Coverage would report every objective uncovered.

### Encoder decisions

- **O1.** The syllabus does not state it as an aim; it states what is left open. I made it an item so it could be recorded.
- **Faculty responsibilities.** Kept as items with the role flagged as missing.
- **The working spine.** The studio is organized by its exercise sequence. Neither candidate treats a sequence of activities as a spine; the artifact graph alone carries it.

---

## 4. Scores

### Pharmacology

| Question | Real schema | Candidate A | Candidate B |
| --- | --- | --- | --- |
| 1. No home | Topics; lecture type; paper and talk item types | Topics only as "intents"; lecture type; item types | Lecture type; item types |
| 2. Forced duplication | Placeholder objectives; textbook reference × 16 | Textbook reference × 16 | Textbook reference × 16 |
| 3. Two roles | Case presentation is activity and assessment | Same; topics are Organizers used as the spine | Same two, neither blocked |
| 4. Unphrasable | Everything: nothing saves | "Is every topic taught?" by traversal only | Phrasable as coverage |
| 5. Scoping | Emphasis as a ScopeDecision note | The same note; sessions declare topics | Topics taken on; one item declined with a reason |

### Studio

| Question | Candidate A | Candidate B |
| --- | --- | --- |
| 1. No home | Faculty responsibilities (no role); evaluation criteria; Core-wide aim | Faculty responsibilities (no role); Core-wide aim |
| 2. Forced duplication | None | None |
| 3. Two roles | Requirements are aims and criteria; exercises are activity and assessment | Same |
| 4. Unphrasable | "What does each exercise add?" needs topics as items | Same |
| 5. Scoping | Open position as an Expressive intent | Open position as a delegated commitment |

**Where the candidates differ in round two:** the role binding on topics, and how a declined or delegated item is recorded. On the studio they tie.

---

## 5. What four fixtures show together

### The candidates

Every difference found so far can be closed inside the decided model:

| # | Amendment to the decided model | Fixtures that need it |
| --- | --- | --- |
| 1 | Adoption: an intent may adopt a referenced item | UbD unit |
| 2 | `contributesTo` allowed toward reference items, not only match strength | Clerkship |
| 3 | Coverage takes a target set; roles supply the default, not the limit | UbD unit, pharmacology |
| 4 | Optional disposition and reason on a declaration (declined, delegated) | Pharmacology, studio |
| 5 | A role for commitments the teaching team makes; topics accepted as items | Studio, UbD unit; all four for topics |

- **With these five, A and B fit the four designs equally well.** B remains simpler to describe. That is not enough to justify replacing three families with one item class.
- **The family name strains.** Under A, 46 topics and ten faculty responsibilities are all called intents.

### Both candidates

| Finding | Fixtures |
| --- | --- |
| Content or topic items | 4 of 4 |
| Assessment that is not a set of items (global rating, rubric-scored project, talk, paper, review) | 4 of 4 |
| Alignment left implicit | 3 of 4 |
| Work that is activity and assessment at once | 3 of 4 |
| Criteria with no home | 2 of 4 |
| Commitments about the experience or by the teaching team | 2 of 4 |
| A scope above the course | 2 of 4 |
| Spine is a sequence of activities, not a set of items | 1 of 4 |

### The real schema

- **`targets` with a minimum of one is the first thing to change.** It blocks both round-two designs whichever model wins.
- **Enum gaps:** no Lecture activity type; no item type for a paper, a talk or a performance.
- **What worked:** the `ScopeDecision` note held the course's one scoping statement, and a repeated `ExternalRef` is adequate for one textbook. The shared `Asset` record is not yet needed.

### Corrections to my review

- **D7.** Withdrawn in its strong form. Standards enter the spine by adoption, and a topic outline is a framework the designer decided. The role binding is the rule to fix.
- **"The decided model cannot cope."** It copes with five amendments.
- **Shared materials.** Not pressing at this scale.
- **Levels as depth of contribution.** Still not seen in any fixture.
- **Still standing:** the role contract (confirmed in two fixtures, plus a missing role), and the implicit-alignment finding.
- **Still untested:** the authority split against an external hypothesis, and profiles that carry behaviour.

---

## 6. Next

1. **Test the untested part.** One fixture with an external hypothesis: an OLI skill map, or a course built on a published concept inventory. This is the case where I expect three families to strain.
2. **Encode the action map** for the Purpose and Work roles and the "don't train" disposition.
3. **Then write the ADR** from the evidence: the decided model, the amendments that survive, topics as items, and optional `targets`.
