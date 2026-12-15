# Demo coverage

**Date:** 2026-10-27, graph-native tools added 2026-10-28, Quiver's status 2026-10-30, authorization recounted 2026-11-01 (push built), Ledger and the totals recounted 2026-11-12, reacting to changes built in the hub 2026-11-15 (no cell changed), the shared vocabulary's row added 2026-11-19, Quiver resumed 2026-11-20 (from its handoff; no mark changed), the A4L bridge added 2026-11-22 (its plan accepted; the totals recounted), Lint's L2 built 2026-11-25 (no mark changed; its dots not yet counted as built), the desktop app's Tools list built 2026-11-26 (no mark changed), the MCP server and Lint counted as built and the path read's row added 2026-12-01 (their cells checked against their repositories; the totals recounted), Ledger's rows, cells and section redrawn 2026-12-15 on its rewritten plan and ADR-0093 (ten cells changed; the totals recounted) · **Status:** Working document. It places the built, planned and proposed client tools against the hub's capabilities, so that the next demo tool is chosen for what no demo shows yet. Read against `docs/development-plan.md` and `.claude/SESSION.md` as of 2026-10-26; update it when a tool changes status or the hub gains a capability.

**How to read it.** Capabilities run down the side and tools across the top, grouped by who is in the loop (interactive, agent, batch, gate; § Kinds of plugin). ● means the tool's demo *shows* the capability; ○ means the tool *uses* it without making it the point. Each row gets the hub's own coverage verdict (ADR-0029's default thresholds), counting only ● for the tools in scope: Uncovered is 0, Partially is 1, Fully is 2 to 4, Over is 5 or more. Three verdict columns give the three scopes: built tools only, built and planned, and everything including the proposed tools. *Partial* marks a hub capability that is not finished.

An interactive version of the matrix as of 2026-10-27 (before the three graph-native tools), with a note behind every dot, is a private claude.ai artifact: https://claude.ai/artifact/AYoCccDJUpozFWQakMasNi

Abbreviations: ADR (Architecture Decision Record), MCP (Model Context Protocol), SCORM (Sharable Content Object Reference Model), XLIFF (XML Localization Interchange File Format), SME (subject-matter expert), LMS (learning management system), QTI (Question and Test Interoperability), CASE (Competencies and Academic Standards Exchange).

## The tools

| Tool | Status | What it is |
|---|---|---|
| CoQui | Built | SME review of assessment items in rounds |
| Viewer | Built | The Coverage View and the Design Graph |
| Quiver | Built (paused 2026-10-30; resumed 2026-11-17 as the workspace hub's first real test, ADR-0065, on Armature Desktop 0.2.0 since 2026-11-20) | Local-first item manager, and the first client that must merge |
| MCP server | Built: reads and proposals (M1 and M4, 2026-11-21; `mossglenn/armature-mcp`); export, resources and prompts planned | Any agent asks design questions through the intelligence reads |
| Storyline bridge | Proposed | Stamps published Storyline packages and joins their results to the graph |
| DataShop bridge | Proposed | Tests the design's alignment against learner data as a DataShop knowledge-component model |
| Q-matrix exporter | Proposed | The alignment at a commit as a Q-matrix for DataShop, knowledge tracing, IRT and diagnosis models |
| Experiment bridge | Proposed | Conditions as branches, delivered through UpGrade or Terracotta, with results per condition |
| Torus bridge | Proposed | Objectives and activities linked with OLI Torus; results arrive through DataShop |
| A4L bridge | Proposed; plan accepted 2026-11-22 (`docs/a4l-bridge-plan.md`; `mossglenn/armature-a4l`), nothing built | The design at a commit as a manifest A4L, Georgia Tech's learning data architecture, joins to its events; its aggregate results back as metrics and findings at the commit a cohort met |
| Ledger | Proposed (`docs/ledger-plan.md`, draft 2026-11-12, rewritten 2026-12-15; its record is ADR-0093, proposed) | A decision tracker after the LEED tracker: design decisions recorded in a log as they are made, brought back in revisiting rounds when there is a reason to look again, shown as the tracker's table, and imported from or exported to a team's spreadsheet |
| Formalizer | Proposed | Proposes structure from the free-text rationale it finds |
| Ripple | Proposed | Edit on a branch, see everything the change touches, every intelligence read compared with `main` |
| Lint | Built, not yet released: its rule engine and command line (L1, 2026-11-22) and its check runs, `watch` beside a desktop hub and `serve` beside a remote (L2, 2026-11-25; `mossglenn/armature-lint`), `watch` started by the desktop app's Tools list (P1, 2026-11-26, in this repository); keeping a hit as a finding, a dismissal quieting it, and requirements written and read from the command line (L3, 2026-11-30); the prerequisite rules over the path read (2026-11-30); counted as built since 2026-12-01 | Soft design rules, run before and after a merge, including graph patterns: alignment triangles and prerequisite order |
| Drift | Proposed | The delivered course compared with the design it came from |
| Crosswalk | Proposed | Objectives mapped to a standards framework, affirmed by an SME, and where else each standard is taught |
| Whyfinder | Proposed | Why is this here, answered on the live course page as a chain of reasons with its weakest evidence |
| Projection | Proposed | One graph, one document per audience |
| Process miner | Proposed | The commit graph read as a record of design process: did the team design backward? |
| Response tracker | Proposed | What the design changed after each administration's results, and whether the next results moved |
| Structure analyzer | Proposed | Graph algorithms over the design: single points of failure, load-bearing objectives, hidden modules, structural duplicates |

The viewer is counted as a tool because the Coverage View and the Design Graph are clients of the hub like any plugin. Quiver's cells come from its plan and, since it was built (2026-10-26 to 28), its code as Armature's documents describe them (`mossglenn/quiver`, `docs/plan.md` there); check them against that repository. The MCP server's and Lint's cells were checked against their code on 2026-12-01 (`mossglenn/armature-mcp` at `954356c`, `mossglenn/armature-lint` at `330e3a2`), and their columns counted as built from then: every ● of either is built, and the one ○ not yet built is the MCP server's export (its M2).

## Kinds of plugin (2026-10-28)

No single division of plugins holds: designer against administrator, or who installs a plugin, each break on a counterexample (a designer wants a linter for their own way of working; any designer could host CoQui for their SMEs). Four separate dimensions do hold, and a plugin has a value on each:

1. **Who is in the loop**, which is when it acts. *Interactive*: a person works in it. *Agent*: an AI acting as a `User`. *Batch*: run on demand or on a schedule. *Gate*: checks a change before it lands. The matrix's columns are grouped by this dimension, since a demo set is best with one of each; as first written no gate was built or planned. *Since 2026-12-01 Lint, a gate, is counted as built, and each kind has a built tool.*
2. **Acts as whom.** The person using it; a service or agent `User`; or nobody, because it only reads.
3. **Where it runs.** The designer's machine, beside the hub on its server's network, or anywhere. This mostly follows from dimension 2 and the hub's identity system rather than from the plugin: under the `header` resolver the hub trusts its caller, so it is reachable only from its own server or network (`deployment.md`, "A client on the same server"), and a client elsewhere reaches a hub published under the `oidc` resolver, specified in ADR-0067 (accepted 2026-10-30; the resolver and the hub's public name beside the viewer built 2026-11-05, `deployment.md`, "An instance under `oidc`"), which also decides the reads question: under `oidc` every request needs a token, `/discover` excepted. A tool on a person's machine is planned to talk to a workspace hub there instead (ADR-0065, accepted 2026-10-30). The link between a plugin and a hub is a credential, not an installation: with OIDC, any designer can host CoQui on a Droplet for their SMEs.
4. **Whose rules configure it.** Personal, team or project, or institutional. Only Lint has configuration that matters so far, and it could be any of the three; where a rule set lives (in the plugin, or as records in the graph, versioned and inspectable like everything else) is Lint's question until a second configurable tool exists.

**A gate had no mechanism in the hub until 2026-11-15.** `/api/v1` had no events, no webhooks and no checks the merge route calls, so a gate either polled (`GET /branches/:name/changes?since=`) or ran inside the client before it acted, as Quiver planned to. An administrator "installing a linter" as policy needs merge-time checks the hub runs, close to Quiver's first ask (the merge route running the invariants engine over the merged state), which already passes the two-client test. The matrix carries this as **Reacting to changes**, marked *Partial* until 2026-11-15. ADR-0070, accepted 2026-11-12, gives it one, built on the hub's side whole by 2026-11-15: a feed of changes a tool pulls (`GET /events`), check runs a tool posts about a commit, requirements on `main` the merge route enforces with overrides and a record in the merge commit, and on a workspace hub the same gate at the push, by the owner's `checks.json`. The hub runs no rule and calls no tool. What is left is outside the hub. The desktop app's editor for personal requirements and its showing of verdicts were built the same night (released in the app's 0.1.3 on 2026-11-16); a tool that posts a verdict is not built. Lint's rule engine and command line came first (its step L1, 2026-11-22, `mossglenn/armature-lint`), and post nothing yet (`docs/lint-plan.md`). *Since 2026-11-25 Lint is that tool (its step L2): it follows the feed, posts a check run for each head, and its runs gate a push and a merge; the row counts it as built since 2026-12-01.*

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
| A4L bridge | Batch | The person running it | The person's machine, through a workspace hub, or as the CLI against any hub (its plan's §12) |
| Ledger | Interactive (recording, revisiting rounds); batch (import, export) | The person recording, revisiting or importing; an agent `User` for decisions an assistant proposes through the MCP server, each waiting for a person's yes | The designer's machine (through a workspace hub, ADR-0065, accepted 2026-10-30) |
| Drift | Batch | A service `User` | Beside the hub |
| Projection | Batch | Nobody | Anywhere the export reaches |
| Process miner | Batch | Nobody | A study's machine, over a pseudonymous export |
| Response tracker | Batch | Nobody | Beside the hub |
| Structure analyzer | Batch | Nobody; a person keeps its proposals as findings | Anywhere the export reaches |
| Lint | Gate | Nobody when it lints; the agent its requirements name when it posts a run beside a remote; a person keeps a violation as a finding | The designer's machine before a push (`watch` beside a workspace hub, started by the desktop app's Tools list); beside a remote as policy (`serve`, since 2026-11-25) |

