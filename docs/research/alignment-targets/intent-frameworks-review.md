# Intent Frameworks in Armature: How We Got Here

> **Status (2026-12-07): a dated snapshot, kept as written.** This is a copy of the document
> `claude/intent-frameworks-review.md` from the claude.ai project "Armature Development and Demo",
> placed here so that the architecture decision records that cite it (ADR-0071 as revised, ADR-0076
> to ADR-0079, and the note of 2026-12-07 on ADR-0060) have their evidence in this repository. It
> is not a decision and changes nothing in the schema or the API; where it and a decision record
> disagree, the record holds. Its spelling and its terms are its own: "intent", "framework",
> "scope" and "Candidate A and B" are used as they were on the day, and
> `intents-scope-restatement.md` (Section 4) says how those words changed. Copied by retyping from
> the project's copy, since the project's documents cannot be moved as files; the project's copy is
> the original.

**A review document on how Armature should represent learning objectives, action maps, knowledge-component models, competencies, threshold concepts and the other ways instructional designers state what learning is for.**

- **Status:** decisions taken in discussion on 4 December 2026; not yet written as an ADR; no schema or code changed.
- **Authors:** Amos Glenn, with Claude (analysis, drafting).
- **Audience:** a second reviewer, human or AI, asked to criticise the reasoning and offer other ideas.
- **Related records:** `docs/research/learning-objectives-literature.md` (the literature review), ADR-0075 *Kinds of Learning Intent* (Proposed, now to be superseded), ADR-0071 *External Alignment* (Proposed), `docs/knowledge-components-plan.md`, the position paper *Keeping the Why* (v2, draft 3), and the working memo *Kinds of Learning Intent in Armature: Two Recommendations* (a claude.ai doc that holds the first analysis and a short decision log).

---

## How to use this document

Sections 1–3 set out the premise: what Armature is, what the schema assumed, and what the literature review found that put the assumption in question. Section 4 surveys the kinds of intent in use. Section 5 is the first analysis, with its two recommendations. Section 6 follows the discussion that overturned part of that analysis, step by step, with the reason for each change. Section 7 lists the decisions with their rationale. Section 8 describes the model that results, with two worked examples. Sections 9–11 cover what changes, what is still open, and the strongest objections we know of. Section 12 asks reviewers specific questions.

If you have ten minutes, read the summary below, Section 7 and Section 11.

## Summary

Armature's schema put the learning objective at the centre of the graph: needs generated objectives, activities had to target at least one, items assessed them, modules declared them, and every coverage and trace query walked from them. A literature review for a planned objectives-writing tool found that the objectives model is contested as a definition of intended learning, suits training better than education, and is resisted when forced on designers who think in other terms.

The first response (ADR-0075) added a "kind" field to objectives. A deeper analysis then observed that the many ways of stating intent differ less in wording than in the kind of claim they make, and proposed two alternatives: keep the objective as the one first-class intent with everything else as claims about it (Recommendation A), or make every intent system a framework of first-class intents (Recommendation B). It recommended A now, with design "seams" to move to B later.

Discussion overturned that recommendation. The decisions:

