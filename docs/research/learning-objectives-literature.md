# What the Objectives Tool Can Learn from the Research on Learning Objectives

Dec 3, 2026 · Amos Glenn (draft prepared with Claude)

> **Status: first draft (Phase 5 of `claude/objectives-lit-review-plan.md`).** Not yet revised by Amos and not yet through the Phase 6 claim-to-source audit. Every bracketed ID (for example [C045]) is a row in the Claims tab of the [evidence matrix](https://claude.ai/artifact/VsUizPN6wKmDZet4fxbym7), which records the source, evidence type, strength, reading depth and confidence for each claim. Claims read only at abstract level are marked "abs." (for example [C189 abs.]) and count as weak evidence.

The objectives tool is a hub client like CoQui: it helps people write, critique, classify, relate and revise learning objectives, and it writes them into the graph that CoQui, Crosswalk, the Prerequisite Mapper and the KC plan read. This review asked twelve design questions of about sixty years of research and practice. The short answer: the conventions the field teaches (measurable verbs, Bloom levels, "items at the same or higher level") are much better established as practice than as evidence, while the problems the field reports (disagreement between reviewers, objective sets that decay, text that does not carry its meaning alone) are well documented. So the tool should **hold conventions as advice, record judgments as claims with a source, and put its effort into the moments when people already revise their objectives.**

## The ten findings that matter most

| # | Finding | Evidence | Where it lands |
| --- | --- | --- | --- |
| 1 | Bloom's cumulative hierarchy is only partly supported, and level predicts little: under 5% of item difficulty, nothing of discrimination; objective-assessment level alignment did not predict gains | [C069] [C189 abs.] [C188 abs.] [C059] [C045] [C078] | Demote the "same or higher level" rule to an advisory view; `bloomsLevel` docs |
| 2 | People do not agree on levels or types: novices matched intended levels 27–33% of the time; experts disagree on simple type labels; agreement improves with calibration | [C038] [C151 abs.] [C040] [C009] [C111 abs.] | Classification is a claim with a source; review needs shared examples |
| 3 | Verb lists disagree with each other (26–46% per level) and many verbs sit at several levels; observability is a continuum | [C063] [C012] [C033] [C004] [C183 abs.] | No hard verb rules; graded, explained findings |
| 4 | Automated judgments are good enough to propose, not to decide: LLM vs expert level agreement 18 of 28, kappa ≈ .2 on 265 items; item-objective linking AUC ≈ .8; even at kappa .94 a real deployment keeps human confirmation permanently | [C021] [C060] [C016] [C084] [C046] | Agent proposals vs human attestations (P5) for levels, links, equivalence |
| 5 | No single part of a statement (verb, condition, criterion) is primary; conditions and criteria raise perceived precision; the criterion is what writers leave out | [C051] [C198 abs.] [C199 abs.] [C039] [C003] | One canonical text plus optional structured parts (progressive formalization) |
| 6 | Objective sets change constantly: national catalogues go through many versions and shrink; framework revisions raise depth without changing topics; upstream revisions push derived curricula to change too early | [C079] [C182 abs.] [C047] [C072] [C204] | Supersession (ADR-0044), staleness flags, version-aware links |
| 7 | Earlier tools that lasted saved repetitive writing (objective banks) or answered a question people already had at a moment they already acted; those that decayed needed upkeep nobody owned | [C067] [C168 abs.] [C083] [C017] [C054] [C071] [C170 abs.] | Library reuse; surface gaps at revision time; no standalone catalogue |
| 8 | An objective's text does not carry its meaning alone: teachers sharing one plan taught different things; outcome statements are read differently across programs and countries | [C042] [C102 abs.] [C108 abs.] [C009] | Objectives travel with examples, linked items and rationale |
| 9 | Learners mostly ignore objectives (60% of one medical cohort) or use them afterwards for self-checks; question-form renderings work better than statements | [C049] [C048] [C077] [C165 abs.] [C163 abs.] | Learner rendering as a separate, question-capable form |
| 10 | Accreditation and course-review standards require exactly what the research questions (measurability, two tiers, alignment, documented revision) | [C201] [C203] [C204] [C205] | The tool reports against standards while labelling rules as convention or evidence |

## How the evidence was gathered

An integrative review with a documented, structured search (plan §1, §5). 58 searches across OpenAlex, ERIC, Semantic Scholar, PubMed and arXiv gave a pool of 6,315 records; 1,255 passed title and abstract screening and were charted from their abstracts (Sheet tab *Abstract chart*). A core of 207 was chosen for full text (decisions 17–18). 71 of the 86 open-access core papers were read in a targeted way (abstract, method, results, discussion); the 136 others were charted from abstracts; five accreditation and course-review standards were read on the web. The Claims tab holds **205 claims**: 87 from targeted full text, 113 from abstracts, 5 from standards. Evidence types: 50 descriptive-empirical, 46 tool evaluations, 28 theory, 23 tool reports, 18 experimental, 16 reviews, 13 standards, 9 prescriptive, 2 grey. Sectors: higher education 105, K-12 36, health professions 29, multiple 20, workforce 13.

**Limits that matter.** Abstract-level claims are weak evidence and are marked as such. Several classic reviews that would settle points below (Klauer's 1984 meta-analysis of 111 studies; Seddon 1978 and Furst 1981 on Bloom's properties; Furst 1983 on its communicability) were not available in full; their abstracts give no conclusions, so this draft does not lean on them. Design-model textbooks (Dick & Carey, Morrison et al., Smith & Ragan) are not covered.

## By design question

Primary questions first. Each section gives what the field agrees on, what is contested, how strong the evidence is, and what the tool should do.

### DQ1 · What makes an objective good, and is "measurable" the right defining criterion?

**Agreed in practice.** Standards and guides converge on a statement of learner performance with an action verb, the conditions, and optionally a criterion: the IPI criteria of 1968 [C005], Gronlund's general objectives sampled by specific outcomes [C098 *(abs.)*], the CBE-LSE evidence-based guide [C074], and the QM rubric's "measurable" course and module objectives [C201]. The most useful quality test in this literature is not a verb rule but Mager's: could another knowledgeable person use the objective to judge a learner's success and reach the same conclusion? [C074]. Real objective sets fail the common checks often: 848 simulation objectives [C110 *(abs.)*], three entrepreneurial-mindset sets built from one framework [C009], 714 syllabus objectives filed under other headings and rarely linked to activities [C001].

**Contested.** Whether measurability defines an objective. A document analysis of 33 scholarly texts finds one dominant definition and many that say outcomes include more than can be pre-specified and measured [C101 *(abs.)*]; Allan separates outcomes from behavioural objectives [C094 *(abs.)*]; McKernan lists 13 limits of the objectives model for education as opposed to training [C100 *(abs.)*]; capability-based and anti-Taylorist critiques reject narrow measurable framing [C112 abs.] [C104 abs.] [C010]. Allais argues outcome statements cannot be transparent on their own [C102 *(abs.)*].

**Evidence strength.** Weak for the conventions (prescriptive and standard sources), moderate for the observation that observability is graded: teachers rated "solve" barely more observable than "think critically", and pairing verbs lowers observability [C004]. Set-level characterization (what kinds of objectives a program has at all) exposed gaps that statement-level checks miss [C015].

**What the tool should do.** Treat "measurable" as a critique dimension, not the definition of the type. Word critiques as graded findings that say why ("several ways to show this behaviour") and label each rule as convention or evidence. Offer the two-reviewers test as the headline question. Add program-level profile views alongside statement critique. **Schema:** the `LearningObjective` comment ("A measurable statement of intended learning outcome") asserts the contested criterion; "a statement of intended learning" with measurability as a finding fits the evidence better.

### DQ2 · Which quality judgments can be automated, and which need a person?

**Classification of levels** is the most studied task and the least reliable in practice. ChatGPT-4 matched two experts' consensus on 18 of 28 outcomes for cognitive process [C021]; on 265 national maths items, human and AI levels agreed 52% (kappa ≈ .2, some errors two or more levels apart) [C060]; high reported accuracies come from self-evaluated systems, often on imbalanced data or with schemes that conflate level and domain [C019] [C025] [C012]. The deeper problem is ground truth: human labels are themselves unreliable [C038] [C040] [C151 abs.].

**Mechanical checks** are a better target. Compound statements (several actions in one objective) broke human classification in 1972 [C041] and are the norm in real syllabi, about two verbs per outcome across 23 nursing programs [C085]; compound and redundant objectives also degraded both human and AI alignment work [C127 *(abs.)*]. Auditable rule-based screens remain competitive [C135 *(abs.)*], and a multi-agent generator that gates each stage with deterministic constraint checks is a credible architecture [C134 *(abs.)*]. Defects are the rare class, so overall accuracy overstates detection [C019].

**Linking and matching.** Few-shot item-to-objective labelling reached AUC .77–.80 on a held-out course [C016]; passage-to-objective segmentation reached F1 .61 [C018]; embedding similarity under-detected related objectives compared with people [C022]. Reporting machine candidates as coverage roughly doubled the confirmed figure [C046]. In the strongest deployment found, verified AI tags agreed with three course directors at kappa .94 (domain) and .67 (exact code), and the authors still made human verification permanent [C084].

**Drafting.** Frontier models produce objective drafts instructors rate above 70% on most best-practice criteria [C126 *(abs.)*] and comparable to instructor-written lists on SMART criteria [C129 *(abs.)*]; designers want steerability and noticed uniform verbs in generated statements [C032]; content-derived drafts come out as topic labels [C014]; LLM explanations are inconsistent run to run [C031].

**What the tool should do.** Automate mechanical checks (compound actions, missing condition or criterion, vague verbs and nouns, method-naming, item-like wording) as advisory findings. Treat level, links and equivalence as **agent proposals** that a person confirms (P5), stored with model and time so they do not change on re-render. Never report unconfirmed links as coverage. Keep deterministic checks as gates on agent-generated drafts and as advice on human ones.

### DQ3 · Where do good objectives come from, and which provenance is worth recording?

**Sources found.** Needs and task analysis, in many variants [C137 *(abs.)*] [C139 *(abs.)*] [C140 *(abs.)*]; external guidelines and frameworks translated locally, producing different statements for the same guideline [C034] [C109 *(abs.)*] [C128 *(abs.)*]; national or community sets with explicit endorsement [C035] [C141 *(abs.)*]; consensus methods, which lose most participants by the rating stage (97 invited, 10–12 usable) [C082]; reuse from another course, adapted [C138 *(abs.)*]; content documents, which yield topic labels [C014]; and mandates whose wording a course team cannot change [C202]. A 1966 Army review found objectives written without a defined target performance drift toward restated topics and convenient measurement [C137 *(abs.)*].

**What the tool should do.** Record a derivation type and source with each objective: from a need or task analysis (`generatedBy` already covers needs), from an external framework element *with its version*, from a library *with its endorsement*, copied from another objective, drafted from content by an agent, or mandated. Mandated objectives are locked for the course team, and critique moves to the editable tier [C202]. Linking objectives to external code systems (ICD-10, UMLS, CASE) enabled uses far beyond assessment [C143 *(abs.)*] [C086].

### DQ5 · How are objectives reviewed in practice, by whom, and how far do reviewers agree?

**Agreement is low by default.** 156 preservice teachers classified "understand" objectives as "understand" 27–33% of the time [C038]; 14 science educators could not agree whether 40 statements were process- or content-centred [C151 *(abs.)*]; seven designers struggled to agree on one objective, and wording disputes caused predictable cost and delay at review [C152 *(abs.)*]; five raters found inconsistent objectives across 90 syllabi for the same course [C111 *(abs.)*]. **It improves with calibration**: three trained raters went from "sketchy" agreement to much better with practice [C040]. Stakeholder groups rate importance differently [C068].

**Review at scale is workable** when it is structured: CORAMeval evaluators at six Spanish universities rated 9,415 learning outcomes (plus competencies and assessment formats) on graded criteria with a free-text note and a history of reviewers [C029]; earlier instruments did the same on paper [C150 *(abs.)*] [C091 *(abs.)*]. Writing objectives in practice is team work under time pressure [C081] [C052].

**What the tool should do.** Make a review record = graded criteria + note + reviewer + time, attached to the objective version, with several reviews allowed. Ship calibration examples with any classification scheme. Expect disagreement and show it rather than forcing consensus. Separate agreement on meaning from wording, since wording is where review time goes. This answers the capture-burden question in candidate ADR-0049 for objectives.

### DQ8 · What happened to earlier tools for writing, mapping or managing objectives?

**What lasted or paid off.** Shared libraries of objectives with matching measures: the Instructional Objectives Exchange produced 28 collections with over 1,000 objectives and over 7,000 items, explicitly to spare teachers the "aversive" work of writing them [C067] [C006]; CAMEO's objective bank cut preparation time for individualized education programs in a field test [C168 *(abs.)*]. In the most convincing recent case, a medical school's relational curriculum database with an AI agent was used across all courses because it answered a question directors already had (what do neighbouring courses cover?) at the moment they already acted (annual objective revision) [C083]. Visual alignment templates earned their keep in early team design workshops, not in audits [C024].

**What decayed or disappointed.** A 1970 objective data bank of 5,000 linked objectives, whose own developer called the promised time saving "mythical" because teachers never made those decisions [C017]; rule-based expert systems evaluated only formatively and limited to narrow goal types [C113 *(abs.)*] [C114 *(abs.)*]; German e-learning projects, about 20% of which survived the end of funding, failing on upkeep and poor curriculum integration [C054]; competency catalogues too abstract to assign to courses and too costly for societies to maintain [C071]; objective databases whose completeness depends on teachers keeping entries current [C170 *(abs.)*]; LMSs that cannot hold objective-level data [C173 *(abs.)*].

**Why people resist.** Time, teaching philosophy and assessment pressure [C169 *(abs.)*]; objectives read as managerial control [C010] [C104 abs.]; adoption driven by mandates rather than benefit [C008] [C107 *(abs.)*]. Implementation works where practitioners help define and revise outcomes, not only apply them [C052]. Norwegian staff still rate outcomes as more useful than generic quality-assurance procedures [C172 *(abs.)*], an opening for a tool that serves design rather than reporting.

**What the tool should do.** Reuse from vetted libraries; surface overlap and gaps at revision time; support co-authoring; give the writer something back (clearer drafts, fewer review rounds) before any reporting value. Anti-requirements are listed below.

### DQ10 · How do objectives change over time, and which edits change meaning?

**Change is constant and structural.** Germany's national medical objectives catalogue (NKLM) went through versions 1.0, 1.0 (neo), 2.0 and 2.1 in 15 years, revised by over 1,000 experts, with deliberate shrinkage and a 3.0 planned [C079]; the revisions also changed how objectives link to descriptors (free text to typed cross-references, essential vs non-essential) [C182 *(abs.)*]. Frequent catalogue revisions pressure derived curricula to change too early [C072]. Between CS2013 and CS2023 a program's topical coverage stayed near half while the guideline raised expected depth; restructuring the guideline also changed measured coverage with no change in teaching [C047]. Alignment audits trigger rewording to the level actually assessed [C044]; feeding coverage back to lecturers raised the share of catalogue objectives taught from 47% [C159 *(abs.)*]; accreditors require documented periodic revision [C204]. Restructuring (moving objectives between levels) must not break references [C123 *(abs.)*]; objectives are copied and adapted across courses [C138 *(abs.)*]; over decades, objectives for "the same" course change in kind [C181 *(abs.)*].

**What the tool should do.** For ADR-0044: an edit that changes level, main verb, scope (object), conditions or criterion, or moves the objective to another parent, is a *likely* change of meaning; the hub can flag it and the author decides between an in-place edit and supersession. When a source the objective was derived from changes version, mark the derived objective "review needed" and never edit it automatically (staleness, not propagation). Keep stable IDs separate from display codes and hierarchy position. Add retirement and supersession to `ObjectiveState`, which today has Draft, Active, Deprecated and Archived but no `replacedBy` link.

### DQ11 · Is a single Bloom level the right classification, and does "same or higher level" hold?

**The hierarchy.** Kropp and Stoker's 1966 tests supported the predicted order for two social-studies forms but not two science forms [C069]; Hill and McGaw's re-analysis supported the cumulative order only with the Knowledge level removed [C189 *(abs.)*]; a levels-of-processing test gave moderate support and placed Evaluation wrongly [C188 *(abs.)*]; critiques question whether the order reflects learning at all [C190 *(abs.)*] [C061].

**The alignment rule.** Across 15 biology sections, the alignment of objective, assessment and teaching levels showed little relation to gains (r = −.28), while learner-centred teaching did [C045]. In a national biology sample (50 faculty, 9,713 items), course-goal levels did not predict assessment levels (p = .92) [C078]. On 265 national maths items, assigned level explained under 5% of difficulty and nothing of discrimination [C059].

**The verbs.** Two consolidated verb lists agreed on only 26–46% of verbs per level [C063]; verbs recur across levels in university lists [C012] [C028]; experts give many verbs a primary and a secondary level, and confusions fall between adjacent levels [C033]. Verb lists began as wording aids per level [C183 *(abs.)*]; using them in reverse (verb implies level) is the weak move.

**Other schemes.** Gagné's five outcome types [C192 *(abs.)*], Marzano's New Taxonomy [C193 *(abs.)*], SOLO and hierarchical complexity [C195 *(abs.)*], non-hierarchical discipline variants of Bloom [C194 *(abs.)*], psychomotor and operational hierarchies [C184 *(abs.)*] [C197 *(abs.)*], proficiency scales in workplace learning [C097 *(abs.)*], AI-era revisions [C058], and national catalogues that carry two schemes at once (Bloom-type and Miller) [C080]. Crosswalks between frameworks are lossy and many are not ordinal [C062].

**What the tool should do.** Model classification as a set of (scheme, value, source, confirmed) entries; ship Bloom as the default scheme but not the only one; allow a primary and secondary level, or none. Show level comparisons between objectives and linked items as a **diagnostic view** ("these differ; is that intended?"), never as a defect. **Schema:** `BloomsLevel` as a single optional enum shared with items, and the `bloomsLevel` comment's rule that items "should assess at the same or higher cognitive level", both overstate what the evidence supports; this is ADR candidate O2/O3 below.

### DQ12 · One text or structured parts?

**Parts.** Component models range from three to five parts [C003]; reviews found no component consistently primary [C051]. Conditions and criteria raised readers' perception of precision more than the verb in two 1970s studies [C198 *(abs.)*] [C199 *(abs.)*]; teachers omit the criterion most often [C039]; ABCD prompts help novices write clearer objectives [C106 *(abs.)*]. Specific objectives directed readers' attention and improved recall where general ones did not [C163 *(abs.)*]. As a design specification, an objective beat insight and assessment formats for choosing effective designs [C064]. An objective alone rarely specifies items unambiguously; item forms and algorithms do [C155 *(abs.)*].

**What the tool should do.** One canonical text, with optional structured parts (audience, behaviour, condition, criterion) that the writer can fill progressively (ADR-0010); prompt for the condition and criterion, which add the most, but never block saving without them. Detect compound actions and suggest a split. Keep item specifications with items (CoQui).

### DQ4 · How are objectives broken down and ordered, and at what grain? (secondary)

Tiered hierarchies are standard and stable: WHO's institutional, intermediate and specific objectives [C090 *(abs.)*], the CBE-LSE guide's institutional, programmatic, course and instructional levels with every item linked to at least one instructional objective [C075], Harden's outcomes vs instructional objectives [C096 *(abs.)*], and LCME's required chain from program to course objectives [C203]. Derivation chains between tiers are often broken in practice [C145 *(abs.)*]. Grain depends on the kind of objective: affective objectives could not be written at lesson grain in a national biology project [C036]. At "atomic" grain, one item maps to many objectives and the objective system starts to look like a KC model [C013]. One UK project put level in the criterion rather than duplicating statements per level [C066]. Sequencing from dependencies is algorithmic once the dependencies exist [C146 *(abs.)*] [C148 *(abs.)*], which is the Prerequisite Mapper's job. Some legitimate goals are activity-bound and transient and should not enter the formal list [C037]. Set-level analytics over many fine-grained objectives (level progression, concept recurrence) can confirm or question a curriculum's intended sequence [C086].

**For the tool:** tiers with parent-child links and orphan checks (children without parents, parents without children); grain guidance that varies by objective type; KC-grain statements belong to the KC plan.

### DQ6 · How are objectives mapped to assessments and activities, and how reliable is it? (secondary)

Two-way orphan checks (objectives with no items, items with no objective) drove concrete revisions in a 536-question, 358-objective mapping [C160 *(abs.)*]. Mapping density reflects review effort as much as curriculum: of two programs mapping 824 objectives to a national framework, the one with fewer review iterations showed fewer links [C087]. Mapping processes are poorly documented [C156 *(abs.)*]. Machine suggestions are moderately accurate [C016] [C018] [C119 *(abs.)*]. Popham held that performance standards are separable from the objective itself [C093 *(abs.)*]. Objective domain changes which instructional methods designers judge useful [C157 *(abs.)*].

**For the tool:** coverage is read from the objective side, but mapping belongs to CoQui and external alignment to Crosswalk. The objectives tool shows orphan status, mapping completeness and whether links are proposed or confirmed, so that gaps are not misread.

### DQ7 · Who reads an objective, and does the audience change its form? (secondary)

Learners: 98.5% of one medical cohort knew objectives existed and 59.7% did not use them [C049]; medical students use them after instruction for self-testing and triage rather than for planning [C048]; use depends on discipline and on how often instructors bring them up [C070]. Presenting objectives during study improved retention (d = .49), and converting them into pretest questions improved it further [C077] [C165 *(abs.)*]. Older reviews found the effect of objectives on learning inconsistent [C050]; the 1984 meta-analysis of 111 studies was not read in full [C162 *(abs.)*]. Other readers: faculty, designers, accreditors and students hold different definitions and purposes [C164 *(abs.)*]; employers judge graduates on a few generic skills [C065] [C105 *(abs.)*]; outcome statements written for accreditors read poorly for students [C103 *(abs.)*]. A shared text does not produce a shared interpretation [C042] [C108 *(abs.)*].

**For the tool:** one objective, several renderings (designer text, learner text, possibly a question form, employer-facing skill wording), each linked to the canonical statement; examples and linked items travel with the objective.

### DQ9 · Which data models and standards already represent objectives? (secondary)

1EdTech CASE (CFItems for objectives, CFAssociations for relations, CFRubrics, a UUID per item, new packages on revision) is the main interoperability target [C055]; its revision model is coarser than per-objective supersession. Earlier models: OBEO for medical objectives [C053], the Essen Learning Model with several concurrent classification schemes [C056], SPIRAL's macro/micro parent-child outcomes with topic placement and level [C023], structured templates per level [C175 *(abs.)*], and a 1980 veterinary objectives database [C167 *(abs.)*]. AAC&U VALUE rubrics define shared outcomes meant to be translated locally [C205]; NKLM carries Bloom-type and Miller levels on each objective [C080]. A specification-driven course tool distinguishes inherited programme outcomes from locally defined ones and treats a coherent body of work as an edition [C136 *(abs.)*].

**For the tool:** map `LearningObjective` to CASE CFItem and objective relations to CFAssociations; express supersession so it can export as CASE package versions; inherited (upstream) objectives are read-only locally.

## Tensions register

| Tension | Side A | Side B | Resolution for the tool |
| --- | --- | --- | --- |
| Measurability vs meaningfulness | QM 2.1, LCME "outcome-based terms" [C201] [C203] | Outcomes exceed what can be pre-specified [C101 abs.] [C100 abs.] [C112 abs.] | Measurability is a critique dimension; non-behavioural objective types allowed |
| Verb rules vs verb evidence | Verb lists in every guide [C007] [C183 abs.] | Lists disagree; observability graded [C063] [C004] [C012] | Graded findings with reasons; no reject-by-verb |
| Bloom as an ordered scale vs hierarchy evidence | QM 2.5; `bloomsLevel` "same or higher" rule [C201] | Partial hierarchy; level predicts little [C189 abs.] [C059] [C045] [C078] | Diagnostic view only; scheme declares whether it is ordered |
| One text vs structured parts | Parts as the definition [C005] [C039] | No part primary [C051] [C003] | Canonical text + optional parts |
| Fine vs coarse grain | Atomic objectives for analytics [C013] [C086] | Agreement falls at fine grain (kappa .94 domain vs .67 code) [C084]; affect can't go fine [C036] | Grain by type; KC grain to the KC plan |
| Designer text vs learner text | One statement serves all [C201] | Learners ignore or misuse statements [C049] [C048] [C103 abs.] | Separate renderings linked to one statement |
| Automation convenience vs ground truth | High reported accuracies [C025] [C019] | Human labels unreliable; LLM vs expert kappa ≈ .2 [C038] [C060] | Proposals with source; confirmation by a person |
| Mapping value vs upkeep | Mapping drives revision [C160 abs.] [C159 abs.] [C083] | Catalogues and maps decay [C071] [C170 abs.] [C054] | Surface at revision time; show completeness; never require it |
| Mandates vs ownership | Accreditors require objectives and revision [C203] [C204] | Mandated outcomes breed resistance; ownership makes them work [C010] [C052] | Serve the writer first; export evidence second |

## Evidence that cuts against a graph-heavy tool

Stated plainly, because leaving it out would weaken the case: objectives do not reliably improve learning by being stated [C050] [C049]; the level alignment that graph queries make easy did not predict gains [C045] [C078]; linked objective databases have been built since 1970 and their savings were doubted by their own developers [C017]; catalogues and maps decay without owners [C071] [C170 abs.] [C054]; and some scholars see the whole apparatus as managerial control [C010] [C104 abs.] [C102 abs.]. The response is not to drop the graph but to change what it is for: the graph is worth keeping where it answers a question someone has at a moment they act (revision, review, accreditation evidence) [C083] [C160 abs.], and where its links are honest about being proposed, confirmed or stale.

## Requirements and anti-requirements

"Where" places each requirement: **Hub** (schema or API), **Tool** (the objectives tool), or a sibling (CoQui, Crosswalk, Prerequisite Mapper, KC plan). Strength reflects the claims behind it, not its importance.

| # | Requirement | Where | Claims | Strength |
| --- | --- | --- | --- | --- |
| R1 | One canonical statement with optional structured parts (audience, behaviour, condition, criterion), filled progressively | Hub + Tool | [C051] [C198 abs.] [C039] [C003] | Moderate |
| R2 | Critique as graded findings with a reason and a basis label (evidence or convention), never a save blocker | Tool | [C004] [C063] [C201] [C074] | Moderate |
| R3 | Mechanical checks: compound actions, missing condition or criterion, vague verbs and nouns, method-naming, item-like wording | Tool | [C041] [C085] [C127 abs.] [C074] [C095 abs.] | Moderate |
| R4 | Classification as (scheme, value, source, confirmed) entries; Bloom as default scheme; primary and secondary values allowed; schemes declare whether they are ordered | Hub | [C033] [C056] [C080] [C185 abs.] [C062] | Strong |
| R5 | Level comparison between objectives and items as an advisory diagnostic view | Tool + CoQui | [C045] [C059] [C078] [C189 abs.] | Strong |
| R6 | Agent output (levels, links, equivalence, drafts) stored as proposals with model and time; a person confirms | Hub (P5) + Tool | [C084] [C046] [C021] [C060] [C031] | Strong |
| R7 | Provenance: derivation type and source (need, framework element + version, library + endorsement, copied objective, agent from content, mandate) | Hub | [C137 abs.] [C034] [C035] [C014] [C138 abs.] [C202] | Moderate |
| R8 | Mandated objectives locked for the course team; critique directed to the editable tier | Tool | [C202] [C203] | Weak (one guide) |
| R9 | Meaning-change signals (level, verb, object, condition, criterion, parent) and staleness when a source version changes; no automatic propagation | Hub + Tool | [C079] [C072] [C047] [C044] | Moderate |
| R10 | Stable IDs separate from display codes and hierarchy position; restructuring never breaks references | Hub | [C123 abs.] [C182 abs.] | Moderate |
| R11 | Tiers with parent-child links and orphan checks in both directions | Hub + Tool | [C090 abs.] [C075] [C145 abs.] [C160 abs.] [C203] | Moderate |
| R12 | Review records: graded criteria, note, reviewer, time; several per objective version; calibration examples per scheme | Hub + Tool | [C029] [C040] [C152 abs.] [C068] | Moderate |
| R13 | Audience renderings linked to the canonical statement, including a question form for learners | Hub + Tool | [C077] [C165 abs.] [C048] [C065] [C103 abs.] | Moderate |
| R14 | Import and reuse from vetted libraries (CASE frameworks, national sets) with provenance and endorsement | Tool + Crosswalk | [C067] [C168 abs.] [C035] [C055] | Moderate |
| R15 | Surface overlap, redundancy and gaps with neighbouring modules at revision time | Tool | [C083] [C159 abs.] [C044] | Moderate |
| R16 | Program-level profile views (types, levels, framework coverage, progression) | Tool | [C015] [C086] [C111 abs.] | Weak–moderate |
| R17 | Show mapping completeness and link status (proposed, confirmed, stale) wherever coverage appears | CoQui + Crosswalk | [C087] [C046] [C156 abs.] | Moderate |
| R18 | Terminology mapping per framework (ABET "objective" is a post-graduation goal; "outcome" a graduation-level statement) | Crosswalk | [C204] [C076] [C099 abs.] | Moderate |
| R19 | Export the program-to-course chain, revision history and coverage as accreditation evidence (LCME 6.1, ABET, QM Standard 2) | Tool | [C203] [C204] [C201] | Moderate |
| R20 | Co-authoring and review by teams, with revision history by contributor | Hub + Tool | [C052] [C081] [C024] [C144 abs.] | Moderate |

| # | Anti-requirement | Claims |
| --- | --- | --- |
| A1 | No reject-by-verb-list rules | [C063] [C004] [C012] |
| A2 | No required criterion, level or parts before saving | [C039] [C088 abs.] [C051] |
| A3 | No agent classification or link stored as fact | [C060] [C046] [C084] |
| A4 | Not a compliance-reporting tool first; reporting follows design value | [C010] [C017] [C169 abs.] [C172 abs.] |
| A5 | No standalone catalogue that depends on owners keeping it current | [C054] [C071] [C170 abs.] |
| A6 | No automatic propagation of upstream changes into derived objectives | [C072] [C047] |
| A7 | No single field that mixes cognitive level and domain | [C025] [C192 abs.] [C061] |

## ADR candidates

Numbered O1–O9 here to avoid colliding with the ADR series; Amos assigns numbers. The last four feed existing candidates in `docs/research/adr-candidates.md`.

| # | Candidate | Decides | Evidence | Related |
| --- | --- | --- | --- | --- |
| O1 | Objective statement and renderings | One canonical text; optional structured parts; audience renderings (learner text, question form) as linked records | DQ12, DQ7: [C051] [C198 abs.] [C077] [C048] | ADR-0010 (progressive formalization) |
| O2 | Classification as pluggable schemes | A scheme registry (Bloom revised as default, others addable); classifications as (scheme, value, source, confirmed); ordered vs unordered schemes; replaces the single `BloomsLevel` field on objectives and items | DQ11: [C033] [C063] [C080] [C062] [C185 abs.] | ADR-0027 (schema self-description) |
| O3 | Level-ordering checks are advisory | Remove "items should assess at the same or higher level" from the `bloomsLevel` documentation as a rule; keep the comparison as a diagnostic read; graph questions 21–22 return differences, not violations | DQ11: [C045] [C059] [C078] [C189 abs.] [C069] | Graph questions 21–22; ADR-0029/0056 coverage |
| O4 | Objective critique as findings, not constraints | Critiques are findings with severity, reason and a basis label (evidence or convention); never block writes | DQ1, DQ2: [C004] [C201] [C135 abs.] [C134 abs.] | ADR-0028 (attestation) |
| O5 | Objective provenance and mandates | Derivation type plus source reference with version; `derivedFrom` between objectives; a mandated flag that locks wording for downstream teams | DQ3: [C137 abs.] [C034] [C202] [C138 abs.] | ADR-0030 (external references with version) |
| O6 | → 0044 Supersession | Answers its open question: the hub flags likely meaning changes (level, verb, object, condition, criterion, parent change) and source-version changes; the author decides; `ObjectiveState` gains supersession via `replacedBy` | DQ10: [C079] [C072] [C047] [C044] | ADR-0044 |
| O7 | → 0049 Rationale capture | For objectives, capture rides on review records (graded criteria + note) and revision reasons tied to findings, not separate rationale forms | DQ5, DQ10: [C029] [C044] [C152 abs.] | ADR-0049 |
| O8 | → 0050 Pedagogical assumptions (kinds of intent written as **ADR-0075**, Proposed) | State that objectives are the central node *and* that their text does not carry meaning alone; allow non-behavioural objective types (capabilities, experiences) | DQ1, DQ7: [C102 abs.] [C042] [C100 abs.] [C112 abs.] | ADR-0050 |
| O9 | → 0043/0029 Alignment and coverage | Coverage counts confirmed links by default and reports proposed ones separately; mapping completeness is shown with every coverage figure | DQ6, DQ2: [C046] [C087] [C084] | ADR-0043, ADR-0029 |

## Overlap report: objectives, outcomes, competencies and KCs

Of the 205 claims, 134 concern sources that say "objective", 55 "outcome", 8 "competency", 1 "KC" and 7 other terms. The outcome-labelled work is mostly about the same kind of statement at course and program level (course and program learning outcomes, accreditation outcomes), and the evidence transfers; the tool should accept imports labelled outcomes or goals and use one internal term [C076]. The schema already defines an objective as a statement of intended outcome, which fits. Two boundaries need care. **Competencies** are distinguished by explicit criteria in the medical-education literature [C099 *(abs.)*] and arrive through frameworks (CASE, PROFILES, ACGME) — a Crosswalk relation, not a different objective type. **KCs** appear where objectives become "atomic" [C013] or are generated from item banks [C032]; at that grain the KC plan owns them. **Terminology reverses across frameworks**: ABET's "program educational objectives" are broader than its "student outcomes" [C204], the opposite of everyday course-design usage, so Crosswalk needs a per-framework term map.

## Where this challenges the current schema

- `LearningObjective` documentation calls it "a measurable statement": measurability is contested as a defining criterion (DQ1). Suggest "a statement of intended learning", with measurability as a critique finding.
- `bloomsLevel` documentation states that items "should assess at the same or higher cognitive level": the evidence does not support it as a rule (DQ11; candidate O3).
- `BloomsLevel` is one optional enum shared by objectives and items: too strict for primary and secondary levels, other schemes, or "none" (candidate O2).
- `ObjectiveState` (Draft, Active, Deprecated, Archived) has no supersession link and no notion of a mandated, locked objective (candidates O5, O6).
- `generatedBy` covers only needs: frameworks, libraries, copied objectives and agent drafts have no provenance home (candidate O5).

## Open questions for Amos

1. Should non-behavioural objective types (capabilities, experiences, dispositions) be first-class, or tolerated as drafts that critique keeps flagging? (Now ADR-0075, open questions 1 and 5.)
2. Who confirms agent classifications and links: the author, a reviewer, or either?
3. Which libraries to support first for import: CASE frameworks, national sets like NKLM, or institutional banks?
4. Is the "two reviewers would agree" test the right headline for critique, replacing measurability?
5. Can you get any of the wish-list papers (plan §15)? Klauer (1984) and the Seddon and Furst reviews would firm up DQ7 and DQ11.

## Verification notes

Claim IDs refer to the Claims tab as of 2026-12-03 (205 rows). Full-text claims were read in a targeted way (abstract, method, results, discussion), not cover to cover; abstract-level claims are marked. Author names in claims were checked against the records' author fields. This draft has not yet had the Phase 6 audit, in which every cited claim is checked against its source and a separate reviewer audits claim-to-source fidelity. Search and screening logs, run files and code (`pool.py`, `screen.py`, `chart.py`, `ft.py`, `ab.py`, `access.py`, `fetch.py`, `epmc.py`) are in `~/.findpapers/odt/` on Amos's Mac.
