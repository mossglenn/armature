# Objectives, Intents, Frameworks and Scope: Starting Again

> **Status (2026-12-07): a dated snapshot, kept as written.** This is a copy of the document
> `claude/intents-scope-restatement.md` from the claude.ai project "Armature Development and Demo",
> placed here so that the architecture decision records that cite it (ADR-0071 as revised and
> ADR-0076 to ADR-0083) have their evidence in this repository. It is not a decision and changes
> nothing in the schema or the API; where it and a decision record disagree, the record holds. The
> documents it cites as `claude/...` are beside it in this folder under the same file names, except
> `claude/objectives-lit-review-plan.md`, which no decision record cites and which stays in the
> project. Its spelling and its terms are its own; its Section 4 says how its words changed. Copied
> exactly: with this note removed, the text is the project's copy as of this date (SHA-256
> `5c4cc263cda29048b6813932d041fc08f295dcddc3c70a74a2de8354ec8b5667`).

**The problem restated from the beginning: what was asked, what got tangled, what is settled, the two options that remain, and a plan to finish.**

- **Status:** synthesis written 5 December 2026. No decision is taken here. Nothing in the schema or code has changed since ADR-0075 was proposed on 3 December.
- **Authors:** Amos Glenn, with Claude (reading, synthesis, drafting).
- **Read for this:** the four project docs of 4–5 December; both conversations from those days; the repo at `ad265f1` on branch `docs/objectives-literature-review` (the schema, ADR-0010, 0011, 0029, 0060, 0071 and 0075, CLAUDE.md, SESSION.md, the literature review, the knowledge-components plan, `docs/research/tutor-fixtures/`).
- **How it relates to the other docs:** it replaces none of them. `intent-frameworks-review.md` holds the decisions of 4 December. The two trial-encoding docs hold the tests of 5 December. This says how they fit together and what is left.
- **Working words used here** (Section 4 says why): a **unit** is a container of design work (program, course, module, lesson). A **statement** is anything a design points at to say what it is for or about (an objective, a standard, a topic, a knowledge component). A **set** is a named collection of statements with one owner.

> **Decisions, 7 December 2026 (Amos).** The text below is kept as written on 5 December; this note says what has changed since.
>
> 1. The eight problems of Section 3 are the right split. Nothing is missing.
> 2. The core of Section 6.1 is affirmed and becomes ADRs.
> 3. Action mapping stays as the second tool. Its job is to make sure the schema gets as much complexity as it needs, so the work can focus on keeping it as simple as possible.
> 4. The demo may break.
> 5. The parent type is not called "intent", and "statement" may be too generic. The name is open; Section 9 holds the shortlist.
>
> **What this changes below.**
>
> - Plan step 1 is done. Step 5 becomes several ADRs for the core, written now as Proposed (Section 9), with a separate ADR for the fork after the encodings of steps 2 and 3. Those two encodings serve as the verification of the core ADRs.
> - Section 6.1's closing line on staging, the "Code, not data" risk of Section 6.4 and step 6's "both demo narratives passing" no longer bind. The ADRs may replace classes instead of widening them.
> - "Approaches that carry behaviour" leaves the deferred list. A second tool needs an answer to what an approach is.
> - Section 8's questions are answered.

---

## 1. The short version

1. **One question started this.** The objectives tool was about to be built on a schema that requires a learning objective at the centre of every design, and the literature review found that requirement contested and likely to be resisted.
2. **Two days turned that one question into eight,** worked on together under names that kept changing. That is the main reason it is hard to follow. Section 3 separates them.
3. **Most of it is settled in direction.** Five of the eight problems have an answer that the literature, the critique and four real designs all support.
4. **Two models remain, and they share a core.** After four real designs were written out by hand, the model you decided on 4 December (with five amendments) and the alternative from that evening fit equally well. They differ on three narrow points.
5. **Two more hand encodings can settle those points, and one needs no access request.** The repo already holds an open tutor design with a published skill model, in `docs/research/tutor-fixtures/oatutor/`.
6. **The largest findings from the real designs are not about intents.** All four assess learning through something other than a set of questions, and three leave their alignment unstated. Coverage will read near zero on designs like these whichever model wins. That needs its own track.

---

## 2. How we got here