## The matrix

| Capability | Built | + Planned | All | CoQui | Viewer | Quiver | Ripple | Crosswalk | Whyfinder | MCP server | Formalizer | Storyline bridge | DataShop bridge | Q-matrix exporter | Experiment bridge | Torus bridge | A4L bridge | Ledger | Drift | Projection | Process miner | Response tracker | Structure analyzer | Lint |
|---|---|---|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| *In the loop* |  |  |  | *Interactive* |  |  |  |  |  | *Agent* |  | *Batch* |  |  |  |  |  |  |  |  |  |  |  | *Gate* |
| **Version control** | | | | | | | | | | | | | | | | |  | | | | | | | |
| Read any record at a commit<br>`?ref= on every read` | Fully 3 | Fully 3 | Over 16 | ● | ● | ○ | ● | ○ | ● | ● | ○ | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ○ | ○ |
| Branches<br>`POST /branches` | Fully 3 | Fully 3 | Over 5 | ● | ○ | ● | ● | ○ |  | ○ |  | ○ | ○ |  | ● | ○ | ○ | ○ |  |  | ○ |  |  | ● |
| History and changes since<br>`history · changes?since=` | Fully 3 | Fully 3 | Over 11 | ○ | ● | ● | ○ |  |  | ● | ○ | ● | ○ | ○ | ● | ● | ● | ● | ● | ○ | ● | ● |  |  |
| Reacting to changes<br>`GET /events · check runs · required checks gate a merge or a push` | Partially 1 | Partially 1 | Partially 1 |  |  | ○ |  |  |  |  |  |  |  |  |  |  |  | ○ | ○ | ○ |  | ○ |  | ● |
| Three-way merge with conflicts *(Partial)*<br>`merge route · policy open (§6)` | Partially 1 | Partially 1 | Fully 2 | ○ |  | ● | ○ |  |  |  |  |  |  |  | ● | ○ |  | ○ |  |  | ○ |  |  | ○ |
| Merge requests and linked workspaces<br>`/merge-requests · /workspaces · ADR-0072, built 2026-11-20` | Uncovered 0 | Uncovered 0 | Uncovered 0 |  |  |  |  |  |  |  |  |  |  |  |  |  |  | ○ |  |  |  |  |  |  |
| **Writes** | | | | | | | | | | | | | | | | |  | | | | | | | |
| One write path with invariants<br>`generic writes · ADR-0024` | Fully 2 | Fully 2 | Over 9 | ● |  | ● | ● | ● |  | ○ | ○ | ● | ● |  | ○ | ● | ● | ● |  |  |  |  |  |  |
| Batch writes with If-Match<br>`batch · optimistic concurrency` | Partially 1 | Partially 1 | Fully 3 | ○ |  | ● |  |  |  | ○ |  | ○ | ○ |  |  | ● | ○ | ● |  |  |  |  |  | ○ |
| Identity on every write *(Partial)*<br>`Armature-User · Armature-Agent · the oidc resolver built 2026-11-05, not yet published; ADR-0067` | Fully 2 | Fully 2 | Fully 2 | ● |  | ● |  |  |  | ○ |  | ○ |  |  | ○ | ○ | ○ | ○ |  |  | ○ |  |  | ○ |
| **Review** | | | | | | | | | | | | | | | | |  | | | | | | | |
| Findings and notes, by fragment<br>`ADR-0020 · ADR-0023` | Fully 3 | Fully 3 | Over 11 | ● | ○ | ○ | ● |  | ○ | ● | ● | ● | ● |  | ● | ● | ● | ○ | ● |  | ○ | ○ | ○ | ● |
| Attestations that go stale<br>`ADR-0028` | Fully 2 | Fully 2 | Over 5 | ● | ● |  | ● | ● | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ |  | ● |  | ○ | ○ |  |  | ○ |
| **Design intelligence** | | | | | | | | | | | | | | | | |  | | | | | | | |
| Coverage at any ref<br>`/intelligence/coverage · ADR-0029` | Fully 4 | Fully 4 | Over 10 | ● | ● | ○ | ● | ● |  | ● |  | ○ | ● | ○ | ● | ● |  |  |  | ○ |  | ○ | ● | ● |
| Alignment<br>`/intelligence/alignment` | Fully 4 | Fully 4 | Over 6 | ● | ● | ○ | ● |  |  | ● |  |  | ○ | ● |  | ○ | ○ |  |  |  |  |  | ○ | ● |
| Trace<br>`/intelligence/trace` | Fully 2 | Fully 2 | Over 7 |  | ● |  | ○ | ○ | ● | ● |  | ● | ● |  | ○ | ● |  |  |  | ● |  | ○ | ○ |  |
| Impact<br>`/intelligence/impact` | Partially 1 | Partially 1 | Over 5 |  | ○ |  | ● |  |  | ● |  | ● |  |  | ○ | ● |  | ○ | ○ |  |  |  | ● |  |
| Paths<br>`/intelligence/paths · ADR-0074, built 2026-11-30` | Partially 1 | Partially 1 | Partially 1 |  |  |  |  |  |  |  |  |  |  |  |  |  |  | ○ |  |  |  |  |  | ● |
| Ordered module content<br>`/intelligence/module-content · ADR-0005` | Fully 2 | Fully 2 | Fully 4 |  | ● | ○ | ○ |  | ○ | ○ |  | ○ |  |  | ○ | ● | ○ |  |  | ● |  |  | ○ | ● |
| Item statistics<br>`/intelligence/item-statistics · ADR-0058` | Partially 1 | Partially 1 | Over 5 |  | ● |  |  |  |  | ○ |  | ● | ● |  | ● | ○ | ○ |  |  |  |  | ● |  |  |
| **Ecosystem** | | | | | | | | | | | | | | | | |  | | | | | | | |
| External references<br>`ExternalRef · ADR-0030` | Uncovered 0 | Uncovered 0 | Over 9 |  |  |  |  | ● | ● |  |  | ● | ● | ○ | ● | ● | ● | ● | ● | ○ |  |  |  | ○ |
| Attachments *(Partial)*<br>`tool-managed only · hub endpoints deferred` | Uncovered 0 | Uncovered 0 | Over 5 |  |  |  |  |  |  |  |  | ● | ● |  |  | ○ | ● | ● | ● |  |  |  |  |  |
| Export profiles and slices<br>`GET /export · ADR-0031` | Fully 2 | Fully 2 | Over 8 |  | ● | ● |  | ○ |  | ○ | ● | ○ | ● | ● | ○ | ○ | ○ |  | ○ | ● | ● |  | ● | ○ |
| Outcome records at asOf<br>`datasets, metrics · ADR-0057, ADR-0063` | Partially 1 | Partially 1 | Over 7 |  | ● |  |  | ○ |  |  |  | ● | ● |  | ● | ○ | ● | ○ | ● |  |  | ● |  |  |
| **Toolkit and guards** | | | | | | | | | | | | | | | | |  | | | | | | | |
| Discovery and capabilities<br>`/discover · ADR-0059` | Partially 1 | Partially 1 | Fully 3 |  | ○ |  |  |  |  | ● | ● |  |  | ● |  |  | ○ |  |  |  |  |  |  | ○ |
| Typed client<br>`@armature/client` | Fully 4 | Fully 4 | Over 12 | ○ | ● | ● | ○ |  | ● | ● |  | ● | ● | ● | ● | ● | ● | ● |  |  | ○ | ○ | ○ | ● |
| Shared vocabulary<br>`@armature/vocabulary · ADR-0073, built 2026-11-19` | Uncovered 0 | Uncovered 0 | Uncovered 0 |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Agent provenance<br>`agent User · Armature-On-Behalf-Of · endorsements` | Partially 1 | Partially 1 | Fully 2 |  |  | ○ |  |  |  | ● | ● |  |  |  |  |  |  | ○ |  |  |  |  |  |  |
| No per-person aggregates<br>`person_filter_refused · ADR-0021` | Partially 1 | Partially 1 | Fully 3 |  |  |  |  |  |  | ● | ● |  |  |  |  |  |  | ○ |  |  | ● |  |  | ○ |
| Loopback boundary<br>`host_not_allowed · origin_not_allowed · ADR-0067 decision 7, built 2026-10-30` | Uncovered 0 | Uncovered 0 | Uncovered 0 | ○ | ○ | ○ |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Authorization<br>`Grant · 403 forbidden · ADR-0068, built 2026-11-01` | Fully 2 | Fully 2 | Fully 2 | ● |  | ● |  |  |  | ○ |  |  |  |  |  |  |  |  |  |  |  |  |  | ○ |

