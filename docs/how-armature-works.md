# How Armature Works

**An explainer for learning scientists and other academic readers**

*State described: the repository as of 16 November 2026, reviewed whole on 15 November: Phases 0 to 7 of the development plan complete, except a standing hosted instance (deferred by decision); Phase 8's Design Graph built; the workspace hub (ADR-0065) built whole, over its own file-backed store (ADR-0066), and released inside a desktop app (ADR-0069; version 0.1.0 on 11 November, 0.1.3 and 0.1.4 on 16 November, 0.1.5 on 19 November); authentication (ADR-0067) and authorization (ADR-0068) built, except the closing of the window in which a branch with no owner stays open; and checks (ADR-0070: an event feed, check runs and required checks that gate a merge or a push) built between 12 and 15 November, the desktop app's pages for them included, released in the app's version 0.1.3 on 16 November (Section 14.10); and, on 20 November, workspaces linked to one computer and merge requests (ADR-0072; Section 24.5), built and in no released version of the app yet. Author voice: third person; "the project" means Armature's design and development work.*

---

## About this document

This document explains what Armature is, how it was built, how each part of it works, and where it is headed. It is written for researchers in the learning sciences and learning engineering who know the basics of software and databases but do not work with them daily. It assumes familiarity with instructional design concepts such as learning objectives, assessment items, alignment and Bloom's taxonomy. It does not assume familiarity with graph databases, version control or web APIs (application programming interfaces); those are explained where they first matter, and the glossary in Appendix A collects every term.

The document is deliberately complete rather than brief. Three kinds of marker help a later editor shorten it:

> **[Brevity candidate]** marks a passage that adds depth but could be cut or moved to an appendix without losing the main line of the explanation.

> **[Interpretive framing]** marks a connection between Armature and a learning-science concept that the project's own documents do not make. These connections are offered to help the reader place Armature, and they should be checked, kept or cut by the project's author.

A dagger (†) after a citation marks a reference added for this document that is not cited elsewhere in the repository. Those references should be verified before the document is published.

Where the document mentions a file, it gives the path within the repository (for example `schema/schema.json`). Where it mentions a recorded decision, it gives the decision record's number (for example ADR-0025, an Architecture Decision Record, explained in Part II). Reading the code is never necessary to follow the argument.

### How the document is organized

- **Part I, Introduction**, explains the problem Armature addresses and what it is.
- **Part II, How Armature has been developed**, tells the story so far and describes the working methods.
- **Part III, How Armature works**, explains each element in turn: the architecture, the database, the schema (the design vocabulary), the rules, version control, identity, the write path, design intelligence, and the supporting tools.
- **Part IV, Decisions and alternatives**, collects the significant choices and the options that were rejected.
- **Part V, The future**, covers the planned phases, open questions, research directions and known limitations.
- **Appendices** hold the glossary, quick-reference tables, the decision record index and the reading list.

---

# Part I. Introduction

## 1. The problem: design data has no system of record

### 1.1 A familiar scenario

The position paper that launched Armature (Glenn, 2026, in `docs/positionpaper/`) opens with a scenario most learning engineers will recognize. A university finds that students consistently struggle with a concept on a biology assessment and asks a learning engineer for help. The engineer's first questions are predictable: Where in the course are students supposed to develop this skill? Are the learning activities for that skill still aligned with the course objectives? Does the assessment still measure what it was designed to measure?

Answering these questions means digging through curriculum committee minutes, syllabi revised by instructors with varying familiarity with the original objectives, answer keys maintained by technologists, and emails that someone remembers but cannot find. The information exists, but in pieces. What is missing is the *connections* between the pieces.

### 1.2 Design data versus learning data

The paper names the missing thing **design data**: "a structured, queryable, versioned record of the instructional design process that produces a learning experience." It contrasts design data with **learning data**, the records of what learners did, which the field already captures well through learning management systems (LMSs), xAPI (the Experience API, a standard for recording learning activity statements) and analytic platforms such as OLI/Torus (the Open Learning Initiative's authoring and delivery platform) and DataShop.

| | Design data | Learning data |
|---|---|---|
| Who records it | Designers | Learners (through their actions) |
| When it is recorded | Accumulated across the design process | A snapshot at the time of learning |
| What it captures | Artifacts and the relations between them | Actions and performance |

*(Adapted from Table 1 of the position paper.)*

### 1.3 Two gaps

The paper identifies two gaps.

- **The internal gap.** Within a design project, the reasoning that connects a learning need to an objective, an objective to an activity, and an activity to an assessment item is scattered across documents and memories. Each tool in the ecosystem manages its own kind of artifact well (survey platforms manage datasets, authoring tools manage content, LMSs manage quizzes), but none was built to model the relationships *between* artifacts across the whole design process.
- **The external gap.** Between design data and learning data there is no bridge. Learning engineering has mature infrastructure for the right-hand side of its process cycle (implementation and investigation) and almost none for the space between investigation and creation, where design decisions are made. The paper illustrates this by mapping existing data frameworks onto the learning engineering process diagram of Kessler et al. (2022): the frameworks cluster around implementation and investigation, and the design side is nearly empty.

A recent example shows the external gap from the learning-data side. Goel and Thajchayapong (2026), in the first issue of the *Journal of Learning Engineering*, argue that learning engineering needs a data architecture, and describe A4L, Georgia Tech's Architecture for AI-Augmented Learning: it collects data from a course's LMS, student information system and AI learning tools, and turns it into analytics meant to show "how well instructional designs are working." It holds no record of the design itself (no objectives, no alignment, no design versions), so the design and refinement steps of its own loop leave no trace. The A4L bridge, planned in its own repository (`mossglenn/armature-a4l`), joins the two; `docs/a4l-bridge-plan.md` lists what it asks of the hub.

Practitioners have noticed. The Learning Engineering Evidence and Decision (LEED) tracker (Totino & Kessler, 2024, 2025) records design decisions, their justifications and the influences behind them, in tables or in narrative documents. It works partly because it is low-overhead, but a table records *that* a decision was made without connecting it to the other artifacts (the internal gap) or to outcome data (the external gap).

Both gaps point to one problem: **the instructional design process has no system of record.** "System of record" is a software term for the authoritative store of some kind of information. Student information systems are the system of record for enrollment; LMSs are the system of record for grades. Nothing plays that role for the reasoning that connects problems to objectives to content to outcomes.

### 1.4 Why this matters for learning engineering as a discipline

Engineering disciplines mature by studying the relationship between process and outcome. Learning engineering can study rigorously *what works* (which learning experiences produce which outcomes). It cannot yet study *which design practices produce things that work*, because the design process is not recorded in a form that can be compared across projects. The paper lists questions that are currently unanswerable at scale:

- Are there design patterns that predict poor learning outcomes?
- Do certain approaches to needs assessment produce more durable learning objectives?
- When an AI (artificial intelligence) system proposes a design artifact and a human accepts it without modification, is it as reliable as a human-authored one?

> **[Interpretive framing]** In learning-science terms, Armature aims to make *constructive alignment* (Biggs, 1996†), the principle that objectives, teaching activities and assessments should be designed to support one another, into an inspectable property of a recorded design rather than an intention. Likewise, the chain the schema records from evidence of need to objectives to assessments mirrors *backward design* (Wiggins & McTighe, 2005†), in which desired results are identified first and evidence of learning is planned before activities. Armature does not prescribe either method; it records the relations either method produces.

## 2. What Armature is

### 2.1 Infrastructure, not a tool

Armature is **infrastructure for instructional design**. The name comes from sculpture: an armature is the internal frame that supports a complex sculpture, keeping it from deforming as it grows. The armature does not replace the artist's tools or vision; it makes more ambitious work possible.

Concretely, Armature is two things:

1. **An open schema.** A schema is a formal definition of the kinds of records a database holds and how they connect. Armature's schema (`schema/schema.json`) defines 35 kinds of record (learning needs, objectives, assessment items, modules, design notes, attestations and so on) and 20 controlled vocabularies (such as Bloom's levels). It is the shared vocabulary every tool uses.
2. **An API (application programming interface).** An API is a defined set of requests that other software can make, such as "give me this objective as it stood last Tuesday" or "record this new item, and here is why." Armature's API stores design records, enforces the rules that keep them coherent, keeps their full history, and answers questions about the design ("which objectives in this module have too few assessment items?").

What Armature is **not**, in the paper's words: not a learning management system, not an object repository, not a learning record store, not an adaptive learning engine, not an assessment platform, not a content delivery system, and not a content-authoring app, quiz builder or curriculum-mapping tool. It is designer-facing, not student-facing, and it operates at design time, not delivery time.

### 2.2 The hub and its plugins

Designers will not use an API directly. They use **tools**: an assessment authoring tool, a curriculum mapper, a needs-analysis intake form. In Armature's architecture these tools are **plugins** (sometimes called clients): separate applications that read and write design data through the Armature API. Armature is the **hub** they share.

```mermaid
flowchart LR
  subgraph Plugins["Plugins (separate tools)"]
    C["CoQui<br/>assessment review"]
    M["Curriculum mapper<br/>(hypothetical)"]
    N["Needs-analysis intake<br/>(hypothetical)"]
  end
  API["Armature API<br/>rules, history, identity,<br/>design intelligence"]
  DB[("TerminusDB<br/>graph database<br/>with version control")]
  C --> API
  M --> API
  N --> API
  API --> DB
```

The first real plugin is **CoQui**, an assessment-item review tool developed in a separate repository by the same author. It addresses the bottleneck of subject-matter-expert (SME) review of assessment items. CoQui is discussed throughout this document because it is the evidence the project has about what tools actually need.

### 2.3 The Git analogy

The project's guiding analogy is Git, the version-control system most software is developed with. Git did not replace text editors. It added a relational layer underneath them that made the history and provenance of every change visible and inspectable. Developers adopted Git because it made collaboration easier; the deeper benefits (auditability, branching, distributed contribution) followed once history had accumulated as a byproduct of ordinary work.

Armature aims to do the same for instructional design tools: to sit underneath them, recording the design and its history as a byproduct of designers using tools that solve problems they already have.

## 3. Three kinds of design data

The position paper divides design data into three parts. Each maps onto a specific mechanism in Armature, and that mapping is the backbone of Part III.

| Kind of design data | What it is | How Armature stores it |
|---|---|---|
| **Design artifacts** | The concrete products of design: needs-assessment findings, objectives, activities, assessment items | Documents in the graph database, one per artifact, each with typed fields (Section 12) |
| **Design relations** | Meaningfully named connections that express a design decision: "this need produced this objective," "this item measures this objective" | Reference fields on documents, and for relations that carry their own data, separate *junction documents* (Section 12.4) |
| **Design process data** | The record of how artifacts and relations changed over time, by whom, and why | The database's commit history: every change is a commit with an author and a stated reason (Section 14) |

The paper argues that relations are "equally important to the design structure as artifacts." In current practice they are implicit: a designer knows which activity targets which objective, but when the designer leaves and the course is revised, the connection evaporates. Armature makes each relation an explicit, queryable record, and for the relations that carry a decision (a prerequisite with its rationale, the weight given to a piece of evidence) a record with its own properties.

## 4. What a design graph makes possible

The paper describes five consequences of recording design data as a graph. Each has since become concrete in the system, and Part III points to where.

1. **Alignment becomes inspectable.** Alignment between needs, objectives and assessments is currently a set of judgment calls, invisible afterward. When relations are explicit, alignment becomes a property of the graph that can be checked before delivery (Section 17: the coverage and alignment reads).
2. **Iteration becomes optimized.** When outcome data reveal a problem, the graph turns a manual audit into a query that traces the outcome back through every relevant decision (Section 17: the trace read).
3. **Design intelligence at design time.** Some analyses that currently require post-delivery data become available while the designer is working. The paper's example is a quiz authoring tool that can show which objectives lack assessment coverage, flag a redundant item, surface the needs-assessment data behind an objective, and catch a Bloom's-level mismatch between an item and its objective. "None of this requires AI [artificial intelligence]. It requires structured data." (Section 17.)
4. **AI becomes a design-aware collaborator.** With the graph as context, a generic prompt ("Write a quiz about epigenetics.") becomes a specific one ("Generate assessment items that measure this specific objective at this Bloom's level, targeting this known misconception, and avoid overlap with existing items in the question bank."). And because AI contributions go through the same structure as human ones, they are reviewable, auditable and reversible (Section 15.4).
5. **From craft to engineering.** Design patterns become comparable across projects and institutions, making the research questions in Section 1.4 answerable.

## 5. Who Armature is for, and how it expects to be adopted

### 5.1 Audiences

The project's context document (`.claude/PROJECT_CONTEXT.md`) names three audiences, in order:

1. **The learning engineering research community**, in particular ICICLE (the IEEE Industry Connections Industry Consortium on Learning Engineering; IEEE is the Institute of Electrical and Electronics Engineers), which will judge Armature on theoretical grounding, technical rigor, novelty and reproducibility.
2. **Potential employers and collaborators**, who will judge the system design and the evidence of thoughtful trade-offs.
3. **Instructional design practitioners**, who will ask whether it solves a real workflow problem and whether they can understand it in plain language.

### 5.2 Two adoption paths

The paper argues that Armature will be adopted only if it gives adopters real value, and it describes two paths that reinforce each other.

- **Tools first (designers).** Designers will not populate a graph by hand. The graph has to fill as a byproduct of using tools that are better than what designers have now. This path also has to cope with the lack of open standards in instructional design: many tools use proprietary, undocumented formats, so Armature cannot count on importing existing work. The path is therefore to build new tools that deliver design intelligence designers can see, and that quietly record their work into the graph. CoQui is the first.
- **Data first (learning scientists).** A specific research question may need only a slice of the graph. A study of whether needs-assessment quality predicts the durability of learning outcomes needs needs, objectives and outcomes, and not activities or assessments. A lightweight collection instrument and a constrained schema could generate comparable design data for a small set of courses. The scientist gets a replicable structure; Armature gets evidence to refine its schema.

The paths reinforce each other: a researcher's schema slice becomes a precedent for tool design, and a tool's accumulated data becomes a population researchers can study.

## 6. A short vocabulary for the rest of this document

Readers comfortable with databases and version control can skip this section. Every term also appears in the glossary (Appendix A).

> **[Brevity candidate]** This primer could be merged into the glossary if the document is shortened.

- **Database.** Software that stores records and answers questions about them. The hub of an Armature instance uses one database, TerminusDB, run as a separate program; the hub in Armature Desktop, on a person's own machine, keeps the same records in plain files instead (ADR-0066; Section 24.5).
- **Graph.** A structure of *nodes* (things) connected by *edges* (relationships). Armature's design graph has artifacts as nodes and design relations as edges.
- **Document.** In Armature's database, one record: an objective, an item, a module. A document has a *type* (its class, such as `LearningObjective`), an *identifier* (`@id`, such as `LearningObjective/distinguish-ai-approaches`), and *fields* (such as `label` and `bloomsLevel`).
- **Reference.** A field whose value is another document's identifier. "This item assesses that objective" is stored as the objective's identifier in the item's `assesses` field.
- **Schema.** The definition of which document types exist, which fields each has, which fields are required, and which values are allowed.
- **Enum (enumeration).** A field whose value must come from a fixed list, such as the six Bloom's levels.
- **Commit.** A saved change to the database, recorded permanently with who made it, when, and a message saying why. The full sequence of commits is the database's history.
- **Branch.** A named line of commits. The shared, authoritative line is called `main`. A designer or a review round can work on a separate branch without affecting `main`, and later *merge* the branch back.
- **Merge.** Combining the changes made on one branch into another. When both branches changed the same thing differently, the merge reports a *conflict* instead of guessing.
- **Ref.** Short for reference to a state of the database: either a branch name (meaning its latest commit) or a specific commit identifier. Every Armature read happens "at a ref."
- **API (application programming interface) route.** One kind of request the API accepts, written as a method and a path, such as `GET /api/v1/documents/LearningObjective/x` (read) or `PUT /api/v1/documents/AssessmentItem/y` (write). `GET` reads, `PUT` and `POST` write, `DELETE` deletes.
- **HTTP status code.** HTTP (Hypertext Transfer Protocol) is the protocol web browsers and servers use to exchange requests and responses. A status code is the number every web response carries: 200 means success, 400 means the request was malformed, 403 means the hub refuses the request, most often for its host name or web page (`host_not_allowed`, `origin_not_allowed`), or for an identity not allowed the action (`forbidden`; ADR-0068, built 1 November 2026), 401 means the hub could not tell who is asking (no identity, an unregistered one, or a sign-in token it refuses), 404 means not found, 409 means a conflict, 422 means the request was well-formed but broke a rule, 412 means a precondition (such as "nobody changed this since I read it") failed, 500 means an unexpected server error.
- **Plugin / client.** A separate application that uses the API.

---

# Part II. How Armature has been developed

## 7. A timeline

Armature's development falls into five periods. The dates come from the repository's commit history and its session log (`.claude/HISTORY.md`; `.claude/SESSION.md` until 30 October 2026, which now holds only the current state).

### 7.1 Schema design (February 2026)

The project began on 22 February 2026 with a schema translated from an earlier entity-relationship diagram (drawn in Mermaid, a text-based diagramming language) of the design process. The first commit contained the schema, ten Architecture Decision Records (ADRs, explained in Section 8.1) and the project documentation. The first ten ADRs record the foundational modeling choices: an abstract base type for evidence, references rather than ownership, when to use a junction document, where to put the reference in a one-to-many relationship, how to sequence module content, how to enforce minimum cardinality, how module objectives work, enums as top-level types, semantic enrichments beyond the base diagram, and what was intentionally deferred.

On 26 February the schema went through a review (the commit message calls it a "multi-source analysis") that produced ADRs 0011 to 0015: placeholder objectives for incomplete authoring, the `DesignNote` type for free-form rationale, schema-level minimum cardinality, the `ArmatureDocument` base class, and the `User` type with authorship. On 27 February the database was set up in Docker (a tool that runs software in isolated containers), the schema was loaded, and a seed course was written (Section 20).

### 7.2 The first API and the position paper (March 2026)

In early March a web application was set up with Next.js (a framework for building web applications in the TypeScript programming language), and the first API (application programming interface) routes were written: eight read routes, two write routes, and a coverage route. These "demo-era" routes were shaped around imagined demonstration tools (`docs/demo-api.md` describes them). A types generator was written so the program's type definitions are derived from the schema rather than maintained by hand (Section 21.1).

On 31 March the position paper, *Armature: Infrastructure for Design Data*, was published (University of Pittsburgh).

### 7.3 The CoQui fit analysis (August to September 2026)

Over the following months CoQui, the first plugin, was built in its own repository. Building it against Armature's schema exposed gaps, and on 25 August ADRs 0016 to 0021 were added "from CoQui fit analysis": the key strategy for documents, the `DesignRecord` abstract root (so relationships can be annotated), item readiness, coverage that accounts for readiness, `DesignFinding` for evidence-grounded concerns, and the decision that Armature does not model practitioner performance. In September ADRs 0022 and 0023 followed: assessment items embed their options rather than storing them as separate documents, and each part of an item gets a client-assigned `fragmentId`.

On 5 October CoQui's lessons were consolidated into a handoff document, `docs/armature-asks-from-Coqui.md`: six concrete requests ("asks") and a list of what building CoQui taught.

### 7.4 The development plan and Phases 0 to 4 (October 2026)

On 5 October a phased development plan was written (`docs/development-plan.md`). It is grounded in nine principles taken from the position paper (Section 9) and in a test against overfitting to CoQui (Section 8.4). It divided the remaining work into eight phases, 0 to 7; a ninth, Phase 8, was added on 22 October. Between 5 and 7 October the plan was extended for rich artifacts (simulations, media) and two external systems were evaluated as possible stores for large files; a parallel research effort surveyed precedents from learning-data standards (`docs/research/`).