| When | Step | What it produced | Where it lives | Standing now |
| --- | --- | --- | --- | --- |
| 1 Dec | Plan a literature review for an objectives-writing tool | The review plan | `claude/objectives-lit-review-plan.md` | Done |
| 3 Dec | Literature review, 205 claims | Five challenges to the schema, 20 requirements, and one question it could not answer: are non-behavioural aims first-class? | Repo, `docs/research/learning-objectives-literature.md` | Draft; its audit has not run |
| 3 Dec | First response | ADR-0075: an optional `intentKind` on `LearningObjective` | Repo, ADR-0075 | Proposed; overtaken |
| 4 Dec | Deeper analysis | Recommendation A (the objective stays central), Recommendation B (every intent system is a framework), and the advice "A now, B later" | A Claude doc memo; review §5 | Overturned the same day |
| 4 Dec | Your seven challenges | Fifteen decisions, D1 to D15 | `claude/intent-frameworks-review.md` | Decided in conversation; not an ADR |
| 4 Dec, evening | Fresh-eyes review of those decisions | Four objections, and a proposal to test against real designs before building | Conversation only | Part withdrawn after testing, part confirmed |
| 4 Dec, evening | Your point on scoping | An intent is a commitment to a statement, not only the statement | Conversation only | Accepted in direction; shape open |
| 4 Dec, evening | Real designs found | Nine candidates | `claude/fixture-corpus-examples.md` | Four encoded, five not |
| 5 Dec | Trial encoding, round one | A clerkship table and a UbD unit against two candidate models | `claude/trial-encoding-two-fixtures.md` | Done |
| 5 Dec | Your rule on content | If content items are artifacts, they belong in the model | Conversation only | Materials already are artifacts; topics are the open part |
| 5 Dec | Trial encoding, round two | A pharmacology syllabus and a studio syllabus against both candidates and the real schema | `claude/trial-encoding-round-two.md` | Done |

Three rows live in conversation only: the fresh-eyes review, the scoping idea and the content rule. This document is the first place they are written down together.

---

## 3. The eight problems, separated

### Problem 1. The centre: the schema requires an objective in the middle

- **The problem.** Five fields in four classes point at `LearningObjective` by type: `LearningActivity.targets`, `AssessmentItem.assesses`, `ModuleObjective.references`, and both ends of `PrerequisiteRecord`. `targets` requires at least one. Coverage, alignment gaps and both demo narratives walk from objectives.
- **Where it came from.** The literature review: measurability is contested as a definition, the objectives model suits training more than education, and mandated objectives breed resistance.
- **What the evidence says.** Both designs tested against today's schema (the pharmacology course and the studio) could not be saved without inventing objectives or links.
- **State: settled in direction.** The objective stops being required. ADR-0060 did the same for items in October, and its decision 4 says activities follow "when a client shows an activity that exists before it targets anything", as a dated note on that ADR.

### Problem 2. The kinds: what else designs point at

- **The problem.** Designs also point at understandings, essential questions, actions, business goals, standards, competencies, EPAs, knowledge components, misconceptions, topics, rubric criteria and commitments the teaching team makes. Which get records, and are they all one sort of thing?
- **Where it came from.** ADR-0075's table, then the review's survey, then your identity test (D1) and your three kinds (D4). The fresh-eyes review argued the three kinds answer two questions at once: what sort of claim it is, and whose it is.
- **What the evidence says.** Topics appear in four of four designs. The rule that coverage runs only over "Aspiration" items hid the real structure of two designs. The split by authority has not been tested, because no design so far contains a hypothesis owned by someone else.
- **State: open.** This is the fork in Section 6.

### Problem 3. Ours and theirs: pointing at things owned elsewhere

- **The problem.** How a design links to a standard or competency without copying the framework.
- **Where it came from.** ADR-0071 (Proposed, November), then D9.
- **What the evidence says.** Both designs that cite outside frameworks do so by code alone, and stub records plus a manifest handled them. One defect: match strength is the only relation offered, and the clerkship table expresses contribution, not similarity.
- **State: settled.** Stub records plus a per-version manifest, with a contribution relation added. Licensing is deferred.

### Problem 4. Scoping: what each unit takes on

- **The problem.** Which statements a unit takes on, from what universe, to what depth, and what it left out and why. The schema records this only for a module's objectives (`ModuleObjective`) and as a free-text `ScopeDecision` note.
- **Where it came from.** You, on 4 December: a course using a standards framework still has to select its scope from it.
- **What the evidence says.** Without a scoping record, the 4 December model cannot say "these four standards". Scope appears in two forms: declared (the UbD unit lists four standards) and derived (the clerkship reaches 12 of 13 EPAs through its mappings). Reasons for leaving things out are rare: two cases in four designs, one of them my inference.
- **State: needed, shape leaning.** Generalise `ModuleObjective` to any unit and any statement. Disposition (taken on, declined, delegated), depth and reason stay optional.

### Problem 5. Units: containers above and below the course

- **The problem.** `Course` has no fields and nothing sits above it. `Module` needs a course, and `Assessment` needs a module.
- **Where it came from.** The review's open question 1; the fresh-eyes review said to settle it first.
- **What the evidence says.** Two of four designs state aims above the course. The pharmacology course needed a placeholder module to hold its sessions.
- **State: open, small.** Every default in the plurality decision (D11) depends on containment.

### Problem 6. Computation: what coverage means without one centre