Totals over 29 capabilities (Quiver counted as built since 2026-10-30, the MCP server and Lint since 2026-12-01, so no planned tool remains and the first two scopes agree): built tools, Uncovered 5, Partially 10, Fully 14, Over 0; built and planned, the same; everything, Uncovered 3, Partially 2, Fully 8, Over 16. *Recounted 2026-12-15 from the rows, after Ledger's column was redrawn on its rewritten plan (`docs/ledger-plan.md`) and ADR-0093, which is proposed. Ten of its cells changed and only the third scope moved, since Ledger is not built: reading at a commit is now ● (the log as it stood at any commit); findings and notes went from ● to ○, since a decision is its own record and no longer a note; trace lost its mark, since a decision appears in no trace until that read's lists change; reacting to changes went from ● to ○, since what is due for a revisit is a read and the event feed only hastens it, which took that row from Fully 2 to Partially 1; branches went from ● to ○, since a decision lands on the person's workspace as any write does; and merge requests, impact, paths, outcome records and agent provenance gained a ○ each.* *Recounted 2026-12-01 from the rows. Counting the MCP server and Lint took five capabilities out of Uncovered for the built tools (reacting to changes, impact, discovery and capabilities, agent provenance, no per-person aggregates) and raised trace, ordered module content and findings to Fully. Three cells changed on the evidence of their code: the MCP server's finding is ● (the ICICLE demonstration's fourth beat files one), Lint's merge is ○ (it never merges; its verdict gates one, which is the reacting row), and Lint's impact mark is gone (it finds orphans over the export, not through the impact read); Lint's ○ marks on batch writes, identity, external references, export and authorization were added. Before it, as of 2026-11-22: built Uncovered 10, Partially 7, Fully 11; everything Uncovered 3, Fully 9, Over 16 (the A4L bridge moved attachments from Fully to Over).* *The twenty-ninth is the path read (ADR-0074, built 2026-11-30), with Lint's prerequisite rules its one user; a proposed tool gets a mark there when its plan says it reads paths.* *The twenty-eighth is merge requests and linked workspaces (ADR-0072, 2026-11-20): the desktop app shows both and is no column here, and no demo tool does yet, so its row is empty until Quiver's strip shows a request's health or CoQui opens one for a round.* *The twenty-seventh is the shared vocabulary (2026-11-19), a package of the toolkit and not a capability of the hub; no tool uses it yet, so its row is empty until Quiver, CoQui or the desktop app takes its words from it.* *Recounted 2026-11-12 from the rows, with Ledger's revisit queue and reaffirmations (`docs/ledger-plan.md`): before that change the line already disagreed with the rows, reading Partially 8, Fully 10 for the first two scopes (the rows gave 7 and 11) and Partially 2, Fully 9, Over 14 for everything (the rows gave 1, 10 and 14).*

## Gaps, and which proposed tool closes them

With the built and planned tools, 5 capabilities have no demo that shows them (10 before the MCP server and Lint were counted, 2026-12-01): merge requests and linked workspaces, which the desktop app shows and no tool here does yet; external references and attachments, which several proposed bridges would show (Lint writes an external reference on every finding it keeps, as a use, not the point); the loopback boundary, which no proposed tool shows either (every tool that calls a hub by name only uses it); and the shared vocabulary, which no tool, built or proposed, uses yet.

| Proposed tool | Gaps closed | Which |
|---|:-:|---|
| Storyline bridge | 2 | External references; Attachments |
| DataShop bridge | 2 | External references; Attachments |
| A4L bridge | 2 | External references; Attachments |
| Ledger | 2 | External references; Attachments |
| Drift | 2 | External references; Attachments |
| Torus bridge | 1 | External references |
| Experiment bridge | 1 | External references |
| Crosswalk | 1 | External references |
| Whyfinder | 1 | External references |
| Ripple, Formalizer, Q-matrix exporter, Projection, Process miner, Response tracker, Structure analyzer | 0 | none; what they would have closed (impact, discovery, agent provenance, no per-person aggregates, reacting to changes) the MCP server and Lint now show |

## Notes and corrections (2026-10-27)

- **A separate review plugin was dropped.** CoQui already writes fragment-level attestations and the viewer shows them going Stale, so it would show nothing new.
- **Ripple is mostly interface.** Its traversal is the impact read, built in Phase 4; its demo value is pairing that read with a branch and attestation staleness.
- **The MCP server wraps reads, not a query language.** ADR-0062 rules out a raw query route, so each MCP tool maps to an intelligence read, a list filter or a declared slice.
- **Lint is soft rules beside the invariants engine.** Run after a merge, it also covers what the merge route skips (Quiver's scenarios 7 and 8, SESSION.md What's Next item 12), and could use the engine's pure part that Quiver and CoQui both want as a package.
- **A Storyline bridge comes before Drift.** Drift's hard part is the publish-time mapping from interactions to items, which the bridge builds; with it, Drift is a view over the bridge's records. The bridge reads only what Storyline exports (the published SCORM or xAPI package, the translation XLIFF, the Excel question import), never the `.story` file itself: that format is undocumented and changes between versions.
- **The DataShop bridge makes alignment testable.** DataShop fits competing knowledge-component models against learner data; exporting the design's `assesses` links as one turns the alignment into a hypothesis with a score. It is the evidence ADR-0043's candidate (alignment models scored against datasets) needs. Only aggregates cross into the graph: curves and fit, never student-step records (ADR-0058).
- **An experiment needs no new type yet.** A note links its condition branches until UpGrade and Terracotta show what an experiment record should hold (P9). Together they pass the two-client test.
- **The Q-matrix exporter is the shared piece.** DataShop, knowledge tracing, IRT (item response theory) and diagnosis models all take one, so the DataShop bridge builds on it. The format lives in the plugin, not in `slices.json` (P2).
- **Torus is the likeliest pilot.** It already ties objectives to activities and feeds DataShop, so Torus to DataShop to Armature closes Narrative 1 with no new instrumentation. Armature adds what Torus does not hold: needs, evidence, rationale and history.
- **Five proposals share one delivery stamp.** The Storyline, DataShop and experiment bridges, Drift and an LRS (learning record store) listener each need the delivered thing to carry the design commit and record ids, and a mapping reported back as `ExternalRef`s. ADR-0057 holds the `asOf` half; the rest is worth one ADR before a second bridge invents its own.
- **Outcome records have no writing client.** Only the seed writes datasets and metrics; the Storyline bridge, the DataShop bridge, Drift, or a Canvas importer reading results for Quiver's text2qti exports, would be the first.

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
- **Plugins cannot send graph queries.** ADR-0062 refuses a raw query route, so each idea is an intelligence read, if it passes the two-client test, or computed by a plugin from `GET /export`. Ideas 1 to 4, 7 and 11 share one shape (paths from one record to another through named relationships, with each step's fields), so a **generic path read**, declared as configuration the way slices are, would serve Whyfinder, Lint, Ripple and the Response tracker at once: a candidate ADR when the first of them is built. *Since 2026-11-30 that is ADR-0074, decided as paths in the request rather than declared, and built as `GET /intelligence/paths`; Lint's prerequisite rules are its first users.*
- **Traversal stays in the hub.** Moving these reads into the store as WOQL would make them faster and more expressive but TerminusDB-only, and the workspace hub's file-backed store (`docs/workspace-hub-plan.md` §10) would lose them. Hub code over documents works on any store; WOQL waits for scale to require it (SESSION.md What's Next item 4).

## How each tool exercises its capabilities

### CoQui (built)

- ● **Read any record at a commit.** Imports items at a commit and names the commit it reviewed.
- ● **Branches.** One branch per review round, `coqui-<roundId>`.
- ○ **History and changes since.** Item history for reviewers.
- ○ **Three-way merge with conflicts.** Merges a round back. Its first real conflict report is still evidence to come.
- ● **One write path with invariants.** Replaces items by the id CoQui supplies.
- ○ **Batch writes with If-Match.** Its outbox drains queued writes when the hub is reachable.
- ● **Identity on every write.** Writes as the reviewer through Armature-User.
- ● **Authorization.** The round coordinator creates `coqui-<roundId>` and so owns it, grants each reviewer `Maintainer` on it, and a maintainer of `main` merges the round; its outbox becomes a `Relay` grant when relays exist.
- ● **Findings and notes, by fragment.** Opens and dismisses findings on one part of an item.
- ● **Attestations that go stale.** Affirms an option; the viewer then shows it Current on the round branch.
- ● **Coverage at any ref.** Narrative 2: under-assessed objectives surface while authoring.
- ● **Alignment.** Bloom gaps for the item being reviewed.
- ○ **Typed client.** CI installs the client on CoQui's stack; its httpHub has not moved onto it yet.
- ○ **Loopback boundary.** Beside an instance it calls the hub as `hub`, the name the compose file lists in `ARMATURE_ALLOWED_HOSTS`.

### Viewer (built)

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
- ● **Typed client.** The Next.js app reaches the hub only through @armature/client.
- ○ **Loopback boundary.** In the compose file it reads the hub as `hub`, the name listed in `ARMATURE_ALLOWED_HOSTS`.

### Quiver (built; resumed 2026-11-17)

- ○ **Read any record at a commit.** Refreshes records at a ref.
- ● **Branches.** One branch per workspace, `<user>_<name>`, since branch names allow no slash.
- ● **History and changes since.** changes?since= refreshes a workspace.
- ○ **Reacting to changes.** Follows the event feed (`GET /events`) for local commits since its milestone 13 (2026-11-20), which covers an update from the parent; for a push or a merge it asks the status every 30 seconds until a tool is told of them (GitHub issue #171). That the parent moved it reads from the status's `remote.parent` since 0.2.0.
- ● **Three-way merge with conflicts.** Updating from `main` and merging into it are merges, reviewed fragment by fragment. Scenarios 7 and 8 showed the route skipped the invariants; since 2026-11-01 the remote checks a merge before it commits, and update from `main` and merge into `main` are the workspace hub's. Since 0.2.0 the merge is the workspace's merge request, pressed in the app; a conflict on the update reaches Quiver only as a count, so the person carries the records across by eye until a tool can read the report (GitHub issue #169).
- ● **One write path with invariants.** Local commits with reasons, pushed through the one write path.
- ● **Batch writes with If-Match.** Push is a batch write with If-Match.
- ● **Identity on every write.** Two users in two workspaces, built; a push from a second machine waits for the workspace hub's sign-in to a remote under the `oidc` resolver (ADR-0067 decision 2; the resolver itself built 2026-11-05).
- ○ **Findings and notes, by fragment.** A lint hint becomes a finding only when the person records it.
- ○ **Coverage at any ref.** Assembles formative assessments against objectives.
- ○ **Alignment.** Aligns items to objectives.
- ○ **Ordered module content.** Formative use in activities; may create a Module when an assessment has none.
- ● **Export profiles and slices.** A workspace is cloned from GET /export; asks for an authoring slice. The text2qti exporter is milestone 4.
- ● **Typed client.** First consumer of the client package.
- ○ **Agent provenance.** AI drafting is built (`agent:quiver/drafter`, `agent:quiver/lint-1`) in ADR-0067 decision 3's `Armature-Agent` form, built 2026-11-01. Where the instance does not know `agent:quiver/drafter`, a kept proposal is the person's own commit with the model named in its note, until a tool can register its agent from a desktop hub (GitHub issue #172), which its lint's check runs need too.
- ● **Authorization.** A workspace's owner is whoever created it on the remote; a push to a branch the owner may not write meets 403 `forbidden`, and the workspace hub warns at creation (ADR-0068 decision 9; push built 2026-11-01, so the demo shows it).
- ○ **Loopback boundary.** Its desktop shell sends `Origin: tauri://localhost`, a non-web origin the hub serves.

### MCP server (reads and proposals built, M1 and M4 on 2026-11-21; the ICICLE demonstration is its demo; counted as built since 2026-12-01)

- ● **Read any record at a commit.** Every tool takes a ref, and every answer names its commit.
- ○ **Branches.** Summarizes what a branch changed.
- ● **History and changes since.** 'What changed on this branch since Tuesday?'
- ○ **One write path with invariants.** If given write tools, proposals land on a branch only.
- ○ **Batch writes with If-Match.** A proposal is a one-document batch sent with `If-Match` at the commit the model last read (`basedOn`); a stale one is 412.
- ○ **Identity on every write.** Runs as an agent User.
- ● **Findings and notes, by fragment.** Files a note or a finding as the agent for the person, on a proposal branch, never on `main`: the ICICLE demonstration's fourth beat (`propose_finding`). *A ○ until 2026-12-01.*
- ○ **Attestations that go stale.** A person accepts the agent's proposal with a claimless attestation.
- ● **Coverage at any ref.** One tool per intelligence read.
- ● **Alignment.** One tool per intelligence read.
- ● **Trace.** One tool per intelligence read.
- ● **Impact.** 'What breaks if I change this objective?'
- ○ **Ordered module content.** Context for sequencing questions.
- ○ **Item statistics.** Context for item-quality questions.
- ○ **Export profiles and slices.** Declared slices for larger context, never a raw query (ADR-0062). *Not built: its M2.*
- ● **Discovery and capabilities.** The tool list is generated from /discover, so a missing capability is a missing tool.
- ● **Typed client.** Built on @armature/client.
- ● **Agent provenance.** Every write is marked as the agent's; acceptance is a person's endorsement.
- ○ **Authorization.** In its local mode it writes as the agent for the person at the keyboard (`Armature-Agent`), under that person's grants; its remote mode reads only (ADR-0067 decision 10).
- ● **No per-person aggregates.** Ask 'which reviewer declines most?' and the hub refuses, not the prompt.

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
- ● **Typed client.** Built on @armature/client.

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
- ● **Typed client.** Built on @armature/client.

### Q-matrix exporter (proposed)

- ● **Read any record at a commit.** Every matrix is the alignment at a named commit, and says which.
- ○ **History and changes since.** Two commits' matrices diffed show what an alignment change was.
- ○ **Attestations that go stale.** Can export only the alignments an SME affirmed.
- ○ **Coverage at any ref.** The same assesses links coverage counts.
- ● **Alignment.** Exports the assesses links the alignment read judges: items or fragments as rows, objectives as columns.
- ○ **External references.** Column ids can carry each objective's ExternalRefs, so a model is fit against a standard's ids.
- ● **Export profiles and slices.** A format plugin over GET /export at a ref; slices select the classes, the plugin shapes the matrix (P2).
- ● **Discovery and capabilities.** Reads /schema for which fields assess what, so a schema change cannot silently change the matrix.
- ● **Typed client.** Built on @armature/client; the DataShop bridge uses it.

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
- ● **Typed client.** Built on @armature/client.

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
- ● **Typed client.** Built on @armature/client.

### A4L bridge (proposed; plan accepted 2026-11-22, `docs/a4l-bridge-plan.md`)

- ● **Read any record at a commit.** The manifest is the design at a named commit, in the identifiers A4L already holds.
- ○ **Branches.** A finding the data supports is answered on a branch that changes the design.
- ● **History and changes since.** `compare` sets one measure from cohorts at two commits beside the design changes between them.
- ● **One write path with invariants.** `pull` writes the dataset, its metrics and its findings in one commit; an `asOf` at which a subject did not exist is refused (constraint 13).
- ○ **Batch writes with If-Match.** One pull is one batch.
- ○ **Identity on every write.** Writes as the person running it.
- ● **Findings and notes, by fragment.** Help-seeking far above the module's median on one objective, or an AI learning tool little used, becomes a finding on the objective or the activity.
- ○ **Alignment.** The manifest carries what each record targets or assesses.
- ○ **Ordered module content.** The manifest names the module that places each record.
- ○ **Item statistics.** Where A4L's results include assessment events, as metrics about the item (ADR-0058).
- ● **External references.** LTI resource links and LMS identifiers on activities and items are how runtime identifiers map to records; the dataset names its A4L source.
- ● **Attachments.** The manifest A4L joined, the analysis payload and the results as pulled, each by hash. None holds learner data.
- ○ **Export profiles and slices.** The pseudonymous export, for a study that asks for more than the manifest.
- ● **Outcome records at asOf.** A LearningDataset per A4L results table at the commit the cohort met, with metrics about objectives, activities, items and modules.
- ○ **Discovery and capabilities.** The manifest carries the hub's instance name and address from `GET /discover`.
- ● **Typed client.** Built on @armature/client.

### Ledger (proposed; was the LEED importer, renamed 2026-11-12; redrawn 2026-12-15 on the rewritten `docs/ledger-plan.md` and ADR-0093, proposed)

Every mark assumes ADR-0093's two classes, `DecisionLog` and `DesignDecision`, which are not built.

- ● **Read any record at a commit.** The log at one commit is a handoff: the decisions in force when a pilot began are the same table read at that commit.
- ○ **Branches.** A decision lands on the person's workspace, as any write does; Ledger makes no branch of its own.
- ● **History and changes since.** The list of decisions due for a revisit is read from the commits that touched what a decision is about after its `asOf`.
- ○ **Reacting to changes.** What is due is a read, not an event; `ledger watch` asks for it on an interval and sooner where an event feed is reachable.
- ○ **Three-way merge with conflicts.** A decision reaches `main` by the merge of its workspace's merge request, which Ledger does not perform.
- ○ **Merge requests and linked workspaces.** Reads the workspace's status before it writes and says so when the workspace is not linked; a decision recorded on a commit is handed in with its change.
- ● **One write path with invariants.** Writes decisions, and evidence records for the sources a person names; a decision without a reason or outside a log is refused, and a log is written only on `main`.
- ● **Batch writes with If-Match.** An import is one batch; a decision recorded on a commit is written in the same request as the change, naming the records it changed.
- ○ **Identity on every write.** A decision a person types is written as the person; one an assistant proposes through the MCP server is written as its agent acting for the person (ADR-0067 decision 3). Names in an imported "Who" column become `Co-Authored-By` claims the hub records as sent (ADR-0067 decision 6); writing as those people is refused (ADR-0068 decision 5).
- ○ **Findings and notes, by fragment.** A design issue opened on what a decision is about is a reason to revisit it; a decision about one part of an item names it by `fragmentId` under the same rule. Ledger writes no note.
- ● **Attestations that go stale.** A person's claimless attestation accepts or declines a decision an assistant proposed. Whether one still counts after the decision is edited is open (ADR-0093, "Still open").
- ○ **Impact.** Decisions about a record, and a unit's logs, are found by the generic read.
- ○ **Paths.** The same, for a walk of more than one step.
- ● **External references.** Each imported row keeps its place in the source sheet as an ExternalRef.
- ● **Attachments.** The imported file, and the evidence documents a person names, referenced by hash.
- ○ **Outcome records at asOf.** A dataset or a metric about a decision's subject, written after the decision's `asOf`, is a reason to revisit it. No tool writes one yet.
- ● **Typed client.** Built on @armature/client.
- ○ **Agent provenance.** A decision whose author is an agent reads as proposed until a person affirms it.
- ○ **No per-person aggregates.** Who is responsible stays a role in text on the decision, and a list filter on it is refused.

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

### Lint (built, not yet released: L1 2026-11-22, ten rules run once from a command line; L2 2026-11-25, check runs posted from the event feed on both roles; L3 2026-11-30, a violation kept as a finding and a dismissed one quieted; the prerequisite rules the same day, over the path read; counted as built since 2026-12-01)

- ○ **Read any record at a commit.** Checks a branch at its head.
- ● **Branches.** Runs on a branch before it merges.
- ● **Reacting to changes.** Follows the event feed and posts a check run for every change it is shown; as a team's policy it is a `CheckRequirement` on `main` the merge route enforces, and as a person's own, a requirement in `checks.json` that gates their push (ADR-0070, built 2026-11-15; the desktop app's editor for `checks.json` and its override fields the same night, released in the app's 0.1.3 on 2026-11-16).
- ○ **Three-way merge with conflicts.** Its verdict on a branch's head is a verdict on what will land, since a gated merge needs the branch updated from the target first (`bring_in_first`); the hub's own rules are run over the merged state by the merge route since 2026-11-01. Lint merges nothing and shows no conflict, so this is a use; the gate is the reacting row. *A ● until 2026-12-01.*
- ○ **Batch writes with If-Match.** `keep` writes its finding as a batch at the commit it linted, so a branch that moved since is 412; `requirement set` and `revoke` write a batch on `main` without a precondition.
- ○ **Identity on every write.** `keep` writes as the person; `serve` posts its runs as the agent its requirements name.
- ● **Findings and notes, by fragment.** A violation the person keeps becomes a finding (`keep`), and a Dismissed one quiets the rule's hit on that record.
- ○ **Attestations that go stale.** Rule: an item attested only by its own author (independent review), about records, never a summary of a person.
- ● **Coverage at any ref.** Rule: an objective Uncovered or OverAssessed.
- ● **Alignment.** Rules: Bloom gaps, objectives no activity targets.
- **Impact, no mark since 2026-12-01.** Its orphan rule (an artifact the design does not use) is answered over the export in one pass, not by the impact read, and since the same day counts no note, finding, attestation or metric's `subject` as use, where the impact read counts every reference.
- ● **Paths.** The three prerequisite rules (a cycle, an objective assessed before its prerequisite is taught, a prerequisite above its objective's Bloom's level) read the path read (ADR-0074), its first user.
- ● **Ordered module content.** Rule: assessed before it is practiced.
- ○ **External references.** Every finding it keeps carries `armature/lint:<rule>` as an external reference, which is how a later run finds the dismissal.
- ○ **Export profiles and slices.** Most rules read the graph at one commit through the export.
- ○ **Discovery and capabilities.** Reads `/discover` for the hub's role, `armature/checks` and the revisions it serves; the prerequisite rules are not run against a hub without the path read. (Rule sets declared against a schema version, as first proposed, are not built.)
- ● **Typed client.** Ships as a command line on the client package.
- ○ **No per-person aggregates.** The independent-review rule stays a pattern on records, inside ADR-0021's line.
- ○ **Authorization.** `requirement set` and `revoke` are the target's owner's or maintainer's on `main`, a locked requirement an administrator's; a person without a grant is refused by the hub (403 `forbidden`).
- Graph patterns among its rules (2026-10-28): constructive alignment triangles around each objective, with the missing side named (*since 2026-12-01 three rules, one per side: `alignment.untargeted-objective`, `coverage.uncovered`, `alignment.formative-missing`*); prerequisite cycles and objectives assessed before their prerequisites are taught; Bloom's level along prerequisite edges.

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
