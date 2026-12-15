# Ledger: LEED decision tracking for Armature — plan

*Status: draft 2026-11-12, revised 2026-12-14 against Totino & Kessler (2025) read whole, for review. A plan for a client of the hub, built outside this repository (proposed `mossglenn/armature-ledger`), in the shape of `docs/mcp-server-plan.md` and `docs/datashop-bridge-plan.md`. It absorbs the proposed **LEED importer** of `docs/demo-coverage.md` and adds real-time capture. "Ledger" is a working name. This revision replaces the first draft in place, which stays in the history (`git log -- docs/ledger-plan.md`); §0 says what changed. The questions in §12 each carry the recommendation the plan is written to. **Amos's answers of 2026-12-14 (§12) reopen the encoding:** a LEED record may be a full Armature record rather than trailers on a `DesignNote`, it carries no influence codes, and it links to other records. ADR-0093 (proposed 2026-12-14) drafts that record, `DesignDecision`; where §2.3 to §9 describe trailers or codes, they stand until it is accepted, then get rewritten. **Later the same day Amos reframed Ledger** as a decision tracker after the LEED tracker, capture and revisit with import as a way in (§1), chose to record a revisit as a decision of its own (ADR-0093 decision 4), and asked for revisiting rounds started by the tool (§9.1).*

Abbreviations: LEED (Learning Engineering Evidence and Decision, the MIT tracker), LE (learning engineering), LEP (the learning engineering process, Kessler et al. 2022), LDP (learning design practitioner), SME (subject-matter expert), TE (technical expert), TA (technology affordance), TC (technology constraint), CIF (Canvas Innovation Fund, the MIT program behind 13 of the paper's projects), ADR (Architecture Decision Record), MCP (Model Context Protocol), AI (artificial intelligence), LLM (large language model), CLI (command-line interface), UI (user interface), API (application programming interface), CI (continuous integration), MIT (Massachusetts Institute of Technology), ICICLE (the IEEE International Consortium for Innovation and Collaboration in Learning Engineering), SIG (special interest group), JAID (*Journal of Applied Instructional Design*), CSV (comma-separated values), XLSX (the Excel workbook format), TSV (tab-separated values), LMS (learning management system), VTT (WebVTT, a transcript and caption format), ISO (International Organization for Standardization, here its date format), URL (web address), ID (identifier), κ (Cohen's kappa).

---

## 0. What changed in this revision (2026-12-14)

The first draft cited Totino & Kessler (2025) from notes. Read whole, the paper corrects three figures and adds most of a codebook the draft left out.

