# Trial Encoding: Two Fixtures Against Two Candidate Models

> **Status (2026-12-07): a dated snapshot, kept as written.** This is a copy of the document
> `claude/trial-encoding-two-fixtures.md` from the claude.ai project "Armature Development and
> Demo", placed here so that the architecture decision records that cite it (ADR-0071 as revised,
> ADR-0076 to ADR-0079, and the note of 2026-12-07 on ADR-0060) have their evidence in this
> repository. It is not a decision and changes nothing in the schema or the API; where it and a
> decision record disagree, the record holds. Documents it cites as `claude/...` are beside it in
> this folder under the same file names. Its spelling and its terms are its own: "intent",
> "framework", "scope" and "Candidate A and B" are used as they were on the day, and
> `intents-scope-restatement.md` (Section 4) says how those words changed. Copied by retyping from
> the project's copy, since the project's documents cannot be moved as files; the project's copy is
> the original.

A first test of the encode-before-build method. Two real designs are written out by hand against two candidate models, then scored. Companion to `claude/intent-frameworks-review.md` and `claude/fixture-corpus-examples.md`.

- **Status:** trial run on 5 December 2026. No schema or code changed. No decision taken.
- **Authors:** Amos Glenn, with Claude (encoding, scoring, drafting).
- **Sources:** both were read through page fetches that return a structured summary. Item statements below are short paraphrases, not the source wording. Counts were checked by script against the fetched rows, not against the original documents.

## Result in brief

1. **The method works, but these two fixtures separate the candidates only narrowly.** Candidate B is cleaner on three points. Candidate A copes with both designs once adoption is added.
2. **Adoption or a commitment record is necessary.** Without one, the decided model cannot record which four standards a unit takes on.
3. **The largest finding applies to both candidates.** Real designs carry alignment in layout and wording, so an honest encoding has very few links and coverage reads near zero.
4. **Four kinds of thing have no home in either candidate:** content items, planned evidence without an artifact, rubric scales, and principles about the experience.
5. **Two of my earlier criticisms were not borne out here:** levels did not appear as depth of contribution, and D7 did not bite in either design.

---

## 1. The candidates

### Candidate A: decided model plus adoption

Section 8.1 of the review, with one addition (marked).

```
Framework (abstract): name, version, owner, state, profile
├─ IntentFramework      can be a spine; can be published
├─ DomainModel          based on evidence; siblings may compete
└─ ReferenceFramework   source, publisher, external version, manifest

Item (abstract): statement, framework, itemType, state, provenance
├─ Intent          role: Aspiration | Work | Purpose | Organizer
│                  adopts → ReferenceItem (whole | narrowed)        ← added
├─ ModelElement    evidence status
└─ ReferenceItem   stub: system, identifier, version, fingerprint

ScopeDeclaration:  scope, framework, primary | secondary
Declaration:       module or lesson → Intent, with sequence, role, rationale
Classification:    record, scheme, value, source, confirmed

Relations
  Artifact → Intent          targets, assesses
  Artifact → ReferenceItem   covers
  Intent → ReferenceItem     alignment with SKOS strength
  Intent → Intent            partOf, requires, contributesTo, frames

Rules
  Only an intent framework can be a spine (D7).
  Spine coverage is computed over Aspiration intents; Organizers are traversed, not checked.
```

### Candidate B: facets plus commitment record

```
Framework: name, version, owner, state, profile
           custody: held | referenced   (referenced adds source, version, manifest)

Item: statement (or stub when the framework is referenced), framework, itemType
      role:  Aspiration | Work | Purpose | Organizer
      basis: decided | evidenced | published

Commitment: unit (program | course | module | session | assessment), item
            disposition: taken on | declined | delegated
            depth (optional), source: assigned | chosen, sequence, rationale
            Writing an item in a unit's own framework creates a taken-on commitment.

Relations
  Artifact → Item   teaches, assesses        (any item, either custody)
  Item → Item       partOf, requires, contributesTo, frames, matches (SKOS strength)
  Classification is a claim to an item in a referenced scheme; there is no separate mechanism.

Rules
  A spine is a unit's taken-on commitments.
  Coverage takes a target set, a relation and a unit; roles supply defaults only.
```

