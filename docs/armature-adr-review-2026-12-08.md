# Review of the architecture decision records, 8 December 2026

> **Status (2026-12-08): a review, kept as written.** It decides nothing and no record was edited. It was made at Amos's request by Claude, which also drafted ten of the records reviewed (the Proposed cluster, group G7), so that group was read by a separate reader told to be skeptical. The review's own identifiers (G1-01 to G7-39 for the readers' findings, L-01 to L-07 for the lead's) are the names to cite its findings by.
>
> **Since this review.** **G6-01** is decided (Amos, 2026-12-08): a workspace's update from its parent is not gated. Built the same day in `routes/branches.ts`, with a test in `workspaces.test.ts` (run the same day: it passes, and fails without the fix) and dated notes on ADR-0070, ADR-0065 and ADR-0072. **G4-01, G2-04, G4-09 and G4-11** are settled by ADR-0084 (accepted 2026-12-08 with its five open questions settled as recommended; not built; its two platform checks ran later that day, and decisions 4 and 5 were revised for them the same day), with dated notes on ADR-0022, ADR-0024, ADR-0026, ADR-0056, ADR-0057, ADR-0059, ADR-0062 and ADR-0064. **Step 2 of the order of work, the Proposed cluster, is done** (2026-12-08, with Amos's decisions of that day): ADR-0071, ADR-0076, ADR-0077 and ADR-0079 to ADR-0083 are revised, each with a dated note, and all are still Proposed. The revision takes up **G1-01, G3-01 and G7-02**, **G7-04 to G7-39**, and the findings other groups made on the same records (G1-05, G1-06, G3-13, G3-14, G3-29, G4-10, G4-13, G5-08 to G5-10, G5-20, G6-30). **Question 5** (G2-16, G7-18, G1-24) is taken up by a new record, ADR-0085 (Proposed), for the classes it names and not for the rest; since its rewrite of 2026-12-11, for every design class: a correction is removed through one process of the hub, and a decision keeps a state of its own class. Not done: checks AR and AS (G7-08) are still to be written, ADR-0083's check (G7-24) is still to be run and is now a condition of its acceptance, and ADR-0075's old class name and spelling (G7-32) stay as written, since it is overtaken. The index defines "annotated" and "overtaken" (from L-02, G7-17 and G7-32); the rest of step 5 is open.
>
> **Since this review, 2026-12-09.** **G7-08** is done: checks AR and AS are written and run on the pinned 12.0.7, and all six pass. AR1 and AR2 are in the contract suite (`app/lib/api/intelligence.test.ts`, "check AR"), since they read the hub; AS1 to AS4 are in `scripts/platform_checks.js` on prototypes of ADR-0071's classes. ADR-0071's Context, decision 7 and Verification now cite them as run; what each showed is in `docs/development-plan.md` §9, "Target alignment". **G7-24**: ADR-0083's check was run the same day and failed (Amos): a diagnosed cause and a flaw in the design read alike as findings, and the text is not a safe way to tell them apart. ADR-0083 records the result and Amos's reasons in its Status and Verification; what follows is not decided.
>
> **Since this review, 2026-12-11.** The Proposed cluster is decided. ADR-0076, 0077, 0079, 0080, 0082 and 0085 were accepted together, with ADR-0075 and ADR-0078 superseded; then ADR-0071, 0081 and 0083, after a readiness review against the accepted core, each with a dated note on the accepted records it changes. **G7-24** is closed: Amos found ADR-0083's condition of acceptance met, since a diagnosis is now a class of its own and not a finding. None of them is built. **Steps 4 and 5 are done** the same day. Step 4 is one annotation pass over 54 accepted records (ADR-0001 to ADR-0074 and ADR-0085), each a dated note citing the findings it answers, with an In brief sentence where a record no longer holds as written; it takes up the notes section 2 lists as owed and the findings of groups G1 to G6 that a note answers. Step 5 is the index: each amends, annotates or supersedes pair now on both rows, as the index's own rule asks (from 58 one-sided pairs), the rows that called built work unbuilt corrected (G5-04, G6-06, G6-28, L-03), and its statuses dated (L-01). Left for Amos: whether ADR-0068 amends or annotates ADR-0015, ADR-0021, ADR-0025 and ADR-0065 (G3-06, G6-14; the records say annotated, ADR-0068's row amends; ADR-0032's own note now says amended), and the questions the pass raised without answering. **G3-06 and G6-14** are decided the same day (Amos): ADR-0068 amends ADR-0015, ADR-0021, ADR-0025 and ADR-0065, each with a dated note and its index row matched, so every relation in the index is on both rows. **Step 6** is drafted the same day as three new records, Amos's choice of the review's two options: ADR-0087 (write concurrency, G2-13), ADR-0088 (the permission table, G6-10, G6-05, G6-08) and ADR-0089 (the order of a merge's refusals, G6-02, G6-03, G6-11), each listing where the records and the code differ; all three were accepted the same day (Amos), the differences settled as built, G6-16 decided (a maintainer of every branch only, once the window closes), and the three faults found in the code fixed with tests: a merge request from `main` that waited on `main`'s write queue, an unused override that spared `bring_in_first`, and a full export through an agent that dropped the person's own record. **Step 7 is done** the same day: two readers split the choices left open to overrule into 115 single choices across nine records and checked each against the code; Amos took every recommendation on a decision page, so all 115 stand as built and none is overruled (65 confirmed, 39 already settled, most by ADR-0088 and ADR-0089, and 11 kept with a dated correction where the record's text said otherwise, among them G5-15's two departures in ADR-0072 and G5-14's constraints 30 and 33). Each of the nine records has a closing line. The rule-in-force passages for ADR-0065, ADR-0067, ADR-0070 decision 8, ADR-0031 and ADR-0007 (G5-02, G6-12, G3-21, G1-13) are not written. **G3-02** is done the same day: a dated note on ADR-0031, mirrored on ADR-0068 and in both index rows, says what an export is under `oidc`, so no high finding is left open.
>
> **Since this review, 2026-12-12.** **G5-02, G6-12, G3-21 and G1-13** are done: a dated passage headed "Rule in force" stands at the head of ADR-0065's Decision (decisions 2 to 7), of ADR-0067's Decision (decisions 1 and 4), of ADR-0031 decision 3 and of ADR-0007's Status, each checked against the code and saying which statements no longer hold, and G6-12's other places have their notes. ADR-0070 decision 8, listed above among those not written, needed none: ADR-0089 decisions 6 and 7 hold its rule, with a note at its head. So the rule in force is stated in one place for all seven records of pattern 1. One correction came of it: the push gate is not reached offline, since the route first asks the remote where the workspace is linked (ADR-0089 decision 7, note of this date).
>
> **Since this review, 2026-12-12 (later).** The questions the annotation pass left without an answer are decided (Amos, on a decision page of fourteen; thirteen as recommended), each as a dated note on its record. **G3-03**: what a `full` export holds has a rule (ADR-0031 decision 2). **G3-09 and G3-10**: what `infrastructure` means is restated, the relation-type registry keeps waiting, and the list of retired names is built with the breaking release (ADR-0027). **G2-08**: `regarding` stays, with the wider meaning its three uses gave it (ADR-0020). **G1-15**: `createdBy` stays off relationships (ADR-0017). **G1-21**: the principle ADR-0006 left without a record is ADR-0091. **G5-11**: the vocabulary's two files stay kept by hand until the breaking release has tested that (ADR-0073). **G5-07**: option (c), pinning the folder, is declined (ADR-0066). ADR-0067's open questions 2 and 3 are closed, the third with its gap stated and a condition on it. The operator's two checks over workspaces and merge requests are on ADR-0062 and ADR-0072, and ADR-0080 decision 10 is corrected about the item-statistics read. The one choice against the recommendation is to plan repair in the browser now (ADR-0062; `docs/browser-repair-plan.md`, a draft).

**Review dates:** 2026-12-07 and 08
**Reviewed revision:** `ad265f1` on `docs/objectives-literature-review`, with the uncommitted working tree (ADR-0071 as revised, ADR-0076 to ADR-0083, the notes on ADR-0060 and ADR-0075, the index)
**Scope:** all 63 records (ADR-0001 to 0033 and 0054 to 0083) and the index, read against `schema/schema.json`, the constraint list in `.claude/CLAUDE.md`, the header of `scripts/platform_checks.js` and `docs/research/adr-candidates.md`
**Asked for:** conflicts, open questions, and opportunities for improvement

## Result in brief

1. **One finding is a defect in what is built.** The merge gate exempts only a merge from `main`. Since 18 November a workspace's parent may be any branch, so one `locked` required check on an instance can block a workspace's update from a parent other than `main`, in the deadlock the exemption was made to remove (G6-01; confirmed in the records and in `routes/branches.ts`).
2. **Two accepted rules are contradicted by other accepted records with no note.** A breaking change "is a new prefix" (ADR-0059), and one has already ridden a dated revision (ADR-0064), with two larger ones proposed (G4-01). A `full` export carries "people as stored" (ADR-0031), and under `oidc` it has not since 5 November (G3-02).
3. **The Proposed cluster is not ready to accept as drafted.** It keys an artifact against two accepted rules it does not name (G1-01), calls ADR-0056 unchanged while replacing its routes (G3-01), would break both worked examples of the path read (G5-08), and leaves at least a dozen accepted records and three numbered constraints off its "on acceptance" lists (G7-02 and others). About a third of all findings (70 of 203) touch it. None of it is built, and all of it can be fixed by revision.
4. **The decisions themselves hold up.** No reader found an accepted record that disagrees with `schema.json`. Statuses match the index, every decision-number citation checked resolves, and amendments are mirrored at both ends with three small gaps.
5. **The collection's weakness is upkeep after acceptance.** Notes that one record says it wrote on another and did not; "not yet built" statements that later work made untrue; In briefs out of date in 16 accepted records; and seven records whose rule in force must be assembled from a dozen or more dated notes.
6. **Seven questions cut across records and have no owner** (the last section but one). Four of them are forced by the Proposed cluster, which would be the first large breaking change to a schema with pinned records.

## How it was done

- **Method.** As `.claude/CLAUDE.md` describes a document review: seven readers over disjoint groups of records, against one written brief, every file read whole; a lead who merges and checks.
- **The lead's own checks.** A mechanical pass over all 63 files (index against files, references, mirroring, decision numbers, constraint numbers, platform-check letters, class names against the schema, stale phrases), and a search for accepted records that mention anything the Proposed cluster replaces.
- **Spot-checks.** Every high finding was opened and read by the lead, and G6-01 was checked in the code. Eighteen medium and low findings were checked mechanically; seventeen held and one check was inconclusive. One more (G5-08) was read in full. The other medium and low findings stand as the readers reported them, each marked verified or suspected by its reader.
- **Limits.**
  - The readers had the records, the schema, CLAUDE.md, the platform-check script and the candidates file. They did not have the hub's code, `docs/api.md`, `docs/client-changes.md`, the plans or `SESSION.md`. Findings that depend on those are marked suspected.
  - The readers' open-question inventories ran to about 330 rows. They are condensed here by state.
  - The work was interrupted overnight by a usage limit and resumed; no file changed in between.

## The collection in numbers

| | |
|---|---|
| Records | 63: 53 accepted (one superseded whole, one in part), 10 proposed (two overtaken before acceptance) |
| Findings as reported | 203: 9 high, 111 medium, 83 low |
| Distinct high findings | 6 (three were reported by more than one group) |
| Findings that touch the Proposed cluster | 70 |
| Numbered open questions still open | 33 in the Proposed cluster (11 more sit in the two overtaken records); 3 in accepted records (ADR-0067: two; ADR-0068: one). ADR-0010 and ADR-0017 hold more under other headings |
| As-built choices left "open to overrule" | about 40, in nine accepted records |

| Group | Records | High | Medium | Low |
|---|---|---|---|---|
| G1 | 0001 to 0017 | 1 | 17 | 11 |
| G2 | 0018 to 0025 | 1 | 15 | 7 |
| G3 | 0026 to 0033 | 2 | 15 | 12 |
| G4 | 0054 to 0064 | 1 | 13 | 10 |
| G5 | 0065, 0066, 0072 to 0074 | 0 | 11 | 14 |
| G6 | 0067 to 0070 | 1 | 16 | 17 |
| G7 | 0071, 0075 to 0083 | 3 | 24 | 12 |

Severity, as the brief defined it: **high**, a reader acting on the records would do the wrong thing; **medium**, a reader would be misled or slowed; **low**, clarity and structure.

## High findings

Six, in order of consequence. The first three concern what is in force. The last three concern Proposed records and matter at acceptance.

### G6-01. A workspace's update from a parent other than `main` is gated, and can deadlock

