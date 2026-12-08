# Architecture Decision Records

This directory holds Armature's Architecture Decision Records (ADRs). An ADR is a short document
that records one design decision: the situation that called for it, what was decided, the options
that were turned down, and what follows from the choice.

## Why Armature keeps them

Armature exists to preserve the reasons behind instructional design decisions as artifacts that
can be inspected, queried and reused, instead of leaving them in people's heads or in old email.
ADRs apply the same idea to Armature itself: every non-obvious choice about the schema, the
application programming interface (API) or the database is written down with its rationale, so a
later reader can see not only what the system does but why. This is Armature practicing what it
preaches.

ADRs are never deleted and their original reasoning is never rewritten. When a later decision
changes an earlier one, the earlier ADR stays in place: its Status section gains a dated note
naming the ADR that changed it, and any statement in its body that is no longer true gets an
indented note directly beneath it:

```markdown
> **Later change (2026-10-08):** <what is true now, and which ADR or file made it so>.
```

Every ADR also opens with a short **In brief** block, written for readers who are not software
engineers, that says what question the decision answered, what was decided, and whether it still
holds.

## Status vocabulary

Each ADR's Status section uses one or more of these forms. A status that names another ADR is
always mirrored: if ADR-A says it amends ADR-B, ADR-B's status says "Amended by ADR-A".

| Status | Meaning |
|---|---|
| **Proposed** | Written and open for discussion. Not binding, and nothing has been built on it. |
| **Accepted** | A binding decision. New work must follow it. |
| **Accepted and implemented** | Binding, and the schema or code already reflects it. |
| **Amended by ADR-NNNN** | Still binding, but a later ADR changed a specific part of it. The status note says which part. |
| **Superseded in part by ADR-NNNN** | Some of its decisions were replaced by a later ADR; the rest remain binding. The status note says which. |
| **Superseded by ADR-NNNN** | Replaced entirely by a later ADR. Kept for the historical record only. |
| **Deprecated** | No longer applies and has no replacement. (No ADR currently has this status.) |

## Numbering

ADRs are numbered in the order they were written, with four digits (ADR-0001, ADR-0002, ...).
The sequence has deliberate gaps:

- **0034 is reserved and not yet written.** The development plan
  (`docs/development-plan.md` §5) reserved the block 0024 to 0034 for decisions it scheduled;
  the others in that block have been written (ADR-0028, Attestation, on 2026-10-18; ADR-0030 and
  ADR-0031 on 2026-10-20). The one unwritten:
  - **ADR-0034: Interaction types and renderers as versioned artifacts** (when the first non-text
    question type is needed).

  Where an existing ADR cites one of these, a note marks it as planned and not yet written.
- **0035 to 0053 are research candidates, not decisions.** They are proposals listed in
  `docs/research/adr-candidates.md`, numbered provisionally. ADRs cite them as "candidate
  ADR-00NN". None is binding until it is written here as an ADR.
- **0054 onward** were numbered past both blocks, so that new decisions did not collide with the
  reserved numbers or the candidates.

## Index

The ADRs, grouped by when they were written. Statuses are as of 2026-10-30.

### 0001–0010: Foundational schema (February 2026)