Phases 0 to 4 were then completed between 7 and 8 October 2026, each on its own branch and merged through a reviewed pull request (PR, a proposed set of changes reviewed before it joins the main line; PRs #1 to #10):

| Phase | Name | What it delivered |
|---|---|---|
| 0 | Ground truth | Defects fixed, documents reconciled with the code, automated checks (CI, continuous integration) added, database version pinned, ADR-0026 (where the API runs) |
| (spike) | ADR-0054 | A one-session experiment confirming the API could be written in a host-neutral framework (Hono, which does not depend on the program that hosts it), then adopted |
| 1 | Schema catch-up | Every accepted decision applied to the schema; items as trees of fragments; `DesignRecord` root; `DesignFinding`; readiness on items; generators rewritten; seed rewritten |
| 2 | Version control | The API exposes commits, branches, history, diffs and merges (ADR-0025); the API reaches the database through one adapter, a single module that translates between the two (ADR-0055) |
| 3 | Generic writes and the invariants engine | Identity resolution (ADR-0032); one write path for every type; every rule enforced on every write by the invariants engine (the code that checks the rules, Section 13); demo-era routes retired |
| 4 | Design intelligence | Coverage algorithm (ADR-0029); coverage, alignment, trace and impact reads; the decision that coverage is computed, never stored (ADR-0056); a first read-only Coverage View page |

As of 8 October 2026 the repository holds 106 commits, 34 decision records, and 95 automated tests that run against the live database.

### 7.5 Phases 5 to 8 and the proposals that followed (18 to 30 October 2026)

The remaining phases went quickly. Phase 5 (18 October) added the review vocabulary, findings and attestations (Section 15.4). Phase 6 (20 October) added external references and attachments, export profiles and slices, and the rule that outcome records name their source. Phase 7 (21 and 22 October) moved the hub into its own process and container, produced the typed client and types packages, put the contract suite in CI against a database service container, wrote the schema guide for tool authors and the administrator's deployment guide, and rehearsed the deployment on a fresh virtual machine and on a hosted server, which was then destroyed by choice; a standing hosted instance was deferred by decision. Phase 8 (22 and 23 October) built the Design Graph, the viewer's drawing of the whole graph (Section 18). Between 25 and 28 October a second writing tool, Quiver, was planned and built in its own repository, and plans were written for two more clients (Section 24.5). On 28 and 29 October four decision records were proposed, ADR-0065 to ADR-0068: a second role for the hub on a person's own machine, its store, authentication and authorization; on 30 October the first part of one of them, the hub's refusal of host names and web pages it does not serve, was built. As of 30 October 2026 the repository held 68 decision records and 296 automated tests. In the first half of November all four of those records were built: authorization on 1 November, the workspace hub's cycle that day and the file-backed store under it on 2 November, and authentication against an identity provider on 5 November; a desktop app that carries the workspace hub (ADR-0069) was built on 7 and 8 November and released on 11 November; and checks (ADR-0070) were accepted on 12 November and built by 15 November (Sections 14.10, 15 and 24.5). Section 24.5 describes what was decided in October, how it was built, and what is proposed next.

## 8. Working methods

The way Armature has been built is itself an expression of its thesis: design decisions are recorded with their rationale, made inspectable, and revised in the open.

### 8.1 Architecture Decision Records

Every significant decision is written up as an **Architecture Decision Record (ADR)**, a short document in `schema/docs/adr/` following a format proposed by Michael Nygard (2011): *Status* (proposed, accepted, superseded), *Context* (the situation that forced a decision), *Decision* (what was decided), and *Consequences* (what follows, good and bad). Most also record **alternatives considered** and why they were rejected.

ADRs are never deleted. When a decision is overturned, the old ADR is marked "Superseded by ADR-XXXX" and the new ADR explains what changed and why. This produces a readable history of the project's reasoning, including its mistakes. The repository calls this "Armature practicing what it preaches: design rationale preserved as structured, inspectable artifacts." The research survey in `docs/research/` notes that ADRs are one of the few rationale-capture practices that have survived in software engineering, where heavier argumentation tools did not, because they are short, live beside the work, and are superseded rather than edited.

**Numbering.** ADR numbers are mostly sequential, with deliberate gaps. Numbers 0030, 0031 and 0034 were reserved by the development plan for decisions not yet written; 0030 (external references and attachments) and 0031 (export profiles) were accepted on 20 October 2026, and only 0034 (interaction types) remains reserved; 0028, attestations, was written on 18 October 2026. Numbers 0035 to 0053 are provisional candidates from the research survey. ADR-0054 onward are decisions made after those blocks were reserved. Appendix D lists all of them.

### 8.2 Verify the platform before relying on it

A recurring discipline is that no decision relies on a database behavior until that behavior has been demonstrated. The script `scripts/platform_checks.js` creates a temporary scratch database, runs a lettered series of probes (A to BG by the end of December 2026, a few letters unused or held for checks not yet written), prints PASS, FAIL or INFO with the evidence, and deletes the scratch database. When an ADR depends on a behavior, it cites the check letter.

This discipline has paid off repeatedly. Check L, run in October 2026, found that TerminusDB checks that a referenced document *exists* but not that it is of the declared *type*: a field meant to hold an objective would accept a user record. Several earlier ADRs had assumed otherwise. The finding led to the first rule in the invariants engine (Section 13). Checks P and Q found that the TerminusDB documentation copied into the repository (the "vendored" documentation) described the merge conflict report and the direction of the rebase operation (which replays commits onto another branch) incorrectly. Check X found that one write mode merged old and new values instead of replacing them, so Armature never uses it.

The project also keeps a copy of the TerminusDB documentation in the repository (`docs/vendor/terminusdb/`), pinned to a known version by a sync script, with a written order of trust: the source code of the installed client library (the official code package for talking to TerminusDB) first, then the running database, then the vendored documentation, then the live website.

### 8.3 One source of truth, with generated derivatives

The schema file is the single source of truth. Everything else that describes the types is generated from it: the program's type definitions and the request-validation rules (the `@armatureproject/types` package under `packages/types/`, which a tool in another repository can install), and the human-readable schema appendix (`docs/SCHEMA_APPENDIX.md`). An automated check in CI (continuous integration, the automated checks run on every proposed change; Section 8.7) fails if the generated type definitions and validation rules drift from the schema (the readable appendix is not checked). Section 21.1 explains this in more detail.

### 8.4 Reference clients and the two-client test

The development plan names a "governing tension": CoQui is the only real client and was built partly to discover what clients need, so its requests are the best evidence available; but a hub shaped to fit one client is a backend for that client, not infrastructure.

To resolve this, the plan lists **reference clients**: at first ten, one real (CoQui) and nine plausible tools implied by the position paper, and since 21 October 2026 four more that are built or planned (the viewer, Quiver, a Model Context Protocol server and a Storyline bridge). The nine plausible tools are an objective and curriculum mapper, a needs-analysis intake tool, an activity and strategy designer, an outcomes importer, a research exporter, an AI (artificial intelligence) design assistant, a rich item authoring tool, a course builder that turns the design into a deliverable course (added 18 October 2026), and a distant complex-learning-object designer. They are a checklist, not a commitment to build anything.

The **two-client test** follows: *a capability enters the hub only when at least two reference clients would need it, and only in the generic form they share.* CoQui's request to read an item by identifier became the generic capability to read any document by identifier at any point in history. CoQui's request for review "rounds" did not enter the hub at all: a round maps onto a branch. Section 26 lists the CoQui concepts that failed the test.

> **[Interpretive framing]** The two-client test is a form of the generalization discipline familiar from design-based research: a design principle earns its place by holding across more than one context, not by fitting the first one.

### 8.5 Progressive formalization

The schema does not pre-design structure that real usage has not yet revealed (ADR-0010). Fields that hold rationale (`PrerequisiteRecord.rationale`, `DesignNote.rationale`, `LearningNeed.rationale`) are free text on purpose. When usage shows recurring structure, the field can be formalized step by step: first an optional category beside the text, then a structured type, then a reified relationship. The project calls this "a deliberate epistemological position: collect first, structure when you understand." Section 12.13 returns to it.

The supporting literature, gathered in `docs/research/further-reading.md`, includes Shipman and Marshall's (1999) "Formality Considered Harmful," which documents why people resist structure required up front.

### 8.6 Reassessing settled decisions on evidence

The project treats "settled" as "do not reopen without a strong reason," and it counts the cost a decision reveals once built as a strong reason. The clearest example is coverage. For more than seven months (from February to October 2026) the schema stored a coverage verdict on each module objective. On 8 October the algorithm was defined (ADR-0029), and the machinery to keep the stored verdict correct was built: a recomputation inside every write, then a recomputation after every merge, then a way to resolve merge conflicts on the computed value. Weighing that machinery showed the stored value was the mistake. The same day the decision was reversed (ADR-0056): coverage is computed when it is read and never stored. Most of that day's machinery was removed, and the one real need the stored value had been standing in for was recorded as a new proposal (ADR-0057). Section 17.6 tells this story in full.

### 8.7 Branches, reviews and automated checks

Each unit of work happens on its own branch named for it (`phase-2/version-control`, `spike/adr-0054-hono`). Before anything is committed, the proposed sequence of commits is shown for approval, one logical change per commit, with messages following the Conventional Commits format (a widely used convention for commit messages; `.claude/prompts/commit-message-guide.md`). The branch is then opened as a pull request (PR), reviewed, and merged in a way that keeps every individual commit visible in the history. Continuous integration (CI), an automated service that runs on every pull request, checks that the code passes its style rules (lint) and that the generated type and validation files match the schema. The integration tests (tests that exercise the API, or application programming interface, against a real database; 95 of them on 8 October 2026) ran only locally until Phase 7; since 22 October 2026 they run in CI as the contract suite, since 12 November in three parts, each against its own database container, beside a type check, a browser test of the viewer, the file-backed store's tests on Windows and a build of both container images.

### 8.8 AI-assisted development

Armature has been developed with substantial assistance from an AI coding assistant (Anthropic's Claude, through the Claude Code tool). The arrangement deserves a plain description because it bears on how the repository's documents should be read.

- **Sessions and handoffs.** Work proceeds in sessions. Each session begins by reading the project's context files (`.claude/CLAUDE.md`, `.claude/PROJECT_CONTEXT.md`) and the state file (`.claude/SESSION.md`), and ends by adding an entry to the session log (`.claude/HISTORY.md`, split from the state file on 30 October 2026) with what was done and what was decided, then updating the state file with what comes next. Since 21 December 2026 several sessions can run at once, each in its own working copy of the repository (a git worktree, created by the Orca desktop program), so the log became one file per session in `.claude/history/`, with `HISTORY.md` kept as the archive of the entries before; two sessions closing at once would otherwise write the same lines of one file. During a session, its plan and a running log of results and decisions are kept in working files outside version control (`.planning/`), so that nothing is lost when the assistant's conversation is summarized; at the close each entry moves to its home and the files are emptied. The API's numbered constraints are kept apart from the context files, in `.claude/rules/api.md`, which the tool loads only when a session reads or edits the API's or the schema's files. The session log is therefore a detailed record of the development process, written as it happened. Since 17 December 2026 the working rules the Armature repositories share (branches and commits, sessions and their close, the planning files, writing, issues) are kept in one place, a private repository, [`mossglenn/armature-practice`](https://github.com/mossglenn/armature-practice), which `.claude/CLAUDE.md` imports; what is Armature's alone stays in this repository.
- **Human direction and approval.** The project's author sets direction, decides open questions and approves each commit and merge. Decision records are proposed, discussed and accepted before they land. Several of the most consequential decisions (for example ADR-0056) came from the author questioning work the assistant had built.
- **What the assistant did.** Drafting code, tests, decision records and documentation; running the platform checks; reading the database client's source code to answer questions; and, in a parallel session, the standards-precedents research survey, which is labeled as a dated snapshot exported from a living document.
- **Safeguards.** The verification discipline (Section 8.2), the test suite, CI, the requirement that every decision be written down, and the review of every commit before it lands.

This is consistent with the position paper's claim that AI contributions should be "subject to the same structural review as human contributions."

## 9. The principles the plan is built on

The development plan restates the position paper as nine principles, labeled P1 to P9, each a constraint on the hub. Later sections cite them.

| Label | Principle | What it constrains |
|---|---|---|
| P1 | Design data is artifacts, named relations, and process data | Every phase must leave history more inspectable, and nothing may assume an artifact is a single document or file |
| P2 | Armature is infrastructure, not a tool | The hub provides storage, identity, history, constraints and intelligence; workflow, user interface and import/export formats stay in plugins |
| P3 | Version control modeled on Git | Commits, branches and history are first-class in the API (application programming interface) |
| P4 | Design intelligence comes from structure, not AI (artificial intelligence) | The hub owns analyses like coverage and exposes them as reads; plugins do not each reimplement them |
| P5 | AI is a collaborator subject to the same review | Provenance must distinguish an AI agent from a person without a later schema change |
| P6 | Complement standards by reference | Artifacts need a way to reference external identifiers (CASE, the Competencies and Academic Standards Exchange; QTI, the Question and Test Interoperability specification; xAPI, the Experience API) without duplicating those standards |
| P7 | Two adoption paths, one graph | The schema must be sliceable and exports comparable across institutions |
| P8 | From craft to engineering, without surveillance | No route exposes a per-person aggregate (ADR-0021, an Architecture Decision Record) |
| P9 | Progressive formalization | Free text stays free text until usage shows what structure is warranted |

(CASE, QTI and xAPI are explained in Section 24.)

---

# Part III. How Armature works

## 10. The architecture in one picture

Armature has three layers, and one rule governs them: **plugins talk only to the API (application programming interface), never to the database.**

```mermaid
flowchart TB
  subgraph Clients["Clients"]
    P["Plugins such as CoQui"]
    V["Armature's own pages<br/>(the Design Graph, the Coverage View)"]
  end
  subgraph Hub["The Armature API (app/lib/api/)"]
    I["Identity, authorization and provenance<br/>who is asking, what they may do; author of every change"]
    D["Core document API<br/>read at any point in history, list, write,<br/>history, differences, branches, merges,<br/>checks, the event feed, export"]
    R["Invariants engine<br/>the rules the database cannot enforce"]
    G["Design-intelligence reads<br/>coverage, alignment, trace, impact,<br/>attestations, item statistics, module content"]
    S["Store adapter<br/>the only code that talks to the database"]
  end
  DB[("TerminusDB<br/>documents, graph, commit history")]
  P -- "HTTP (Hypertext Transfer Protocol)<br/>web requests to /api/v1" --> Hub
  V -- "the same requests over HTTP,<br/>through the same client library as a plugin" --> Hub
  I --> D
  D --> R
  G --> S
  R --> S
  D --> S
  S -- "HTTP" --> DB
```

The rule matters for three reasons.

1. **The API is where the rules live.** The database enforces some constraints (field types, required fields, allowed values) but cannot enforce others (Section 13). If a plugin wrote directly to the database, it could bypass them.
2. **The API is where identity and history are attached.** Every change is recorded with the person (or AI, artificial intelligence, agent) responsible and a reason. A direct write would lose that.
3. **The boundary is the demonstration.** Armature's claim is that it is shared infrastructure underneath many tools. A visible, enforced boundary is what makes the hub-and-plugin model real rather than a diagram.

### 10.1 Where the code runs

The API is written with **Hono**, a small web framework built on the standard web request and response types that every modern JavaScript environment supports (ADR-0054, an Architecture Decision Record). It runs as its own program: `app/server.ts` serves it with Node's HTTP server, a build step (esbuild) folds the API and its packages into one file, and `docker/hub.Dockerfile` packages that file with Node as a container holding nothing else. A running API in front of one database is a **hub**: the one address, ending in `/api/v1/`, that every tool talks to. Until 21 October 2026 the API also ran inside the **Next.js** web application that serves Armature's own pages (Next.js is a framework for building websites); that made the pages a second hub with their own database credentials, so the mounting was removed and the pages became what every other tool is, a client of a hub reached over the network. Nothing in the API code ever imported anything from Next.js, which is why moving it to its own server was a deployment change and not a rewrite, as ADR-0026 said it would be (decision 4). A test starts the hub on a spare port and checks that its answers over the network match the application's in-process ones.

The vocabulary, used the same way everywhere in this document: a **server** is a machine; the **schema** is the vocabulary of records; the **API** is the contract at `/api/v1/` and the code that implements it; a **store** is one TerminusDB database, and the TerminusDB process holds any number; a **host** is one process running the API's code; a **hub** is one host bound to one store, the address a client talks to, and both of the project's products run one; **Armature** is the server product and an **instance** one running copy of it, with its particular data; **Armature Desktop** is the companion app on a person's own computer (ADR-0094); a **client** or **plugin** is any program that consumes the API; the **viewer** is Armature's own pages, a client that only reads. An instance as deployed is three containers on one server, the store, the hub and the viewer, on two private networks, with a fourth, the Caddy web server, the only one reachable from outside when the instance is public; `docs/deployment.md` is the operator's guide.

The Next.js application is the viewer: Armature's own pages (Section 18). They call a hub exactly as a plugin does, through the same client library, so they cannot do anything a plugin could not, and they need nothing but the hub's address and, on a hub that authenticates its callers (the `oidc` resolver, since 5 November 2026; Section 15), a credential of their own.

The database, TerminusDB, runs in a Docker container (Docker is software that runs programs in isolated, reproducible environments called containers) defined in `docker/docker-compose.yml`, pinned to version 12.0.7. The same file can run the hub and the viewer beside it (`docker compose --profile hub up`), and with a web server in front for encrypted public access (`--profile public`, Caddy, which refuses to start while the database keeps its default password), which is how a hosted instance runs; locally the store alone runs in Docker and the API on the machine. Since 1 November 2026 the containers sit on two private networks: the database on one joined only by itself, the hubs and the operator's scripts, so the viewer, the web server and any client placed beside the instance reach the hub and never the database (ADR-0067 decision 8). Under the authenticating resolver (`oidc`, since 5 November 2026) the public profile also publishes the hub through Caddy at its own name, so a writing client elsewhere can reach it. Further profiles run a workspace hub beside them (`--profile workspace`), the operator's scripts (`operator`) and an identity provider for rehearsals (`rehearsal-oidc`).

A hub has one of two roles (ADR-0065). Every hub on a server is a **remote hub**, where branches are created, merged and deleted and people registered. A **workspace hub** is the same API on one person's machine: it holds workspaces cloned from one remote, serves the person's tools there, and refuses what makes history shared, saying so in `GET /discover` (Section 24.5). Since November 2026 a designer runs one as the desktop app (ADR-0069, released 11 November 2026), the same workspace hub with a window and a sign-in.

### 10.2 Why a versioned address prefix

Every route lives under `/api/v1/`. The `v1` is part of the contract a plugin depends on; the host serving it is not. The prefix stands for the interface's own conventions (the envelope around a response, the `ETag` and `If-Match` headers, the shape of an error) and changes only if they do, which no plan foresees. A change to what the routes carry, even one that breaks existing plugins, is a dated revision under the same prefix (Section 14.9). That is ADR-0084's rule (accepted 8 December 2026); the earlier plan, a breaking change introduced as `/api/v2/` while `v1` kept working, was dropped because a hub could keep an old prefix working over a new schema only by translating every route back to the old shapes, code to write and keep true for each such change. The routes written in March 2026, before the prefix existed, were unversioned; they were kept working until Phase 3 replaced them and then retired (ADR-0026).

## 11. The database: TerminusDB

### 11.1 What TerminusDB is

**TerminusDB** is an open-source database that combines three things Armature needs:

- **A document model.** Data is stored as JSON documents (JSON, JavaScript Object Notation, is a common text format for structured data), each with a type and an identifier. This is a natural fit for design artifacts, each of which is a self-contained record.
- **A graph underneath.** References between documents are edges in a graph, so the database can follow relationships in any direction.
- **Version control built in.** Every change is a commit with an author, a timestamp and a message. Branches, differences between commits, history per document, and a three-way merge (Section 14.6) are features of the database, not something Armature has to build.

It also enforces a schema: a document that does not match its declared type is rejected. And it operates under a **closed-world assumption**: only what is stated in the database is true, and every query has a deterministic answer. (The alternative, the open-world assumption of some semantic-web systems (systems built on linked-data standards for the web), treats missing information as unknown rather than false, which makes "which objectives have no items?" hard to answer.)

### 11.2 Why a graph, and why this graph database

The project separates two arguments that are easy to conflate (ADR-0017, an Architecture Decision Record).

**The argument for a graph.** Three capabilities make a graph earn its place:

1. **Heterogeneous references.** A design note can be about *any* design record: an objective, an item, a prerequisite relationship, a module's declaration of an objective. In a graph this is a single field typed to a common supertype. In a relational database (tables and rows, the model behind most learning management systems, or LMSs) it means either a "type" column plus an "id" column with no integrity checking, or one table per possible subject type.
2. **Multi-hop traversal without predeclared joins** (a join is how a relational database combines tables). "Find the learning need that generated the objective this item assesses" is a walk along edges.
3. **Recursive reachability.** "Is objective A a transitive prerequisite of objective B?" is a graph question.

ADR-0017 adds an important caveat: if Armature did *not* make relationships into records with their own properties, a relational database would serve it well. It is the attributed relationships and the ability to annotate anything that make the graph worth having.

**The argument for TerminusDB specifically** is different: its closed-world semantics, its document model, and above all its built-in commit history, branches and merge. The position paper's version-control model (Section 14) would otherwise have to be built from scratch.

**Alternatives considered.**

- *A property graph database such as Neo4j.* Property graphs can put properties on an edge, but an edge cannot be the subject of anything else. The moment a design note must annotate "the alignment between this item and that objective," a property graph must turn the alignment into a node, exactly as TerminusDB does. Any database would converge on this. Neo4j also has no built-in branching or commit history.
- *A relational database (such as PostgreSQL).* Strong integrity and querying, but polymorphic references ("a note about anything") are awkward, and history would have to be built by hand. CoQui itself uses PostgreSQL for its own operational data, which is appropriate there because CoQui needs per-table constraints, triggers and sequences (database features that enforce rules and number records automatically) that TerminusDB lacks.
- *A plain document store.* Would hold the documents but not the graph or the history.

### 11.3 What TerminusDB does and does not enforce

This distinction drives much of Part III.

| Enforced by TerminusDB | Not enforced by TerminusDB (Armature enforces it) |
|---|---|
| Field types (text, number, date, true/false) | That a referenced document is of the *declared* type (Section 13, constraint 0) |
| Required fields are present | Rules that span documents ("no two items in one assessment at the same position") |
| Enum values are from the allowed list | Conditional rules ("a dismissed finding needs a reason") |
| Minimum counts on sets (`@min_cardinality`) | Who is allowed to do what: from `Grant` documents on `main` (ADR-0068, built 1 November 2026; Section 15.5) |
| A referenced document exists | Anything about meaning (left to people) |
| Identifiers are unique | |

## 12. The schema: Armature's vocabulary for design

The schema (`schema/schema.json`) defines every kind of record Armature holds. It is written in TerminusDB's schema language and documented inline: every type and nearly every field carries a description, and those descriptions are authoritative. A generated, human-readable version is in `docs/SCHEMA_APPENDIX.md`.

This section explains the schema conceptually. It follows the design lifecycle from evidence of need to outcomes, then explains the cross-cutting patterns.

### 12.1 Basic building blocks

- **Classes (types).** Each kind of document is a class, such as `LearningObjective`. There are 37 classes: four abstract (one of them, `Fragment`, also an embedded part), four concrete embedded parts (Section 12.7), and 29 concrete document classes, the newest the end of a registration (Section 15.5).
- **Fields.** Each class has fields. A field is either a plain value (text, number, date, true/false), a reference to another document, an enum value, or an embedded part (Section 12.7).
- **Required, optional, sets and lists.** A field is required unless marked `Optional`. A `Set` holds any number of unordered values; a `List` holds ordered values. A set can declare a minimum count (`@min_cardinality`).
- **Enums.** Twenty controlled vocabularies, such as `BloomsLevel` and `ItemStatus`. Using an enum rather than free text means "MultipleChoice," "multiple_choice" and "MC" cannot all appear, so queries are reliable (ADR-0008; ADR stands for Architecture Decision Record).
- **Inheritance.** A class can inherit fields from another. Abstract classes define shared fields and cannot be created directly.

### 12.2 The design lifecycle, as the schema sees it

```mermaid
flowchart LR
  EV["LearningEvidence<br/>(metric or descriptive)"]
  NE["LearningNeed"]
  OB["LearningObjective"]
  PR["PrerequisiteRecord"]
  IT["AssessmentItem<br/>(item bank)"]
  II["ItemInstance<br/>(placement)"]
  AS["Assessment"]
  AC["LearningActivity"]
  MO["ModuleObjective<br/>(declaration)"]
  MD["Module"]
  CO["Course"]
  DS["LearningDataset"]
  ME["LearningMetric"]
  EV -- "NeedEvidenceLink<br/>(confidence)" --> NE
  OB -- "generatedBy" --> NE
  PR -- "objective, prerequisite" --> OB
  IT -- "assesses" --> OB
  AC -- "targets" --> OB
  II -- "implements" --> IT
  II -- "assessment" --> AS
  AS -- "module" --> MD
  MO -- "references" --> OB
  MO -- "module" --> MD
  MD -- "course" --> CO
  DS -- "producedBy" --> AS
  ME -- "derivedFrom" --> DS
```

*Arrows point from the document that holds the reference to the document it names. Labels on arrows are field names; labels in parentheses are data carried on a junction document.*

Read left to right, this is the instructional design process: **evidence** grounds a **need**; the need generates **objectives**, which may require other objectives as **prerequisites**; **items** assess objectives and **activities** target them; items are placed into **assessments**, which belong to **modules**, which belong to a **course**; modules **declare** the objectives they intend to address; when an assessment is administered it produces a **dataset**, from which **metrics** are derived; and a metric can in turn serve as evidence for a new need, closing the loop.

### 12.3 The document types, one by one

**Evidence and needs (needs analysis).**

- **`LearningEvidence`** (abstract) is evidence of a learning need, with a collection date and a source. It has two concrete forms (ADR-0001):
  - **`LearningMetric`**: a quantitative measurement at a point in time (a pass rate, an average score, an item's difficulty), with a value and a unit, optionally derived from a `LearningDataset` and optionally naming the design record it measures (`subject`; ADR-0058).
  - **`DescriptiveEvidence`**: a qualitative finding from a needs-analysis activity, with the method used (`Interview`, `Survey`, `Observation`, `FocusGroup`, `DocumentReview`, `ExpertReview`, `Other`) and what was found.
- **`LearningNeed`**: a documented gap between current and desired learner performance, with a required rationale and an optional triage priority (`Critical`, `High`, `Medium`, `Low`). A need is connected to its evidence through `NeedEvidenceLink` (Section 12.4).

> **[Interpretive framing]** `LearningNeed` corresponds to the needs-assessment tradition in instructional design, in which a need is defined as a gap between current and desired results (Kaufman, 1972†). The split between quantitative and qualitative evidence mirrors the mixed-methods data a needs analysis typically gathers.

**Objectives.**

- **`LearningObjective`**: a measurable statement of an intended learning outcome. It is the central node of the graph: needs generate it, prerequisites connect it to other objectives, items assess it, activities target it, and modules declare it. Fields: a lifecycle state (`Draft`, `Active`, `Deprecated`, `Archived`), an optional Bloom's level, and an optional reference to the need that generated it (`generatedBy`).
- **`PrerequisiteRecord`**: a relationship between two objectives, saying one must be met before (or alongside) the other. It carries a required **type** (`Hard`: the learner cannot reasonably succeed without it; `Soft`: recommended; `Corequisite`: learned alongside) and a required **rationale**. The rationale is required because, in the schema's words, "this is the core Armature value proposition: design decisions are explicit, not implicit."

> **[Interpretive framing]** The `BloomsLevel` enum uses the six levels of the revised taxonomy (Remember, Understand, Apply, Analyze, Evaluate, Create; Anderson & Krathwohl, 2001†). Because objectives and items share the same enum, the alignment read can compare them directly (Section 17.3).

**Assessment.**

- **`AssessmentItem`**: a single reusable question in the **item bank**. It exists independently of any test. It has a stem (the question), an ordered list of options, optional general feedback for correct and incorrect responses, an item type (eight formats: `MultipleChoice`, `MultipleSelect`, `TrueFalse`, `ShortAnswer`, `Essay`, `Matching`, `Ordering`, `FillInTheBlank`), a review status, an optional Bloom's level, and the set of objectives it **assesses** (possibly none: since 20 October 2026 an item may exist before anyone aligns it, counting toward no objective until it is, with the alignment read listing every such item; ADR-0060). Its statistics are not stored on it but recorded as measurements about it (Section 12.14).
- **`Assessment`**: a named collection of placed items for a purpose within one module, with settings such as whether to randomize order, a passing score and the number of retakes allowed.
- **`ItemInstance`**: the placement of a bank item into one assessment, with its position (`sequence`), point value, whether its options are randomized, and its placement status (Section 12.8).

> **[Interpretive framing]** Difficulty (the proportion answering correctly) and discrimination (how well the item separates higher from lower performers) are the two classic item statistics of classical test theory. Both are properties of an item *for a population*, which is why Armature records each with the cohort and design version it came from (Section 12.14).

**Instruction.**

- **`LearningActivity`**: a reusable instructional activity that targets at least one objective, with an optional activity type (`Reading`, `Video`, `Simulation`, `WorkedExample`, `Discussion`, `Practice`, `Reflection`, `Other`). The type makes instructional strategy queryable: "which objectives have no practice activity?"
- **`Lesson`**: a reusable, named, ordered set of activities that a module schedules, the peer of an assessment (for example, a worked example followed by two practice problems); a designed sequence, not a timetable slot. Lessons are deliberately flat: a lesson cannot contain another lesson. (Called `ActivityGroup` until ADR-0064, 22 October 2026.)

**Structure.**

- **`Course`**: the top-level container for a design project. Deliberately minimal.
- **`Module`**: an instructional unit within a course, optionally sequenced. It contains activities and lessons (through junction documents), contains assessments (each assessment names its module), and declares the objectives it intends to address (through `ModuleObjective`).

**Outcomes.**

- **`LearningDataset`**: a named collection of performance data, typically produced when an assessment is administered to a cohort, with an optional administration date, cohort label, and a reference to the assessment that produced it (`producedBy`).
- `LearningMetric` (above) derives from a dataset.

**Rationale and review.**

- **`DesignNote`**: free-form rationale about one or more design records (Section 12.9).
- **`DesignFinding`**: an evidence-grounded concern about one or more design records, with a status (Section 12.9).
- **`Attestation`**: one person's verdict (`Affirmed` or `Declined`) about a design record or one part of it, as of a commit, with or without a written claim (ADR-0028; Section 24.2).

**Authority.**

- **`Grant`**: a record on `main` that a user holds a role (`Owner`, `Maintainer`, `Administrator`, `Relay`) on a branch or on all of them (ADR-0068; Section 15.5).
- **`InstanceRule`**: a record on `main` that a rule holds for the whole instance; the one there is closes branches with no owner to all but a maintainer of every branch (ADR-0090; Section 15.5).
- **`RegistrationEnd`**: a record on `main` that a person's, an agent's or a service's registration was ended, so the hub refuses them everything; or, once `Revoked`, that the end was taken back (ADR-0092; Section 15.5).
- **`CheckRequirement`**: a record on `main` that a named check, reported by a registered agent, is required or advisory for merges into a branch (ADR-0070; Section 14.10).
- **`Workspace`**: a record on `main` that a branch is a workspace: its owner, the branch it came from, and the one computer with the desktop app that it is linked to (or none). It is `Active` while the branch exists and `Closed` once it is deleted. Only the hub writes one, and the shared hub refuses a write to a linked workspace's branch from anywhere else (ADR-0072; Section 24.5).
- **`MergeRequest`**: a record on `main` that someone asked for one branch to be merged into another, with a message, and of who decided. It is `Open` until decided, then `Merged` (naming the merge commit) or `Closed`. Every merge from a workspace and every merge into `main` goes through one. Whether it would merge cleanly is worked out each time it is read, never stored (ADR-0072; Section 24.5).

**People.**

- **`User`**: a person or AI (artificial intelligence) agent who participates in the design process (Section 15).

**Parts of items (fragments).**

- **`Fragment`** (abstract), **`TextFragment`** and **`ItemOption`**: the embedded parts of an assessment item (Section 12.7).
- **`ExternalRef`** and **`Attachment`**: embedded coordinates that point out of the graph, at an identifier in another system or at bytes in a file store, carried by any artifact and (attachments) by any fragment (Section 12.7, ADR-0030, 20 October 2026).

**Abstract roots.**

- **`DesignRecord`** and **`ArmatureDocument`**: shared supertypes (Section 12.11).

### 12.4 Relationships as first-class records

A central pattern in Armature is that some relationships are not just references; they are documents in their own right, called **junction documents** (also called reified relationships). The rule for when to do this is ADR-0003's: **if a relationship needs to carry data, it gets a junction document; otherwise it is a plain reference.**

| Relationship | How it is stored | Why |
|---|---|---|
| Item assesses objective | `AssessmentItem.assesses`, a set of references | The link carries no data of its own |
| Activity targets objective | `LearningActivity.targets`, a set of references | Same |
| Need is informed by evidence | `NeedEvidenceLink` junction, with `confidence` (`High`, `Medium`, `Low`, `Preliminary`) | The designer's weighting of each piece of evidence is a decision worth recording. The weighting is reliability, not direction: evidence that argues *against* a need has no relation yet, an open question in the development plan (§6) |
| Objective requires objective | `PrerequisiteRecord` junction, with `prerequisiteType` and `rationale` | The kind and reason for a prerequisite are the decision |
| Module declares objective | `ModuleObjective` junction, with `role` (`Primary`, `Supporting`, `Prerequisite`), optional `roleRationale`, and `sequence` | The role an objective plays in a module is a decision |
| Activity placed in module | `ModuleActivityLink` junction, with `sequence` | Order matters |
| Lesson placed in module | `ModuleLessonLink` junction, with `sequence` | Order matters |
| Activity placed in lesson | `LessonActivityLink` junction, with `sequence` | Order matters |
| Item placed in assessment | `ItemInstance` junction, with `sequence`, `pointValue`, `randomize`, `status` | Placement has its own settings and its own clearance |
| Item used formatively in an activity | `ActivityItemLink` junction, with an optional `sequence` (since 20 October 2026, ADR-0061) | A poll or practice question happens in an order, carries no score, and must not be mistaken for a graded placement |

These eight junction types are tagged with the category `relationship` in the schema (Section 12.11), as is `Attestation`, a person's verdict about a record (Section 24.2).

**How declarations are written.** ADR-0007 (February 2026) said a `ModuleObjective` would be "created programmatically by the API" (the application programming interface) when a designer assigned an objective to a module, and not edited directly through a user interface. That is not what was built: clients write `ModuleObjective` documents through the same generic write route as everything else, and the seed writes seven. On 18 October 2026 the project recorded the built behavior as the decision. The rule had existed to protect the stored coverage field, which ADR-0056 removed (Section 17.6), so what remains is a designer's decision of the kind the graph exists to hold. And the hub had no other event to react to: inferring declarations from where items are placed would erase exactly the "declared but never assessed" case that coverage reports. Because they are documents, they can themselves be annotated: a design note can explain why an activity is third in a module, or why a piece of evidence carries only preliminary confidence (ADR-0017).

ADR-0017 records a caution against overdoing this: naming a "relationship" category invites turning every connection into a document for tidiness. Plain references remain the default and carry most of the traversal; a relationship earns a junction document only by carrying data.

**Back-references on children (ADR-0004).** For one-to-many relationships, the reference lives on the child, not the parent. An assessment names its module (`Assessment.module`); the module holds no list of assessments. A placement names its assessment; the assessment holds no list of placements. This keeps parent documents small however many children they have, and adding a child never requires rewriting the parent. Finding "all assessments in this module" is a query on the child's field.

> **[Interpretive framing]** The junction-document pattern is how Armature realizes the position paper's "meaningfully named relations." In argumentation terms, a `PrerequisiteRecord` is a claim (A requires B) with a warrant (its rationale) and a qualifier (Hard, Soft or Corequisite).

### 12.5 Reuse: the item bank and placements

Reuse is a first-class design capability (ADR-0002: all relationships use references, not ownership). An activity can appear in several modules and lessons; an item can appear in a pre-test and a post-test. This is why `AssessmentItem` (the reusable item) and `ItemInstance` (its placement in one assessment) are separate.

**One placement per item per assessment.** An `ItemInstance`'s identity is derived from the pair (assessment, item), so the same item can be placed in an assessment at most once. Writing the same pair again replaces the placement, which keeps its position and point value freely editable. Two forms of the same test are modeled as two assessments. This was decided on 8 October 2026 as a timing decision rather than a permanent one: it will be revisited if the schema gains a section or form *inside* an assessment, or if an importer meets a source (such as QTI, the Question and Test Interoperability specification, which permits it) that references one item twice in one test.

### 12.6 Sequencing module content (ADR-0005)

A module's content mixes standalone activities and lessons in a pedagogical order, and each lesson has its own internal order. Armature uses two independent integer sequences:

```
Module
  ModuleActivityLink       sequence 1  → a standalone activity
  ModuleLessonLink  sequence 2  → a lesson
    LessonActivityLink    sequence 1  → first activity in the lesson
    LessonActivityLink    sequence 2  → second activity in the lesson
  ModuleActivityLink       sequence 3  → another standalone activity
    ActivityItemLink       sequence 1  → a question the activity asks in passing (ADR-0061)
```

The two kinds of module link share one numbering space (no activity and lesson may both be at position 2), and a lesson's activities have their own numbering. Gaps are allowed (1, 2, 10) so a designer can insert without renumbering. The API enforces the uniqueness rules (Section 13, rules 3 and 4, and rule 17 for the questions inside an activity). ADR-0005 also assigned the API the job of merging the two kinds of link into one ordered view of a module's content; since 22 October 2026 the module-content read does it (Section 17.8), so a client no longer sorts the link documents itself.

**Alternative rejected:** a composite value such as "2.1" (lesson 2, activity 1). It is compact but ambiguous: as a decimal, "2.10" equals "2.1."

### 12.7 Items as trees of fragments

An assessment item is not a flat record. Its stem, each option and each piece of feedback is an embedded **fragment**, and each fragment carries a **`fragmentId`**.

```
AssessmentItem
  stem               TextFragment   { fragmentId, text?, attachments }
  options            List of ItemOption
                       { fragmentId, text?, attachments, isCorrect, feedback?, purpose? }
  correctFeedback    TextFragment   (optional)
  incorrectFeedback  TextFragment   (optional)
```

An `ItemOption` can carry a `purpose`: free text saying what the option is for, such as the misconception a distractor targets. This is design rationale at the level of a single option. An option's own `feedback` is plain text rather than a fragment, so it cannot be addressed separately; CoQui's handoff had proposed giving it a `fragmentId`, and that difference is recorded but undecided.

**Why parts need their own identity.** A reviewer needs to say "option B is ambiguous," not just "this item has a problem." That requires a stable address for each part. The address must survive editing the option's text and reordering the options.

**The story of how this was decided** (ADRs 0016, 0022, 0023, 0033):

1. Originally, options were separate documents (`Response`), each pointing back to its item. Their identity was derived from the item plus the option's label, so the seed data labeled options "A," "B," "C," "D" rather than storing the answer text, and editing an option's label changed its identity (ADR-0016 diagnosed this).
2. CoQui's development asked whether an option ever needs identity independent of its item. The answer was no: options are never shared across items, and moving an option to another item would silently change its meaning. The `Response` document was removed and options were embedded in the item (ADR-0022). The database's history still reports which option changed between two versions, because it compares nested structure.
3. Embedded parts have no identity of their own in the database. A platform check (J4) confirmed that every time an item is replaced, the database regenerates the internal identifiers of its parts. So part identity has to come from somewhere else: the **`fragmentId`**, assigned once by the authoring tool when the part is created, never derived from position or display order, and never reused (ADR-0023). Armature checks only that fragment identifiers are unique within an item.
4. To avoid making multiple-choice options the only possible kind of part, options were modeled as one specialization of an abstract `Fragment` (ADR-0033). Future item types (drag-and-drop, hotspot, media) can add new fragment kinds beside them without re-identifying anything. A tool that has never seen a particular item type can still list its fragments, read their text, and attach a comment to one.

**Parts that are not text (ADR-0030, 20 October 2026).** A fragment's `text` is optional. An option that is a picture, a stem that is an audio clip, carries an **attachment** instead: a reference to the bytes in a file store, with the store named, the file's path, the store's own revision when it is versioned, and always a content hash (a fingerprint of the bytes, with the algorithm named as in the IANA registry: `sha-256`, `sha-1` and so on). A fragment must carry text or at least one attachment (rule 19); an attachment in a versioned store must name a revision, and its hash must have the length its algorithm implies (rule 18). The graph never holds the bytes. Because a changed hash is a change to the fragment, re-exporting an image makes every attestation on that option stale (Section 24.2), exactly as rewording it would. Any artifact can also carry attachments of its own (a rendered export, a source document, the asset tree a learning object was built against) and **external references**: identifiers in other systems such as a CASE competency, a QTI item or an xAPI activity, with the system named and nothing else copied in.

The `fragmentId` is modeled on the fragment part of a web address (the `#section` in `page.html#section`): a stable resource plus an address within it. A comment about a part is addressed to the pair (item identifier, fragment identifier).

The plan's evaluation of two external file stores (Section 25) found that both separate a part's stable identity from its changing content, as Armature does: three independent content-addressed designs (storage designs that identify a file by a fingerprint of its contents) arriving at the same separation. The research survey found several learning platforms that suffered when they did not separate the two (one regenerated identifiers on import; another derived step identifiers from position and overflowed). The plan records this as evidence the separation is right.

### 12.8 Readiness: the item's status and the placement's status (ADR-0018)

`ItemStatus` has four values: `Draft` (not yet reviewed), `InReview` (under subject-matter-expert or editorial review), `Approved` (cleared), and `Retired` (removed from use).

Originally only the *placement* had a status. CoQui's fit analysis showed why that fails: an item that has never been placed in a test cannot record that it was reviewed and approved; an item reused in three tests has three independent review states and nothing says which answers "is this question correct?"; and two different questions were collapsed into one field.

The fix records both:

- **`AssessmentItem.status`**, the item's own review lifecycle: *is this question correct and properly aligned?* It travels with the item everywhere.
- **`ItemInstance.status`**, placement clearance: *is this item cleared for use in this particular assessment?* An item can be sound but inappropriate in one test, or embargoed because it is in use on a pre-test.

One rule connects them (constraint 10): a placement may not be `Approved` while its item is `Draft` or `InReview`. Placement clearance never runs ahead of the item's own review.

A plugin with a richer review workflow (CoQui has states like "sent back" and "blocked") maps its states onto these four at its boundary. The hub carries only the vocabulary every tool would need.

### 12.9 Recording rationale and concerns

Armature has three ways to record *why*, and they serve different purposes.

1. **Inline rationale fields** on records where the reason is intrinsic to the relationship: `PrerequisiteRecord.rationale` (required), `LearningNeed.rationale` (required), `ModuleObjective.roleRationale` (optional), `ItemOption.purpose` (optional).
2. **The commit message.** Every change carries a required reason (Section 14). This is the primary record of why something changed.
3. **Separate rationale documents**, for reasons that do not fit a slot:
   - **`DesignNote`** (ADR-0012) records a decision someone made and why. It has a required rationale, at least one subject (any design record), and an optional category (`BloomsLevelChoice`, `AssessmentStrategyChoice`, `SequencingDecision`, `PrioritizationDecision`, `ScopeDecision`, `AlignmentDecision`, `PrerequisiteIntent`, `Other`).
   - **`DesignFinding`** (ADR-0020) records that someone judged something to be a *problem*, and what became of that judgment.

**Notes and findings are different speech acts.** A note asserts a settled decision: the author explaining themselves. A finding is unsettled by definition: it awaits judgment, may be rejected, and its value lies partly in whether anyone acted on it. Collapsing the two would lose the difference between "we decided this" and "someone thinks this is wrong."

A `DesignFinding` has: what the concern is (`finding`); one or more subjects; an optional second record it is `regarding` (for concerns about a relationship, such as an item and the objective it claims to assess); optional supporting evidence (typically `DescriptiveEvidence` with method `ExpertReview`); an optional confidence; an optional `fragmentId` naming one part of its single subject (a note can carry one too; ADR-0028); the commit it was made against (`asOf`, Section 24.1); a status (`Open`, `Addressed`, `Dismissed`); and a resolution rationale, **required** when the status is `Dismissed`, because "a concern waved away without explanation launders a judgment as a fact."

The originating requirement for findings came from CoQui: a tool working at one layer (reviewing items) often discovers evidence about another (three items drawing the same expert objection is evidence that the *objective* is ambiguous). A finding lets a plugin flag a problem with an artifact it is not permitted to edit, because the finding is a new document pointing at the artifact, never a change to it.

**Placeholder objectives and `PrerequisiteIntent` (ADR-0011).** Designers sometimes know an objective has a prerequisite before they have written it. A `PrerequisiteRecord` must connect two real objectives, so the workflow is to create the prerequisite objective as a `Draft` first (for example, "TBD: prerequisite for objective X"), then the record. If the prerequisite is only suspected and cannot even be stubbed, the designer records a `DesignNote` with category `PrerequisiteIntent`. This keeps every prerequisite record a complete edge in the graph. **Alternative rejected:** a "draft" flag on the prerequisite record itself, which would duplicate what the objective's own `Draft` state already says.

### 12.10 People and authorship

Every artifact (everything inheriting `ArmatureDocument`) has an optional `createdBy`, a reference to the `User` responsible for the record entering the graph: the designer who authored it, the person who imported evidence, or an AI agent. It is set by the API from the resolved identity of the request, never from the request body, and never changed after creation (ADR-0015, ADR-0032). There is deliberately no `updatedBy`: it would record only the most recent editor and obscure the original author, while the commit history already records every editor. Section 15 explains how identities are resolved.

### 12.11 The abstract roots and the categories

Two abstract classes sit at the top of the hierarchy.

- **`ArmatureDocument`** (ADR-0014) carries the fields every named artifact shares: `label` (required), `description` (optional), `createdBy` and, since ADR-0030, the sets `externalRefs` and `attachments` (Section 12.7). Thirteen types inherit it directly (fourteen concrete types, counting the two kinds of evidence).
- **`DesignRecord`** (ADR-0017) carries no fields at all. Its purpose is to be *referenceable*: the `subject` of a note or finding is typed to `DesignRecord`, so a note can be about any artifact *or* any relationship. `ArmatureDocument` inherits it, and so do the junction documents.

`User` is deliberately outside `DesignRecord`, so a design note cannot be "about" a person. That is part of the project's commitment not to model practitioner performance (Section 12.13).

**Why `DesignRecord` exists.** Before it, being annotatable was tied to having a name: only types inheriting `ArmatureDocument` could be the subject of a note, so six of the seven relationship types could not carry a note. Whether a relationship could carry rationale was decided by whether it happened to have a label, which ADR-0017 called "an accident, not a decision."

**Categories as metadata (ADR-0017, ADR-0027).** Every class declares one of four categories in its schema metadata (descriptive tags attached to the class): `infrastructure` (`User`, the two abstract roots, since ADR-0030 the two embedded coordinates `ExternalRef` and `Attachment`, and the records of authority kept on `main`: `Grant`, since ADR-0068, `InstanceRule`, since ADR-0090, and `RegistrationEnd`, since ADR-0092, all three Section 15.5, `CheckRequirement`, since ADR-0070, Section 14.10, and `Workspace` and `MergeRequest`, since ADR-0072, Section 24.5), `fragment` (the parts of an item), `artifact` (the primary documents, notes and findings) or `relationship` (the junction documents and attestations). The rule: *a category becomes a class only when something must reference it; otherwise it is metadata.* `DesignRecord` is a class because notes reference it; "relationship" is metadata because nothing needs to hold "any relationship." `PrerequisiteRecord` shows why: it is both a named artifact and a relationship, which as classes would need multiple inheritance (one class with two parents), but as metadata is simply a tag.

The categories mean the schema describes itself. The generators (the scripts that derive code from the schema; Section 21.1) read them (a class without a category fails the build), and any tool can read them to treat relationships differently from artifacts. CoQui's notes called this "the single highest-leverage change" for a second plugin.

### 12.12 Identity: identifiers and keys

Every document has an identifier of the form `Type/local-part`, such as `LearningObjective/distinguish-ai-approaches`.

- **Primary artifacts** use **random keys** and accept a **client-supplied identifier** on first write (ADR-0024). A plugin can choose an item's permanent identifier before the item ever reaches Armature, which CoQui needs so reviewers can comment on an item before it is first synchronized. A later write under the same identifier *replaces* the document, so retrying a write is harmless. A write whose identifier already belongs to a document of a *different* type is refused (constraint 12, a 409 conflict). Identifiers are opaque: the hub never parses them, derives them from a label, or regenerates them.
- **Junction documents** use **hash keys**: their identifier is computed from the references that define them. A module's declaration of an objective is identified by the (module, objective) pair, so two declarations of the same objective in the same module cannot exist. A client never names a junction's identifier; it supplies the two ends.
- **A rule that applies everywhere: keys never include a field that can be edited** (ADR-0016). If an option's identity depended on its text, editing the text would create a different option.

**Alternative rejected (ADR-0016 decision 5, later reversed by ADR-0024):** store-assigned opaque identifiers everywhere, with readable names as a display concern only. It was recorded at the time as "the weakest part" of its ADR, "driven by consistency rather than by a demonstrated failure." The demonstrated failure then came from CoQui's offline authoring and from the outcomes-importer reference client, which needs repeated imports to land on the same documents.

### 12.13 What the schema deliberately leaves out

**Deferred until evidence arrives (ADR-0010).** The schema "should not pre-design structure that real usage hasn't yet revealed." Deferred items include: a structured `DesignDecision` type (alternatives considered, trade-offs, affected artifacts), to be shaped by how `DesignNote.category` is actually used (proposed on 14 December 2026 as ADR-0093, on the evidence of the LEED tracker's published corpus; not accepted and not built); a reified need-to-objective derivation; knowledge components; per-format answer structures for item types beyond multiple choice; and, until Phase 6, interoperability fields for external standards (added on 20 October 2026 as external references, ADR-0030; Section 12.7).

**Decided never to add (ADR-0025).** No `version`, `createdAt`, `updatedAt`, `updatedBy`, or "new version of" field on any type. The commit history is the record of versions (Section 14).

**A permanent non-goal: practitioner performance (ADR-0021).** Because every artifact records who created it, the graph could answer questions about people: how many of this designer's items were flagged in review, how often their Bloom's-level judgments were disputed. Armature commits never to model this. No field, computed value or API route characterizes an individual's work across artifacts.

The reasoning is partly ethical (practitioners have a legitimate interest in their design process not becoming a productivity dashboard), but ADR-0021 makes a sharper argument specific to Armature's purpose: **the instrument would perturb what it measures.** The rationale Armature exists to capture is produced when people are candid: a designer declining an expert's suggestion and saying why, a reviewer saying plainly that an item is wrong. A designer who knows declines are counted declines less often; a reviewer who knows comments are tallied writes fewer and softer ones. "A graph whose participants are performing for it records performances."

The ADR admits the boundary cannot be enforced structurally (anyone with bulk access can aggregate) and that it is fuzzy: "How often do subject experts dispute designers' cognitive-level judgments?" is a question about the field and is in scope; the same query narrowed to one person is not. It states the norm so that crossing it requires a deliberate decision. One concrete guard has been built (18 October 2026, ahead of its planned Phase 5): the generic list route refuses to filter by any field that names a person, such as `createdBy`. For research exports, the ADR sketches options (pseudonymization, institution-only attribution, minimum group sizes) and notes that small design teams defeat pseudonymization; the first two are built as the export's `pseudonymous` and `institutional` profiles (ADR-0031), and `pseudonymous` is the default on a hub that authenticates its callers.

### 12.14 Item statistics: from fields on the item to measurements about it

`AssessmentItem.difficultyIndex` and `discriminationIndex` were added in February 2026 (ADR-0009) as item-analysis values "computed from LearningDataset results" and "written back to the item by the Armature API after analysis." In October 2026 ADR-0056 established that "the graph stores decisions and observations," and named "difficulty summaries" among the derived quantities that should be computed when read rather than stored. For ten days the two fields sat in the schema, unused, in tension with that rule.

ADR-0058 (18 October 2026) resolved the tension by noticing that neither framing fitted. The statistics cannot be computed on read, because Armature holds no learner responses; they arrive from the tool that does. So they are observations. But a difficulty figure describes one cohort meeting one version of the item, and a single field on the item records neither and is overwritten by the next import. Writing it there would also mix outcome data into an authored document's history. The fields were removed, and each statistic is now a `LearningMetric` whose `subject` is the item, derived from the dataset of the administration and carrying that dataset's `asOf` (Section 24.1). Figures from different cohorts and item versions accumulate side by side; since 22 October 2026 a read returns them all for each item, newest first (Section 17.7); a summary such as an item's latest difficulty is still left to the client, to be built in the hub when a client says which summary it needs.

## 13. The rules: the invariants engine

### 13.1 Two kinds of check

Every write passes two kinds of check before anything is saved.

1. **Shape** (answered with HTTP, or Hypertext Transfer Protocol, status 400, "invalid document"): does each document have the right fields, of the right kinds, with allowed enum values, at least the minimum number of entries in a set, and no unknown fields? These checks are generated automatically from the schema, so they can never disagree with it.
2. **Rules** (answered with HTTP 422, "invariant violation"): does the write respect the rules that span documents or depend on conditions, which the database cannot express? These are the **invariants**, and the code that checks them is the **invariants engine** (`app/lib/api/invariants/`).

"Invariant" is a software term for a condition that must always hold. The engine checks every rule on every write, whatever route the write came through, and reports **every** violation at once rather than stopping at the first, so a tool can show a designer everything that needs fixing. A merge (Section 14.6) is checked too, since 1 November 2026: the hub builds the merged state on a temporary branch, runs the engine over the whole of it, and commits only a result that breaks no rule, so two branches each clean on their own cannot merge into a violation (two placements at the same position, say). Until then a merge was the one exception, and the operator's whole-branch check (Section 14.7) was how such a state was found afterward.

The word *check* has a second, separate meaning in Armature since November 2026. The rules above are the hub's own and hold on every write. A **check** in the sense of ADR-0070 is a verdict that an outside tool posts about a commit, which a team may require before a merge; the hub hosts those verdicts and never computes them. Section 14.10 explains them.

### 13.2 The rules in plain language

The project numbers the rules 0 to 35, with 25 and 26 held for a decision not yet built (the numbering is used across the documentation and tests).

| # | Rule | Why |
|---|---|---|
| 0 | Every reference must point to a document of the declared type (or a subtype) | The database checks only that the target exists. Without this rule, a module's `course` could name an assessment item, or a design note's subject could be a person |
| 1 | *Retired 20 October 2026 (ADR-0060).* An item may assess no objective | An imported question bank holds questions before anyone aligns them; refusing them would keep a true state of the design out of the graph. An unaligned item counts toward nothing, and the alignment read lists it |
| 2 | An activity targets at least one objective | Kept when rule 1 was retired: no tool has yet shown an activity that exists before it targets anything (ADR-0060, decision 4) |
| 3 | Within a module, activity links and lesson links never share a position number | They share one sequence (Section 12.6) |
| 4 | Within a lesson, activities never share a position number | Order must be unambiguous |
| 5 | Within an assessment, placed items never share a position number | Same |
| 6 | A lesson never contains another lesson | Lessons are deliberately flat; this follows from rule 0, because a lesson's activity must be a `LearningActivity` |
| 7 | Coverage is never stored | Coverage is computed when read (Section 17). There is nothing to check, because the schema has no coverage field |
| 8 | Every fragment of an item has a unique `fragmentId` | Part addresses must be unambiguous |
| 9 | Option text, where present, is unique within an item, and the number of correct options suits the item type | Multiple choice and true/false need exactly one correct option (true/false exactly two options); multiple select needs at least one. Presence moved to rule 19 when options could be pictures (ADR-0030) |
| 10 | A placement cannot be approved while its item is still draft or in review, and an item cannot drop back to draft or review while a placement of it is approved | Placement clearance never runs ahead of the item's own review (Section 12.8) |
| 11 | A dismissed finding must give a reason | Dismissals must be inspectable |
| 12 | A write cannot reuse an identifier that belongs to a document of another type | Identifiers belong to one type for the life of the database (answered with 409, conflict) |
| 13 | A dataset, metric, finding or attestation's `asOf` names a real commit at which what the record is about existed, a metric agrees with the dataset it came from, and an attestation's subject is not written in the same request | A record that says "the design as it was then" must name a "then" that holds what it describes (Section 24.1) |
| 14 | An attestation's claim comes whole: its reference and its text both present, or both absent for a plain endorsement | Half a claim cannot be read (ADR-0028) |
| 15 | An attestation's attester is the person making the request | A verdict carries the name of the person who gave it, never one supplied in the body (ADR-0028, ADR-0032) |
| 16 | A part named on an attestation, note or finding exists in its one subject | A verdict or concern about a part must point at a real part (ADR-0028) |
| 17 | Within an activity, items used formatively never share a position number | Order must be unambiguous (ADR-0061) |
| 18 | An attachment in a versioned store names a revision, and its content hash has the length its algorithm implies | A reference to bytes must name one state and be checkable by anyone with access to the store (ADR-0030) |
| 19 | A fragment carries text or at least one attachment | A part with neither is nothing to review (ADR-0030) |
| 20 | A dataset names the assessment that produced it or the outside system it came from; a metric names its dataset or an outside system | A measurement with no source is not evidence, and the outcomes-to-design trace would break at its first link (ADR-0063) |
| 21 | A grant is written on `main` | Authority over every branch is read from one place, and each change to it is a commit there (ADR-0068; Section 15.5) |
| 22 | A grant's holder suits its role: a maintainer or an administrator is a person, a relay is an agent, and only a relay's grant names the people it may deliver for | A role given to the wrong kind of holder would grant something the role does not mean (ADR-0068) |
| 23 | A check requirement is written on `main` | As rule 21: what a merge requires is authority too (ADR-0070; Section 14.10) |
| 24 | A check requirement's reporter is an agent | The verdicts that count toward a requirement come from a registered tool, never from a person's account (ADR-0070) |
| 25, 26 | *Held* for the links between targets (ADR-0071, accepted 11 December 2026, built after the breaking release): an outside target carries its statement's text or a hash of it, and an alignment is replaced only by one about the same subject | The numbers were given when that decision was written, so they stay its own |
| 27 | A workspace record and a merge request are written on `main`, and only by the hub itself | They decide where a branch may be written from and what may be merged into another, so, like grants, they are read from one place; no tool writes one directly (ADR-0072; Section 24.5) |
| 28 | At most one active workspace record names a branch | A branch is linked to one computer at a time, or the refusal to write to it from anywhere else would mean nothing (ADR-0072) |
| 29 | A workspace's parent is an ordinary branch, never another workspace or the workspace itself | A workspace takes nothing but its owner's own pushes, so nothing is created or updated from one (ADR-0072) |
| 30 | A workspace's link comes whole: the installation and the time it was linked together, its label only with them, and none of them once the record is closed | Half a link cannot say which computer holds the branch, and a closed record's branch is gone (ADR-0072) |
| 31 | At most one open merge request names the same source and target | One request is one question with one answer; a decided request stays as the record, and a new one may be opened for the same pair (ADR-0072) |
| 32 | An open merge request's target is an ordinary branch, never a workspace or the request's own source | As rule 29: a workspace takes nothing but its own pushes (ADR-0072) |
| 33 | A merge request's decision comes whole: an open request names no decision, a merged one who decided, when and the merge commit, a closed one who and when but no commit | A request marked merged must say who merged it and by which commit (ADR-0072) |
| 34 | An instance rule is written on `main` | As rule 21: a rule for the whole instance is authority too (ADR-0090; Section 15.5) |
| 35 | A record that a registration was ended is written on `main`, and only by the hub itself | Whether a person, an agent or a service may use the instance at all is read from one place, and only an administrator's action through the hub writes it (ADR-0092; Section 15.5) |

Rule 2 is enforced both by the database (as a minimum count) and by the shape check; rule 1 was retired, and rules 25 and 26 are not yet built. Rule 6 is a consequence of rule 0. Rules 21, 23, 27, 34 and 35 are answered before anything is read, as a malformed request is (400). Rule 7 leaves nothing to check, and rule 12 is a step of the write itself, answered with 409 before the engine runs. The rest are code in the invariants engine.

### 13.3 How rules see the world

A rule is checked against the branch being written to, as it *will* look after the write, including every other document in the same request. This matters because a single request can create several related documents at once: a new assessment, its placements and a module declaration, for example. A rule about "no duplicate positions" must consider the placements already on the branch, minus any being replaced, plus the ones in the request.

### 13.4 How rule 0 was discovered

Several early decision records assumed that typing a reference field (for instance, declaring that a note's subject must be a `DesignRecord`) meant the database would reject a reference to a document of the wrong type. Platform check L, run on 7 October 2026, showed otherwise: TerminusDB accepted a `User` as the subject of a design note, and an assessment item as a module's course. It checks only that the referenced document exists.

The finding was recorded in the plan's list of platform facts, three ADRs (Architecture Decision Records) were amended, and "reference class" became rule 0, implemented once for every type by walking each document's reference fields (including those inside embedded parts) and checking each target's type against the schema. The episode is a good example of the verification discipline (Section 8.2): a widely repeated assumption was wrong, and only an experiment found it.

## 14. Version control: design process data lives in the commit graph

The position paper promises "distributed version control modeled on Git": immutable history, branches for parallel work, and merges "inscribed with its author, the time, and the reason for the change." This is principle P3, and the plan calls it "the paper's largest promise and the repository's largest gap." Phase 2 closed the gap (ADR-0025, an Architecture Decision Record).

### 14.1 Every change is a commit with an author and a reason

Every write to Armature creates exactly one **commit** in the database. A commit records:

- **the author**: the identifier of the Armature `User` the request resolved to (Section 15), set by the hub and never taken from the request;
- **the message**: the reason for the change, **required** on every write (a write without one is refused);
- **the time**;
- **the change itself**, which the database can later show as a structured difference.

Write requests carry the reason in an "envelope": `{ "message": "...", "document": {...} }` for one document, or `{ "message": "...", "documents": [...] }` for several in one commit.

This makes the commit message the primary record of *why* something changed. A `DesignNote` remains available for longer elaboration, but it is optional. The research survey supports this choice: decision records and commit messages have survived where heavier rationale-capture tools did not, partly because they are cheap and captured as part of the work.

### 14.2 Reconciling the paper with the database

The position paper describes editing as adding a new artifact with a "new version of" relation to the old one. TerminusDB works differently: it keeps one document per identifier and records each version inside its commit history. ADR-0025 resolves this by treating the commit graph *as* the "new version of" relation: a document's previous version is the same identifier read at the previous commit that touched it. No version fields and no "new version of" edges are added to the schema.

**Alternatives rejected:** `version`, `createdAt` and `updatedAt` fields on every document (ADR-0010 had deferred them; ADR-0025 decided against them permanently), and an explicit "new version of" relation between copies. Both would duplicate what the commit graph already records, and could disagree with it.

### 14.3 Reading the design as it was at any point

Every read in Armature happens at a **ref**: either a branch name (`?branch=main`, meaning its latest commit, the default) or a specific commit (`?ref=<commit id>`). Reading at a commit shows the design exactly as it stood then, and is read-only. Every response carries the commit it was served from (in a standard web header called `ETag`, short for entity tag), so a client always knows exactly which state of the design it saw.

This is what makes it possible to ask, for example, what a module's assessment coverage was before an item was retired: the same coverage read at an earlier ref (Section 17).

### 14.4 History and differences

- **Document history**: every commit that touched one document, newest first, each with author, message, time and the structured difference it made.
- **Document difference**: the structured difference in one document between any two commits. Because embedded parts are compared field by field, the difference shows which option of an item changed.
- **Branch changes**: the documents inserted, deleted or updated on a branch since a given commit, so a plugin can catch up on what changed while it was away.
- **Branch log** (since 1 November 2026): a branch's commits, newest first, each with author, message and time. A tool that wants to be told when a commit lands asks the event feed (Section 14.10).

One limitation is inherited from the database: ordered lists are compared by position, so reordering an item's options reads as many changes. Comparing options by `fragmentId` instead is left to plugins (CoQui has its own function for it).

### 14.5 Branches

A **branch** is a named line of work starting from a branch's latest commit or from any specific commit. `main` is the shared branch. Branch names are the plugin's choice and carry no meaning for the hub, with one exception since November 2026: a check requirement may bind only merges from branches whose names begin with a given prefix (Section 14.10).

CoQui's use shows why branches matter: each review **round** (a set of items, reviewers and a facilitator, opened and closed) is a branch created from `main` when the round opens. Every revision during the round is a commit on that branch, and the round ends with one merge, if it is merged at all. Nobody but CoQui writes to a round's branch.

### 14.6 Merging

A **merge** brings the changes from one branch into another. TerminusDB performs a **three-way merge**: it compares both branches against their common ancestor (the *base*), applies changes that do not overlap, and refuses the merge if both sides changed the same field differently. It never resolves a conflict silently.

The hub adds three things the database does not provide (ADR-0025 decision 5):

1. **Finding the base.** The database's merge operation needs to be told the common ancestor. The hub finds it by walking both branches' histories.
2. **Remembering what was merged.** A merge commit in TerminusDB has a single parent, so the database does not record which commit was merged in. The hub writes it into the merge commit's metadata, the extra data a commit can carry (`armature.mergeSource`). Without it, merging the same branch a second time would replay changes already merged (this was found by testing).
3. **A readable conflict report.** On conflict the hub answers 409 with, for each conflicting field, the document, the field, and three values: the base value, the target branch's value, and the source branch's value (the database's report omits the last, so the hub reads it).

**Not yet decided:** merge *policy*. Who may merge a branch is decided in ADR-0068 (the person who creates a branch owns it; only a maintainer merges into `main`; Section 15.5), accepted 30 October 2026 and built 1 November. Whether some kinds of document (findings, for instance) should merge without approval, and where a fragment-by-fragment conflict view lives, are open questions, waiting for a second writer on a shared branch (Section 27). A gap found on 26 October 2026 is closed since 1 November: the merge route checks the merged state before it commits (Section 13.1), so two branches each clean on their own can no longer merge into a rule violation, and a dry run reports conflicts and violations without a commit (decided 30 October 2026, after an outside review of the repository; ADR-0025 decision 5, note). One part of merge policy was decided and built in November 2026: a team may require an outside tool's verdict before a merge lands (ADR-0070; Section 14.10).

### 14.7 History is never rewritten

Git and TerminusDB both offer operations that rewrite history: *reset* (move a branch back), *squash* (combine commits), *rebase* (replay commits elsewhere, giving them new identifiers). Armature exposes none of them and calls none of them (ADR-0025 decision 6). Records store commit identifiers as evidence (an attestation "as of" a commit, a dataset produced from a commit), and a rewrite would make those identifiers point at states no branch contains. A mistake is undone the Git way: by a new commit that restores the earlier state, with its own author and reason.

**Branch deletion** gets a careful rule because deleting a branch is the one change the database records nowhere: it is not a commit, so it has no author and no reason. A branch can be deleted only if another branch already holds its latest commit (because it was merged, or because the other branch contains it). Otherwise the request is refused with "unmerged branch." `main` can never be deleted, and there is no "force" option. The one exception, since 12 November 2026, is on a person's own machine: a workspace hub (Section 24.5) can give up local commits that were never pushed, when the person states their number, and it sets their files aside first (ADR-0065 decision 6). An abandoned exploration is design process data too; a plugin that wants it out of the way should give it a name that marks it as abandoned, not erase the record.

**Repair by an operator (ADR-0062, built 22 October 2026).** The same refusals leave a few states that can be reached through the API and not left through it: an identifier written under the wrong type, a user entry with a typo, a record written before a rule existed that now breaks it. These are repaired by an *operator*, someone holding the database's own password, using three command-line tools that sit outside the API and reuse its code rather than copy it. *Check* runs every rule over a whole branch and lists what the data breaks, without writing anything. *Delete* removes one document. *Put* writes documents through the same path as the API, and can be told to skip the hub's rules (never the database's) for a repair that must pass through a state the rules refuse. Every repair is still a new commit, authored by the operator's own user entry with the reason as its message and marked as an operator's in the commit's metadata (its machine-readable annotations), so the history rule above holds for operators too and a reader of the history can tell a repair from a tool's ordinary write; the database itself still refuses to delete a document that another one points to. Run over the demonstration course on the day it was built, the check found no broken rule. Since 14 December 2026 an administrator can read the check's report through the API as well, without the database's password; *delete* and *put* stay the operator's.

### 14.8 Concurrent edits (optimistic concurrency)

Two people may edit the same branch at once. Armature uses **optimistic concurrency**, a standard technique: a client that read the design at commit X can say "only apply my write if the branch is still at commit X" by sending the commit identifier in a standard web header (`If-Match`). If someone else has committed since, the write is refused with 412 ("precondition failed") and the current commit, and the client re-reads and tries again. Without the header, the hub still checks and commits the write at one commit: it checks the rules against the branch as it stood when the write began and accepts the commit only onto that state, so two writers who each pass a rule alone cannot together break it. Writes to one branch take their turn in a queue inside the hub, because the store alone does not keep this promise for writes that reach it at the same moment. A write that finds a document it replaces changed while it waited is refused with 409 ("document moved") rather than overwriting the edit ahead of it. If a commit from outside the queue lands first, from a second hub or the operator's tools, the hub checks the write again against the new state, up to three times, before answering 409 ("branch moved"). Reads that look at the store more than once, such as the coverage read or the export, are likewise answered from one commit, even while others write.

The token (the commit identifier the client sends) is the branch's latest commit, not a fingerprint of one document, so "the branch moved" may mean someone changed a different document. This is a deliberate simplification. The database's own token format never appears in Armature's API (application programming interface); the hub translates (ADR-0025 decision 7).

### 14.9 Which contract a tool was written against (ADR-0059)

The API grows by dated revisions under one address prefix (`/api/v1`): a new route, a new field, a new rule, each recorded with its date in `docs/client-changes.md`. A tool written against one revision may meet a hub at another. Nothing is negotiated up front, because a request to Armature is complete in itself and the hub remembers nothing between requests (Section 12). Instead, a request may say which revision it was written against (`Armature-Version: 2026-10-21`), and every answer says which revision served it. A hub that does not serve the named revision refuses and lists the ones it does, so an unattended tool (an outcomes importer on a schedule, say) fails on its first request with an error that names the gap, rather than after writing half a dataset.

One case was decided deliberately (21 October 2026): a tool *newer* than the hub. Since the revisions a hub serves only add to one another, an older hub's answer to a read is something the newer tool already understands, so reads are served. A write from a newer tool may rely on a rule the older hub does not enforce, which the hub cannot detect, so writes are refused. The line is the one the API drew at the time between reads, which needed no identity, and writes, which did (under the `oidc` resolver of Section 15.2, built on 5 November 2026, a read needs a token too, and the line between reads and writes stays where it was). A tool may also name the features it relies on (`Armature-Capabilities`), and a hub that lacks one refuses by name; and `GET /api/v1/discover` answers all of this in one call, pointing at `GET /api/v1/schema`, which returns the schema itself so a tool can learn the types from the hub rather than from a copy of the schema file.

A change that does not only add (a class renamed, a field made required, a rule that refuses what was once accepted) is made another way, settled by ADR-0084 (accepted 8 December 2026, not yet built). It rides a dated revision whose entry in `docs/client-changes.md` is marked **Breaking** and lists what a tool must change, and from that revision the hub stops serving the ones before it. A tool that names an earlier revision is refused with the list of those served, so it learns it must be updated before it writes anything. Both are never served at once: the boundary is the day an instance is updated, which is why the release of Armature Desktop with the same number is published the same day (ADR-0094). Two protections go with it. A tool that names an older revision the hub still serves, and replaces a record without a field added since, keeps that field's stored value rather than erasing what it could not have known. And a record pinned to a commit from before the boundary stays readable as it was stored, while a read the hub computes, such as coverage, is refused across the boundary with a reason. The first breaking revision is planned as Armature 0.4.0.

### 14.10 Checks: letting a tool stop a change from reaching `main` (ADR-0070)

The rules of Section 13 are few and structural on purpose. Most of what a design team wants to hold itself to is softer and differs from team to team: every objective has a practice activity, no item sits below its objective's Bloom's level, a review round is merged only when every item in it has been affirmed. Putting such rules into the hub would make the hub carry opinions about design, and every change of opinion would wait for a release of both products, since both carry the hub. The first draft of the plan for a design linter (a tool that reports soft problems, as a spelling checker does) did put them there. The project's author asked instead for the opposite division (12 November 2026): the hub provides the *mechanism* by which a tool can stop a change, and the tools own the rules. ADR-0070 records it, accepted the same day and built on the hub's side between 12 and 15 November.

The reader who knows software development will recognize the arrangement from code hosting services, where a proposed change cannot be merged until the automated tests report success. The reader who does not can think of a journal's submission system: it does not judge a manuscript, but it will not send one to the editor until the required reviews are in, and it records which reviews those were.

**Four pieces, and no rules.** A **check** is a name a tool owns, such as `lint/team` or `coqui/round-complete`. The hub knows a check only by its name, by which registered agent is allowed to report it, and by the verdicts reported. It never evaluates a design rule, never reads a tool's settings and never calls a tool.

1. **A feed of what changed** (`GET /api/v1/events`). A tool asks the hub what has happened since it last asked, and receives a short list: a commit landed on this branch, a merge landed, a branch was created or deleted, a requirement changed, the hub restarted. With each answer comes a *cursor*, a bookmark the tool hands back next time. If nothing has changed, the hub holds the request open for up to thirty seconds and answers the moment something does, so a tool hears of a commit within a moment without asking constantly. The hub keeps no log of events. Every event is a commit the database already holds or a branch appearing in or vanishing from its list, so the feed is worked out from the branches' histories on each request, and a tool that was switched off for a day resumes from its bookmark. The one exception is on a person's own machine: a change to their own checks (below), which is no commit, is worked out from the file as it stands. An event says where to look and never carries the documents; the tool reads those through the ordinary routes.
2. **Check runs** (`POST /api/v1/checks/runs`). A tool that has examined the design at a commit posts its verdict about that commit: pass, fail, neutral or error, with a one-line summary and, if it wishes, a link to its own full report. This is a *check run*. Runs are deliberately not part of the design graph. A run is a tool's opinion, it can be recomputed at any commit, and writing it onto the branch it describes would move that branch forward, so that the verdict would always describe the commit before the latest one. The hub keeps the newest runs in its working memory and forgets them when it restarts, at which point the feed tells the tools to report again.
3. **Requirements** (`CheckRequirement`). A requirement is a record on `main` that says: a merge into this branch needs a passing verdict for this check, from this agent. It carries the tool's settings, which the hub stores and returns without reading. Because it is a record in the graph, like a grant (Section 15.5), every change to what a team requires is a commit with an author and a reason, and "what did a merge into `main` require on 12 October?" is a read of `main` at that commit. A maintainer of a branch, or its owner, writes the requirements for merges into it; an administrator may *lock* one, which makes it apply to merges into every branch. A requirement may be *advisory*: its verdict is shown and recorded, and it never refuses anything.
4. **The gate.** When a merge is requested and requirements apply to it, the merge route asks three things in turn. Does the branch being merged already contain everything on the target? If not, the merged result would be a state no tool has seen, so the hub answers "update from main first" (409 `bring_in_first`) and the person merges the target into their branch before trying again. Has the named agent reported on the branch's latest commit, under the requirement's current settings? If not, "checks pending" (409), and the tool waits for the verdict and asks again. Is that verdict a pass (or neutral)? If not, "checks failed" (422), with the verdicts, and nothing is merged.

**Overrides leave a trail.** A tool can be wrong, or simply switched off. Whoever is allowed to perform the merge may set a requirement aside by naming it and giving a reason; a locked requirement needs an administrator. The reason is mandatory.

**The merge commit records what it relied on.** Since the runs themselves are forgotten, the hub writes what mattered into the merge commit's message as lines of its own, which it refuses to accept from any client:

```
Armature-Check: lint/team pass run=<id> params=sha256:<hash>
Armature-Check: structure/spof fail run=<id> params=sha256:<hash> overridden
Armature-Check-Override: structure/spof reason="<the reason given>"
```

Which checks a change had to pass, which it passed, who decided otherwise and why are then part of the design history (Section 14.1) for as long as the commit exists. For a researcher this is design process data of a new kind: the points at which a team's stated standards were met, waited for or knowingly set aside.

**Settings and the verdict that counts.** A requirement's settings can change (a team tightens its linter), and a verdict given under the old settings should not satisfy the new requirement. The hub therefore gives each requirement a fingerprint of its settings (a hash, `paramsHash`), a tool copies that fingerprint into the runs it posts, and a run counts only when its fingerprint matches the requirement now in force and its reporter is the agent the requirement names. Anyone who may read a branch may post a run about it, so a person's own tools can annotate their work; such a run is informative and counts toward nothing.

**What a check cannot do.** No check blocks a single write (decision 9). A run arrives after the commit it describes, so a write is never refused by one. A rule that must hold on every write is an invariant, proposed by its own decision record and held to the two-client test (Section 8.4). And one kind of merge is never gated: an update. The first case is a merge *from* `main` into another branch. That merge is how a branch is updated from `main`, which the gate's first question asks for, and what `main` holds has already passed the gate on its way in (decided 15 November 2026, when building the gate showed that the rule as first written would have refused the one action that satisfies it). The second is a merge into a workspace from its parent, the branch it was made from, which need not be `main`. It is the same update, and until 8 December 2026 the hub gated it, so a locked requirement could leave such a workspace unable to update at all. The gate still applies where the workspace's work goes into its parent.

**On a person's own machine, the gate is the push.** A workspace hub (Section 24.5) merges nothing, so the same pieces are arranged around the push instead. It serves the feed and keeps runs, so a linter on the person's machine is one more tool there. A person may ask checks of their own pushes in a file, `checks.json`, in the workspace hub's folder. The file is written on the machine itself, by the person or by the desktop app, and never through a route of the API, so a tool on the machine cannot relax its owner's gate. Before anything is pushed, each requirement in the file is held to the workspace's latest commit, with the same answers (checks pending, checks failed) and the same override with a reason, which travels to the shared hub as a line on the first commit pushed (`Armature-Local-Check-Override`), recorded there as the pusher's own statement and not enforced. The shared hub's requirements are copied to the machine so that a local tool can run under the same settings as a preview, but only the shared hub enforces them, at the merge into `main`.

**The non-aggregation line holds.** The feed takes no filter by author, and the hub stores a run's summary as text it neither indexes nor searches. A tool that posts runs is expected to report about records and never to summarize a person's work (ADR-0021; Section 12.13): a rule such as "items attested only by their own author" reports the items.

**Alternatives rejected.** Rules inside the hub (above). Runs stored as records on the branch they check (writing one moves the branch) or on `main` (a commit there for every run of every check on every branch). The hub calling tools itself and waiting for an answer, as *webhooks* do (outbound calls, timeouts and callback credentials inside every merge, and nothing at all on a laptop where the tool is not running). Requirements in a configuration file (authority would change with no author, reason or history, the reason grants are records too).

**In the desktop app** (built 15 November 2026, in the app since version 0.1.3 of 16 November): the Settings page edits the person's own checks, a refused push or merge lists each check's verdict with a field for the reason it is set aside, and a merge can be previewed before it is made. **The first tool to use it** is Lint, in its own repository (`mossglenn/armature-lint`; `docs/lint-plan.md` §15). Its rule engine and a command line that runs it once against a hub were built on 22 November; on 25 November it began posting verdicts. On a person's machine, `armature-lint watch` follows the desktop hub's feed and posts a run on each new commit of a workspace: the person's own Lint checks from `checks.json`, so a push they gated on Lint goes through once it passes, or a plain `lint` run when they set up none. Beside a shared hub, `armature-lint serve` is the agent a team's requirement names, and posts the run each merge into `main` waits for. Rehearsed against real hubs, a local commit had its verdict about half a second after it was written. **Built on 26 November for the app's next release:** the desktop app's Tools list, which starts `watch` beside the app's hub rather than leave the person to start it and pair it. The person adds a command and confirms it in a window of the app's own; the app runs it whenever the hub runs, with the hub's address, the person's identifier and the pairing key, starts it again after a growing wait if it ends, and stops it before the hub stops by closing its input, so a tool that honors that ends even when the app is ended outright. A launched tool has the authority of a paired one, no more. **Not yet built:** CoQui's round check and the proposed Structure analyzer are the second and third uses the two-client test asked for. When the person changes their own checks on the Settings page, the feed tells the tools at once (since 25 November), though the file makes no commit, so a tool on the machine runs under the new settings without waiting for the next change to the design. The feed's known limits are listed with the route in `docs/api.md`.

## 15. Identity: who did what

### 15.1 The three-system boundary (ADR-0015)

Three systems have distinct responsibilities, as ADR-0015 (an Architecture Decision Record) divides them:

- **An external authentication system** (such as a university's single sign-on, one login shared across its systems) proves who someone is. Armature manages no passwords or sessions.
- **The database's own access control** decides which software accounts may read or write the database. This is infrastructure configuration, not design data.
- **Armature's `User` documents** represent people and agents *as participants in the design process*. They are design data and travel with the graph when it is exported.

A `User` has a display name, an external identifier (the stable identifier from the authentication system), and optionally an email, an institution and, for a person who signs in through OpenID Connect (Section 15.2), the issuer, the login system that vouches for them. The email and institution exist so an exported graph remains interpretable where the original authentication system is unavailable.

### 15.2 How a request is resolved to a person (ADR-0032)

Every request that changes anything must say who is making it. A pluggable **resolver** turns the request into a set of claims, statements about who is asking (at minimum the external identifier); the hub then finds the matching `User`.

- The default resolver, `header`, reads the external identifier from a request header (`Armature-User: <externalId>`) and **trusts the caller**. It is for a single machine and demonstration only: anyone who can reach the API (application programming interface) can claim to be anyone. While it is configured, the hub stays on its server's loopback interface, where only the server's own processes and operators reach it; an instance publishes the read-only viewer and nothing else (`docs/deployment.md`). Since 30 October 2026 every hub also checks two headers before anything else (ADR-0067 decision 7, built; `app/lib/api/boundary.ts`). A request whose `Host` is neither a loopback name (`localhost`, `127.0.0.1`, `[::1]`, a name under `.localhost`) nor one listed in `ARMATURE_ALLOWED_HOSTS` is refused with 403 `host_not_allowed`, which closes DNS rebinding (a web page pointing its own domain name at the hub's machine). A request whose `Origin`, the header browsers send, is `null` or a remote web origin not listed in `ARMATURE_ALLOWED_ORIGINS` is refused with 403 `origin_not_allowed`; loopback origins and desktop-shell schemes such as `tauri://localhost` are served, and only a listed origin gets cross-origin answers, so only a listed page can read responses. A page open in a browser on the same machine therefore cannot use the trusted header to write as anyone unless the administrator listed it; tools outside a browser send no `Origin` and need nothing.
- The second resolver, `oidc` (OpenID Connect, the common single-sign-on protocol), reads a signed token (a tamper-proof credential issued by the login system) from the `Authorization` header and verifies it against the login system's published keys before it trusts a word of it: the issuer, the audience, the expiry and the signature all have to agree. It is specified in ADR-0067 (accepted 30 October 2026), a prerequisite of the workspace hub (Section 24.5), and built on 5 November 2026; the claims shape was fixed in advance, so adding it changed no route. Under it every request needs a token, reads included, except the discovery route that says how to sign in and the two health probes a load balancer asks.
- Since 1 November 2026 a request may name, beside the person, a registered AI agent that acts for them (`Armature-Agent`; Section 15.4), under either resolver.

### 15.3 Where `User` documents live

`main` is the **registry** of record for users: every lookup checks `main`, and `User` documents are created only on `main`. A user can be registered explicitly (`POST /api/v1/users`), or automatically on first encounter when the resolver supplies a display name (the header resolver does not, so under it every user is registered explicitly). Under the `oidc` resolver (built 5 November 2026), first encounter also requires that the instance has admitted the person's identity provider or email domain (ADR-0067 decision 1, amended 30 October 2026); anyone else with a valid sign-in is refused until an administrator registers them, and each `User` records which provider vouched for it, so a person is matched by provider and subject together, never by the subject alone.

A subtlety arises with branches. A design document's `createdBy` must refer to a `User` that exists on the same branch. A user registered on `main` after a branch was created does not exist on that branch. The hub solves this by carrying a copy of `main`'s `User` document into the branch in the same commit as the write that first needs it. Because the copy is identical, merging the branch back adds nothing and conflicts with nothing (platform check W).

**Alternative rejected:** letting users be created on any branch. One person would then become two documents, or a merge conflict, when branches merged.

### 15.4 AI agents

An AI (artificial intelligence) agent is an ordinary `User` whose external identifier begins with `agent:` (for example `agent:coqui/item-drafter`), registered by a person. An agent writes through the same routes, under the same rules, and its commits carry its identifier as author. Since 1 November 2026 it does so on a shared hub only when acting for a person (below) or through a workspace hub's push: an agent presenting itself as the credential may read, and a write, a merge or a new branch from it is refused with 403 (ADR-0067 decision 10). This satisfies principle P5: AI contributions are distinguishable and subject to the same structural review. "Acting on someone's behalf" (an agent drafting for a particular designer) is modeled in ADR-0067 decision 3 (accepted 30 October 2026, built 1 November): the agent is the commit's author and the `createdBy` of what it creates, and the hub records the person in an `Armature-On-Behalf-Of` trailer that it writes into the commit message itself. The trigger this waited for arrived in October 2026 with Quiver's drafter and lint agents and the plan for an MCP (Model Context Protocol) server (Section 24.5).

### 15.5 Who may do what (ADR-0068)

Since 1 November 2026 the hub also decides whether a resolved identity may do what it asks, and it keeps the answer in the graph. A **grant** is a document on `main` naming a `User`, a role and, usually, a branch: `Owner` (whoever created the branch, written by the hub itself at creation), `Maintainer` (of one branch, or of every branch), `Administrator` (grants the rest and registers people) and `Relay` (a service delivering a person's earlier work as theirs, for the people and the period the grant names; built 5 November 2026). The rule is small: the owner of a branch, or a maintainer of it, writes to it and merges into it; only a maintainer of `main` merges into `main`; an administrator grants. A refused action is a 403 `forbidden` that names the missing permission. Because grants are documents, every change of authority is a commit with an author and a reason, and "who could merge into `main` on 12 October" is a read of `main` at that commit, which no configuration file would give. A grant is never deleted, only revoked, and a branch's grants are revoked before the branch is. A branch with no owner, one created before the rule or whose owner's grant was taken back, stays open to every registered user until the instance's administrator ends that; the hub's discovery document says which holds. The administrator gives each such branch an owner, then writes one record on `main`, an `InstanceRule`, with the reason (ADR-0090, built 12 December 2026). From then on only a maintainer of every branch changes a branch with no owner. No tool can take the record back, whoever runs the server can, and a new instance starts with it.

Taking away someone's grants stops them changing other people's work, but anyone registered can still read everything. So since 13 December 2026 an administrator can **end a registration** (ADR-0092): one record on `main` says so, and from the next request the hub refuses that person everything, reading included, through any tool, an agent acting for them or a service delivering their work. An agent or a service can be ended the same way. What they made stays, under their name, and the record gives no reason, because everyone registered can read it and history is never erased. Their grants stay too, conferring nothing, so a restore has to settle them: the hub shows the administrator the grants that would come back, and the administrator either confirms exactly that list or removes them all. No one can end their own registration, so ending registrations never leaves an instance without an administrator. Ending does not reach copies already on someone's computer.

An agent acting for a person may do what the person may (Section 15.4). Since November 2026 the same table says who may write a check requirement and who may override one at a merge (Section 14.10): whoever may merge into a branch decides what merges into it require, and an administrator alone locks a requirement or overrides a locked one. A workspace hub on a person's own machine checks no grants and keeps each workspace to its owner: the shared hub decides, when the work is pushed (Section 24.5).

## 16. The life of a write, step by step

> **[Brevity candidate]** This section repeats material from Sections 13 to 15 as a single walkthrough. It is useful for readers who want to see the pieces in order.

Suppose a designer using a plugin approves an assessment item on a review branch. The plugin sends:

```
PUT /api/v1/documents/AssessmentItem/hallucination-mc?branch=round-3
Armature-User: reviewer@example.edu
If-Match: "<the commit the plugin last read>"

{ "message": "Approved after subject-matter expert review; distractor C reworded",
  "document": { ...the full item, with status "Approved"... } }
```

The hub then:

1. **Checks shape** against the generated rules for `AssessmentItem`: every required field present, the stem and options well-formed, `status` one of the four allowed values, no unknown fields. Failure is a 400 listing each problem and where it is.
2. **Resolves identity.** It finds the `User` on `main` whose external identifier is `reviewer@example.edu`, or refuses with 401 (unknown user). Since 1 November 2026 a shared hub then checks that this person may write to `round-3`, as the branch's owner or a maintainer of it (Section 15.5), or refuses with 403 (forbidden).
3. **Checks identity of the document.** If the identifier already belongs to a document of another type, it refuses with 409. If a document with this identifier exists, this write is a *replace*.
4. **Sets provenance.** On a new document it sets `createdBy` to the resolved user; on a replace it preserves whatever `createdBy` was stored, ignoring any value in the request. If the user does not yet exist on this branch, it prepares a copy from `main`. (Had the plugin been writing a dataset, a metric, a finding or an attestation, this step would also fill `asOf`, the commit the record refers to; Section 24.1.)
5. **Checks every rule** (Section 13) against the branch as it will be after the write. Here, rule 10 matters in the other direction: approving the item is always allowed, but if the plugin had tried to set it back to `Draft` while one of its placements was approved, the write would fail with 422.
6. **Writes once.** The item (and the user copy, if needed) are written in a single commit, authored by the resolved user, with the plugin's message, and only if the branch is still at the commit in `If-Match` (otherwise 412; a branch that had already moved when the write arrived is answered 412 before step 3, so before any 409 or 422).
7. **Responds** with the new commit identifier in the `ETag` (entity tag) header.

Nothing else is written. In particular, no coverage figure is recomputed: approving this item changes the coverage of every module that places it, but that change is visible the next time anyone *reads* coverage (Section 17).

## 17. Design intelligence: what the graph can tell you

Design intelligence is principle P4: analyses that come "from structure, not AI [artificial intelligence]," owned by the hub and exposed as **reads** any tool can call, so plugins do not each reimplement them. Phase 4 delivered four, all under `/api/v1/intelligence/` (seven by 22 October 2026, with attestation staleness, item statistics and module content), all available at any ref (so any of them can be asked of the design as it was at a past commit).

### 17.1 Coverage: are a module's declared objectives adequately assessed?

**The question.** A module declares the objectives it intends to address (through `ModuleObjective`). Does the module's assessment actually measure each one, and how thoroughly?

**The algorithm (ADR-0029, an Architecture Decision Record, decisions 1 to 3).**

1. **Count only what is placed in the module.** An item contributes to a module's coverage of an objective only if an `ItemInstance` places it in one of that module's assessments *and* the item's `assesses` includes the objective. An item sitting in the bank covers nothing.
2. **Count distinct items.** The same item placed in two of the module's assessments (two forms of a quiz, say) counts once.
3. **Count twice, over two populations** (from ADR-0019):
   - **Coverage (delivered):** items that are `Approved`, in placements that are `Approved`. Where the module actually stands.
   - **Projected coverage:** every item and placement that is not `Retired`. Where the module is heading once the items in progress are reviewed.
4. **Turn each count into a verdict** with the default thresholds:

| Distinct eligible items | Verdict |
|---|---|
| 0 | `Uncovered` |
| 1 | `PartiallyAssessed` |
| 2 to 4 | `FullyAssessed` |
| 5 or more | `OverAssessed` |

**Why two figures.** ADR-0019 began from a defect: as first specified, coverage counted every item regardless of review status, so a course could report full coverage "on the strength of questions no subject expert has ever seen." Coverage is the headline output, and that failure mode is false confidence. But counting only approved items would show a module mid-authoring as almost entirely uncovered, hiding real progress from the designer. Two figures serve both: a reviewer sees where coverage stands, a designer sees where it is heading, and **the gap between them is the review backlog, expressed as coverage.**

**Alternative rejected:** a single verdict with an extra value such as `ProvisionallyAssessed`. It would collapse two independent dimensions (how much coverage, how ready) into one list whose combinations multiply with every refinement.

**Alternative rejected:** counting every item in the bank that assesses the objective. Every module declaring the same objective would then report the same coverage, and what a module actually places in its assessments would be irrelevant.

**The thresholds are provisional.** ADR-0029 is candid: `FullyAssessed` at two items follows the common practice of wanting more than one observation per objective; `OverAssessed` above four "has no evidence behind it." The coverage read therefore takes the thresholds as optional parameters (`fullyAssessedAt`, `overAssessedAbove`) and returns the **counts** beside the verdicts, so a researcher can apply a different cut or a different formula entirely. Item statistics from imported outcome data (Phase 6) are named as the first evidence that could set them.

**What the read returns.** For each declared objective: its role, both counts and verdicts, and every item behind them with how it counts ("counts now," "counts once approved," or "retired"). It also reports **undeclared assessment**: objectives the module's items assess that the module never declared. That is a signal for the designer to either declare the objective or move the item. A course-wide form (`/coverage?course=`) returns every module at once.

> **[Interpretive framing]** The research survey points out that coverage verdicts inherit the reliability of the alignments they count. Raters aligning items to standards agreed at kappa (a statistic of agreement between raters beyond chance) ≈ .56 on fine-grained topics and ≈ .72 on broad categories (Herman, Webb & Zuniga, 2005). A coverage count is only as good as the `assesses` links it rests on. A candidate decision (ADR-0043) proposes treating alignments as competing, scored hypotheses, as DataShop does with knowledge-component models; nothing in it is adopted yet.

#### A worked example from the seed course

> **[Brevity candidate]** The example could move to an appendix.

In the seed course (Section 20), the module "How AI Systems Work" declares the objective "Identify AI Limitations." Exactly one item assesses it, `hallucination-mc`, which is placed in the module's assessment, and both the item and its placement are `Draft` (a design finding is open against it). The coverage read reports:

- **Coverage:** 0 eligible items → `Uncovered` (nothing approved).
- **Projected:** 1 eligible item → `PartiallyAssessed` (one item in progress).

Until 8 October the seed hand-wrote `FullyAssessed` for this declaration in a stored field. That stored value was simply wrong for months, which is part of why coverage is no longer stored (Section 17.6).

### 17.2 Coverage as the module's own question, not the bank's

The coverage read answers a question about a *module's declaration*. This is a modeling decision with consequences. Two modules can declare the same objective and have different coverage; moving an assessment from one module to another moves its items' coverage with it; and reading coverage at the commit before the move shows the earlier picture. An automated test walks one declaration through every verdict by writes and reads, including that last case.

### 17.3 Alignment: do the cognitive levels match?

The alignment read (`/intelligence/alignment`, optionally for one module) uses Bloom's levels, which objectives and items share (Section 12.3). It reports:

- **Items below their objective's level**: an item assessing an *Analyze* objective at the *Remember* level, with the gap in levels.
- **Objectives no item reaches at or above their level.**
- **Objectives no activity targets.** (Activities have no Bloom's level in the schema, so "an activity at the objective's level" is read as "any activity targets it" until the schema says otherwise.)
- **Items that assess nothing** (since 20 October 2026, ADR-0060): every unaligned item in the bank, or, for one module, those placed in its assessments. They are in no objective's scope, so they appear here and nowhere else.
- **The unleveled**: objectives and items with no Bloom's level, which cannot be judged.

This is the paper's fourth quiz-tool example ("identify when the Bloom's level of a proposed item is inconsistent with the level specified for the objective it measures"). The schema's documentation states the rule the read applies, that "items should assess at the same or higher cognitive level as the objective they target"; the project treats it as a heuristic, not a law.

### 17.4 Trace: follow the chain from evidence to outcomes

The trace read (`/intelligence/trace/<type>/<id>`) walks the design lifecycle in both directions from any document on it:

```
evidence ← need-evidence link → need ← objective ← item ← placement → assessment ← dataset ← metric
```

- **Upstream** answers *why does this exist?* From an item: the objectives it assesses, the needs that generated them, and the evidence behind those needs (with the confidence the designer gave each piece).
- **Downstream** answers *what came of it?* From an objective: the items that assess it and the activities that target it, the assessments the items are placed in, the datasets those assessments produced, and the metrics derived from them. (Narrative 1 reads the same chain from the other end: from a metric, the upstream walk reaches the dataset, the assessment, the items and the objectives.)
- **Formative use** (since 20 October 2026, ADR-0061): from an item, downstream, the activities that ask it in passing, through the link that records the use.
- **Modules are context**, not a stage: every objective reached is shown with the modules that declare it (and the declaration's role), every assessment with its module, and every activity with the modules it is placed in.
- **Annotations**: every design note and design finding about anything the walk reached.

Each hop names the field it followed and, when it passed through a junction document, the junction and its data (a link's confidence, a placement's status, a declaration's role).

This is **Narrative 1** of the project's demonstration goals (Section 19): from a cohort's poor result back to the module that declared the objective.

### 17.5 Impact: what depends on this?

The impact read (`/intelligence/impact/<type>/<id>`) lists every document that references a given document, with the field that does so and, for a junction, what it sits in (the assessment a placement belongs to, the module a declaration is for). For an objective: the items assessing it, the activities targeting it, the modules declaring it, the prerequisites naming it, and the notes and findings about it. This is the paper's "if an objective changes, you can immediately see what activities and assessments need to be reviewed."

The impact read needs no list of relationships: it reads every reference field from the schema itself (it is rule 0, Section 13, run in reverse). A new type added to the schema is covered automatically.

### 17.5a Paths: a walk the tool spells out (ADR-0074)

Every read above answers one fixed question. A tool with a question of its own, such as every prerequisite of an objective at any depth, or the evidence behind an item's objective, used to read the whole design with the export and walk it in its own code. The path read (`/intelligence/paths?from=&path=`, since 2026-11-30) takes the walk in the request instead, in a small grammar: steps along reference fields forward (`>prerequisite`) or backward (`<PrerequisiteRecord.objective`), a filter on a field with a fixed list of values (`[prerequisiteType=Hard]`), and a group of steps repeated a bounded number of times. `from=LearningObjective&path=(<PrerequisiteRecord.objective >prerequisite){1,10}` is every objective's prerequisites to ten levels.

It is not a query language, which the project refuses (ADR-0062): the hub checks every step against the schema before reading anything, and a walk moves only among design records, so a step to a person cannot be written, and with it no count of anything by person (ADR-0021). A path that comes back to a node already on it stops there and says so, which is how a prerequisite cycle shows. A request too large for the hub's published limits is refused whole rather than answered in part, so a check never mistakes part of an answer for all of it. Lint's three prerequisite rules are its first users.

**Deferred: redundancy detection.** The paper's second quiz-tool example, "flag when a new item is redundant in a question bank," needs comparison of item *text*, which is not a structural question. It is deferred (principle P4: intelligence from structure).

### 17.6 Why coverage is computed on read and never stored (ADR-0056)

This is one of the most instructive decisions in the project's history, and it produced a general principle.

**What was originally decided.** In February 2026, ADR-0007 made coverage a stored field on `ModuleObjective`, recomputed by the API (application programming interface) "after any change that affects the coverage calculation," so it would be "always fresh" and queryable. ADR-0019 added a second stored field for the projected figure.

**What building it revealed.** On 8 October 2026 the algorithm was defined (ADR-0029) and the machinery to keep the stored fields true was built:

- the fields had to be marked "computed" in the schema metadata so clients could not write them, even though the schema required them;
- every write that could affect coverage (items, placements, assessments, declarations) had to recompute every declaration of every affected module inside the same commit, writing documents the caller never named into the caller's commit under the caller's name;
- every **merge** became a problem. If two branches each recomputed the same declaration differently, the merge reported a conflict, although nothing anyone *decided* conflicted. Resolving it took extra commits, the first two carrying values known to be wrong.

**The question that settled it.** The project's author asked whether a computed field belongs in the graph at all. Three questions decided it:

1. *Is coverage inherent in the structure?* Its inputs are (placements, assessments, modules, `assesses`, statuses), and all are in the graph at every commit. The verdict is a *reading* of the structure, not part of it.
2. *Does the reading depend on who reads?* Yes: "fully assessed at two items" is a judgment, and a psychometrician, a program manager and an authoring hint want different cuts. One stored value cannot serve them.
3. *Must the hub still compute it?* Yes (principle P4). But P4 says the hub *exposes* computations as reads. It does not say it stores them.

**The decision.** "The graph stores decisions and observations; coverage is derived at read time." The stored fields, the `CoverageStatus` vocabulary, the computed-field mechanism, the recompute step and the merge recompute were all removed the same day. Alignment had always been computed on read; coverage now works the same way.

**The general principle** applies to every future derived quantity (alignment scores, redundancy, difficulty summaries): the hub stores what people decided and what was observed, and computes scores when they are read. A test the project now applies to any proposed stored value: *could this value appear in a commit under a person's name and be true as a record of what they did?* If not, it is derived and belongs in a read. A judgment that someone wants on record is recorded as a `DesignFinding`, or (since Phase 5 landed on 18 October 2026) an `Attestation`, with a person's name and reason on it.

**What was lost, and how it was recovered.** One thing the stored verdict had seemed to answer was "was coverage adequate *when this cohort took the assessment*?" Answering that needs the commit the assessment was taken from. ADR-0057, proposed the same day and accepted on 18 October 2026, added an optional `asOf` field (a commit identifier) to datasets, metrics and findings; coverage at delivery is the coverage read at `ref=<asOf>`.

> **[Interpretive framing]** The distinction ADR-0056 draws, between recorded observations and the indicators computed from them, parallels the measurement distinction between data and the scoring model applied to it. Storing the counts and letting the cut vary is analogous to reporting raw scores alongside a provisional cut score.


### 17.7 Item statistics: how did the items perform? (ADR-0058, built 22 October 2026)

**The question.** For the items in the bank, or in one module's assessments, what did each cohort that took them score?

**The answer.** `GET /api/v1/intelligence/item-statistics` lists each item with every measurement about it (a `LearningMetric` whose `subject` is the item, Section 12.14), newest administration first, each with its value and unit, the cohort and date of the administration, and the design state it describes (`asOf`). Items with no measurement are listed apart, and a `unit` filter keeps one kind of figure.

**What it leaves to the reader.** It does not pick a difficulty for an item. The latest administration, one cohort's figure and the spread across cohorts answer different questions, and the decision record left that choice to the tools that ask. The Coverage View, the first such tool, shows every administration beside each item, so a reader sees an approved and attested item that only 38% of the pilot cohort answered correctly next to the coverage verdict it counts toward.

### 17.8 Module content: what does a module teach, in what order? (ADR-0005, built 22 October 2026)

**The question.** In what order does a module present its activities, which of them are grouped, and which questions does each activity ask along the way?

**The answer.** `GET /api/v1/intelligence/module-content/<module>` merges the module's two kinds of link by their shared sequence, nests each lesson's activities in the lesson's own order, and nests under each activity the items it uses formatively, in their order (Section 12.6). Each activity comes with its type (practice, video, worked example) and the objectives it targets. Entries without a sequence come last. Two tools on the reference list need this read: a course builder, which turns a module into a deliverable course in this order, and an activity designer, which plans a module's activities around its objectives.

**What it shows rather than judges.** The schema allows the same activity to appear twice in one module, standalone and inside a lesson, or in two lessons. The read shows it at every place it appears, each time with the link that put it there, and lists it as repeated without calling that an error. Revisiting an activity later in a module may be deliberate. The Coverage View shows this read below the coverage verdicts. In the seed, Module 1's objective *Describe Model Training* is uncovered by any assessment, yet two activities in the module's lesson target it: the gap is in assessment, not in teaching.
## 18. Armature's own pages: the Design Graph and the Coverage View

The viewer, a Next.js application (Next.js is a web framework), is read-only pages, Armature's visual interface and a client of a hub like any plugin (the four below: the Design Graph, the Focus page, the index and the Coverage View; and since 12 December 2026 a start page, which opens the desktop app and lists the project's tools, and took in the page that had linked to the app since 6 November):

- **The Design Graph** (`/graph`, since 22 October 2026) draws every record on a branch at a commit. Records are cards in columns in the order of backward design (desired results, then the evidence that would show them, then the experiences that produce them): evidence → needs → objectives → items → activities → assessments and lessons → modules → course, then the outcome records, then notes and findings; every relationship document is a labeled edge between the two records it relates (a module's declaration of an objective reads "Primary · #2"; a placement reads "Approved · #1"), an attestation is a chip on the record it judges, and a reference field is a plain edge. People are never drawn. The drawing is derived in the viewer from the schema as data (every class's reference fields and its category, Section 13) and from one export read (Section 24.3), so a new class is drawn without a change to the page. A reader filters classes, searches, selects a record to see its fields, what is about it (notes, findings, attestations with whether each still holds), what references it and the commits that touched it, and lights its neighbors, everything upstream of it, everything downstream to a chosen depth, or the hub's trace from it; every such view is a URL, so it can be sent as a link or cited under a figure. The visual language (the columns, the hues, the glyphs that survive a black-and-white print) is `docs/visual-language.md`; the plan the pages were built to is `docs/graph-view-plan.md`.
- **The Focus page** (`/graph/<Type>/<id>`, since 22 October 2026) is one record's neighborhood as the trace read returns it (Section 17.4), drawn with the Design Graph's own rules: the walk lit, the record outlined, each attestation's state on the record it judges, and the panel open on the record with its history. A record that names a commit (a dataset, a metric, a finding) offers "View as of": the same page at that commit, the design as that cohort met it (ADR-0057). The Coverage View links every module, objective, item and result to its Focus page; a result's link reads "trace this result" and opens the Walkthrough. For a type the trace read does not walk from, the page shows what the record references and what references it.
- **The Walkthrough** (`?walk=<n>` on a Focus page, since 22 October 2026) walks a record's trace one stage at a time, the camera following, the path so far lit, with a panel of text per step templated from the records crossed. From a result it is Narrative 1 in ten steps (Section 19.1): the result, the administration and the commit it names, the assessment and its placements, the item with its attestation and whether that still holds, the objective, the module's declaration with its rationale, "adequate when?" (the coverage read at the commit the cohort met beside today's), then and now (what the branch gained since, outlined on the drawing, with a link to the design as it was), and a continuation to the need and the evidence that justified the objective. A record further along the lifecycle starts further along. ← and → step; the step is in the URL, so a figure can be any step of the walk.
- **Lenses** (`?lens=` on the Design Graph and the Focus page, since 22 October 2026) recolor the drawing by one intelligence read at a time, with a legend whose counts are the read's own: *coverage* tints each declared objective by its verdict (the delivered or the projected figure, the thresholds as parameters) and rings an objective no module declares; *alignment* outlines the items that assess no objective, the objectives no activity targets or no item reaches, and dims everything aligned; *attestations* rings each attested record by whether its attestations still hold; *outcomes* tints each measured record by its newest metric's value around the median; *changes since* a commit rings what the branch added and changed, draws what it deleted as ghosts, and is offered from each commit in a record's history. Every mark carries its word on the card, so color never stands alone.
- **Figure mode** ("Export figure", `?figure=1`, since 22 October 2026) turns the canvas light whatever the reader's theme, removes its controls, stamps it with the branch, the commit, the view's address and the date, and downloads it as a PNG: a figure in a paper names the commit it was drawn at and can be reproduced from the export at that commit. The figure in Section 19.1 was made this way.
- **The branch picker** in the navigation lists the hub's branches with their latest commits and opens the same page on the chosen one.
- **The index** (`/`) lists the modules on a branch, each linking to its Coverage View.
- **The Coverage View** (`/coverage/<module>`) shows the coverage read for one module: each declared objective with its role, both verdicts with their counts, the items behind each and how they count, the objectives the module assesses without declaring, the thresholds in force, and the commit the data came from. Beside each item are its statistics (Section 17.7), and below the verdicts is the module's content in teaching order (Section 17.8), both read at the same commit. Query parameters switch the branch (`?branch=`) or change the thresholds.

All its pages read a hub over the network through the same client library a plugin would use, and they are configured by the hub's address and, since 5 November 2026 where the hub verifies sign-in tokens (the `oidc` resolver, Section 15.2), a credential of the viewer's own and the issuer it is for, which since 22 November 2026 is the viewer's own setting, never the one the hub names, so a hub cannot choose where the viewer's secret goes; for these pages the browser itself never calls the hub, which can stay private behind the viewer. The design pages sign no one in, so whoever can open them can read the whole design; since 12 December 2026 a hosted instance therefore keeps those off the web unless whoever runs it sets `ARMATURE_VIEWER_PUBLIC=1` (ADR-0092, decision 8). The start page is always there, and holds nothing of the design. Since 31 December 2026 one page beside it, `/me`, signs a person in, in their own browser at the instance's identity provider, and shows who the hub says they are and the roles they hold. There the browser does call the hub, with the person's own token, which stays in the page and never reaches the viewer's server; it is the first step toward administering an instance from a browser rather than a server shell (`docs/browser-repair-plan.md`). (Until 21 October 2026 the pages called the API in-process, inside the same running program, which also hosted it; see Section 10.1.) They never read the database directly, so they are a client of the API like any plugin. The Coverage View is what the March 2026 demo plan called "the demo payoff"; the Design Graph is the face the project shows first.

## 19. The two demonstration narratives

The project's context document defines two narratives the system must be able to demonstrate. Both were walked through by automated tests at the end of Phase 4 (`app/lib/api/intelligence.test.ts`), using only the intelligence reads.

### 19.1 Narrative 1: from outcomes back to design

*"Here's a cohort that performed poorly. Here are the items they struggled with. Here are the objectives those items assess. Here's the module that declared those objectives. Here's whether the module's assessment coverage was adequate."*

The path: metric → dataset → assessment → items → objectives → module declarations → module. The trace read walks it; the coverage read answers the last question. "Adequate *when*?" is answered exactly since ADR-0057 (an Architecture Decision Record) was accepted on 18 October 2026: the dataset records the commit the cohort's assessment was taken from in `asOf`, the metric carries the same value, the trace reports it, and the coverage read at `ref=<asOf>` is the module as the cohort met it. The Narrative 1 test checks all of this.

Since 20 October 2026 the walk runs on the seed itself: `GET /api/v1/intelligence/trace/LearningMetric/mod3-bias-type-difficulty` starts from an item that was approved and attested yet answered correctly by only 38% of the pilot cohort, and the coverage read at the dataset's `asOf` shows the module's one item for that objective. Since 22 October 2026 the viewer walks it on the page: "trace this result" on the Coverage View opens the Walkthrough (Section 18), ten steps from the result to the evidence, the seventh answering "adequate when?" from the coverage read at that commit. Since 25 October 2026 the seed also carries the design's response to the result, so the two readings differ: the designer raised a finding on the bias item that cites the pilot's difficulty as its evidence (one item cannot separate a gap in learning from a flaw in the item), and a later commit added a second item for the objective and marked the finding addressed. The seventh step now reads `PartiallyAssessed` with one eligible item when the cohort met the design and `FullyAssessed` with two today, and the third says that one of the assessment's four placements was made after the cohort's commit.

![The Walkthrough's seventh step on the seed, exported from the page: the lit path from the result's objective through the item and the assessment to the module and the dataset, the rest of the record's neighborhood dimmed, the stamp naming the branch, commit, view and date.](figures/narrative-1-adequate-when.png)

*Figure: step 7 of Narrative 1 on the seed, "adequate when?", exported from `/graph/LearningMetric/mod3-bias-type-difficulty?walk=7` in figure mode. The stamp at the foot names the branch and commit, so the figure can be reproduced from the export at that commit.*

This narrative demonstrates Armature as post-delivery intelligence infrastructure.

### 19.2 Narrative 2: graph-informed authoring

*A designer creates or edits an assessment item; the authoring tool asks Armature for objective coverage; the interface surfaces which objectives are under-assessed.*

The coverage read (both figures) and the alignment read answer this. The projected figure exists for exactly this case: it shows progress while items are still in review.

This narrative demonstrates Armature as design-time intelligence.

## 20. The seed course

> **[Brevity candidate]** Details of the demonstration data could move to an appendix.

The repository includes a demonstration graph (`scripts/seed_data.js`), a realistic but fictional course about artificial intelligence (AI): **"Introduction to AI for Instructional Designers."** It holds 64 documents (plus their embedded parts), written in one commit (61 until 1 November 2026, when two grants were added, ADR-0068; 63 until 12 December 2026, when the instance rule was added, ADR-0090); one attestation, the reviewer affirming that the bias item's first option is its only correct answer (a claim about one part of an approved item; ADR-0028), written in a second commit so that it can name the first as the state it judged; and, since 20 October 2026 (ADR-0063), one dataset and three metrics written in a third commit that also names the first: one administration of the Module 3 capstone to a spring pilot cohort, with the difficulty of two items and the cohort's mean score. Since 25 October 2026 two more commits record the design's response (ADR-0020): a finding by the designer on the bias item, regarding its objective, with the bias item's difficulty as its evidence and the results commit as its `asOf`, raised open; then a second item for the same objective, placed in the capstone, and the finding marked addressed with its resolution. The finding's history is the two commits. One objective carries a CASE competency reference and the dataset an xAPI activity reference (ADR-0030). The first commit holds:

- 1 course, 3 modules, 3 assessments;
- 2 learning needs, each grounded in descriptive evidence through a need-evidence link;
- 7 learning objectives, with 4 prerequisite records;
- 8 assessment items, each with a stem and four options carrying real answer text and fragment identifiers (every item with general incorrect feedback, four options with a stated `purpose`), placed 8 times (one item is reused in two assessments);
- item statuses deliberately varied: 5 `Approved`, 1 `InReview`, 2 `Draft`, with matching placement statuses; one draft item assesses no objective yet and is placed in no assessment (ADR-0060);
- 7 module-objective declarations, whose coverage covers the range: one `FullyAssessed` (Write Effective Prompts in Module 2, with two approved items), the rest `PartiallyAssessed` or `Uncovered`;
- Module 1's activities: a practice activity and a lesson of two (a video and a worked example), placed in one sequence (ADR-0005), with the unaligned draft item used as a check inside the worked example (ADR-0061);
- 2 design notes (one about an item, one about a module's declaration of an objective, demonstrating that relationships can be annotated);
- 1 design finding, open, on the draft item, raised by the reviewer (the fourth commit adds a second, the designer's, described above);
- 2 users: the demo designer, and a subject-matter reviewer from a partner college. Every record whose type carries a creator names one of them (the reviewer the finding, the designer the rest), so an export's pseudonymous and institutional profiles have two people to rewrite;
- 2 grants (since 1 November 2026, ADR-0068): the designer as `Administrator` and as `Maintainer` of every branch; the reviewer holds none;
- 1 instance rule (since 12 December 2026, ADR-0090): `BranchesNeedOwners`, which closes a branch with no owner to all but a maintainer of every branch, as on any new instance (Section 15.5).

Since 22 October 2026 the seed shows each mechanism on `main` rather than only in tests: coverage across its range, an item no one has aligned, activities in a module's sequence with a lesson and a formative use, and two people in every export. Five objectives still lack an activity, and the alignment read says so. Every rule the hub enforces holds over the seed: CI checks it with the operator's `check` after loading it (ADR-0062).

## 21. Supporting tools

> **[Brevity candidate]** This section is mainly of interest to readers who will work with the repository.

### 21.1 Generated types and validation rules

The script `scripts/generate-types.js` reads the schema and writes two files, which together form the `@armatureproject/types` package (`packages/types/`; in `app/lib/` until Phase 7 moved them on 2026-10-21 so that a tool in another repository can install them):

- `types.ts`: the program's type definitions for every class, plus the schema itself as data the code can consult at run time: each class's category, its ancestors, its key, and every field with its kind and target type. The invariants engine, the impact read and the trace read all use this rather than hand-maintained lists.
- `schemas.ts`: strict validation rules (written with Zod, a validation library for TypeScript, the language the code is written in) for every class that can be written. These are the shape checks of Section 13.1.

A second script, `scripts/generate-schema-appendix.js`, writes `docs/SCHEMA_APPENDIX.md`, a readable reference to every type and field.

Adding a new type is therefore one edit to the schema (with its category and key, and an ADR, or Architecture Decision Record) followed by regeneration. A class without a category fails generation, and CI (continuous integration, the automated checks run on every pull request) fails if the committed type and validation files drift from the schema.

### 21.2 Loading the schema and the seed

`scripts/load_schema.js` replaces the database's schema in one operation (with an option to clear all data first, for breaking schema changes, ones that existing data no longer fits, and another to delete and recreate the whole database, branches and history included, which resets a demonstration instance). `scripts/seed_data.js` loads the seed course. At demonstration scale, a breaking schema change is handled by clearing and reloading. A store that holds work to keep is migrated in place instead, so its history and every record pinned to it survive (ADR-0084 decision 4, accepted 8 December 2026, not yet built). The migration is operator work (ADR-0062) on `main` alone, tried first on a transient branch cut from it, with TerminusDB's schema migration operations (ADR-0022) on version 12.1.0 or later, where a rename is one step (check AY6a). Work wanted from other branches is merged into `main` first, and those branches are cut again afterward.

### 21.3 Platform checks

`scripts/platform_checks.js` runs the lettered probes described in Section 8.2, which its header lists, against a scratch database it creates and deletes. It never touches the Armature database.

### 21.4 Tests and continuous integration

The tests (`app/lib/**/*.test.ts`, most of them under `app/lib/api/`, run with the Vitest test runner) call the API (application programming interface) in-process, inside the test program rather than over the network, against the running database: 706 as of 15 November 2026 (95 at the end of Phase 4: 38 for reads, version control and identity; 31 for the write path; 26 for the intelligence reads), still including a failing and a passing test for every rule in Section 13 and both narratives. Beside them are tests that need no database: the Design Graph's modules, the file-backed store and the desktop app's core. Tests work on scratch branches they create and delete, and the seed's records are never modified. The shared `main` branch gains only what must live there: tests of user registration write test users to `main`, because that is where users live, and since 1 November 2026 every test branch leaves a revoked `Owner` grant on `main` (ADR-0068), so a local `main` drifts from the seed unless the run is pointed at another database; the authorization tests run over a scratch database of their own.

CI runs on every pull request and checks style (lint), types, drift in the generated type and validation files, the size budgets of the context files, that the standalone hub, the operator tools and the desktop app's core bundle, that the client package installs as another repository would install it, that the viewer's pages work in a browser, that the file-backed store's tests pass on Windows, and that the hub's and the viewer's container images build and start. A separate workflow builds the desktop shell and runs its browser tests. Since Phase 7 (2026-10-21) the database-backed tests run there too, against a database container CI starts fresh each time (since 12 November 2026 in three parts, each with its own database); since 2026-10-22 the demonstration course is first checked against every rule with the operator's check, since it is loaded outside the API and nothing else would notice a rule it breaks.

### 21.5 Vendored database documentation

`scripts/sync-terminusdb-docs.js` copies ("vendors") the TerminusDB documentation from its public source repository at a pinned commit into `docs/vendor/terminusdb/` (50 curated pages, with an index and a version stamp). A project-specific guide (`.claude/skills/terminusdb/SKILL.md`) says which page answers which question, and in what order to trust the client's source code, the running database, the vendored pages and the live website. Platform checks have corrected the vendored pages in several places, and those corrections are recorded in the development plan's list of platform facts (§9).

---

# Part IV. Decisions and the alternatives considered

Most decisions are explained where they matter in Part III. This part collects the significant ones in one place, with the options that were weighed and why they lost. ADR numbers point to the full record in `schema/docs/adr/`.

## 22. Decisions about the data model

| Decision | Chosen | Alternatives rejected, and why |
|---|---|---|
| How to model two kinds of evidence (ADR-0001; ADR stands for Architecture Decision Record) | An abstract `LearningEvidence` with two concrete subtypes | Two independent types duplicate fields and drift apart; one flat type with optional fields would allow a metric with no value or a qualitative finding with no method |
| Ownership or references (ADR-0002) | Every relationship is a reference; every document has its own lifecycle | Owned parts are simpler to read but prevent reuse: an activity owned by one module could not appear in another. (Item parts were later embedded as an exception, for reasons in ADR-0022) |
| When to make a relationship a document (ADR-0003) | A junction document only when the relationship carries data | Making every connection a document adds an extra lookup everywhere; plain sets cannot carry order, rationale or confidence |
| Where the reference goes in one-to-many (ADR-0004) | On the child | Lists on the parent grow without bound and force rewriting the parent for every child added |
| Module content order (ADR-0005) | Two independent integer sequences | A composite "2.1" value is ambiguous ("2.10" equals "2.1" as a decimal) |
| Controlled vocabularies (ADR-0008) | Named, top-level enums | Free text makes queries unreliable; enums defined inline cannot be shared (objectives and items must share Bloom's levels) |
| Minimum counts (ADR-0006, superseded by ADR-0013) | First enforced by the API (application programming interface), then by the schema once the database version supported it (verified first) | Schema-only would give poor error messages; API-only lets direct writes bypass it. Both are now used |
| Common fields (ADR-0014) | An abstract `ArmatureDocument` | Each type declaring `label` and `description` separately; a stopgap "subject is any web address" for notes, which bypassed the type system |
| What notes can be about (ADR-0017) | A field-less abstract root, `DesignRecord`, that relationships inherit too | Leaving annotatability tied to having a name, which excluded six of seven relationship types by accident |
| Category of each type (ADR-0017, ADR-0027) | Schema metadata, read by the generators (the scripts that derive code from the schema) and by tools | Hand-maintained lists in build scripts, which every new tool would have to reconstruct |
| Item readiness (ADR-0018) | Status on the item *and* on each placement, with a rule linking them | Status on placements only, which left unplaced items without a review state and fragmented the record of reused items |
| Concerns about artifacts (ADR-0020) | A distinct `DesignFinding`, with evidence as an optional set and a reason required for dismissal | Reusing `DesignNote` (it would collapse "we decided" and "someone thinks this is wrong"); requiring evidence (it would turn a cheap signal into ceremony); a shared base with `LearningNeed` (a coincidence of shape, not an abstraction) |
| Item parts (ADR-0022, ADR-0023, ADR-0033) | Embedded fragments with client-assigned `fragmentId`, as a tree with an abstract `Fragment` | Options as separate documents (no reuse justified it, and they could be moved to the wrong item); the database's internal part identifiers (regenerated on every replace); identifiers derived from position (break on reordering) |
| Who assigns identifiers (ADR-0024) | The client may supply one on first write; later writes replace | Store-assigned identifiers only (impossible for offline authoring and repeatable imports) |
| Prerequisites not yet known (ADR-0011) | Create the prerequisite as a draft objective first, or record a `PrerequisiteIntent` note | A one-ended prerequisite record, or a "draft" flag on the record, which would duplicate the objective's own state |
| Coverage (ADR-0007, ADR-0019, ADR-0029, ADR-0056) | Computed on read, two figures, counts returned, thresholds as parameters | A stored field kept current by recomputation (built and reversed; Section 17.6); a single verdict with a "provisional" value; counting the whole bank |
| Practitioner performance (ADR-0021) | A permanent non-goal, stated as policy | Dropping attribution (it is needed for provenance); opt-in attribution (consent is not free in a workplace, and patchy attribution damages the record) |

## 23. Decisions about the system

| Decision | Chosen | Alternatives rejected, and why |
|---|---|---|
| The database (Project context; the discussion in ADR-0017, an Architecture Decision Record) | TerminusDB | A property graph such as Neo4j (no branches or history; edges cannot be annotated); a relational database (awkward polymorphic references; history built by hand) |
| Where the API (application programming interface) runs (ADR-0026) | Its own Node process since 21 October 2026 (decision 4), under `/api/v1`; Next.js hosted it until then | Standing up a separate Express or Fastify service (two common server frameworks) immediately (two separately deployed programs before anything needed them) |
| How the API is written (ADR-0054) | Hono, a host-neutral framework (one that does not depend on the program hosting it), served by `app/lib/hub.ts` over `@hono/node-server`; attached to Next.js until 21 October 2026 | Next.js's own request handlers with discipline enforced by review (the existing code already lacked it); Elysia (built first for Bun, a less common JavaScript environment); tRPC (not plain web routes, which every client needs); NestJS (far more structure than needed); exposing TerminusDB's own API to plugins (would bypass rules, identity and the non-aggregation policy) |
| How the API reaches the database (ADR-0055) | One small adapter (a translation module) over plain HTTP (Hypertext Transfer Protocol) web requests | The official JavaScript client, which, on reading its source, fixes the commit author to the database account, keeps a stale concurrency token (the marker used to detect concurrent edits) across calls, flattens errors into text, and lags the server's features. Also rejected: one database account per Armature user (makes the database the identity provider) and maintaining a modified copy (a fork) of the client |
| Version history (ADR-0025) | The database's commit graph; author and reason on every commit; no version fields | Version and timestamp fields; a "new version of" relation; exposing history rewriting |
| Merge (ADR-0025) | The database's three-way merge, wrapped: the hub finds the base, records what was merged, and reports conflicts with all three values | Building a merge in the hub (the database already does it correctly and never resolves silently) |
| Branch deletion (ADR-0025, amended) | Only when another branch holds the head; never `main`; no force | Free deletion (the one change the database records nowhere would erase design history without a trace) |
| Identity (ADR-0032) | A pluggable resolver; `main` as the user registry; copies carried to branches | Users created on any branch (one person becomes two documents, or a conflict, on merge) |
| A placement per item per assessment (plan §6) | At most one, identity derived from the pair | Allowing repeats (no current need; revisit if sections inside assessments appear) |
| Who may do what (ADR-0068) | `Grant` documents on `main`; whoever creates a branch owns it; only a maintainer merges into `main` | Roles in the identity provider or a configuration file (authority would change with no author, reason or history); the database's own users; ownership read from a branch's name |
| Letting a tool stop a change (ADR-0070) | The hub hosts checks and no rules: a pulled feed of changes, verdicts posted about a commit and kept outside the graph, requirements as records on `main`, a gate at the merge (the push, on a person's machine) and the verdicts written into the merge commit | Design rules evaluated inside the hub (the hub would carry design opinions, and both products would ship them with their releases); verdicts stored on the branch they describe (writing one moves the branch) or on `main` (a commit per run); the hub calling tools and waiting (outbound calls in every merge, nothing on a laptop); requirements in a configuration file |

---

# Part V. The future

## 24. The road ahead: Phases 5 to 7, done, and what is proposed next

### 24.1 Done first: ADR-0057 (`asOf`), accepted 18 October 2026

ADR-0057 (an Architecture Decision Record) added an optional `asOf` field, a commit identifier, to `LearningDataset`, `LearningMetric` and `DesignFinding`, and the attestation type, built the same day (Section 24.2), carries it too. These are the records that describe or judge a *state* of the design. With `asOf`, "coverage at delivery" is the coverage read at `ref=<asOf>`, and a finding stays interpretable after its subject changes.

When a write omits `asOf`, the hub fills it, much as it fills `createdBy`. A new record gets the branch's latest commit at the moment the write begins. A replaced record keeps the value it already had, so marking a finding "Addressed" does not change which version of the item the finding was about. A metric derived from a dataset copies the dataset's value. When a write supplies `asOf` (an importer loading last year's results would), the hub checks rule 13: the commit exists, and the record's subjects existed at it.

Building it settled one subtlety the proposal had not. A commit's identifier does not exist until the commit is made, so a record cannot name the commit that writes it. A finding written in the same request as the new item it is about therefore records the state just *before* that item existed. The project accepted this for filled values and refuses it for supplied ones, where the client would be claiming a state the item is not in.

The session log also lists a small fix (a race condition in the branch routes when a branch is deleted between two reads) and a seed improvement (an objective that reaches `FullyAssessed`).

### 24.2 Phase 5: findings and attestations, the review vocabulary (done 18 October 2026)

**Goal:** a minimal, tool-neutral way to record that someone judged an artifact, so the paper's "how those alignments were established and whether they have since changed" becomes answerable.

- **Attestation (ADR-0028, accepted and built 18 October 2026).** A `User` gives a verdict, `Affirmed` or `Declined`, about one design record or one fragment of it, as the record stood at a commit (`asOf`). The verdict may concern a written **claim** ("this option is the only correct answer"), identified by a plugin-scoped claim reference and carrying its wording, or no claim at all, in which case it is an **endorsement** of the record itself. The claim was made optional while the decision was written: requiring one would have built one tool's review method (affirming discrete claims) into the hub, and a sign-off tool or an AI assistant whose human accepts a proposal has no claims to give. The record's identity is derived from (subject, fragment, claim, attester), so each person holds one current verdict per part and claim, guaranteed by the database; earlier verdicts remain in the commit history. The attester is always the person the request identifies, never a value the tool supplies. Whether an attestation is **stale** is computed when asked, by comparing the judged fragment, matched by its `fragmentId`, as it was at `asOf` and as it is now. The database's own difference report could not serve: it compares list positions, so reordering options would look like a change (platform check AB). The read is `GET /api/v1/intelligence/attestations/:type/:id`, and the trace carries each attestation with its state. A tool cannot attest a record in the same request that writes it, because the commit an attestation names must already hold what it judges.
- **Part-level notes and findings.** `DesignNote` and `DesignFinding` gain an optional `fragmentId`, so "this drop zone is ambiguous" can point at a part. ADR-0028 makes the pairing of a record with a `fragmentId` the general rule for anything that refers to a part.
- **The non-aggregation guard (ADR-0021).** The generic list route refuses `createdBy` and `attestedBy` as filters. *Built early, on 18 October 2026:* the route refuses a filter on any field that names a person, so `attestedBy` is refused now that it exists.
- **Exit criterion:** an attestation made on a branch at one commit is reported stale after a later commit changes the same fragment, without the plugin computing anything. *Met on 18 October 2026:* a test makes four attestations on a review branch, merges it into another, changes one option there, and reads the changed option's verdict as stale, the untouched option's as current, and a removed option's as removed.

> **[Interpretive framing]** The research survey suggests giving attestations the claim–evidence–warrant structure of evidence-centered design (Mislevy, Steinberg & Almond, 2003), and reading each attestation as a *nanopublication* (an assertion, its provenance, and its publication information). Neither is adopted yet.

### 24.3 Phase 6: the ecosystem and the research path (done 20 October 2026)

**Goal:** reference external standards without duplicating them (P6), and make data-first adoption by researchers possible (P7, P8).

- **External references and attachments (ADR-0030, accepted and implemented 20 October 2026).** Two optional sets on every artifact, and attachments on every fragment (Section 12.7). *External references* point to identifiers in other systems, with the system named: CASE (Competencies and Academic Standards Exchange), QTI (Question and Test Interoperability), xAPI (Experience API), LTI (Learning Tools Interoperability) or other. *Attachments* reference files, or a specific revision of a tree of files, in a store the hub may or may not operate, always with a content hash (a fingerprint that detects a missing or altered file), and with revision and path when the store is versioned. The graph never holds the files themselves.
- **Externally versioned artifacts (ADR-0025 amendment, made by ADR-0030 decision 6).** For an artifact whose files live in an asset store, the graph records the commits that move its reference, each with author and reason; the asset store keeps its own fine-grained history, reachable through the reference. "A projection, not a replay."
- **Export profiles and schema slices (ADR-0031, accepted and implemented 20 October 2026).** `GET /api/v1/export` returns the whole graph or a declared slice at a commit, as JSON-LD (JSON for Linked Data, a variant of JavaScript Object Notation that carries the meaning of fields), under a profile: `full`, `pseudonymous` (stable tokens instead of user identities) or `institutional` (institution only). A slice, such as needs → objectives → outcomes, is a configuration file, not code. The file carries the schema as it can be reloaded, so a full export loaded into an empty database reproduces the graph (the phase's exit criterion, met by the export tests); re-import is an operator step outside the API, because the API's write path would overwrite authorship and refuse the source's commit ids. Pseudonyms are keyed hashes under a deployment key, the same person getting the same token across exports; free text is not scrubbed.
- **An outcomes import path (done 20 October 2026, ADR-0063).** Datasets, metrics and item statistics (metrics about the item, ADR-0058) written through the ordinary write route, each naming its source inside or outside the graph (rule 20); one administration seeded so Narrative 1 is live end to end.
- **A guide for researchers** (`docs/research-path.md`, written 20 October 2026): how to stand up a constrained Armature instance for one study, which slice and profile to choose, how to export at a pinned commit and reproduce it, and which questions stay out of scope.
- **Exit criterion:** an export at a commit, re-imported into an empty database, reproduces the graph; the pseudonymous profile contains no names or emails.

**Standards named in this plan.** CASE for competency frameworks; QTI for assessment items; xAPI and Caliper (another learning-activity standard) for learning activity records; LTI for launching tools from a learning management system (LMS); SCORM (Sharable Content Object Reference Model) and cmi5 (a profile of xAPI for launching and tracking packaged content) for packaged content. The principle (P6) is to reference them by identifier, never to translate between them; the plan's list of things it declines to do includes any import or export *format* beyond JSON-LD, which are plugin work.

### 24.4 Phase 7: toolkit and deployment (done 21 and 22 October 2026, except a standing hosted instance)

**Goal:** make the boundary real for a second plugin, and put an instance where stakeholders can reach it.

- Generated types moved into a package other tools can install.
- A small client library: ready-made code other tools can use to call the API (application programming interface).
- Since 19 November 2026, a third package, `@armatureproject/vocabulary` (ADR-0073): the names every tool shows a person for Armature's concepts, the words reserved to one meaning and the words deliberately avoided, so that a workspace or a merge request goes by the same word in every tool. No hub serves it; a check in CI holds it to `docs/naming-vocabulary.md`, which keeps the reasoning.
- An Armature-owned **contract test**: CI (continuous integration, the automated checks run on every pull request) starts a database, loads the schema and seed, and exercises every route and every rule. The database-backed tests join CI here.
- The API served as its own program in a container (an isolated, packaged environment), with the Next.js pages as a separate demo interface (done 2026-10-21: `app/server.ts` and `docker/hub.Dockerfile` for the hub, `docker/viewer.Dockerfile` for the pages as a client of it, and the compose file running store, hub and viewer as one instance; `docs/deployment.md`); one hosted instance for public demonstration (rehearsed on a local virtual machine and then run on a small rented server at a real domain on 2026-10-21, verified and taken down by choice; none is running).
- A schema guide written from a tool author's perspective (done 2026-10-21: `docs/schema-guide.md`, in three parts, a hub and the client, the graph, the work of a tool).
- The operator tools for repair outside the API (done 2026-10-22, ADR-0062; Section 14.7): a whole-branch rule check, a delete and a write that can skip the hub's rules, each repair a commit, run inside the hub's container on a server.
- **Exit criterion:** a developer with the repository, Docker (the container software) and the client package can write a new plugin without reading TerminusDB documentation.

### 24.5 Decided next (October 2026)

With Phases 5 to 7 done and Phase 8's Design Graph built (Section 18), the next work was decided at the end of October 2026 and has been built since, as this section tells in order: four decision records written on 28 and 29 October 2026, three of them (ADR-0065, ADR-0067 and ADR-0068) accepted on 30 October and the fourth, the store, on 2 November. ADR-0065 gives the hub a second role. A **workspace hub** is the same hub code running on a person's own machine, serving the same API (application programming interface) to the tools there, offline if need be. It holds **workspaces**: each is a branch created on the shared hub (the **remote**) and cloned to the machine from the remote's export at its latest commit; the person's tools write to it locally, and a **push** replays each local commit through the remote's own API, with `If-Match` on every write, so every rule and every identity check runs on the remote exactly as for any other client. What makes history shared stays on the remote: a workspace hub refuses to create branches, merge or register people. The first part is built since 1 November 2026: a hub's role is a setting, and a workspace hub refuses what belongs to its remote with 400 `remote_only` and says so in `GET /discover`; it creates a workspace on its remote and clones it, mirroring the remote's `User` documents so that identity resolves offline, and keeps each workspace's base in a small file of its own rather than in the store. Push is built since the evening of 1 November: each local commit becomes one write on the remote, in order, with the local commit's identifier and the time the work was done carried as trailers in the message, an agent's commit sent as the agent acting for the owner, and a push interrupted part way settled from the remote's log. Updating from `main` and merging into it (ADR-0065's *bring in* and *deliver*) followed the same night: the remote's merge of `main` into the workspace, read back as one local commit, the conflict report when it conflicts, and the merge into `main` once the workspace is updated from it cleanly, with the remote checking every merge before it commits. Since 2 November a clone also holds the remote's state at each older commit its records name, within a budget, and the branch's log back to its beginning; a read at any other commit is forwarded to the remote while it can be reached, so a tool beside a workspace hub uses the remote's commit identifiers and the local ones alike, online or off. The file-backed store followed on the evening of 2 November 2026 and the desktop app on 7 and 8 November (both below). The authorization it depends on is built since 1 November (Section 15.5). ADR-0066 decides its store: a folder of plain files the hub reads and writes itself, behind an adapter interface, so that installing Armature Desktop on a designer's computer, Windows included, is one install with nothing running beside it; TerminusDB was the test bed while it was built. The check its acceptance waited for, platform check AI, showed on 2 November that the identifiers TerminusDB mints for junctions can be computed from their fields, so the folder names every record exactly as the remote does.

Two records are its prerequisites, both proposed on 29 October 2026 and accepted with it on 30 October. ADR-0067, authentication, specifies the `oidc` resolver Section 15.2 names: a person signs in with their institution's identity provider and sends a signed token, which the hub verifies and resolves to a `User`; an AI (artificial intelligence) agent working for someone writes under its own name, and the hub records whom it acted for in a trailer it writes itself (decision 3; Section 15.4); a service that delivers someone's earlier work may do so only under an administrator's grant. Built so far: the `Host` and `Origin` checks of decision 7, since 30 October 2026 (Section 15.2); since 1 November agents acting for people with the hub's own trailer (decisions 3, 6 and 8; Section 15.4); and since 5 November the signed-token resolver itself with discovery saying how to sign in (decisions 1 and 9; Section 15.2), then the same day relays and the viewer's own credential (decisions 4 and 5: a service holding an administrator's `Relay` grant delivers a person's earlier work as theirs, the service named in a second hub-written trailer, `Armature-Relayed-By`), then the hub published beside the viewer under `oidc` with two health probes and a workspace hub reaching such a remote with its owner's token, leaving only the desktop app's own sign-in, which came with the app: the sign-in itself is built in the app's core since 7 November 2026 (below), and the screens that start it came with the app's shell the same evening. ADR-0068, authorization, says what a resolved identity may do: permissions kept as `Grant` documents on `main`, so that every change of authority is itself a commit with an author and a reason; the person who creates a branch owns it and decides who else may write to it; only a maintainer merges into `main`; a refused action is 403 `forbidden`. Built on 1 November 2026 (Section 15.5), except the closing of the window in which a branch with no owner stays open, which is still to come, and the parts that need the signed-token resolver, which followed with it on 5 November; the workspace hub's warning at creation came with push the same evening. Two amendments of 30 October 2026, after an outside review: under `oidc` a person is registered on first sign-in only when the instance admits their provider or email domain, and a full export or the list of users needs a maintainer of `main` or an administrator, the default export being pseudonymous (ADR-0067 decision 1 and ADR-0068 decision 4, notes). On 5 November the full export opened to anyone, carrying only the users its records name; on 16 December 2026 a security review found that one person's record could still be read by its identifier, so the whole list could be read one record at a time, and that read now follows the export's rule: anyone outside the list's readers reads only their own record, an agent's, or one the records name. A workspace hub does not authorize: the remote refuses a push it would not allow (ADR-0068 decision 9), and an agent's own work reaches a remote only through a workspace hub's push, acting for the workspace's owner (ADR-0067 decision 10, built with push: an agent as the credential itself reads and never writes on a shared hub).

The build order is `docs/workspace-hub-plan.md` §14: the adapter interface first; workspace mode with TerminusDB as the local store; push, with ADR-0068 and the agent parts of ADR-0067 built before it so that a push is written once; update from `main` and merge into `main`, with the shared hub checking a merge before it commits (decided 30 October 2026); the file-backed store (built in part on the evening of 2 November 2026: a folder of commit files behind the same interface, minting the same identifiers and the same diff as the database; since that night a workspace hub's one local store, by ADR-0066 decision 4, so that the developers' compose profile runs the hub alone over a folder too; since 3 November 2026 every write to a workspace hub carries a secret the app draws at each start, so only a tool the person started can write, and pushing is the app's own action rather than a route); and packaging as one desktop app for macOS, Windows and Linux, the first release candidate, with the `oidc` resolver built before release. The app is a small shell (Tauri, which uses the system's own web view) over a core in Node (ADR-0069, accepted 5 November 2026 and verified by a trial on four machines by 6 November). The core is built since 7 November 2026 (`app/desktop.ts`): it hosts the workspace hub on the person's machine, signs the person in to the shared hub in their browser and keeps the token fresh, and runs push, update from `main` and merge into `main` when the shell asks, over a channel only the shell can reach (one JSON line per request on the core's standard input, one per answer on its output). The shell followed the same evening (`desktop/`): it starts the core when the app starts, keeps the two secrets in the system's keychain (the person's sign-in for the shared hub, and the pairing key every tool on the machine uses), opens an `armature://connect` link from the instance's web pages, and sits in the menu bar or tray so the tools keep their hub while the window is closed. Its pages followed that night: connecting to an instance after reading and showing what it is, signing in, the workspaces with push, update from `main`, merge into `main` and remove, the pairing key, the settings and the log; they were rehearsed against a test instance on the office network, where the one gap found, a workspace merged into `main` that could not be removed, was closed the same night. The installers followed on 8 November 2026: a release workflow builds the app for macOS (Apple silicon and Intel), Windows and Linux from one tag, and the app checks for a new version daily and installs it when the person asks, only if it carries the project's signature; the first public release waited on a rehearsal against a hosted instance, run on 9 November, and was published on 11 November (below). A person's guide to it is `docs/desktop-program.md`. Quiver, a local-first item manager, and an MCP (Model Context Protocol) server that lets an AI assistant ask the graph through the intelligence reads at a named commit (used in the ICICLE demonstration, `docs/icicle-demo-script.md`) are clients in their own repositories (`mossglenn/armature-mcp` for the server); a Storyline bridge that records each Storyline build in the graph by hash and brings results back as metrics (`docs/storyline-bridge-plan.md`) is planned. `docs/demo-coverage.md` scores every client, built, planned or proposed, against the hub's capabilities.

**What followed, 9 to 20 November 2026.** The desktop app was published on 11 November (version 0.1.0, then 0.1.1 and 0.1.2 through its own updater the same day), so the workspace hub is no longer only decided: it ships in the app a person installs. A workspace whose local commits will never be pushed can be discarded since 12 November, the number of commits given up stated by the person and the files set aside first. And the next capability was decided and built on the hub's side in four days: checks (ADR-0070, accepted 12 November), by which an outside tool such as a design linter can stop a change from reaching `main` without the hub knowing any design rule (Section 14.10). The desktop app's pages for it followed on 15 November, the day the hub's side was finished (an editor for a person's own requirements, overrides with their reasons, the verdicts shown), and were released in version 0.1.3 on 16 November. The same day the app's sign-in and pages were corrected as the code review of 9 November had asked (`docs/armature-code-review-2026-11-09.md`, its banner): among them, the sign-in the app keeps is now bound to the identity provider that issued it, so a person updating from version 0.1.2 signs in once more, as the rehearsal before version 0.1.3 saw. Version 0.1.5, on 19 November, carries the names of the shared vocabulary (Section 24.4) to the app's pages, its messages and the shared hub's refusals a person meets there ("Update from main", "Merge into main", the instance called by its own name, the app itself "Armature Desktop"), with the code review's remaining fixes. Version 0.2.0, on 20 November, links each workspace to one computer and sends its work on by a merge request (Section 24's decision index, ADR-0072), after a rehearsal on two computers that changed what the page offers: an action appears only where it can be done. Quiver, a local-first item manager in its own repository, is a client of the desktop app, and what it asked of the hub came through the two-client test (Section 8.4): a capability enters the hub only in the form a second tool would also need. The largest request was a conflict report: when a workspace is updated from its parent, the app lists the conflicting records, and a tool can now read that list (version 0.2.1, below). Lint (`mossglenn/armature-lint`, its own repository) is the first tool that posts verdicts; `docs/lint-plan.md` is the plan for the hub's side. Two further drafts wait on review and decide nothing yet: recording how a course's objectives align with outside frameworks (ADR-0071, proposed; `docs/crosswalk-plan.md`) and knowledge components (`docs/knowledge-components-plan.md`).

**Linked workspaces and merge requests, 20 November 2026 (ADR-0072).** Two questions had been left open by the workspace hub, and using the app raised both. First: a workspace is a branch on the shared hub that its owner could write from anywhere, and a push from the app assumes nobody else moved that branch; the same person on a second computer, or in another tool with the same sign-in, could move it and leave the first computer with commits that could never be pushed. Second: most designers may not merge into `main`, and the app could only tell them whom to ask. Both answers are records on `main` that the hub alone writes. A **workspace record** links each workspace to one installation of the app, identified by a random value the app draws once; the shared hub refuses a write to that workspace's branch from anywhere else (the refusal names the computer by the label its owner gave it, never by the value). Moving a workspace to another computer is two deliberate steps, unlinking it from the first and linking it from the second, and it can be unlinked from elsewhere when the first computer is lost, at the stated cost of whatever that computer had not pushed. A **merge request** records that someone asked for one branch to be merged into another, with a message, and who decided. Every merge from a workspace, and every merge into `main`, is now made through one, so anyone can ask and whoever may merge into the target decides; the merge commit names the request in a trailer the hub writes. Whether a request would merge cleanly (conflicts, broken rules, required checks) is its *health*, computed each time someone reads it and never stored, in keeping with ADR-0056, and the app reads it again whenever the event feed reports a change. A workspace now has a *parent*, the branch it was created from, takes updates from and sends its requests to, which makes the case that prompted the decision work: two assessment methods for one module, each a branch, several people's workspaces under each, and one request from the chosen method into `main`. Merges between other branches stay direct, for tools that write while connected. Building it showed one thing the decision had not foreseen: opening a request is itself a commit on `main`, so the merge gate (Section 14.10), which asked that a branch hold the target's latest commit before a required check's verdict counts, would have refused every gated request at the moment it was opened. The gate now ignores commits that changed only the hub's own records on `main`, which no branch writes. The schema grew to 35 classes and 20 enums, the rules to 33 (two numbers held for a proposed decision), and the contract by one revision.

**Version 0.2.1 of the desktop app, 30 November 2026.** Three things reached people with it. Before updating a workspace from `main`, the workspace page now lists what would conflict, field by field, with the starting point and both sides, and a tool can read the same list, so a person resolves a conflict in their own tool without first being refused. The app can start a person's tools itself (its **Tools** page): a command added once, after the person confirms it in a window of the app's own, runs beside the app's hub at every start with what a paired tool would be given, and ends with the app, even when the app is ended outright. A design linter's watcher, which checks each local commit, is the first such tool. And a check of the person's own, changed on the Settings page, is told at once to the tools that follow the hub. The release needed no update of any instance: the app's hub still speaks the revision it spoke in 0.2.0 to the shared hub, and only a release that changes that revision asks for its instances to be updated first. Its rehearsal, on a Mac and a Windows PC, found two faults before release: the app called an instance it works with incompatible, having compared the wrong revision, and it warned about each tool at every start while it was still reading the person's sign-in from the keychain (`docs/desktop-program-plan.md` §14 step 5).

**Version 0.2.2 of the desktop app, 3 December 2026.** Two of the things Quiver asked for reached people with it, each chosen because a second tool needs it too (the two-client test, Section 8.4). A tool that writes as an agent of its own, so that its commits name the tool as the author on the person's behalf, needs that agent registered on the shared instance, which no tool may do itself; the app's Tools page now registers it as the person, and the app's hub learns of it at once, so the tool can write without waiting for a push. And a tool can now hand the person over to the app: a link the tool opens brings up the workspace's page at push, update from the parent or open merge request, with any message the tool suggested filled in, and nothing happens until the person presses the button there, since those actions stay the app's. The other direction, the app opening a tool, waits for a second tool that asks for it. The rehearsal, on a Mac and a Windows PC, checked that a tool's kept draft was its own commit before anything was pushed, and kept that authorship on the instance after the push. Again no instance needed an update.

## 25. Rich artifacts: beyond multiple choice

The project's standing scope, stated by its author, is the position paper's full vision, including complex learning objects such as simulations, which the development plan describes as "trees of large binaries, edited in place by several people over many revisions." Near-term simplifications are recorded as matters of timing, never of scope. The development plan's "four layers" model shows how richer artifacts fit without a redesign:

1. **Structure lives in the graph, always.** For a drag-and-drop item: the instructions, the draggable parts, the drop zones, the correct mapping, the objectives assessed. For a simulation: the manifest of scenarios, parameters and what each measures. Structure is what design intelligence reads.
2. **Content lives in a store, referenced from a fragment.** The `fragmentId` names the slot; an attachment reference names what fills it. Replacing an image is an ordinary graph write with an author and a reason. *Built 20 October 2026 (ADR-0030): the reference shape, with its mandatory hash and its revision for versioned stores, is in the schema; the hub-managed store and its endpoints wait for a client with a file to attach.*
3. **Behavior belongs to the item *type*, versioned as an artifact of its own (ADR-0034, a reserved Architecture Decision Record).** Drag-and-drop logic is shared by every drag-and-drop item; what varies per item is data. An item would declare "an instance of interaction type X at version N," and the type's renderer (the code that displays and runs it) is a versioned asset. This follows H5P (an open framework for interactive web content, which pairs content data with a versioned library) and the Portable Custom Interactions of QTI (Question and Test Interoperability). A renderer change becomes an impact-analysis question across every item of that type. **The hub never serves executable content from a graph document.**
4. **Rationale stays where it is:** commits, notes, findings, attestations.

A simulation then "differs in scale, not in kind." The development plan also records evaluations of two systems as possible stores for developed assets: Epic Games' Lore, judged the leading candidate but deferred on timing (its interface was still changing and it is heavy to operate), and a smaller project, bitchain, judged not a candidate but noted as independent evidence for separating a part's stable identity from its content.

> **[Interpretive framing]** The research survey's strongest strategic lesson is that *descriptive* learning-design representations survived while *executable* ones (IMS Learning Design, a specification from the IMS Global Learning Consortium, and the sequencing rules of SCORM 2004, the Sharable Content Object Reference Model) faded, and that the reasons were missing runtimes (software to play them), packages that could not be revised and no immediate payoff, rather than conceptual complexity (Derntl et al., 2012; Griffiths et al., 2009). Armature's stance (record intent, structure and rationale; never orchestrate delivery; reference behavior, never run it) is a direct response to that history, and it answers the objection a learning-design reviewer is most likely to raise: "isn't this IMS Learning Design again?"

## 26. CoQui: the first plugin, and what it taught

CoQui is an assessment-item review tool built in a separate repository. It structures review by subject-matter experts in **rounds** and records findings and expert judgments (attestations) on items and their parts. Its relationship to Armature is governed by a membership test: *would a researcher studying design process, or a designer inheriting this course in three years, need it?* Review **outcomes** pass and cross into Armature; review **discourse** (the comment threads, blind answers, assignments) fails and stays in CoQui, consistent with ADR-0021 (an Architecture Decision Record).

**What CoQui asked for** (`docs/armature-asks-from-Coqui.md`), and where each ended up:

| CoQui's ask | Generic form adopted | Status |
|---|---|---|
| Read items by identifier, with the commit | Read any document at any ref, with the commit in the `ETag` (entity tag) header | Done (Phase 2) |
| Create a branch from `main` at a commit | Branch creation from a branch or a commit | Done (Phase 2) |
| Write an item by its identifier, replacing it | Client-supplied identifiers and replace semantics for every artifact (ADR-0024) | Done (Phase 3) |
| Create or replace notes and findings on a branch | The generic write path | Done (Phase 3) |
| Read users and create one | `/api/v1/users` (ADR-0032) | Done (Phase 3) |
| Item history and changes since a commit | History, differences and branch changes for any type | Done (Phase 2) |
| An `Attestation` type | ADR-0028, in tool-neutral form, with the claim optional | Built 18 October 2026 (Phase 5) |
| A merge with a conflict report | The wrapped three-way merge | Done (Phase 2); who may merge and the check of the merged state built 1 November 2026 (ADR-0068; Sections 15.5 and 14.6), a merge made to wait for a tool's verdict built by 15 November (ADR-0070; Section 14.10), the rest of merge policy still open (Section 27) |

**What failed the two-client test and stays in CoQui:** the review *round* (a branch at the boundary), the *craft grid* and *claim version* (they travel inside an attestation's plugin-scoped claim reference), and CoQui's review *workflow states* (mapped onto the four `ItemStatus` values).

**What CoQui taught** (selected): positional labels cannot be identity; item versions must stay readable forever because attestations point at them; differences must be computed by `fragmentId`, not position; plugin workflow belongs in the plugin, because CoQui's review model changed weekly and each change would have been an ADR in the hub; and "exhaust without its derivation is not readable data," so the hub should hold a *projection* of outcomes, not a replay of events.

## 27. Open questions

The development plan (§6) lists questions to be decided deliberately, each with the evidence that would settle it.

- **Merge policy.** Who may merge: *decided in ADR-0068 (proposed 29 October 2026, accepted 30 October) and built 1 November*, branch ownership and a maintainer's merge into `main` (Section 15.5). Still open: whether findings and attestations reach `main` without approval (which would need a merge filtered by document type, which the database does not offer); and where a fragment-level conflict view lives. Decided 30 October 2026 and built 1 November: the merge route checks the merged state before it commits and refuses a violation as a write would, with a dry run (the gap found 26 October 2026; Sections 13.1 and 14.6; ADR-0025 decision 5, note). Decided 12 November 2026 and built by 15 November: a merge may be made to wait for an outside tool's verdict, by a requirement recorded on `main` (ADR-0070; Section 14.10), which is also where CoQui's "a round is merged only when every item is affirmed" now has a mechanism. *Evidence:* a second writer on a shared branch, or CoQui's first real conflict.
- **Project boundaries.** One database per course, program or institution? The database cannot query across databases, and the research path wants comparability across courses. *Evidence:* a second course in a deployment, or the first research slice.
- **AI (artificial intelligence) provenance beyond `createdBy`.** Does an AI-proposed, human-accepted artifact need `proposedBy` and `acceptedBy`, or does an attestation by a person already cover it? *Answered 29 October 2026, accepted 30 October and built 1 November (ADR-0067 decision 3):* no new fields. The agent is the author and `createdBy`; the hub records the person it acted for in an `Armature-On-Behalf-Of` trailer it writes itself (Section 15.4). The evidence named arrived: Quiver's drafter and lint agents, and the MCP (Model Context Protocol) server plan.
- **Fragment identifiers beyond items.** Activities with steps, objectives with components, rubrics with criteria. *Evidence:* a tool that needs it.
- **A structured `DesignDecision` type.** *Evidence:* recurring structure in how `DesignNote.category` is used. *Proposed 14 December 2026 and revised the next day (ADR-0093):* a decision that belongs to a decision log, with optional links to what it is about, what it rests on and what it changed, on the evidence of the LEED tracker's corpus. Acceptance waits on a demonstration shown to the tracker's authors.
- **A fourth finding status** for a reviewer withdrawing their own concern. *Evidence:* a second tool needing the distinction.
- **One placement per item per assessment.** *Evidence:* sections inside assessments, or an import source that repeats an item.
- **Must every assessment item name an objective?** *Decided 20 October 2026 (ADR-0060): no.* A question may be stored before it is aligned; it counts toward no objective, and the alignment read lists every such question. The question that replaces it: **how does Armature encourage alignment without requiring it at all times?** Candidates are a readiness rule (a question, or its placement, may not be approved while unaligned), the coverage read naming unaligned questions placed in a module, a finding raised from the alignment read, or an assistant proposing alignments for a person to attest. *Evidence to settle it:* the first imported bank, and what its users do with the list of unaligned questions.
- **Items used formatively, inside activities.** *Decided 20 October 2026 (ADR-0061).* A live classroom poll or an ungraded question on a content page is recorded as an `ActivityItemLink`: the activity, the question and, when it matters, the order. It carries no score and counts toward no coverage. Still open on it: a purpose for the use, and whether a "practiced" figure should sit beside the two coverage figures.
- **A separate API (application programming interface) service.** *Decided 21 October 2026 (ADR-0026 decision 4): yes.* The hub is its own process, `app/server.ts` in its own container, and the Next.js pages are a client of it (Section 10.1). The evidence named was a plugin that should not depend on a Next.js deployment, or independent scaling needs; what settled it was the pages holding database credentials of their own.
- **Which file store the hub operates, and when.** *Evidence:* the first tool that develops multi-file assets on Armature.
- **One person, several logins, and affiliation over time.** *Raised 8 November 2026, left open.* A person who changes identity provider on one instance gets a second `User` with nothing joining the two, no identifier crosses instances, and an export shows a person's current institution beside work done elsewhere. *Evidence:* a person changing provider on one instance, or a study that must match contributors across instances or by affiliation at the time of the work.

The research survey adds its own open questions: whether alignment models belong in the demonstration; whether a change of an objective's *meaning* should create a new objective linked by `replacedBy` (as CASE, the Competencies and Academic Standards Exchange, does) rather than editing in place; whether to tag seed activities with coarse activity types so published learning-design analytics studies could be rerun on Armature data; and which export target a pilot partner would actually use.

## 28. Research directions and precedents

> **[Brevity candidate]** This section summarizes `docs/research/`, which can be read directly.

In October 2026 a survey of about forty precedents was conducted (`docs/research/learning-data-standards-precedents.md`, with a list of candidate ADRs, or Architecture Decision Records, and an 85-source reading list). Its ten main lessons for Armature:

1. A client built against an older schema must not erase fields it does not know about when it replaces a document. *(Not yet addressed; candidate ADR-0035, "lossless writes," was marked high priority for Phase 3 and remains open.)*
2. Pins to past states must survive history operations, so never rewrite shared history. *(Adopted: ADR-0025 decision 6.)*
3. Every item should name its interaction type and version; upgrades should be forward-only migrations run as commits. *(Planned with ADR-0034.)*
4. Keep design identity separate from delivery placement (a learning management system's, or LMS's, identifier for an activity is not Armature's). *(Phase 6 candidate.)*
5. Alignments are claims with an asserter, method and confidence; competing alignment models can coexist and be scored against data. *(Candidates ADR-0028 amendment and ADR-0043.)*
6. Relation types need a registry with declared behavior. *(A natural extension of ADR-0027, deferred.)*
7. Record schema changes as named operations and check compatibility automatically. *(Candidate ADR-0038.)*
8. Offer an incremental change feed. *(Met in part by the branch-changes route, then by the event feed a tool pulls with a cursor, built 15 November 2026 with ADR-0070 (Section 14.10); candidate ADR-0046.)*
9. Export by profile, including citable research packages. *(ADR-0031, built 20 October 2026; a packaging convention is open.)*
10. Stay descriptive, capture as a byproduct of work, start coarse. *(Armature's strategy.)*

The survey also maps where Armature sits: upstream of delivery and outcome records, joined to them by identifiers rather than by a shared data model, and referencing competency frameworks rather than containing them. Its literature table addresses the claims a reviewer is most likely to test; several of its sources are listed in Appendix E.

A second survey on 20 October 2026 (`docs/research/schema-precedents-and-plugin-candidates.md`) looked outward at rationale and attestation models, competency graphs, the learning-design lineage and candidate plugins. Its strongest finding is that the W3C Web Annotation Data Model, a 2017 web standard for comments and reviews attached to documents, independently arrived at the shape of an attestation in ADR-0028: a target resource, a selector for one part of it, and the state of that resource at a point in time, which correspond to Armature's subject, `fragmentId` and `asOf` (Section 24.2). It also supplied the per-request versioning of the Model Context Protocol (MCP, a published protocol for connecting tools to AI assistants) as the design for ADR-0059, and three questions it raised were decided the same day: text2qti as the first exporter target, `confidence` on a need-evidence link as reliability rather than direction, and ADR-0059 itself.

## 29. Limitations and risks

> **[Brevity candidate]** Some of these repeat earlier sections; they are gathered here for a reviewer's convenience.

- **Identity is trusted by default, authenticated by choice.** The default resolver, `header`, believes whatever identity a request claims. A hub under it therefore stays on its server's loopback interface, with only the read-only viewer published, and a tool that writes runs beside the hub on the same server. Since 30 October 2026 the hub also refuses a request that names it by an unexpected host name or comes from a web page not listed for it, so a browser on the same machine cannot use the trusted header (ADR-0067 decision 7, built; Section 15.2). The authenticating resolver, `oidc`, exists since 5 November 2026 (Section 15.2), and an instance under it publishes its hub beside the viewer, so a tool elsewhere writes with a signed token (`docs/deployment.md`, "An instance under `oidc`"); native sign-in for programs, the last step before the desktop app could be released, was built on 7 November 2026, and the app, which carries the workspace hub, was published on 11 November (Section 24.5). What an identity may do is checked since 1 November 2026 (ADR-0068; Section 15.5), under either resolver.
- **Not yet tested at scale.** The intelligence reads and the merge-base search (finding the common starting point of two branches) make many small requests. This is negligible for the seed course but will need database queries written in WOQL (Web Object Query Language, TerminusDB's query language) for large courses. History walks are capped at 5,000 commits per branch.
- **The database-backed tests run in CI (continuous integration) against a store that starts fresh every time.** Since Phase 7 (2026-10-21) CI starts TerminusDB as a service container, loads the schema and the seed, and runs the suite, since 12 November 2026 in three parts, each against its own store. A store that has just started on a cold machine has stalled on one request mid-suite, so the suite waits for the seeded database and then exercises it once (a branch, a write, a read) before it begins; whether that is enough is being watched.
- **The coverage thresholds are unevidenced**, and coverage inherits the reliability of the alignments it counts (Section 17.1).
- **Capture burden is the historical killer of rationale tools.** Armature's answer (capture as a byproduct of useful tools; the commit message as the primary rationale) is a strategy, not yet a demonstrated result.
- **Few writing clients.** CoQui is the one tool that writes to a hub in real use; the viewer only reads. Quiver, Lint and the MCP (Model Context Protocol) server are tools in their own repositories that write to a hub, tested against hubs started for their tests rather than in use (Section 24.5); the Storyline bridge is planned. Every generalization still rests on one writing client in use plus reference clients on paper.
- **Some list filters read a whole type.** The database cannot filter on an optional or multi-valued reference or an optional enumerated field (platform check Y), so the hub lists the type and filters it (for example, all items that assess a given objective). The answer is correct; the cost grows with the type, and a query in TerminusDB's own query language will replace it when a type outgrows a list.
- **The module-content view covers one module.** The course builder also needs the whole course tree at one commit (every module in order with its content); it is the module-content read once per module until a tool asks for one read.
- **Lossless writes are unsolved.** A tool built against an older schema can erase newer fields by replacing a document (research lesson 1).
- **Item statistics are read, not summarized** (Sections 12.14 and 17.7). Since 22 October 2026 one read returns every figure about each item with its cohort and design version, but it deliberately names no "latest" difficulty: which figure counts is each tool's choice, and a shared summary waits for a second tool to want the same one.
- **The non-aggregation commitment is policy, not structure.** Anyone with bulk access can compute what ADR-0021 forbids; the hub only declines to make it easy.
- **Pedagogical assumptions are built in.** The schema makes the learning objective the central node and uses Bloom's taxonomy. The research survey recommends stating such assumptions explicitly, framed as pedagogical pluralism rather than neutrality (candidate ADR-0050), which has not yet been done.

---

# Appendices

## Appendix A. Glossary

| Term | Meaning |
|---|---|
| **ADR (Architecture Decision Record)** | A short document recording one decision: its context, the decision, its consequences, and usually the alternatives rejected. Armature's are in `schema/docs/adr/` |
| **API (application programming interface)** | The set of requests other software can make of Armature. Armature's routes live under `/api/v1/` |
| **Armature, Armature Desktop** | The two products the project releases (ADR-0094, accepted 22 December 2026). *Armature* is the server product an institution or a project runs: the hub in its remote role, its store, the viewer and the operator tools; a running copy is an *instance*. *Armature Desktop* is the companion app a person installs on their own computer, running a workspace hub. "Armature" also names the project and the schema; where a sentence could be read either way, it says "an Armature instance" or "the Armature schema" |
| **Artifact** | A primary design product: an objective, item, activity, module, note, finding. A schema category |
| **Assessment item** | A reusable question in the item bank (`AssessmentItem`) |
| **`asOf`** | The commit a dataset, metric, finding or attestation refers to: the design as the cohort met it, or as the finding or the attestation judged it (ADR-0057, ADR-0028) |
| **Attestation** | A record (ADR-0028) of one person's verdict about an artifact or one fragment of it, as of a commit: affirming or declining a claim, or endorsing the artifact when there is no claim |
| **Branch** | A named line of commits; `main` is the shared one |
| **Check / check run / check requirement** | A *check* is a name an outside tool owns (`lint/team`). A *check run* is that tool's verdict about one commit (pass, fail, neutral or error), kept by the hub outside the design graph. A *check requirement* (`CheckRequirement`) is a record on `main` saying a merge into a branch needs a passing run of a check from a named agent. The hub hosts all three and evaluates no design rule (ADR-0070; Section 14.10). Not the same as the hub's own rules (see Constraint) |
| **CI (continuous integration)** | An automated service that checks every proposed change. Armature's runs lint (automated style checks), the type check, the generated-types check, the contract suite against a real database in three shards, a browser test of the viewer, the file-backed store's tests on Windows, and builds of the hub and viewer images |
| **Client / plugin** | A separate application that uses the Armature API, such as CoQui |
| **Closed-world assumption** | The database treats what it does not contain as false, so queries have definite answers |
| **Commit** | A permanent, attributed, explained change to the database |
| **Constraint / invariant / rule** | A condition every write must satisfy. Armature's are numbered 0 to 35, with 25 and 26 held (Section 13) |
| **CoQui** | The first Armature plugin, an assessment-item review tool in a separate repository |
| **Coverage** | How many distinct eligible items placed in a module's assessments assess each objective the module declares (Section 17.1) |
| **`createdBy`** | The `User` responsible for a record entering the graph, set by the hub |
| **Design data** | A structured, queryable, versioned record of the instructional design process: artifacts, relations and process data |
| **Design intelligence** | Analyses computed from the structure of the design graph (coverage, alignment, trace, impact) |
| **Design process data** | The history of how artifacts and relations changed, by whom and why |
| **Design relation** | A meaningfully named connection between artifacts that expresses a design decision |
| **`DesignRecord`** | The abstract supertype of every artifact and relationship; what notes and findings can be about |
| **Diff** | A structured description of what changed between two states |
| **Docker** | Software that runs programs in isolated containers, each one process with its packaging; an Armature instance is three of them, the store, the hub and the viewer, with a fourth, the Caddy web server, in front when the instance is published |
| **Document** | One record in the database, with a type, an identifier and fields |
| **Enum (enumeration)** | A field restricted to a fixed list of values |
| **ETag (entity tag) / If-Match** | Standard web headers. Armature puts the commit a response came from in `ETag`; a client sends a commit in `If-Match` to say "only write if nothing changed since" |
| **Event feed** | The route a tool asks for what changed on a hub since it last asked (`GET /events`): commits, merges, branches created and deleted, requirements changed, the hub restarted. Worked out from the branches' histories on each request; the hub keeps no log of events and calls no tool (Section 14.10) |
| **Fragment / `fragmentId`** | An embedded part of an item (stem, option, feedback) and its stable, client-assigned identifier |
| **Gate (merge gate, push gate)** | The point at which required checks are enforced: the merge route on a shared hub, the push on a person's own machine. A gate answers "update from main first", "checks pending" or "checks failed", accepts an override with a reason, and the merge commit records the verdicts (Section 14.10) |
| **Grant** | A record on `main` giving a `User` a role (owner, maintainer, administrator, relay), usually on one branch; how the hub decides who may do what (ADR-0068; Section 15.5) |
| **Graph** | Nodes connected by edges; Armature's nodes are documents and its edges are references |
| **Hash key / random key** | Two ways the database assigns identifiers: computed from defining references (junctions), or opaque (artifacts, which may also accept a client-supplied identifier) |
| **Hono** | The web framework the API is written in |
| **HTTP (Hypertext Transfer Protocol) status codes** | 200 success; 201 created; 400 malformed; 401 identity missing, unknown, or a token refused; 403 host name or web origin not served (`host_not_allowed`, `origin_not_allowed`), an identity not allowed the action (`forbidden`, ADR-0068, built 1 November 2026), a person the instance has not registered (`not_registered`), or one whose registration was ended (`registration_ended`, ADR-0092); 404 not found; 409 conflict, or a required check not yet reported; 412 precondition failed; 413 body too large; 422 rule violated or a required check failed; 500 server error; 502 a workspace hub's remote failed or could not be reached; 503 not ready, busy, or the identity provider could not be reached |
| **Host** | One process running the API's code and giving it a network socket: the Node process in `app/server.ts`, or the container built from it. A server runs as many as it has ports for. Invisible to clients |
| **Hub** | One host bound to one store: the address a client talks to. The relation of API to hub is that of a protocol to a server; every hub serves the same API, and there can be many hubs. Both products, Armature and Armature Desktop, run one |
| **Instance** | One running copy of Armature, with its particular data: the demonstration's seed course, or a study's own graph. Called by its own name where it has one (ADR-0094) |
| **Remote hub**, **workspace hub** | A hub's two roles (ADR-0065): a remote is a hub as built, where branches are created, merged and deleted and people registered; a workspace hub is the same API on one person's machine, holding workspaces cloned from one remote and leaving those operations to it (`remote_only`). Defined with the other workspace terms in `docs/workspace-hub-plan.md` §2 |
| **Server** | A machine. It runs the processes, or the containers, that make up an instance |
| **Store** | One TerminusDB database, with its own history, branches and people. The TerminusDB process holds any number. A workspace hub's store is a folder of files behind the same interface (ADR-0066) |
| **ICICLE** | The IEEE (Institute of Electrical and Electronics Engineers) Industry Connections Industry Consortium on Learning Engineering |
| **Junction document** | A relationship stored as its own document so it can carry data (sequence, rationale, confidence, role) |
| **JSON / JSON-LD** | JavaScript Object Notation, a text format for structured data; JSON for Linked Data, a variant that carries the meaning of fields |
| **LMS (learning management system)** | Delivery software such as Canvas or Moodle |
| **Merge (three-way)** | Combining one branch's changes into another by comparing both with their common ancestor; conflicts are reported, never guessed |
| **Merge request** | A record on `main` that someone asked for one branch to be merged into another, and of who decided (ADR-0072). Every merge from a workspace and every merge into `main` is made through one. Its *health*, what a merge would meet now, is computed on every read and never stored |
| **Link, installation, parent** | A workspace is *linked* to one *installation* of the desktop app, identified by a random value the app draws once, and the shared hub takes writes to its branch from nowhere else. Its *parent* is the branch it was created from, takes updates from and sends its merge requests to (ADR-0072) |
| **Next.js** | The web application framework Armature's viewer is written in. It hosted the API as well until 21 October 2026 |
| **OIDC (OpenID Connect)** | A common single-sign-on protocol; the second identity resolver, specified in ADR-0067 (accepted 30 October 2026) and built 5 November 2026, a prerequisite of the workspace hub |
| **Optimistic concurrency** | Letting writes proceed and refusing one only if the data changed since the writer read it |
| **Placement** | An `ItemInstance`: a bank item placed into one assessment |
| **Platform check** | A lettered experiment in `scripts/platform_checks.js` that demonstrates a database behavior before a decision relies on it |
| **Progressive formalization** | Keeping a field as free text until usage shows what structure it needs |
| **PR (pull request)** | A proposed set of commits, reviewed before it is merged into `main` |
| **Ref** | A branch name or commit identifier naming a state of the design to read |
| **Reference** | A field holding another document's identifier |
| **Reference clients** | The real and hypothetical tools the hub's capabilities are tested against (Section 8.4) |
| **Reified relationship** | A relationship turned into a document; same as junction document |
| **Resolver** | The pluggable component that turns a request into an identity |
| **Schema** | The definition of document types, fields and allowed values (`schema/schema.json`) |
| **Seed** | The demonstration course loaded by `scripts/seed_data.js` |
| **SME (subject-matter expert)** | A content expert who reviews items |
| **TerminusDB** | The open-source graph and document database with built-in version control that Armature uses; one TerminusDB process holds the stores |
| **Viewer** | Armature's own pages, the start page, the module index, the Coverage View, the Design Graph with its Focus page and Walkthrough, and a branch's History: a client of a hub that only reads |
| **Two-client test** | A capability enters the hub only if at least two reference clients would need it, in the generic form they share |
| **TypeScript** | The programming language the API is written in |
| **WOQL (Web Object Query Language)** | TerminusDB's query language, not yet used by the API |
| **Zod** | The validation library the generated shape checks use |

## Appendix B. Document types at a glance

| Type | Category | Key fields | Identity |
|---|---|---|---|
| `User` | infrastructure | displayName, externalId, email?, institution?, issuer? | random |
| `Grant` | infrastructure | user, role, branch?, status, rationale?, relayedUsers (a set), expires? | hash (user, role, branch) |
| `InstanceRule` | infrastructure | rule, rationale | hash (rule) |
| `RegistrationEnd` | infrastructure | user, status | hash (user) |
| `CheckRequirement` | infrastructure | check, branch?, fromPrefix?, reporter, level, locked, params, status, rationale? | hash (check, branch, fromPrefix) |
| `Workspace` | infrastructure | branch, owner, parent, link?, linkedAt?, linkLabel?, status | random |
| `MergeRequest` | infrastructure | source, target, openedBy, message, status, decidedBy?, decidedAt?, mergeCommit? | random |
| `DesignRecord` | infrastructure (abstract) | none | — |
| `ArmatureDocument` | infrastructure (abstract) | label, description?, createdBy?, externalRefs (a set, may be empty), attachments (a set, may be empty) | — |
| `LearningEvidence` | artifact (abstract) | collectedAt, source | — |
| `LearningMetric` | artifact | value, unit, derivedFrom?, subject?, asOf? | random |
| `DescriptiveEvidence` | artifact | method, finding | random |
| `LearningNeed` | artifact | rationale, priority? | random |
| `NeedEvidenceLink` | relationship | need, evidence, confidence? | hash (need, evidence) |
| `LearningObjective` | artifact | state, bloomsLevel?, generatedBy? | random |
| `PrerequisiteRecord` | relationship (also named, so inherits `ArmatureDocument`) | objective, prerequisite, prerequisiteType, rationale | hash (objective, prerequisite) |
| `AssessmentItem` | artifact | stem, options, correctFeedback?, incorrectFeedback?, itemType, status, bloomsLevel?, assesses (a set, may be empty) | random |
| `Fragment` | fragment (abstract) | fragmentId, text?, attachments (a set, may be empty; a part carries text or at least one attachment) | embedded |
| `TextFragment` | fragment | (as Fragment) | embedded |
| `ItemOption` | fragment | isCorrect, feedback?, purpose? | embedded |
| `ItemInstance` | relationship | assessment, implements, sequence, pointValue, randomize, status | hash (assessment, implements) |
| `Assessment` | artifact | module, randomize, passingScore?, retakes? | random |
| `LearningActivity` | artifact | targets (≥1), activityType? | random |
| `Lesson` | artifact | (label, description) | random |
| `LessonActivityLink` | relationship | lesson, activity, sequence? | hash (lesson, activity) |
| `ActivityItemLink` | relationship | activity, item, sequence? | hash (activity, item) |
| `ModuleObjective` | relationship | module, references, role, roleRationale?, sequence? | hash (module, references) |
| `Module` | artifact | course, sequence? | random |
| `ModuleActivityLink` | relationship | module, activity, sequence? | hash (module, activity) |
| `ModuleLessonLink` | relationship | module, lesson, sequence? | hash (module, lesson) |
| `DesignNote` | artifact | rationale, subject (≥1), category?, fragmentId? | random |
| `DesignFinding` | artifact | finding, subject (≥1), regarding?, evidence (a set, may be empty), confidence?, status, resolutionRationale?, asOf?, fragmentId? | random |
| `Attestation` | relationship | subject, fragmentId?, claimRef?, claimText?, verdict, reason?, asOf?, attestedBy? | hash (subject, fragmentId, claimRef, attestedBy) |
| `Course` | artifact | (label, description) | random |
| `LearningDataset` | artifact | administrationDate?, cohort?, producedBy?, asOf? | random |

*A question mark marks an optional field; "≥1" marks a set that must have at least one member. Every artifact also has `label`, `description?`, `createdBy?` and the two sets `externalRefs` and `attachments`, which may be empty.*

**The twenty-one controlled vocabularies:** `BloomsLevel`, `ObjectiveState`, `ItemType`, `ItemStatus`, `EvidenceMethod`, `ObjectiveRole`, `ActivityType`, `PrerequisiteType`, `ConfidenceLevel`, `NeedPriority`, `DesignNoteCategory`, `FindingStatus`, `AttestationVerdict`, `GrantRole`, `GrantStatus`, `InstanceRuleName`, `CheckLevel`, `WorkspaceStatus`, `MergeRequestStatus`, `ExternalSystem`, `AttachmentStore`.

The two embedded coordinates, `ExternalRef` and `Attachment` (Section 12.3), are infrastructure with no identity of their own and are left out of the table.

## Appendix C. The API routes

All API (application programming interface) routes are under `/api/v1`. Reads accept `?branch=<name>` (default `main`) or `?ref=<commit>`, and return the commit in the `ETag` (entity tag) header. Writes take a JSON (JavaScript Object Notation) body with a required `message`, accept `If-Match`, and need an identity: the `Armature-User` header, or under the `oidc` resolver an `Authorization: Bearer` token, which that resolver asks of reads as well (creating a branch needs no message but, since 1 November 2026, does need the identity, since whoever creates a branch owns it). `docs/api.md` documents each route in detail.

| Route | What it does |
|---|---|
| `GET /documents/:type?field=value&count=&skip=` | List documents of a type, filtered by field values (optional and multi-valued fields are filtered by the hub itself, platform check Y; a filter on a field naming a person is refused, ADR-0021) |
| `GET /documents/:type/:id` | Read one document at a ref |
| `PUT /documents/:type/:id` | Create or replace one document (`{ message, document }`) |
| `POST /documents` | Write up to 500 documents in one commit (`{ message, documents }`) |
| `GET /documents/:type/:id/history` | The commits that touched a document, with differences |
| `GET /documents/:type/:id/diff?from=&to=` | A document's difference between two commits |
| `GET /branches` | Every branch with its latest commit |
| `POST /branches` | Create a branch from a branch or commit (`{ name, from }`) |
| `GET /branches/:name` | A branch's latest commit |
| `POST /branches/:name/merge` | Merge another branch into this one (`{ message, from, dryRun?, overrides? }`), checked against the rules before it commits and, when check requirements apply, held to them (Section 14.10) |
| `GET /branches/:name/changes?since=` | Documents changed on a branch since a commit |
| `GET /branches/:name/log?start=&count=` | A branch's commits, newest first, with authors and messages |
| `DELETE /branches/:name` | Delete a branch whose latest commit another branch holds; its workspace record and the open merge requests naming it are closed with it |
| `GET /workspaces`, `GET /workspaces/:branch` | The records that make a branch a workspace: one's own, or for an administrator anyone's; and whether a branch is one |
| `POST /workspaces`, `POST /workspaces/:branch/link`, `POST /workspaces/:branch/unlink` | Record a branch that exists as a workspace (its owner); link an unlinked workspace to an installation (its owner); clear a link, from anywhere (its owner or an administrator) |
| `POST /merge-requests`, `GET /merge-requests`, `GET /merge-requests/:id` | Open a merge request (`{ source, target, message }`); list them; read one with its health, computed at both heads on each read |
| `POST /merge-requests/:id/merge`, `POST /merge-requests/:id/close` | Merge it, as whoever may merge into the target, gated as any merge; or close it unmerged |
| `GET /users?kind=` | Every user at a ref, or only the agents or only the persons; under the `oidc` resolver the whole list and the persons are for a maintainer of `main` or an administrator, the agents for anyone; one person's record by id (`GET /documents/User/:id`) for anyone else only when it is their own or the records name them |
| `GET /users/me` | The user this request resolves to |
| `POST /users` | Register a user on `main` (`{ message, user }`) |
| `PUT /users/:id` | Correct a user's name, email and institution on `main`, never who signs in as them; refused while a branch holds a copy of the person that a correction would turn into a conflict. An administrator's |
| `POST /users/:id/end`, `GET /users/:id/registration`, `POST /users/:id/restore` | End a registration; read whether it is ended and which grants were kept; take the end back, confirming those grants or removing them. An administrator's |
| `GET /events?since=&types=&branch=&wait=&limit=` | What changed on this hub since the cursor a tool last received, held open up to 30 seconds when nothing has (Section 14.10) |
| `POST /checks/runs` | Post a tool's verdict about one commit (`{ check, commit, branch, conclusion, ... }`); not a write to the graph, so it takes no `message` and makes no commit |
| `GET /checks?commit=&branch=&check=` | The verdicts the hub holds, newest first |
| `GET /checks/requirements?target=&from=` | The check requirements that apply to a merge into a branch, each with the fingerprint of its settings a tool copies into its runs |
| `GET /intelligence/coverage/:moduleId` | A module's coverage (both figures, counts, items, undeclared objectives) |
| `GET /intelligence/coverage?course=` | Coverage for every module of a course |
| `GET /intelligence/alignment?module=` | Bloom's-level mismatches, objectives without activities, and items that assess nothing |
| `GET /intelligence/trace/:type/:id` | The design lifecycle walked both ways from a document |
| `GET /intelligence/impact/:type/:id` | Every document that references a document |
| `GET /intelligence/paths?from=&path=` | A walk along reference fields that the request spells out, among design records only, each path and each node on it (ADR-0074) |
| `GET /intelligence/attestations/:type/:id` | Every attestation about a document, each with its state (current, stale or removed) from comparing the judged part at `asOf` with now |
| `GET /intelligence/item-statistics?module=&unit=` | Every metric about each item, grouped by item, newest administration first; the hub picks no "latest" |
| `GET /intelligence/module-content/:moduleId` | A module's activities and lessons in teaching order, as a tree of placements |
| `GET /export?profile=&slice=` | The graph at a ref as one JSON-LD document with its reloadable schema, under a profile (`full`, `pseudonymous`, `institutional`), whole or as a declared slice |
| `GET /export/slices` | The declared slices |
| `GET /discover` | The hub's role (`remote` or `workspace`), the API revisions it serves, how to authenticate, the instance's name and public address, its capabilities with their settings (on a workspace hub, the routes it leaves to its remote), and where the schema is (takes no ref and needs no identity) |
| `GET /schema` | The schema graph at a ref, in its reloadable form |
| `GET /workspace` | On a workspace hub only: the workspaces it holds |
| `POST /workspace` | On a workspace hub only: create a workspace on the remote and copy it here (`{ name, from? }`), or link one of your own that is on no computer and copy it here (`{ link }`) |
| `GET /health/live`, `GET /health/ready` | Two probes for whatever watches a hub: the process answers, and the store can be read |
| `GET /workspace/:name/status` | On a workspace hub only: the workspace's base, local commits since the clone, and the remote branch's head |
| `POST /workspace/:name/push` | On a workspace hub only: replay each local commit on the remote, in order, after the person's own required checks pass (`{ overrides? }`) |
| `POST /workspace/:name/bring-in` | On a workspace hub only: have the remote merge the workspace's parent into its branch and read the result back |
| `GET /workspace/:name/merge-request`, `POST …/merge-request`, `…/merge`, `…/close` | On a workspace hub only: the workspace's merge request into its parent, read with its health, opened (`{ message }`), merged (`{ overrides?, deleteWorkspace? }`) or closed, each through the remote, which gates the merge |
| `GET /workspace/elsewhere`, `POST /workspace/:name/unlink` | On a workspace hub only: the owner's workspaces that are not on this computer; unlink one from this computer, or with `{ elsewhere: true }` from the other |
| `DELETE /workspace/:name` | On a workspace hub only: remove a workspace with nothing left to push, or with `?discard=<n>` give up n local commits, their files set aside first |

Grants and check requirements have no routes of their own: each is a document, written and read through the document routes above. Push, update from the parent, the merge request's three actions, unlink and remove are the desktop app's own actions; they are served as routes only on a hub started for developers and tests.

## Appendix D. Decision record index

See `schema/docs/adr/README.md` for the full index with one-line summaries. In brief:

| Range | Theme |
|---|---|
| 0001–0010 | Foundational modeling (February 2026): evidence types, references, junctions, back-references, sequencing, cardinality, module objectives, enums, enrichments, deferrals |
| 0011–0015 | Schema review (February 2026): placeholder objectives, design notes, schema-level cardinality, the common base class, users and authorship |
| 0016–0023 | The CoQui fit analysis (August–September 2026): keys, the `DesignRecord` abstract root, readiness, coverage and readiness, findings, the non-goal on practitioner performance, embedded item parts, fragment identifiers |
| 0024–0034 | The development plan's reserved block (October 2026): client-supplied identifiers, version control, API (application programming interface) host, self-description, coverage algorithm, identity, fragments. 0030 and 0031 were accepted 20 October 2026, 0028 (attestations) was written 18 October 2026, and only 0034 (interaction types) remains reserved and unwritten |
| 0035–0053 | Research candidates, not decisions (`docs/research/adr-candidates.md`) |
| 0054–0064 | Decisions made after the reserved blocks, all accepted and built: Hono, the HTTP (Hypertext Transfer Protocol) adapter through which the API reaches the database, coverage computed on read, `asOf`, item statistics as metrics about the item, how a tool states per request which revision of the API and which features it relies on (0059, built 21 October 2026), items that exist before they are aligned (0060), formative use of items inside activities (0061), operator repair outside the API (0062, the operator tools), outcome records naming their source (0063), and `ActivityGroup` renamed `Lesson` (0064) |
| 0065–0068 | Proposed on 28 and 29 October 2026; 0065, 0067 and 0068 accepted on 30 October, 0066 on 2 November: the workspace hub (0065; creating, cloning, pushing, updating from `main` and merging into `main` built 1 November 2026, removing a workspace 7 November), its store as a folder of files (0066; built 2 November), authentication (0067; the `Host` and `Origin` checks built 30 October, agents acting for people 1 November, the signed-token resolver 5 November) and authorization (0068; built 1 November); Sections 15.5 and 24.5 |
| 0069 | Accepted 5 November 2026: the desktop app, a small shell over the workspace hub running on the person's machine; released 11 November (Section 24.5) |
| 0070 | Accepted 12 November 2026 and built on the hub's side by 15 November, with the desktop app's pages for it the same night, released in the app's version 0.1.3 on 16 November: checks, by which an outside tool's verdict can be required before a merge or a push (Section 14.10) |
| 0071 | Proposed 12 November 2026, revised in December and accepted 11 December 2026, not built: alignment with outside frameworks and between a design's own targets (`docs/crosswalk-plan.md`) |
| 0072 | Accepted 19 November 2026 and built 20 November: workspaces linked to one computer, and merge requests (Section 24.5) |
| 0073 | Accepted 18 November 2026 and built 19 November: a shared vocabulary in the toolkit, `@armatureproject/vocabulary` (Section 24.4) |

## Appendix E. References

**Cited by the position paper**

- Jonassen, D. H. (2008). Instructional design as design problem solving: An iterative process. *Educational Technology, 48*(3), 21–26.
- Kessler, A., Craig, S. D., Goodell, J., Kurzweil, D., & Greenwald, S. W. (2022). Learning engineering is a process. In J. Goodell & J. Kolodner (Eds.), *Learning engineering toolkit: Evidence-based practices from the learning sciences, instructional design, and beyond* (1st ed., pp. 29–44). Routledge. https://doi.org/10.4324/9781003276579
- Totino, L., & Kessler, A. (2024). "Why did we do that?" A systematic approach to tracking decisions in the design and iteration of learning experiences. *The Journal of Applied Instructional Design.* https://doi.org/10.59668/1269.15630

**Cited by the repository's research documents** (see `docs/research/` for full entries and links)

- Derntl, M., et al. (2012). *IEEE Transactions on Learning Technologies.* https://doi.org/10.1109/TLT.2011.25
- Griffiths, D., et al. (2009). https://doi.org/10.1080/01587910903023199
- Herman, J. L., Webb, N. M., & Zuniga, S. A. (2005). Measurement issues in the alignment of standards and assessments. CSE Report. https://files.eric.ed.gov/fulltext/ED488723.pdf
- Mislevy, R. J., Steinberg, L. S., & Almond, R. G. (2003). On the structure of educational assessments. *Measurement: Interdisciplinary Research and Perspectives.*
- Nygard, M. (2011). Documenting architecture decisions. https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions
- Shipman, F. M., & Marshall, C. C. (1999). Formality considered harmful. *Computer Supported Cooperative Work.*
- Totino, L., & Kessler, A. (2025). Exploring learning engineering design decision tracking: Emergent themes from practitioners' work. *TechTrends, 69*(4), 816–831. https://doi.org/10.1007/s11528-025-01076-y (open access: https://dspace.mit.edu/handle/1721.1/162173)

**Added for this document (†, verify before publication)**

- Anderson, L. W., & Krathwohl, D. R. (Eds.). (2001). *A taxonomy for learning, teaching, and assessing: A revision of Bloom's taxonomy of educational objectives.* Longman.
- Biggs, J. (1996). Enhancing teaching through constructive alignment. *Higher Education, 32*(3), 347–364.
- Kaufman, R. (1972). *Educational system planning.* Prentice-Hall.
- Wiggins, G., & McTighe, J. (2005). *Understanding by design* (2nd ed.). ASCD.