- **Records:** ADR-0070 (0070:131-139), ADR-0065 (0065:433-437, 458-459), ADR-0072 (0072:305-307).
- **What they say.** On 15 November Amos decided that "a merge whose source is `main` is not gated", because the gate's first step would otherwise answer `bring_in_first` to the one action that satisfies it, and a `locked` requirement "would stop every bring-in on the instance". On 18 November a workspace's parent became any branch: "Bringing in merges the parent into the workspace." ADR-0065 adds that "the remote needs nothing for the parent". No record extends the exemption.
- **In the code.** `routes/branches.ts:419` reads the requirements unless the source is `main`. `checks.ts:135` applies a `locked` requirement to every target. `workspace/bringIn.ts:177` merges from the workspace's parent. No test combines a locked requirement with a parent other than `main`.
- **Consequence.** On an instance with one locked required check, a workspace made from a branch other than `main` has its update from that branch gated. When both sides have moved, the update is refused with `bring_in_first`, and the delivery it asks for is refused the same way.
- **Fix.** Decide whether a workspace's update from its parent is gated. Then: a dated note under ADR-0070 decision 6, mirrored on ADR-0065 decision 6 and ADR-0072 decision 5; the code; a test.
- **Checked by the lead:** in the three records and the three source files.

### G4-01. The rule for a breaking change is contradicted by practice, and its trigger has arrived

- **Records:** ADR-0059 (0059:228-230, 249-250), ADR-0064 (0064:60-61), ADR-0026; Proposed ADR-0077 (0077:210-213) and ADR-0080 (0080:204-207).
- **What they say.** ADR-0059: "Additive changes and new rules are revisions; a breaking shape change is a new prefix", and "revisions are additive, so a hub at the newest serves them all". It leaves projections and cadence to be "decided when the first such change is proposed". One day later ADR-0064 renamed three classes and two fields inside `/api/v1` as "the `2026-10-22` revision". Neither record annotates the other.
- **Consequence.** A client author who reads ADR-0059 expects any dated revision to keep working. ADR-0077 and ADR-0080 plan much larger breaking changes the same way, citing only Amos's decision that the demonstration may break. Nothing says what a request naming an earlier revision is answered.
- **Fix.** A dated note on ADR-0059, mirrored on ADR-0026, stating the rule now in force for a breaking change; both records added to the on-acceptance lists of ADR-0077 and ADR-0080. Better, one short record on how a breaking change is made, which could also settle G2-04, G4-09 and G4-11.
- **Checked by the lead:** in ADR-0059 and ADR-0064. `REVISIONS` and `docs/client-changes.md` were not read.

### G3-02. ADR-0031 no longer says what an export returns

- **Records:** ADR-0031 (0031:137-138, 25-31), ADR-0068 (0068:229-234, 249-260).
- **What they say.** ADR-0031: "`full`. People as stored." ADR-0068's notes of 30 October and 5 November: under `oidc` the default profile is `pseudonymous`, and a `full` export carries every user only for a maintainer of `main` or an administrator; "for anyone else, only the users the exported records name", reported in a new `armature.users` key.
- **Consequence.** Both are in force. ADR-0031's one note about authorization covers grants only, and ADR-0068 does not list ADR-0031 among the records it changes. A researcher reading the export record gets the wrong account of what a full export holds. See also G3-03: `Workspace` and `MergeRequest` are in no slice.
- **Fix.** A dated note on ADR-0031 decisions 1 and 3; "annotated by ADR-0068" in its Status and index row.
- **Checked by the lead:** in both records.

### G1-01 (also G2-01, G7-03). Proposed ADR-0071 keys an artifact by a Hash over two content fields

- **Records:** ADR-0071 decision 12 (0071:377), ADR-0016 decisions 2 and 4 (0016:79, 83), ADR-0024 decisions 1, 2 and 6 (0024:63, 70, 89-91).
- **What they say.** ADR-0024: "Every primary artifact declares `@key: { "@type": "Random" }` explicitly", and a client may supply the identifier of any primary artifact. ADR-0016: "Keys are built from references, or they are opaque." ADR-0071 gives `ExternalTarget`, which inherits `AlignmentTarget` and takes the `artifact` category, `@key: Hash` over `system` and `identifier`, where the identifier may be one the writing tool mints.
- **Consequence.** It would be the first artifact that is not `Random`-keyed and cannot take a client's identifier. ADR-0071 neither names the two records nor argues the exception, as ADR-0028 did for `Attestation`. Three built classes already key on scalars without saying so (G1-11), so the rule itself needs a note whichever way this goes.
- **Fix.** Revise ADR-0071 to argue the key or to key the class `Random` with a uniqueness rule in the engine, and add ADR-0016 and ADR-0024 to its on-acceptance list.
- **Checked by the lead:** in the three records. Three readers reported it independently.

### G3-01 (also G7-01, G4-13, G7-12). Proposed ADR-0079 replaces ADR-0056's routes while saying ADR-0056 is unchanged

- **Records:** ADR-0079 (0079:36-38, 163-165), ADR-0056 decision 2 (0056:96-104), ADR-0029 (0029:32-34).
- **What they say.** ADR-0079: "ADR-0056 is unchanged and governs everything here", and, in decision 8, the new read "replaces `/intelligence/coverage/:moduleId` and `/intelligence/coverage?course=`". ADR-0056 decision 2 defines both routes, and its decision 1 names `ModuleObjective`.
- **Consequence.** Accepted as written, ADR-0056 and ADR-0029 would go on naming removed routes with no note. The new read also has no setting that returns every module's declarations for a course, which today's course form does; for a unit that declares nothing, ADR-0079 and ADR-0081 give different answers (G7-12).
- **Fix.** Revise ADR-0079's Status: ADR-0056's rule (computed on read, never stored) is unchanged, and its decisions 1 and 2 are annotated. Say how today's course form is asked for.
- **Checked by the lead:** in ADR-0079 and ADR-0056.

### G7-02 (with G1-05, G1-06, G5-08, G7-06). The Proposed cluster's "on acceptance" lists are incomplete

- **What is missing.**
  - **ADR-0077** names ADR-0007 and ADR-0029. It also changes ADR-0009 decision 4 (`roleRationale` renamed, widened and made required for two dispositions), ADR-0008 (the role enum renamed), and the class lists of ADR-0004, ADR-0003, ADR-0016 and ADR-0017. It settles ADR-0017's deferred question without saying so.
  - **ADR-0076** names ADR-0011, ADR-0027 and ADR-0060. It also retypes fields written into ADR-0003 and ADR-0013, changes the inheritance tree in ADR-0014 and ADR-0017, and breaks both worked paths of ADR-0074 (G5-08, confirmed by the lead: a repetition "must end at the class it starts from", and after `>assesses` the walk is at a class with no `generatedBy`). Lint's prerequisite rules use the first path.
  - **ADR-0080** names ADR-0004, ADR-0005 and ADR-0064. It does not name ADR-0061, ADR-0003, ADR-0014, ADR-0016, ADR-0017, constraint 4, or the response names of ADR-0064 decision 5.
  - **ADR-0079** omits ADR-0056 (above). **ADR-0071** omits ADR-0016, ADR-0024, ADR-0031 and ADR-0010. **ADR-0083** omits ADR-0057 and the changed meaning of `Addressed`. **ADR-0082** says it annotates nothing; ADR-0010's section on knowledge components is the place its decision 6 changes.
  - **The constraint list.** Only constraints 3 and 6 are given a fate. Constraints 2, 4 and 7 are not.
- **Consequence.** Acceptance as drafted would leave accepted decisions overturned with no note at either end, which is the condition the index's own rule exists to prevent.
- **Fix.** Revise the lists. The lead's search (L-07) gives the full set of accepted records that mention anything the cluster replaces.
- **Checked by the lead:** ADR-0077's list and field table, ADR-0009 decision 4, ADR-0074's two paths.

## Findings by group

Medium and low findings, and the open questions, for each reader's group. The high findings are above. Locations are `record:line`. "Confirmed" marks a finding the lead also checked. Where two groups reported the same thing, each row says so.

### Group G1: ADR-0001 to ADR-0017 (the schema's foundations)

29 findings: 1 high (G1-01, under High above), 17 medium, 11 low. The notes of 2026-10-08 are thorough. What has slipped is nearly everything decided after about 2026-10-20: ADR-0030, ADR-0031, ADR-0060, ADR-0064, five new enums and the `oidc` build. ADR-0004 is clean.

**Medium**

