# Review of ADR-0093 and the Ledger plan, 15 December 2026

> **Status (2026-12-15): a review, kept as written.** It decides nothing, and neither ADR-0093 nor `docs/ledger-plan.md` was edited. It was made at Amos's request by Claude, which also drafted both documents on 14 December, so one of the four readers was told to read the plan as a skeptic would. The review's own identifiers (R1-01 to R4-12 for the readers' findings, L-01 to L-17 for the lead's) are the names to cite its findings by. Every choice in it is a suggestion with a recommendation; the decisions are Amos's (§7).
>
> **Correction (2026-12-15, the reviewer's).** §5.1 says "Most decisions concern things Armature has no record of". Neither paper counts what its decisions were about. The 2024 paper says a tracker holds decisions "of varying 'grain size' from overall strategy to specific content choices", and of Figure 5 that it recorded "decisions about the enrollment strategy for the optional training and decisions about the actual training experience". So the supported statement is *some*, of a share the source does not give. L-12's suggestion does not depend on the share.
>
> **Since this review, 2026-12-15 (later; Amos, in conversation).** The record changes shape, and several of §7's questions are settled otherwise than recommended. ADR-0093 was revised the same day to what follows, and `docs/ledger-plan.md` rewritten on it.
> - **A decision log.** A new class, `DecisionLog`, whose purpose is to hold a project's decisions; the 2024 paper's own word ("maintain a log of such decisions"). Every decision names its log (required). The log has no parent, an optional `subject` (the designs it is about), and is not preset on an instance: a tool finds its log by listing. A log is created on `main`, when Ledger is set up, by someone with the authority to write there, and who may create one is to be limited (suggested: a rule that a log lives on `main`, as constraints 21 and 23 have for grants and check requirements; ADR-0088's table then keeps it to a maintainer). No `Project` class for now. Combining several logs into one is a feature to remember, not to build. This replaces the anchoring of L-12 and decision 5's refusal, and removes R3-10 and the fourth set of R1-10.
> - **The decision's links.** `subject` and `fragmentId` are optional. `revisits` and `supersedes` are two independent sets of decisions, one about the process and one about what is current; a decision that reviews and replaces another names it in both. `resultedIn`, a set of records created or changed because of the decision, replaces "carried out by" (L-04) and answers keep against iterate in the source's terms (question 1, L-03): a revisit resulted in iteration when it names what changed. Records only; `asOf` is the one commit a decision names.
> - **Accepted as recommended:** `evidenceNeeded` (question 2), `asOf` (6), `decidedOn` (7), `responsible` as a role and refused as a list filter (8).
> - **No stored state** for proposed or accepted, current or replaced, or revisited. A hub read returns a decision's standing computed at a ref (question 5, as a hub read from the start; its three rules for endorsements, question 4, wait for the AI-partner milestone).
> - **The plan.** The demonstration's code lives in a repository of its own. No first project need be chosen (question 12, first half); the second half, where a team's log lives, is answered by the log's creation on `main`.
> - **Accepted as recommended, later still:** Share as a third job, ahead of Revisit (question 9); a hub from the spike branch during the pause, and the class on `main` after the authors have seen the demonstration and before the breaking release (10); the demonstration as one worked example, by paste and comma-separated values only (11); a revisiting round started by a date the team sets or by a person; one revisit record a decision by default; `resultedIn` filled by the tool where a decision is saved with its change; an import into a log the person picks; re-import and sheet sync cut until a team asks.
>
> **Landed, 2026-12-15 (the other documents).** The documents that still described Ledger or a decision as they stood before 14 and 15 December (§6, and the plan's §11 item 7) were brought up to the revised record: `README.md`, `.claude/PROJECT_CONTEXT.md`, `docs/development-plan.md`, `docs/how-armature-works.md` and `docs/demo-coverage.md`, where Ledger's column, rows and section were redrawn and the totals recounted. The three research snapshots that proposed parts of it carry a dated line in their banners, and ADR-0076, ADR-0083 and ADR-0086 a dated note each. Left for later: the notes ADR-0093 owes ADR-0010, ADR-0012, ADR-0085 and the others it names, on its acceptance; `DesignNote`'s documentation in `schema/schema.json`, when the class is built.

**Review date:** 2026-12-15
**Reviewed revision:** `a05b073` on `main`
**Scope:** `schema/docs/adr/0093-design-decision.md` (Proposed) and `docs/ledger-plan.md`, read against the two papers the Learning Engineering Evidence and Decision (LEED) tracker comes from, the conversation of 14 December in which both documents were written, the Architecture Decision Records (ADRs) that ADR-0093 touches, `schema/schema.json`, the hub's code, and the plans of the tools beside Ledger
**Asked for:** a review of every decision in ADR-0093 and how it relates to other ADRs, suggested changes to it, and a suggested revised Ledger plan, all reasoned from the latest understanding of the tracker; with the process on record

## Result in brief

1. **The direction holds.** A decision as a record of its own, text and not codes, no stored status, a revisit as a decision of its own, the name Ledger: no reader found a reason to reverse anything Amos decided on 14 December. What follows is about making those decisions work as written.
2. **ADR-0093 is not ready to demonstrate or to accept as drafted.** Four of its reads do not give the answer it says they give. *Superseded* does not ask whether the superseding decision was itself accepted, so an agent's unendorsed proposal replaces a person's decision the moment it is written (R1-01, R3-12). *Carried out by* rests on a commit trailer that a merge drops (R1-02, R2-01). A revisit that keeps a decision and one that leads to something new are the same record, so column F of the only filled example in the source would export as "no" (R1-09, R3-01, R4-01). And `decidedAt` refuses every date the source's figures show (R3-02).
3. **Three remnants of the earlier misreading are still in the record.** "Carried out by" answers a question the tracker does not ask (L-04). The three questions of a revisit are presented as the tracker's and are Amos's reading (L-01). The five *Maintain* rows are cited as revisits that kept a decision, which is not what the codebook's word means (L-01).
4. **One thing the tracker asks for has no field.** When a team writes a decision down, the tracker prompts it to say what evidence it will need to know whether the decision worked. Both papers name that prompt, the plan's "data arrived" trigger depends on it, and the record holds it only "in the decision's text" (L-02).
5. **The Ledger plan is two plans in one file.** Sections 2.1, 4.1, 4.3, 5.1, 5.2, 9.1, 12 and 14 follow the decisions of 14 December. Sections 2.2, 2.3, 3.1, 3.3 to 3.6, 4.6, 5.3, 9's table, 11 and most of 13 still describe the encoding Amos declined, and a builder who followed them would build it (R4-02, R1-07). It needs a rewrite on the class, not another revision note.
6. **The plan leaves out the tracker's third benefit.** The 2024 paper gives the tracker three: decisions become concrete, decisions become entry points to iteration, and the record guides conversations with stakeholders. The plan's three jobs are capture, revisit and import. Nothing in it is about showing the tracker to anyone (L-11).
7. **Revisiting rounds lean on mechanisms that do not deliver them.** A workspace hub's event feed covers only its local store, a merge into `main` is not the end of a cycle, and nothing names the process that would watch (R2-02, R2-03, R4-05, R4-10). What is due for a revisit is a plain read at the head of a branch; the feed adds only timeliness.
8. **Nothing says what Ledger builds against.** The class is not in the schema, Armature's own development waits for TerminusDB 12.1.0, and the plan's only stated fallback is the declined encoding (R4-02, L-14).
9. **"Additive" understates the change to Armature.** The class is additive to the schema. It is not free elsewhere: the trace read, the Design Graph, Lint, the export, the list route, the deployment guide and the breaking release's migration each need something (R3-03, R3-05, R3-06, R4-08, R1-10).
10. **Twelve decisions wait on Amos** (§7), each with a recommendation. The first three shape the demonstration, so they come before it is built.

## 1. How it was done

**Read first, in the order asked.** ADR-0093 whole, then `docs/ledger-plan.md` whole (82 KB, sections 0 to 14).

**Then the record of how they came to be.** `.claude/SESSION.md` (items 39 and 61), the 14 December evening entry of `.claude/HISTORY.md`, the commits `efbd819` to `4b58f48`, and the previous session's conversation, extracted from its transcript and read from the first mention of Ledger to its end. The conversation is where Amos's decisions are in his own words, and where the earlier readings of the tracker can be seen being corrected.

**Then the source.** Both papers were read whole, with every figure looked at as an image, since the figures are the only examples of a tracker in print: Totino & Kessler (2024), pages 277 to 281, and Totino & Kessler (2025), sixteen pages. Each quotation and number that ADR-0093 or the plan takes from them was checked against the text. §2 is what that reading found.

**Then four readers, in parallel, against one written brief,** each over whole files and a disjoint question:

| Reader | Question | Read against |
|---|---|---|
| 1 | Records about records: states, supersession, removal, `asOf`, attestation | ADR-0010, 0012, 0017, 0020, 0028, 0056, 0057, 0083 to 0086, the schema |
| 2 | Identity, history and events: who wrote it, trailers, merges, the feed, workspaces | ADR-0025, 0032, 0065, 0067, 0068, 0070, 0072, 0087 to 0089, the hub's code |
| 3 | Structure, reads and export: types, the generator, trace, impact, paths, the graph view, export | ADR-0024, 0027, 0031, 0074, 0080, 0084, 0091, the generator, the routes |
| 4 | The plan against its neighbors, as a skeptic: is each section current, can it be built, what should be cut | the plan, the plans of the Model Context Protocol (MCP) server, Lint, the A4L bridge, the desktop program, demo coverage |

Their 49 findings are listed in Appendix A. The readers' reports themselves are not in the repository.

**Then the lead's checks.** Every finding a reader marked high (15) was checked against the code or the record it cites, and all held. The passages read for that: `app/lib/api/routes/branches.ts` (the merge commit's message), `write.ts` and `identity.ts` (who `createdBy` is), `events.ts` and `workspace/merged.ts` (what the feed says), `trailers.ts`, `routes/intelligence.ts` (the trace's hand-written class list), `routes/documents.ts` (the person guard), `intelligence/graph.ts`, `app/lib/graph/stages.ts`, `scripts/generate-types.js`, `docs/deployment.md`, and ADR-0028, 0057, 0083, 0084 and 0085 at the lines cited. Medium and low findings are as the readers reported them, each with a file and a line.

**What was run.** One check: reader 3 ran `z.iso.datetime()` against the installed zod 4.3.6, which refuses an offset, a bare date and a year with a month. No test suite, no platform check and nothing against a store.

**Limits.** The reviewer drafted what it reviewed. The papers are two, by the same two authors, about one institution; where this review says "the source" it means those two papers and nothing wider. No one who keeps a LEED tracker has read any of this.

## 2. The tracker, as understood now

Everything below was checked against the papers on 15 December. Three kinds of statement are kept apart, because the two documents under review mix them.

### 2.1 The source's own words

**There is no template.** The 2024 paper's Figure 2 suggests six columns in two groups, and says of the form that it "is purposefully low-tech, low-overhead, and shareable to encourage the habit of continually returning to it and consistently using it." Every team in the figures used its own layout.

| Column | Heading | Written |
|---|---|---|
| A | Design Decision | when deciding: "Decisions that get enacted in a design are recorded" |
| B | Influence or Source of Decision | when deciding |
| C | Justification | when deciding |
| D | Revisited Decision? | at a revisit |
| E | Source (i.e., data collected) | at a revisit, and as a plan when deciding (below) |
| F | Resulted in Iteration? | at a revisit |

**Column E faces both ways.** Of deciding, the 2024 paper says that with a justification written down "it is easier to know what further evidence needs to be collected from the implementation to understand whether the solution is effective for learning (Figure 2, Column E)." Of revisiting, it says teams "revisit the tracker on an ongoing basis as teams examine what worked and has not worked in a design (Figure 2, Column D), refer back to why a design element was implemented in the first place (Figure 2, Column C), and iterate while keeping the learners' needs at the forefront (Figure 2, Column F)."

**One example shows a revisit** (2024, Figure 5):

| A | B | C | D | E | F |
|---|---|---|---|---|---|
| Send a 2nd round of communication to 'target' departments | Enrollment strategy | To increase enrollment from departments with high numbers of TAs and that are likely to engage with the training | Yes - prep for 2nd round of enrollment strategy implementation | System data that tells us when TAs are assigned for a term, filterable by department | Now start pulling TA assignment data before, during, and after semester to watch for dept trends |

Three things in it matter for the record. Column D holds the occasion of the revisit, not only "yes". Column F is a sentence saying what happens next, and it reads as a new decision. And the decision is about how a program is run (an enrollment strategy), not about course content.

**Three benefits** (2024): decisions and their justifications become concrete; decisions become entry points to iteration, supported by new evidence; explicit evidence and reasoning guide conversations with stakeholders. The same paper: "LEED tracking helps teams recall the foundations and intended functions of prior decisions before further changes are made to the implementation."

**Three prompts** (2025): the format is "a reminder to continuously consider key elements inherent to LE, such as centering the learner experience, instrumenting to collect data, and revisiting previously-made decisions in order to iterate."

**What the corpus showed** (2025): 283 decisions in 18 projects; 211 coded *New*, 67 *Revision*, 5 *Maintain*. *Maintain* is "Keeping a decision made prior to the current design project"; *Revision* is "Change to something previously decided; change to existing things". 57 of the 67 revisions came from three of the four internal projects, and 10 from three Canvas Innovation Fund (CIF) projects. 14 of the 27 decisions coded *Data* cited a data link; 8 of the 67 revisions did. The two authors agreed moderately on influences (κ = 0.42). The codes were applied afterwards by the authors, not by the people who kept the trackers.

**What the authors say is not yet known** (2025): "exploration of revisited decisions (by whom, for what reasons)"; how the CIF trackers were revisited after first implementation; whether enacted decisions "result in effective design outcomes"; how to scaffold novices; how to capture situated factors for analysis across institutions. Also: "there is no guarantee a practitioner will remain dedicated to using it", and "LEED is a practitioner-first tool".

**The other layouts in print.** 2024 Figure 3 (Design Decision · Justification, the justification beginning with an underlined kind such as "Related learning design principle/heuristic:" or "Constraint of the technology:"). 2024 Figure 4 (Key Decision or Edit/Update? · Description · Date of Decision or Edit/Update · Source · Justification; dates "Aug 2023", "Sept 2023"). 2024 Figure 6 (Feature · Influence(s) · Justification). 2025 Figure 2, a curated document (Problem · Potential solution · Pros · Cons, "Highlighted is implemented"). 2025 Figure 3 (Feature · Decision by Course Team · Justification · Learner Feedback · Date of change · Change in Rerun). 2025 Figure 4 (Key Decision or Edit/Update? · Description · When (starting with most recent) · Source · Justification; "January 2022"). Ten decisions in all across the seven figures.

### 2.2 Amos's reading, not the source's

**The three questions of a revisit:** was it the right decision, on the right source, for the right justification? They are a good reading of columns A to C looked at again, and the papers do not state them. The plan attributes them to Amos. ADR-0093 decision 4 writes them into its account of the tracker ("asks whether it was the right decision, on the right source, for the right reason").

### 2.3 Claude's terms, not the source's

**"Keep, revise, iterate"** as three outcomes of a revisit. The source has a column asking whether a revisit resulted in iteration, answered in a sentence.

**Column F "as a read"**, and the whole of "carried out by". The source has no column for whether a decision was carried out. Column A already records "decisions that get enacted".

### 2.4 How the plan got here

Five turns, as the plan's status line, its §0 and the history entry record them:

1. **An importer, then a tracker.** The plan began as the LEED importer of `docs/demo-coverage.md` with capture added. Ledger is now a tracker, and import is a way in.
2. **A template, then a practice.** The first draft cited the 2025 paper from notes and worked from seven columns with a date. There is no template; the figure suggests six columns, without a date, and each team's layout differs.
3. **Codes as data, then codes as analysis.** The revision of 14 December first adopted the paper's whole codebook. The codes were the researchers', applied afterwards; Amos left them out of the record.
4. **A note with trailers, then a class.** A decision was a `DesignNote` with trailers in its text; Amos chose a record of its own.
5. **An endorsement and some commits, then a revisit.** Columns D to F were read as "reaffirmed" plus "resulted in change"; Amos corrected that to one step, which ends in a decision.

Each turn was corrected at the top of the document it was found in, and less thoroughly further down. Most findings in this review are places where an earlier reading is still standing.

## 3. Findings on ADR-0093, decision by decision

### Status and Context

- **The source check (L-01).** Three statements go beyond the papers. Decision 4 gives the three questions as the tracker's (§2.2). §Alternatives says the MIT trackers recorded a revisit as a row, citing "67 rows as *Revision* and 5 as *Maintain*"; a *Maintain* row keeps a decision from before the project and is not a revisit of one made in it. And the Context says "A revision is recorded against the decision it revises"; the figures show one layout where the change sits on the decision's own row (2025 Figure 3) and one where a revision is a row of its own with nothing naming an earlier row (2025 Figure 4). The choice of a revisit as a decision does not rest on any of the three, so each can be corrected without reopening it.
- **The two-client claim is weak as written (R4-06).** Decision 1 names the MCP server's `propose_decision` as the second client. No such tool is in `armature-mcp`, whose write tools are `start_proposal_branch`, `propose_note` and `propose_finding`, and whose milestone for proposals is built without it. Reader 4 judged the A4L bridge's refinement step a better second client. The claim becomes true when `propose_decision` is in that tool's plan; the ADR should say which it is relying on.
- **ADR-0067 decision 10 is cited for more than it says (R2-05).** It holds that an agent, as the credential itself, never writes on a remote hub. An agent acting for a person, with the person's credential, may write a remote branch directly. The sentence "its writes reach a remote only through a person's workspace" is not the rule; ADR-0088's table is the place to cite.

### Decision 1: a class of its own

Holds. `ArmatureDocument` inherits `DesignRecord`, so a decision can be another decision's `subject`, an issue's `addressedBy` and a note's `subject`, as the record says.

- **The line between a note and a decision is not drawn (R1-12, L-09).** The schema's documentation of `DesignNote` says it "Captures design decisions that fall outside the predefined rationale fields", and ADR-0020 says the same. Once both classes exist a tool author needs the rule. Suggested: a note is a remark about a record (context, a caution, an explanation); a decision is a choice someone is responsible for, with a reason, that can be revisited and replaced. `DesignNote`'s documentation changes with the class, and ADR-0012 and ADR-0020 take a dated note. Existing notes are not converted.
- **The ADR writes as if the breaking release were built (R1-10).** It names `DesignIssue` and "its design's top unit (ADR-0080)". Today those are `DesignFinding` and `Course`. The record should say which names it is built on (§3, decision 9).

### Decision 2: its fields

- **`decidedAt` refuses the source's dates (R3-02, L-08).** `xsd:dateTime` becomes `z.iso.datetime()` (`scripts/generate-types.js:570`), which accepts only a full time in UTC. The source shows "Aug 2023", "Sept 2023" and "January 2022". Options:

  | Option | For | Against |
  |---|---|---|
  | (a) `xsd:date` | Mapped already (`LearningDataset.administrationDate`); sorts | A month becomes its first day, a date nobody wrote |
  | (b) `xsd:gYearMonth` | Says exactly a month | Not mapped by the generator; loses the day where one is known; needs a platform check |
  | (c) Text in a checked form: `YYYY`, `YYYY-MM` or `YYYY-MM-DD` | Holds what was written at the precision it was written; sorts as text | One more rule in the invariants engine (as constraint 18 checks a hash's form) |

  **Recommended: (c)**, with (a) the fallback if a rule for a date seems too much. Either way the field should not be called `decidedAt`: `MergeRequest.decidedAt` is a time the hub writes. Suggested name: `decidedOn`.
- **The measurement plan has no field (L-02).** §2.1: the tracker prompts a team, when deciding, to say what evidence it will need. 13 of the 27 *Data* decisions in the corpus cited no data. ADR-0093 leaves the plan "in the decision's text", which no read can find, and the Ledger plan's "data arrived" trigger needs to know what a decision was waiting for. Suggested: one optional text field. The name `evidenceNeeded` is Claude's, from the source's "what further evidence needs to be collected"; `evidencePlan` and `toCollect` were considered. For: it is one of the tracker's three prompts, it costs one line at capture, and it gives the revisit something to check against. Against: one more field on a record meant to stay small, and it may be that teams write column E only at the revisit; that is a question for the authors (§5.10). **Recommended: add it**, optional.
- **`subject` is a fourth set with a minimum (R1-10).** On TerminusDB 12.0.7 no migration runs while a `Set` has a minimum and no maximum (check AY4). `LearningActivity.targets`, `DesignNote.subject` and `DesignFinding.subject` are the three the breaking release's sequence handles (ADR-0084). If the class is built first, ADR-0084 takes a note adding a fourth.
- **A decision can name itself (R3-13).** Nothing refuses a decision in its own `subject` or `basedOn`. Suggested: one rule beside the cycle rule.
- **`basedOn` and `addressedBy` can say the same thing from two ends (R1-08).** A decision made because of an issue names it in `basedOn`. An issue answered by a decision names it in `addressedBy` (ADR-0083). The two are different claims (what it rests on; what resolved it) and both may be true. The record should say that "what answered this issue?" is read from `addressedBy` alone, so no tool infers an answer from `basedOn`.
- **`responsible` invites a name, and the list route will filter on it (R3-08, L-17).** The guard that refuses listing design records by person tests only for a `User` reference (`app/lib/api/routes/documents.ts:86`), so `?responsible=<name>` lists a named person's decisions, against what ADR-0021 is for. Suggested: the hub refuses a filter on this field, and Ledger's form asks for a role ("the course instructor"), which is also what the paper's question "by whom" needs.
- **Long labels (R3-06).** The Design Graph shows a label on one line and truncates it; the seed's labels average 34 characters and the source's decisions run to 56 and more. No change to the field; the graph's entry for the class (decision 9) is where it is handled.
- **Provenance and result share one field (R3-01).** `ExternalRef` has `system`, `identifier` and `label`, and nothing that says what a reference is for. An imported decision carries a reference to the tracker row it came from; decision 4 reads any reference as "what was changed outside the graph". So every imported decision reads as carried out. This goes away if "carried out" goes (decision 4, below).

### Decision 3: no status field

The choice holds: every state here is a fact that another record already holds. The definitions do not.

- **Superseded does not ask who is superseding (R1-01, R3-12).** As written, a decision is *Superseded* when "named in the `supersedes` of a later decision". An agent's proposal that names a person's decision makes it superseded at once, endorsed or not, and stays so if the proposal is declined. The four states also overlap: a declined proposal that was itself named by another is two things.
- **"Written by an agent" rests on a convention the record does not state (R2-04).** `createdBy` is the agent only when the tool sends `Armature-Agent` (`identity.ts:241-259`). A tool launched or paired from the desktop program holds the person's credential and writes as the person unless it chooses otherwise. And `createdBy` is kept on replace (`write.ts:323-333`), so a person who edits a proposal does not become its author.
- **Endorsements go stale on any edit (R1-03).** Attestation staleness is strict over the whole subject. The record's own §Alternatives expects triage to add `subject`, `basedOn` and `alternatives` after capture. Each such edit makes an endorsement `Stale`, and the record does not say whether a stale endorsement still accepts. Nor does it say what a `Declined` attestation on a person's own decision means.
- **An agent's decision merged without an endorsement is proposed for good (R4-07).** The MCP server's plan: "A proposal reaches `main` when a person merges the branch"; the endorsement is optional there.
- **"Later" and "on the same branch" are not defined (R1-13),** and are not needed: `supersedes` gives the direction, and every read is at a ref.
- **Removing the middle of a chain brings the first decision back (R1 trace).** With Z superseding Y superseding X, removing Y as a correction rewrites Z's `supersedes` to empty, and X is in force again beside Z.
- **Standing cannot be read from a pseudonymous export (R3-07).** The profile replaces `externalId` with a token, so whether an author is an agent is lost, and the export carries no history.

**Suggested definitions (L-05).** A decision has exactly one standing at a ref, found in this order:

| Step | Question | Standing |
|---|---|---|
| 1 | Is its author (`createdBy`) a registered agent? If not, it is *accepted*; go to step 3 | |
| 2 | A proposal. Has a person affirmed it by a claimless attestation? If so it is *accepted*; go to step 3. Otherwise, has a person declined it? | **Declined** if so, **Proposed** if not |
| 3 | Is it named in the `supersedes` of a decision that is itself accepted, at this ref? | **Superseded** if so, **In force** if not |

With these beside them:

- A tool a person types into sends no `Armature-Agent`. A tool that writes what a model composed sends it. That sentence is what "written by an agent" means, and it belongs in the record.
- A stale endorsement counts, and the read says it is stale ("accepted; changed since it was endorsed"). The alternative, that only a current endorsement accepts, would un-accept a proposal each time triage adds a link.
- If one person affirms a proposal and another declines it, it is accepted and the dissent is listed. A `Declined` on a person's own decision is likewise dissent on record and changes no standing; a person's decision ends by being superseded, or by removal as a correction.
- A proposal's `supersedes` says what it would replace. It replaces nothing until accepted.
- A merge is not an acceptance. A decision by an agent that reaches `main` unendorsed stays *Proposed*, and a Lint rule can report it so an instance can require the check before a merge (ADR-0070). The alternative, that a maintainer's merge accepts everything it brings in, is simpler to explain and would make the endorsement (the way the development plan settled for every agent proposal) decorative.
- The removal plan (ADR-0085) reports, in its dry run, any decision that would return to force. The hub does not re-point Z at X: nobody wrote that Z replaces X.

**One place for the reads (L-06).** The record's Verification leaves these reads "to the tools that need them (Ledger, the MCP server) until a second tool asks for one in the hub". Four programs need the same answer on the first day: Ledger, the MCP server (which decisions may an AI partner treat as in force?), Lint (the rule above) and the viewer. Reader 4 found no precedent for leaving a derived state to each client, and the nearest case went badly (Quiver's base, GitHub issue #169). Suggested: the rules above are written once as a pure module with test vectors. It runs first in the demonstration page, which has no hub; then in Ledger's core; and it becomes a hub read when Armature's development resumes, with the vectors as its contract tests. That passes the two-client test (Development Principle 6) without waiting for it to fail.

### Decision 4: a revisit is a decision

The choice of 14 December holds, and its best consequence is the one Amos named: a decision can be revisited more than once. Three things in the decision's text do not hold.

**Keep and iterate are the same record (R1-09, R3-01, R4-01, L-03).** Both name the decision looked at in `subject` and supersede nothing. The record tells them apart by "carried out", which fails for the reasons below, so Figure 5's column F ("Now start pulling TA assignment data...") would export as "no". Options:

| Option | For | Against |
|---|---|---|
| (a) Column F is the revisit's `label`, always. The one outcome the record's shape states is revision (`supersedes`). "Keep" and "iterate" are not states | It is what the source has: a sentence in a cell. Nothing new stored. Figure 5 exports as printed | A count of "revisits that led to iteration" reads text |
| (b) The same, and a tool may also report that a revisit *concerns something else too* when its `subject` names a record beside the decision | A count without a field, true of Figure 5 once the new step is anchored to the project | Holds only if no tool anchors a plain keep to the project unit; a convention every tool must follow |
| (c) A stored outcome on the revisit (kept, revised, led to a change) | Countable, and it is the practitioner's own answer to column F, not a coder's, so it is not a derived value | A category on a record Amos chose to keep free of them; redundant with `supersedes` for one of its three values |
| (d) Two records when something new follows: the revisit, and a new decision that names the revisit in `basedOn` | Each record says one thing | Two records for one row, which is what choosing a revisit-as-decision avoided |

**Recommended: (a), with (b) as a convention Ledger follows** (its guided revisit asks "does anything change?", and what changes is named beside the decision), and (c) kept as the next step if the authors say the yes or no in column F matters to them as data. That is ADR-0010's path: text first, a field beside it when use shows the need.

**"Carried out by" should go (L-04; R1-02, R2-01, R2-10, R3-01).**
- It came from the reading Amos corrected. Before the correction, column F was "resulted in change", read from commits. After it, column F is what the revisit decided. The tracker has no column asking whether a decision was carried out.
- It cannot be read where it matters. A merge commit has one parent and its message is the request's message and the hub's trailers (`routes/branches.ts:526-527`); a `Decision:` trailer on a branch commit is not in `main`'s history, and no read finds commits by trailer.
- A trailer is a caller's claim that nothing checks.

  What replaces it is already in the record. A decision made with the change it decides is written in the same commit as the change, with the changed record in its `subject`. Amos's idea, that a tool updating an attachment could prompt a decision, fits this exactly: the tool offers to record a decision in the commit that carries the new `contentHash`. And "changed since" (below) shows what happened to a decision's subjects afterward, without claiming the decision caused it. Amos's answer 3 stands: where a change was made outside the graph, the decision can carry a reference to it. It is where the result can be found, not a status. If this is accepted, the note the record owes ADR-0025 is no longer owed.

**"Changed since" has no anchor (R1-04, R1-11, R2-09, R3-04, R3-14, L-07).** The record compares a decision's time with later edits, and the plan compares a metric's `asOf`, a commit, with `decidedAt`, a date someone typed, possibly from years before the import. Suggested: the decision carries `asOf` under the rule a finding has (filled by the hub from the head on create, kept on replace, a subject written in the same request allowed). ADR-0057 puts `asOf` on "records that refer to a state", and a decision is made about a design as it stood. It gives three reads an exact anchor that a push rewrites and a merge keeps readable: what a decision concerns has changed since; data about it has arrived since; and which version of a decision a revisit looked at. For: no read has to search the log for the commit that created a decision. Against: one more hub-filled field, a note on ADR-0057 (which says it is not added to artifacts beyond those it names), and constraint 13 grows. For an imported decision it is the commit of the import, which is honest: the state of the graph when the decision entered it. **Recommended: add it.**

**The path read already answers the revisit columns (R3-14).** Revisits of a decision are `<DesignDecision.subject`, and a chain is `(>supersedes){1,10}` (ADR-0074). The record can cite the read and need not describe one of its own. A decision that supersedes another counts as a revisit of it whether or not its `subject` names it, so a tool writes one link, not two.

**An imported revisit has no justification (L-10).** `rationale` is required. Columns D to F hold an occasion, a source and what happens next, and no "why". The record should say where an importer finds the revisit's `rationale`: suggested, column D's text beyond "yes" (in Figure 5, "prep for 2nd round of enrollment strategy implementation"), and where there is none the importer asks the person before saving. It should also say that the occasion of a revisit lives in `rationale`.

### Decision 5: what a removal does

Holds, with wording.

- **It is an amendment, not a reading (R1-06).** ADR-0085 says a record ended by decision "keeps a state of its own class". A design decision has no state of its own class; what became of it is said by other records. That is an exception to ADR-0085's sentence, and the note should say so, and name the reason a refusal gives as ADR-0085 names its others.
- **The dry run reports decisions that return to force** (decision 3, above).
- **Anchoring "to its design's top unit" is not one thing (R3-10).** Under ADR-0080 a workspace can hold more than one top unit. Suggested wording: the unit the person chose for the log.

### Decision 6: one rule

- **The number may collide (R3-13).** ADR-0077 and ADR-0080 take constraint numbers when built. Suggested: the number is assigned at build, as 25 and 26 are held for ADR-0071.
- **Two cases have no test (R3-13):** a cycle formed by a merge of two branches each valid alone, and one formed inside a single batch.
- **ADR-0091 is not cited,** though it is the principle that puts this rule in the engine.

### Decision 7: no codes and no categories

Holds, and the source supports it more strongly than the record says: the codes were applied afterwards, by the authors, who agreed moderately. One thing to watch for later: in 2024 Figure 3 the practitioners themselves begin a justification with its kind ("Constraint of the technology:"). If Ledger's own records show the same habit, that is the evidence ADR-0010's path asks for before a field is added.

### Decision 8: a note about a decision names it

Holds.

### Decision 9: additive

True of the schema. The record's "To build" list and its Consequences understate the rest.

| Where | What the class needs | Finding |
|---|---|---|
| The trace read | `TRACEABLE` and the annotation loop (`DesignNote`, `DesignFinding`) are written by hand (`routes/intelligence.ts:484-487`, `:650`); a decision appears in no trace until both change. Impact and the path read are generic and follow it at once. The record's "followed by reads such as trace and impact" is half right | R3-03 |
| The Design Graph | An entry in `STAGES`, a glyph, `docs/visual-language.md`; without an entry a decision is drawn in the Evidence column | R3-06 |
| Updating an instance | A branch made before the schema update cannot take in `main` once `main` holds a decision (`docs/deployment.md`, the same paragraph as the last two updates). The guide gains a step and the update a rehearsal (Workflow rule 5) | R3-05 |
| Lint | `orphan.unreferenced` treats notes, findings and attestations as commentary; a decision needs the same, or every anchored unit stops being an orphan and every unanchored decision becomes one | R4-08 |
| The breaking release | A fourth `Set` with a minimum in ADR-0084's sequence; the renames (`Course`, `Module` and `Lesson` to `Unit`, `DesignFinding` to `DesignIssue`) change what a decision's `subject` names | R1-10 |
| Export | An entry in `slices.json` where a study's slice should carry decisions; whether an author is an agent, kept in the pseudonymous profile (a note on ADR-0031) | R3-07, R3-13 |
| The list route | A refusal for `responsible` | R3-08 |
| The record's own list | `.claude/CLAUDE.md` (the types table and the constraint), `REVISIONS` in `version.ts`, the schema comments on `DesignNote` and `DesignRecord`, notes on ADR-0020, 0027, 0028, 0031, 0057, 0083, 0084 and 0086 | R1-10, R3-13 |

**When to build it (L-14)** is §5.9.

### The prototype (Verification)

The order is right: a demonstration, then a spike. Two things to change. The demonstration should not be built until the first three decisions of §7 are made, since each changes what it shows. And "what would change this record" should name the questions this review adds: whether column E is written when deciding; whether column F's yes or no is wanted as data; what teams write in column D.

## 4. ADR-0093 as it would read

A summary of the suggestions above, as one picture. Nothing here is in the record.

**Fields.** Changed rows are marked.

| Field | Type | Holds | Change |
|---|---|---|---|
| `label` | text (inherited) | The decision, in a sentence (column A); for a revisit, what was decided, which is what column F shows | wording |
| `rationale` | text, required | Why (column C); for a revisit, the occasion and what the review found | wording |
| `subject` | `Set<DesignRecord>`, at least one | What it concerns; a decision looked at again, for a revisit | not itself |
| `basedOn` | `Set<DesignRecord>` | The records it rests on | not itself |
| `source` | optional text | What it rests on that is no record (column B, and column E at a revisit) | |
| `evidenceNeeded` | optional text | What to collect to know whether it worked (column E, when deciding) | **new** |
| `alternatives` | optional text | What else was considered | |
| `decidedOn` | optional, a year, a month or a day | When it was decided, at the precision known | **replaces `decidedAt`** |
| `responsible` | optional text | Who is responsible, as a role | no list filter |
| `supersedes` | `Set<DesignDecision>` | The decisions it replaces | |
| `asOf` | commit, filled by the hub | The state of the design it was made against | **new** |

**Standing:** the three steps of §3, decision 3, each at a ref, from one module.

**A revisit:** an accepted decision that names another in `subject` or `supersedes`. It *revised* the decision if it supersedes it. Otherwise the decision stays in force, and the revisit's `label` says what was decided. The tracker's columns: D is the revisits that exist, with their dates and occasions; E is `evidenceNeeded` until a revisit, then the revisit's `basedOn` and `source`; F is the revisit's `label`.

**Gone:** "Carried out by", the `Decision:` trailer, and the note on ADR-0025.

**Rules:** no cycle in `supersedes`; a decision does not name itself; `decidedOn` in its form; `asOf` under constraint 13. Numbers at build.

**Notes owed on acceptance:** ADR-0010 (the deferral becomes this record), ADR-0012 and ADR-0020 (what a note is beside a decision; `relatesToDecision` withdrawn), ADR-0028 (a claimless attestation as acceptance of a proposal, and stale still counting), ADR-0057 (`asOf` on a fifth class), ADR-0083 (`addressedBy` is where an answer is read), ADR-0084 (a fourth set), ADR-0085 (an amendment: no state of its own class; three rows; the dry run's report), ADR-0031 (the export keeps whether an author is an agent).

## 5. The Ledger plan, revised

A suggested shape for the rewrite. It keeps every decision of 14 December and the plan's research (the twelve capture channels, the pairing answer, the questions of §12 as a record). It replaces §2.2 to §9 and §13.

### 5.1 What Ledger is

A LEED tracker kept in Armature: the decisions of one design project, each a record linked to what it concerns and what it rests on, that a team returns to. Three jobs, which are the 2024 paper's three benefits (L-11):

| Job | The benefit it serves | What the person does |
|---|---|---|
| **Record** | Decisions and justifications become concrete | Writes a decision in two lines, at the moment it is made |
| **Revisit** | Decisions become entry points to iteration, supported by new evidence | Looks again at what is due, with what has come in, and decides |
| **Share** | Evidence and reasoning guide conversations with stakeholders | Shows the tracker as a table, hands it to someone, or reads the decisions about one record |

Import and export are the way in and the way out, not a job: a team arrives with a spreadsheet and can always leave with one.

**Most decisions concern things Armature has no record of (L-12).** Figure 5 is about an enrollment strategy. A decision like that is anchored to the project, and that is the normal case, not a fallback. It follows that Ledger asks one question at setup, "which project is this log for?", and the answer is a unit the person picks or creates (a `Course` today; R3-10). It also follows that Ledger can be the first thing a learning engineering team uses in Armature: a team can keep a tracker here before any of its design is in the graph, and link decisions to objectives and items as those arrive.

### 5.2 The record

`DesignDecision` as §4 has it, and nothing else. The plan's §3.1 (a note with trailers), §2.2 and §2.3 (the codebook and who applies it), §3.5 (role codes) and §3.6 (a cycle field) are removed from the plan, not marked stale: no version of Ledger writes the declined encoding (R4-02). The codebook moves to an appendix on a research export (§5.8).

### 5.3 Record

- **Two lines, both required: what, and why (R4-03).** The plan's capture needs only text and ADR-0093 needs a reason, and the draft the record would keep "on the person's machine until it does" is the inbox the plan's own §3.2 rejects. Suggested: the form has both lines and saves when both are there. A third line, optional, is the tracker's prompt: "what will tell you whether this worked?" (`evidenceNeeded`).
- **The anchor is filled in:** the project, and the record the person is looking at where a tool passes one.
- **Channels, in order:** the command line (`ledger add`), then a small window on a hotkey, then the others of §5.1's twelve as evidence asks. One contract underneath, as the plan's §5.3 intends, rewritten on the class.
- **Identity.** A capture a person types is written as the person, with no `Armature-Agent` (R2-04).
- **Where it lands (R2-07).** The plan's §4.3 and §7.2 predate linked workspaces. The flow is: a commit on the person's workspace, then push, then a merge request, then a merge (ADR-0072). Ledger reads the owner from discovery and the workspace's link from its status before it commits.

### 5.4 Revisit

- **What is due is a read at the head, not an event (R2-02, R4-05).** For each decision in force: its subjects have changed since its `asOf`; a dataset or a metric about its subjects has arrived since; an issue was opened on a subject; it has an `evidenceNeeded` and was never revisited; it is older than the interval the team set. Any of these puts it on the list, with the reason. The read works offline, after an update from the parent, and in the demonstration.
- **A round is started by a person or a date.** The team sets when its cycle ends; a merge into `main` is not that (R2-03: every hand-in is a merge request, possibly several a day, and Armature has no record of a release). "What it concerns changed" is a mark on the list, not a round of its own.
- **Notice is `ledger watch`,** a long-running command on the desktop program's Tools list, as Lint's `watch` is (R4-10). It polls the read. The event feed can make it prompt sooner where one is reachable; on a workspace hub the feed covers the local store only, and an update from the parent arrives as one ordinary commit (R2-02). Ledger's own imports do not open a round (R4-05).
- **The guided revisit asks in the source's order:** what worked and what did not (column D's question); why it was implemented in the first place (column C, shown); then Amos's three checks, labeled as Ledger's (right decision, right source, right justification?); then what changes next, "keeping the learners' needs at the forefront" (column F). The answer to the last is the revisit's `label`. If the decision itself is replaced, the revisit supersedes it.
- **Evidence at a revisit, before any bridge exists.** No tool writes a `LearningDataset` or a `LearningMetric` yet (the A4L, DataShop and Storyline bridges are plans). Until one does, "what did you look at?" is answered by picking a record, by text (`source`), or by making a `DescriptiveEvidence` record with a reference or an attachment for a source the team keeps returning to. The last makes "a source changed" something a read can see.

### 5.5 Share

New (L-11).

- **The table is the home view:** the project's decisions as rows in the suggested columns, revisit columns filled, with what stands shown and the rest a filter away. It is what a team recognizes, and what a stakeholder is shown.
- **Export** in the layouts of §2.1, to a file a team can send. A decision with several revisits exports them most recent first in its row, or as rows of their own in the "Key Decision or Edit/Update?" layout.
- **"Why is this like this?"** for one record: the decisions in force about it, the earlier ones apart. This is the read other tools show at the point of change (later, §5.11), and the 2024 paper's "recall the foundations and intended functions of prior decisions before further changes are made".
- **A handoff:** the table for one project at one commit, as a link in the viewer or a file.

### 5.6 Import and export

- **The person maps the columns,** from presets for the seven layouts in print; a curated document (2025 Figure 2) is mapped by the person. Help from a model waits for the AI-partner milestone, as decided.
- **Rows that cannot be saved are held on the import's review screen,** not in the graph: a row with no justification needs one, and a filled revisit needs its `rationale` (L-10).
- **Nothing is guessed.** A row marked "Edit/Update" names no earlier row in the source; the person links it or leaves it.
- **Each row and each revisit has a deterministic identifier,** and the export carries it, so exporting and importing again does not double the revisits (R4-09).
- **A second import shows differences; it does not replace (R3-11).** The plan's scheduled re-import and sheet-as-interface (§4.4) would overwrite what triage added, and editing a sheet row edits in place where ADR-0093 supersedes. Suggested: both are cut until a team asks, and a re-import then merges under `If-Match`.
- **Provenance:** the sheet as an `Attachment` by hash, the row as an `ExternalRef`.

### 5.7 The AI partner

- **`propose_decision` goes into `armature-mcp`'s plan first (R4-06).** It writes as the agent, so what it writes is *Proposed*.
- **Ledger shows proposals waiting for the person** and writes the person's endorsement or refusal. The MCP server cannot write a person's attestation.
- **The deep link `armature://decide`** is the held half of GitHub issue #176, not a small change (R2-06); it belongs with in-flow capture.

### 5.8 Evaluation

The plan's §10 and three of §9's reads count fields that no longer exist (R4-04). Re-based on what the record holds (L-15):

- **Is it kept up?** Decisions a week over a project's life; whether recording continues after the first weeks (the paper's external project logged five decisions and stopped).
- **Is it linked?** The share of decisions with a `basedOn` record, with an `evidenceNeeded`, with `alternatives`.
- **Is it returned to?** Revisits a cycle; how many decisions were ever revisited; how many revisits name an evidence record; how many revised the decision; how many `evidenceNeeded` lines were later met by data.
- **How long does a capture take, and by which channel?** These are facts about the tool's use, not about the design. Suggested: Ledger keeps them in a local log the person opts into, and nothing about them goes in the graph or a commit.
- **For researchers:** an export profile in a coder's layout, one row a decision with empty columns for the codebook's codes. The codes stay out of the record (decision 7). The authors' own open questions (§2.1) are what this would serve: Armature would hold, for each revisit, by whom, when, on what evidence and with what result.

### 5.9 What it asks of Armature, and when

- **The class,** as §4. **A hub read** for standing and revisits, when development resumes (L-06). **The trace, the graph view, the list route's refusal, the deployment step** (§3, decision 9). **In `armature-mcp`:** `propose_decision`. **In `armature-lint`:** decisions as commentary, and a rule for an agent's decision without an endorsement.
- **What Ledger builds against meanwhile (L-14).** Armature's development waits for TerminusDB 12.1.0, and SESSION.md allows "a change to the hub only where a tool's need shows it". Options:

  | Option | For | Against |
  |---|---|---|
  | (a) A hub built from `spike/adr-0093-design-decision`, with its own database and port, as the MCP server's and Lint's contract tests have | Ledger is built on the real class at once; the spike is the prototype ADR-0093 already plans; nothing merges | Real use needs the class on `main` and a desktop release; a spike that lives for weeks drifts |
  | (b) Accept and build the class now, on its own, as the exception the pause allows | Real use from the first milestone | Acceptance waits on the authors by Amos's decision; a rehearsal and a release during a pause |
  | (c) Wait for 12.1.0 and the breaking release | One migration, final names | Ledger has nothing to write to, and the first tool waits on the last dependency |

  **Recommended: (a) now, then the class on `main` on its own before the breaking release,** once the authors have seen the demonstration. No one depends on any instance yet, so the cost of building before the renames is a fourth field in ADR-0084's sequence.

### 5.10 The demonstration

The plan's §14 holds in purpose and form: a page with no hub behind it. Suggested changes (L-16; R4-11):

- **One worked example, start to finish,** in place of seven sample trackers: Figure 5's decision, recorded, anchored to a project, given its measurement plan, revisited when (invented, and labeled as invented) enrollment data arrives, and exported back to the six columns exactly as printed. Then 2024 Figure 4's two rows, linked as a revision, so a chain is seen. The seven layouts are mapping presets, shown as a list.
- **The table is the first thing a reader sees,** and the record's JSON is behind a toggle. The people it is for keep spreadsheets.
- **Paste and CSV only.** The page says it sends nothing, and it should also load nothing: SheetJS from a content delivery network contradicts the claim as written.
- **One trigger,** not a timeline standing in for the feed.
- **It labels whose words are whose:** the source's columns and quotations, Amos's three questions, Ledger's terms.
- **Its questions are the authors' own, and the three this review adds:** who revisits a decision, and for what reasons; whether column E is written when deciding, at the revisit, or both; whether the yes or no in column F matters apart from its sentence; what a team writes in column D; who reads a tracker besides the team that keeps it.
- **The standing rules run in it** as the module of L-06, with its vectors.

Nothing is sent to the authors without Amos's word, and nothing they share goes into the repository.

### 5.11 Milestones

| | Milestone | Shows |
|---|---|---|
| 0 | The decisions of §7; ADR-0093 revised; the plan rewritten | |
| 1 | The demonstration, with the standing module | The shape, to the authors |
| 2 | The spike: the class, platform check BF, a hub from the branch | The record against a store |
| 3 | Ledger's core and command line: record, list, standing; one person, one project | Record |
| 4 | The table and export | Share |
| 5 | The due read, the guided revisit, `ledger watch` | Revisit |
| 6 | Import with presets | A team's way in |
| 7 | The AI partner: `propose_decision`, the proposals list | Proposals |
| 8 | In-flow: the deep link, "decisions about this record" in other tools | Decisions at the point of change |

Capture stays first, as Amos left it. Share comes before revisit because it is small, and because a table is what makes the first weeks of a log worth keeping.

### 5.12 Two things the plan cannot answer yet (L-13)

- **Which project is the first log for?** Every measure in §5.8 needs a real design project that runs for more than a few weeks and comes back for a second cycle. The plan names none.
- **Where does a team's log live?** A tracker is a shared sheet: a row is seen by everyone when it is typed. In Armature a captured decision is on one person's workspace until a push, a merge request and a merge. That is right for a decision that belongs with a pending change, and slow for "we will send a second round of email". For one person it does not matter. Before a team uses Ledger, it needs an answer, and the answer may be a convention (a small merge request for a decision that changes nothing else) and not a feature.

### 5.13 Cut or deferred

The trailer encoding and everything that reads it; codes applied by a tool; the cycle field; the scheduled re-import and the sheet as an interface; the Raycast front end and the batch variant of AI capture until the first two channels have been used; `--edits` on export; the question-7 spike, which `docs/schema-guide.md` already answers (R4-12).

## 6. Other documents that would follow

Not changed by this review. Each describes Ledger or a decision in a form that 14 December ended (R1-07, R3-09, R4's list).

- `docs/ledger-plan.md` §11, §13's M6 and §1's "What it triggers" contradict ADR-0093 outside the range its status line admits; line 201 misreads attestation staleness (R1-05).
- `README.md` lines 87 and 209; `docs/demo-coverage.md` lines 25, 107, 112, 383, 385, 390 and 391; `docs/development-plan.md` lines 121, 1079 and 1081; `.claude/PROJECT_CONTEXT.md` line 117; `docs/how-armature-works.md` lines 665 and 1305; `docs/research/adr-candidates.md` line 140; `docs/research/learning-data-standards-precedents.md` lines 314, 316 and 449.
- ADR-0083 (line 46) and ADR-0086 (line 77) cite the plan's §11 as the source of a future `DesignDecision`; each takes a dated note when ADR-0093 is accepted.
- The index rows for ADR-0010, 0012, 0025 and 0085.
- `docs/ledger-plan.md` §9.1: "the four internal projects" should read three of the four (L-01).

## 7. Decisions waiting on Amos

Each is argued where cited. The first three change what the demonstration shows.

| # | Question | Recommended | Where |
|---|---|---|---|
| 1 | How are a kept decision and one that led to something new told apart? | Column F is the revisit's `label`; only revision is structural; a stored outcome waits for the authors | §3, decision 4 |
| 2 | Does the record hold the measurement plan? | Yes: `evidenceNeeded`, optional text | §3, decision 2 |
| 3 | Does "carried out by", with its trailer, stay? | No | §3, decision 4 |
| 4 | Standing: does a stale endorsement accept; does one affirmation outweigh a refusal; is a merge an acceptance? | Yes; yes, with the dissent listed; no, with a Lint rule | §3, decision 3 |
| 5 | Where do the standing and revisit reads live? | One module with vectors, in the demonstration, then Ledger, then the hub | §3, decision 3 |
| 6 | Does a decision carry `asOf`? | Yes, under the finding's rule | §3, decision 4 |
| 7 | The date: its type and name | `decidedOn`, a year, a month or a day | §3, decision 2 |
| 8 | Is `responsible` refused as a list filter, and asked for as a role? | Yes to both | §3, decision 2 |
| 9 | Is Share a job of Ledger, ahead of Revisit in the order? | Yes | §5.1, §5.11 |
| 10 | What does Ledger build against during the pause, and when is the class built? | A hub from the spike branch now; the class on `main` before the breaking release | §5.9 |
| 11 | The demonstration: one worked example, paste and CSV only? | Yes | §5.10 |
| 12 | Which project is the first log for, and where does a team's log live? | Open; no recommendation without Amos's knowledge of the candidates | §5.12 |

A page for answering these in one sitting, with the picks saved and read back, can be made on request, as for the batch of 18 November.

## 8. Suggested order of work

1. Decisions 1 to 3, then the rest of §7.
2. ADR-0093 revised in place (it is Proposed), with a dated line in its Status for this review.
3. `docs/ledger-plan.md` rewritten on the class, to the shape of §5.
4. The demonstration, with the standing module and its vectors.
5. Amos shows it to the authors; their answers go into ADR-0093 as a dated note.
6. The spike branch and platform check BF; Ledger's first milestone against it.
7. Acceptance, the class on `main` with what §3's decision 9 lists, and the documents of §6.

## Appendix A: the readers' findings

Severity is the reader's. "High" findings were each checked by the lead.

**Reader 1: records about records**

| Id | Severity | Finding | Taken up in |
|---|---|---|---|
| R1-01 | high | *Superseded* and *In force* do not ask whether the superseding decision is accepted; the states overlap | §3 d3 |
| R1-02 | high | "Carried out by" and "changed since" cannot be read on `main` after a merge | §3 d4 |
| R1-03 | high | Endorsement staleness is not addressed; a `Declined` on a person's decision has no meaning | §3 d3 |
| R1-04 | medium | `asOf` is never decided; if carried, the finding's rule fits | §3 d4 |
| R1-05 | medium | The plan's line 201 misreads attestation staleness, which looks only at the attestation's subject | §6 |
| R1-06 | medium | The "reading" of ADR-0085 is an exception; the note is an amendment and should name the refusal's reason | §3 d5 |
| R1-07 | medium | The plan's §11, M6 and §1 contradict ADR-0093 outside the admitted range; ADR-0083, ADR-0086 and the development plan cite §11 | §6 |
| R1-08 | medium | The relation of an issue to its decision can be stored from both ends | §3 d2 |
| R1-09 | medium | Keep and iterate are the same shape | §3 d4 |
| R1-10 | medium | The order against the breaking release is unstated; check AY4; schema comments missing from "To build" | §3 d2, d9 |
| R1-11 | medium | A commit is compared with a time | §3 d4 |
| R1-12 | medium | The line between a note and a decision is not drawn | §3 d1 |
| R1-13 | low | "Later" and "on the same branch" are undefined and unneeded | §3 d3 |

**Reader 2: identity, history and events**

| Id | Severity | Finding | Taken up in |
|---|---|---|---|
| R2-01 | high | The `Decision:` trailer is lost at a merge; so is the plan's `Ledger-Round:` | §3 d4 |
| R2-02 | high | A workspace hub's feed cannot deliver the cycle-end or data-arrived triggers; no long-running process is named | §5.4 |
| R2-03 | high | A merge into `main` is not the end of a cycle; the plan defines a cycle two ways | §5.4 |
| R2-04 | high | "Written by an agent" rests on an unstated convention; `createdBy` does not change on replace | §3 d3 |
| R2-05 | medium | ADR-0067 decision 10 is cited for more than it holds | §3, Status |
| R2-06 | medium | `armature://decide` is the held half of GitHub issue #176 | §5.7 |
| R2-07 | medium | The plan's §4.3 and §7.2 predate ADR-0072 and the pairing answer | §5.3 |
| R2-08 | medium | The feed's `changed` cannot say "added" and never names the abstract `LearningEvidence` | §5.4 |
| R2-09 | medium | No anchor for "changed since" survives a push and a merge | §3 d4 |
| R2-10 | low | The note on ADR-0025 should call `Decision:` a caller's claim | §3 d4 |

**Reader 3: structure, reads and export**

| Id | Severity | Finding | Taken up in |
|---|---|---|---|
| R3-01 | high | Keep and iterate are indistinguishable; `externalRefs` holds provenance and result alike | §3 d2, d4 |
| R3-02 | high | `decidedAt` as `xsd:dateTime` refuses month-only dates and offsets | §3 d2 |
| R3-03 | high | The trace does not follow a new class; impact and the path read do | §3 d9 |
| R3-04 | high | A metric's `asOf` "after" `decidedAt` is wrong in type and in meaning | §3 d4 |
| R3-05 | medium | "Additive" understates the update; the deployment guide and a rehearsal | §3 d9 |
| R3-06 | medium | The Design Graph would draw a decision in the Evidence column and truncate its sentence; it needs an entry, a glyph and the visual language | §3 d2, d9 |
| R3-07 | medium | Standing cannot be read from a pseudonymous export | §3 d3, d9 |
| R3-08 | medium | `?responsible=` lists by person | §3 d2 |
| R3-09 | medium | As R1-07 | §6 |
| R3-10 | medium | "The workspace's top unit" is not single-valued | §3 d5, §5.1 |
| R3-11 | medium | A scheduled re-import replaces what triage added | §5.6 |
| R3-12 | medium | As R1-01 | §3 d3 |
| R3-13 | low | ADR-0091 not cited; untested cycles; self-reference; gaps in "To build"; the constraint's number | §3 d2, d6, d9 |
| R3-14 | medium | The path read already answers revisits and chains; weigh `asOf` | §3 d4 |

**Reader 4: the plan against its neighbors**

| Id | Severity | Finding | Taken up in |
|---|---|---|---|
| R4-01 | high | Keep against iterate; Figure 5's column F exports "no" | §3 d4 |
| R4-02 | high | The plan directs a builder to the declined encoding; nothing says what Ledger writes to before the class exists | §5.2, §5.9 |
| R4-03 | high | Capture requires one field in the plan and three in the record; the local draft is an inbox | §5.3 |
| R4-04 | high | §10's study and three of §9's reads have nothing to read | §5.8 |
| R4-05 | medium | Two triggers do not arrive as described; Ledger's imports would open a round on themselves | §5.4 |
| R4-06 | medium | `propose_decision` does not exist | §3, Status; §5.7 |
| R4-07 | medium | An agent's decision merged without an endorsement reads *Proposed* for good | §3 d3 |
| R4-08 | medium | Lint's orphan rule is affected | §3 d9 |
| R4-09 | medium | Export then import doubles each revisit; sheet sync edits where the record supersedes | §5.6 |
| R4-10 | medium | Notice, link and watcher lean on the desktop program; `ledger watch` on the Tools list | §5.4 |
| R4-11 | medium | The demonstration says it loads nothing and loads SheetJS | §5.10 |
| R4-12 | low | Question 7's spike is answered by `docs/schema-guide.md` | §5.13 |

## Appendix B: the lead's findings

| Id | Finding | Taken up in |
|---|---|---|
| L-01 | Three statements go beyond the source (the three questions, *Maintain* as a keep, a revision "recorded against" its decision), and the plan's "four internal projects" is three of four | §2, §3 Status, §6 |
| L-02 | The measurement plan, column E when deciding, has no field | §3 d2 |
| L-03 | Column F is the revisit's sentence; only revision needs structure | §3 d4 |
| L-04 | "Carried out by" is a remnant of the corrected reading | §3 d4 |
| L-05 | Standing as three ordered questions, with what counts as acceptance | §3 d3 |
| L-06 | One implementation of the reads, in three homes in turn | §3 d3 |
| L-07 | `asOf` on the decision | §3 d4 |
| L-08 | The date at the precision written, under another name | §3 d2 |
| L-09 | What a note is beside a decision | §3 d1 |
| L-10 | An imported revisit has no justification; column D holds the occasion | §3 d4, §5.6 |
| L-11 | The plan leaves out the tracker's third benefit | §5.1, §5.5 |
| L-12 | Anchoring to the project is the normal case; Ledger as a team's way in | §5.1 |
| L-13 | The first project, and where a team's log lives | §5.12 |
| L-14 | What Ledger builds against during the pause | §5.9 |
| L-15 | Evaluation on what the record holds; usage kept out of the graph | §5.8 |
| L-16 | The demonstration as one worked example that loads nothing | §5.10 |
| L-17 | `responsible` as a role | §3 d2 |

## Sources

- Totino, L. & Kessler, A. (2024). "Why did we do that?" A systematic approach to tracking decisions in the design and iteration of learning experiences. *The Journal of Applied Instructional Design* 13(2), 277–281. doi:10.59668/1269.15630.
- Totino, L. & Kessler, A. (2025). Exploring learning engineering design decision tracking: Emergent themes from practitioners' work. *TechTrends* 69(4), 816–831. doi:10.1007/s11528-025-01076-y.
- `schema/docs/adr/0093-design-decision.md` and `docs/ledger-plan.md` at `a05b073`; `.claude/HISTORY.md`, the entry of 2026-12-14, evening.