---

## 2. Fixture 1: Psychiatry clerkship, University of Minnesota

Source: https://med.umn.edu/md-students/academics/faculty-expectations

### What the source contains

| Obj | Gist | Methods | Subdomain codes | EPAs |
| --- | --- | --- | --- | --- |
| 1 | Rapport, empathy, patient education and advocacy | AM002 | PC4, PC5, ICS1, ICS2, ICS3, P1, P3, P6 | 7 |
| 2 | Psychiatric history, mental status exam, case presentation | AM002, AM011 | PC1, KP2, ICS3, P3, P7 | 1, 5, 6 |
| 3 | Seeking feedback, reflection, finding own gaps | AM002 | none | none |
| 4 | Composure that reassures patients, families and team | AM002 | PC5, KP3, P3, P5, IPC1 | 8, 9 |
| 5 | Reliability, respect, ethical conduct | AM002 | P3, P4, P5, PPD2, PPD4 | 8, 9 |
| 6 | Basic quality-improvement methods | AM002, a truncated code | none | 7, 13 |
| 7 | Consent, commitment law, confidentiality limits | AM002 | PC5, P4 | 11 |
| 8 | Prioritized differential diagnosis | AM002 | PC3, PC6, KP1, KP2 | 2, 7, 12 |
| 9 | Diagnostic tests and procedures | AM002 | PC1, PC2, KP1, KP2 | 3, 12 |
| 10 | Somatic treatments: indications and risks | AM002 | KP2, ICS3 | 4, 5, 6, 12 |

- Each row also names two to four of nine graduation competency domains. Rows 3 and 6 map at domain level only.
- Totals: 10 objectives; 35 links to 21 subdomains; 5 domain-only links; 20 links to 12 EPAs; 12 method links.
- EPA 10 appears in no row. Objective 3 has no EPA.
- EPAs and subdomains are given by number or code only. No levels of entrustment or proficiency are given.
- Rows 8 to 10 sit under a preamble listing the disorders and emergencies they cover.
- The page does not say who made the mappings or why. It notes that the page and the course syllabi can disagree.

### Encoding in Candidate A

```
Course "Psychiatry clerkship"
  ├─declares (primary)───▶ F1 "Psychiatry clerkship objectives"   IntentFramework
  ├─declares (secondary)─▶ F2 "UMN graduation competencies"       ReferenceFramework
  │                           (21 subdomain stubs, 4 domain stubs; the manifest supplies the rest of the hierarchy)
  └─declares (secondary)─▶ F3 "AAMC Core EPAs"                    ReferenceFramework (12 stubs)

O1…O10                  Intent · Aspiration · F1
PC1…IPC1                ReferenceItem · F2      identifier only
EPA1…EPA13, not EPA10   ReferenceItem · F3      number only

O2 ─aligned (Broad? Related?)─▶ EPA1, EPA5, EPA6         20 links of this form
O2 ─aligned (Broad? Related?)─▶ PC1, KP2, ICS3, P3, P7   35 links, plus 5 to domain stubs
Classification(O2, scheme "assessment method", AM002)     12 of these
Reference coverage of F3: 12 of 13; EPA10 reported as a gap
```

### Encoding in Candidate B

```
Unit "Psychiatry clerkship"
  F1 "Psychiatry clerkship objectives"   held
  F2 "UMN graduation competencies"       referenced
  F3 "AAMC Core EPAs"                    referenced
  F4 "Assessment method vocabulary"      referenced

O1…O10                  role Aspiration · basis decided
PC1…IPC1                role Aspiration · basis published
EPA1…EPA13, not EPA10   role Work · basis published
AM002…                  no role fits a method type

Commitments
  Clerkship ─takes on─▶ O1…O10      implicit
  None to EPAs or competencies. The page maps objectives to them; it does not say the clerkship takes them on.
  EPA10: no record. A disposition could be added; the source gives no basis for one.

O2 ─contributesTo─▶ EPA1, EPA5, EPA6          20 links
O2 ─contributesTo─▶ PC1, KP2, ICS3, P3, P7    35 links, plus 5 to domains
O2 ─assessedBy─▶ AM002, AM011                 12 links; needs a predicate the sketch lacks
```