| ID | Records | Finding | Suggested fix |
|---|---|---|---|
| G1-02 | 0013, 0060 | ADR-0060's note of 2026-12-07 records the `targets` minimum as decided to go and puts off annotating ADR-0013 until it is built, so ADR-0013 still reads as waiting (0013:26-28; 0060:85-97). Same point as G4-07. | A dated Status note on ADR-0013 now: decided 2026-12-07, not built, see ADR-0060. |
| G1-03 | 0013 | The In brief states the minimum for questions as current and "still holds"; the record's own Status removed it on 2026-10-20 (0013:3-8 against 0013:26-27). | An annotation beneath the In brief, as ADR-0005 has at 0005:9-13. |
| G1-04 | 0006, 0010, 0060 | Later-change notes of 2026-10-08 say both fields carry `@min_cardinality: 1`; untrue for `assesses` since ADR-0060, and constraint 1 is retired (0006:44-47; 0010:47-52). | Dated notes under 0006:44 and 0010:51 pointing to ADR-0060. |
| G1-05 | 0076 (Proposed); 0003, 0013, 0014, 0017 | ADR-0076 would retype `assesses` and `targets` and put `LearningObjective` under a new abstract class. Its on-acceptance list omits the four records that state the old types and the inheritance tree (0076:41-43; 0003:31-33; 0013:48-64; 0014:39-40; 0017:93-103). | Add the four to ADR-0076's list. |
| G1-06 | 0077 (Proposed); 0009, 0008, 0004, 0003, 0017 | ADR-0077 names ADR-0007 and ADR-0029 only. It would also rename `roleRationale` and require it for two dispositions (ADR-0009 decision 4), rename the role enum (ADR-0008), remove `ModuleObjective.module` (ADR-0004's list) and settle ADR-0017's deferred question on `roleRationale` (0077:36-38, 106, 111; 0009:50-51; 0017:176). | Add ADR-0009 decision 4, ADR-0008, ADR-0004, ADR-0003 and ADR-0017 to ADR-0077's list. |
| G1-07 | 0003, 0064 | ADR-0064 says it annotates ADR-0003. ADR-0003 carries no such note and still lists `ModuleActivityGroupLink` and `ActivityGroupMember`, which no longer exist; it is on CLAUDE.md's read-first list (0064:12-13; 0003:36-38). Same as G4-02. Confirmed by search. | The annotation ADR-0005 has, added to ADR-0003; ADR-0064 named in its index row. |
| G1-08 | 0010, 0014, 0016, 0017; 0064 | Four more records name `ActivityGroup`, `ActivityGroupMember` or `ModuleActivityGroupLink` with no pointer to ADR-0064; two present the old name under a note headed "today" (0010:64; 0014:40, 49; 0016:38, 41; 0017:46-48, 98-112). | A one-line dated annotation in each. |
| G1-09 | 0010, 0031 | A note says export formats are "the subject of ADR-0031 (planned; not yet written)". ADR-0031 was built on 2026-10-20 and decides the opposite of what the note implies: JSON-LD only, no QTI (0010:69-72; 0031:169-171). | A dated note under 0010:72. |
| G1-10 | 0010, 0030 | "None require schema changes" for xAPI, LTI and QTI; ADR-0030 added `ExternalRef` and the `ExternalSystem` enum for exactly those (0010:66-67; 0030:79). No note; ADR-0030 does not list ADR-0010. | A dated note under 0010:67; ADR-0010 added to ADR-0030's Status. |
| G1-11 | 0016; 0028, 0068, 0070 | "Keys are built from references, or they are opaque." Three built classes have Hash keys that include scalar fields, and `CheckRequirement`'s key holds no reference at all (0016:79; 0068:168-169; 0070:410-411). Only ADR-0028 argues its case. | A dated note under ADR-0016 decision 2: a key may include an immutable identifying scalar. |
| G1-12 | 0008 | "The schema now has fifteen enums"; `schema.json` holds twenty. The index row sends readers to "the note in it", which is itself out of date (0008:6-8, 35-36). Confirmed by count. | A dated note that gives no count and points to the generated appendix. |
| G1-13 | 0007 | The Status opens "Accepted for `ModuleObjective` as the reified, programmatic declaration", which the same Status reverses twice further down, out of date order. The rule in force has to be assembled from the Status and three body notes (0007:13-28). | A dated "current rule" paragraph at the top of Status. |
| G1-14 | 0015; 0067, 0068, 0031 | ADR-0015's only build note covers authorization. The `oidc` build, `User.issuer`, admission and the `agent:` convention are unrecorded, and its export consequence now holds only under the `full` profile (0015:16-21, 57-61, 84). | One dated Status note. |
| G1-15 | 0017 | The Deferred section lists two questions and no note says how either stands. Later records act as if the first were answered (a relationship has no `createdBy`); Proposed ADR-0077 would answer the second (0017:169-176). | Dated notes under each. |
| G1-16 | 0009, 0058 | ADR-0009 says the read over item-statistic metrics is "not yet built"; ADR-0058's note of 2026-10-22 records it built (0009:41-42; 0058:22-30). ADR-0058:117 says the same stale thing beside its own note. | A dated note under 0009:42 and under 0058:117. |
| G1-17 | 0010; 0076, 0080, 0082 (Proposed) | ADR-0010 deferred knowledge components "until the use case is concrete". Two Proposed records and a plan now take them up, and none lists ADR-0010 for annotation. The term may also have shifted: ADR-0010 ties it to reusing activity groups (0010:63-64; 0082:163-177). | ADR-0082 annotates ADR-0010's section on acceptance. |
| G1-18 | 0002, 0030 | The Status records two embedded exceptions since ADR-0030; the In brief, the Decision's note and the index row still say one (0002:5-9, 31-33; README:72). | An annotation under the In brief; "and ADR-0030" in the index row. |

**Low**

| ID | Records | Finding |
|---|---|---|
| G1-19 | Index rows for 0010, 0017, 0015, 0003 | Rows omit relations the files state (ADR-0022 and ADR-0033 on 0010; what 0017 amends; ADR-0064 on 0003). ADR-0068's row says it "amends" ADR-0015 where ADR-0015 says "annotated by". |
| G1-20 | 0014, 0030 | ADR-0014's notes record `createdBy` on the base class and not `externalRefs` and `attachments`; "adding a type requires only `@inherits`" predates the required category and explicit key. |
| G1-21 | 0006 | "The API enforces what the store cannot" is cited by eight records and CLAUDE.md as ADR-0006's principle, and its only home is a superseded record. The constraint count in its note is stale. A short record of its own would fix both. |
| G1-22 | 0007, 0068 | A reason given is "a permission model the hub does not have". It has had one since 2026-11-01. The decision stands on its other reasons. |
| G1-23 | 0013 | Still no lettered platform check that the store refuses an empty Set under `@min_cardinality: 1`, a gap the record noted on 2026-10-08. |
| G1-24 | 0011; 0076, 0082 (Proposed) | ADR-0011's placeholder rests on `ObjectiveState.Draft`, which a generic or outside target would not have. ADR-0076's planned note says only that both ends are alignment targets. |
| G1-25 | 0080 (Proposed); 0003, 0014, 0016, 0017 | ADR-0080 names every record in this group whose decision it changes, and not the four whose class lists and key tables it would make stale a second time. |
| G1-26 | 0003 | "Objective mappings are simple and queryable without traversal overhead": platform check Y found the store cannot filter on a Set reference, so those reads filter in the hub. No note. |
| G1-27 | 0001 | `LearningMetric` now also carries item statistics about any design record, so "two kinds of evidence about what learners need" is no longer the whole of it. No note. |
| G1-28 | 0005 | "Items" here means activities and lessons; every other record uses "item" for a question. |
| G1-29 | 0012 | The In brief does not mention the third amendment (a note can point at one part of a question). |

**Open questions in this group**

- **Trigger has arrived, outcome not recorded here:** the read over item statistics (0009:41-42; built); knowledge components (0010:63-64; Proposed records take them up); xAPI, LTI and QTI needing no schema (0010:66-67; ADR-0030); export formats (0010:71-72; ADR-0031); the `targets` minimum (0013:27-28; decided 2026-12-07); the `oidc` resolver (0015:16, 21; built 2026-11-05).
- **Open, with no later word:** a live home for the principle in ADR-0006; evidence that argues against a need (0009:56-59); the `DesignDecision` structured type (0010:54-58; 0012:59); the `NeedObjectiveDerivation` junction (0010:60-61); response structure for matching, ordering, fill-in and essay questions, promised to the unwritten ADR-0034 (0010:74-96); a dated check of `@min_cardinality` (0013:13-20); whether `createdBy` moves to `DesignRecord` (0017:171); whether `roleRationale` is redundant (0017:176).
- **Cannot tell from the records:** tooling to surface draft placeholder prerequisites (0011:34).
- **Decided, and the record says so:** fourteen items, among them version fields (ADR-0025), authorship (ADR-0015), the base class (ADR-0014), the identifier convention (ADR-0024), deletion of a `User`, and the composed module-content view.

### Group G2: ADR-0018 to ADR-0025 (items, findings, identifiers, the commit graph)

23 findings: 1 high (G2-01, the same as G1-01, under High above), 15 medium, 7 low. The decisions hold, and every "decision N" citation checked resolves. The weak points are notes that were promised and never written, and ADR-0025, whose rules for merges, deletion and concurrent writes now sit in about thirty dated notes.

**Medium**

| ID | Records | Finding | Suggested fix |
|---|---|---|---|
| G2-02 | 0019; 0029, 0056 | ADR-0019 states coverage eligibility by the item's status alone and says ADR-0029 left it unchanged. ADR-0029 decision 2 and ADR-0056 decision 2 also require the placement to be `Approved`, so an approved question in an uncleared placement does not count (0019:49-55, 64-65; 0029:85-91; 0056:97-99). | A dated note under ADR-0019 decisions 1 and 2, and in its index row. |
| G2-03 | 0025; 0062, 0065, 0031, 0070 | "Branch names are a plugin's choice and carry no hub meaning", repeated on 2026-10-30. Four later rules read branch names: operator deletion by prefix, workspace branches named `<handle>_<name>`, export profiles that rewrite a name with `_`, and `CheckRequirement.fromPrefix` (0025:197-198, 46-48). | A dated note under ADR-0025 decision 4 listing the name patterns now read. |
| G2-04 | 0024; 0059; 0083 (Proposed) | Replace was accepted "paired with a requirement" that the hub carry forward fields an older client cannot see. It has been open and unowned since 2026-10-08. Its precondition has since arrived (a client now states its revision) and optional fields have been added to existing classes, so the loss can happen. ADR-0083 adds another and calls an unaware client safe, which is true of a read and not of a replace (0024:15-17, 111-119; 0083:120-121). | A dated note on ADR-0024 naming an owner; ADR-0083 says what a replace by an unaware client does to `addressedBy`. |
| G2-05 | 0022, 0023; 0030 | ADR-0022 still describes constraint 9 as requiring option text and calls item parts "the one exception" to references. ADR-0030 reworded both and says ADR-0022 and ADR-0023 were annotated; neither file mentions ADR-0030 (0022:55-57, 20-21; 0030:257). Confirmed by search. | The notes ADR-0030 says exist. |
| G2-06 | 0022; 0033 | "No `@id`, no `@key`" for embedded options. As built every fragment class declares `@key: Random` and gets a nested `@id`. The intent holds; the wording disagrees with `schema.json` (0022:49). Confirmed in the schema. | A dated note under decision 2. |
| G2-07 | 0022; 0033, 0025 | "Per-option change history ... available for free" is one of ADR-0022's three reasons. Later records qualify it: nested ids are regenerated on replace and list diffs are positional (0022:41, 65; 0033:115-117). The schema comment on `ItemOption` repeats the unqualified claim. | A dated note under 0022:65. |
| G2-08 | 0020; 0028, 0057; 0083 (Proposed) | ADR-0020 says of its field `regarding`: "If it accumulates no second use, it should be removed rather than defended." No note says whether it did. It has been built on (constraint 13 checks it), and ADR-0083 reopens the class without taking the question up (0020:121-127). | Decide it in ADR-0083, and note the outcome under "The weakest decision". |
| G2-09 | 0083 (Proposed); 0020 | ADR-0083 names the new field and the widened subject. It does not name two other changes: `Addressed` would now cover a concern answered outside the design, where the schema says it means the design changed; and the class and enum documentation need rewording. Its open question 1 cites `replacedBy` as existing; that field exists only in Proposed ADR-0071 (0083:22-23, 31, 102-103, 141-143). | Revise ADR-0083's on-acceptance note; mark `replacedBy` as proposed. |
| G2-10 | 0025; 0070 | ADR-0025 deferred a cursor-based change feed (candidate 0046) "when a second consumer appears". ADR-0070 decision 2 built an event feed without naming the candidate, and ADR-0025's Consequences still read as if no feed exists (0025:532-534; 0070:344-350). Same as G6-15. | A dated note under ADR-0025's deferred list saying what of the candidate remains. |
| G2-11 | 0025; 0070 | "ADR-0070 is accepted, not yet built." The merge gate was built on 2026-11-15; a reader cannot tell from ADR-0025 whether a merge is gated today (0025:55-64). | A dated "built" note after 0025:64. |
| G2-12 | 0025; 0062 | The Status gives four scratch prefixes as the only ones. ADR-0062 added `operator-`, and ADR-0025's own later note relies on it (0025:39-40; 0062:97-98). Confirmed. | A dated note correcting the list. |
| G2-13 | 0025 decision 7 | The rule for a write without `If-Match` when another commit lands first can be found only by reading eight notes in order, each revising the one before (0025:306-437). No one passage states the result. | One dated "current rule" note at the head of decision 7, or a short record on write concurrency. |
| G2-14 | 0029; 0018 | ADR-0029 calls the item's-own-status condition "redundant for data written through the API". ADR-0018's note of 2026-12-01 relies on it to leave out a retired item under an approved placement (0029:85-88; 0018:68-75). A reader who drops it would count retired items as delivered. | A dated note under ADR-0029 decision 2. |
| G2-15 | Index rows for 0025, 0021, 0020 | ADR-0025's row omits its amendment by ADR-0030 and annotations by ADR-0062, ADR-0070 and ADR-0072. ADR-0068's row says it "amends" ADR-0021 and ADR-0025 where those say "annotated by". | An index pass; one word chosen for ADR-0068's effect. |
| G2-16 | 0024 decision 5 | "Lifecycle changes are status changes" assumes every record a tool might withdraw has a status. Seven of eight relationship classes and several artifacts have none, and there is no delete route, so a tool cannot take an activity out of a module or withdraw a declaration except through an operator. No record states this or lists it as open (0024:84-87). | A dated note on ADR-0024 decision 5, or the question named as open with an owner. |

**Low**

| ID | Records | Finding |
|---|---|---|
| G2-17 | 0025 decisions 2, 4, 5, 6 | Changes to these four decisions are in Status only, not under the statements they change. What a workspace hub may delete must be pieced from three passages. |
| G2-18 | 0024 decisions 4, 6 | "Ids belong to one lineage for the life of the database" is undone by the operator's delete. "Hash keys on junctions are over references" no longer describes three classes (see G1-11). |
| G2-19 | 0025 decision 1; 0072 | "No `createdAt` ... field is added to any type"; ADR-0072 stores `decidedAt` and when a workspace was linked, and neither record says why two times are fields and one is left to the commit. |
| G2-20 | 0021 | Two notes call unbuilt what has since been built; ADR-0074 built a second guard that ADR-0021 does not point to; "aggregation thresholds" is the one anonymization option neither built nor set aside. |
| G2-21 | 0020; 0083 (Proposed); 0068 | A finding "without holding write access to objectives" assumes access by record type. Authorization as built is by branch only, so the benefit is a tool's own restraint, not something the hub enforces. ADR-0083 repeats the assumption. |
| G2-22 | 0018 | "`Draft` is the state on creation": nothing enforces it; a create with `Approved` is accepted (suspected; the pipeline's code was not read). |
| G2-23 | 0020; 0083 (Proposed) | `finding` names the concern on `DesignFinding` and the observation on `DescriptiveEvidence`. ADR-0083 brings the two together without marking the difference. |

**Open questions in this group**

- **Trigger has arrived, outcome not recorded here:** lossless writes across schema versions (0024:15-17; G2-04); the change feed (0025:532-534; G2-10).
- **Open, with no later word:** whether `regarding` stays (0020:121-127); when a resolved finding may be archived (0020:115); aggregation thresholds (0021:126); migration through the store's endpoint for real data (0022:15-18); how a record with no status is withdrawn (G2-16); release pointers (candidate 0037); per-type merge filtering and a fragment-level conflict view (0025:213-215); the merge check scoped to what a merge changed (0025:239-241); whether the write queue stays once the store is fixed (0025:384-390); a commit that times out freeing the branch's turn (0025:425-427); a lease that refuses a second hub on one store (0025:436-437); `If-None-Match` (0025:517); a readiness gate, "not `Approved` while unaligned" (0060:145-147); a "practiced" figure (0061:93-94).
- **Cannot tell from the records:** cross-instance identity (0024:105-109); "minimum option count" as a check (0022:53).
- **Decided, and the record says so:** about twenty items, among them the coverage algorithm (ADR-0029), anonymization at export (ADR-0031), the identity of an item before its first write (ADR-0024), who may merge (ADR-0068), delegation trailers (ADR-0067) and the write queue.

Leads checked and dismissed: ADR-0023's open question is closed in the file; ADR-0021 and ADR-0016 number their decisions as cited; constraints 8, 10 and 12 agree with CLAUDE.md and the schema; every platform-check letter cited in the group exists.

### Group G3: ADR-0026 to ADR-0033 (versioning, categories, attestation, coverage, external references, export, identity, fragments)

29 findings: 2 high (G3-01 and G3-02, under High above), 15 medium, 12 low. All eight agree with `schema.json` and the constraint list, and ADR-0026, ADR-0028 and ADR-0029 each leave their rule in force clear. The weak point is missing notes: ADR-0063, 0067, 0068, 0070 and 0072 changed what these records describe and annotated them in part or not at all.

**Medium**

| ID | Records | Finding | Suggested fix |
|---|---|---|---|
| G3-03 | 0031; 0072 | "A full export loaded into an empty database reproduces the graph." ADR-0072 keeps `Workspace` and `MergeRequest` out of every slice, deliberately, so that is no longer so. ADR-0031 has notes for `Grant` and `CheckRequirement` and none for this, and no record gives the rule for which records outside `DesignRecord` belong in `full` (0031:9-10, 120-122; 0072:296-297). | A dated note under ADR-0031 decision 2 with the rule. |
| G3-04 | 0032 | The In brief and Status still describe a hub with no `oidc` resolver; it was built on 2026-11-05 (0032:9-10, 25-26). | A dated Status note; the In brief's last sentence corrected. |
| G3-05 | 0032; 0067 | ADR-0067 made a person's identity `(issuer, sub)` and made first-encounter registration depend on admission. ADR-0032 decisions 2, 3 and 8 carry no note (0032:109-118, 204-205; 0067:169-178). | Dated notes under the three decisions. |
| G3-06 | 0032; 0067, 0068; index | The index rows of ADR-0067 and ADR-0068 say they amend ADR-0032; ADR-0032 and its row say "annotated", although decision 7's "not modelled" was reversed. The index's own mirroring rule is broken (README:31-32, 123, 143-144). Same theme as G6-14. | "Amended by ADR-0067 (decisions 1 and 7) and ADR-0068" in ADR-0032's Status and row. |
| G3-07 | 0032 | Carrying a `User` copy onto a branch is decision 5. The text and the note of 2026-11-16 cite decision 4 for it (0032:113-114, 184-185). Confirmed. | A dated correction. |
| G3-08 | 0067; 0032 | ADR-0067's list of what it changes in ADR-0032 cites its own decisions 6 and 7 for bounding `header` (they are 7 and 8) and decision 5 for the hub's trailers (it is 6). ADR-0032's Status has the right numbers (0067:85-90). | A dated note correcting the three numbers. |
| G3-09 | 0027 | The category table describes `infrastructure` as "the identity type and the abstract roots". The schema now has nine `infrastructure` and nine `relationship` classes; four concrete records kept on `main` sit in a category the table does not describe, and ADR-0068, 0070 and 0072 do not list ADR-0027 (0027:42-49). | A dated note listing each category's classes today and restating what `infrastructure` covers. |
| G3-10 | 0027; 0031, 0071 | The first consumer ADR-0027 named for a relation-type registry, the exporter, was built as slices of class names with no registry. ADR-0027 records nothing, and Proposed ADR-0071 defers the registry again (0027:79-83; 0071:182-185). | A dated note under decision 5 saying what would now count as the trigger. |
| G3-11 | 0030; 0063 | "The seed carries no references or attachments." ADR-0063, accepted the same day, put two in the seed, made `externalRefs` a required source for imported data (constraint 20) and says ADR-0030 is annotated. ADR-0030 has no dated note at all (0030:235-236; 0063:101). Same as G4-16. Confirmed by search. | A dated note on ADR-0030; "annotated by ADR-0063" in its index row. |
| G3-12 | 0071 (Proposed); 0030 | ADR-0071 calls ADR-0030's meaning of an `ExternalRef` "sharpened". It withdraws ADR-0030's leading use: its Context, its first positive consequence and the schema documentation all give an objective's CASE competency as an `ExternalRef`. The hub would still accept one, so both readings stay in force (0071:45, 68-69, 233-237; 0030:27-28, 215-216). | ADR-0071's entry for ADR-0030 names the three passages as changed. |
| G3-13 | 0071 (Proposed); 0030 | Decision 12 gives `CTDL` as a value of `ExternalSystem`. The enum has no such value, and the record's own Open list treats it as still to come (0071:365, 509-510). Confirmed in the schema. | Correct the example, or add the enum change. |
| G3-14 | 0071, 0076 (Proposed); 0027 | `ExternalTarget` takes the `artifact` category on the reason "authored here", which its own decision 12 denies ("Not design. Its statement is the publisher's."). ADR-0027's `infrastructure` is where ADR-0030 put outward-pointing coordinates (0071:73-74, 386-388; 0076:255-257). | ADR-0071 decision 12 states the category with its reason; the case added to ADR-0076 open question 1. |
| G3-15 | 0071 (Proposed); 0031 | "Both classes are included wherever the records that point at them are in `slices.json`" reads as closure under references, which ADR-0031 rejects. No profile or slice can leave `statementText` out, so a deployment licensed to hold a framework's wording and not to pass it on has no export that complies. ADR-0031 is not in the on-acceptance list (0071:316-318; 0031:128-133). Suspected: `slices.json` was not read. | ADR-0071 decision 8 says which slice entries change and whether a profile drops the text. |
| G3-16 | 0033; 0030, index | What the unwritten ADR-0034 is to decide is spread over four records, and its trigger, "the first non-text item type", is now ambiguous: since ADR-0030 a picture option needs no ADR-0034 (0033:14-15, 77-79, 92-95; 0030:261-262; 0010:93-95). Nothing built is blocked. | A dated note on ADR-0033 restating the trigger and listing in one place what is promised. |
| G3-17 | 0032; 0068 | Of four deferred items, the one with no word since is "a `kind` or role on `User`". ADR-0068 answered it another way: roles are grants, and kind is read from the `agent:` prefix (0032:236-239). | A dated note under the item. |

**Low**

| ID | Records | Finding |
|---|---|---|
| G3-18 | Index rows for 0027, 0029, 0032, 0033 and others | Rows carry one half of each amends/amended pair. Rows 0002, 0025 and 0033 omit ADR-0030; row 0019 omits ADR-0029; row 0054 omits its amendment of ADR-0026. |
| G3-19 | 0033 | The In brief says ADR-0030 is "planned but not yet written", against the record's own Status note. |
| G3-20 | 0026, 0031 | Three statuses of other records are stale: ADR-0065 "not yet built", ADR-0059 "(Proposed)", ADR-0062 "(Proposed)". |
| G3-21 | 0031 | Five Status notes are out of date order, and three give successive rules for rewriting branch names. The rule in force is the fifth; nothing under decision 3 points to it. |
| G3-22 | 0031; 0062 | "A workspace hub's clone is the one place a route loads an export"; since 2026-11-02 a snapshot and a bring-in do too. |
| G3-23 | 0028; 0067 | A plugin writing "under that reviewer's identity" does so under `oidc` only as a service with a `Relay` grant. No note. |
| G3-24 | 0028; 0071 (Proposed) | ADR-0071 takes the opposite line on staleness to ADR-0028's open `regarding` item, and its planned note for ADR-0028 names decision 7 only. |
| G3-25 | 0032; 0028 | "A relationship document with no `createdBy` needs none either": `Attestation` holds a `User` reference in its key, so it needs the carried copy too (suspected). |
| G3-26 | 0033; 0028 | "Fragment-aware diffing stays in the plugin": since ADR-0028 the hub compares parts by `fragmentId` for the staleness read. |
| G3-27 | 0027 | Cites "ADR-0027's own two-client test"; the test is the development plan's. |
| G3-28 | 0031; 0067, 0065 | "The person's token" is a pseudonym in ADR-0031 and a signed credential in ADR-0067. "Profile" is an export setting in one and a connection setting in the others. |
| G3-29 | 0079 (Proposed); 0029, 0077 | `declared` names both a target set and a relation in the same read. ADR-0077's planned note for ADR-0029 is to say "what 'declared' means", and it would have two answers. Rename the relation before acceptance. |

**Open questions in this group**

- **Trigger has arrived, outcome not recorded here:** the relation-type registry (0027:79-83; G3-10); the seed gaining a CASE reference (0030:235-236; G3-11).
- **Open, with no later word:** a `reserved` list of retired property names (0027:80-81); a fifth schema category (0027:44-46; 0030:191-193; reopened by ADR-0076); a `regarding` on `Attestation` (0028:291-294); a revision count since `asOf`; withdrawing an attestation without a new verdict; structure in a claim; provisional coverage thresholds and a per-module threshold (0029:105-108); a verdict that names its alignment model (candidate 0043); hub-managed attachment endpoints; hash verification as a read; a shared `Asset` record; a vocabulary-mapped `@context`; history in the export; paging; a packaging convention; other serializations; `GenericFragment` and `parts`; the type version promised to ADR-0034.
- **Cannot tell from the records:** a cache for the attestations read; the clone's slice (the plan's question 4); a per-request cache for resolution.
- **Decided, and the record says so:** twelve items, among them the separate API service, `GET /api/v1/schema`, version negotiation (ADR-0059), delegation (ADR-0067) and `Fragment.text` becoming optional.

Leads checked and dismissed: ADR-0028 and ADR-0057 agree on decision 5; `FragmentSelector` and `FragmentRemoved` are a W3C term and a read state, not missing classes; no Proposed class needs a fifth category.

### Group G4: ADR-0054 to ADR-0064 (the API, derived values, `asOf`, metrics, capabilities, unaligned items, formative use, operator repair, the lesson)

24 findings: 1 high (G4-01, under High above), 13 medium, 10 low. Statuses match the index, the schema and the constraint list, with one wording gap (constraint 13). The weakness is upkeep after acceptance: "not yet built" and "planned" statements that later work made untrue, and two claimed annotations that do not exist.

**Medium**

| ID | Records | Finding | Suggested fix |
|---|---|---|---|
| G4-02 | 0064; 0003 | The same as G1-07: ADR-0064 says it annotates ADR-0003, and ADR-0003 has no such note. | See G1-07. |
| G4-03 | 0061; 0005, 0064 | "The ordered module-content view ... (unbuilt)": built on 2026-10-22, nesting formative items. ADR-0061 also names `ActivityGroupMember` and a "group-level" sequence in constraint 17's definition, with no pointer to the rename two days later (0061:43, 84, 101-103). | One dated note on ADR-0061. |
| G4-04 | 0055, 0059, 0062; 0065, 0067, 0068, 0070 | Five status notes still say "not yet built" of things built between 2026-11-01 and 2026-11-15. ADR-0059:25 also says "three capabilities" and names two (0055:33; 0059:24-35; 0062:102-106). | A dated "built" note beside each, with the capability identifiers. |
| G4-05 | 0057, 0058; CLAUDE.md constraint 13; `schema.json` | The two records say an `asOf` kept on a replace, or copied from a dataset, is checked. The constraint list and the schema comment say only a supplied value is (0057:138-140; 0058:98-100; CLAUDE.md:160). The rule is spread over five places. Which the code follows was not checked. | Reword constraint 13 and the comment to the records' rule; a short "rule as it stands" note at the head of ADR-0057 decision 5. |
| G4-06 | 0057; 0031, 0058 | Both items under Open have later answers the record does not point to, and it still calls ADR-0031 "planned and not yet written". The seed reload "deferred to Phase 7's toolkit" is past its phase (0057:166-168, 178-187). | A dated note under Open giving the state of each. |
| G4-07 | 0060; 0013; constraint 2; 0076 (Proposed) | Inside ADR-0060 the standing of the 2026-12-07 note is clear: decided, not built, separate from ADR-0076. Outside it, ADR-0013 and constraint 2 give the old condition with no pointer, and nothing says what builds the note if ADR-0076 is not accepted (0060:85-97; 0013:26-28; CLAUDE.md:149). | A note on ADR-0013 and a clause on constraint 2 now; one sentence in ADR-0060's note naming the unit of work that builds it. |
| G4-08 | 0060 | Two store behaviors the decision relies on have no lettered check: a `@min_cardinality` removed with instances present, and an empty Set written and read back. The note of 2026-12-07 repeats the operation on `targets` (0060:60-64). | Add the two probes before `targets` changes; record the result in a Verification note. |
| G4-09 | 0056, 0062, 0064; 0022 | ADR-0062 and ADR-0064, accepted the same day, give different routes for a breaking schema change over real data: the store's migration endpoint, and loading the new schema into an empty branch and posting the documents. The endpoint has no platform check, and ADR-0064's route rests on a check its own section does not cite (0062:135-137; 0064:73-79). | A dated note on ADR-0062 saying which route stands. ADR-0080's "adapter for existing data" then cites it. |
| G4-10 | 0058; 0079, 0080 (Proposed) | On the item-statistics read, `?unit=` filters by unit of measure. ADR-0079 gives `?unit=<id>` on coverage the meaning "a `Unit` record". ADR-0080 notes the field collision and not the parameter (0058:26; 0079:163; 0080:201). | ADR-0080 decision 9 names the parameter collision and says how item-statistics is addressed. |
| G4-11 | 0056, 0057, 0064; 0077, 0080 (Proposed) | A class rename changes the identifiers of that class's records, so an `asOf` recorded before the change names a state where the subject has another identifier. No record says what a read at that commit, the trace, or constraint 13's re-check does across such a change. ADR-0064's rename was moot on a reloaded seed; ADR-0077 and ADR-0080 would rename the records Narrative 1 reads (0056:106-107; 0064:85). Suspected: the code was not read. | ADR-0077 and ADR-0080 state what happens to records pinned before the change. |
| G4-12 | 0057; 0063 | Constraint 20 admits a dataset whose only source is an external reference, and ADR-0057 fills its omitted `asOf` with the branch head. It is then stored as pinned to "the state of the design the cohort met" when the cohort met none (0057:86-87, 96-101; 0063:73-74). | A dated note on ADR-0057 deciding the case. |
| G4-13 | 0079 (Proposed); 0056, 0057, 0060, 0063, 0064 | Beyond G3-01: four more accepted records state module-scoped reads as decisions, and ADR-0056 decision 1 names `ModuleObjective` and its fields. The cluster's on-acceptance lists name none of this (0079:36-38). | Annotate ADR-0056 decisions 1 and 2, or state once, as ADR-0064 did at 0064:89-91, which record is the key to reading the older names. |
| G4-14 | 0054; 0059 | Hono's typed client was to be evaluated as the basis of the client package in Phase 7. Phase 7 ended on 2026-10-21 and no note says how it came out. On an OpenAPI document the two records differ and neither says whether one exists (0054:126-129; 0059:204-206). | Dated notes under the two bullets of ADR-0054 decision 4. |

**Low**

| ID | Records | Finding |
|---|---|---|
| G4-15 | 0080 (Proposed); 0064 | ADR-0080 names the class, both junctions, constraint 6 and the name ADR-0064 set aside. It does not name constraint 4 (absorbed by its decision 5), the response names of ADR-0064 decision 5 (`kind: "lesson"`, `summary.lessons`), or the both-sides junction naming from which `SubunitLink` departs. |
| G4-16 | 0063; 0030 | The same as G3-11. |
| G4-17 | 0083 (Proposed); 0057 | Consistent with ADR-0057. But ADR-0083 states a limit on a rule ADR-0057 owns and lists only ADR-0020 for annotation, and constraint 13's wording names no fields. |
| G4-18 | 0059 decision 3; 0067 | "Reads ... need no identity": under `oidc` every read but discovery needs a token. The decision also says "one of three ways" above four bullets. |
| G4-19 | 0055, 0057, 0059 | Three In briefs are out of date: ADR-0057 calls the attestation "future"; ADR-0059 "proposes"; ADR-0055 describes one store where there are now two. |
| G4-20 | 0054 | Its numbering note says 0028, 0030 and 0031 are unwritten. |
| G4-21 | 0054 to 0064 | Missing sections are mostly harmless: checks are named in the text, alternatives weighed in Context. Small gaps: ADR-0058 cites no check for its hub-side filter or the field removal; ADR-0057 never weighs resolving the commit from the administration date; 0054, 0055 and 0064 have no Related section. |
| G4-22 | Index rows for 0056 to 0059 and 0062 | Rows omit relations the records state (ADR-0056 superseding ADR-0007 and ADR-0029 in part; ADR-0058 superseding ADR-0009 decision 1; later annotations). |
| G4-23 | 0062, 0057 | "The hub's seventeen rules" (there are now 34 numbers). In ADR-0057 the proposal's original status sentences are fused onto the end of a later note. |
| G4-24 | 0026, 0029, 0031 | ADR-0029's In brief says decisions 4 to 7 were reversed; its Status and ADR-0056 say 4 to 6, with 7 moot. |

**Open questions in this group**

- **Trigger has arrived, outcome not recorded here:** the typed-client evaluation (0054:126-127); projections and cadence for a breaking change, "when the first such change is proposed" (0059:229-230; see G4-01); the seed reloaded through the API (0057:166-168); no browser surface for repair "until a deployment with an authenticated identity resolver exists" (0062:303-304; `oidc` is built).
- **Open, with no later word:** OpenAPI generation; compression of large request bodies (0055:190-191); a WOQL query when a course outgrows per-request reads (0056:144-146); a `measure` enum beside `unit` (0058:79-80); where plugin-owned data lives (candidate 0040); encouraging alignment without requiring it (0060:99-103, which ADR-0079 decision 6 would partly build without naming the question); building the `targets` change (G4-07); a `purpose` on a formative use; a "practiced" coverage figure; the same item twice in one activity; the alignment read's module scope omitting unaligned items used only in activities (0061:129-130); `PUT /users/:id`; a non-destructive route for schema changes over real data (G4-09); the meaning of `asOf` on an imported dataset (G4-12).
- **Cannot tell from the records:** the migration endpoint (never exercised); whether an OpenAPI document exists; whether any client writes `ActivityItemLink`; `check` as a scheduled job; a published hub image.
- **Decided, and the record says so:** about twenty items.

Leads checked and dismissed: ADR-0059's wording for candidate 0040 is correct; ADR-0056's supersessions are mirrored in ADR-0007, 0019 and 0029; ADR-0079 decision 4 keeps ADR-0061's "practiced" figure open, consistently; ADR-0083 decision 4 is consistent with ADR-0057.

### Group G5: ADR-0065, 0066, 0072, 0073, 0074 (the workspace hub, its file store, linked workspaces, the vocabulary, the path read)

25 findings: no high, 11 medium, 14 low. All five are accepted and built. `schema.json` matches ADR-0072's two tables field for field, and constraints 27 to 33 are in CLAUDE.md.

**Medium**

| ID | Records | Finding | Suggested fix |
|---|---|---|---|
| G5-01 | 0065, 0068; 0072 | ADR-0065 decision 4 and ADR-0068 decision 9 still describe cloning a colleague's branch, with a warning. ADR-0072's build removed that clone. ADR-0065's only correction is a Status note that names decision 2; ADR-0068 decision 9 has no note at all; no record says whether the warning still exists (0065:236-244; 0068:313-316; 0072:73-74). Same as G6-04. | Dated notes under ADR-0065 decision 4 and ADR-0068 decision 9. |
| G5-02 | 0065 | The 30 October review's point still holds and has grown. Decision 6 is 7 lines under about 135 lines of notes; decision 7 is 4 under about 97. Delivery's rule in force is not under decision 6 at all but in a Status note 330 lines above it. Whether push is a route or a program action is stated four ways in decision 7 (0065:321-348, 433, 496-554). | A dated "rule in force" passage at the top of Decision, or a short superseding record for decisions 2, 6 and 7 as they stand after ADR-0072. |
| G5-03 | 0065, 0066, 0073 | Three In briefs say the decision is unbuilt. ADR-0066's also says a second decision on TerminusDB as a local store is still to come. Each Status says otherwise (0065:11; 0066:7-11; 0073:13-14). | A dated sentence at the end of each In brief, as ADR-0072 and ADR-0074 have. |
| G5-04 | Index rows for 0065, 0066 | ADR-0065's row calls the parent rule unbuilt; it was built on 2026-11-20. ADR-0066's row says a decision is pending that its own Status cell reports taken (README:141-142). | An index change. |
| G5-05 | 0065 | Two "not yet built" statements were never closed: the push gate (built 2026-11-15) and the keychain that keeps decision 7's secret (built 2026-11-07 and 08) (0065:76-77, 546-557). | Two dated notes. |
| G5-06 | 0072 | The record's last word on release is "no version of the app carries this yet"; CLAUDE.md says the app has carried it since 0.2.0. No ADR mentions a 0.2.0 release (0072:86-88). See G6-07. | A dated note naming the release and whether instances had their schema loaded first. |
| G5-07 | 0066 | Two questions from the Windows rehearsal (refuse or warn on a folder inside a synced directory; pin the folder to the device) and the folder's default location were left to the desktop program. It has shipped releases from 0.1.0 to 0.2.2; no record says what was decided (0066:362-374, 403-409). | A dated note recording the decision, or saying they are still open. |
| G5-08 | 0076 (Proposed); 0074 | Under ADR-0076 both of ADR-0074's worked paths fail its own checks. The prerequisite closure from `LearningObjective` would end at the parent class, and a repetition "must end at the class it starts from (or a kind of it)". `>assesses >generatedBy` would step along a field the parent lacks. Lint's prerequisite rules use that closure. ADR-0076 concedes "the path read's examples" change and omits ADR-0074 from its list (0074:38-39, 117-120; 0076:146-148). Confirmed by the lead. | ADR-0076 adds ADR-0074 and says how a closure over a retyped field is written. |
| G5-09 | 0080 (Proposed); 0073 | ADR-0073 holds the word "level" for a coverage level. ADR-0080 uses it for a unit's standard level and notes only the `LearningMetric.unit` collision. `UnitLevel` also includes `Program`, an avoided word, without carrying over the exception ADR-0078 arranged (0073:173-174; 0080:90, 102, 201-203). | ADR-0080 section 9 weighs "level" against the held word and carries the exception. |
| G5-10 | 0071 (Proposed); 0074 | ADR-0071, revised twice on 2026-12-07, still lists the path read as something to add later. ADR-0074 built it on 2026-11-30, and ADR-0081 already relies on it (0071:319-322, 508). Confirmed. | Revise ADR-0071. |
| G5-11 | 0073 | Open question 5 (generate the working document from the file) was "decided as recommended", and the recommendation was to revisit once the Chosen column was filled. It was filled the same day. Alternatives gives a different trigger. Nothing since; five Proposed records now plan hand edits to both files (0073:264-267, 291-293). | A dated note saying which trigger governs and whether the revisit happened. |

**Low**

| ID | Records | Finding |
|---|---|---|
| G5-12 | 0066 | Decision 5's built note is corrected only by a Status note 185 lines above it; decision 3 has no note that its end was reached. |
| G5-13 | 0065, 0072 | From 2026-11-20 notes say "desktop hub", "desktop app" and "the instance" for what the decisions call "workspace hub", "desktop program" and "the remote". "Desktop hub" is defined nowhere. |
| G5-14 | 0072 | Constraints 27 to 33 are cited by range. Constraints 30 and 33 are stated nowhere in the record. |
| G5-15 | 0072, 0073, 0074, 0065 | Choices made while building are listed as "open to overrule" and never closed: twelve in ADR-0072, seven in ADR-0073, five in ADR-0074, three places in ADR-0065. Two of ADR-0072's depart from the letter of its decisions 3 and 5. See G6-27. |
| G5-16 | 0066, 0065 | Check AH is cited as a reopening trigger and was never written; the letter is not reserved in the script. "Sidecar" means TerminusDB here and the hub on Node since ADR-0069. Confirmed. |
| G5-17 | 0074; 0059, 0021; 0080 | ADR-0074 adds a capability and annotates nothing, so ADR-0059's notes no longer list every capability; ADR-0021 lacks a pointer to the new refusal. |
| G5-18 | 0080 (Proposed); 0074 | "The path read already stops at a node it has visited, so a cycle ... would not hang a read" is true of the path read. Coverage, module content and the trace are separate walks that ADR-0080 would send through nested units. |
| G5-19 | 0076, 0077, 0080, 0082 (Proposed); 0073 | New terms enter the vocabulary "in the pull request that builds this record". ADR-0073 built a route for names that wait on an unbuilt decision (`until`); under the drafts the new words would be unheld between acceptance and build. ADR-0080 names only the document, which the check refuses when changed alone. |
| G5-20 | 0072; 0076, 0077 (Proposed) | "Target" already names the branch a merge request and a check requirement point at. ADR-0076's open question 3 does not weigh that use. |
| G5-21 | 0065 | "Nothing changes for a client that talks to a remote hub directly": three things since have. |
| G5-22 | 0066 | Decision 1's list of what a local store need not implement no longer describes the file store. |
| G5-23 | All five | No Related section. Index rows for ADR-0065 and ADR-0066 do not mirror later amendments and annotations. |
| G5-24 | 0074, 0066, 0065, 0073; 0071 | Seven passages cite numbered items of `SESSION.md`, a file rewritten at every session's close. |
| G5-25 | 0074 | Five limits become a published contract with no reason or measurement given. |

**Open questions in this group**

- **Trigger has arrived, outcome not recorded here:** the synced-folder questions and the folder's default location (G5-07); the schema loaded on instances before the app's next release (G5-06); generating the vocabulary's working document (G5-11); the push gate and the keychain (G5-05).
- **Open, with no later word:** pseudonymous clones (0065:49); the local token becoming scoped tokens (0065:84-85); a way past a 412 by replaying unpushed commits (0065:460-461; 0072:365-367); a diff format of the API's own (0066:227-228); the snapshot budget "to be revisited against the largest real bank" (0066:321-322); a lock file synced to a second machine (0066:364-365); a hub still taking local commits on a workspace linked elsewhere (0072:109-119); a merge request as a design record; reviews before merging; a command line and translations for the vocabulary; nested repetitions and "no such step" in a path; the build choices "open to overrule" (G5-15).
- **Cannot tell from the records:** the clone's slice; a local preview of a merge (0065:348-349); workspaces held by a program not yet upgraded (0072:356-358); whether Lint's prerequisite rules were built on the path read.
- **Decided, and the record says so:** the numbered open questions of ADR-0072 (five), ADR-0073 (five) and ADR-0074 (seven) each open by saying who decided, when and how. This lead from the mechanical pass was dismissed.

Leads checked and dismissed: ADR-0021 has a decision 3 as cited; ADR-0074 names no `Module`, `Lesson` or `ModuleObjective` class; ADR-0073 itself says nothing about "unit", "module" or "target".

### Group G6: ADR-0067 to ADR-0070 (authentication, authorization, the desktop program, checks and gates)

34 findings: 1 high (G6-01, under High above), 16 medium, 17 low. All four are accepted and built, and no decision in them disagrees with `schema.json`. Each is now read through a dozen or more dated notes, and all four In briefs still say "not built".

**Medium**

| ID | Records | Finding | Suggested fix |
|---|---|---|---|
| G6-02 | 0070; 0025; CLAUDE.md | The order of refusals on a merge is stated differently in four places. ADR-0070 decision 6, ADR-0025's reciprocal note and CLAUDE.md put the whole gate after the merged-state check. ADR-0070's build note puts `bring_in_first` before it and `checks_failed` before `checks_pending`. Nowhere says where ADR-0072's `request_required` falls (0070:436-437, 140-143; 0025:58-60). | One "rule now in force" note under ADR-0070 decision 6 listing every refusal of a merge in order. |
| G6-03 | 0070; 0072, 0065 | Decision 8 and three of its build notes send the remote's verdicts and a person's overrides through deliver and its dry run, which ADR-0072 removed. The notes of 19 and 20 November speak only to decision 6 (0070:481-484, 179-181, 234-236; 0072:348-351). | A dated note under decision 8. |
| G6-04 | 0068; 0072, 0065 | The same as G5-01, from ADR-0068's side: decision 9 has no note at all, and it is absent from ADR-0072's list of what it annotates. | See G5-01. |
| G6-05 | 0068; 0067; `schema.json` | "An agent acting on its own owns its branch" and "Create a branch: any registered `User`". Since 2026-11-01 an agent's own credential creates no branch on a remote hub. No note; the schema's `GrantRole` comment repeats the clause (0068:188-189, 211, 219; 0067:549-551). Confirmed in the schema. | A dated note under decision 3 and under the row; the comment corrected at the next schema change. |
| G6-06 | 0067; 0069; index | ADR-0067's Status, decision 2's note and its index row say the desktop program's sign-in is unbuilt. ADR-0069 records it built and released from 2026-11-11, and ADR-0067's own notes of 15 and 16 November describe fixes to it (0067:60-61, 252-255; 0069:27-28). | A dated Status note; the index row changed. |
| G6-07 | 0069; 0072 | ADR-0072 gave the program an installation identifier, linking, and merge requests in place of delivery. ADR-0069 has no note for any of it. No record mentions release 0.2.0, and the index row stops at `desktop-v0.1.5` where the file reaches `desktop-v0.2.2` (0069:141, 206-208; 0072:228-229, 346-352). | A dated note in ADR-0069 for 2026-11-20 and release 0.2.0; the index row brought up to date. |
| G6-08 | 0067, 0068, 0069, 0070 | All four In briefs give the build state of acceptance day: "not yet built", "nothing of the program is built yet", "nothing is built", and ADR-0068's still says "The proposal is" (0067:10-12; 0068:4, 9; 0069:8-9; 0070:10-11). | A dated line added to each. |
| G6-09 | 0067 | Open questions 2 (the provider for a hosted demonstration) and 3 (revocation) carry no decision line, and "stand with their recommendations" does not say whether the recommendations were adopted (0067:19-20, 590-595). | A dated note under each: decided as recommended, or open with its trigger. |
| G6-10 | 0068; 0067 | Decision 4's permission table has twelve rows. At least eight more exist only as prose in Status notes. The full-export rule was set, built and reversed across three notes, while open question 1 and ADR-0067's Verification note still state the withdrawn rule (0068:208-221, 89-124, 229-274, 362-364). | A superseding record for the permission table, or a dated "table now in force" block that names `authorization.ts` as its source. |
| G6-11 | 0070 | None of the twelve decisions has a note beneath it. Fifteen dated notes, all in Status, change decisions 2, 4, 6, 8 and 10, so a reader who goes to "Decision" reads text that is wrong in at least five places. The index's own rule is that a stale statement gets a note directly beneath it (0070:43-290 against 336-506; README:16-19). | A one-line dated pointer under each changed sentence; "rule now in force" passages for decisions 6 and 8. |
| G6-12 | 0067 | Decision 8 and a Consequence say an agent named directly in `Armature-User` still writes under `header`. Decision 10 as built refuses that on every remote hub, and only Status notes 400 lines above say so. Status also still lists "a service told from a person by the absence of a `name` claim", replaced on 2026-11-12 (0067:468-470, 676-677, 64-65). | Dated notes at the three places; one "rule now in force" passage for decisions 1 and 4. |
| G6-13 | 0032, 0015, 0031; 0067, 0068 | ADR-0032 and ADR-0015 have no note that first encounter needs admission or that the user list is closed to most callers under `oidc`. ADR-0031 has none for the export changes (see G3-02), and ADR-0068's list of what it annotates leaves ADR-0031 out. Same ground as G1-14, G3-04 and G3-05. | Dated notes on the three records. |
| G6-14 | Index; 0067, 0068; 0032, 0015, 0021, 0025, 0065 | The index says ADR-0067 amends ADR-0032 and ADR-0068 amends five records. Each target, and its row, says only "annotated by". The two files say "amend or annotate" without choosing (README:31-32, 143-144). Same as G3-06. | Decide for each target which word holds; change rows and Status sections to match. |
| G6-15 | 0070; 0025 | The same as G2-10: the event feed was built without naming candidate 0046 or noting ADR-0025's deferral. | See G2-10. |
| G6-16 | 0068 | Two rules for an ownerless branch after the migration window: the decision lets an administrator write it; the build's choice, "open to overrule", says an administrator alone writes nothing. The window's close is the one part still unbuilt (0068:200-202, 36-40). | A dated note saying which rule holds when the window closes. |
| G6-17 | 0070; 0065 | ADR-0070's reciprocal note on ADR-0065 gives a push's override the trailer name `Armature-Check-Override`, which the remote refuses from every client. ADR-0070 renamed it three days later; no further note went on ADR-0065 (0065:80-81; 0070:160-162). | A dated note on ADR-0065. |

**Low**

| ID | Records | Finding |
|---|---|---|
| G6-18 | 0069; 0065 | ADR-0065's note has the program hand the pairing key to its hub in an environment variable; ADR-0069 forbids a secret in the sidecar's environment. No record says how a tool the program launches receives the key. |
| G6-19 | 0067, 0069, 0065 | One value has four names (per-launch secret, local token, pairing value, pairing key), and "per-launch" has been untrue since 2026-11-05. |
| G6-20 | 0067, 0068 | "The workspace manager" occurs in two places and no other record; what was built is the desktop program. |
| G6-21 | 0067 | Verification still opens "None yet. Before acceptance", its notes are out of date order, and the trailer test is never reported run. ADR-0068's section is clear. |
| G6-22 | 0070 | No note under Verification says the build's listed tests ran. |
| G6-23 | 0068, 0070; CLAUDE.md | Constraint 23 in the list carries a clause that ADR-0070 makes a permission row, not an invariant. Constraint 22 adds "naming persons", which ADR-0068 lacks. Constraints 21 and 24 match. |
| G6-24 | 0070; 0068 | An absent `branch` means every branch on `Grant` and `main` on `CheckRequirement`. Sibling classes, opposite meanings, no reason given. |
| G6-25 | 0067, 0068; 0015, 0032 | "Authenticate" means running sign-in in three records and checking a credential in ADR-0067. |
| G6-26 | 0070 | The reason for keeping `checks.json` away from the routes covers less than it says: any local tool can satisfy the gate by posting a passing run. |
| G6-27 | 0067, 0068, 0069, 0070 | Fourteen passages leave as-built choices "open to overrule". Only one records Amos's decision. See G5-15. |
| G6-28 | Index | ADR-0070's row opens "built in part" and then reports every part built. |
| G6-29 | 0069; index | The In brief and the index say a spike on four machines; the Verification table has five columns. Confirmed. |
| G6-30 | 0071 (Proposed); 0070 | ADR-0071 still calls ADR-0070 "(proposed)". Confirmed. |
| G6-31 | 0068; 0072 | Open question 2 was answered by ADR-0072, and only a Status note says so. |
| G6-32 | 0067 | Decision 2 has Quiver and the Storyline bridge sign in themselves; decision 10 sends a local tool through the workspace hub. Decision 6's promise that two documents will say which trailers the hub vouches for met its trigger on 2026-11-01. |
| G6-33 | 0067; 0072 | The rule about hub-written trailers lives in decision 6; its Status has no note for ADR-0072's fifth trailer. |
| G6-34 | All four | No Related section. The later records that changed each are found only by reading every note. |

**Open questions in this group**

- **Trigger has arrived, outcome not recorded here:** the documents that say which trailers the hub vouches for (0067:389-391); the program's own sign-in (G6-06); deliver's dry run carrying the remote's verdicts (G6-03); the program's part of ADR-0072 (G6-07).
- **Open, with no later word:** ADR-0067's open questions 2 and 3 (G6-09); what would reopen decision 10 (token exchange, or a person's grant to an agent); mutual TLS; branch-scoped reading, which waits for a study (0068:360-365); the migration window's close (G6-16); a branch's identity in a grant beyond its name (0068:202-204); a provider's groups feeding grants; a paired tool's row in the Tools list (0069:130-132); the next Node line before Node 22's end of life in April 2027 (0069:311-313); an event log the hub keeps; persisted check runs; server-sent events; scoped tokens; synchronous checks; commits of a deleted branch in the feed; whether a merge from a parent other than `main` is gated (G6-01); the as-built choices "open to overrule" (G6-27).
- **Cannot tell from the records:** the trailer test; whether the listed tests ran (G6-22); notarization; Quiver's and the Storyline bridge's own sign-in; the editor for allowed origins.
- **Decided, and the record says so:** ADR-0070's five numbered open questions each carry their decision in the file. This lead from the mechanical pass was dismissed.