- **The problem.** Coverage today counts, for each objective a module declares, the questions placed in that module's assessments (ADR-0029). With several kinds of statement: coverage of what, by which relation, in which unit?
- **Where it came from.** D10 to D12, then the fixtures.
- **What the evidence says.** The questions these designs would ask are "is every essential question served?" and "is every topic taught?". A coverage bound to one role cannot phrase them.
- **State: settled in direction.** Coverage takes a target set, a relation and a unit. Kinds supply the default, not the limit. Every figure carries its computation, set, unit, date and its mix of confirmed and proposed links.

### Problem 7. Gaps on the artifact side

- **The problem and the evidence.**
  - Assessment that is not a set of questions: four of four designs (global ratings, rubric-scored projects, papers, talks, reviews).
  - Work that is activity and assessment at once: three of four.
  - Alignment carried by layout and wording, with no stated links: three of four.
  - Rubric criteria and scales with no home: two of four.
  - No `Lecture` activity type; no item type for a paper, a talk or a performance.
- **Where it came from.** The fixtures only. Nothing in the discussion anticipated these.
- **State: unaddressed.** Neither candidate model fixes them. They decide whether a coverage figure says anything useful about a real course.

### Problem 8. Method and words

- **The problem.** On what grounds to decide, and what to call things.
- **Where it came from.** Your position on 4 December: nobody uses Armature yet, so change before the objectives tool hardens the schema. Against it, the project's own rules: the two-client test, progressive formalization (ADR-0010), and decisions waiting for evidence (CLAUDE.md, principle 8).
- **What the evidence says.** Encoding four real designs by hand cost about a day and withdrew or weakened four of my own claims.
- **State: method settled in practice** (encode before building). **Words unsettled** (Section 4).

---

## 4. Why it became hard to follow

1. **The same word meant different things.** The table below lists them.
2. **Classification came before structure.** Most of 4 December went to naming three kinds of framework. The tests showed that the plainer question (which records a design needs) matters more, and that the classification barely matters yet.
3. **Positions reversed, twice by me.** D7 was decided, attacked, then restored. The alternative model was recommended, then found not justified by the evidence. Nothing marked the earlier text as overtaken.
4. **Nothing has a recorded status.** The review says "decisions taken". The trial docs say "no decision taken". The repo holds only ADR-0075, which everything since has moved past.

| Word | First meaning | Also used for | Working word here |
| --- | --- | --- | --- |
| Framework | One set of statements (NURS 1120 objectives) | The method (the UbD framework); the three kinds | **Set** for the collection; **approach** for the method |
| Profile | A reusable plan for a kind of framework | Export profiles (ADR-0031) | **Approach** |
| Scope | The container (program, course, module) in D11 | The selection a unit makes; the `ScopeDecision` note | **Unit** for the container; **scope** for the selection |
| Item | A member of a framework | `AssessmentItem` | **Statement** |
| Role | Aspiration, Work, Purpose, Organizer | `ObjectiveRole` on `ModuleObjective` | **Kind** |
| Primary | A unit's main framework | `ObjectiveRole.Primary` | Avoided |
| Intent | Any statement of what learning is for | Topics and teaching-team commitments, after the fixtures | **Intent** for aims only |
| A and B | Recommendations A and B (4 Dec): objective central, or frameworks | Candidates A and B (5 Dec): three families, or one type | Named in full below |
| Design system, design approach, intent framework | One idea under three names in two days | | **Intent framework** (your choice, 4 Dec) |
| Domain framework, reference framework | One idea under two names | | **Reference framework** |

---

## 5. What is settled, leaning and open

### Decided by you (in conversation; none is an ADR yet)

| Decision | Standing after the tests |
| --- | --- |
| D1. Identity, not only computation, earns a record | Stands |
| D2. Go abstract before the objectives tool; objectives are the first kind able to act as a spine | Stands. How much "abstract" means is the fork |
| D3. Build action mapping alongside objectives | Challenged on audience and on whether it needs an authoring tool; not discussed again |
| D4, D6. Three kinds of framework, each with its own family of items | The fork |
| D7. Only intent frameworks can be spines | Stands. The rule beneath it (coverage only over Aspiration items) should go |
| D9. Stub records plus a manifest; artifacts may link straight to outside items | Stands, with a contribution relation added |
| D11. As much plurality as possible; no one-approach-per-course rule | Stands, with "computations bind to roles" softened to "roles supply the default" |
| D13. Process models (ADDIE, SAM) are not frameworks | Stands |
| D14. The name "intent framework" | Strained: under it, 46 topics and ten teaching-team commitments are called intents |
| D15. The schema may change without migrating data | Stands for data. Code is another matter (Section 6.4) |
| Scoping is a central idea that was missed | Confirmed by the UbD unit |
| Content that is an artifact belongs in the model | Already true: a reading is a `LearningActivity`, its file an `Attachment` |

### Added or changed by testing, awaiting your call

1. A scoping record at every unit, as its own record or as adoption inside an intent.
2. The five amendments to the 4 December model (trial round two, §5).
3. Topics as statements, not only as text.
4. `LearningActivity.targets` loses its minimum.
5. Coverage takes a target set.

### Open