### Encoder decisions

- **Family of the graduation competencies (A only).** They are the school's own outcomes, so an intent framework to the school and a reference framework to the clerkship. I encoded them as reference.
- **Relation to EPAs and competencies.** The table expresses contribution, not similarity. A offers only SKOS strength toward reference items, so every link needs a strength the source never states.
- **Methods.** The page names method types, not instruments. I used a classification in A and a claim in B. A third option is to invent three placeholder assessments.
- **Role of objective 2.** It reads as work to be performed. I kept Aspiration.

---

## 3. Fixture 2: "Shaping Community" UbD unit, Trinity University collection

Source: https://digitalcommons.trinity.edu/educ_understandings/256 (Alexander Serna-Wallender, 2013; CC BY-NC-SA 3.0).

### What the source contains

- **Unit:** grade 8 advisory, teamwork and critical thinking, 18 sessions.
- **Stage 1:** four New Jersey standards codes (9.1.8.C.1, C.2, A.1, A.2); four understandings; four essential questions; five knowledge items; seven skills. That is 24 items. (An earlier read counted eight skills; confirm against the PDF.)
- **Stage 2:** one performance task in three phases (research and poster; service; presentation). Three rubrics with 13 criteria in total, on scales of 4, 4 and 3 levels. Other evidence: reflections, debriefs, journals.
- **Stage 3:** 18 sessions with about 40 activities. Each session names one essential question and states an objective. There are ten distinct objectives; sessions 7–8, 9–11 and 13–18 repeat one each.
- **Sessions per essential question:** 3, 5, 3 and 7.
- **Stated links between sessions and desired results:** session to essential question (18). Nothing else. No session, rubric or task cites a standard, understanding or skill.
- **Links by wording only:** session 13's objective follows standard A.2 closely; session 4's objective echoes a skill.
- **Not stated:** why these standards, or what was left out. The unit credits another teacher's project and rubrics as its source. It describes an experiential approach where grades matter less.
- Sessions 7 to 9 use an "ABCDE" model that the unit never defines.

### Encoding in Candidate A

```
Module "Shaping Community"
  ├─declares (primary)───▶ F1 "Shaping Community desired results"   IntentFramework (UbD profile)
  └─declares (secondary)─▶ F2 "NJ standards 9.1"                     ReferenceFramework (4 stubs; version not given)

In F1
  G1…G4    Intent · Aspiration · adopts ▶ C.1, C.2, A.1, A.2      4 wrapper intents
  U1…U4    Intent · Aspiration (understanding)
  Q1…Q4    Intent · Organizer         Qn ─frames─▶ Un
  K1…K5    Intent · Aspiration (knowledge)
  S1…S7    Intent · Aspiration (skill)
  L1…L10   Intent · Aspiration (session objective)

Artifacts
  18 lessons, about 40 activities
  PT "Make a Difference project"     assessment, and the activity of sessions 13–18
  R1…R3 rubrics                      13 criteria and three scales: no item type

Stated
  Lesson n ─declares─▶ Ln            18
  Lesson n ─declares─▶ one of Q1…Q4  18
Spine coverage: 0 of the 20 Stage 1 aspirations by stated links
Essential questions: reachable by traversal only
```

### Encoding in Candidate B

```
Unit "Shaping Community"; sub-units: 18 sessions
  F1 "Shaping Community desired results"   held (UbD profile)
  F2 "NJ standards 9.1"                    referenced (4 stubs)
  F3…F5 rubrics                            held; criteria as items; the scales have no home

Items: U1…U4, Q1…Q4, K1…K5, S1…S7, L1…L10 as in A. No wrappers.

Commitments
  Unit ─takes on─▶ C.1, C.2, A.1, A.2          source: chosen (implied); rationale: none given
  Unit ─takes on─▶ U, Q, K, S items            implicit
  Session n ─takes on─▶ one of Q1…Q4           18
  Session n ─takes on─▶ Ln                     18
  PT ─takes on─▶ 13 rubric criteria

Coverage, target Q1…Q4 over sessions: 4 of 4 (3, 5, 3, 7)
Coverage, target the four standards: 0 of 4 by stated links
```

### Encoder decisions