1. **Identity, not only computation, earns a node.** Misconceptions and program themes deserve records even though Armature computes nothing like coverage over them.
2. **Go abstract now, before the objectives tool.** Objectives become *the first intent framework able to act as a spine*, not the spine itself. Build **action mapping** alongside objectives to avoid overfitting.
3. **Three kinds of framework, distinguished by their authority:** **intent frameworks** (the designer's decision: objectives, action maps, UbD), **domain models** (evidence: KC models, misconceptions, threshold concepts), and **reference frameworks** (agreement or mandate: standards, competency frameworks, published EPA lists).
4. **Profiles are reusable plans; frameworks are instances;** each kind of framework holds its own family of items (`Intent`, `ModelElement`, `ReferenceItem`).
5. **An intent framework can be published** as a reference framework, which is how program outcomes and mandates reach course teams.
6. **Reference links use stub nodes plus a per-version manifest;** artifacts may link directly to reference items.
7. **As much plurality as possible:** designers on one hub may use different intent frameworks; computations bind to roles, not to profiles; any scope can declare the frameworks it uses; governance, if needed, is hub configuration.
8. **Process models (ADDIE, SAM) are not intent frameworks.**
9. **No migration constraint:** nobody uses Armature yet, so the schema can change completely.

---

## 1. The premise

### 1.1 What Armature is

Armature is an open schema and API for recording instructional design: the artifacts of a course (objectives, assessment items, activities, modules) and, above all, the named relations between them and the reasons behind those relations. It runs on TerminusDB (with a file-backed store for local use), exposes a hub API, and is extended by plugins: CoQui (assessment item authoring), Crosswalk (alignment to outside frameworks, ADR-0071), Lint (design checks), a planned knowledge-component tool, and a planned objectives-writing tool, which prompted this work.

Two demo narratives matter here. **Narrative 1** traces outcome data back through the graph: a cohort performed poorly, these are the items they struggled with, these are the objectives those items assess, this is the module that declared them, this is whether the module's coverage was adequate. **Narrative 2** shows CoQui querying the hub during item authoring to surface under-assessed objectives. Both walk through objectives.

### 1.2 What the position paper commits Armature to

The paper *Keeping the Why* (v2, draft 3, 19 October 2026) sets the commitments any decision here is judged against:

| Commitment | What it means for intents |
| --- | --- |
| A system of record for design: artifacts, named relations, history with reasons | Whatever an intent is, it needs identity, history and recorded reasons |
| Relations are claims: attributed, revisable, sometimes competing (DataShop's competing KC models; CaSS assertions; Herman et al.'s agreement figures, kappa about .55–.58 at fine grain against .71–.74 broad) | An alignment between an objective and a competency is a claim with an author, not a fact |
| Records describe, not prescribe; pluralism (the Larnaca declaration), not neutrality | Record a design in its own terms; say openly where categories carry values |
| Lesson 1: capture where the work happens | Intents are recorded in tools designers already use |
| Lesson 2: don't demand structure before it is understood | Free text always allowed; structure offered, then earned |
| Lesson 3: keep records revisable, with history | Kinds, classifications and alignments change without losing what was said |
| Lesson 4: benefit the person recording now | Every field pays the designer back in the same session |
| Lesson 5: something must sustain the record | Accreditation, review norms and organizational purpose keep records alive |
| Describe, never execute | No adaptive engine; no learner data in the graph; nothing aggregated by person |
| Design intelligence computed on read | Coverage, alignment, trace and impact are queries whose meaning depends on what they run over |
| Design practice made comparable across institutions, through export profiles | Comparison travels through exports, not a shared database |
| Standards referenced, not duplicated (CASE) | Outside frameworks are pointed at, versioned and fingerprinted |
| AI as a reviewable collaborator | Agent output is a proposal until a person attests (principle P5) |
| A capability enters the hub only when two plausible plugins need it | The two-client test |
| Objections conceded, including "the schema puts the learning objective at the centre … declared as such" | Whatever is chosen should be stated as a choice |

### 1.3 What the schema assumed

Before this work the schema had 35 classes. The ones that matter here:

- `LearningObjective` was documented as "a measurable statement of intended learning outcome" and "the central node in the Armature artifact graph". It carried an optional `bloomsLevel` (enum Remember…Create) whose documentation said items "should assess at the same or higher cognitive level", and an `ObjectiveState` (Draft, Active, Deprecated, Archived).
- `LearningNeed` (rationale, priority) generated objectives through `generatedBy`; `NeedEvidenceLink` tied needs to `LearningEvidence` (interviews, surveys, observation) with a confidence level.
- `LearningActivity.targets` was a set of `LearningObjective` with **a minimum of one**: every activity had to name an objective.
- `AssessmentItem` assessed objectives; `ModuleObjective` declared objectives in modules with sequence, role and rationale; `PrerequisiteRecord` ran between objectives.
- `DesignNoteCategory` included a `BloomsLevelChoice` value.
- `LearningMetric` and `LearningDataset` carried outcome data; a metric's `subject` could be any `DesignRecord`.
- ADR-0071 (Proposed) added `ExternalAlignment`: an objective aligned to an item in an outside system (CASE and others), with framework version, a fingerprint of the statement, a SKOS-style strength (Exact, Close, Broad, Narrow, Related), confidence, rationale, status and supersession. Its decision 5 said the aligned record is an objective.
- The KC plan (option b) added `KnowledgeComponent`, a design record finer than an objective and a hypothesis revised by evidence: it `supports` objectives, items `exercise` it, `assesses` stays the coverage predicate, and competing KC models come later (candidate ADR-0043).

In short, almost every read in the graph started from `LearningObjective`.

---

## 2. What the literature review found

### 2.1 The review in brief

The review was an integrative review with a structured search, run to inform the objectives-writing tool. It charted 205 claims from a core set of about 207 records, reading 71 of 86 open-access papers in full (abstract, method, results, discussion) and charting the rest at abstract level. Each claim carries an evidence type, a strength, a confidence and a reading depth. Abstract-only claims are marked "abs." The method is documented in the review itself and is not repeated here.

The review was about objectives. Of the 205 claims, 134 come from sources that say "objective", 55 "outcome", 8 "competency", 1 "KC" and 7 other terms. It did **not** search the other traditions of intent systematically, which matters for how much weight its findings can bear in this decision.

### 2.2 The findings that started this discussion

**Measurability is contested as a definition.** Whether measurability defines an objective is disputed in the scholarly literature itself. Critiques hold that the objectives model suits training better than education, frames learners too narrowly, or serves management more than teaching.

**Objective text does not carry its meaning alone.** Teachers sharing one plan taught different things; outcome statements read differently across programmes. A statement is an anchor for shared understanding, not a specification.

**Mandates are real, so the behavioural objective is not going away.** Accreditors and course-review standards (QM Standard 2, LCME, ABET) require outcome statements and their alignment.

**Mandated outcomes breed resistance; owned ones work.** The review's tension register sets accreditation requirements against evidence that ownership is what makes objectives useful. Its resolution for the tool: serve the writer first, export evidence second.

**Some goals don't fit the formal list.** Some legitimate goals are activity-bound and should not enter it; affective goals could not be written at lesson grain.

**Level alignment is weaker than the schema assumed.** Bloom's taxonomy behaves as a partial hierarchy at best, and level alignment between objectives and items predicted little about learning. The schema's "same or higher level" rule is not supported as a rule.

**Evidence that cuts against a graph-heavy tool.** Stating objectives does not reliably improve learning; linked objective databases have been built since 1970 with doubted savings; catalogues and maps decay without owners; some scholars see the apparatus as managerial control. The review's response was not to drop the graph but to change its purpose: the graph is worth keeping where it answers a question someone has at a moment they act (revision, review, accreditation evidence), and where its links are honest about being proposed, confirmed or stale.

**Terminology reverses across frameworks.** ABET's "program educational objectives" are broader than its "student outcomes", the opposite of everyday usage; competencies arrive through frameworks; KCs appear where objectives become "atomic".

### 2.3 What the review asked of the schema

The review produced twenty requirements and seven anti-requirements. The ones that bear on this decision:

| # | Requirement or anti-requirement |
| --- | --- |
| R1 | One canonical statement with optional structured parts, filled progressively |
| R4 | Classification as (scheme, value, source, confirmed) entries; Bloom as default scheme; schemes declare whether they are ordered |
| R6 | Agent output stored as proposals; a person confirms |
| R7 | Provenance: derivation type and source (need, framework element and version, library, copied objective, agent draft, mandate) |
| R8 | Mandated objectives locked for the course team |
| R9 | Meaning-change signals and staleness when a source version changes; no automatic propagation |
| R11 | Tiers with parent-child links and orphan checks |
| R13 | Audience renderings linked to the canonical statement, including a question form for learners |
| R14 | Import and reuse from vetted libraries (CASE frameworks, national sets) |
| R17 | Mapping completeness and link status shown wherever coverage appears |
| R18 | Per-framework terminology maps |
| A2 | Nothing required before saving |
| A3 | No agent classification or link stored as fact |
| A7 | No single field that mixes cognitive level and domain |

And it named five places where the schema was challenged: the "measurable" definition, the "same or higher level" rule, a single shared Bloom enum, a state model without supersession or mandates, and `generatedBy` as the only provenance.

### 2.4 The question the review could not answer

The review's first open question was whether non-behavioural objective types (capabilities, experiences, dispositions) should be first-class or tolerated as drafts that critique keeps flagging. That question is where this discussion began.

---

## 3. The first response: ADR-0075

ADR-0075 (*Kinds of Learning Intent, and Which Are First-Class*, Proposed 3 December 2026) proposed:

1. An optional `intentKind` on `LearningObjective`: Performance (default), Understanding, Expressive, Capability.
2. Critique and coverage rules that depend on the kind: behavioural checks for Performance only; Expressive and Capability objectives evidenced by activities reported as "evidenced by activity", not as uncovered.
3. A softer definition: "a statement of intended learning".
4. Neighbouring kinds left where they were: competencies with ExternalAlignment, KCs with the KC plan, rubrics as linked records.
5. An abstract `LearningIntent` parent named as the direction, triggered by the two-client test.

It considered four alternatives (kind field; family of types; objectives plus attached structures; leave other kinds to sibling tools) and left seven open questions. Amos then asked for a deeper look: at least two separate recommendations weighing pluralism, value to designers, not pre-designing schema, cross-institutional comparison and the paper's goals.

---

## 4. The kinds of intent

| Kind | What it is | How it is used | Needs from a schema |
| --- | --- | --- | --- |
| Performance objective (Mager, Tyler; QM) | Observable behaviour, optionally with condition and criterion | Alignment; accreditation; course review | Canonical text, optional parts, classification, item coverage |
| Classified outcome (Bloom revised, SOLO, Fink, Krathwohl affective) | An objective placed in a scheme | Level checks, program profiles | Several schemes, primary and secondary values |
| Understanding, transfer goal, essential question (Wiggins & McTighe) | UbD Stage 1 sorts desired results into transfer, meaning (understandings, essential questions) and acquisition (knowledge, skills) | Backward design | Kinds of desired result; questions attached to understandings; performance evidence |
| Expressive outcome, capability (Eisner; capability approach) | An encounter whose result is not fixed in advance; what learners are able to be and do | Arts, humanities, professional formation, learner-defined projects | Statements critique does not treat as defective; evidence through activity |
| Competency (CBE; CASE, CTDL-ASN, Rich Skill Descriptors, ESCO) | A quality of a person, usually published in a framework with identifiers and versions | Programs, credentials, skills-based hiring | References to outside frameworks with version and strength |
| Entrustable professional activity (ten Cate) | A unit of professional work, not a quality of a person: if a competency is the ability to do something, the EPA is the something | Health-professions curricula | Work described in context; links to the competencies it calls on; entrustment itself is learner data and stays out |
| Whole task, task class (4C/ID) | Authentic whole tasks in classes from simple to complex, with supportive and procedural information and part-task practice | Complex-skill training | Whole tasks that activities serve; a skill hierarchy |
| Action map (Moore; human performance technology) | A measurable business goal, the observable actions that reach it, practice for each action, minimum information; plus a diagnosis of whether training is the answer at all | Corporate learning, onboarding | A goal with a metric; actions as the unit of design; practice linked straight to actions; needs met by something other than training |
| Knowledge component (KLI) | A hypothesised mental structure or process a learner uses to do a step, fitted to performance data | Tutors, item analysis, learning curves | Model versions, competing models |
| Threshold concept (Meyer & Land) | A concept that is troublesome, transformative, integrative, irreversible and bounded, identified by inquiry | Curriculum review | A designation with evidence and rationale; published lists per discipline |
| Standard, program outcome (state standards, ABET, LCME, EQF/ELM) | Mandated statements at program or jurisdiction level | Curriculum maps, accreditation, credentials | Outside references, mandates, per-framework terms |
| Learning component (Learning Commons Knowledge Graph) | Granular skills or concepts that break standards into teachable parts, describing instructional intent at lesson, activity or assessment level | Content tagging; crosswalks derived from shared components (Jaccard similarity) | Fine-grained shared references; derived similarity |
| Common misconception | A recurring wrong idea learners hold, from teaching experience, research or item data | Distractor design, sequencing, remediation | Identity, provenance (one SME or the literature), evidence status |
| Learner goal, need (human-centred design, LXD) | What learners want and need, from research with them | Personas, journey maps, needs assessment | Design-time evidence about learners; room for learner-set intents; never individual learner data |

**What the evidence settles and does not.** The review covered objectives. Other traditions bring their own evidence: 4C/ID has meta-analytic support (Costa, Miranda & Melo 2022: twelve studies, d = 0.79); EPA reviews keep finding the EPA and competency concepts conflated; threshold-concept research reports methodological and definitional problems in identifying them, and one critique calls the idea inconsistently operationalized; action mapping is a practitioner method with little controlled evidence. None of this argues for privileging one kind. It argues for recording each as a claim with its basis.

**Organizations and learners.** Every intent is somebody's. Across sectors (colleges, K–12, health professions, corporate onboarding, workforce credentials) organizational needs reduce to four: justify (why this learning), map (to mandated or shared frameworks), evidence (did it work) and revise. Human performance technology (Gilbert's Behavior Engineering Model; Moore's diagnosis step) adds that training is one response among several, so a record that can only hold learning intents cannot record the decision not to train. Human-centred design adds that learner needs belong in the design record as design-time evidence, while individual learners' goals do not (describe, never execute); the design can record its *provision* for learner-set goals, and learner-facing renderings distinct from the organization's statement.

---

## 5. The first analysis: two recommendations

### 5.1 The observation that shaped it

Reading down the "what it is" column, the kinds turned out to be at least five different kinds of claim, each checked against something different:

1. **Aspiration:** what learners should come to know, do or be (objectives, understandings, capabilities, competencies as targets). Checked by alignment and coverage.
2. **Hypothesis:** what the domain and learners' minds are like (KCs, misconceptions, threshold concepts). Checked by evidence; competing versions are normal.
3. **Work:** what competent people do in context (EPAs, actions, whole tasks). Checked by authenticity and observation in context.
4. **Purpose:** why someone wants the change (business goals with metrics, mandates, needs). Checked by impact.
5. **Organizer:** devices that frame learning (essential questions, big ideas). Not checked.

A schema that treats all of these as objectives computes coverage over business goals and threshold concepts, which is meaningless. A schema with a class per theory computes nothing in common.

### 5.2 The decision rule it proposed

"A kind of intent earns its own record type only when Armature computes something different over it; otherwise it is a classification of an existing record, an alignment to an outside framework, or text." This was framed as the two-client test made specific. **It was later rejected in part (Section 6.1).**

### 5.3 Two kinds of comparison

"Cross-institutional comparison of design" turned out to be two different things:

- **Comparing what designs aim at** (do two nursing programs teach the same things?) needs shared reference frameworks, not shared internal intent kinds. Learning Commons adds crosswalks derived from shared fine-grained components.
- **Comparing how institutions design** (how much is assessed, how often rationale is recorded) needs shared predicates and roles, not shared content.

Neither needs a single internal ontology of intent kinds. This finding survived every later change.

### 5.4 The solution space

Ten shapes were considered: status quo plus free text; a kind field on objectives (ADR-0075); a class per theory; an abstract intent parent with children added by trigger; CASE-shaped frameworks of typed items with typed associations; classification only; plugin-registered types; a decentred, artifact-first graph; fixed purpose–intent–evidence layers; named intent models over shared artifacts. A class per theory, plugin-registered types and fixed layers were set aside (they fail the no-pre-design, comparison or honest-computation tests); the rest contributed parts.

### 5.5 Recommendation A: one designed intent, many lenses

Keep `LearningObjective` as the one first-class intent, redefined as "a statement of intended learning, in the design's own words", with four kinds. Everything else reaches the graph as a claim about it: classifications (Bloom, UbD category, *threshold concept*), alignments to outside frameworks (competencies, standards, EPAs), KCs under the KC plan, and a purpose added to `LearningNeed` (a measurable target, a metric link, and a response: met by learning, a job aid, a change outside learning, or deferred). `LearningActivity.targets` becomes optional. Small, quick, honest about its centre; its cost is that action-mapped, EPA-based and 4C/ID designs are translated into objectives.

### 5.6 Recommendation B: intents in frameworks, computed by role

Every intent system is a framework of first-class intents, the design's own or someone else's, with item types the framework declares and a role from a small hub set. Relations between intents are one kind of claim, generalizing ADR-0071. Computations are scoped by role. The fullest pluralism and the strongest comparison; its cost is structure no client yet needs and a migration of every read.

### 5.7 What it recommended

"A now, built with B's seams": eight cheap choices (kind as a scheme term; generic classification; ADR-0071's subject widened; a shared relation shape; a parameterized coverage engine; optional `targets`; CASE export of objectives; purpose shaped like a future intent) so that moving to B later would be a migration rather than a rewrite, with named triggers for each stage. Its summary line: A wins the tests about the next year; B wins the tests about what Armature claims to be.

---

## 6. How the thinking changed

| Step | Position before | Amos's challenge | Position after |
| --- | --- | --- | --- |
| 6.1 | A type must bring a new computation | Misconceptions and organizers matter to design and need records, though nothing like coverage is computed over them | Identity earns a node |
| 6.2 | A now, B later via seams | A borrows too much debt; switch to abstract intents before the objectives tool; build two at once | Abstract now; objectives as the first spine-capable framework |
| 6.3 | Frameworks as a container idea | How does a framework sit on a node? Does everything link to it? | Framework as scope; three kinds of link; profiles vs instances |
| 6.4 | Five roles across all intent kinds | Three different things: design approaches, domain models, domain frameworks | Three kinds of framework by authority; item families; publishing |
| 6.5 | Direct links to reference items in question | Should be allowed; how to capture them without mirroring the framework? | Stub nodes plus manifest |
| 6.6 | One spine per course, plurality staged | Allow whatever approaches designers want; maybe governance | Maximum plurality; computations bind to roles; scope declarations |
| 6.7 | Open questions | Action mapping second; coverage of references; no enforcement by course; names; no migration | Final settlements; "intent framework" |

### 6.1 Identity, not only computation, earns a node

**Challenge.** Adding a type can be about better modelling of the design process, not new computation. Common misconceptions are important to design decisions, though Armature would not compute coverage or usage over them. And a misconception raised by a subject-matter expert may not be common across the discipline; it may reflect the expert's own blind spot. Organizers such as themes or big questions may be important to a design spanning several courses or a whole program; they would not be computed but would improve the structure and the human understandability of the project.

**Analysis.** The rule had conflated two questions: whether something deserves a record at all, and whether the hub treats it specially. A better test is **identity**: a kind earns a node when designers need to refer to the same thing from more than one place, revise it, and attach provenance or rationale to it. Something that describes one record and nothing else is a property.

- A misconception has identity: several distractors target it, an activity addresses it, a note explains why it matters. The expert-blind-spot case is the strongest argument: "the SME says students commonly think X" is a claim with a source, distinct from "the literature documents X" and from "learners chose distractor B 40% of the time". Only a node can carry that provenance and later evidence for or against it.
- A program theme has identity: people rename it, argue about it and trace it across courses. Traversal is itself a computation; the first analysis's "nothing computed" was wrong.
- A Bloom level does not: nobody refers to "the same Apply" across records in a way that needs its own history.

**Side effect.** Misconceptions, threshold concepts and KCs are not *intents*: they are claims about the domain and learners' minds. This led to Section 6.4.

### 6.2 Go abstract before the objectives tool

**Challenge.** The best time to switch to an abstract class is before the objectives tool. Instead of treating learning objectives as the spine, create learning objectives as the first framework capable of acting as a spine. If this requires basic plans for a few other frameworks (KC models, action mapping, UbD), now is the time. Nothing is gained by pretending objectives have abstract intents; Recommendation A borrows too much technical debt. That does not mean implementing several frameworks at once, but building two together would avoid overfitting to objectives.

**Analysis.** A's eight seams were B written as promises: the debt is still borrowed, just spread out. The challenge's framing improved on both recommendations by turning **the spine into a role a framework plays for a scope**, not a class. A scope declares its spine; coverage, gaps and the narrative-1 trace are computed against it; every other framework overlays it. This also makes practice comparison cleaner: how well does each design cover its own declared spine, comparable across styles without pretending they are the same.

**Which second framework.** Three candidates were weighed by how hard they test the abstraction:

| Candidate | What it tests | Distance from objectives |
| --- | --- | --- |
| Action mapping | A different spine: practice targets actions directly, a purpose sits at the root, some needs get a "don't train" response | Furthest |
| KC models | An overlay that is not a spine: fitted to data, competing versions | Far, on a different axis; the KC plan already exists |
| UbD | Organizers and mixed aspiration types | Closest; too easy to map onto objectives to catch overfitting |

Action mapping was recommended and later chosen (6.7), with KC models, UbD, misconceptions and themes written as paper profiles.

### 6.3 How frameworks work

**Question.** How does a framework sit on a node, and does everything link to it?

**Answer.** A framework is a **scope, not a hub**. Three layers:

- A **profile** is a reusable plan: the item types, the role of each, the allowed relations, and the computations it supports.
- A **framework** is one instance of a profile, with an owner, a version, a source and a state.
- An **item** belongs to exactly one framework.

Three kinds of link:

1. **Membership:** each item points at its framework. This is the only edge into a framework from the item layer.
2. **Declaration:** a scope (program, course, module, project) declares the frameworks it uses; modules declare the specific items they take on, with role and rationale (today's `ModuleObjective`, generalized).
3. **Claims:** artifacts link to *items*, never to frameworks, and items link to items. "This item relates to AACN" is too vague to be a useful claim; "this item assesses objective O1, which is a close match to an AACN item" is precise, and the framework comes along through membership.

The framework is still a node, because ownership and mandates (R8), versioning and staleness (R9), export (one CASE package per framework), declaration, and program tiers (R11) all attach naturally at framework level.

**Profiles as data.** Profiles are records, not schema classes, so adding a misconceptions or themes profile needs no schema change; per-type fields are validated in the API layer. Real subclasses exist only where fields genuinely differ (an objective with optional parts and renderings; a purpose with a metric target).

### 6.4 Three kinds of framework

**Challenge.** Distinguish three things: design systems (learning objectives, action mapping), domain models (KC models, common misconceptions) and domain frameworks (national standards, competencies). Design systems are how designers think about the design process and guide it. Domain models are hypotheses about the structure of the learning domain, based on learning data and teaching experience; designers use them to decide the structure of the learning experience. Domain frameworks are agreed sets of ideas about a domain. Designers use all three for different decisions.

**Analysis.** The division names what really separates them: **what gives a set of items its authority, and so what may change it.**

| | Intent framework (first called "design system") | Domain model | Reference framework (first called "domain framework") |
| --- | --- | --- | --- |
| Authority | The designer's decision | Evidence: data, teaching experience | Agreement or mandate by a body |
| What revises it | A design decision, with rationale | New evidence; confirmed or retired | The publisher's next version |
| Competing versions | No: one current design | Yes, normally | Many coexist, each versioned |
| Owner | The design team | Its proposer, plus its evidence | Someone outside the design |
| Job in design | Guides the process; structures the record | Informs structural choices (sequence, practice, distractors) | Sets targets to align to and report against |

The earlier five roles were really one kind mixed with parts of another: Hypothesis is the domain model; Aspiration, Work, Purpose and Organizer are item roles inside intent frameworks.

**Two refinements.** First, method and instance separate in all three kinds ("Learning objectives" vs "NURS 1120 objectives"; "KC model" vs "Dosage KC model v1"; CASE format vs "AACN Essentials 2021"). Second, **the category depends on where you stand**: program outcomes are an intent framework for the committee that writes them and a reference framework for every course team that aligns to them. This became an explicit step: an intent framework can be **published** as a versioned reference framework derived from it, which handles mandates without a special flag.

**Hard cases.**

| Case | Kind | Why |
| --- | --- | --- |
| Threshold concepts, even published lists | Domain model | Publishing a hypothesis does not make it agreed; endorsement by a body does |
| Misconceptions from literature or concept inventories | Domain model, strong evidence | Still hypotheses, better supported |
| One SME's misconception | Domain model, weak evidence | Same kind; its evidence recorded honestly |
| Business goal and metric | Intent framework (action map) | An organizational purpose, not a claim about the domain |
| Essential questions, program themes | Intent framework | Organizers chosen by designers |
| AAMC Core EPAs vs a residency's own EPAs | Reference vs intent framework | Agreed by a body vs decided locally |
| Learning Commons learning components | Domain model used as reference | A published decomposition: authority from the publisher, content a hypothesis. The hardest case |

**Item families.** Each kind holds its own family: `Intent`, `ModelElement` and `ReferenceItem`. This also resolved the naming problem from 6.1: misconceptions are model elements, not intents.

### 6.5 Reference links without mirroring frameworks

**Challenge.** Artifacts should be able to link directly to a reference item, but an edge seemed to require the framework in graph form.

**Analysis.** An edge needs only the **identity** of the referenced item, not the framework's structure or content. ADR-0071 already separates identity (`ExternalRef`) from claim (`ExternalAlignment`). Four ways to capture a link were weighed:

| Option | Good at | Weak at |
| --- | --- | --- |
| a. Stub node per referenced item (system, identifier, version, fingerprint), created on first reference | Uniform queries; history and attribution | Stubs to manage; staleness |
| b. Identifier as a value on the link | No mirror; very light | Metadata repeated; no single place to flag a revision |
| c. Computed, not stored (through chains or from the source) | Nothing to maintain | Not attributable; fragile offline; not exportable |
| d. Per-version manifest of identifiers and hierarchy, without statements | Gap and roll-up questions | Refresh per version; licensing |

Identity alone answers "which artifacts touch standard X?" and "do two institutions aim at the same thing?" (shared identifiers are what make comparison possible). Gap and roll-up questions need the full list or hierarchy. Claims need storage. **Decision: a plus d**, with computed links shown as derived.

### 6.6 Plurality on one hub

**Challenge.** Allow designers to use whatever design approaches they want, even when another designer on the same hub uses a different one. This could get complex quickly; there would need to be a way to say which calculation on which framework to compute.

**Analysis.** Complexity grows at different rates depending on where plurality sits: across courses or teams (low), across modules in one course (medium), one artifact serving intents in two frameworks (low, since links are per intent), two designers disagreeing about the approach for one scope (high, and more a collaboration problem than a schema problem).

**Computations bind to roles, not to profiles.** Spine coverage is defined for Aspiration intents, practice in context for Work, impact trace for Purpose, traversal for any item, evidence and fit for model elements, reference coverage for reference items. The combinations to support are then a few computations against a few roles, not every computation against every profile. Roles survive as the contract between profiles and computations. A query names its computation, framework and scope; the declared primary framework is the default.

**Pros:** no translation tax; mixed organizations work; different approaches become a research asset. **Cons:** figures stop being self-explanatory, so every figure carries its computation, framework, scope and as-of date; roll-ups across approaches only go through shared reference frameworks or domain models; profile quality needs a core set plus an extension path; plugins must declare which roles they support; organizations will want to mandate approaches, which is a hub setting, not schema. **Decision: as much plurality as possible, with governance settings if needed.**

### 6.7 Final settlements

- **Action mapping** is the second intent framework, built with objectives.
- **Two coverage questions.** A direct artifact-to-reference link is about coverage *of the reference by the artifact*. The earlier question (whether such links count toward spine coverage) mixed two things. Spine coverage asks how well a scope's artifacts serve its own intents; reference coverage asks how well artifacts cover a reference framework's items, directly or through aligned intents, with each figure showing which path it counted.
- **Licensing** of manifests is deferred.
- **No one-approach-per-course rule.** Hub projects range from a single module to a whole program; enforcing one approach per course would need a course class tied to an approach class. Instead, any scope can declare the frameworks it uses, primary or secondary; computations default to the nearest primary declaration up the containment chain; several primaries in one scope are allowed and noted, not prevented.
- **Names.** The field disagrees about "model", "framework" and "approach". The difficulty of distinguishing learning objectives from ADDIE or SAM clarified the boundary: ADDIE and SAM describe **how design work proceeds over time**; objectives and action maps describe **what a design's intents are and how they relate**. Armature records structure, so only the second become frameworks; process models could later be recorded as context on records (which phase a decision was made in). Names are defined by function in Armature's vocabulary (ADR-0073). The first kind is named **intent framework**: it says what is inside, avoids the process reading, and leaves "domain model" as the only kind called a model, which fits it being the only kind built on hypotheses.
- **No migration.** Nobody uses Armature yet; the schema can change completely. The cost is code: seed data, CoQui, MCP tools and both demo narratives are rebuilt.

---

## 7. The decisions, with rationale

| # | Decision | Why |
| --- | --- | --- |
| D1 | A kind of record earns a node when designers need to refer to the same thing from more than one place, revise it, and attach provenance or rationale; computation is one reason among several | Misconceptions (with expert blind spot as a provenance problem) and program organizers matter to design and have identity; the computation-only rule excluded them |
| D2 | Switch to abstract classes before the objectives tool; objectives are the first intent framework able to act as a spine | Recommendation A's seams are deferred debt; the objectives tool would harden around whatever exists; no users means no migration cost |
| D3 | Build action mapping alongside objectives; write KC models, UbD, misconceptions and themes as paper profiles | Action mapping is the furthest from objectives and tests the spine abstraction itself |
| D4 | Three kinds of framework distinguished by authority: intent frameworks (decision), domain models (evidence), reference frameworks (agreement) | They differ in who may change them, on what grounds, whether versions compete, and what designers use them for |
| D5 | Profiles are reusable plans held as data; frameworks are instances; subclasses only where fields differ | New profiles without schema changes; validation in the API layer |
| D6 | Three item families: `Intent` (roles Aspiration, Work, Purpose, Organizer), `ModelElement` (with evidence status), `ReferenceItem` (stubs) | Keeps "intent" meaningful; each pair of families gets its own relations and computations |
| D7 | Only intent frameworks can be spines; domain models and reference frameworks are always overlays | Coverage stays meaningful: it is never computed over KCs or competencies directly |
| D8 | An intent framework can be published as a versioned reference framework | Program outcomes, mandates (R8) and shared banks (R14) without special flags |
| D9 | Reference links use stub nodes plus a per-version manifest; artifacts may link directly to reference items; computed links are labelled derived | Identity without mirroring; gap and roll-up queries when needed; claims stay attributable |
| D10 | Spine coverage and reference coverage are separate computations; reference coverage counts direct and intent-mediated paths, labelled | They answer different questions |
| D11 | As much plurality as possible; computations bind to roles; any scope declares the frameworks it uses (primary or secondary); defaults follow the containment chain; governance is hub configuration | Respects how designers work; keeps the computation matrix small; scopes vary too much for a course-bound rule |
| D12 | Every computed figure carries its computation, framework, scope and as-of date | Plurality makes bare figures ambiguous |
| D13 | Process models (ADDIE, SAM, design thinking) are not frameworks; they may later appear as context on records | Armature records structure, not workflow |
| D14 | The first kind is named "intent framework"; names are defined by function in Armature's vocabulary | The field's terms disagree |
| D15 | Full schema change allowed without migration | No current users |

---

## 8. The emerging model

### 8.1 Classes (sketch, not final)

```
Framework (abstract): name, version, owner, state, profile, provenance
├─ IntentFramework        can be declared as a spine; can be published
├─ DomainModel            basedOn evidence (datasets, SME interviews, literature); siblings may compete
└─ ReferenceFramework     source URI, publisher, external version, manifest; derivedFrom (if published locally)

Profile: name, kind (intent | domain | reference), item types (each with a role), allowed relations,
         supported computations, spine semantics (for intent profiles)

Item (abstract): statement, framework, itemType (from profile), state, provenance, history,
                 renderings, classifications
├─ Intent          role: Aspiration | Work | Purpose | Organizer
│   ├─ LearningObjective   optional parts (audience, behaviour, condition, criterion), intent kind
│   └─ (Purpose subclass if a metric target needs its own fields)
├─ ModelElement    evidence status (asserted, supported, contested, retired)
└─ ReferenceItem   stub: system, identifier, version, fingerprinted statement

ScopeDeclaration: scope (program | course | module | project …), framework, primary | secondary
Classification:   record, scheme, value, source, confirmed       (review candidate O2)
```

### 8.2 Relations and the computations they carry

| From → to | Relations | Computation |
| --- | --- | --- |
| Artifact → Intent | `targets`, `assesses` | Spine coverage (Aspiration); practice in context (Work) |
| Artifact → ModelElement | `exercises`, `addresses` | Evidence for or against the model (learning curves, distractor rates) |
| Artifact → ReferenceItem | `covers` (direct) | Reference coverage, direct path |
| Intent → ReferenceItem | alignment with SKOS strength (ADR-0071 generalized) | Reference coverage through intents; accreditation export; comparison |
| Intent → Intent | `partOf`, `requires`, `contributesTo`, `frames` (within or across intent frameworks) | Structure, prerequisites, impact trace, traversal |
| ModelElement → Intent | `supports`, `interferesWith`, `unlocks` | Design guidance |
| ModelElement → ReferenceItem | `decomposes` | Derived crosswalks |
| ModelElement → Evidence | `basedOn` | Provenance; separates SME claims from data |
| Purpose intent → Metric | `measuredBy` | Impact trace |
| Item → Framework | membership | Scope |
| Scope → Framework | declaration | Defaults for every computation |

All relations are claims: attributed, with status (proposed, confirmed, stale, retired), confidence where relevant, rationale and history. Agent-made relations are proposals until a person confirms (P5, A3).

### 8.3 Example: a course whose primary intent framework is objectives

*NURS 1120 Pharmacology for Nurses* (fictional):

```
Program: BSN ──declares (secondary)──▶ F2 "BSN program themes"          IntentFramework (Organizer items)
  └ Course: NURS 1120
       ├─declares (primary)───▶ F1 "NURS 1120 objectives"                 IntentFramework
       ├─declares (secondary)─▶ F3 "AACN Essentials 2021"                 ReferenceFramework (stubs + manifest)
       ├─declares (secondary)─▶ F4 "Dosage misconceptions (SME, 2026)"    DomainModel
       └─declares (secondary)─▶ F5 "Dosage KC model v1"                   DomainModel, basedOn dataset D1

Items:
  O1  Calculate a weight-based pediatric dose …………………… Intent · Aspiration · F1
  O2  Explain why same-class drugs differ in half-life … Intent · Aspiration (Understanding) · F1
  T1  Medication safety as a system property …………………… Intent · Organizer · F2
  C1  stub: CASE identifier + fingerprinted statement …… ReferenceItem · F3
  M1  Treats mL and mg as interchangeable when a
      concentration is given ………………………………………………… ModelElement · F4 · basedOn SME interview · asserted
  K1  Convert units within metric ………………………………………… ModelElement · F5
  K2  Apply a concentration ratio ………………………………………… ModelElement · F5

Module 3 ─declares item (Primary)─▶ O1

Claims:
  Activity A3 ─targets─▶ O1                Item Q7 ─assesses─▶ O1
  Item Q7 ─exercises─▶ K1, K2              Q7 option B ─addresses─▶ M1
  O1 ─close match─▶ C1 (agent proposal, attested by the course lead)
  K2 ─supports─▶ O1                        M1 ─interferesWith─▶ O1
  T1 ─frames─▶ O1, O2                      Activity A5 ─covers─▶ C1 (direct)
```

What each framework answers: spine coverage of Module 3 over F1; which misconceptions in F4 no item addresses, and whether item data supports M1 (the expert-blind-spot check); where T1 appears across the program; reference coverage of F3, counted through O1's alignment and A5's direct link and labelled by path; a second KC model beside F5 over the same items.

### 8.4 Example: a program whose primary intent framework is an action map

*Returns Desk Onboarding* (fictional):

```
Program ─declares (primary)─▶ F6 "Returns reduction action map v3"   IntentFramework (action-map profile)
  G1  Cut return-processing errors ……………………………… Intent · Purpose ─measuredBy─▶ metric "error rate"
  A1  Check the original order before a refund ……… Intent · Work ─contributesTo─▶ G1
  A2  Route damaged-goods claims to the vendor queue  Intent · Work ─contributesTo─▶ G1
  B1  Policy screen is hard to find ……………………………… barrier · response: job aid, not training (role to be settled)

Scenario activity S2 ─targets─▶ A1         Scenario judgement item J4 ─assesses─▶ A1
```

No objectives are required. Spine coverage under the action-map profile means: is each action practised, and observed in a realistic scenario? Narrative 1's trace runs metric → goal → action → practice. B1 records a decision not to train. If compliance requires stated objectives, a secondary objectives framework is declared and its intents `contributesTo` the actions.

---

## 9. What changes in existing records and code

- **ADR-0075** is superseded by a new ADR covering the three framework kinds, profiles, item families, scope declarations and the identity test. Its useful parts survive: intent kinds within the objectives profile, kind-aware critique, "evidenced by activity", the softer definition.
- **ADR-0071** generalizes: its claim becomes the alignment relation from intents to reference items, plus direct `covers` links from artifacts; `ExternalRef` becomes the reference-item stub; manifests are added.
- **The KC plan** becomes a domain-model profile; competing models (candidate ADR-0043) are sibling domain models.
- **Schema:** `LearningObjective` becomes a subclass of `Intent`; `ModuleObjective` generalizes to module-to-intent declaration; `PrerequisiteRecord` becomes an intent-to-intent `requires` relation; `LearningActivity.targets` becomes optional and widened to intents; `bloomsLevel` becomes a classification (O2); `DesignNoteCategory.BloomsLevelChoice` is revisited; `LearningNeed` relates to Purpose intents (whether needs become Purpose intents or stay separate evidence-backed records is open).
- **Plugins and tools:** the objectives tool becomes the first intent-framework tool; CoQui's coverage, Lint's checks and the MCP tools (`course_coverage`, `module_coverage`, `alignment_gaps`, `trace_record` and others) take computation, framework and scope; Crosswalk works against reference frameworks.
- **Demo:** seed data and both narratives are rebuilt; narrative 1 gains purpose and action-map paths.
- **Paper:** the concession that "the schema puts the learning objective at the centre … declared as such" is rewritten, roughly: the design's own intents are at the centre, in whatever intent framework the designer uses; objectives are the first such framework, not the only one.

---

## 10. Open questions

1. **Scope containers.** Does the hub need a general `Program` or `Project` scope above `Course`, and how is containment declared?
2. **Disagreement over the approach** within one scope, as part of collaboration and review.
3. **Manifest licensing,** per framework.
4. **Needs and purposes.** Do `LearningNeed` records become Purpose intents in intent frameworks, or stay evidence-backed records that generate them?
5. **The action-map profile in detail,** including where barriers and non-training responses live and what role they carry.
6. **Mixing intent frameworks within one module** (a UbD unit whose acquisition goals are objectives): nested frameworks, a combined profile, or two declarations?
7. **Profile governance:** which profiles ship with the hub, who maintains them, how extensions are reviewed.
8. **Evidence status vocabulary** for model elements, and what evidence moves a misconception from asserted to supported or retired.
9. **Comparison profiles:** what an export for cross-institutional comparison contains, and how it keeps the rule that nothing is aggregated by person.
10. **Process models as context:** whether and how to record the phase or iteration in which a decision was made.

---

## 11. Known risks and objections

These are the strongest arguments against the decisions that we know of. Reviewers are asked to add to them.

- **Complexity before users.** The model introduces frameworks, profiles, three item families, roles and scope declarations before anyone uses Armature. The paper's lesson 2 warns against demanding structure before it is understood. The response is that the structure is in the hub, not imposed on designers: a designer writing objectives for one course should never see the word "framework". If that cannot be achieved in the interface, the decision should be revisited.
- **The two-client test is weakened.** D1 lets types in by identity rather than computation. Combined with profiles-as-data, this could let the schema fill with record types nobody uses. The guard is that profiles are data and cheap to retire, and that core profiles are few.
- **Overfitting to two frameworks instead of one.** Objectives and action mapping are both aspiration-or-work spines with item-based evidence; an expressive or learner-defined design might still not fit. A paper profile for an expressive or project-based approach would test this.
- **Figures that need footnotes.** Plurality means every coverage figure must carry its computation, framework, scope and date. Designers may find this burdensome or misread figures anyway.
- **Roles may not be enough as a contract.** Binding computations to four roles assumes every profile's items fit one role cleanly. Some items (an EPA that is both work and aspiration; a competency used as a target) may sit across roles.
- **Authority is not always clear.** The Learning Commons case shows a published hypothesis acting as a reference. Real frameworks mix agreed and hypothesised content; the three-way split may need a way to record mixed authority.
- **Domain models in a design tool.** Misconceptions and KCs recorded by designers may be treated as more established than they are, especially when an agent proposes them. Evidence status and provenance must be visible wherever they are used.
- **Learner absence.** The model records organizations' and designers' intents richly; learners appear only as evidence and as provisions for learner-set goals. That follows from "describe, never execute", but a reviewer from a learner-centred tradition may see it as reproducing the managerial bias the review documented.
- **Demo cost and timing.** Rebuilding seed data, CoQui, the MCP tools and both narratives competes with outreach and the paper.

---

## 12. Questions for reviewers

1. Is the authority-based split (decision, evidence, agreement) the right top-level distinction? What does it miss?
2. Is "intent framework" a clear name to designers, researchers and engineers? What would you call the three kinds?
3. Does the identity test (D1) admit too much, too little, or the right things?
4. Is action mapping the right second framework to build, given the goal of not overfitting to objectives?
5. Do roles (Aspiration, Work, Purpose, Organizer) work as the contract between profiles and computations? Which items break them?
6. Is there a simpler model that keeps pluralism and comparison without three item families?
7. How should cross-institutional comparison work in practice, given D11 and D12, without becoming league tables?
8. What would a learner-centred or critical reviewer change?
9. Which open question in Section 10 should be settled first, and why?

---

## Appendix A: Glossary

| Term | Meaning in Armature |
| --- | --- |
| Intent framework | A framework whose authority is the designer's decision; holds the design's own intents (objectives, actions, understandings, themes); the only kind that can be a scope's primary framework |
| Domain model | A framework whose authority is evidence; holds hypotheses about the domain and learners (KCs, misconceptions, threshold concepts); versions may compete |
| Reference framework | A framework whose authority is agreement or mandate; held as stubs and a manifest, never mirrored |
| Profile | A reusable plan for a kind of framework: item types, roles, relations, computations |
| Item | A record in exactly one framework: an `Intent`, a `ModelElement` or a `ReferenceItem` |
| Role | The part an intent plays: Aspiration, Work, Purpose or Organizer; computations bind to roles |
| Spine | The primary intent framework declared for a scope; the default for spine coverage and trace |
| Scope declaration | A record saying that a scope uses a framework, as primary or secondary |
| Publishing | Deriving a versioned reference framework from an intent framework |
| Stub | A reference item recorded by identity (system, identifier, version, fingerprint) |
| Manifest | A per-version list of a reference framework's identifiers and hierarchy, without statements |
| Spine coverage | How well a scope's artifacts serve its primary framework's intents |
| Reference coverage | How well artifacts cover a reference framework's items, directly or through aligned intents |
| Process model | A model of how design work proceeds (ADDIE, SAM); not a framework in Armature |

## Appendix B: The first analysis's solution space

| # | Option | Verdict at the time | Status after discussion |
| --- | --- | --- | --- |
| 1 | Status quo plus free text | Set aside | Set aside |
| 2 | Kind field on objectives (ADR-0075) | Core of A | Absorbed into the objectives profile |
| 3 | A class per theory | Set aside | Set aside; profiles-as-data gives the flexibility without the classes |
| 4 | Abstract parent, children by trigger | B's migration path | Adopted now, without waiting for triggers |
| 5 | CASE-shaped frameworks of typed items | Core of B | Adopted, split into three kinds |
| 6 | Classification only | Part of A | Kept for properties (Bloom, UbD category) |
| 7 | Plugin-registered types | Set aside | Set aside; profiles are hub-governed data |
| 8 | Decentred, artifact-first | Partly kept | Kept in spirit: artifacts link to any item; spine is declared, not structural |
| 9 | Fixed purpose–intent–evidence layers | Set aside | Survives as roles and domain-model evidence |
| 10 | Named models over shared artifacts | Kept in B | Adopted: frameworks of every kind over shared artifacts |

## Appendix C: Sources

**Armature records:** *Keeping the Why* v2, draft 3; `schema/schema.json`; ADR-0071; ADR-0075; `docs/knowledge-components-plan.md`; `docs/research/learning-objectives-literature.md` (findings, R1–R20, A1–A7, O1–O9, claim IDs in the evidence matrix); `docs/research/adr-candidates.md`.

**Standards and data models**

- 1EdTech, CASE 1.1 information model: https://www.imsglobal.org/sites/default/files/spec/case/v1p1/information_model/caseservicev1p1_infomodelv1p0.html
- Open Skills Network, Rich Skill Descriptors: https://rsd.openskillsnetwork.org ; Credential Engine, Open skills and RSDs: https://credentialengine.org/resources/open-skills-and-rich-skill-descriptors-ctdl-enables-connections-and-collaboration/
- Europass, Introduction to the European Learning Model: https://europass.europa.eu/en/node/2128
- Learning Commons Knowledge Graph, learning components: https://docs.learningcommons.org/knowledge-graph/schema-reference/learning-components.md ; standards crosswalks: https://docs.learningcommons.org/knowledge-graph/graph-reference/standards-crosswalks

**Traditions of intent**

- Koedinger, Corbett & Perfetti (2012), The Knowledge-Learning-Instruction framework, *Cognitive Science* 36(5): https://kilthub.cmu.edu/articles/journal_contribution/The_knowledge-learning-instruction_framework_bridging_the_science-practice_chasm_to_enhance_robust_student_learning_/6470522
- ten Cate & Schumacher (2022), Entrustable professional activities versus competencies and skills: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9117349/
- O'Dowd et al. (2019), A systematic review of 7 years of research on EPAs in graduate medical education: https://researchrepository.universityofgalway.ie/server/api/core/bitstreams/1d2ded3d-95bc-44f5-a9dd-7028b979a934/content
- Meyer & Land, threshold concepts (overview and references): https://www.ee.ucl.ac.uk/%7emflanaga/thresholds.html ; Liljedahl et al. (2022), scoping review in health professions education: https://link.springer.com/article/10.1007/s10459-022-10127-5 ; critique: https://informahealthcare.com/doi/full/10.1080/10401334.2021.1897598
- Moore, Action mapping FAQs: https://blog.cathy-moore.com/action-mapping/action-mapping-faqs/
- Wiggins & McTighe, Understanding by Design white paper: https://pressbooks.nebraska.edu/app/uploads/sites/35/2020/03/UbD_WhitePaper0312-1.pdf
- Costa, Miranda & Melo (2022), The 4C/ID model: a meta-analysis on use and effect: https://link.springer.com/10.1007/s10984-021-09373-y
- Human performance technology, SAGE Encyclopedia of Educational Technology: https://sk.sagepub.com/ency/edvol/embed/the-sage-encyclopedia-of-educational-technology/chpt/human-performance-technology
- Schmidt & Huang, Defining learning experience design, *TechTrends*: https://link.springer.com/content/pdf/10.1007/s11528-021-00656-y.pdf ; Tawfik et al., eDelphi study of LXD: https://par.nsf.gov/servlets/purl/10561155