1. The fork: three families, or one type with kind fields.
2. The shape of units above the course.
3. Whether approaches are data, generated classes, or only a label for now.
4. Whether a `LearningNeed` becomes a purpose statement or stays the evidence behind one.
5. The artifact-side gaps of Problem 7.
6. Names for the parent type and the other two kinds.

---

## 6. The options

There are two good options, not five. They share a core that can be decided now.

### 6.1 The core both options share

| # | Change | What it does to today's schema | Supported by |
| --- | --- | --- | --- |
| 1 | Objectives stop being required | `LearningActivity.targets` loses its minimum; a note on ADR-0060 | Literature; two designs that cannot be saved |
| 2 | A parent type above `LearningObjective` | The five reference fields point at the parent; `LearningObjective` keeps its name and becomes "a statement of intended learning" | D2; ADR-0075 decision 3 |
| 3 | A scoping record | `ModuleObjective` generalises to (unit, statement) with sequence, role and rationale as today, plus optional disposition, depth and source | Your scoping point; the UbD unit |
| 4 | Outside statements as stub records | `ExternalRef` is promoted to a record; ADR-0071 widens from "objective to outside item" to any statement or artifact; a contribution relation joins match strength | D9; the clerkship |
| 5 | Coverage with parameters | The coverage read takes a target set, a relation and a unit; today's behaviour is the default; figures carry labels | The UbD unit; the pharmacology course |
| 6 | Topics as statements | A new kind beside objectives | Four of four designs |
| 7 | A unit above the course | A new record, or containment declared generally | Two of four designs |

How the four ideas you named enter Armature under this core:

| Idea | Form | Confidence |
| --- | --- | --- |
| **Intents** | One kind of statement among several. The objective is the first with fields of its own | High in direction |
| **Frameworks** | Sets of statements with an owner and a version. Outside sets are held as stubs plus a manifest | High for sets and stubs; how sets are typed is the fork |
| **Scope** | A unit's scoping records: what it takes on, and optionally what it declined or delegated | High that it is needed; shape leaning |
| **Design approach** | A description of the method a set follows: which kinds it uses and which computations make sense by default | Low. The least tested part; no fixture exercised an approach that carries behaviour |

The core can be staged so that existing clients keep working on existing data: each step relaxes a rule, widens a type or adds a record.

### 6.2 The fork

Both options hold an outside statement as a stub with identity only, and a statement written here with its text and history. They differ on three questions, and two consequences follow.

| | Three families (4 Dec model, amended; "Candidate A") | One type with kind fields ("Candidate B") |
| --- | --- | --- |
| **Question:** is "decided here" against "hypothesis from evidence" a class boundary? | Yes: `Intent` and `ModelElement` | No: a field on the statement |
| **Question:** does a stub say what sort of thing it points at? | No: a `ReferenceItem` has identity only | Yes: stubs carry the same kind field |
| **Question:** how is a set typed? | Three classes: intent framework, domain model, reference framework | One class with custody: held here, or referenced |
| *Consequence:* how an outside statement joins a unit's scope | An intent adopts it, as a wrapper record | The unit takes it on directly |
| *Consequence:* where your three names live | In the schema | As views over the fields |

**Three families**

- For:
  - It matches how you described designers using the three: one guides the work, one informs structural choices, one sets targets to report against. That is the clearest story for the paper and for ICICLE.
  - The schema can type relations by family, so coverage is never computed over knowledge components by accident.
  - Lifecycles are explicit: revised by decision, by evidence, or by the publisher.
  - It is written up in detail with worked examples (review §8).
- Against:
  - The review itself says the kind "depends on where you stand". The clerkship showed it: the school's competencies are the school's intents and the clerkship's reference. A class cannot depend on the reader, so publishing and wrapper records carry the difference.
  - A hypothesis owned by someone else (a published skill model, a concept inventory) fits no family. Untested.
  - It needed five amendments after four designs, and the role contract failed twice.
  - More classes and more contested names before any user.

**One type with kind fields**

- For:
  - The same statement can be an intent to its author and a reference to another unit, with no publishing step.
  - A new kind is a term, not a class. Four designs added three kinds.
  - It follows the project's own path (ADR-0010): a term beside the text first, structure once use shows it. Splitting a field into classes later is a planned kind of change; merging classes is not.
  - No wrapper records, and fewer names to settle.
- Against:
  - Checking moves from the schema to API rules. That is where the project already puts constraints, but there would be more of them.
  - "Everything is a statement" is harder to explain than three named kinds.
  - `describe_schema` tells an agent or a plugin less; they must also read the kind vocabulary.
  - Coverage can be asked over a meaningless target set unless the defaults are good.
  - It was my proposal, and it has been tested only by hand.

### 6.3 Where I lean, and what would change it

I lean to one type with kind fields in the schema, with your three names kept as the way Armature explains it. Three reasons:

1. The dependence on where you stand is a structural argument, not an empirical one, and the first design to test it confirmed it.
2. Neither model is built. Trial round two framed the choice as "replacing" three families, but there is nothing to replace. When two shapes fit equally, the smaller is the default.
3. The list of kinds is still growing, and a growing list is cheaper as terms.

This is a lean on a tie, and I have reversed once already. So the plan below states the test in advance, and the core is written so that either option can sit on it.

### 6.4 Risks under either option

- **Complexity before users.** IMS Learning Design was a neutral, expressive model that few adopted, largely for its complexity (from my own knowledge; not re-checked). A fair acceptance test: a designer writing objectives for one course never sees the word "framework".
- **Code, not data.** D15 is right that no data migrates. But 34 source files in this repo name `LearningObjective` (25 of them tests), plus six scripts, and CoQui, Quiver, the MCP server, Lint and the A4L bridge sit outside it. Staging the core additively keeps them working.
- **Coverage on real designs.** Problem 7 applies to both options.
- **Licences.** Several fixtures are NonCommercial. They can test a model; they cannot ship as seed data.

---

## 7. A plan to finish

| # | Step | Output | What it settles |
| --- | --- | --- | --- |
| 1 | You mark up Sections 5 and 6.1 | The core, agreed or amended | Problems 1, 3, 4 and 6 |
| 2 | Encode the OATutor design already in the repo (CC BY 4.0) against both options | A third trial doc | Whether a stub must say what it points at, and whether a hypothesis owned by someone else fits a family. Its lessons take on knowledge components with a mastery threshold, its skill model is a published hypothesis shared across courses, and one skill appears under two names |
| 3 | Encode an action map (the i-JAC case or Moore's walkthrough; the figures need transcribing) | The same doc | Whether one set must hold goals, actions and diagnosed barriers together, which decides how sets are typed. Also the "don't train" disposition |
| 4 | Encode the baseline: a QM-style course map and the curriculum map with levels (neither source has been opened yet) | The same doc | That the core costs the common case nothing; depth on a scoping record; a unit above the course |
| 5 | Apply the test, then write one ADR | An ADR that supersedes ADR-0075, generalises ADR-0071, and annotates ADR-0060, 0007 and 0029 | The fork; Problems 2 and 5 |
| 6 | Build the core in additive steps, both demo narratives passing at each | Schema, routes, seed | In order: the `targets` minimum, the parent type, the scoping record, coverage parameters, stub records |
| 7 | Build the objectives tool on the new base | The tool | |

**The test for step 5, stated now.**

- If the OATutor skill model needs a stub that says "this is a knowledge component" or carries evidence status, or needs to be both a domain model and a reference framework, choose one type with kind fields.
- If the action map needs goals, actions and diagnosed barriers in one set with different handling, choose one type with kind fields.
- If both designs fit the three families with nothing a designer would ask left unphrasable, keep three families with the five amendments.

**Beside the main line.**

- **Problem 7.** Write ADR candidates for assessment that is not a set of questions, for work that is activity and assessment at once, and for criteria. Add the missing enum values when a client asks.
- **Unstated alignment.** Carry it into the objectives tool plan: a first coverage figure on an imported design should say how many links are stated, proposed or absent.
- **DataShop.** Send the access request if you want competing skill models over the same items later. Approval is slow and nothing above waits for it.

**Deferred, each with its trigger.**

| Deferred | Trigger |
| --- | --- |
| Approaches that carry behaviour | A second approach exists as seed data |
| Publishing an intent framework as a reference framework | A program and a course on one hub |
| Governance settings | Two teams on one hub disagree |
| Manifest licensing | The first framework that is not openly licensed |
| Comparison exports | A second institution |
| The paper's sentence conceding that the objective is at the centre | The ADR is accepted |

Steps 2 to 4 are about two days at the pace of the first four encodings.

---

## 8. What I need from you

1. **The split.** Do the eight problems match what felt tangled, or is one missing?
2. **The core.** Can Section 6.1 be treated as agreed, subject to the ADR?
3. **The second approach.** An action-mapping authoring tool, or seed data and reads only? And is action mapping the right second approach for an ICICLE and higher-education audience, given that the knowledge-components plan and its fixtures already exist?
4. **The demo.** Keep both narratives working at every step, or allow a break?
5. **The parent type's name.** It decides whether "intent" stays reserved for aims.

---

## 9. Added 7 December: the parent type's name, and the ADRs

### 9.1 Shortlist for the name

Checked against `packages/vocabulary/vocabulary.json`, `docs/naming-vocabulary.md` and the schema for words already taken.

| Name | It says | For | Against |
| --- | --- | --- | --- |
| **Alignment target** (`AlignmentTarget`; "target" for short) | What artifacts align to, what units declare, what coverage runs over | Extends three words Armature already uses: the `targets` field, the term "alignment", and "declared objective", which becomes "declared target". LRMI and Open Badges call the far end of an alignment a target, whatever its kind. Reads well in all three uses | "Target" still sounds like an aim, and K–12 says "learning target" for an objective, so the short form may drift back toward "intent" |
| **Anchor** (`DesignAnchor`) | What the design hangs on | Structural, close to the brand, no sense of an aim | Assessment people already use it: anchor items, anchor papers, anchor standards. The Ledger plan uses "anchor" for the record a decision attaches to |
| **Referent** (`DesignReferent`) | What the design refers to | Neutral across every kind; collides with nothing | Academic; one letter from "reference", beside "reference framework" and "external reference"; says least about function |

- **Recommended:** alignment target.
- **Ruled out:** focus (the viewer's Focus page); concern (a finding is "a concern about a record"); subject and reference (field names); construct and competency (each is one kind); design driver (needs and evidence drive a design too).
- **Where the name shows.** Mostly in the schema, the API, the documents and the paper. Designers mostly see the kind: objective, topic, standard.
- **A side finding for the fork.** CASE holds every entry as one item class with a type attribute, and LRMI uses one target with an alignment type. Both are precedents for one type with kind fields.

### 9.2 The ADRs for the core

| Record | Decides | Core rows | Touches |
| --- | --- | --- | --- |
| Dated note on ADR-0060 | `LearningActivity.targets` loses its minimum | 1 | ADR-0013 |
| ADR-0076 | The parent type; `LearningObjective` beneath it; topics as the first other kind | 2, 6 | Supersedes ADR-0075; ADR-0027; candidate 0050 |
| ADR-0077 | A declaration at every unit, in place of `ModuleObjective` | 3 | ADR-0007 |
| ADR-0078 | A unit above the course | 7 | ADR-0004 |
| ADR-0071, revised while still Proposed | Outside targets as stub records with a manifest; a contribution relation | 4 | ADR-0030 |
| ADR-0079 | Coverage takes a target set, a relation and a unit | 5 | ADR-0029; ADR-0056 |

The fork gets its own ADR after the OATutor and action-map encodings. An ADR on what an approach is follows before the second tool.

### 9.3 Drafted, 7 December

Amos chose **alignment target**. The records of 9.2 are drafted as Proposed in the repo's working tree on branch `docs/objectives-literature-review`, uncommitted: `schema/docs/adr/0076` to `0079`, the revision of `0071`, dated notes on `0060` and `0075`, and the index. No schema or code changed.

Where the drafts depart from this document:

- **`ExternalRef` stays.** Row 4 of 6.1 said it is promoted to a record. It also names identity references and dataset sources (ADR-0063), so the outside target is a new record, `ExternalTarget`, beside it.
- **Depth and source are not on the declaration yet.** Row 3 named them. No design written out so far shows either, so ADR-0077 lists them as open questions with what would show them.
- **The manifest waits.** It needs a record for an outside framework at a version, which belongs with the decision on sets.
- **Topics are decided as a kind, not yet given a class.** The class is named by the fork's record, since the same choice types every kind after the objective.
- **The fingerprint is held twice** in the revised ADR-0071: current wording on the outside target, the wording a claim was judged against on the alignment.

Eighteen open questions across ADR-0076 to 0079, each with a recommendation. `docs/crosswalk-plan.md` still describes ADR-0071's first draft.

### 9.4 Evidence in the repo, and the tutor round, 7 December

- **The documents the ADRs cite are now in the repo** at `docs/research/alignment-targets/`, as dated snapshots, and the ADRs cite them there. This document was copied exactly. The other four were retyped from the project's copies, since project documents cannot be moved as files; the project's copies are the originals. Uncommitted.
- **The tutor half of the fork's test is run** (`claude/trial-encoding-round-three.md`, also in that folder). It points to one type with kind fields, without a knockout:
  - For a course that adopts the content, the skill model is a hypothesis held by reference. Three families must file it as one or the other.
  - A lesson that takes on KCs needs 16 wrapper records under three families, or a sixth amendment that removes D7.
  - One type with kind fields has a defect of its own: `basis` has no value for a skill an author asserted and nobody has fitted.
- **What it asks of the drafts,** none of it applied: a `practiced` relation and narrowing by framework in ADR-0079; a reworded depth question in ADR-0077, since depth is now seen once, as a mastery threshold; a note in ADR-0076 that the fork is on the critical path; a rule for minted identifiers in ADR-0071.
- **Still to do before the fork is decided:** the action map.

### 9.5 The action-map round, 7 December

- **The action-map half of the test is run** (`claude/trial-encoding-round-four.md`, also in the repo folder), on Moore's worked example. Its condition is not met: the goal has the shape of a `LearningNeed`, the diagnosed causes are a second body resting on evidence, and the set of targets holds one kind, the action.
- **The test did not give a clear result.** By the rule of Section 7 one met condition chooses one type with kind fields, and the only one met is round three's, on a reading partly constructed. Three families has its best case in the action map.
- **Three ways to go on,** set out in round four, Section 9: apply the rule; keep three families; or narrow the fork to what both rounds agree on and leave one question. I lean to the third.
- **What both rounds agree on:** whose a target is stays a class boundary (ADR-0071); a goal is a need, not a target (corrected in 9.6); a unit declares any target directly; `basis` is dropped.
- **The question left:** how a design holds things that rest on evidence and that artifacts are built to answer (knowledge components, misconceptions, diagnosed causes).
- **Not yet encoded:** the i-JAC case, the real action map, as the check on a tidy teaching example.

### 9.6 The real action map, 7 December

- **The i-JAC case is encoded** (`claude/trial-encoding-round-five.md`, also in the repo folder). The real map departs from the method: no measured goal, no diagnosis, nothing outside training, and four kinds of element its designer added.
- **Correction to 9.5.** Its goal is a target, not a need: it stands where a learning outcome stood. A goal is a need when it is measured and evidenced, and a top-tier target otherwise. Neither case needs a Purpose kind.
- **A new question for the core:** tiers among targets a design holds (goal, behaviors, practice opportunities). The core drafts have no link between two held targets except prerequisite. Declarations by unit and role carry the tiers here, by implication only.
- **A practice opportunity is two things at once,** a statement of what is practiced and a group of activities. Each way of recording it leaves one question the core drafts cannot phrase.
- **The fork's condition is not met, a second time.** Nothing in this design rests on evidence, so the question 9.5 left open is untouched.
- **What held up:** the four levels of unit fit with no placeholder; declarations work at module and lesson level; practice, not assessment, is again what the design counts.
- **Suggested next:** the baseline encodings of plan step 4 (a course map and a curriculum map with levels), since tiers and depth are now the open questions in the core.

### 9.7 Units, target links and their paper test, 7 December

- **Amos proposed one unit of design at every level,** named by its own design, in place of program, course, module and lesson. It is drafted as ADR-0080 (Proposed), with ADR-0081 for a link between two targets a design holds. ADR-0078 is marked overtaken, and ADR-0077 and ADR-0079 are revised to match. Uncommitted.
- **This answers 9.6's question on tiers:** nesting by default, and a link where the designer states one. Two levels relate in one of three ways: the same target taken on at both, finer targets linked to broader ones, or the upper level read from below.
- **The paper test is run** (`claude/trial-encoding-round-six.md`, also in the repo folder) on a course map and a curriculum map, with a second, small course map added.
  - **The unit** passes on containers and levels: 42 units, none invented. One mark on membership, "R", has no field.
  - **The link** failed one condition and was changed. All 13 stated pairs are bare, so its relation is now optional.
  - **The real, completed course map states no pairs.** The curriculum map is 35 declarations of the program's own outcomes, plus 8 links upward to institutional outcomes.
- **Depth is now seen plainly:** introduced, developed or mastered on every cell. Its field on the declaration is the next decision (round six, Section 8).
- **The main question is no longer three families or one type.** Open now: how a design holds things that rest on evidence (9.5); the form of depth; what a placement says about membership; and whether target links and external alignments are one record.

### 9.8 Three decisions, 7 December (Amos)

After the paper test Amos accepted the three recommendations of round six, Section 8. Each is applied to the Proposed records, uncommitted.

1. **Depth is a value of a scale the design names.** A declaration gains `depth`, one or more values in the scale's own words, and `depthScale`, the scale's name (ADR-0077, decision 7, rewritten). The hub does not know a scale's order. Depth is expected to become one use of the classification record when that exists.
2. **"Assessed here" is said apart from depth.** A declaration gains `assessedHere`, a statement of plan that coverage can be read against. The curriculum map does not define the letter this rests on, so a second design should confirm the reading.
3. **Target links and external alignments are one record,** `TargetAlignment`, defined in ADR-0071 (renamed and revised a second time; decision 13 is new). Its far end is a target owned elsewhere or another target of the design, and its relation is optional. ADR-0081 keeps what nesting says without a link and how the record is used between two held targets.

- **Also changed to match:** ADR-0079's `declared` relation returns each unit's depth, so a client can ask whether an outcome is introduced, developed and mastered somewhere.
- **Still open:** how a design holds things that rest on evidence (9.5), and what a placement says about membership (ADR-0080, open question 7).

### 9.9 The fork settled, 7 December (Amos)

After 9.8 the options for what remained of the fork were set out in conversation, and Amos settled them as recommended. Each is written into Proposed records, uncommitted.

**What was set out.** The question 9.5 left, how a design holds things that rest on evidence, turned out to be one part the rounds had already answered and two separate decisions.

| | Options weighed | Settled |
| --- | --- | --- |
| Where a target's authority comes from | A class boundary (`Intent`, `ModelElement`); a field (`basis`); neither | Neither. It is a fact about a target, carried by findings, metrics and sign-offs |
| How kinds after the objective are typed | A class per kind; one plain target with a kind; a plain target first and a class when earned | The third |
| What a diagnosed cause is | Evidence on the need; a finding; a target of its own kind | A finding, with a new link to what answered it |

1. **Authority is not a type.** What a design holds is the decision to hold it. The evidence is a separate fact, and it changes. The split into intents and model elements is not adopted, and `basis` is not a field (ADR-0082, decision 1).
2. **A target that is not an objective is a generic target,** carrying the design's own word for its kind and, optionally, a kind the schema knows. Topics and actions are the first two known kinds. This is the pattern ADR-0080 uses for a unit's level (ADR-0082, decisions 2 and 5).
3. **A kind earns a class by structure:** a field no other kind has, or a reference only it may fill. Moving a kind to a class later gives its records new identifiers, so a likely case is decided before its data exists (ADR-0082, decisions 3 and 4).
4. **The knowledge component is decided in its plan's stage 3.** The plan gives questions an `exercises` field typed to a KC class. ADR-0076 lets `assesses` hold any target. The two disagree, and the choice between them decides whether the KC is a class (ADR-0082, decision 6).
5. **A diagnosed cause is a finding,** and a finding gains `addressedBy`, the records made or changed in response (ADR-0083). The link serves any finding, not only a cause.
6. **Misconceptions wait** for the trigger the KC plan names.
7. **No further paper round for the fork.** The KC is tested by its plan's stage 1, on a store. The reading of a cause as a finding is checked in one client that lists findings.

- **Also changed to match:** ADR-0076 (decisions 5 to 7, open question 5), ADR-0077 (a target met without training is not delegated, and nothing adopts on a unit's behalf), ADR-0079 (narrowing by kind), ADR-0071 (pointers), the index, and a dated note on the KC plan listing seven things it has to settle against the drafts.
- **Choices made in drafting, for Amos to confirm:** the class name `GenericTarget`; `Topic` and `Action` as the only known kinds; the field name `addressedBy`; and `generatedBy` left off the generic target until the action-map tool's first record.
- **Section 5's first open item, the fork, is closed.** The rest of its item 6, names for the other two kinds, no longer applies.
- **Still open:** what a placement says about membership (ADR-0080, open question 7); what an approach is; the artifact-side gaps of Problem 7; and amendments from rounds three to five not applied (a `practiced` relation and narrowing by framework in ADR-0079, a rule for minted identifiers in ADR-0071, and a target value, date and owner on `LearningNeed`).

---

## Sources

- **Added 7 December, sixth note:** ADR-0020, ADR-0024 and ADR-0057; `docs/knowledge-components-plan.md` (sections 1, 2, 4 and 9; stages 3 and 9); `.claude/CLAUDE.md` (development principles 7 and 8; constraints 11 to 13); rounds three to five as filed. No new outside source.
- **Added 7 December, fifth note:** University of Arizona, completed course map for SBE 221 (by extraction, two pages viewed); Eastern Illinois University, "Course Alignment" (the page's table); California State University, East Bay, B.A. History curriculum map (viewed in full); ADR-0005, ADR-0064 and ADR-0074. None of the three sources states a license.
- **Added 7 December, fourth note:** Benoit, A. (2025), "From Blueprinting to Action Mapping", iJAC 18(4), CC BY 4.0 (full text and all nine figures, read in the journal's viewer; no copy saved).
- **Added 7 December, third note:** Cathy Moore, "Action mapping example: a full walkthrough, from business goal to job aid" (text and its three figures, read in a browser; all rights reserved); the schema's `LearningNeed`, `DescriptiveEvidence` and `DesignFinding`; ADR-0076 to 0079 as drafted.
- **Added 7 December, second note:** every file of `docs/research/tutor-fixtures/oatutor/`; ADR-0061; `docs/knowledge-components-plan.md` (stages 1, 6 and 7); ADR-0071 as revised.
- **Added 7 December:** `packages/vocabulary/vocabulary.json`; `docs/naming-vocabulary.md`; ADR-0073; schema.org `AlignmentObject`; the Open Badges alignment vocabulary; the CASE 1.1 information model (first part of the page only).
- **Project docs:** `claude/intent-frameworks-review.md`; `claude/fixture-corpus-examples.md`; `claude/trial-encoding-two-fixtures.md`; `claude/trial-encoding-round-two.md`; `claude/objectives-lit-review-plan.md`.
- **Conversations:** "Learning objectives literature review" (to 4 December); "Intents framework course scoping" (4–5 December).
- **Repo, at `ad265f1`:** `schema/schema.json` (35 classes, 20 enums); ADR-0010, 0011, 0029, 0060, 0071, 0075; `.claude/CLAUDE.md` (development principles); `.claude/SESSION.md`; `docs/research/learning-objectives-literature.md`; `docs/knowledge-components-plan.md`; `docs/research/tutor-fixtures/README.md` and `oatutor/`.
- **Read in part:** the 4 December conversation was read through its record (the review doc) and searches inside it, not end to end.
- **Not re-checked here:** the fixture sources themselves and the literature claims. Counts for the four designs are taken from the trial docs.