- **The figures are corrected.** 14 of the 27 decisions coded *Data* cited an existing data source (51%), not "8 of 25"; the 8 are the revision decisions with a data link, out of 67. By the codebook's definition *Data* also covers an intent to collect data, so a decision without a link is often a planned measurement, not a lapse (§1, §2).
- **The whole codebook is adopted** (the paper's Table 5, CC BY 4.0): the seven influences, now all confirmed, with the subcodes of *Requirements* and *Experience*; the type of decision (*New*, *Revision*, *Maintain*); the LE cycle; the data link apart from the *Data* influence (§2, §3).
- **Who applies the codes is recorded.** In the paper two researchers coded the trackers' text afterwards and agreed only moderately on influences (κ = 0.42). A designer's own codes are a different measurement, so the free text stays the primary record and every code says who applied it (§2.3).
- **A third revisit queue, "a source changed."** Revisions in the paper cite stakeholders' requirements, experience, context and the platform far more than data; the first draft's queues watched only the subject and the data (§9).
- **Anchoring meets the breaking release.** The fallback anchor becomes the workspace's top container, a unit under ADR-0080, and every decision also names its unit, because ADR-0085 takes a note whose only subject is removed (§3.2, §11).
- **Import follows the paper's trackers.** Their layouts differ, and 7 of the 18 projects kept narrative "curated documents" instead of tables; profiles are confirmed in the dry run and curated documents come in as proposals (§4).
- **Triage carries the tracker's prompts.** Fast capture drops the columns that, by the paper's account, nudge practitioners toward learning-engineering habits; triage asks one of those questions per entry (§5.4).
- **The evaluation's baselines are the paper's** (§10), and §12 has seven new questions.
- **The suggested columns are checked against their figure** (Totino & Kessler 2024, Fig. 2): six, not seven, with no date column, and a column E that ADR-0093 does not yet place (§2.1).
- **A demonstration comes before the prototype** (§14): a page that imports the papers' seven trackers into the draft record and runs a revisiting round on them, for the meeting with Totino and Kessler.
- **Ledger is a tracker, not an importer.** Its jobs are capture, revisit and import (§1). Columns D to F record one step, the revisit, which ends in a decision of its own (§2.1; ADR-0093 decision 4); the tool starts revisiting rounds on triggers (§9.1).

---

## 1. Purpose

Three jobs, one data model. *Reframed 2026-12-14 (Amos):* Ledger is a decision tracker for Armature after the LEED tracker, not an importer with capture added. The tracker's own cycle is decide, revisit, iterate, and the revisit is the part a spreadsheet leaves to memory.

1. **Capture.** Make recording a new decision, with its source and justification (the tracker's columns A to C), cheap enough at the moment it is made that a designer keeps doing it after week three.
2. **Revisit.** Bring decisions back when something calls for it (a cycle ends, data arrives, what a decision concerns changes, a source changes) and guide the team through columns D to F: still the right decision, on the right source, with the right justification? Each revisit ends in a decision of its own: keep, revise, or something new for the next iteration (ADR-0093 decision 4; §9.1).
3. **Import.** Bring existing LEED tracker logs (on the suggested columns, a team's adaptation of them, or a narrative decision document) into the graph as addressable, anchored, versioned decisions, and export them back.

Capture and revisit are the hard jobs. Totino & Kessler (2025) coded 283 decisions recorded across 18 projects at MIT between fall 2021 and fall 2024. Three quarters were new decisions (211), most made while a project was first taking shape. Revisions came mostly in projects that ran several LE cycles: 40% of the decisions in the four multi-cycle internal projects, 7% in the thirteen single-cycle CIF projects. Of the 27 decisions influenced by data, 14 cited an existing data source; the rest stated an intent to collect data. One external project logged five decisions at the start and nothing after. The paper's own caution is that "there is no guarantee a practitioner will remain dedicated to using it."

Armature's reading, from the research doc (`docs/research/learning-data-standards-precedents.md`), is that *tracking fades without a payoff*. The paper does not test that cause; Ledger's evaluation does (§10). The plan is written to it, so Ledger has three obligations, not two:

- **Capture** at near-zero cost.
- **Anchor and link** after capture, cheaply, ideally by someone or something other than the designer at the moment of decision.
- **Pay back** by bringing decisions back: open a revisiting round (§9.1) on what the designer could not see without the log: decisions whose subjects have changed, decisions that outcome data now bears on, decisions resting on a source (a stakeholder's goal, a platform) that has changed, and every decision when a cycle ends.

### What it demonstrates

From `docs/demo-coverage.md`, the importer alone covers External references and Attachments. With capture and the payoff reads it also exercises: history and changes-since (staleness), the event feed (revisiting rounds), attestations (endorsing an agent's proposal), agent provenance (AI-proposed decisions), trace (decision → evidence → need → objective), and branches (review before merge).

### What it triggers

`docs/development-plan.md` §6 ("Questions to decide deliberately") names this exact evidence as the trigger for `DesignDecision`: *"`DesignNote.category` usage showing recurring structure, or a needs-analysis tool modeling the LEED tracker's columns."* Ledger is that tool. It also gives ADR candidate 0049 (rationale capture conventions) its first client. §11 lays out the path: ship on `DesignNote` with a fixed convention now, propose the structured type once real entries exist.

---

## 2. The LEED tracker, as data

### 2.1 What practitioners write

LEED has no published template. Totino & Kessler (2024, Fig. 2; the ICICLE book has the same figure) suggest six columns and tell teams to adapt them, as every example in both papers does. *Corrected 2026-12-14 against that figure;* the first draft listed seven columns from notes. The figure shades the six in two groups: three written when the decision is made, three when it is revisited.

| | Suggested column | What it holds (the 2024 paper's account) | In `DesignDecision` (ADR-0093) |
|---|---|---|---|
| A | Design Decision | A decision enacted in the design | `label` |
| B | Influence or Source of Decision | The source of influence the decision rests on | `source`, verbatim; `basedOn` where the source is a record |
| C | Justification | Why: "often a part of the thought process that loses critical nuance or is difficult to communicate unless written down" | `rationale` |
| D | Revisited Decision? | Whether the team came back to the decision, to see if it was still the right decision, on the right source, with the right justification (Amos's reading, 2026-12-14; Fig. 5: "Yes - prep for 2nd round of enrollment strategy implementation") | **Read**: the later decisions that revisit it, each naming it among its subjects (ADR-0093 decision 4) |
| E | Source (i.e., data collected) | The evidence the revisit looked at; at decision time, "what further evidence needs to be collected from the implementation to understand whether the solution is effective for learning" | The revisit's `basedOn` and `source`; a plan to measure stays in the decision's text |
| F | Resulted in Iteration? | What the revisit led the team to change in the next iteration of the learning experience (Fig. 5: "Now start pulling TA assignment data before, during, and after semester to watch for dept trends") | **Read**: the revisit, where it supersedes the decision or is carried out; a keep answers "no" |

Two of six columns become reads, not fields, and a third, E, belongs to the revisit, not to the decision. That follows ADR-0056 (nothing derived is stored) and it removes the two columns that most often go blank in practice, because they ask the designer to remember to come back.

The figure corrects three things the first draft assumed. **There is no date column**; dates appear only in teams' adaptations (Fig. 4 of each paper), so `decidedAt` stays optional. **B and E are different sources**: B is what the decision rests on when it is made, E the data to come from the implementation. **D to F are one step, the revisit**, not three facts about the original decision. Fig. 5's answers say the team came back to the decision, looked at system data, and started pulling that data earlier, while the decision itself stood. In Armature the revisit is a decision of its own, and a decision can be revisited more than once (ADR-0093 decision 4; §12 question 18).

**Column E has two lives.** Written when a decision is made, it is a plan to measure: the 2025 codebook's *Data* influence includes "instrumenting to collect future data", and 13 of the 27 decisions coded *Data* cited no existing source. Written at the revisit, it is the data that came back. The record keeps the plan in the decision's text, and the data, once it is a `LearningDataset` or a piece of evidence, in the revisit's `basedOn`. Which way teams use it is one of the demonstration's questions (§14.3).

The trackers the two papers show differ from the suggested columns and from each other: seven trackers, no two with the same headers. That is why import maps columns per tracker (§4):

| Tracker | Its columns |
|---|---|
| A teaching assistant training (2024, Fig. 5) | Design Decision · Influence/Source · Justification · Revisited Decision? · Source (i.e., data collected) · Resulted in Iteration?, the six suggested |
| An instructor training (2024, Fig. 3) | Design Decision · Justification |
| An LMS resource site for instructors (2024, Fig. 4) | Key Decision or Edit/Update? · Description · Date of Decision or Edit/Update · Source · Justification |
| A music course redesign (2024, Fig. 6) | Feature · Influence(s) · Justification |
| External project 1 (2025, Fig. 3) | Feature · Decision by Course Team · Justification · Learner Feedback · Date of change · Change in Rerun |
| Internal project 3 (2025, Fig. 4) | Key Decision or Edit/Update? · Description · When (starting with most recent) · Source · Justification |
| CIF project 2, a curated document (2025, Fig. 2) | Problem · Potential solution · Pros · Cons, the implemented solution highlighted |

Two of the adaptations name the decision's subject in a column of its own, *Feature*: the anchor a row otherwise lacks (§3.2).

Internal project 3 logged 59 decisions, the most of any project, because it recorded minor edits beside key decisions ("Key Decision or Edit/Update?"), many of them answers to platform changes. In Armature those edits are already commits with messages, so Ledger never asks for them; the LEED export fills the Edit/Update rows from the history (§4.5).

### 2.2 The codebook

The paper's codebook (its Table 5), adopted verbatim for corpus comparability. The article is published under CC BY 4.0, so the codes and their definitions may be used with credit; the courtesy of asking is still §12 question 10.

| Category | Code | Definition (Table 5, abridged) | Count in the paper |
|---|---|---|---|
| LE cycle | a number | The cycles of creation and implementation the project had been through | 1 to 6 per project |
| Type of decision | *New* | A net new decision toward the design | 211 |
| | *Revision* | A change to something previously decided, or to existing things | 67 |
| | *Maintain* | Keeping a decision made before the current design project | 5 |
| Influence | *Data* | Data in any form, or instrumenting to collect future data | 27 |
| | *Research* | Learning sciences research or known learning theories | 38 |
| | *Experience* | The stated personal experience of a stakeholder with the design or what is designed | 151 |
| | *Requirements* | The goals, requirements, recommendations or ideas of a key stakeholder or the broader community | 136 |
| | *TA* | Technology affordance: strategic use of a specific feature of the platform | 58 |
| | *TC* | Technology constraint: a specific limit of the platform that binds the decision | 24 |
| | *Context* | Where the design is situated: learners' needs, the curriculum or structure of the class, timeline, resources | 122 |
| Requirements from | *SME*, *LDP*, *TE*, *Community*, *Other* | Whose goals or requirements | 55, 57, 20, 4, 16 |
| Experience of | *SME*, *LDP*, *Learner*, *Other* | Whose experience | 16, 26, 117, 7 |
| Data link | yes / no, and what data | An explicit, existing data source cited; distinct from an intent to collect data | 14 yes |

A decision may carry several influences. The influences that led to revisions (the paper's Table 4, 67 decisions) were *Requirements* 39, *Experience* 29, *Context* 28, *TA* 23, *Data* 10, *Research* 5 and *TC* 3; 8 revisions cited a data link. §9 is built on that ordering.

**Two orthogonal facets.** LEED's influence axis (*what pushed the decision*) and `DesignNoteCategory` (*what kind of decision*: Sequencing, Scope, Alignment…) are different questions. Keep both. An "AlignmentDecision influenced by Research + Requirements" is a better record than either facet alone.

### 2.3 Who applies the codes

In the paper, practitioners wrote decisions, sources and justifications in their own words; the two authors applied the codes afterwards from that text. Coding the same 70 decisions independently, they agreed completely on most categories and on 89% to 95% of the codes in the other three, but chance-corrected, the influences were the hardest: κ = 0.42 for influences, against 0.94 and 0.87 for the *Requirements* and *Experience* subcodes. A designer choosing codes with number keys at capture time is therefore a different measurement from the corpus, and an AI suggesting codes is a third.

So the free text stays the primary record: the decision, the justification and the source in the person's words. Codes are annotations on it, and every set of codes says who applied it (`Decision-Coded-By`, §3.1): the deciding designer, an agent, or a named coder working from the text. The comparison with the corpus (§10) codes a sample from the text with the codebook, as the paper did, whatever the designer chose at capture. Where the designer's codes and a coder's differ, the difference is data, not an error.

---

## 3. The data model

### 3.1 Phase 1: `DesignNote` with a trailer convention (no schema change)

Every Ledger decision is a `DesignNote`. The structured parts live as git-style trailers at the end of `rationale`, the convention ADR-0025 already reserves for commit messages and ADR-0065 uses (`Armature-Authored-At`). Parseable, human-readable in any viewer, and mechanically migratable to fields later.

```text
label:     Use scenario-based items for Module 3 checks

rationale: |
  Use scenario-based items for Module 3 checks.

  Recall items didn't discriminate in the SME pilot; the objective is
  application-level and the old items tested definitions.

  Decision-Type: Revision
  Decision-Influence: Data, Research, Requirements:SME
  Decision-Coded-By: self
  Decision-Source: SME pilot, round 2
  Decision-Made-By: LDP
  Decision-Decided-At: 2026-11-12T14:05:00-05:00
  Decision-Evidence: DescriptiveEvidence/sme-pilot-round2
  Decision-Instruments: per-item discrimination after the spring run
  Decision-Alternatives: keep recall items and add two scenarios (pro: less rework; con: the objective still untested)
  Decision-Captured-Via: raycast
category:  AssessmentStrategyChoice
subject:   [LearningObjective/apply-bias-taxonomy, Module/m3]
externalRefs: []          # imports: the LEED row (§4.4)
```

Trailer keys (all optional except where noted):

| Trailer | Cardinality | Meaning |
|---|---|---|
| `Decision-Decided-At` | 0..1 | Domain time. Defaults to capture time. Imports set it from the date column. |
| `Decision-Type` | 0..1 | `New`, `Revision` or `Maintain` (§2.2). `Decision-Supersedes` implies `Revision`; the trailer is written when nothing logged is superseded: a revision of a choice never recorded as a decision (the CIF teams revised instructors' earlier course choices), or a decision kept from before the project. Absent means `New`. |
| `Decision-Influence` | 0..1, comma list | The codebook's influences, verbatim; `Requirements` and `Experience` take a subcode after a colon (`Requirements:SME`, `Experience:Learner`), and may appear more than once with different subcodes |
| `Decision-Coded-By` | 0..1 | Who applied the influence codes and the type: `self` (the author), `agent:<id>` (proposed by an agent), or a coder's external id. Required when `Decision-Influence` is present (§2.3) |
| `Decision-Source` | 0..n | Who or what the decision rests on, in the practitioner's words: "Director's goal of reducing time to information", "Canvas", "learner survey, fall". The key of the source-changed queue (§9) |
| `Decision-Made-By` | 0..1 | The role of whoever made the decision, in the codebook's roles (`SME`, `LDP`, `TE`, `Learner`, `Community`, `Other`), when the author recorded someone else's decision. A role, never a person (§3.5) |
| `Decision-Evidence` | 0..n | `LearningEvidence` / `LearningDataset` / `LearningMetric` ids, or a URL: the codebook's data link and the sources a *Research* influence cites |
| `Decision-Instruments` | 0..n | Data the decision means to collect: the codebook's *Data* without a data link. Closed when matching data arrives (§9) |
| `Decision-Supersedes` | 0..1 | `DesignNote/<id>` of the decision this replaces |
| `Decision-Alternatives` | 0..n | What else was considered, one per trailer, with its pros and cons as text |
| `Decision-Cycle` | 0..1 | The LE cycle, when an import's tracker records it; otherwise derived (§3.6) |
| `Decision-Captured-Via` | 1 | `raycast`, `cli`, `commit`, `mcp`, `import`, … (needed for §10's evaluation) |
| `Decision-Needs` | 0..n | `anchor`, `why`, `evidence`, `codes`: triage flags (§5.4) |

**Why not put evidence in `subject`?** `subject` means *what this is about*. Evidence is *what this is because of*. Mixing them in one set loses the distinction the codebook draws between the record a decision concerns and the data link it cites. The trailer keeps the two relations distinct until the schema can.

**Why an intent is not evidence.** Half the paper's *Data* decisions cited no data source because the data did not exist yet: the decision was to collect it. `Decision-Instruments` keeps that intent apart from `Decision-Evidence`, so an intent is not counted as a missing link, and so the moment its data arrives can be found (§9).

**Identifiers.** Live captures: `DesignNote/ledger-<ulid>` (sortable, minted client-side; the class's key is random, so the tool supplies the identifier, as `docs/schema-guide.md` describes). Imports: `DesignNote/leed-<logId>-<rowId>`, deterministic, so a re-import is a replace, not a duplicate (schema guide §10: "the same push twice is one state").

### 3.2 Anchoring: the unit beside every subject, and the top-container fallback

`DesignNote.subject` has `@min_cardinality: 1`. Many decisions are made before the artifact they concern exists ("Leverage xAPI for learner data"), or concern the whole project. In the paper's corpus that is the common case, not the exception: three quarters of the decisions were new, most made while the design was first taking shape.

Two rules:

1. **The fallback.** If the capture names no subject, the note's subject is the workspace's top container, and it carries `Decision-Needs: anchor`. Today that is its `Course`; after the breaking release it is its top unit (ADR-0080), which exists from the first day of a design, since a unit is whatever container the design calls it. If none exists yet, Ledger creates one placeholder once per workspace and says so. Triage (§5.4) later replaces it with a narrower subject; the replace is in history, so nothing is lost.
2. **The unit beside the record.** Every decision anchored to a record also names the unit that holds it (today the module), unless the record is itself a unit. Under ADR-0085 a note whose only subject is removed is taken with it, so a decision to drop the M2 pre-test, anchored only to the pre-test, would leave the log at head when the pre-test is removed: the rationale for a removal would go with the removal. With the unit beside it, the note is rewritten instead, and keeps the decision. §11 asks for the lasting fix.

Rejected: a local inbox outside the graph. It would be a second store, it wouldn't push, and it would be invisible to the MCP server and every other tool.

### 3.3 Status is derived, not stored

*Superseded 2026-12-14 for revisits:* a revisit is a decision of its own (ADR-0093 decision 4), so "Reaffirmed" below becomes a later keep decision; the attestation stays a person's endorsement of a proposal.

ADR-style status (Proposed → Accepted → Superseded) without a status field:

| Status | Derived from |
|---|---|
| **Proposed** | Written by an agent `User` (ADR-0067), no person's endorsement |
| **Accepted** | Written by a person, *or* carries a claimless `Affirmed` `Attestation` from a person (ADR-0028; the endorsement the MCP plan §7 already names) |
| **Superseded** | Another decision's `Decision-Supersedes` names it |
| **Reaffirmed** (LEED "revisited, kept") | A later `Affirmed` attestation by a person; its `asOf` is "When?" |

Attestations already go `Stale` when their subject changes. That's the right semantics for "this decision was reaffirmed, but the thing it's about has moved since."

Status and the codebook's type answer different questions: status is where a decision stands now, type is what it was when made. A *Revision* is usually also what superseded something, but a *Maintain* decision is Accepted like any other.

### 3.4 "Resulted in change": the `Decision:` commit trailer

A commit that enacts a decision carries `Decision: DesignNote/<id>` in its message. In-flow capture (§6) sets it automatically. Then "did this decision result in a change?" is a precise history read: the commits carrying the trailer, and what they touched. This needs a dated note on ADR-0025 defining the trailer (§11).

### 3.5 Who made it: a role, not a person

In the CIF projects the student wrote every decision down but was often not the one who made it, and the paper names that as a limitation: what was written did not always say whose idea it was. Armature already records the writer, as the commit's author and `createdBy`. `Decision-Made-By` adds the decider, as a role in the codebook's own terms. A role, because a person named in a field of a design record invites the per-person counts ADR-0021 rules out, and because the codebook asks only for the role. An import with a "Who" column keeps the names as `Co-Authored-By` claims (§4.2 step 8) and the role, when the column gives one, as `Decision-Made-By`.

### 3.6 The LE cycle

The paper's strongest pattern is by cycle: revisions, data links and *Context* influences gather in projects with several cycles of creation and implementation. A tracker that records its cycle gives `Decision-Cycle` on import. For decisions captured in Armature it is derived, not asked: the cycle of a decision is one more than the number of deliveries of its unit recorded before `decidedAt`, a delivery being a `LearningDataset` produced from the unit's assessments until the delivery stamp exists (SESSION.md item 15). Before any delivery it is 1.

---

## 4. Import

### 4.1 Shape

Batch plugin, the person importing as author, on the designer's machine through the workspace hub (as `docs/demo-coverage.md` already places it). Built like a Zotero translator (the research doc's recommended model for importers): a **profile** maps a team's columns onto the canonical fields of §2. No single profile fits: the two papers show seven trackers, no two with the same headers (§2.1). So `leed-suggested` is one profile among several, and the dry run always shows the column mapping it chose, header by header, for the person to confirm or change; a confirmed mapping is saved as the team's own profile.

```text
ledger import <file|sheet-url> [--profile leed-suggested|<saved>] [--dry-run]
```

### 4.2 Pipeline

1. **Read.** CSV, XLSX, or a Google Sheet (CSV export URL first; Drive API later). Hash the source bytes.
2. **Profile.** `profiles/leed-suggested.json` maps headers → fields, with tolerant matching (case, punctuation, "Influence/Source" vs "Influence"); without a named profile, the mapping is proposed from the headers and confirmed in the dry run. Unknown columns go into the rationale body verbatim under an `Imported fields:` heading, never dropped. A column that marks rows as key decisions or edits ("Key Decision or Edit/Update?") is kept the same way, verbatim; the edit rows still import, since in that tracker they carried the conversations with technical experts.
3. **Normalize.** Dates (US and ISO; ambiguous dates flagged; a column sorted newest first, as in Fig. 4, is read as such), multi-decision cells split only on explicit bullets. The source column is kept verbatim as `Decision-Source`. Codes are taken as written only where the tracker has coded columns (`Decision-Coded-By` the importing person); otherwise the source and justification text are left uncoded with `Decision-Needs: codes`, and triage or an agent proposes codes later (§2.3, §5.4). A synonym table guessing codes from free text is not used: the paper's own coders agreed only moderately doing that with the codebook in hand.
4. **Stable row ids.** Row numbers shift when someone sorts the sheet. If the sheet has no id column, the dry run proposes adding one (`LEED-ID`, a short ulid) and, for Sheets, can write it back. Without it, re-import falls back to content hashing and warns.
5. **Anchor.** Fuzzy-match each decision's text against record labels at the workspace head (objectives, modules, items, activities). Show candidates with scores; the person accepts, edits or skips per row. Skipped → the top-container fallback + `Decision-Needs: anchor` (§3.2).
6. **Evidence.** The Source column: URLs → `ExternalRef { system: Other }` on a new `DescriptiveEvidence` (method mapped: "survey" → `Survey`, "SME" → `ExpertReview`, else `Other`); local files → `Attachment` by `sha-256`; references to existing evidence by label → fuzzy match like step 5.
7. **Revision chains.** "Revisited? When?" with a date + changed outcome → a second decision with `Decision-Supersedes` (so of type *Revision*). A row the tracker marks as a revision of something it never logged gets `Decision-Type: Revision` alone. "Revisited, kept" → a note saying so (§12 question 9); an attestation can't be back-dated under the original person's name, since `attestedBy` is always the caller (rule 15). A cycle column, where there is one, gives `Decision-Cycle`. *Revised 2026-12-14:* a filled revisit (D to F) imports as a revisit decision naming the row's decision among its subjects, its sentence from F, its rationale from D, its `basedOn` or `source` from E (ADR-0093 decision 4); "revisited, kept" is a keep decision.
8. **Original authors.** A "Who" column, if present, becomes `Co-Authored-By` claims the hub records as sent (ADR-0067 decision 6), and its role, when it gives one, `Decision-Made-By` (§3.5). Writing as them is refused (ADR-0068 decision 5) and Ledger does not try.
9. **Dry run → write.** A diff of what will be created/replaced; then one atomic batch with `If-Match`. Commit message: `ledger: import <filename> (<n> decisions)` plus trailers `Ledger-Source-Hash: sha-256:<…>` and `Ledger-Profile: leed-suggested`.

### 4.3 Where it lands

A workspace hub refuses to create branches (ADR-0065). So the flow is: in the desktop program, create a workspace named for the import (e.g. `leed-import-2026-11`); `ledger import` writes there; review in the viewer; push; merge on the remote. The plan's docs say this in one sentence because it will otherwise surprise people.

### 4.4 Re-import and sheet-as-UI

Deterministic ids plus stable row ids make import idempotent. That opens a mode worth naming: **teams who never leave the spreadsheet.** Run `ledger import` on a schedule (or a watch), and the sheet stays the capture surface while the graph gets the structure. Each row keeps `ExternalRef { system: Other, identifier: "<sheet-url>#LEED-ID=<id>", label: "LEED row <id>" }`. This is the lowest-friction path for existing LEED practitioners, and the one most likely to matter for the MIT relationship (§12 Q10).

### 4.5 Export (round trip)

`ledger export --format leed` writes the suggested columns from the graph, with the derived columns (§2) filled, the alternatives considered beside each decision, and, when asked (`--edits`), the commits on the decisions' subjects as Edit/Update rows, so the minor edits a tracker like Internal project 3's recorded by hand come from the history. Designers can hand a stakeholder the familiar table. A decision revisited more than once exports its latest revisit in D to F, and each revisit as a row of its own, as the MIT trackers kept *Revision* rows.

`ledger export --format codebook` writes the layout the paper's coders used (Figs. 2 to 4): design decision, extra justification, the coded text, LE cycle, type, influences, the two subcode columns, data link and what data. With `Decision-Coded-By` as a column, researchers can pool Armature-captured decisions with the existing LEED corpus and see which codes a coder applied and which the designer chose. Overlaps with the proposed Projection plugin; Ledger ships the two profiles it needs.

### 4.6 Curated documents

Seven of the paper's 18 projects kept their decisions, in whole or in part, in a narrative "curated document" rather than a table: in CIF project 2, problems, potential solutions, pros and cons, with the implemented solution highlighted (Fig. 2). No column mapping reads those. `ledger import --curated <file>` sends the document through the same drafting as transcript mining (§8.3): an agent proposes one decision per implemented solution, the solutions not taken as `Decision-Alternatives` with their pros and cons, the codes marked `Decision-Coded-By: agent:<id>`, every entry Proposed until the person accepts it. The source document is an `Attachment` by hash on each entry. It waits for the AI channel (M4).

---

## 5. Real-time capture: options considered

Decisions happen in four kinds of place: **inside an Armature tool** (editing, reviewing), **away from the graph** (meetings, a hallway, thinking), **in dialogue with an AI partner**, and **in a shared team artifact** (the sheet). A capture channel is judged on:

- **Cost at the moment** (seconds and context switches)
- **Anchoring** (does it know which records the decision is about, for free?)
- **Evidence linking** (does it know what the decision rests on?)
- **Reach** (which of the four places it covers)
- **Build cost on today's stack**
- **Fit with Armature's identity rules** (who writes, as whom, where)

### 5.1 Twelve candidates

| # | Channel | Cost at moment | Anchoring | Evidence | Reach | Build cost | Notes |
|---|---|---|---|---|---|---|---|
| 1 | **"This was a decision" toggle on commit** in Armature tools | ~1 keystroke | Excellent (the commit's records) | Weak | In-tool | Low per tool, needs adoption | Capture as byproduct; CoQui's revision-reason model |
| 2 | Contextual "Decide…" on any record (viewer, graph viewer) via `armature://decide` deep link | 2–3 s + typing | Excellent | Medium | In-tool | Low–medium | Viewer stays read-only; link hands off |
| 3 | **Global hotkey quick-capture** (Raycast / tray panel) | 5–10 s | Poor → `@` picker | Poor → `#` picker | Anywhere on machine | Low (Raycast) | The ambient channel |
| 4 | CLI `ledger decide "…"` | 5–10 s | `--on` flag | `--because` | Terminal | Very low | Core for #3; scriptable |
| 5 | **MCP tool: AI partner proposes the entry** | ~2 s (confirm) | Good (it read the records) | **Excellent** (it read the evidence) | AI dialogue | Medium; rides MCP M4 | Agent-as-author, person endorses |
| 6 | Meeting-transcript mining (VTT → proposed decisions) | 0 at moment | Medium | Medium | Meetings | Medium | Batch; precision risk; only as proposals |
| 7 | Live sheet sync (§4.4) | Same as today | Poor | Poor | Shared artifact | Low (falls out of import) | Best for existing LEED teams |
| 8 | Chat-ops: Slack `/decide`, Telegram via Guppy | 5–10 s | Poor | Poor | Mobile, team chat | Medium; loopback problem | Workspace hub is on the Mac; needs a relay inbox |
| 9 | Obsidian inline `decision::` lines, watched | 3–5 s inside notes | Poor | Medium (note links) | Note-taking | Medium | Parsing fragility; vault-specific |
| 10 | Voice memo → transcript → draft | 5 s, hands-free | Poor | Poor | Mobile | Medium | Rare need; transcription noise |
| 11 | Browser bookmarklet, page as evidence | 5 s | Poor | Good for web sources | Browser | Low | Narrow |
| 12 | Email-in | 30 s+ | Poor | Medium (attachments) | Anywhere | Medium | Too slow; no |

### 5.2 Why these three

The pick is **#1+#2 (in-flow), #3+#4 (ambient), #5 (AI partner)**. Together they cover three of the four places decisions happen, each with a different strength, and they share one write path:

- **In-flow** gives the best anchoring for the least effort, but only for decisions made while editing.
- **Ambient** reaches everything else on the machine, at the cost of poor anchoring, which triage (§5.4) repairs later.
- **AI partner** is the only channel that solves the evidence-linking problem at the moment of decision. It's also Armature's core thesis in miniature: the structure gives the AI the context to be a design partner, and what the AI writes goes through the same review as a person's.

The fourth place, the shared team sheet, is covered by #7, which falls out of the importer at no extra cost.

**Not chosen, and why:**

- **#6 (transcripts)** is a batch extension of #5: same proposal path, later milestone.
- **#8 (chat-ops)** fails the identity rules today. Agent writes reach a remote only via a workspace hub's push (ADR-0067 decision 10), and Guppy on the Pi can't reach the Mac's loopback hub. It works only through a relay into the CLI's spool (§7.4), so it can be a stretch on top of #4.
- **#9–12** are narrow or slow.

### 5.3 One contract underneath

All channels produce the same `DecisionDraft`, and only `text` is required at capture time:

```ts
type DecisionDraft = {
  text: string;                 // required, one line is fine
  why?: string;
  type?: 'New' | 'Revision' | 'Maintain';  // absent → New; supersedes → Revision
  influences?: LeedInfluence[]; // e.g. 'Context', 'Requirements:SME'
  codedBy?: string;             // 'self' | 'agent:<id>' | a coder; required with influences
  sources?: string[];           // who or what it rests on, verbatim
  madeBy?: LeedRole;            // the decider's role, when not the author
  subjects?: string[];          // DesignRecord ids; empty → the top container; the unit added (§3.2)
  evidence?: string[];          // record ids or URLs: data links and cited research
  instruments?: string[];       // data the decision means to collect
  decidedAt?: string;           // ISO; default now
  supersedes?: string;          // DesignNote id
  alternatives?: string[];      // each with its pros and cons, as text
  cycle?: number;               // imports only; otherwise derived (§3.6)
  category?: DesignNoteCategory;
  capturedVia: CaptureChannel;
  enacts?: { commitMessage: string }; // in-flow only → Decision: trailer
};
```

`@armature/ledger-core` owns: validation, trailer encoding/decoding, the anchoring rules (§3.2), id minting, the offline spool, and the write through `@armature/client` with `Armature-Local-Token`. Every front end is thin.

### 5.4 Triage: capture fast, enrich later

The single biggest friction lever is **not asking for anchor, influence and evidence at the moment of decision**. Ledger's triage queue lists decisions carrying `Decision-Needs`, and offers one-keystroke fixes:

- `anchor`: fuzzy candidates from the decision text, plus "same as previous"
- `why`: a one-line prompt
- `evidence`: candidates from evidence written in the last N days, and anything the trace of the anchor reaches
- `codes`: the codebook's influences proposed from the decision's own words, by the person or an agent, with who applied them recorded (§2.3)

**Triage carries the tracker's prompts.** The paper credits the tracker's structure with nudging practitioners toward learning-engineering habits (centering learners, instrumenting, revisiting), citing Dalsgaard & Halskov (2012), "the key … lies not in the tool itself, but in the practices established for its use", and Shaffer's (2006) epistemic frames. A five-second capture drops those columns. Triage gives them back one at a time: each entry it shows asks one question from the LEP, chosen by what the entry lacks. *How will you know this worked?* (an instrumentation intent, `Decision-Instruments`), *Whose goal is this?* (a *Requirements* subcode), *What else did you consider?* (alternatives). One question, skippable, never a form.

Triage is also where the AI partner helps without being in the room at decision time: "suggest anchors/influences for these 6" is a Formalizer-shaped job, so it ships as proposals the person accepts, not as writes. This is the research doc's "capture by someone other than the designer" recommendation, made concrete.

---

## 6. Option A: In-flow capture (Armature tools)

**Where:** Quiver, CoQui, and any future tool with a commit dialog; the viewer and graph viewer by deep link.

### 6.1 Commit toggle

- A shared React component, `<DecisionToggle/>`, in `@armature/ledger-ui` (Quiver and CoQui are both React + Tailwind, so it travels). It renders under the commit-message field: `☐ This was a decision  ⌘D`.
- When checked:
  - the commit message becomes the decision `text` (first line) and `why` (body);
  - the records the commit writes become `subjects`: **anchoring is free**;
  - an influence chip row appears (keys 1–7, in the codebook's order); *Requirements* and *Experience* open a second row for the role; optional, skippable with Enter, and coded `self` when used.
- On save, the tool mints the note's id client-side, writes the design change with a `Decision: DesignNote/<id>` trailer in its commit message, and writes the note (in the same batch if Q7's spike allows, otherwise immediately after). Minting first means the trailer never has to wait for the hub to assign anything.
- **Cost:** one keystroke plus whatever the person already typed for the commit.

**Edge cases**
- Commits that touch 40 records (bulk re-align): cap auto-subjects at the records the person *selected*, if the tool knows; otherwise the module(s) they belong to, plus `Decision-Needs: anchor`.
- A commit that reverses a prior decision: offer "Supersedes…" with the most recent decisions on the same subjects.

### 6.2 Contextual "Decide…" by deep link

The viewer only reads, by design. So it offers a link, not a write:

```text
armature://decide?subject=LearningObjective/x&ref=<commit>
```

The desktop program already registers `armature://` for `connect`. It routes `decide` to Ledger's capture panel (§7) with the subject pre-filled. The program itself still writes nothing; Ledger does. Needs a small desktop-program change and a dated note on its plan (§11).

### 6.3 Pros and cons

| For | Against |
|---|---|
| Best anchoring of any channel | Covers only decisions made while editing |
| Rides an action the person already takes | Each tool must adopt the component |
| Produces the `Decision:` trailer, so "resulted in change" becomes a precise read | Commit messages are often terse; `why` may be thin |

---

## 7. Option B: Ambient quick-capture (hotkey, Raycast, CLI)

**Where:** anywhere on the person's machine: after a meeting, mid-email, while sketching.

### 7.1 The interaction

A global hotkey (`⌥⌘D` suggested) opens a single-line panel:

```text
┌─────────────────────────────────────────────────────────────┐
│ Decide: Drop the pre-test for M2; SME time is the bottleneck│
│   why: (optional, Tab)                                      │
│   @ Module/m2 ×        # (evidence)      1 2 3 4 5 6 7      │
│                                     ⏎ save   ⇧⏎ save+next   │
└─────────────────────────────────────────────────────────────┘
```

- Type the decision → **Enter**. That's the whole required interaction (~5 s).
- `Tab` for why; `@` opens a fuzzy record picker (labels at the workspace head, recent-first); `#` opens evidence (recent evidence, or paste a URL); number keys toggle influence codes, with the role row after *Requirements* and *Experience* (§6.1).
- `⇧⏎` saves and clears for the next (meetings produce decisions in runs).
- Defaults remembered per session: last `@` subject stays selected (most consecutive decisions share a module).

### 7.2 Front ends, in order

1. **CLI** (`ledger decide "…" --why "…" --on Module/m2 --because <url> --influence Requirements`). The reference implementation; scriptable; how tests drive capture.
2. **Raycast extension.** Amos's daily driver; React in TypeScript like the rest of the stack; preferences hold hub URL, `ARMATURE_USER`, and the pairing key. Commands: *Decide*, *Decision Triage*, *Decisions Needing Revisit*.
3. **Tray panel** (Tauri, small). Only when a non-Raycast user exists (Windows, Linux).

**Why not in the desktop program?** Its plan rules it out explicitly: "The program is not a tool… nothing a plugin would build" (Development Principle 5). The hotkey belongs to Ledger.

### 7.3 Identity and pairing

Writes go to the workspace hub on `localhost:3101` as the person (`Armature-User`), with `Armature-Local-Token` from the pairing screen. The value is kept across starts in the keychain (desktop plan §7, decided), so Raycast's stored value survives restarts.

### 7.4 Never lose a capture

If the hub isn't answering (program quit, laptop just woke), the draft goes to `~/.armature/ledger/spool.jsonl` with its original `decidedAt`. It's flushed on the next successful contact, oldest first, and the panel says "saved locally, will sync." The spool is also the relay point for stretch channels (#8 Telegram/Slack): anything that can append a line to a synced file can feed it.

### 7.5 Pros and cons

| For | Against |
|---|---|
| Reaches decisions made away from the graph: most of them | Poor anchoring at capture; relies on triage |
| Cheapest real-time channel to build | Mac-first until the tray panel exists |
| Daily use by Amos = the usage evidence ADR-0010 is waiting for | A hotkey only helps if the person remembers it's there (§10 measures this) |

---

## 8. Option C: AI-partner capture (MCP)

**Where:** any conversation with an assistant that has the Armature MCP server attached (Claude Desktop, Claude Code, claude.ai via the desktop bridge).

### 8.1 Interaction

Two triggers:

- **Explicit:** the person says "log that" / "record this decision."
- **Detected:** the assistant notices decision language ("let's go with", "we'll drop", "decided") and asks *once*: "Log 'Drop the M2 pre-test' as a decision?" It does not ask again in the same thread for the same decision, and never logs without the person's yes. The host's own approval of the write tool (MCP plan §7, Q6 recommendation) is the confirmation.

The assistant then drafts the full entry: text, why, influences (coded `agent:<id>`, since the assistant applied them), the sources named in the conversation, subjects found through intelligence reads it already made, the alternatives the conversation weighed, and **the evidence it actually read in this conversation**. It shows the draft and writes on confirmation.

### 8.2 Tool

Added to the MCP server's write toolset (milestone 4, off by default, `ARMATURE_WRITES=on`):

```text
propose_decision(
  text, why?, type?, influences?, sources?, made_by?, subjects?,
  evidence?, instruments?, decided_at?, supersedes?, alternatives?,
  category?, branch
) → { id, commit, status: "Proposed" }
```

It's a `DesignNote` write, so it sits inside the MCP plan's recommended write scope for Q4 ("notes and findings only, behind a switch") with no expansion. It writes as the agent acting for the person (ADR-0067 decision 3): agent as author, `Armature-On-Behalf-Of` trailer, landing in the person's workspace. Status derives as **Proposed** until the person endorses it (§3.3). Ledger's triage view lists Proposed decisions first, with an Accept key that writes the person's claimless attestation.

Plus one MCP **prompt**, `decision-log`, that tells the model the detection and confirmation rules above, for clients that support prompts.

### 8.3 Batch variant (later)

`ledger mine <transcript.vtt>` runs the same drafting over a meeting transcript and writes every candidate as Proposed. LLM-drafted rationale has low precision (Zhao et al. 2024; Zhou et al. 2025 in `further-reading.md`), so nothing here is ever auto-accepted; the person's endorsement is the gate.

### 8.4 Risks

- **Over-capture.** The ask-once rule and Proposed status contain it; §10 tracks the Proposed→Accepted rate. If it falls below ~50%, detection is too eager.
- **Sycophantic logging** (the model logs what the person seems to want to hear as "decided"). The draft is shown verbatim before writing; the person edits or declines.
- **Prompt injection** via record text. Same structural defenses as the MCP plan: writes off by default, non-`main` only, notes only, a person merges.

### 8.5 Pros and cons

| For | Against |
|---|---|
| The only channel that links evidence at decision time, and tells a data link from an intent to collect data | Depends on MCP server M4 (unbuilt) |
| Best demo of agent provenance + endorsement | Covers only decisions made in AI dialogue |
| Captures alternatives considered, which people almost never write down | Model-quality-dependent; needs the eval set (§10) |

---

## 9. The payoff reads

Without these, Ledger is a better spreadsheet and will fade like one. All are computed in Ledger from hub reads; none is stored. The revisit queues are what open a revisiting round (§9.1).

| Read | Question it answers | Built from |
|---|---|---|
| **Decision log** | "What did we decide on M3, and why?" LEED-shaped table per unit, filterable by influence, type and category | Notes + trailers at a ref |
| **Why is this like this?** | "What decisions concern this record?" The CIF instructors consulted the handed-off documents "to understand why a decision was made in the first place" | Notes naming the record, with their alternatives |
| **Revisit queue: changed** | "Which decisions are about things that have changed since?" | `changes?since=<note's commit>` on each subject |
| **Revisit queue: a source changed** | "This stakeholder's goal, or this platform, changed: which decisions rest on it?" | The person marks a source changed; every decision whose `Decision-Source` matches, with *Requirements*, *Experience*, *Context*, *TA* or *TC* among its influences |
| **Revisit queue: data arrived** | "Which decisions does new outcome data bear on?" | `LearningDataset`/`LearningMetric` with `asOf` after `decidedAt`, reached by `trace` from the decision's subjects; a decision with `Decision-Instruments` first |
| **Evidence gap** | "Which decisions claim an influence they cite nothing for?" | *Research* with no `Decision-Evidence`; *Data* with neither `Decision-Evidence` nor `Decision-Instruments`. A *Data* decision with an intent is **awaiting data**, not a gap, until data reaches its subjects |
| **Carried out by** | "Which commits carried this decision out?" | Commits with `Decision:` trailer |
| **Triage** | "What needs anchoring, a why, codes, or my endorsement?" | `Decision-Needs`, Proposed status |

The revisit queues are the payoff. They turn the log from a record into a prompt, and each item shows the alternatives considered at the time, which the CIF instructor of the paper's Fig. 2 meant to use "as entry points to future iteration." Between them they follow what actually leads to revisions: in the paper, the revisions cited stakeholders' requirements (39), experience (29), context (28) and the platform (23 affordance, 3 constraint) far more than data (10). The source-changed queue answers the first four; the data-arrived queue answers the last, and is Armature's Narrative 1 (close the loop) with the *why* attached.

A source is free text, so matching is the person's: marking "Canvas" changed lists the decisions whose sources mention it, and the person picks. If the same sources recur, that is evidence for a structured source in the `DesignDecision` ADR (§11).

Surfaces: Raycast commands, `ledger revisit` in the CLI, an MCP read tool (`decisions_needing_revisit`), and a small Ledger page. The viewer stays the hub's.

### 9.1 Revisiting rounds

*Added 2026-12-14 (Amos):* the tool starts revisiting, not the designer's memory. A **revisiting round** is a set of decisions due for a second look, gathered by a trigger and worked through together, each ending in a revisit decision (ADR-0093 decision 4). A round can be one person's ten minutes or a team's meeting.

**Triggers.** The hub calls nothing outside itself, so Ledger follows its event feed (`GET /events`, ADR-0070 decision 2), holding a cursor and long-polling, and keeps its own calendar.

| Trigger | How Ledger sees it | Decisions it makes due |
|---|---|---|
| A cycle ends | A `merge` into `main` (a version of the design goes out), or a date the team sets, such as the end of a term | On a merge, those in force about what it changed; on a date, every decision not revisited this cycle |
| Data arrives | A `commit` event whose `changed` counts a `LearningDataset`, `LearningMetric` or `LearningEvidence` | Those whose subjects the new data reaches by trace; first those that planned the measurement |
| What it concerns changed | A `commit` changing a decision's subjects (`GET /branches/:name/changes`) | Those decisions, with the change shown |
| A source changed | The person marks one, since free text cannot be matched by machine; or an attachment updated (ADR-0093 decision 4) | Those whose `source` mentions it, picked by the person |
| Never revisited | Time since `decidedAt`, a team setting | The oldest first, a few at a time |

The first two follow the tracker's own rhythm. In the 2025 paper, 57 of the 67 revisions came from the four internal projects, which ran two to six cycles each, and the external project stopped recording after its first five decisions. A round at the end of each cycle is the habit the spreadsheet leaves to memory.

**The round.** Ledger gives notice (a notification, the desktop program's tray, the MCP server's `decisions_needing_revisit`), gathers what is due with the reason for each, and walks through the decisions one at a time:

1. The decision as written (A to C), its alternatives, its earlier revisits, and what has come in since: the data, the change, the source marked.
2. Three questions, from Amos's reading of the columns: still the right decision? The right source? The right justification? Answered in words, which become the revisit's rationale.
3. The evidence looked at (E): records picked from the graph, or text.
4. The outcome: keep, revise, or iterate (revise and iterate can come together), with the new decision's sentence.

A round writes its revisits in one commit with a `Ledger-Round: <trigger>` trailer, so the history shows what started it. A decision skipped stays due for the next round, its reason kept. A decision may come up in many rounds; each revisit is its own record.

---

## 10. Evaluation

Ledger is also a study, of the hypothesis in §1: that tracking fades without a payoff, and keeps going with one. Each metric is computed from the data Ledger already writes; `Decision-Captured-Via` is what makes it possible.

| Metric | Target | Baseline (Totino & Kessler 2025) |
|---|---|---|
| Median time to capture | In-flow < 2 s extra; ambient < 10 s | LEED sheet: switch apps, find row, fill 4 cells |
| Decisions/week, sustained weeks 1–8 | No more than 30% decay from weeks 1–2 to weeks 7–8 | No rate published; one of 18 projects stopped after ideation |
| Anchored within 7 days | ≥ 80% | n/a |
| *Data* decisions citing an existing source | Track | 14 of 27 = 51% |
| Instrumentation intents later linked to data that arrived | Track; the data-arrived queue's own measure | n/a |
| **Revisions citing a data link** | Above the baseline | **8 of 67 = 12%**; the headline for closing the loop |
| Share of decisions that are revisions | Track | 24% overall (67 of 283); 40% in multi-cycle projects |
| Revisions prompted by a revisit queue, by queue | Track | n/a |
| *Research* decisions citing a source | ≥ 70% | Not reported |
| Proposed → Accepted (MCP) | ≥ 50% | n/a |
| Agreement between the designer's codes and a coder's (κ) | Track | 0.42 between the paper's two coders, on influences |
| Share by channel | Track | n/a |

Comparing with the corpus means measuring as it did: a sample of Ledger's decisions coded from their text with the codebook, by someone other than the designer, ideally one of the paper's authors (§12 question 10), whatever codes the designer chose at capture (§2.3). Run on Amos's own work first (n = 1, honest about it), then any pilot (Rae's interest in an Armature pilot is the natural second site). Comparing the rate of revisions citing a data link against the published 12% is the headline result, and fits an ICICLE short paper or the Design SIG (§12 question 10).

---

## 11. What Armature's repository is asked for

Nothing in the hub is required for Phase 1. Asked for, each by its own rule:

1. **A dated note on ADR-0025** defining the `Decision:` commit trailer (§3.4).
2. **ADR-0049 (candidate) promoted to Proposed**, with Ledger as its first client: trailer convention, influence codes as an optional facet with who applied them, supersede-don't-edit, stale rationale as a read.
3. **`DesignDecision` ADR**, drafted after ≥ 50 real Ledger decisions exist. Two clients for the two-client rule: Ledger, and the MCP server's `propose_decision`. Proposed shape, migrated from the trailers one-to-one and trimmed to the trailers actually used:
   - `DesignDecision` (artifact): `label`, `rationale`, `decidedAt: xsd:dateTime`, `decisionType: Optional<DecisionType>` (the codebook's three), `influences` (the codebook's codes with their subcodes and who applied them; its shape, a subdocument or a set of enum values, decided from usage), `sources: Set<xsd:string>`, `madeBy: Optional<LeedRole>`, `instruments: Set<xsd:string>`, `category: Optional<DesignNoteCategory>`, `concerns: Set<DesignRecord>` (min 1), `supersedes: Optional<DesignDecision>`, `alternatives: Set<xsd:string>`
   - `DecisionEvidenceLink` (junction over `(decision, evidence)`, optional `confidence`), mirroring `NeedEvidenceLink`, per ADR-0003's set-vs-junction rule
   - No status field (§3.3 stays derived), and no cycle field (§3.6 derives it)
   - `DesignNote.relatesToDecision` activated, as ADR-0012 reserved
   - **A row in ADR-0085's table:** a decision is rationale, so removing what it concerns rewrites `concerns` and never takes the decision, even when it named nothing else, the rule ADR-0085 already gives a decision over a correction. Until then, §3.2's second rule keeps a unit beside every subject.
4. **`ExternalSystem`**: stay on `Other` until a second client names LEED rows (§12 question 4).
5. **Desktop program:** route `armature://decide` to a paired tool (§6.2); a dated note on its plan.
6. **Documents.** *Updated with the first draft, 2026-11-12:* `demo-coverage.md` (the LEED importer renamed Ledger, its capture capabilities added, the totals recounted), the development plan's needs-analysis-intake row and §6 deferral line, the README's plan table and docs list, `PROJECT_CONTEXT.md`'s row and `CLAUDE.md`'s map. *With this revision, 2026-12-14:* `docs/how-armature-works.md`'s LEED sentence and reference. When the plan is accepted: `SESSION.md`, and the research doc's line on the corpus.

---

## 12. Questions to settle

1. **Name.** *Recommendation:* Ledger (a decision ledger; nods to LEED without borrowing its mark). Repo `mossglenn/armature-ledger`, packages `@armature/ledger-core`, `@armature/ledger-ui`. *Decided 2026-12-14 (Amos):* Ledger, with a subtitle that credits the LEED tracker without claiming its name, such as "decision tracking for Armature, after the LEED tracker (Totino & Kessler)". "LEED Tracker" was considered, as the practice the tool is built on, and not chosen: LEED is best known as the U.S. Green Building Council's registered trademark for building certification; the name would read as *the* LEED tracker, implying an endorsement the papers' CC BY license expressly does not give; and the record is meant for any decision-tracking practice. Saying what the tool does ("imports and exports LEED trackers") is a statement of compatibility and stays. Totino and Kessler are asked whether they want their names tied to it more closely or less (§14.3); a closer name would be theirs to offer.
2. **Phase 1 encoding.** (a) Trailers in `rationale`; (b) wait for `DesignDecision`. *Recommendation: (a).* ADR-0010 asks for usage before structure, and (b) blocks the usage. *Reopened 2026-12-14 (Amos):* the LEED record may be a full Armature record, like an ADR, rather than trailers on a note. The balance to find is between making a record as easy as possible to add and enforcing the structure and completeness that make it useful. Questions 4, 7 and 9 assume trailers and wait on this one.
3. **Unanchored decisions.** (a) The top-container fallback in the graph, and the unit beside every subject; (b) a local inbox. *Recommendation: (a)*, §3.2. *Revised 2026-12-14:* the fallback is the top unit after ADR-0080, and the unit beside the subject is new, for ADR-0085. *Reopened 2026-12-14 (Amos):* a LEED record is closer to an ADR than to a commit message. The reasons for an edit stay in its commit; a decision that should outlive what it changed (pretests dropped because the project's approach to assessment changed) stays at the current version. So a LEED record may always attach to the top unit, or to a unit that holds the records; settled with question 2.
4. **`ExternalSystem` value.** (a) `Other`; (b) add `LEED`. *Recommendation: (a)* until a second client.
5. **Influence vocabulary.** (a) The codebook's seven verbatim; (b) Armature's own. *Recommendation: (a)*, for corpus comparability. *Revised 2026-12-14:* the seven are confirmed from the paper's Table 5 (§2.2), and its CC BY 4.0 license permits their use with credit. *Moot 2026-12-14:* the record stores no codes (questions 11 and 12).
6. **Ambient front end first.** (a) Raycast + CLI; (b) Tauri tray panel. *Recommendation: (a)*; (b) when a non-Mac user appears.
7. **Write timing for in-flow capture.** (a) Two requests, id minted first; (b) one batch with the note and the design change. *Recommendation:* (b) if the batch route accepts a note whose subject is created in the same batch; otherwise (a). M0 spike settles it.
8. **AI detection default.** (a) Explicit "log that" only; (b) detect and ask once. *Recommendation: (b)*, with (a) as a setting; revisit if Proposed→Accepted < 50%.
9. **Import of "revisited, kept."** (a) Import-report line only; (b) a `DesignNote` saying so. *Recommendation: (b)*, as a note with `Decision-Supersedes` absent and a `Reaffirmed-At` trailer, since a back-dated attestation is impossible (rule 15). *Settled 2026-12-14:* a keep decision, the revisit naming the decision among its subjects (question 18).
10. **MIT involvement.** Aaron Kessler co-created LEED and offered to read the Armature paper for Design SIG fit. *Recommendation:* show him the import and export round trip once it works (M1; under question 17's recommendation, after capture is in daily use). Ask three things: is the codebook's use in Ledger welcome (its license allows it; asking is the courtesy), would the authors code a sample of Ledger's decisions with it for §10's comparison, and would the Design SIG pilot sheet-sync mode (§4.4)? *Decided 2026-12-14 (Amos):* once there is a draft of the LEED record and a basic importer, Amos brings them to Totino and Kessler for their input. The codebook informed the record's shape; the record does not store it. Before the prototype is ready, the demonstration of §14 is what he brings.
11. **Subcodes** (new 2026-12-14). (a) The influences with the *Requirements* and *Experience* subcodes; (b) the seven influences only. *Recommendation: (a).* The paper's Tables 3 and 4 are by subcode, so without them nothing compares, and its coders agreed on the subcodes far better than on the influences (κ 0.94 and 0.87, against 0.42). *Decided 2026-12-14 (Amos):* neither; influences and subcodes are analysis of LEED records, not fields of them. The text holds that information, and a tool may break the text into smaller questions that guide the author to write a better record.
12. **Who applies the codes** (new). (a) The designer at capture only; (b) never at capture: free text then, codes applied in triage, by an agent or by a coder; (c) either, every set of codes recording who applied it. *Recommendation: (c)*, §2.3. (a) makes the data incomparable with the corpus; (b) adds a step to every decision for a code the designer often knows. *Decided 2026-12-14 (Amos):* no codes at capture, or in the record: capture the text now and see whether categories emerge from the data. The paper's own coders found the influences hard to apply, and the codes carry little value for designers.
13. **The type of decision** (new). (a) A `Decision-Type` trailer, *Revision* implied by `Decision-Supersedes`; (b) derived only, from `Decision-Supersedes`. *Recommendation: (a).* (b) cannot tell a revision of a choice never logged, or a *Maintain*, from a new decision. *Reopened 2026-12-14 (Amos):* changes to a LEED record work like changes to any record, in the next commit, though there is a good argument for only adding to it, as with an ADR. A field carrying its state (proposed, accepted, superseded, rejected) may be needed. Settled with question 2.
14. **Who made it** (new). (a) A role in the codebook's terms; (b) a `User`; (c) not recorded. *Recommendation: (a)*, §3.5. (b) puts a person in a field of a design record, which ADR-0021's rule on per-person counts argues against, and the codebook asks only for the role. *Decided 2026-12-14 (Amos):* an optional field for the person responsible for the decision, distinct from whoever was signed in when it was written.
15. **The source-changed queue** (new). (a) In M3 with the other reads; (b) later, once sources recur. *Recommendation: (a).* It follows the influences behind most of the paper's revisions (122 of the 137 influences they cite, against 10 for data); without it the payoff answers one of the least common reasons to revisit. *Decided 2026-12-14 (Amos):* a LEED record is most useful linked to other records, the more the better: it links to other Armature records, a set of references to start, and whatever can be encoded rather than written as free text should be. The queue's form follows from the record's shape.
16. **Curated documents** (new). (a) Imported as agent proposals after M4 (§4.6); (b) out of scope. *Recommendation: (a).* Seven of eighteen projects kept one; a team with such documents is otherwise left out. *Decided 2026-12-14 (Amos):* the person maps the columns of their document to the record's fields; AI-assisted import waits for M4.
17. **The order of the first milestones** (new). (a) Import first, as §13 is written; (b) capture first, M2 before M1, the import's column mapping kept in M0. *Recommendation: (b).* Capture starts the usage clock that M6 and §10 wait for, and Amos, the first user, has no tracker of his own to import; import still comes before the meeting with Kessler (question 10). *Left on the recommendation, 2026-12-14;* with the encoding reopened, a draft of the record and a basic importer come before the meeting (question 10).
18. **How a revisit is recorded** (new 2026-12-14). (a) An `Affirmed` attestation if kept, a superseding decision if changed, a note for why; (b) a review record of its own; (c) a decision of its own, naming the decision revisited among its subjects. *Recommendation: (c)*, how the MIT trackers recorded *Revision* rows. *Decided 2026-12-14 (Amos):* (c), which also lets a decision be revisited more than once (ADR-0093 decision 4).
19. **What starts a revisit** (new). (a) The designer, from a queue; (b) triggers in the tool, opening a revisiting round, the designer able to start one too. *Decided 2026-12-14 (Amos):* (b), §9.1. *Recommendation for the order:* the cycle-end and data-arrived triggers in M3, the others after.

---

## 13. Implementation plan

Milestones in `mossglenn/armature-ledger`, each a pull request with tests against a seeded hub in CI (the MCP plan's pattern).

**M0 · Core and spike.** `ledger-core`: `DecisionDraft`, trailer codec with the codebook's codes and subcodes (round-trip property tests), id minting, the anchoring rules of §3.2 with the fallback behind one function (the `Course` today, the top unit after ADR-0080), spool, writer on `@armature/client`. Spike question 7. *Acceptance:* a draft round-trips through the hub and back to an identical draft; spool survives a hub restart.

**M1 · Import.** CLI `import` with the `leed-suggested` profile and the confirmed column mapping, dry run, anchoring prompts, evidence, revision chains, co-authors and roles, idempotent re-import. Fixtures: the seven trackers of the two papers' figures rebuilt as sheets (the demonstration's samples, §14), and a messy synthetic sheet. *Acceptance:* importing twice changes nothing; a re-sorted sheet re-imports cleanly with `LEED-ID`.

**M2 · Ambient capture.** `ledger decide`, Raycast extension (Decide, Triage), pairing. *Acceptance:* hotkey → Enter → note on the workspace in < 10 s; offline capture flushes on reconnect. **Dogfooding starts here.**

**M3 · Revisit.** Revisiting rounds (§9.1) on the cycle-end and data-arrived triggers, and the guided revisit writing revisit decisions; decision log, why-is-this-like-this, the revisit queues, evidence gap with awaiting-data, carried-out-by; `ledger export --format leed` and `--format codebook`; triage's one question per entry. *Acceptance:* on the seed plus a fixture dataset, writing the dataset opens a round in which a decision about *Distinguish Bias Types* is due; revisited twice, it reads back as two revisits and exports both.

**M4 · AI partner.** `propose_decision` and the `decision-log` prompt in the MCP server's write toolset (coordinated with MCP M4); endorsement in triage. Eval: 10 scripted design conversations, scored on whether the logged evidence is what was actually discussed. *Acceptance:* the eval passes; no write without confirmation in any transcript. Then curated documents (§4.6), on the same drafting.

**M5 · In-flow.** `<DecisionToggle/>` in `ledger-ui`; adopted in CoQui first (built, active), then Quiver when it resumes; `armature://decide` with the desktop program. *Acceptance:* a CoQui revision committed with ⌘D yields a note anchored to the item and a commit with the `Decision:` trailer.

**M6 · Structure.** With ≥ 50 real decisions: draft the `DesignDecision` ADR (§11.3) from the trailer data actually used; a migration that rewrites trailer notes into decisions with `relatesToDecision` back-links. *Acceptance:* ADR proposed with usage statistics as its evidence.

**Stretch.** Transcript mining (§8.3); Telegram/Slack relay into the spool; Google Sheets write-back of `LEED-ID`; tray panel.

**Before M0 · The demonstration** (§14): a page with no hub behind it, for the meeting with Totino and Kessler.

**Order rationale.** As written: import first, because it proves the mapping on real LEED data and is the most direct line to the MIT relationship; ambient second, because it's cheap and starts the usage clock ADR-0010 needs. §12 question 17 recommends swapping the two. Revisit before the AI channel, because without them nothing keeps any channel alive. In-flow last, because it depends on other tools' release cycles, despite being the cheapest at the moment of capture.

---

## 14. The demonstration for Totino and Kessler

*Planned 2026-12-14.* ADR-0093's prototype is not ready to show, and Amos needs something that shows he means to import LEED trackers and build `DesignDecision` on them (§12 question 10). This is that: smaller than the prototype, larger than pictures of it. It shows the record's shape working on the papers' own trackers, and the revisiting the tool is for, with no hub behind it.

### 14.1 What it is

One web page, "From LEED tracker to design decisions: a demonstration", published as a claude.ai artifact, private until Amos shares it. The title says what the page does, not what it is called; Ledger's name appears once, as the tool the page is a first draft of (§12 question 1). It runs in the reader's browser alone: it reads a tracker the reader pastes or opens, keeps nothing between visits, and sends nothing anywhere. The page's frame blocks requests to other hosts, so that is a property of where it runs, not a promise. Totino and Kessler can therefore try a tracker of their own without sending it to anyone. Asking for their trackers as data stays a separate, later question.

It says on every screen what it is: a demonstration of a draft record (ADR-0093, Proposed), dated, with no Armature behind it.

Its source is not in this repository, which keeps import formats and interface code out (`.claude/CLAUDE.md`, What Not To Do). It goes in the Ledger repository (§12 question 1), as that repository's first commit, in `demo/`, local until Amos asks to publish it. Its column mapping and row-to-record functions become `ledger-core`'s in M0, so the page is the first draft of M1's import, not a throwaway.

### 14.2 What a reader does, in order

1. **Pick a tracker.** The seven trackers of §2.1, retyped from the two papers' figures, or the reader's own: rows pasted from a spreadsheet (tab-separated), or a CSV or XLSX file opened. Both papers are CC BY; each sample names its figure and says "retyped, layout as published".
2. **Map the columns.** Each header beside the field it goes to, proposed by matching the headers to the suggested columns and changed with a menu. D and F are marked "answered from the links", E "kept as text for now" (§2.1). A column with no field is kept word for word in `description` under "Imported fields", never dropped. The curated document (2025, Fig. 2) has its own mapping: the highlighted solution is the decision, the problem and that solution's pros and cons its rationale, and the solutions not taken go into `alternatives` with theirs. The reader maps; nothing is guessed by AI (§12 question 16).
3. **See each row as a decision.** A card per row in the record's terms (the decision, why, the source, who was responsible, when) with its JSON beside it, in ADR-0093's shape. What a row lacks is shown, never filled in. Every row lacks `subject`, the anchor a tracker never had.
4. **Anchor it.** A small design to link to: the subjects the tracker names itself (a *Feature* column: "Perusall", "Consistent course structure"), any the reader adds, and the course as the fallback top unit (§3.2). The reader gives each decision a subject; a drawing beside the cards shows each decision's links to its subjects and to what it is based on.
5. **Follow the tracker's own follow-ups.** A row that follows up an earlier one becomes a decision of its own. An Edit/Update row (2024, Fig. 4) builds on its key decision. A filled revisit (2024, Fig. 5) becomes a revisit decision naming the original among its subjects: its sentence from F, its rationale from D, its source from E (ADR-0093 decision 4). The reader says which earlier decision a row follows, and whether it keeps, revises or iterates on it.
6. **Run a revisiting round.** A timeline under the cards stands in for time passing and for the hub's event feed: "the spring term ends", "enrollment data arrives", "the LMS publishes release notes". Each event the reader moves to is a trigger of §9.1 and opens a round listing the decisions it makes due, with the reason for each. The reader revisits one: the decision as written, its earlier revisits and the new data; the three questions (still the right decision? the right source? the right justification?); the evidence picked; keep, revise or iterate; the new sentence. On the teaching assistant training (2024, Fig. 5) this is the decision's second revisit, after the published one, so the chain reads decision, revisit, revisit, and column D says "revisited twice". The later data is a small table of training enrollment by department, invented for the demonstration, marked as sample data wherever it appears, and never attributed to the papers. The page says plainly that in the tool the hub's events open a round, and that here the timeline imitates them.
7. **Export back.** The decisions as rows on the six suggested columns, D to F filled from each decision's latest revisit and every revisit also a row of its own, with a Copy button that copies them tab-separated for pasting into a spreadsheet (the frame refuses downloads). Beside it, what the round trip kept, and what it changed or added (the subject, the links).
8. **Answer a few questions.** The page closes with §14.3's questions, put plainly.

What it shows maps onto the prototype's five points (ADR-0093, Verification): a row becomes a record (steps 2 and 3), the record linked into a design (4), a revision and its revisits (5 and 6), the reads (6), the way back (7). The round (6) goes beyond them: it shows what the tool is for, not only the record.

### 14.3 The questions it asks

ADR-0093's "what would change this record", put to the authors:

- **How we read columns D to F.** Amos reads them as one step: the team comes back to a decision to see whether it was still the right decision, on the right source, with the right justification (D), looks at the data that came in since (E), and says what that led them to change in the next iteration of the learning experience (F), rather than whether the original decision changed anything. Is that how the columns are meant, and how teams use them? The record is built on that reading (ADR-0093 decision 4).
- **Column E.** Written when the decision is made, as the data to collect, or at the revisit, as the data collected, or both? If it is often a plan, should the record hold the plan in a field of its own?
- **What starts a revisit.** When did their teams revisit: at a cycle's end, when data came in, when a stakeholder or the platform changed, on a schedule? Would a tool that opens a round on those events help a team, or intrude on it?
- **Edit/Update rows.** Decisions in their own right, linked to the key decision, or edits whose reasons a commit message holds (§2.1)?
- **Who decided.** The 2025 paper names, as a limitation, not knowing who on a CIF team made a decision. Is a line of text (`responsible`) enough?
- **No codes.** The record keeps the influences in the author's words and stores no codes (ADR-0093 decision 7), leaving coding to analysis as the authors did it. Does that lose anything the codebook needs?
- **What is missing.** A field one of their trackers has that the record lacks, or one it has that they see no use for.
- **The name.** The tool is called Ledger and credits the LEED tracker in its description (§12 question 1). Would they like their names tied to it more closely, or less?

The answers go in a dated note on ADR-0093, as its Verification says.

### 14.4 Build

- One HTML file, plain JavaScript, no build step. SheetJS from cdnjs reads XLSX, the one library; without it, pasting and CSV still work.
- The logic is plain functions (parse, propose a mapping, row to record, the chain's reads, export), tested with `node --test` before they go into the page. The tests: every sample parses to its figure's cells; every sample round-trips to the suggested columns with no source cell lost; a pasted range with quoted line breaks parses; a header the profile does not know is kept in `description`; each timeline event makes the expected decisions due; a decision revisited twice reads back two revisits and exports both.
- Each sample checked cell by cell against its figure before publishing. One look at the published page at a phone's width and a desktop's.
- The sample data of step 6 is written as data, separate from the samples retyped from the figures, and the page labels it wherever it shows.
- Not in it: a hub, saving, codes, AI, accounts or analytics. It is not the prototype: that adds the class to a scratch store on the spike branch (ADR-0093, Verification). The demonstration shows the shape; the prototype tests it against a store.

---

## Sources

- Totino, L. & Kessler, A. (2024). "Why did we do that?" A systematic approach to tracking decisions in the design and iteration of learning experiences. *JAID* 13(2), 277–281. doi:10.59668/1269.15630. CC BY; read whole 2026-12-14. Its Fig. 2 is the suggested columns of §2.1, Figs. 3 to 6 four of the seven trackers.
- Totino, L. & Kessler, A. (2025). Exploring learning engineering design decision tracking: Emergent themes from practitioners' work. *TechTrends* 69(4), 816–831. doi:10.1007/s11528-025-01076-y. Open access under CC BY 4.0; read whole for the revision of 2026-12-14. Its Table 5 is the codebook of §2.2, Tables 2 to 4 the baselines of §10.
- Dalsgaard, P. & Halskov, K. (2012). Reflective design documentation. *DIS 2012*, 428–437. doi:10.1145/2317956.2318020 (as the paper cites it, §5.4)
- Shaffer, D. W. (2006). Epistemic frames for epistemic games. *Computers and Education* 46(3), 223–234. doi:10.1016/j.compedu.2005.11.003 (as the paper cites it, §5.4)
- Kessler, A., Kurzweil, D., Craig, S., Goodell, J. & Greenwald, S. (2022). Learning engineering is a process. In Goodell & Kolodner (Eds.), *Learning engineering toolkit*, 29–45. Routledge. (The LEP, as the paper cites it)
- Totino, Kessler & Fruchtman (2024). LEED tracker, ICICLE 2024 exploration session. *Corrected 2026-12-14:* the suggested columns appear as a figure in Totino & Kessler (2024) and the ICICLE book; there is no downloadable template.
- Ali, Lis et al. (2024). Using the LEED tracker in a pK-12 context. *ICICLE 2024 Proceedings*.
- Armature repository: ADR-0003, 0010, 0012, 0021, 0025, 0028, 0056, 0065, 0067, 0068, 0080, 0085; `docs/schema-guide.md`; `docs/mcp-server-plan.md`; `docs/desktop-program-plan.md`; `docs/demo-coverage.md`; `docs/research/learning-data-standards-precedents.md`; `docs/research/adr-candidates.md`.
