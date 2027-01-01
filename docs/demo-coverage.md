# Demo coverage

**Date:** 2026-10-27; kept since 2026-12-17 as a map of the hub's capabilities, without any tool's build status · **Status:** Working document. It maps the hub's capabilities against the client tools that exercise them: the viewer in this repository, the tools in repositories of their own, and proposed tools that have no repository yet. It says what each tool's demo exercises, not how far the tool is built; each tool's progress is in its own repository. Update it when the hub gains a capability.

**How to read it.** Capabilities run down the side and tools across the top, grouped by who is in the loop (interactive, agent, batch, gate; § Kinds of plugin). A cell says that the tool exercises the capability: ● means the tool's demo *shows* it; ○ means the tool *uses* it without making it the point. Each row gets the hub's own coverage verdict (ADR-0029's default thresholds), counting the ● marks of every tool: Uncovered is 0, Partially is 1, Fully is 2 to 4, Over is 5 or more. *Partial* marks a hub capability that is not finished.

Abbreviations: ADR (Architecture Decision Record), MCP (Model Context Protocol), SCORM (Sharable Content Object Reference Model), XLIFF (XML Localization Interchange File Format), SME (subject-matter expert), LMS (learning management system), QTI (Question and Test Interoperability), CASE (Competencies and Academic Standards Exchange).

## The tools

| Tool | Where it lives | What it is |
|---|---|---|
| CoQui | [`mossglenn/coqui`](https://github.com/mossglenn/coqui) | SME review of assessment items in rounds |
| Viewer | This repository | The Coverage View and the Design Graph |
| Quiver | [`mossglenn/quiver`](https://github.com/mossglenn/quiver) | Local-first item manager, and the first client that must merge |
| MCP server | [`mossglenn/armature-mcp`](https://github.com/mossglenn/armature-mcp) | Any agent asks design questions through the intelligence reads |
| Storyline bridge | Proposed (`docs/storyline-bridge-plan.md`) | Stamps published Storyline packages and joins their results to the graph |
| DataShop bridge | Proposed (`docs/datashop-bridge-plan.md`) | Tests the design's alignment against learner data as a DataShop knowledge-component model |
| Q-matrix exporter | Proposed | The alignment at a commit as a Q-matrix for DataShop, knowledge tracing, IRT and diagnosis models |
| Experiment bridge | Proposed | Conditions as branches, delivered through UpGrade or Terracotta, with results per condition |
| Torus bridge | Proposed | Objectives and activities linked with OLI Torus; results arrive through DataShop |
| A4L bridge | [`mossglenn/armature-a4l`](https://github.com/mossglenn/armature-a4l) | The design at a commit as a manifest A4L, Georgia Tech's learning data architecture, joins to its events; its aggregate results back as metrics and findings at the commit a cohort met |
| Ledger | [`mossglenn/armature-ledger`](https://github.com/mossglenn/armature-ledger) | A decision tracker after the LEED tracker: design decisions kept in a log, revisited when there is a reason to look again, and imported from or exported to a team's spreadsheet |
| Formalizer | Proposed | Proposes structure from the free-text rationale it finds |
| Ripple | Proposed | Edit on a branch, see everything the change touches, every intelligence read compared with `main` |
| Lint | [`mossglenn/armature-lint`](https://github.com/mossglenn/armature-lint) | Soft design rules, run before and after a merge, including graph patterns: alignment triangles and prerequisite order |
| Drift | Proposed | The delivered course compared with the design it came from |
| Crosswalk | Proposed (`docs/crosswalk-plan.md`) | Objectives mapped to a standards framework, affirmed by an SME, and where else each standard is taught |
| Whyfinder | Proposed | Why is this here, answered on the live course page as a chain of reasons with its weakest evidence |
| Projection | Proposed | One graph, one document per audience |
| Process miner | Proposed | The commit graph read as a record of design process: did the team design backward? |
| Response tracker | Proposed | What the design changed after each administration's results, and whether the next results moved |
| Structure analyzer | Proposed | Graph algorithms over the design: single points of failure, load-bearing objectives, hidden modules, structural duplicates |

The viewer is counted as a tool because the Coverage View and the Design Graph are clients of the hub like any plugin. Each tool's progress is in its own repository.

## Kinds of plugin (2026-10-28)

No single division of plugins holds: designer against administrator, or who installs a plugin, each break on a counterexample (a designer wants a linter for their own way of working; any designer could host CoQui for their SMEs). Four separate dimensions do hold, and a plugin has a value on each:

1. **Who is in the loop**, which is when it acts. *Interactive*: a person works in it. *Agent*: an AI acting as a `User`. *Batch*: run on demand or on a schedule. *Gate*: checks a change before it lands. The matrix's columns are grouped by this dimension, since a demo set is best with one of each; Lint is the gate.
2. **Acts as whom.** The person using it; a service or agent `User`; or nobody, because it only reads.
3. **Where it runs.** The designer's machine, beside the hub on its server's network, or anywhere. This mostly follows from dimension 2 and the hub's identity system rather than from the plugin: under the `header` resolver the hub trusts its caller, so it is reachable only from its own server or network (`deployment.md`, "A client on the same server"), and a client elsewhere reaches a hub published under the `oidc` resolver, specified in ADR-0067 (accepted 2026-10-30; the resolver and the hub's public name beside the viewer built 2026-11-05, `deployment.md`, "An instance under `oidc`"), which also decides the reads question: under `oidc` every request needs a token, `/discover` excepted. A tool on a person's machine talks to a workspace hub there instead (ADR-0065). The link between a plugin and a hub is a credential, not an installation: with OIDC, any designer can host CoQui on a Droplet for their SMEs.
4. **Whose rules configure it.** Personal, team or project, or institutional. Only Lint has configuration that matters so far, and it could be any of the three; where a rule set lives (in the plugin, or as records in the graph, versioned and inspectable like everything else) is Lint's question until a second configurable tool exists.

**A gate had no mechanism in the hub until 2026-11-15.** `/api/v1` had no events, no webhooks and no checks the merge route calls, so a gate either polled (`GET /branches/:name/changes?since=`) or ran inside the client before it acted. An administrator "installing a linter" as policy needs merge-time checks the hub runs, close to Quiver's first ask (the merge route running the invariants engine over the merged state), which already passes the two-client test. The matrix carries this as **Reacting to changes**, marked *Partial* until 2026-11-15. ADR-0070, accepted 2026-11-12, gives it one, built on the hub's side whole by 2026-11-15: a feed of changes a tool pulls (`GET /events`), check runs a tool posts about a commit, requirements on `main` the merge route enforces with overrides and a record in the merge commit, and on a workspace hub the same gate at the push, by the owner's `checks.json`. The hub runs no rule and calls no tool. The desktop app's editor for personal requirements and its showing of verdicts were built the same night (released in the app's 0.1.3 on 2026-11-16). The tool that posts a verdict is Lint ([`mossglenn/armature-lint`](https://github.com/mossglenn/armature-lint)): it follows the feed and posts a check run for each head, and its runs gate a push and a merge.

**Profiles.** Each tool's natural home under the first three dimensions; "beside the hub" and "the designer's machine" become "anywhere" once the hub authenticates its callers.

| Tool | In the loop | Acts as | Runs where |
|---|---|---|---|
| CoQui | Interactive | The person: designer or SME | Beside the hub |
| Viewer | Interactive | Nobody | Beside the hub, its pages public |
| Quiver | Interactive | The person | The designer's machine, through Armature Desktop's workspace hub (ADR-0065, ADR-0069) |
| Ripple | Interactive | The person | Beside the hub |
| Crosswalk | Interactive | The person: mapper or SME | Beside the hub |
| Whyfinder | Interactive | Nobody | The reader's browser |
| MCP server | Agent | Nobody when reading; an agent `User` when writes are on | The person's machine (stdio), through a workspace hub (ADR-0065, accepted 2026-10-30); beside the hub over HTTP |
| Formalizer | Agent | An agent `User` | Beside the hub |
| Storyline bridge | Batch | The person running it | The designer's Windows PC (through a workspace hub, ADR-0065, accepted 2026-10-30) |
| DataShop bridge | Batch | A service `User` | Beside the hub |
| Q-matrix exporter | Batch | Nobody | Anywhere the export reaches |
| Experiment bridge | Batch | The person setting up conditions | Beside the hub |
| Torus bridge | Batch | A service `User` | Beside the hub |
| A4L bridge | Batch | The person running it | The person's machine, through a workspace hub, or as a command line against any hub |
| Ledger | Interactive; batch for import and export | The person; an agent `User` for a decision an assistant proposes, waiting for a person's yes | The designer's machine, through a workspace hub |
| Drift | Batch | A service `User` | Beside the hub |
| Projection | Batch | Nobody | Anywhere the export reaches |
| Process miner | Batch | Nobody | A study's machine, over a pseudonymous export |
| Response tracker | Batch | Nobody | Beside the hub |
| Structure analyzer | Batch | Nobody; a person keeps its proposals as findings | Anywhere the export reaches |
| Lint | Gate | Nobody when it lints; an agent when it posts a check run beside a remote; a person keeps a violation as a finding | The designer's machine before a push, beside a workspace hub (the desktop app's Tools list can start it); beside a remote as policy |

## The matrix

| Capability | Verdict | CoQui | Viewer | Quiver | Ripple | Crosswalk | Whyfinder | MCP server | Formalizer | Storyline bridge | DataShop bridge | Q-matrix exporter | Experiment bridge | Torus bridge | A4L bridge | Ledger | Drift | Projection | Process miner | Response tracker | Structure analyzer | Lint |
|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| *In the loop* |  | *Interactive* |  |  |  |  |  | *Agent* |  | *Batch* |  |  |  |  |  |  |  |  |  |  |  | *Gate* |
| **Version control** | | | | | | | | | | | | | | |  | | | | | | | |
| Read any record at a commit<br>`?ref= on every read` | Over 16 | ● | ● | ○ | ● | ○ | ● | ● | ○ | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ○ | ○ |
| Branches<br>`POST /branches` | Over 5 | ● | ○ | ● | ● | ○ |  | ○ |  | ○ | ○ |  | ● | ○ | ○ | ○ |  |  | ○ |  |  | ● |
| History and changes since<br>`history · changes?since=` | Over 11 | ○ | ● | ● | ○ |  |  | ● | ○ | ● | ○ | ○ | ● | ● | ● | ● | ● | ○ | ● | ● |  |  |
| Reacting to changes<br>`GET /events · check runs · required checks gate a merge or a push` | Partially 1 |  |  | ○ |  |  |  |  |  |  |  |  |  |  |  | ○ | ○ | ○ |  | ○ |  | ● |
| Three-way merge with conflicts *(Partial)*<br>`merge route · policy open (§6)` | Fully 2 | ○ |  | ● | ○ |  |  |  |  |  |  |  | ● | ○ |  | ○ |  |  | ○ |  |  | ○ |
| Merge requests and linked workspaces<br>`/merge-requests · /workspaces · ADR-0072, built 2026-11-20` | Uncovered 0 |  |  |  |  |  |  |  |  |  |  |  |  |  |  | ○ |  |  |  |  |  |  |
| **Writes** | | | | | | | | | | | | | | |  | | | | | | | |
| One write path with invariants<br>`generic writes · ADR-0024` | Over 9 | ● |  | ● | ● | ● |  | ○ | ○ | ● | ● |  | ○ | ● | ● | ● |  |  |  |  |  |  |
| Batch writes with If-Match<br>`batch · optimistic concurrency` | Fully 3 | ○ |  | ● |  |  |  | ○ |  | ○ | ○ |  |  | ● | ○ | ● |  |  |  |  |  | ○ |
| Identity on every write *(Partial)*<br>`Armature-User · Armature-Agent · the oidc resolver built 2026-11-05, not yet published; ADR-0067` | Fully 2 | ● |  | ● |  |  |  | ○ |  | ○ |  |  | ○ | ○ | ○ | ○ |  |  | ○ |  |  | ○ |
| **Review** | | | | | | | | | | | | | | |  | | | | | | | |
| Findings and notes, by fragment<br>`ADR-0020 · ADR-0023` | Over 11 | ● | ○ | ○ | ● |  | ○ | ● | ● | ● | ● |  | ● | ● | ● | ○ | ● |  | ○ | ○ | ○ | ● |
| Attestations that go stale<br>`ADR-0028` | Over 5 | ● | ● |  | ● | ● | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ |  | ● |  | ○ | ○ |  |  | ○ |
| **Design intelligence** | | | | | | | | | | | | | | |  | | | | | | | |
| Coverage at any ref<br>`/intelligence/coverage · ADR-0029` | Over 10 | ● | ● | ○ | ● | ● |  | ● |  | ○ | ● | ○ | ● | ● |  |  |  | ○ |  | ○ | ● | ● |
| Alignment<br>`/intelligence/alignment` | Over 6 | ● | ● | ○ | ● |  |  | ● |  |  | ○ | ● |  | ○ | ○ |  |  |  |  |  | ○ | ● |
| Trace<br>`/intelligence/trace` | Over 7 |  | ● |  | ○ | ○ | ● | ● |  | ● | ● |  | ○ | ● |  |  |  | ● |  | ○ | ○ |  |
| Impact<br>`/intelligence/impact` | Over 5 |  | ○ |  | ● |  |  | ● |  | ● |  |  | ○ | ● |  | ○ | ○ |  |  |  | ● |  |
| Paths<br>`/intelligence/paths · ADR-0074, built 2026-11-30` | Partially 1 |  |  |  |  |  |  |  |  |  |  |  |  |  |  | ○ |  |  |  |  |  | ● |
| Ordered module content<br>`/intelligence/module-content · ADR-0005` | Fully 4 |  | ● | ○ | ○ |  | ○ | ○ |  | ○ |  |  | ○ | ● | ○ |  |  | ● |  |  | ○ | ● |
| Item statistics<br>`/intelligence/item-statistics · ADR-0058` | Over 5 |  | ● |  |  |  |  | ○ |  | ● | ● |  | ● | ○ | ○ |  |  |  |  | ● |  |  |
| **Ecosystem** | | | | | | | | | | | | | | |  | | | | | | | |
| External references<br>`ExternalRef · ADR-0030` | Over 9 |  |  |  |  | ● | ● |  |  | ● | ● | ○ | ● | ● | ● | ● | ● | ○ |  |  |  | ○ |
| Attachments *(Partial)*<br>`tool-managed only · hub endpoints deferred` | Over 5 |  |  |  |  |  |  |  |  | ● | ● |  |  | ○ | ● | ● | ● |  |  |  |  |  |
| Export profiles and slices<br>`GET /export · ADR-0031` | Over 8 |  | ● | ● |  | ○ |  | ○ | ● | ○ | ● | ● | ○ | ○ | ○ |  | ○ | ● | ● |  | ● | ○ |
| Outcome records at asOf<br>`datasets, metrics · ADR-0057, ADR-0063` | Over 7 |  | ● |  |  | ○ |  |  |  | ● | ● |  | ● | ○ | ● | ○ | ● |  |  | ● |  |  |
| **Toolkit and guards** | | | | | | | | | | | | | | |  | | | | | | | |
| Discovery and capabilities<br>`/discover · ADR-0059` | Fully 3 |  | ○ |  |  |  |  | ● | ● |  |  | ● |  |  | ○ |  |  |  |  |  |  | ○ |
| Typed client<br>`@armatureproject/client` | Over 12 | ○ | ● | ● | ○ |  | ● | ● |  | ● | ● | ● | ● | ● | ● | ● |  |  | ○ | ○ | ○ | ● |
| Shared vocabulary<br>`@armatureproject/vocabulary · ADR-0073, built 2026-11-19` | Uncovered 0 |  |  | ○ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Agent provenance<br>`agent User · Armature-On-Behalf-Of · endorsements` | Fully 2 |  |  | ○ |  |  |  | ● | ● |  |  |  |  |  |  | ○ |  |  |  |  |  |  |
| No per-person aggregates<br>`person_filter_refused · ADR-0021` | Fully 3 |  |  |  |  |  |  | ● | ● |  |  |  |  |  |  | ○ |  |  | ● |  |  | ○ |
| Loopback boundary<br>`host_not_allowed · origin_not_allowed · ADR-0067 decision 7, built 2026-10-30` | Uncovered 0 | ○ | ○ | ○ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Authorization<br>`Grant · 403 forbidden · ADR-0068, built 2026-11-01` | Fully 2 | ● |  | ● |  |  |  | ○ |  |  |  |  |  |  |  |  |  |  |  |  |  | ○ |

Totals over 29 capabilities, counting every tool's ● marks: Uncovered 3, Partially 2, Fully 8, Over 16. A cell changes when what a tool exercises changes, not when the tool is built further, so the verdicts do not depend on any tool's progress. The shared vocabulary is a package of the toolkit rather than a capability of the hub, kept as a row so that a tool's use of it shows. Merge requests and linked workspaces (ADR-0072) are shown by the desktop app, which is no column here. A proposed tool's column marks the path read (ADR-0074) when its plan says it reads paths.

## Gaps, and which proposed tool closes them

Three capabilities no tool here shows: merge requests and linked workspaces, which the desktop app shows and no tool here does; the loopback boundary, which every tool that calls a hub by name only uses; and the shared vocabulary, which Quiver uses for the names it shows without making it the point. No proposed tool closes any of the three.

Six more are shown by one or two tools only, and two of those have a proposed tool among them:

| Capability | Shown by | Proposed tools among them |
|---|---|---|
| Reacting to changes | Lint | none |
| Paths | Lint | none |
| Three-way merge with conflicts | Quiver, Experiment bridge | Experiment bridge |
| Identity on every write | CoQui, Quiver | none |
| Agent provenance | MCP server, Formalizer | Formalizer |
| Authorization | CoQui, Quiver | none |

## Notes and corrections (2026-10-27)

- **A separate review plugin was dropped.** CoQui already writes fragment-level attestations and the viewer shows them going Stale, so it would show nothing new.
- **Ripple is mostly interface.** Its traversal is the impact read, built in Phase 4; its demo value is pairing that read with a branch and attestation staleness.
- **The MCP server wraps reads, not a query language.** ADR-0062 rules out a raw query route, so each MCP tool maps to an intelligence read, a list filter or a declared slice.
- **Lint is soft rules beside the invariants engine.** The engine's rules are hard and refuse a write; Lint's advise. It could use the engine's pure part, which Quiver and CoQui both want as a package.
- **A Storyline bridge comes before Drift.** Drift's hard part is the publish-time mapping from interactions to items, which the bridge builds; with it, Drift is a view over the bridge's records. The bridge reads only what Storyline exports (the published SCORM or xAPI package, the translation XLIFF, the Excel question import), never the `.story` file itself: that format is undocumented and changes between versions.
- **The DataShop bridge makes alignment testable.** DataShop fits competing knowledge-component models against learner data; exporting the design's `assesses` links as one turns the alignment into a hypothesis with a score. It is the evidence ADR-0043's candidate (alignment models scored against datasets) needs. Only aggregates cross into the graph: curves and fit, never student-step records (ADR-0058).
- **An experiment needs no new type yet.** A note links its condition branches until UpGrade and Terracotta show what an experiment record should hold (P9). Together they pass the two-client test.
- **The Q-matrix exporter is the shared piece.** DataShop, knowledge tracing, IRT (item response theory) and diagnosis models all take one, so the DataShop bridge builds on it. The format lives in the plugin, not in `slices.json` (P2).
- **Torus is the likeliest pilot.** It already ties objectives to activities and feeds DataShop, so Torus to DataShop to Armature closes Narrative 1 with no new instrumentation. Armature adds what Torus does not hold: needs, evidence, rationale and history.
- **Five proposals share one delivery stamp.** The Storyline, DataShop and experiment bridges, Drift and an LRS (learning record store) listener each need the delivered thing to carry the design commit and record ids, and a mapping reported back as `ExternalRef`s. ADR-0057 holds the `asOf` half; the rest is worth one ADR before a second bridge invents its own.
- **Outcome records come from bridges.** The seed writes datasets and metrics for the demonstrations; the tools that write them are bridges to where results live: the A4L bridge, and the proposed Storyline and DataShop bridges and Drift.

## Graph-native intelligence (2026-10-28)

Amos asked what plugins could do by leaning into the data being a graph, with relationships as first-class records. Sixteen ideas came out of it; this section records them and where each went.

**What the graph adds, honestly.** At Armature's scale (a few thousand documents) nothing below is impossible over JSON files or SQL: the hub already walks the graph in its own code, and sends the store no graph queries (no WOQL, TerminusDB's query language; checked 2026-10-28). The graph earns its keep in four ways: **paths** of any length (prerequisite chains, need-to-outcome chains, ripples), which are recursive queries elsewhere; **relationships that carry reasons** (a `ModuleObjective`'s role and rationale, a `PrerequisiteRecord`'s rationale, a `NeedEvidenceLink`'s confidence), so a path can be explained step by step and a relationship can be the subject of a finding or an attestation; **graph × time**, since every read works at any commit and a diff is a change to the graph; and **graph algorithms** (bridges, centrality, clusters), which run anywhere but mean something only on a graph. Time is the distinctive one: asking how a design evolved, in what order things were connected, by whom and why, needs every state of the graph with its authors and reasons.

**Where the sixteen went:**

| Idea | Went to |
|---|---|
| 1. Why is this here: the upstream chain from an item to the evidence, one reason per step, with breaks flagged | Whyfinder |
| 2. Weakest-link evidence: the lowest `NeedEvidenceLink` confidence each item or module depends on | Whyfinder |
| 3. Prerequisite order: cycles, objectives assessed before their prerequisites are taught, the longest chain | Lint |
| 4. Constructive alignment triangles: activity, item and formative use around each objective, with the missing side named | Lint |
| 5. Independent review: items attested only by their own author | Lint, with care (ADR-0021) |
| 6. Bloom's level along prerequisite edges | Lint |
| 7. What-if: every intelligence read on a branch compared with `main` | Ripple |
| 8. Trust decay: attestation staleness carried up to modules and the course | A proposed Design Graph lens; the viewer's attestation reads already exist |
| 9. Backward-design process mining from the commit graph | Process miner |
| 10. One record's decision timeline: every connection it had, when, by whom, with each message | Process miner |
| 11. Design-response analytics across administrations | Response tracker |
| 12. Single points of failure: objectives with one item, items whose retirement drops several | Structure analyzer |
| 13. Load-bearing objectives: the most central between needs and items | Structure analyzer |
| 14. Hidden modules: clusters of objectives compared with module boundaries | Structure analyzer |
| 15. Structural duplicates: items with nearly the same neighborhood | Structure analyzer |
| 16. Reuse across courses: objectives sharing a CASE identifier | Crosswalk |

**Notes on them:**

- **The Process miner is the research story.** Backward design (Wiggins and McTighe) predicts objectives, then assessments, then activities; the commit graph records the order things were actually created and connected. Measuring adherence to a process model is a learning-engineering question only a versioned graph of design decisions answers. It reads by stage and role, never by person (ADR-0021), and pseudonymous exports for a study (ADR-0031).
- **Structural duplicates cover part of the deferred redundancy detection.** The development plan deferred "a new item is redundant in the bank" because it needs text similarity, which is not structural (P4). Similarity of position in the graph is structural, so idea 15 honors P4.
- **Independent review sits near the non-aggregation line.** It is a pattern about records (an item's attestations), not a summary of a person; its design must keep it so.
- **Plugins cannot send graph queries.** ADR-0062 refuses a raw query route, so each idea is an intelligence read, if it passes the two-client test, or computed by a plugin from `GET /export`. Ideas 1 to 4, 7 and 11 share one shape (paths from one record to another through named relationships, with each step's fields), so a **generic path read**, declared as configuration the way slices are, would serve Whyfinder, Lint, Ripple and the Response tracker at once: a candidate ADR when the first of them is built. *Since 2026-11-30 that is ADR-0074, decided as paths in the request rather than declared, and built as `GET /intelligence/paths`; Lint's prerequisite rules use it.*
- **Traversal stays in the hub.** Moving these reads into the store as WOQL would make them faster and more expressive but TerminusDB-only, and the workspace hub's file-backed store (`docs/workspace-hub-plan.md` §10) would lose them. Hub code over documents works on any store; WOQL waits for scale to require it (SESSION.md What's Next item 4).

## How each tool exercises its capabilities

A tool with a repository of its own gets a paragraph: what it is, and which capabilities it shows (●) and uses (○); the rest is in its repository. The viewer and each proposed tool get a note behind every mark.

### CoQui

CoQui ([`mossglenn/coqui`](https://github.com/mossglenn/coqui)) is a review workspace for assessment items: subject-matter experts review an item part by part in rounds, each round on a branch of its own, and write as themselves. Its demo shows reads at a commit, branches, the one write path, identity on every write, authorization over a round's branch, findings and attestations on one part of an item, and coverage and alignment while authoring. It uses history, merge, batch writes, the typed client and the loopback boundary.

### Viewer

- ● **Read any record at a commit.** Every drawing is at a named commit, and exported figures carry it.
- ○ **Branches.** The branch picker; opens CoQui's round branch with the attestations lens.
- ● **History and changes since.** The History tab, the History page (a branch's commits by person and agent, since 2026-11-21), and 'then and now' from the changes read.
- ○ **Findings and notes, by fragment.** Notes and findings drawn as dashed annotations.
- ● **Attestations that go stale.** The attestations lens: Current, Stale, FragmentRemoved.
- ● **Coverage at any ref.** The Coverage View and the coverage lens.
- ● **Alignment.** The alignment lens.
- ● **Trace.** The Focus page and Narrative 1's ten-step Walkthrough.
- ○ **Impact.** 'Referenced by' in the detail panel.
- ● **Ordered module content.** First client of the module-content read.
- ● **Item statistics.** First client of the item-statistics read.
- ● **Export profiles and slices.** The Design Graph is derived from GET /export.
- ● **Outcome records at asOf.** 'Adequate when?' reads coverage at the dataset's asOf.
- ○ **Discovery and capabilities.** Derives the drawing from the schema as data.
- ● **Typed client.** The Next.js app reaches the hub only through @armatureproject/client.
- ○ **Loopback boundary.** In the compose file it reads the hub as `hub`, the name listed in `ARMATURE_ALLOWED_HOSTS`.

### Quiver

Quiver ([`mossglenn/quiver`](https://github.com/mossglenn/quiver)) is a local-first item manager on the designer's machine, working on a workspace kept by Armature Desktop's workspace hub (ADR-0065, ADR-0069), and the first client that must merge. Its demo shows branches (one per workspace), changes since a commit, the three-way merge, the one write path, batch writes with `If-Match` (a push), identity on every write, authorization at the push, export (a workspace is cloned from it) and the typed client. It uses reads at a commit, the event feed, findings, coverage, alignment, ordered module content, the shared vocabulary, agent provenance and the loopback boundary. What it asks of the desktop hub is `docs/workspace-hub-plan.md` §12.1.

### MCP server

The MCP server ([`mossglenn/armature-mcp`](https://github.com/mossglenn/armature-mcp)) lets an AI assistant ask a hub about a design through the intelligence reads, and, when writes are on, file notes and findings on a proposal branch as an agent acting for the person; its tools follow the capabilities `/discover` lists, so a missing capability is a missing tool. Its demo is the ICICLE demonstration (`docs/icicle-demo-script.md`). It shows reads at a commit, history, findings, coverage, alignment, trace, impact, discovery, the typed client, agent provenance, and the refusal of per-person aggregates (the hub refuses, not the prompt). It uses branches, the write path, batch writes with `If-Match`, identity, attestations (a person accepts a proposal), ordered module content, item statistics, export slices and authorization.

### Storyline bridge (proposed)

- ● **Read any record at a commit.** The design as it was at the commit stamped into the package.
- ○ **Branches.** Item records proposed from an inventory land on a branch for review.
- ● **History and changes since.** Each rebuild moves the attachment's revision in a commit that says why.
- ● **One write path with invariants.** Registers the attachments and ExternalRefs, and proposes items for quiz slides with no record.
- ○ **Batch writes with If-Match.** One publish is written as one batch.
- ○ **Identity on every write.** Writes as the designer who published.
- ● **Findings and notes, by fragment.** Interactions with no design record, and records with no interaction, become findings.
- ○ **Attestations that go stale.** SME sign-off on a build's hash needs attestations on a revision, which are not built yet (ADR-0028 compares fragments).
- ○ **Coverage at any ref.** Coverage of objectives by the items placed in the Storyline quiz.
- ● **Trace.** A result on an interaction traces to its item, objective and module: Narrative 1 for a Storyline course.
- ● **Impact.** An objective change reaches the Storyline Activity and flags the build as predating it.
- ○ **Ordered module content.** Places the Storyline Activity in its module.
- ● **Item statistics.** Item statistics from cmi.interactions or xAPI results, per mapped item.
- ● **External references.** Storyline interaction IDs recorded as ExternalRefs on items and their parts, captured after each publish.
- ● **Attachments.** The .story source and the published package, each hashed, with roles source and rendered.
- ○ **Export profiles and slices.** Reads items to emit Storyline's Excel question import, one way: fragmentId, assesses and identity are lost until the next publish maps them back.
- ● **Outcome records at asOf.** Results join through the asOf stamped into the package (ADR-0057).
- ● **Typed client.** Built on @armatureproject/client.

### DataShop bridge (proposed)

- ● **Read any record at a commit.** Exports the alignment at a named commit; the knowledge-component model is named after it.
- ○ **Branches.** Findings from a poor fit can be answered on a branch that revises the alignment.
- ○ **History and changes since.** Compares the fit of the alignment at two commits.
- ● **One write path with invariants.** Writes the dataset, its metrics and the ExternalRefs it reads back.
- ○ **Batch writes with If-Match.** One import is written as one batch.
- ● **Findings and notes, by fragment.** A learning curve that does not fall, or a fit worse than DataShop's baselines, becomes a finding on the objective.
- ○ **Attestations that go stale.** The alignment an SME affirmed is the model DataShop fits; a poor fit questions the affirmation.
- ● **Coverage at any ref.** Coverage counts the assesses links; this tests whether those links describe one skill per objective.
- ○ **Alignment.** Rests on the same assesses links as the alignment read.
- ● **Trace.** A flat curve on an objective traces back to its items and the module that declared it.
- ● **Item statistics.** Item statistics read back from DataShop, as metrics about the item (ADR-0058).
- ● **External references.** The DataShop dataset id and its problem names as ExternalRefs on the dataset and items.
- ● **Attachments.** The knowledge-component model file DataShop exports, referenced by hash. Learner data is never copied.
- ● **Export profiles and slices.** The pseudonymous slice at the delivered commit, posted to the DataShop dataset as an external analysis.
- ● **Outcome records at asOf.** A LearningDataset that names DataShop as its source, at the delivered asOf; metrics about items, objectives and the alignment's fit.
- ● **Typed client.** Built on @armatureproject/client.

### Q-matrix exporter (proposed)

- ● **Read any record at a commit.** Every matrix is the alignment at a named commit, and says which.
- ○ **History and changes since.** Two commits' matrices diffed show what an alignment change was.
- ○ **Attestations that go stale.** Can export only the alignments an SME affirmed.
- ○ **Coverage at any ref.** The same assesses links coverage counts.
- ● **Alignment.** Exports the assesses links the alignment read judges: items or fragments as rows, objectives as columns.
- ○ **External references.** Column ids can carry each objective's ExternalRefs, so a model is fit against a standard's ids.
- ● **Export profiles and slices.** A format plugin over GET /export at a ref; slices select the classes, the plugin shapes the matrix (P2).
- ● **Discovery and capabilities.** Reads /schema for which fields assess what, so a schema change cannot silently change the matrix.
- ● **Typed client.** Built on @armatureproject/client; the DataShop bridge uses it.

### Experiment bridge (proposed)

- ● **Read any record at a commit.** Each condition is delivered from its own commit, stamped as its asOf.
- ● **Branches.** A condition is a branch.
- ● **History and changes since.** The manipulation is the diff between the conditions' commits.
- ● **Three-way merge with conflicts.** Adopting the winning condition is a merge to main, with the result as the reason.
- ○ **One write path with invariants.** Records the experiment as a note linking its branches.
- ○ **Identity on every write.** Writes as the researcher who ran it.
- ● **Findings and notes, by fragment.** The hypothesis before delivery and the decision after, as notes on the experiment's branches.
- ○ **Attestations that go stale.** An SME signs off each condition before it is delivered.
- ● **Coverage at any ref.** Coverage per condition at its asOf, so a condition that drops an objective's items shows it.
- ○ **Trace.** A condition's result traces to what that condition changed.
- ○ **Impact.** What else the winning change touches, before it merges.
- ○ **Ordered module content.** A sequencing manipulation is two orderings of one module.
- ● **Item statistics.** Item statistics per condition.
- ● **External references.** UpGrade decision points or Terracotta treatments as ExternalRefs on the conditions' records.
- ○ **Export profiles and slices.** A pseudonymous slice per condition for the analysis.
- ● **Outcome records at asOf.** One dataset per condition, each at its own asOf.
- ● **Typed client.** Built on @armatureproject/client.

### Torus bridge (proposed)

- ● **Read any record at a commit.** A Torus course is linked to the design at a commit.
- ○ **Branches.** Objective changes made in Torus are proposed on a branch, never written to main.
- ● **History and changes since.** Each Torus publication moves the stamped commit, with what changed.
- ○ **Three-way merge with conflicts.** Torus edits and Armature edits meet in a merge.
- ● **One write path with invariants.** Writes objectives and activities with ExternalRefs to their Torus counterparts.
- ● **Batch writes with If-Match.** A course sync is one batch with If-Match.
- ○ **Identity on every write.** Writes as the designer who ran the sync.
- ● **Findings and notes, by fragment.** Objectives in Torus with no design record, and the reverse, become findings.
- ○ **Attestations that go stale.** SME sign-off on objectives Torus imported.
- ● **Coverage at any ref.** Torus's objective-to-activity links checked against the design's coverage.
- ○ **Alignment.** The alignment read judges the objectives Torus attached.
- ● **Trace.** Torus results trace past each objective to the needs and evidence behind it, which Torus does not hold.
- ● **Impact.** A changed objective lists the Torus pages and activities to revisit.
- ● **Ordered module content.** Torus's page order compared with the module's ordered content.
- ○ **Item statistics.** Through the DataShop bridge.
- ● **External references.** Torus objective, page and activity ids as ExternalRefs.
- ○ **Attachments.** A Torus publication referenced as a revision.
- ○ **Export profiles and slices.** Reads the design at a ref to compare with the course.
- ○ **Outcome records at asOf.** Through the DataShop bridge.
- ● **Typed client.** Built on @armatureproject/client.

### A4L bridge

The A4L bridge ([`mossglenn/armature-a4l`](https://github.com/mossglenn/armature-a4l)) joins a design kept in a hub to A4L, Georgia Tech's learning data architecture: the design at a commit goes out as a manifest A4L's analyses join to their events, and aggregate results come back as a dataset, metrics and findings at the commit a cohort met. Its demo shows reads at a commit, history (one measure compared across two commits), the one write path, findings, external references (the identifiers A4L sees), attachments (the manifest and results, by hash) and outcome records at `asOf`, with the typed client. It uses branches, batch writes, identity, alignment, ordered module content, item statistics, the pseudonymous export and discovery.

### Ledger

Ledger ([`mossglenn/armature-ledger`](https://github.com/mossglenn/armature-ledger)) is a decision tracker after the LEED tracker: design decisions kept as records in a log, linked to the records they are about, revisited when there is a reason to look again, and imported from or exported to a team's spreadsheet. Its marks assume ADR-0093's `DecisionLog` and `DesignDecision` classes, which are proposed and not built. It shows reads at a commit (the log as it stood), history (what is due for a revisit), the one write path, batch writes, attestations (a person's yes to a proposed decision), external references and attachments (an import), and the typed client. It uses branches, the event feed, merge, merge requests, identity, findings, impact, paths, outcome records, agent provenance and the refusal of per-person aggregates.

### Formalizer (proposed)

- ○ **Read any record at a commit.** Reads the rationale fields at a commit.
- ○ **History and changes since.** When each rationale was written.
- ○ **One write path with invariants.** Proposals land as notes on a branch, never as schema.
- ● **Findings and notes, by fragment.** Notes and finding text are the corpus.
- ○ **Attestations that go stale.** A person endorses a proposal before anyone acts on it.
- ● **Export profiles and slices.** A pseudonymous slice of rationale text.
- ● **Discovery and capabilities.** Reads /schema to find which fields are still free text.
- ● **Agent provenance.** Proposals are the agent's; acceptance is a person's.
- ● **No per-person aggregates.** Clusters by process, never by author.

### Ripple (proposed)

- ● **Read any record at a commit.** Before and after, at two commits.
- ● **Branches.** The edit is made on a branch.
- ○ **History and changes since.** The diff of the change.
- ○ **Three-way merge with conflicts.** Merges once the review findings close.
- ● **One write path with invariants.** The edit itself.
- ● **Findings and notes, by fragment.** Each affected record gets a finding to review.
- ● **Attestations that go stale.** Attestations on the touched parts turn Stale.
- ● **Coverage at any ref.** Every intelligence read compared between the branch and `main`, coverage first: which objectives drop below FullyAssessed.
- ● **Alignment.** A verb change opens Bloom gaps.
- ○ **Trace.** Follows the change on to activities and metrics.
- ● **Impact.** Everything that references the edited objective.
- ○ **Ordered module content.** An activity that loses its only target, or moves out of teaching order.
- ○ **Typed client.** Built on the client package.

### Lint

Lint ([`mossglenn/armature-lint`](https://github.com/mossglenn/armature-lint)) runs soft design rules over the graph at a commit, among them the graph patterns of § Graph-native intelligence (alignment triangles, prerequisite order, Bloom's level along prerequisite edges, independent review). It follows the event feed and posts check runs whose verdicts a push or a merge can require (ADR-0070), and a person keeps a violation as a finding. It shows branches, reacting to changes, findings, coverage, alignment, paths (its prerequisite rules read the path read, ADR-0074), ordered module content and the typed client. It uses reads at a commit, merge, batch writes, identity, attestations, external references (on the findings it keeps), export, discovery, the refusal of per-person aggregates and authorization.

### Drift (proposed)

- ● **Read any record at a commit.** The design as it was at the package's asOf.
- ● **History and changes since.** What the design changed after delivery.
- ○ **Reacting to changes.** Re-checks when the design moves after a delivery.
- ● **Findings and notes, by fragment.** Each divergence recorded as a finding.
- ○ **Impact.** Which records a divergence touches.
- ● **External references.** QTI and LMS ids join delivered items to records.
- ● **Attachments.** The delivered package as a hashed, revision-addressed attachment. This is the client the deferred endpoints wait for.
- ○ **Export profiles and slices.** Compares against an export at asOf.
- ● **Outcome records at asOf.** The asOf stamped in the package (ADR-0057) is the join.

### Crosswalk (proposed)

- ○ **Read any record at a commit.** Reads objectives at a ref.
- ○ **Branches.** Mappings proposed on a branch.
- ● **One write path with invariants.** Writes ExternalRefs onto objectives.
- ● **Attestations that go stale.** An SME affirms each mapping, the curriculum mapper's use in ADR-0028.
- ● **Coverage at any ref.** The evidence table: which standards have assessed objectives.
- ○ **Trace.** From a standard down to items and metrics.
- ● **External references.** CASE identifiers on objectives.
- ○ **Export profiles and slices.** The institutional profile for an accreditor.
- ○ **Outcome records at asOf.** Results as evidence per standard.
- Reuse across courses (2026-10-28): objectives in other courses or stores carrying the same CASE identifier, and how each is assessed there.
- Plan and ADR (2026-11-12): `docs/crosswalk-plan.md`; ADR-0071 (accepted 2026-12-11, not built) has it write `ExternalTarget` and `TargetAlignment` records rather than ExternalRefs, making trace from a standard possible. The cells above are unchanged until the ADR is built.

### Whyfinder (proposed)

- ● **Read any record at a commit.** Answers at the commit the course was built from.
- ○ **Findings and notes, by fragment.** Shows the notes on the record.
- ○ **Attestations that go stale.** 'Affirmed by an expert as of commit X.'
- ● **Trace.** Activity to objective to need to evidence.
- ○ **Ordered module content.** Places the activity in its module.
- ● **External references.** A course page URL resolves to its record through an ExternalRef.
- ● **Typed client.** A read-only browser extension on the client.
- The chain of reasons (2026-10-28): each step's rationale, role or confidence, with breaks flagged (an objective with no need, a need with no evidence), and the weakest evidence the record depends on.

### Projection (proposed)

- ● **Read any record at a commit.** Each document names its commit.
- ○ **History and changes since.** Regenerated after a merge, with what changed.
- ○ **Reacting to changes.** Regenerates after a merge, found by polling.
- ○ **Attestations that go stale.** The SME packet lists what is affirmed and what is stale.
- ○ **Coverage at any ref.** Coverage figures in the faculty summary.
- ● **Trace.** The faculty summary walks need to objective to evidence.
- ● **Ordered module content.** Sequenced module content is the document's spine.
- ○ **External references.** The accreditor's standard ids.
- ● **Export profiles and slices.** Slices and profiles per audience.

### Process miner (proposed)

- ● **Read any record at a commit.** The graph rebuilt at every commit of a branch.
- ○ **Branches.** Process compared across branches and rounds.
- ● **History and changes since.** The commit log is the data: what was created and connected, in what order, with each message.
- ○ **Three-way merge with conflicts.** Merges as events in the process.
- ○ **Identity on every write.** Every commit has an author, read by role.
- ○ **Findings and notes, by fragment.** Notes and findings as process events.
- ○ **Attestations that go stale.** Review as a stage of the process.
- ● **Export profiles and slices.** A pseudonymous export for a study (ADR-0031).
- ○ **Typed client.** Built on the client package.
- ● **No per-person aggregates.** Patterns by stage and role, never by designer (ADR-0021).
- Also one record's decision timeline: every connection it had, when, by whom and why.

### Response tracker (proposed)

- ● **Read any record at a commit.** The design at each administration's asOf.
- ● **History and changes since.** What changed between one administration and the next.
- ○ **Reacting to changes.** Runs again when a new administration's results arrive.
- ○ **Findings and notes, by fragment.** Findings Addressed as the design's response.
- ○ **Coverage at any ref.** Coverage at each asOf and now.
- ○ **Trace.** From a metric to its item, objective and module.
- ● **Item statistics.** Each item's results across administrations.
- ● **Outcome records at asOf.** Narrative 1 generalized to every administration.
- ○ **Typed client.** Built on the client package.

### Structure analyzer (proposed)

- ○ **Read any record at a commit.** Analyzes the graph at a ref.
- ○ **Findings and notes, by fragment.** A proposal it makes (merge duplicates, regroup modules) becomes a finding a person keeps.
- ● **Coverage at any ref.** Single points of failure: objectives covered by exactly one item.
- ○ **Alignment.** The `assesses` edges the algorithms run over.
- ○ **Trace.** Paths from needs to items, for centrality.
- ● **Impact.** Which objectives an item's retirement would drop; the load-bearing objectives where a change costs most.
- ○ **Ordered module content.** Module boundaries, against the clusters it finds.
- ● **Export profiles and slices.** Reads the whole graph at a commit in one request.
- ○ **Typed client.** Built on the client package.
- Also structural duplicates (items with nearly the same neighborhood) and hidden modules (clusters across module boundaries).