- **Same or different objective.** The unit restates one objective across several sessions. I merged them into ten.
- **Session 13 and standard A.2.** The wording nearly matches. I did not link them, because the source does not.
- **Pairing questions with understandings.** The unit lists them in parallel. I added `frames` links on that basis, which is an inference.
- **Rubrics.** A has no item type for criteria; B holds them as three more frameworks. Neither is satisfying.

---

## 4. Scores

| Question | Psychiatry · A | Psychiatry · B | UbD · A | UbD · B |
| --- | --- | --- | --- | --- |
| 1. No home | Disorder list; method types (forced into classification) | Disorder list; method types (no role fits) | Rubric criteria and scales; "ABCDE" model; experiential principle | Rubric scales; "ABCDE" model; experiential principle |
| 2. Forced duplication | None here | None | 4 wrapper intents | None |
| 3. Two roles or kinds | Graduation competencies are two kinds at once | None beyond objective 2 | Essential questions are Organizers used as the working spine; the task is assessment and activity | Same two items, but nothing blocks either use |
| 4. Unphrasable questions | "Which objectives contribute to EPA 6?" only as a match strength; "Is EPA 10 absent on purpose?" | Both phrasable; the second has no answer in the source | "Is every essential question served?" by traversal only, not as the unit's coverage | Phrasable as coverage |
| 5. Scoping | Derived: 12 of 13, reported as a gap | Derived: 12 of 13; a disposition slot exists, unused | Selection recorded through adoption; no dispositions | Selection recorded directly; dispositions available, unused |

**Where the candidates differ:** B is ahead on rows 3 and 4 for both fixtures, and on row 2 for the unit. They tie on most of row 1 and on what the sources actually say for row 5.

---

## 5. What the trial shows

### About the candidates

- **Relations to referenced items.** A's SKOS-only alignment is the wrong relation for the clerkship table, which expresses contribution. This is the clearest defect in A, and it is small to fix inside A.
- **Role binding.** The unit's essential questions are its only stated link between sessions and desired results. A's rule that Organizers are not checked hides the unit's real structure from its default figure.
- **Wrappers against commitments.** Four wrapper intents and four commitment records cost about the same. The difference is conceptual, not practical, at this size.
- **Adoption is not optional.** The decided model without it has only a framework-grain declaration, which cannot say "these four standards".
- **D7 was not tested.** Both designs have an intent spine once adoption exists.

### About scoping

- **Scope appears in two forms.** The unit declares its scope (four standards listed as goals). The clerkship's scope is derived from its mappings (twelve EPAs reached through objectives). A commitment record must not demand explicit commitments where a design only maps.
- **Dispositions are absent from both sources.** Neither says what was declined or why. The slot in B stayed empty. This supports recording dispositions as optional, and it suggests they will rarely be imported.

### About both candidates

- **Alignment is mostly implicit.** The unit states 18 links between its sessions and its desired results, and all of them go to essential questions. Its standards, understandings and skills have none. Any coverage figure on an imported design will read near zero until links are inferred, and inferred links are proposals, not facts.
- **Things with no home in either model:**
  - Content items: the clerkship's disorder list and the unit's undefined "ABCDE" model. Two independent cases.
  - Planned evidence without an artifact: method types attached to objectives.
  - Rubric scales, and to a lesser degree rubric criteria.
  - Principles about the experience.
- **Stubs and manifests held up.** Both designs cite reference items by code alone. The truncated method code is the case a manifest catches.

### About my earlier review

- **Levels.** I expected depth of contribution (Introduced, Reinforced, Mastered). The clerkship table has none. Levels appeared only as rubric scales.
- **Mixed families in one template.** Adoption handles the UbD case without strain.

---

## 6. Next

1. **Encode the two fixtures most likely to split the candidates:** the content-first pharmacology syllabus and the studio syllabus. Both are fully read. Both test D7 and the role contract directly, which this trial did not.
2. **Then the action map,** which needs its figures transcribed first.
3. **Carry the implicit-alignment finding into the objectives tool plan.** It affects the import story and what a first coverage figure should say, whichever model wins.
4. **Decide whether content items belong in the model.** Two cases in two fixtures is enough to raise the question before the ADR.