| ADR | Title | Status | In plain language |
|---|---|---|---|
| [0001](0001-abstract-base-type-for-evidence.md) | Abstract Base Type for Learning Evidence | Accepted; amended by ADR-0014 | Measured results and written findings share one parent type, `LearningEvidence`, so anything that cites evidence can accept either kind. |
| [0002](0002-references-not-ownership.md) | All Relationships Use References, Not Ownership | Accepted; amended by ADR-0022 and ADR-0033 | Records point at each other instead of nesting inside one another, so each can be reused and has its own history; a question's embedded parts are the one exception. |
| [0003](0003-set-vs-junction-document.md) | Set References vs. Junction Documents for Multi-Valued Relationships | Accepted (one example out of date since ADR-0056; a third kind added by ADR-0061) | A plain list of links is used when a connection carries no information of its own; a separate "junction" record is used when the connection carries data such as an order, a role or a reason. |
| [0004](0004-back-references-on-children.md) | Back-References on Children, Not Arrays on Parents | Accepted; amended by ADR-0022 | In a parent-child relationship the child names its parent (an assessment names its module), rather than the parent keeping a list of children. |
| [0005](0005-module-content-sequencing.md) | Module Content Sequencing via Shared Integer Space | Accepted; annotated by ADR-0061 (a third sequence, an activity's formative items); its composed view built 2026-10-22 (`GET /api/v1/intelligence/module-content/:moduleId`); its activity groups renamed `Lesson` by ADR-0064 | Standalone activities and lessons (activity groups, until ADR-0064 renamed them) in a module share one numbered order, and activities inside a lesson have their own separate order. |
| [0006](0006-minimum-cardinality-enforced-by-api.md) | Minimum Cardinality Constraints Enforced by API, Not Schema | Superseded by ADR-0013 | Rules such as "a question must assess at least one objective" were to be checked by the API, until the database proved able to check them itself. |
| [0007](0007-module-objective-as-programmatic-junction.md) | ModuleObjective as Programmatic Junction with Computed Fields | Superseded in part by ADR-0056; amended by ADR-0019 and ADR-0029; generic write path confirmed 2026-10-18 | A module's declaration that it teaches an objective is its own record, carrying the objective's role and the reason for it; the stored coverage field it also carried was removed. |
| [0008](0008-top-level-enums.md) | Enums Defined as Top-Level Types | Accepted (its list of values is out of date; see the note in it) | Every controlled list of values, such as review status or Bloom's level, is defined once in the schema and shared wherever it is used. |
| [0009](0009-semantic-enrichments.md) | Semantic Enrichments Beyond the Base Diagram | Accepted; decision 1 superseded by ADR-0058 | Seven fields added to the original design to carry more meaning, such as the reason for an objective's role in a module and the confidence in each piece of needs-analysis evidence. |
| [0010](0010-intentionally-deferred.md) | Intentionally Deferred Schema Features | Accepted; amended by ADR-0025 | Lists features deliberately left out until real use shows they are needed; several, including versioning and authorship, have since been settled by later ADRs. |

### 0011–0015: Schema review (February 2026)

| ADR | Title | Status | In plain language |
|---|---|---|---|
| [0011](0011-placeholder-objectives-for-incomplete-authoring.md) | Placeholder Objectives for Incomplete Authoring States | Accepted | When a designer knows a prerequisite exists but has not written that objective yet, they create a draft placeholder objective rather than an incomplete prerequisite record. |
| [0012](0012-design-note-for-free-form-rationale.md) | DesignNote for Free-Form Rationale Capture | Accepted; amended by ADR-0014, ADR-0017 and ADR-0028 | Adds `DesignNote`, a free-text explanation of why a design decision was made, which can be attached to any design record. |
| [0013](0013-schema-level-minimum-cardinality.md) | Schema-Level Minimum Cardinality (Conditional) | Accepted (supersedes ADR-0006); amended by ADR-0060 (the minimum on `AssessmentItem.assesses` removed) | Because the database supports "at least one" rules on lists, the schema declares them itself instead of leaving them to the API. |
| [0014](0014-armature-document-abstract-base-class.md) | ArmatureDocument Abstract Base Class | Accepted; amended by ADR-0017 and ADR-0022 | Every named design artifact inherits a common parent, `ArmatureDocument`, which supplies its label, description and author. |
| [0015](0015-user-type-and-authorship-model.md) | User Type and Authorship Model | Accepted; amended by ADR-0032; annotated by ADR-0067 and ADR-0068 (2026-10-30) | Adds the `User` record for the people and tools that take part in design, and a `createdBy` field on artifacts; signing in is left to an outside system. |

### 0016–0023: CoQui fit analysis (August–September 2026)

These came from testing the schema against CoQui, the assessment-authoring tool that is
Armature's first client.

| ADR | Title | Status | In plain language |
|---|---|---|---|
| [0016](0016-key-strategy-for-documents-and-junctions.md) | Key Strategy for Documents and Junctions | Superseded in part by ADR-0022; decision 5 resolved by ADR-0024 | Sets how record identifiers are formed: relationship records are identified by what they connect, other records by an opaque identifier, and no identifier includes an editable field. |
| [0017](0017-design-record-abstract-root.md) | DesignRecord Abstract Root, and Category as Metadata | Accepted and implemented; amended by ADR-0027 | Adds an empty parent type, `DesignRecord`, so notes and findings can be attached to relationships as well as artifacts, and records each type's category as a label in the schema. |
| [0018](0018-item-readiness-on-assessment-item.md) | Item Readiness Belongs on AssessmentItem, Not Only on ItemInstance | Accepted and implemented | Every test question has its own review status, separate from its clearance in each test, and a placement cannot be approved before its question is. |
| [0019](0019-coverage-accounts-for-item-readiness.md) | Coverage Semantics Account for Item Readiness | Accepted; amended by ADR-0056 | Coverage is reported twice, counting only approved questions and counting everything not retired, so the gap between the two shows the review backlog. |
| [0020](0020-design-finding-for-evidence-grounded-concerns.md) | DesignFinding — Evidence-Grounded Concerns About Design Artifacts | Accepted and implemented; amended by ADR-0028 (optional `fragmentId`) | Adds `DesignFinding`, a concern that a design record may be wrong, with optional evidence, a status, and a required reason for dismissing it. |
| [0021](0021-non-goal-practitioner-performance-data.md) | Armature Does Not Model Practitioner Performance | Accepted (a policy; its list-filter guard built 2026-10-18); annotated by ADR-0067 and ADR-0068 (2026-10-30) | Armature permanently declines to measure the performance of individual designers or reviewers, and offers no feature that summarizes one person's work. |
| [0022](0022-item-parts-embedded-not-response-document.md) | AssessmentItem Stem and Options Are Embedded Structure, Not a Separate Response Document | Accepted and implemented; amends ADR-0002, supersedes ADR-0016 in part; annotated by ADR-0084 (2026-12-08) | A question's stem and answer options are stored inside the question's own record, and the separate `Response` record type was removed. |
| [0023](0023-client-assigned-fragment-id.md) | Client-Assigned fragmentId for Addressing Item Parts | Accepted and implemented; decision 5 applied by ADR-0028 | The authoring tool gives each part of a question a permanent `fragmentId`, so a comment or review can point at one specific option. |

### 0024–0033: Development-plan block (October 2026)

Numbers reserved by `docs/development-plan.md` §5. The block's one unwritten number is 0034 (0030
and 0031 were written 2026-10-20); see [Numbering](#numbering).

| ADR | Title | Status | In plain language |
|---|---|---|---|
| [0024](0024-client-supplied-identifiers.md) | Client-Supplied Identifiers and Replace Semantics | Accepted and implemented; one consequence (lossless writes across schema versions) closed by ADR-0084 (2026-12-08, not built) | A client may choose a record's identifier on first write; later writes under it replace the record, a clash of record types is refused, and tools retire records instead of deleting them. |
| [0025](0025-design-process-data-lives-in-the-commit-graph.md) | Design process data lives in the commit graph | Accepted and implemented; annotated by ADR-0065, ADR-0067 and ADR-0068 (2026-10-30) | The database's commit history is Armature's design history: every change has an author and a reason, every read names a branch or past commit, and shared history is never rewritten. |
| [0026](0026-api-host-and-route-versioning.md) | API host and route versioning | Accepted; amended by ADR-0054 (decision 1); decision 4 done 2026-10-21; annotated by ADR-0065 (2026-10-30); decision 2 amended by ADR-0084 (2026-12-08) | Every route lives under `/api/v1/`; the API is served by the hub's own process (`app/server.ts`, on the machine or in its container) since 2026-10-21; Next.js hosted it until then and is now the viewer, a client. |
| [0027](0027-schema-self-description.md) | Schema Self-Description via `@metadata` | Accepted and implemented; decision 4 (`GET /api/v1/schema`) built 2026-10-21 by ADR-0059 | Every schema class carries a category label (infrastructure, fragment, artifact or relationship) that tools and code generators read from the schema itself. |
| [0028](0028-attestation.md) | Attestation — A Person's Verdict on a Design Record as of a Commit | Accepted and implemented (2026-10-18); amends ADR-0012, ADR-0020 and ADR-0057 (decision 5) | A person records that they endorse a record or one part of it, or affirm or decline a claim about it, as of a saved version; Armature works out on request whether that part has changed since. Notes and findings can also point at one part of a question. |
| [0029](0029-coverage-algorithm.md) | Coverage Algorithm | Accepted for decisions 1 to 3; superseded in part by ADR-0056 (decisions 4 to 6; decision 7 moot) | For each objective a module declares, coverage counts the distinct questions placed in the module's assessments: 0 is Uncovered, 1 Partially Assessed, 2 to 4 Fully Assessed, 5 or more Over-Assessed. |
| [0030](0030-external-references-and-attachments.md) | External References and Attachments | Accepted and implemented (2026-10-20); amends ADR-0002, ADR-0025 and ADR-0033 | A record can name an identifier in another system (a CASE competency, a QTI item) and can reference files, or one revision of a tree of files, held in a store outside the graph, always with a fingerprint of the bytes. A question's part can be a picture instead of text. The graph never holds the files. |
| [0031](0031-export-profiles-and-schema-slices.md) | Export Profiles and Schema Slices | Accepted and implemented (2026-10-20); implements ADR-0021's deferred section | One request returns the whole design, or a chosen part of it, exactly as it stood at one saved version, with the schema it obeys, as one file that reproduces the graph when loaded into an empty database. A profile says what happens to people: kept, replaced by stable opaque tokens, or reduced to their institution. |
| [0032](0032-identity-resolution.md) | Identity resolution | Accepted and implemented; annotated by ADR-0065, ADR-0067 and ADR-0068 (2026-10-30) | A pluggable resolver turns each request's identity into a `User` kept on the `main` branch, and that identity, never the request body, is recorded as the author of the change. |
| [0033](0033-items-as-a-tree-of-fragments.md) | Items Are a Tree of Fragments | Accepted; the typed shape is implemented, generic fragment kinds are not yet built | A question's parts are "fragments" with permanent identifiers, so richer question types can be added later without reworking existing data. |

### 0054–0084: Later decisions (October to December 2026)

| ADR | Title | Status | In plain language |
|---|---|---|---|
| [0054](0054-api-as-a-hono-app.md) | The Armature API is a Hono application | Accepted and implemented; amended by ADR-0032 (decision 4); the standalone host built 2026-10-21 | The API is a Hono application in `app/lib/api/`, independent of Next.js, which hosted it through a single file until 2026-10-21; `app/server.ts` is its host, as the ADR said it could be. |
| [0055](0055-store-access-over-http.md) | The API layer reaches TerminusDB over HTTP, not through the JavaScript client | Accepted and implemented; annotated by ADR-0065 (2026-10-30); decision 1 amended by ADR-0066 (2026-11-02) | The API talks to the TerminusDB database through one small HyperText Transfer Protocol (HTTP) module instead of the JavaScript client library, so it can record each change's real author. |
| [0056](0056-coverage-is-computed-on-read-never-stored.md) | Coverage Is Computed on Read, Never Stored | Accepted and implemented; annotated by ADR-0084 (2026-12-08: no computed read at a commit from before a breaking revision) | Coverage, and any future score, is calculated when someone asks for it, at any point in the design's history, and is never stored in the database. |
| [0057](0057-records-name-the-commit-they-refer-to.md) | Records That Refer to a State of the Graph Name Its Commit | Accepted and implemented (2026-10-18); decision 5 amended by ADR-0028 for attestations; annotated by ADR-0084 (2026-12-08) | Datasets, metrics and findings carry an `asOf` field naming the saved version of the design they refer to, so results can be compared with the design as it was. |
| [0058](0058-item-statistics-are-metrics-about-the-item.md) | Item Statistics Are Metrics About the Item | Accepted and implemented (2026-10-18) | A question's difficulty and discrimination are recorded as measurements that name the question, the administration and the design version, not as fields on the question; summaries are calculated when asked for. |
| [0059](0059-capability-negotiation-per-request.md) | Capability Negotiation Per Request | Accepted and implemented (2026-10-21; a newer revision is served on a read and refused on a write; builds `GET /schema`, ADR-0027 decision 4); drafted 2026-10-20; adopts the capabilities half of candidate ADR-0039; resolves ADR-0026's deferral; annotated by ADR-0065, ADR-0067 and ADR-0068 (2026-10-30); amended by ADR-0084 (2026-12-08: a breaking change is a marked revision, not a new prefix) | A tool states on each request which revision of the API it was written against and which features it relies on; the hub answers each request on its own, naming what it does support when it must refuse. One discovery route lets a tool ask first. Modeled on the Model Context Protocol's 2026 revision. |
| [0060](0060-items-may-exist-unaligned.md) | Items May Exist Unaligned | Accepted and implemented (2026-10-20); amends ADR-0013; note of 2026-12-07: `LearningActivity.targets` loses its minimum too (decided, not yet built) | A question may be stored before anyone has said which objective it assesses. It then counts toward no objective, and the alignment read lists every such question so the gap is visible. How Armature encourages alignment without requiring it is an open question. |
| [0061](0061-formative-use-of-items-in-activities.md) | Formative Use of Items Inside Activities | Accepted and implemented (2026-10-20); annotates ADR-0003, ADR-0005 and ADR-0029 | A question asked during an activity (a poll, a practice question) is recorded by a small link record naming the activity, the question and the order. It carries no score and counts toward no coverage; the trace and impact reads reach it. |
| [0062](0062-operator-repair-outside-the-plugin-api.md) | Operator Repair Is a Commit Outside the Plugin API | Accepted and implemented (2026-10-22; proposed 2026-10-20); gives ADR-0024 decision 5 its meaning; ADR-0025 decision 6 holds for operators; annotated by ADR-0065 (2026-10-30) and ADR-0084 (2026-12-08) | When the API's rules will not let a tool fix a broken state, an operator with the database's credentials repairs it from outside the API, always by a new commit with an author and a reason, never by rewriting history. Three tools: a check that lists every rule the data breaks, a delete, and a replace that can skip the hub's rules. No raw query route and no superuser mode on the API. |
| [0063](0063-outcome-records-name-their-source.md) | Outcome Records Name Their Source | Accepted and implemented (2026-10-20); annotates ADR-0057 and ADR-0058 | Results that enter Armature must say where they came from: the assessment inside Armature that produced them, or a reference to the outside system they were imported from. The demonstration course now carries one administration's results, so the outcomes-to-design walk runs on the seed. |
| [0064](0064-lesson.md) | Lesson, an Ordered Set of Activities | Accepted and implemented (2026-10-22); annotates ADR-0005 and ADR-0003; annotated by ADR-0084 (2026-12-08) | The class that holds an ordered set of activities a module schedules is `Lesson`, the peer of an assessment (an ordered set of items); it was `ActivityGroup`, a name for its shape. Its two links are `LessonActivityLink` and `ModuleLessonLink`. A rename only: the sequencing of ADR-0005 and the rules around it are unchanged. |
| [0065](0065-workspace-hub.md) | The Workspace Hub, a Local Hub Bound to a Remote by Workspaces | Accepted (2026-10-30; proposed 2026-10-28, verified 2026-10-30); the cycle built 2026-11-01, decision 7's per-launch secret and the action routes gated 2026-11-03; prerequisites ADR-0066 (accepted 2026-11-02), ADR-0067 and ADR-0068; annotates ADR-0025, ADR-0026, ADR-0032, ADR-0055, ADR-0059 and ADR-0062; decision 7's secret kept across the desktop program's starts (2026-11-05, note); decision 6's merges with the workspace's parent, and a workspace's branch written only by the workspace hub that holds it (2026-11-18, later change, decided and not built; kept by ADR-0072) | A person can work on the graph on their own machine, offline and with several tools at once, through a second copy of the hub that holds *workspaces*: branches created on the shared hub, copied down, and sent back by replaying each local commit through the shared hub's own interface, so every rule runs there too. Creating branches, merging and registering people stay on the shared hub. |
| [0066](0066-workspace-hub-store.md) | The Workspace Hub's Store Is a Folder of Files, Behind an Adapter Interface | Accepted (2026-11-02, once check AI ran; proposed 2026-10-29); built in part (the interface, the test bed, `push.json`; since the evening of 2026-11-02 the folder itself, the ids, the patch and the two-store contract test; since that night the one local store by decision 4, the `workspace` compose profile over it with no store server); the Windows rehearsal run on a real machine 2026-11-03 and its findings built, a synced-folder warning left to step 7; answers ADR-0065 decision 8; amends ADR-0055 decision 1 | When the hub runs on a person's own machine, its data is a folder of plain files the hub reads and writes itself, so installing Armature is one install on any operating system, Windows included. TerminusDB is the test bed while the workspace hub is built; whether developers keep it as a second local store is decided once the folder works. |
| [0067](0067-authentication.md) | Authentication: Signed Tokens, Agents Acting for People, and the Loopback Boundary | Accepted (2026-10-30; proposed 2026-10-29); decision 7 built 2026-10-30 (its workspace-hub half, the per-launch secret, 2026-11-03), decisions 3, 6 and 8 built 2026-11-01, the `oidc` resolver with discovery's `identity` (decisions 1 and 9), services' credentials with the viewer's (decision 4), relays (decision 5), the workspace hub's token for its remote (decision 2's hub side) and the hub published as `api.<site>` with the health routes (decision 7's note) built 2026-11-05, the program's own sign-in not yet; decision 10 (agents write only through a workspace hub) added 2026-10-30; decisions 1, 4 and 5 annotated 2026-11-12 from the code review of 2026-11-09 (a verified email for admission by domain, services by an explicit list, a relay reads no registry); written with ADR-0068; amends ADR-0032 decisions 1 and 7 and annotates ADR-0015, ADR-0025, ADR-0059 and ADR-0065 | A person signs in with a standard identity provider and the hub checks the signed token. An AI tool working for someone writes under its own name, and the hub records whom it acted for; a service may deliver someone's earlier work only with an administrator's grant. A hub on someone's computer refuses web pages they have not allowed. |
| [0068](0068-authorization.md) | Authorization: Who May Write, Merge and Grant, Recorded on `main` | Accepted (2026-10-30; proposed 2026-10-29); built 2026-11-01 under `header` (the `Grant` class, branch ownership, the permission check, 403 `forbidden`), the `oidc` rows and the relay row 2026-11-05, except the migration window's close; decision 9 (a workspace hub does not authorize) added 2026-10-30; written with ADR-0067; amends ADR-0015, ADR-0021, ADR-0025 decisions 4 to 6, ADR-0032 and ADR-0065 decision 2 | Permissions are records on `main`, so every change of authority is a commit with an author and a reason. Whoever creates a branch owns it and decides who else may write to it; only a maintainer merges into `main`; an administrator grants the rest. Only the person asking, or an AI tool working for them, is ever recorded as a change's author. |
| [0069](0069-desktop-program-tauri-shell-node-sidecar.md) | The Desktop Program Is a Tauri Shell Over the Hub on a Node Sidecar | Accepted (2026-11-05, on `docs/desktop-program-plan.md` §15 questions 1 and 13); verified by the sidecar spike on four machines 2026-11-05 and 06; built 2026-11-07 and 08 (the core, the shell and its pages, the release workflow and the updater; `docs/desktop-program-plan.md` §14) and released as `desktop-v0.1.0` to `desktop-v0.1.2` on 2026-11-11, `desktop-v0.1.3` and `desktop-v0.1.4` on 2026-11-16, `desktop-v0.1.5` on 2026-11-19; depends on ADR-0054, ADR-0065, ADR-0066 and ADR-0067 decision 2 | The program a designer installs to run a workspace hub is a small native shell, which handles windows, the tray, the keychain, links and updates, beside the hub itself running on the copy of Node.js the program carries; the two talk over a private channel, and the hub stops itself whenever the shell goes away. |
| [0070](0070-checks-hooks-and-gates-for-plugins.md) | Checks: An Event Feed, Check Runs and Required Checks, So Plugins Can Gate a Merge | Accepted (2026-11-12, Amos; drafted from `docs/lint-plan.md` §17's decisions the same day, checks AP and AQ passed and its five open questions decided before acceptance); built in part: the schema and constraints 23 and 24 (2026-11-12), the requirement's route writes under ADR-0068 decision 4's row, the run store and routes, the requirements read and the `armature/checks` capability (2026-11-13), the event feed, the merge gate with its trailers, the push gate's hub side and decision 12's patcher (2026-11-15), so built on the hub's side whole, and the desktop program's editor for `checks.json`, its overrides and its showing of verdicts the same night, released in the program's 0.1.3 on 2026-11-16; annotates ADR-0021, ADR-0025, ADR-0059, ADR-0062, ADR-0065, ADR-0066, ADR-0067 and ADR-0068 | Tools such as a design linter pull a list of what changed and post pass or fail verdicts about a commit; maintainers and branch owners say, as records on `main`, which verdicts a merge requires; the merge route refuses until they pass or someone with the right to merge gives a reason, and the merge commit records it. The hub runs no design rules itself. |
| [0071](0071-external-alignment.md) | Target Alignment: Outside Targets as Records, and Claims That Relate One Target to Another | Proposed (2026-11-12, drafted from `docs/crosswalk-plan.md`; adopts candidate ADR-0042 for external alignment); revised twice on 2026-12-07 while still Proposed (the second time by Amos's decision: the record is `TargetAlignment`, relating a target to any other, held or outside, with an optional relation; the first time: the outside item becomes a record, any alignment target may be aligned, a contribution joins the strengths of match); not built; would annotate ADR-0027, ADR-0028 and ADR-0030 | When a design points at something owned elsewhere, such as a standard in an outside framework, that item is held as a small record of its own: its identifier and a fingerprint of its wording, never the framework. A question, an activity or a course can point at it directly. A claim that one of the design's own targets matches it or contributes to it is a second record, with how and why, so an expert can affirm it and the affirmation goes out of date only when that claim or the wording it was judged against changes. |
| [0072](0072-linked-workspaces-and-merge-requests.md) | Workspaces Linked to One Computer, and Merge Requests | Accepted (2026-11-19, Amos, its five open questions decided one by one, each as recommended; proposed 2026-11-18 from his choices of that day: a workspace linked to one computer, moved by unlinking and linking; a merge request recorded on `main`, its health computed on read); built 2026-11-20, whole, with the choices made in building in its Status note (client revision 2026-11-20; constraints 27 to 33); changes the schema (two classes, two enums); keeps ADR-0065 decision 6's later change of 2026-11-18; answers ADR-0068 open question 2; annotates ADR-0025, ADR-0059, ADR-0065, ADR-0068 and ADR-0070 | A workspace is linked to one installation of the desktop program, and the shared hub refuses writes to its branch from anywhere else, so a push from that computer can always land; to work elsewhere, the owner unlinks it from one computer and links it from another. Someone who may not merge into a branch opens a merge request; whether it would merge cleanly is worked out each time anyone looks, and whoever may merge into the target merges or closes it, the request recording who asked and who decided. |
| [0073](0073-a-shared-vocabulary-in-the-toolkit.md) | A Shared Vocabulary in the Toolkit, With Reserved and Avoided Words | Accepted (2026-11-18, Amos, its five open questions decided as recommended; proposed the same day at his request after the review of `docs/naming-vocabulary.md`, PR #178); built 2026-11-19 (its note of that day says what building settled); no schema change, no route, no client revision; annotates no ADR | The names every tool uses for Armature's concepts move into the toolkit as a third package, `@armature/vocabulary`: one JSON file of terms (each recommended, chosen or kept), reserved words that hold one meaning, and avoided words, each with the word to use instead and why ("save" is avoided for a commit). The working document keeps the reasoning, and a check in CI fails when the two disagree, so a tool that updates its Armature dependency gets the current words without anyone copying them. |
| [0074](0074-a-path-read.md) | A Path Read, With Paths in the Request Over Design Records Only | Accepted (2026-11-30, Amos, its seven open questions decided as recommended; proposed the same day as SESSION.md item 18 asked once Lint was built); built 2026-11-30 (client revision 2026-11-30; its note of that day says what building settled); no schema change; one route and a client revision; annotates no ADR | A tool asks for a walk along the design's relationships (forward or backward along reference fields, a step repeated a bounded number of times, filters on fixed-value fields) and the hub answers with the paths found at one commit. Walks stay among design records, so a step to a person, and with it a tally by person, cannot be written. Lint's prerequisite rules are the first users. |
| [0075](0075-kinds-of-learning-intent.md) | Kinds of Learning Intent, and Which Are First-Class | Proposed (2026-12-03, at Amos's request after the objectives literature review; takes up part of candidate ADR-0050; seven open questions); nothing built; no schema change yet; annotates no ADR; **overtaken before acceptance by ADR-0076** (Proposed 2026-12-07), which would supersede it | Instructional design states what learning is for in more ways than measurable objectives (understandings, expressive outcomes, capabilities, whole tasks, knowledge components). The proposal adds one optional kind to `LearningObjective` (Performance by default, Understanding, Expressive, Capability), makes critique and coverage depend on the kind, and softens the definition to "a statement of intended learning"; a family of intent types is named as the direction if two clients need it. |
| [0076](0076-alignment-targets.md) | Alignment Targets: A Parent Type Above the Learning Objective | Proposed (2026-12-07, at Amos's request, on the core he affirmed that day; four open questions; revised that day with ADR-0082, which settles its decision 7); nothing built; would supersede ADR-0075 and annotate ADR-0011, ADR-0027 and ADR-0060 | Designs point at more than objectives: standards, topics, essential questions, the actions of a job, knowledge components. The proposal adds a parent type, the alignment target, for anything a design points at to say what its activities and questions are for or about. The objective becomes the first kind instead of the center, the fields that pointed at objectives point at the parent, and topics are named as the next kind. How the other kinds are typed was left to a later record, with the deciding test stated; ADR-0082 is that record. |
| [0077](0077-declarations-at-every-unit.md) | Declarations at Every Unit: What a Program, Course, Module or Lesson Takes On | Proposed (2026-12-07, with ADR-0076; three open questions; revised that day with ADR-0080: any unit declares; and by Amos's decision: depth on a named scale and an assessment mark; and with ADR-0082 and ADR-0083: a target met without training is not delegated); nothing built; would supersede ADR-0007 in part and annotate ADR-0029 | Only a module can say today what it takes on. The proposal lets a program, course, module or lesson declare an alignment target, or say that it declines one or hands it elsewhere, with the reason, in one record that replaces the module-only one. Declaring is never required, and what a unit's activities and questions reach can still be read. |
| [0078](0078-a-unit-above-the-course.md) | A Unit Above the Course: `Program` | Proposed (2026-12-07, with ADR-0076 and ADR-0077; four open questions); **overtaken the same day by ADR-0080**, before acceptance; nothing built | Some aims are stated above a course, and nothing in the schema sits there. The proposal adds a program, as minimal as a course is; a course may belong to none, one or several, and nothing else about containment changes. |
| [0079](0079-coverage-over-a-target-set.md) | Coverage Takes a Target Set, a Relation and a Unit | Proposed (2026-12-07, with ADR-0076 and ADR-0077; six open questions; revised that day with ADR-0080 and ADR-0081: any unit, a set read from below, an `anchored` relation; and with ADR-0082: narrowing by kind); nothing built; no schema change; would annotate ADR-0029 | Coverage answers one question today: how many questions assess each objective a module declares. The proposal keeps one read and lets the caller name the unit, the set of alignment targets to count over, and what counts (assessed by a question, targeted by an activity, taken on by a unit inside). Today's read is the default setting. Every figure says what it counted and how much of the design carries any link at all. Still computed when asked, never stored. |
| [0080](0080-one-unit-of-design.md) | One Unit of Design at Every Level | Proposed (2026-12-07, at Amos's suggestion; seven open questions; paper test run that day: two conditions met, one not, in one place); nothing built; would replace ADR-0078, supersede ADR-0064 and ADR-0005 in part and annotate ADR-0004 | Four fixed levels of container do not fit the designs written out by hand: three needed an invented module or course, one needs a level below the lesson, and none uses the same names. The proposal is one class, the unit, nested to any depth under the design's own name for each level, with an optional standard level beside it so tools and exports still find the module. Units are placed in one another by a link, since lessons and courses are reused. |
| [0081](0081-links-between-held-targets.md) | A Link Between Two Targets a Design Holds, and What Nesting Says Without One | Proposed (2026-12-07, with ADR-0080; three open questions; revised twice that day: the relation became optional after its paper test, and by Amos's decision the link is ADR-0071's record, not one of its own); nothing built; depends on ADR-0071 | Nesting says a module's objectives sit somewhere under its course's outcomes and cannot say which serves which. The proposal writes that pair as ADR-0071's target alignment, with the relation given where the design says how, and sets out what needs no link: the same target taken on at two levels, and a level read from below. A link is never required; its absence reads as unstated. |
| [0082](0082-kinds-of-alignment-target.md) | Kinds of Alignment Target: A Generic Target With a Kind, and a Class When Earned | Proposed (2026-12-07, as Amos settled it that day after three rounds of hand encoding; six open questions); nothing built; settles decision 7 of ADR-0076; drafted with ADR-0083 | ADR-0076 left open how the kinds of target after the objective are typed. The proposal: where a target's authority comes from, a designer's decision or evidence, is recorded as findings and measurements about it and never as its type. A target that is not an objective is a generic target, one class that carries the design's own word for its kind and, optionally, a kind the schema knows; topics and actions are the first two. A kind gets a class of its own only when it gains a field no other kind has or another record needs a reference only it may fill. Whether the knowledge component does is decided in its plan. |
| [0083](0083-what-answered-a-finding.md) | What Answered a Finding: Diagnosed Causes, and a Link to the Response | Proposed (2026-12-07, with ADR-0082, as Amos settled it that day; four open questions); nothing built; one optional field, no class; would annotate ADR-0020 | A finding can say a concern was addressed, and only free text says what was done. The proposal writes a cause found by analysis (why people do not do what a job needs) as a finding, not as a kind of alignment target, and gives every finding an optional link to the records made or changed in response, so that "which activity was built to answer which cause?" can be asked. |
| [0084](0084-how-a-breaking-change-is-made.md) | How a Breaking Change Is Made: Revisions, Older Clients, Kept Data and Pinned Records | Accepted (2026-12-08, by Amos, the day it was drafted, with its five open questions settled as recommended); not built; its two platform checks (AY, AZ) ran later that day and decisions 4 and 5 were revised for them (its later change: only `main` is migrated, identifiers are computed across a boundary, and the first migration waits for TerminusDB 12.1.0); settles findings G4-01, G2-04, G4-09 and G4-11 of the review of that date; amends ADR-0059 and ADR-0026, closes ADR-0024's open consequence and annotates ADR-0022, ADR-0056, ADR-0057, ADR-0062 and ADR-0064 | The rules said a breaking change takes a new address prefix; the one made so far went out as a dated revision, and larger ones are proposed. The decision: a breaking change is a revision marked as breaking, and the hub stops serving the revisions before it. The hub keeps fields an older tool could not have known when that tool saves a record. A store with real work is migrated in place, so its history survives. Records pinned to an earlier state stay readable as stored, and computed reads are refused across the boundary with a reason. |

## How to add an ADR

1. **Write the ADR before the change.** Any change to `schema/schema.json` that alters an existing
   type or adds a new one needs an ADR first; so does any other decision a later reader would
   otherwise have to reverse-engineer from the code.
2. **Pick the number.** If you are writing one of the reserved decisions (0030, 0031, 0034),
   use its reserved number. Otherwise take the next number after the highest existing ADR
   (ADR-0084 at the time of writing). If the decision adopts a research candidate from
   `docs/research/adr-candidates.md`, name the candidate in the Status section, as ADR-0025 does
   for candidate 0036 and ADR-0059 for candidate 0039.
3. **Name the file** `NNNN-short-decision-title.md` in this directory.
4. **Follow the format below**: the Nygard sections (Status, Context, Decision, Consequences),
   plus Alternatives considered when real alternatives were weighed, and an In brief block for
   readers who are not engineers.
5. **Verify any database behavior you rely on.** If the decision depends on how TerminusDB
   behaves, cite the lettered check in `scripts/platform_checks.js` that demonstrates it. If no
   check exists, add one and run it first; the script creates a scratch database and deletes it
   afterwards. Record the results, with the TerminusDB version and the date, in a Verification
   section.
6. **Reference the ADR where it takes effect.** Cite its number in the `@documentation` comment of
   every schema class or field it shapes, and in code comments where the code carries it out.
7. **Keep links two-way.** If the new ADR amends or supersedes an earlier one, add a dated note to
   the earlier ADR's Status section and a "Later change" note under each statement it makes
   untrue. Do not rewrite or delete the earlier text. Then add the new ADR to the index above.
8. **After a schema change**, regenerate the types (`npm run generate:types` in `app/`) and the
   appendix (`node scripts/generate-schema-appendix.js`), and commit them with the schema.

## Format

```markdown
# ADR-XXXX: Title

> **In brief.** Two to four plain-language sentences for a reader who is not a software engineer:
> what question this decision answers, what was decided, and whether it still holds. Expand any
> acronym.

## Status

[Proposed | Accepted | Accepted and implemented | Amended by ADR-XXXX | Superseded in part by
ADR-XXXX | Superseded by ADR-XXXX | Deprecated], with the date, and any ADRs this one amends or
supersedes.

## Context

What situation or problem motivated this decision?

## Decision

What was decided?

## Alternatives considered (optional)

What other options were weighed, and why was each rejected?

## Verification (optional)

Which platform checks in `scripts/platform_checks.js` (or other tests) confirm the behavior this
decision relies on, against which TerminusDB version, on what date, and with what result?

## Consequences

What are the results — positive, negative, and neutral?
```