Leads checked and dismissed: `schema.json` agrees with `Grant`, `CheckRequirement`, `CheckLevel`, `User.issuer` and the role names; ADR-0015, ADR-0032 and ADR-0067 agree on the default resolver, on who may be a commit's author and on where `User` documents are made.

### Group G7: ADR-0071 and ADR-0075 to ADR-0083 (the alignment-target records; all Proposed)

39 findings: 3 high (G7-01, G7-02 and G7-03, under High above), 24 medium, 12 low. The lead of this review drafted this cluster, so this group was read by a reader told to be skeptical of it. Names, decision numbers and open-question counts agree across the cluster and the index, and no text still treats `TargetLink` as a class. Two records (ADR-0075, ADR-0078) are overtaken and nothing in force depends on them.

**Medium**

| ID | Records | Finding | Suggested fix |
|---|---|---|---|
| G7-04 | 0077; 0083 | Decision 3 gives "a job aid in place of training" as an example of `Delegated`, then says a target met by something other than training is taken on. It points to ADR-0083 for "what was built", and ADR-0083 says the non-training responses of its one design "have no records to point at" (0077:130-136; 0083:157-158). | Drop the example or state the test (in this design's scope or not); say the link exists only where the response is a record. |
| G7-05 | 0071; 0081 | Since the second revision one class and one relation enum carry both outside mappings and links between a design's own targets. That is the shape the cited research and candidate 0042 advise against ("keep local structure and external mapping in different classes"). Status still says the local half "is not decided here", and no Alternatives entry answers the research (0071:22-25, 393-408). | Status says what of candidate 0042 is adopted and what is departed from, with the reason under Alternatives. |
| G7-06 | 0080, 0077, 0079; CLAUDE.md | Only constraints 3 and 6 are given a fate. Constraint 4 is not named; constraint 7 names `ModuleObjective` and "the module's placements" and no record restates it; constraint 2's end rests on the ADR-0060 note alone; constraints 0 and 1 name `Module.course` and `itemsWithoutObjective`. | One row per numbered constraint in ADR-0080 decision 6 and ADR-0077 decision 8: kept, restated or withdrawn. |
| G7-07 | 0071; 0081, 0077 | ADR-0071 states an engine refusal only for an outside subject. Self-alignment and "`judgedHash` ... outside targets only" sit in a table with no word on enforcement, so ADR-0081's "ADR-0071 has the engine refuse both" is half supported and "three more constraints" is unsure. ADR-0077 has the same gap for `role` on a declined declaration and `depth` without `depthScale`. | Each record lists its new rules once, each marked "engine, numbered when built" or "convention, not checked". |
| G7-08 | 0071 | Checks AR and AS are not in the script. The body cites AR in the present tense as evidence ("Check AR ... demonstrates it"), and line 288 cites AR for what AS3 is to show (0071:99, 287-288, 451-462). Confirmed. | "To be written and run"; future tense; AS3 at line 288. |
| G7-09 | 0071 | The In brief says a verdict "goes stale when, and only when, that alignment or the framework's wording changes". By decisions 3 and 7, a wording change leaves the verdict current until someone rewrites `judgedHash`; a target stored with text and no hash has nothing to compare (0071:12-14, 290-292, 462). | Revise the In brief and the first positive consequence; name the read that lists alignments whose hash differs from the target's. |
| G7-10 | 0071, 0081; 0079 | `Proposed` has two meanings (any mapper's unaffirmed draft; an agent's suggestion), and no record says who moves an alignment to `Active`. ADR-0079 counts only `Active` alignments, so its figures depend on the answer (0071:271-273; 0081:90). | ADR-0071 decision 6 defines the two values and the transition once. |
| G7-11 | 0077, 0079 | "Declared" names three things: any declaration whatever its disposition, the set of targets taken on, and a relation counting inner units. No record says how a target that is `Declined` and still reached is reported (0077:150-154; 0079:94, 109). Same as G3-29. | Rename the set or the relation; add the declined-but-reached case. |
| G7-12 | 0079, 0081; 0056 | For a unit that declares nothing, ADR-0079's default answers "nothing declared"; ADR-0081 says its scope is what the units inside take on. Today's course form returns each module's declarations, so the new default equals today's read for a module only (0079:155-159; 0081:66). | ADR-0079 says whether `declared` falls back to `within`, and how today's course form is asked for. |
| G7-13 | 0079, 0082 | ADR-0079 says a kind "supplies a default" and names none. ADR-0082 gives `kind` no effect on coverage, yet foresees engine checks by kind (0079:99-101; 0082:119-122, 292-293). | Delete the sentence or name the default; ADR-0082 says whether the hub ever acts on `kind`. |
| G7-14 | 0077 | Four passages describe the first draft: "`unit` accepts four classes by rule, not by type" (it is now typed `Unit`); adoption "left possible"; depth still waiting. The title and In brief name four levels and omit `depth`, `depthScale` and `assessedHere`. Decision 5 calls adoption one of ADR-0076 decision 7's two shapes, which are families and kind fields (0077:271-272, 251-253, 218-221). Confirmed at 0077:271. | Revise the four passages, the title, the In brief and the index row. |
| G7-15 | 0079 | Three passages were written for three relations and four levels ("the other two return counts", "three relations at four levels"). There are now four relations at any depth. Open question 2 does not cover `anchored`, and the In brief omits `anchored` and `within` (0079:112-114, 120, 226). | Revise. |
| G7-16 | 0080; 0064, 0082 | "Four types leave, three arrive": six classes in `schema.json` leave, and `Program` was never built. "A mechanical rename": `Module.course` and `Module.sequence` become new link records and every identifier changes class, which ADR-0082 decision 4 calls operator work. "`Lesson` in October" was a rename, not a new class (0080:204-207, 303, 71-72). | Correct the counts; say who converts kept data. |
| G7-17 | 0083, 0080, 0076, 0079, 0077; index | The status vocabulary has "Amended by" and no "annotated". By precedents in the same records, a field added to `DesignFinding`, `Module.course` struck from ADR-0004's list and ADR-0011's rule changed are amendments. "Supersede in part" of ADR-0007 and ADR-0064 leaves no decision of either in force (README:34-42). | The five lists say "amend" or "supersede decision N", and say what of ADR-0007 and ADR-0064 stays binding. |
| G7-18 | 0082, 0076; 0011, 0024 | A generic or outside target carries no state. ADR-0011's placeholder (a `Draft` objective) has no equivalent for a prerequisite end of another kind, and ADR-0024 decision 5 (tools retire, never delete) has no value to set on a topic or an action (0082:99-106, 135-136). Same ground as G1-24 and G2-16. | An open question in ADR-0082 on the lifecycle of a generic target. |
| G7-19 | 0076, 0080, 0081 | Only coverage gets a record. The alignment read, the module-content read (a route by module, `kind: "lesson"`) and the trace change with no decision or open question on their new shape. ADR-0081's "a read reports that" names no read (0076:297-301; 0080:205-206; 0081:101-103). | An open question per read. |
| G7-20 | 0071 | The same as G5-10 and G6-30: the path read is built and ADR-0070 is accepted; neither statement was updated in the December revisions. | Revise. |
| G7-21 | 0082; 0076 | Decision 1 is unconditional ("never as its type") though no fitted skill model was written out, and the reopening condition covers only two generic kinds needing different handling. Verification counts three departures from "one type with kind fields"; the objective keeping its class and no set record make five, and ADR-0076 describes the same result as "neither shape is adopted whole" (0082:83-85, 278-293). | Verification matches ADR-0076's note; a reopening condition for decision 1 (stage 1 of the knowledge-components plan). |
| G7-22 | 0082 | Open question 2 lists "understanding" as a kind waiting to become a known kind of generic target. Open question 6's recommended line makes an understanding a `LearningObjective` (0082:245-246, 260-263). | Drop "understanding" from question 2, or say which sense waits. |
| G7-23 | 0082, 0071 | Each record points at the other for the manifest of an outside framework. ADR-0071 says it has no home yet; ADR-0082 writes as if it were part of how an outside set is held (0082:200-201; 0071:339-344). | ADR-0082 decision 9 says the manifest is undecided and held in ADR-0071's Open list. |
| G7-24 | 0083; 0076, 0077, 0082 | Three records state "a diagnosed cause is a finding" as settled while ADR-0083's own acceptance check is not run, and its one design uses the link once among seven responses. `addressedBy` is also said to hold "a declaration ... withdrawn", though its records must exist after the write (0083:160-166, 88-90, 113-114). | Make the check a condition of acceptance; define "withdrawn". |
| G7-25 | 0077; 0080 | Three fields rest on one curriculum map, and `assessedHere` on a reading of a letter its source does not define. The confirmation the decision asks for is not an open question. ADR-0080 waits on the same map's other undefined letter; ADR-0077 adds a field for this one (0077:183-195). | An open question for `assessedHere`: add now, or wait as ADR-0080 open question 7 does. |
| G7-26 | 0071; 0077 | Decision 5 says "both real designs that cite outside frameworks" have artifacts or units name outside targets directly. The same record and ADR-0077 describe the clerkship as relating its objectives to activities and declaring none. One design is then left behind the reversal of the first draft's rule (0071:256-257, 35-41; 0077:69-71). Suspected: the hand encodings were not available to the reader. | Say one design, or name the clerkship artifact that points at an activity directly. |
| G7-27 | 0080, 0081 | ADR-0080 states a three-condition pass rule, reports the third unmet and gives no verdict. ADR-0081's first condition is met only after a change made on seeing the data, on a source added during the test, and not tried again (0080:252-273; 0081:188-198). | Each Result states the verdict in a sentence; ADR-0081's condition 1 labeled "met after revision; not retested". |

**Low**

| ID | Records | Finding |
|---|---|---|
| G7-28 | 0071 | `CTDL` given as a value of `ExternalSystem`; the same as G3-13. |
| G7-29 | 0071; 0082 | First-draft wording survives ("this objective", "the item", "a junction toward the outside"); a course as a later subject contradicts Alternatives. ADR-0082 says ADR-0071 was revised to point at it, a third revision its Status and index row do not record. |
| G7-30 | 0071, 0081, 0082 | ADR-0071's Status states no dependence on ADR-0076, whose class types its fields. No record gives the order in which the nine can be accepted. |
| G7-31 | 0076; 0082 | Status and Related present ADR-0078 as current and omit ADR-0080 and ADR-0081. The In brief credits the review and four designs with showing knowledge components and misconceptions, which those designs did not hold. |
| G7-32 | 0075, 0078 | "Overtaken" is not in the status vocabulary. ADR-0075 keeps the old class name `ExternalAlignment` and British spelling. |
| G7-33 | 0080; 0078 | `Program` kept as a level value without ADR-0078's allowed use for the avoided word; the same as G5-09. |
| G7-34 | 0081; 0071 | Open questions 1 and 2 ask what ADR-0071 decisions 2 and 13 state as decided. ADR-0071's key allows both A to B and B to A, which "in one direction" may be read to exclude. |
| G7-35 | 0080 | Refusing a cycle is the first write rule that walks the graph. It has no number and no check planned, and the record does not say why this shape is refused when prerequisite cycles are left to the linter. Decision 5 also makes a course's modules share a unique sequence, which `Module.sequence` never had to. |
| G7-36 | 0071, 0076 to 0081 | Related sections miss records their own text cites (for example ADR-0076 lacks 0080 and 0081; ADR-0080 lacks 0076 and 0082). |
| G7-37 | 0083, 0082 | ADR-0083's alternatives do not weigh the commit's reason (ADR-0025 decision 2) as the place to say which finding a change answers. ADR-0082 decision 3's second test restates ADR-0017's rule without citing it. |
| G7-38 | 0071, 0076 | The category of `ExternalTarget`; the same as G3-14. |
| G7-39 | Index | The row for ADR-0077 repeats the title's four fixed levels. |

**Open questions in this group**

The cluster lists 33 numbered open questions that are still open, each with a recommendation: ADR-0076 (4), ADR-0077 (3), ADR-0079 (6), ADR-0080 (7), ADR-0081 (3), ADR-0082 (6), ADR-0083 (4), and ADR-0071's Open list (about 10 items). Counts agree between every In brief, index row and section. Beyond those:

- **Open and not listed as a question:** `assessedHere` awaiting a second design (G7-25); the lifecycle of a generic target (G7-18); the shape of the alignment, module-content and trace reads (G7-19); the fate of constraints 2, 4 and 7 (G7-06); the acceptance check of ADR-0083, not run; checks AR and AS, not written; the cycle refusal's number and check (G7-35); the order in which the records can be accepted (G7-30).
- **Asked in one record and stated as decided in another:** whether links chain, and which end is the subject (ADR-0081 open questions 1 and 2 against ADR-0071 decisions 2 and 13).
- **Left to other work:** the approach a set follows; kinds of objective and critique by kind (the objectives tool); whether the knowledge component earns a class (its plan's stage 3); a misconception's trigger; the manifest for an outside framework.
- **Decided since they were asked:** ADR-0075's seven questions and ADR-0078's four, by ADR-0076 and ADR-0080; ADR-0076 decision 7 by ADR-0082; ADR-0077's depth question.

Leads checked and dismissed: "relation absent" is stated consistently in ADR-0071 and ADR-0081; ADR-0076's description of ADR-0011 is accurate as far as it goes; ADR-0083's claim that a finding's subject is already a set of design records is true in `schema.json`.

## Patterns across the collection

These are the opportunities for improvement. Each gathers findings that share a cause, so one piece of work can clear many.

### 1. The rule in force is hard to find in seven records

The review of 30 October said that later-change blocks in ADR-0065 to ADR-0068 "contradict earlier sentences in the same Decision section" and that the current rule was expensive to discover. That still holds and has spread.

| Record | Where the rule is scattered | Finding |
|---|---|---|
| ADR-0025 decision 7 | What a write without `If-Match` gets when another commit lands first: eight notes, each revising the one before | G2-13 |
| ADR-0065 decisions 2, 6, 7 | Delivery's rule in force is in a Status note 330 lines above decision 6 | G5-02 |
| ADR-0067 decisions 1, 4, 8 | Whom a token resolves to; an agent's writes under `header` | G6-12 |
| ADR-0068 decision 4 | The permission table: 12 rows in the decision, at least 8 more in Status notes | G6-10 |
| ADR-0070 decisions 6, 8 | The order of refusals on a merge; where verdicts and overrides travel | G6-02, G6-03, G6-11 |
| ADR-0031 decision 3 | What the profiles rewrite: five notes out of date order | G3-21, G3-02 |
| ADR-0007 | Three reversals in its own Status | G1-13 |

**What would help.** A short dated "rule now in force" passage at the head of each decision named, pointing at the notes. For three of them a new short record would be cleaner than more notes: write concurrency (from ADR-0025 decision 7), the permission table (from ADR-0068 decision 4), and the order of a merge's refusals (from ADR-0070 decision 6, ADR-0025 decision 5 and ADR-0072).

### 2. Notes that were promised or implied and never written

- **One record says it annotated another, and did not:** ADR-0064 on ADR-0003 (G1-07); ADR-0030 on ADR-0022 and ADR-0023 (G2-05); ADR-0063 on ADR-0030 (G3-11). All three confirmed by search.
- **A later record changed an earlier one and neither says so:** ADR-0068 and ADR-0072 on ADR-0031 (G3-02, G3-03); ADR-0072 on ADR-0068 decision 9, ADR-0065 decision 4, ADR-0069 and ADR-0070 decision 8 (G5-01, G6-07, G6-03); ADR-0067 on ADR-0032 and ADR-0015 (G3-05, G1-14); ADR-0030 on ADR-0010 (G1-10); ADR-0070 on ADR-0025's deferred feed (G2-10).
- **"Not yet built", "planned" or "(Proposed)" said of something since built or accepted:** at least 25 places, among them ADR-0009, 0010, 0021, 0025, 0026, 0031, 0032, 0055, 0057, 0058, 0059, 0061, 0062, 0065, 0067, and ADR-0071's two (G1-09, G1-16, G2-11, G2-20, G3-20, G4-03, G4-04, G4-06, G5-05, G6-06, G7-20, L-03).

**What would help.** One annotation pass. Most notes are one line. A check in CI could then hold the line: in an accepted record, the phrases "not yet built", "not yet written" and "(Proposed)" beside an ADR number whose index status is accepted or built.

### 3. In briefs that no longer describe the record

Sixteen accepted records: ADR-0002, 0012, 0013, 0029, 0032, 0033, 0055, 0057, 0059, 0065, 0066, 0067, 0068, 0069, 0070, 0073 (G1-03, G1-18, G1-29, G3-04, G3-19, G4-19, G4-24, G5-03, G6-08). Among the Proposed records, ADR-0071, 0076, 0077 and 0079 (G7-09, G7-14, G7-15, G7-31).

The index says the In brief tells a reader who is not an engineer "whether it still holds". ADR-0005, ADR-0072 and ADR-0074 show the fix: a dated sentence at the end of the block.

### 4. The index

- **Its date.** "Statuses are as of 2026-10-30", above rows dated to 2026-12-07 (L-01).
- **Half of each pair.** Many rows carry "amends" without the matching "amended by", or the reverse (G1-19, G2-15, G3-18, G4-22, G5-04, G5-23).
- **"Amends" against "annotated by".** The rows for ADR-0067 and ADR-0068 say they amend records whose own Status says "annotated by" (G3-06, G6-14).
- **Two words in use that the status vocabulary does not define:** "annotated by", in more than ten rows, and "overtaken", for ADR-0075 and ADR-0078 (L-02, G7-17, G7-32).
- **Stale guidance.** Step 2 of "How to add an ADR" still lists 0030 and 0031 as reserved (L-03).

**What would help.** One pass, and then generating the status cell of each row from the record's Status section, which the 30 October review also recommended.

### 5. About forty as-built choices are "open to overrule" and never closed

ADR-0025 (one passage), ADR-0065 (three), ADR-0067 (six), ADR-0068 and ADR-0069 (one each), ADR-0070 (six), ADR-0072 (twelve), ADR-0073 (seven), ADR-0074 (five); see G5-15 and G6-27. Two of ADR-0072's depart from the letter of its own decisions. A reader cannot tell a settled rule from a provisional one. One dated line per record would close them: confirmed, or which were overruled.

### 6. One word, two meanings

| Word | Meanings | Finding |
|---|---|---|
| unit | A unit of measure (`LearningMetric.unit`, and `?unit=` on the item-statistics read); a container of design (Proposed ADR-0080, and `?unit=` on coverage) | G4-10 |
| target | The branch a merge request or a check requirement points at; an alignment target | G5-20 |
| level | A coverage level, held by the vocabulary; a unit's standard level; a check's level | G5-09 |
| declared | Any declaration; the set of targets taken on; a relation counting inner units | G7-11, G3-29 |
| Proposed (on an alignment) | A mapper's unaffirmed draft; an agent's suggestion | G7-10 |
| profile | An export profile; a connection profile | G3-28 |
| token | A pseudonym; a signed credential | G3-28 |
| authenticate | To run sign-in; to check a credential | G6-25 |
| sidecar | TerminusDB beside the program; the hub on Node | G5-16 |
| finding | The concern on `DesignFinding`; the observation on `DescriptiveEvidence` | G2-23 |
| item | An activity or lesson in ADR-0005; a question everywhere else | G1-28 |
| pairing key | Also "per-launch secret", "local token", "pairing value" | G6-19 |

Four of these arrive with the Proposed cluster and can be settled before acceptance.

### 7. Verification gaps

- **Platform behavior relied on with no lettered check:** the store refusing an empty Set under `@min_cardinality` (G1-23); a `@min_cardinality` removed with instances present, and an empty Set written and read back (G4-08); the store's migration endpoint (G4-09).
- **Checks cited and never written:** AH (G5-16); AR and AS for ADR-0071 (G7-08).
- **Tests listed and never reported run:** ADR-0067's trailer test (G6-21); ADR-0070's build tests (G6-22).
- **Paper tests whose verdict is not stated:** ADR-0080 and ADR-0081 (G7-27); ADR-0083's acceptance check, not run (G7-24).

### 8. In the Proposed cluster: leftovers, double definitions, and evidence stated as settled

- **Sentences from first drafts that now contradict the revisions:** ADR-0077 (G7-14), ADR-0079 (G7-15), ADR-0071 (G7-29, G7-20), ADR-0076 (G7-31).
- **Rules two records state differently:** `Proposed` and `Active` (G7-10); "declared" (G7-11); a unit that declares nothing (G7-12); what a `kind` is for (G7-13); the manifest (G7-23); whether links chain (G7-34).
- **Thin evidence carried as settled:** ADR-0082 decision 1 is unconditional though no fitted skill model was written out (G7-21); three records lean on ADR-0083 before its check is run (G7-24); three fields rest on one curriculum map, one of them on an undefined letter (G7-25); ADR-0071 cites "both real designs" where its own text supports one (G7-26).
- **A departure from the cited research left unargued:** one class now carries both outside mappings and links between a design's own targets, which candidate 0042 advises against (G7-05).

## Questions that cut across records and have no owner

Each is raised by more than one finding and decided by no record.

| # | Question | Why it is live now | Findings |
|---|---|---|---|
| 1 | How is a breaking change made: a new prefix, or a revision? What is a request naming an earlier revision answered? | ADR-0064 did it one way against ADR-0059's rule; ADR-0077 and ADR-0080 would do it at scale | G4-01 |
| 2 | Does the hub carry forward fields an older client cannot see when it replaces a record? | Open and unowned since 8 October; optional fields have since been added to existing classes, and ADR-0083 adds another | G2-04 |
| 3 | What happens to an `asOf` pin, a read at a past commit and the trace when the pinned record's class is renamed? | ADR-0077 and ADR-0080 would rename the records Narrative 1 reads | G4-11 |
| 4 | Which route migrates real data across a breaking schema change? | Two accepted records give two routes; neither is exercised or checked | G4-09, G7-16 |
| 5 | How does a tool withdraw a record that has no status? | No delete route; seven of eight relationship classes have no status; a generic target would have none | G2-16, G7-18, G1-24 |
| 6 | When may a Hash key include a scalar? | Three built classes do; a fourth is proposed, on an artifact | G1-11, G1-01 |
| 7 | Is a workspace's update from its parent gated? | Built behavior can deadlock | G6-01 |

Questions 1 to 4 are one subject, how the schema changes once records are kept, and would fit one record written before the Proposed cluster is accepted.

Two smaller ones: what `asOf` means on a dataset imported from outside (G4-12), and which records outside `DesignRecord` belong in a `full` export (G3-03).

## The lead's own findings

From the mechanical pass. L-01 and L-02 were also reported by readers.

| ID | Severity | Finding |
|---|---|---|
| L-01 | medium | The index says "Statuses are as of 2026-10-30" (README:65) above rows for records accepted in November and proposed in December. |
| L-02 | medium | The status vocabulary (README:34-42) has no "annotated by" and no "overtaken". Both are in use, and the mirroring rule (README:31-32) is written for "amends" only. |
| L-03 | low | README:166 lists 0030 and 0031 as reserved numbers; both were written on 2026-10-20. README:56 says a citation of a reserved record carries a note that it is "planned and not yet written". About fifteen such notes are now stale for ADR-0028, 0030 and 0031: 0010:72, 95; 0021:105; 0023:52; 0025:28, 277, 538; 0033:10, 21, 62, 98; 0057:31, 55, 84, 192. |
| L-04 | low | Three small gaps in mirroring between Status sections: ADR-0059 on ADR-0026; ADR-0064 on ADR-0005 (the note is under the In brief, not in Status); ADR-0068 on ADR-0059. |
| L-05 | low | Sections the house format expects: no Related section in ADR-0054, 0055, 0064 to 0070 and 0072 to 0075; no Verification in 0055 to 0061, 0063 and 0064; no Alternatives in 0056 to 0058 and 0061. The readers judged most of these harmless (G4-21). |
| L-06 | low | ADR-0034 is cited in ADR-0010, 0030, 0033, 0054 and 0055 and was never written. That is deliberate and the index says so. What is promised to it is spread over four records (G3-16). |
| L-07 | medium | Accepted records that mention something the Proposed cluster replaces and are named by no Proposed record. `ModuleObjective`: ADR-0003, 0009, 0014, 0016, 0017, 0019, 0024, 0066. `Module`, `Course`, `Lesson` or their links: ADR-0003, 0014, 0016, 0017, 0061, 0066. The coverage route by module: ADR-0003, 0019, 0026, 0054, 0057. `ObjectiveRole`: ADR-0008. `ExternalRef`: ADR-0002. Most are examples and lists, not decisions. ADR-0009 decision 4 and ADR-0061 are decisions. |

**Found clean by the mechanical pass**

- Every record has an index row and every row a file; titles and leading statuses agree.
- No reference to a record that does not exist, outside the candidate block and the reserved ADR-0034.
- Every constraint number cited is in CLAUDE.md's list.
- Every platform-check letter cited is in the script, apart from AH, AR and AS.
- Amends, supersedes and annotates are mirrored between Status sections, apart from the three gaps in L-04.

## A suggested order of work

1. **Decide G6-01,** then fix the code and note the three records. It is the only finding about behavior.
2. **Revise the Proposed cluster before accepting any of it:** the three high findings (G1-01, G3-01, G7-02) and G7-04 to G7-27. All are revisions to records that may still be revised.
3. **Write one record on how the schema changes once records are kept** (questions 1 to 4 above). The Proposed cluster depends on the answer.
4. **One annotation pass over the accepted records** (patterns 2 and 3): at a rough count sixty to eighty short dated notes, and sixteen In briefs.
5. **One pass over the index** (pattern 4), with the two missing status words defined.
6. **Rule-in-force passages or three new short records** (pattern 1).
7. **One dated line per record closing the "open to overrule" lists** (pattern 5).

Steps 4, 5 and 7 are mechanical and could be drafted for review in one sitting. Steps 1 and 3 need decisions.

## Sources

- The 63 records and the index in `schema/docs/adr/`, each read whole by one reader.
- `schema/schema.json`; `.claude/CLAUDE.md`; the header of `scripts/platform_checks.js`; `docs/research/adr-candidates.md`.
- For G6-01 only: `app/lib/api/routes/branches.ts`, `app/lib/api/checks.ts`, `app/lib/api/workspace/bringIn.ts`.
- `docs/armature-deep-review-2026-10-30.md`, section "Documentation and ADR review", for what an earlier review had already raised.
- Not read: `docs/api.md`, `docs/client-changes.md`, the plans, `SESSION.md`, and the hub's code beyond the three files above.
