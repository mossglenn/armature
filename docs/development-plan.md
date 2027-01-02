# Armature Development Plan

**Date:** 2026-10-05 · **Status:** Adopted; the hub's design plan (the release roadmap across the repos is a GitHub project, `docs/roadmap-plan.md`, since 2026-12-22). Phases 0 to 7 are done (0 to 4
on 7 and 8 October 2026, pull requests #1 to #10; 5 on 18 October; 6 on 20 October; 7 on 21 and
22 October, except a standing hosted instance, deferred by decision on 22 October). Phase 8's
Design Graph pull requests 1 to 4 are built (22 and 23 October); PR 5 waits for a paper or a
larger store. ADR-0065 to ADR-0068 (the workspace hub, its store, authentication, authorization)
were proposed on 28 and 29 October; ADR-0065, ADR-0067 and ADR-0068 were accepted on 30 October
after verification, and ADR-0066 on 2 November once check AI ran; the workspace cycle is built
since 1 November, the file-backed store in part since the evening of 2 November and, by ADR-0066
decision 4 that night, a workspace hub's one local store. The `oidc` resolver is built since
5 November; the desktop program (ADR-0069) is built since 7 and 8 November and released on
11 November; checks (ADR-0070: an event feed, check runs and required checks gating a merge or a
push) were accepted on 12 November and built by 15 November, the hub's side and the desktop
program's pages for them, the pages released in the program's 0.1.3 on 2026-11-16.
`.claude/SESSION.md` tracks day-to-day state against this plan. **Last reconciled with the code:**
2026-10-30; §5's rows for ADR-0065 onward and §6's merge policy note brought up to 2026-11-15.

**How to read this plan.** §1 states nine principles (P1 to P9) taken from the position paper;
later sections cite them by label. §2 names the reference clients and the two-client test that
keeps the hub from overfitting to its first client. §3 describes the target architecture. §4 is the
phases, each with its work, decision records and exit criterion; completed items are checked, and
items that were built and then reversed are struck through with the reason. §5 is the queue of
decision records, §6 the questions deliberately left open, §8 what the plan declines to do, and §9
the database behaviors the plan relies on, each verified. Abbreviations used throughout: ADR
(Architecture Decision Record, in `schema/docs/adr/`), API (application programming interface), SME
(subject-matter expert), LMS (learning management system), CI (continuous integration), CASE
(Competencies and Academic Standards Exchange), QTI (Question and Test Interoperability), xAPI
(Experience API), LTI (Learning Tools Interoperability), JSON-LD (JSON for Linked Data), WOQL
(TerminusDB's query language). For a narrative account of the same material, see
`docs/how-armature-works.md`.

**What this rests on:** the position paper (`docs/positionpaper/`), the CoQui handoff
(`docs/armature-asks-from-Coqui.md`), ADRs 0001 to 0023, `schema/schema.json` at commit `f4d7110`,
and the Next.js routes in `app/`. The repository review that produced it found the gaps the CoQui
handoff describes to be accurate, plus a handful of defects and documentation drift listed in
Phase 0. Platform assumptions were checked against the TerminusDB v12.0.7 documentation and the
client source on 2026-10-05; §9 lists what was confirmed and what was corrected.

**The governing tension:** CoQui is the only client and was built partly to discover what clients
need. Its asks are the best evidence available. But a hub shaped to fit one client is a backend,
not infrastructure. This plan treats every CoQui ask as a hypothesis about what *tools in general*
need, tests it against the position paper's principles and a set of reference clients, and adopts
the generic capability rather than the specific request wherever the two differ.

---

## 1. Principles the plan is built on

Each principle is taken from the position paper and restated as a constraint on the hub. The
letter codes are used throughout the rest of the document.

**P1. Design data is artifacts, named relations, and process data.** The paper defines design data
as "a structured, queryable, versioned record" with three parts: artifacts, meaningfully named
relations that express decisions, and the history of how both changed. The schema already models
the first two well. The third is almost entirely unexposed. Artifacts include complex learning
objects such as simulations, whose bytes and development history will live outside the graph;
the hub must be able to name an exact revision of such an object and the reason it changed.
*Constraint:* every phase must leave history more inspectable than it found it, not just the
current state, and nothing may assume an artifact is a single document or a single file.

**P2. Armature is infrastructure, not a tool.** "Armature is not an app or a service, but a
framework." Tools adopt it because they solve a designer's workflow problem; the graph fills as a
byproduct. *Constraint:* the hub provides storage, identity, history, constraints and intelligence.
Workflow, UI, import and export formats stay in plugins. ADR-0010, ADR-0018 §5 and ADR-0020 §2
already say this; the plan enforces it at the API design level.

**P3. Version control modeled on Git.** Immutable history, branches for parallel work, merges
"inscribed with its author, the time, and the reason for the change." *Constraint:* the API must
expose commits, branches and history as first-class concepts. This is the paper's largest promise
and the repository's largest gap. One reconciliation is needed: the paper describes a
"new version of" *relation* between artifact versions, while TerminusDB keeps one document per id
and versions it inside the commit graph. The plan resolves this in ADR-0025 (Phase 2): design
process data lives in the commit graph, the commit message carries the reason, and the API renders
it as if it were the relation the paper describes. No "new version of" edge is added to the schema.
The store also supplies more of the paper's promise than the CoQui handoff assumed: TerminusDB v12
performs a three-way merge with field-level conflict detection and never resolves a conflict
silently (§9). What Armature adds is policy and shape, not the merge itself.

**P4. Design intelligence comes from structure, not AI.** Coverage gaps, redundant items, the needs
evidence behind an objective, Bloom's mismatches: "None of this requires AI. It requires
structured data." *Constraint:* the hub owns these computations and exposes them as read endpoints
any tool can call. Plugins do not each reimplement coverage.

**P5. AI is a collaborator subject to the same review.** AI contributions are "reviewable,
auditable, and reversible regardless of their source," and the paper's research questions ask
whether AI-proposed, human-accepted artifacts are as reliable as human-authored ones.
*Constraint:* provenance must be able to distinguish agent from person without a schema change
later. ADR-0015 already allows system-agent `User` documents. The plan keeps that door open and
does not add proposal or acceptance fields until a second signal appears.

**P6. Complement standards by reference.** CASE competencies, QTI representations, xAPI
statements: Armature "references these standards without duplicating them." *Constraint:*
artifacts need an optional, typed slot for external identifiers. Nothing in the schema has one.

**P7. Two adoption paths, one graph.** Tool-first for designers; data-first for learning
scientists who need "only the relevant slice of the graph" with "a constrained graph schema."
*Constraint:* the schema must be sliceable, the export must be open and comparable across
institutions, and nothing may require a full deployment to produce useful data.

**P8. From craft to engineering, without surveillance.** Research is conducted at the level of
process, not person (ADR-0021). *Constraint:* no route exposes a per-person aggregate, and the
boundary is enforced in the hub because it is the only place it can be.

**P9. Progressive formalization (ADR-0010).** Free text stays free text until usage shows what
structure is warranted. *Constraint:* when a client proposes structured vocabulary, the hub adopts
the minimal generic form and lets the client carry its own vocabulary in a reference string.

---

## 2. Reference clients: the test for every ask

To avoid shaping the hub for CoQui, the plan names nine plausible tools (and, since 2026-10-21, four real or planned ones in the table's last rows) the paper implies or the
project has discussed, beside CoQui. They are not commitments to build anything. They are a checklist: an ask is
adopted into the hub when at least two reference clients would need the same capability.

| Reference client | What it does | What it needs from the hub |
|---|---|---|
| **CoQui** (real) | SME review of assessment items in rounds | Read by id at a commit; branch per round; replace-by-id writes; findings; attestations on item parts; users; history |
| **Objective and curriculum mapper** | Author objectives, prerequisites, module declarations; link to CASE competencies | Transitive prerequisite queries; objective history and impact analysis; external competency references; ModuleObjective writes; coverage reads |
| **Needs-analysis intake** | Record evidence, needs, priorities; the LEED-tracker decision log as a graph (its decision half is Ledger, `mossglenn/armature-ledger`) | Evidence and need writes; NeedEvidenceLink confidence; DesignNote, and DesignDecision in a DecisionLog (ADR-0093, proposed); provenance trace from objective back to evidence |
| **Activity and strategy designer** | Plan activities and lessons per module; see strategy coverage | Sequenced module content (ADR-0005); "which objectives have no Practice activity" queries; Lesson flatness enforced |
| **Outcomes importer** | Pull results from an LMS, DataShop, Torus or A4L; close the loop (Narrative 1) | LearningDataset and LearningMetric writes; item statistics as metrics about the item (ADR-0058); xAPI and QTI references; bulk atomic writes |
| **Research exporter** | Produce comparable, anonymized design-data corpora across courses | Schema slices; JSON-LD export at a commit; export profiles with pseudonymization (ADR-0021); schema self-description; attachments resolvable or deliberately excluded per profile |
| **AI design assistant** | Propose items, objectives or alignments inside another tool | Agent `User` provenance; design-intelligence reads for context; the same write path and constraints as humans |
| **Rich item authoring tool** | Author drag-and-drop, hotspot and media-bearing items on a shared item bank | Items as a tree of addressable fragments, typed or generic; attachment references on fragments; interaction types with versioned renderers; impact analysis when a renderer or an image changes; the same review surface CoQui uses |
| **Course builder** | Generate a deliverable course (SCORM, cmi5, xAPI) from the design at one commit, for instance by an AI assistant writing a course framework's pages | The ordered module-content view (ADR-0005); the course tree read at one commit; interaction types with renderable data shapes, keyed to `cmi.interaction` (ADR-0034); its source commit, stamped into the package as the results' `asOf` (ADR-0057); assessment settings as data |
| **Complex learning object designer** (distant) | Develop simulations and other multi-file learning objects, with their own asset store or the hub's | References to a revision of an asset tree, with hash and reason; impact analysis when an asset revision moves; attestations and findings against a revision; the asset store's history reachable, not replayed |
| **The viewer** (built; this repository) | Armature's own read-only pages: the module index, the Coverage View, the Design Graph | Coverage, item statistics, module content, export and branches, every read at a ref; no write |
| **Quiver** (`mossglenn/quiver`, private) | A local-first item manager: a workspace bound to a branch, offline writes, push with `If-Match`, merge review | What ADR-0065 proposes: a hub on the person's machine, workspaces as branches cloned from the remote and pushed back through its API, the rules run locally |
| **MCP server** (`mossglenn/armature-mcp`) | Lets an assistant ask the graph through a Model Context Protocol (MCP) server on the person's machine | The intelligence reads at a named commit; discovery (`GET /discover`); notes and findings written as an agent acting for a person (ADR-0067 decision 3) |
| **Storyline bridge** (planned; `docs/storyline-bridge-plan.md`) | Records each Storyline build in the graph by hash and maps its interactions to items | A hub on the designer's Windows PC; findings for differences; metrics at a build's commit (`asOf`) |

Three of these need **binary attachments** today or soon: the needs-analysis intake tool
(evidence documents), CoQui (item media, eventually), and the outcomes importer (raw dataset
exports). The complex learning object designer's row needs **versioned asset references**, and is
the reason the reference shape is versioned-tree-capable from the start. See the note below the
CoQui table.

**Clients since 2026-10-21.** The table's last four rows are tools that exist or are planned
rather than plausible ones: the viewer is built here, Quiver and the MCP server have their own
repositories, and the Storyline bridge has a plan here. The workspace hub (ADR-0065, proposed 2026-10-28, accepted 2026-10-30) passed the two-client test
on Quiver, the Storyline bridge and the MCP server, all three of which want a hub on the person's
machine (ADR-0065 Context, decided 2026-10-30).

**Course builder, added 2026-10-18.** No row took the design out to a deliverable course; the
outcomes importer only brought results back in. Mapping Tessera, a course framework designed for
AI-assisted authoring, showed the gap (`docs/research/tessera-mapping.md`). With it, the ordered
module-content view has a second client (§6). QuiQui, a live audience response tool, is a second
real instance: a session file built from a module's items at a commit
(`docs/research/quiqui-mapping.md`).

**Applying the test to CoQui's asks.** The table below is the heart of the plan's answer to
"how do we not over-fit."

| CoQui ask | Second client that needs it | Generic form adopted | Not adopted |
|---|---|---|---|
| `GET /items/:id` with commit | Every client | Read any document by id at any ref, returning the ref | An item-only route |
| Branch from `main` at a commit | Curriculum mapper (proposals), AI assistant (sandbox) | Branch create, list, read; writes accept a branch | Round semantics, who may write a branch |
| Replace item by client-supplied id | Outcomes importer (idempotent loads), needs intake | Client-supplied `@id` on any artifact, replace semantics, 409 on type mismatch (ADR-0024) | CoQui's id formats |
| Embedded options with `fragmentId` | AI assistant (item generation), any item tool | ADR-0022 and ADR-0023 as written; `fragmentId` as a *pattern* for any artifact with embedded parts | Nothing withheld |
| `DesignFinding` and `DesignNote` on a branch | Curriculum mapper (objective flagged by three items) | ADR-0020 as written | A fourth status; CoQui's withdrawal vocabulary |
| `Attestation` with grid, claim lineage, claim version | Curriculum mapper (SME affirms alignment), AI assistant (human accepts proposal) | Verdict by a `User` about a target plus optional fragment, as of a commit, with an optional claim; without one it is an endorsement, which the AI assistant and any sign-off tool need (ADR-0028) | `grid`, `claimVersion` as named fields; they travel in `claimRef` |
| Users: read and create | Every client | `GET /users`, `POST /users`, identity resolution hook (ADR-0032) | Reviewer roles |
| Item history and changed-since | Outcomes importer (what changed since last pull), research exporter | Per-document history and branch diff for any type | Nothing withheld |
| `assesses` optional while Draft | None yet; CoQui withdrew it (*2026-10-18: DQ QuestionBank Core is a second tool that needs unaligned items; reassessment opened in §6*) | Not adopted | Keep `@min_cardinality: 1` |
| Merge with per-document conflict report | Curriculum mapper eventually | The store's three-way merge, wrapped with a computed base and a three-value conflict report (built in Phase 2); merge *policy* deferred until a second writer exists (§6) | Per-type filtered merge |

Three CoQui concepts never enter the hub: the **round**, the **craft grid**, and CoQui's
**review workflow states**. Each is workflow vocabulary (P2). They map onto branches, claim
references and `ItemStatus` at CoQui's boundary, exactly as ADR-0018 §5 prescribes.

**A need no single client raised: binary attachments and externally versioned assets.** Applying
the same test to the reference clients surfaces a capability CoQui has not asked for but three
clients would need: a place for files that are not graph documents. The needs-analysis intake
tool holds evidence documents (survey instruments, interview transcripts, PDFs). CoQui will
eventually hold item media (an image in a stem, an audio prompt). The outcomes importer holds raw
dataset exports. Three clients pass the test, so the capability belongs in the hub.

The near-term files are write-once. The paper's scope is not. Design process data is "the record
of how artifacts and relations changed over time," and the artifacts Armature expects to describe
include complex learning objects such as simulations: trees of large binaries, edited in place by
several people over many revisions, built by a future tool that may well carry its own asset
store. The reference shape must therefore address a **revision of a tree**, not only a single
immutable file, and it must do so for stores the hub does not operate. If it cannot, a simulation
authoring tool would need a schema and API redo on arrival.

The shape follows from the position paper and PROJECT_CONTEXT, which both say Armature is not a
content repository: the graph holds a **reference** carrying a content hash and, where the source
is versioned, the revision coordinate, so the graph can name an exact state of the asset and
detect a missing or altered one. The bytes and their fine-grained history live in a
content-addressed store behind the Armature API, or in a store the tool manages. The graph never
embeds blobs, and the backend is a deployment choice, not a schema fact. The reference shape is
decided in Phase 6 (ADR-0030); the hub-managed backend is an open question (§6).

What crosses from an asset store into the graph follows the lesson CoQui taught about review
exhaust: a **projection, not a replay**. The graph records the coordinates that matter to design
(the revision a module was built against, the revision a reviewer attested, the revision whose
change prompted a finding), each in a graph commit carrying the author and the reason. The full
revision log stays in the asset store, reachable through the reference. A tool that can do so
writes the graph commit id into its own revision message, so the two histories cross-reference
each other without either duplicating the other.

---

## 3. Target shape of the hub

When this plan was written, the API was eleven routes written one at a time (eight list reads, a
coverage read and two writes; Phase 3 retired them). The target is five layers, each with a
single responsibility, so that adding a type or a client does not mean adding routes. Layers 1 to
4 existed as of Phase 4; the typed client package exists since 2026-10-21 (`@armatureproject/client`,
Phase 7), so all five do.

```
Plugins (CoQui, future tools)
        │  typed client package, generated from schema.json
        ▼
┌───────────────────────────────────────────────────────────────┐
│ 4. Design-intelligence reads   coverage · alignment · trace ·  │
│                                impact · redundancy (later)     │
├───────────────────────────────────────────────────────────────┤
│ 3. Invariants engine           per-type validators · run on    │
│                                every write regardless of route │
│                                (no recompute: ADR-0056)        │
├───────────────────────────────────────────────────────────────┤
│ 2. Core document API           read at ref · list with filter  │
│                                and paging · put by id ·        │
│                                history · diff · branches       │
├───────────────────────────────────────────────────────────────┤
│ 1. Identity and provenance     User resolution · agent users · │
│                                commit author and reason        │
└───────────────────────────────────────────────────────────────┘
        │  per-request HTTP store adapter bound to one branch or commit (ADR-0055)
        ▼
TerminusDB
```

**Decisions this shape implies, each recorded as an ADR in Phase 0 or the phase that builds it:**

- **Generic before specific.** Layer 2 is type-agnostic: `/api/v1/documents/:type/:id` style
  routes, not one handler per type. Type-specific behavior lives in layer 3 as validators keyed
  by `@type`. *(Done in Phase 3: the per-type routes were retired, not aliased; the recompute hooks
  first planned here were removed by ADR-0056, since nothing derived is stored.)* This is what lets
  a generic `PUT` still enforce the constraints the store cannot (ADR-0006, ADR-0013, and the
  invariants engine).
- **Every request names its ref.** The module-level client singleton in `app/lib/terminusdb.ts`
  held branch state in the instance (deleted in Phase 3). A per-request HTTP store adapter (ADR-0055), created from
  the resolved ref and identity and holding no other state, replaces it. Reads return the commit
  they were served from. Writes return the commit they created and accept the caller's last-seen
  data version for optimistic concurrency.
- **The commit is the unit of process data (P3).** Every write carries an author and a reason.
  The reason is the commit message. A `DesignNote` is optional elaboration, not the primary
  record of why something changed. One platform fact shapes the write layer: the JavaScript
  client sets the commit author from its own connection credentials and offers no override, so
  every commit it makes is authored "admin". The HTTP document API takes `author` and `message`
  as query parameters. That fact, with the others recorded in ADR-0055 (instance state that leaks
  across calls, flattened errors, a client that lags the server), is why the API layer reaches the
  store only through its HTTP adapter, with the resolved Armature `User` as author on every write.
  The JavaScript client stays in `scripts/`. This supersedes SESSION.md's earlier "JS client
  retained over raw HTTP" decision and the narrowing of it that this bullet previously recorded.
- **The API is a Hono app; its host is `app/server.ts` (since 2026-10-21).** PROJECT_CONTEXT's
  "separate API service" was reaffirmed as the long-term goal (ADR-0026) when this was written.
  The API itself is a Hono application in `app/lib/api/` that imports nothing from Next.js; a
  single catch-all route mounted it under the versioned prefix (ADR-0054, accepted 2026-10-07
  after a six-check spike). Moving hosts later is
  a deployment change plus a build configuration that resolves the `@/` alias, never a handler
  change. Every route Phases 2 to 6 add is a Hono route; the legacy Next.js handlers die in
  Phase 3. (The move was made on 2026-10-21, Phase 7: `app/server.ts` serves the same app
  standalone, bundled by esbuild into the container `docker/hub.Dockerfile` builds. No handler
  changed. Later the same day the catch-all route and `@hono/vercel` were removed: Next.js is
  the viewer only, its pages a client of the hub through `@armatureproject/client`, so "the host" means
  one thing and a hub is always store plus API process.)
- **The schema describes itself.** `@metadata.armature.category` on every class (done, ADR-0027);
  a `GET /schema` route (built 2026-10-21 with ADR-0059, beside `GET /discover`); generated types
  (done) and a typed client (done 2026-10-21, `@armatureproject/client`) derived from the same file.
  Tools discover types from the hub, not from a hand-maintained list.

### Rich artifacts: four layers with different homes

CoQui can review any item in the graph, however it got there, because three things hold for a
text item: its design structure is in the graph in a shape CoQui did not define; every part has a
stable address (item id plus `fragmentId`) CoQui did not mint; and everything that is not
structure is reachable. None of these depend on the parts being text. The complexity of richer
items comes from content, behavior and structure separating: an image separates content from
structure; drag-and-drop separates behavior from both; an animation library or a simulation
gives behavior its own development history. Each step adds a layer. None changes the three
requirements. The hub keeps them true by giving each layer a different home.

**Structure lives in the graph, always.** For drag-and-drop: instruction text, draggables, drop
zones, the correct mapping, the objectives assessed. For a simulation: the manifest of scenarios,
parameters and what each measures. Structure is what design intelligence reads and what every
tool needs to interoperate. Underneath the typed shapes sits a **generic part model**: an item is
a tree of fragments, each with a `fragmentId`, a `kind`, and inline text, an attachment reference,
or both. Multiple-choice options are a typed specialization carrying `isCorrect`; a new item type
begins as generic fragments with a validated JSON payload (TerminusDB's `sys:JSON` subdocument is
stored but not schema-checked) and is promoted to typed subdocuments once its shape settles. This
is ADR-0010's progressive formalization applied to item types. A review tool that has never seen
drag-and-drop still sees a tree of addressable parts with text and images, which is enough to
review against and attach findings to. (ADR-0033.)

**Content lives in a store, referenced from a fragment.** The `fragmentId` identifies the slot;
the attachment reference identifies what fills it. Replacing an image is an ordinary graph write:
the reference inside the item changes, the commit carries author and reason, a `DesignNote` can
elaborate. Because the reference is inside the item document, the item's commit changes when the
image does, so attestation staleness works for images with no new mechanism. The presign path on
the attachment endpoints is how a reviewer sees it. (ADR-0030.)

**Behavior is a property of the item type, not the item, and is a versioned artifact of its
own.** Drag-and-drop logic is shared by every drag-and-drop item; what varies per item is data.
So an item declares "an instance of interaction type X at version N" and carries only data. The
graph holds the registry entry, an `InteractionType` with its version, the data shape it expects,
and an attachment reference to its renderer at a revision; the renderer's code is a developed
asset in an asset store. This is the H5P model (content JSON plus a versioned library) and the
QTI Portable Custom Interaction model (a contract between item data and interaction code), and
it lets Armature reference those ecosystems rather than reinvent them. Three consequences: a
renderer change is an impact-analysis event across every item of that type; a review tool
renders an unfamiliar item by loading the registered renderer in a sandboxed frame, falling back
to the generic fragment tree; and the hub **never serves executable content from a graph
document**. Code reaches a tool only through a registered, hashed, versioned reference loaded
under a content security policy. The eight values of today's `ItemType` enum become the built-in
interaction types. (ADR-0034.)

**Rationale stays where it is**: commits with author and reason, design notes, findings,
attestations. Richer items force one addition: notes and findings need the compound target
(document plus `fragmentId`) that ADR-0023 §5 reserved for attestations, because "why did we
replace this image" points at a part, not an item. (Folded into ADR-0028.)

The simulation case then differs in scale, not in kind. It is an activity whose structure is a
manifest in the graph, whose content and behavior are an asset tree referenced at a revision,
and whose rationale is the commits that moved the reference plus the notes on them. The asset
store keeps the development history; the graph keeps the projection designers and researchers
need.

**The exhaust test, restated for rich artifacts.** A reviewer's comment on an image is exhaust
and stays in the tool. The decision to replace the image, and why, is data: a reference move in
a graph commit with a reason. A hundred renderer commits are exhaust kept in the asset store. The
decision to adopt renderer version 3 for a module's items, and why, is data. The graph records
state transitions a designer chose and could explain; everything else is reachable, not
replicated.

**What Phase 1 must not do**: make `ItemOption` the only way an item can have parts. The typed
option list lands as planned, but as a specialization of a fragment, so that the generic model
can sit beside it without a second migration.

---

## 4. Phases

Each phase lists its goal, the principles it serves, the work, the ADRs, an exit criterion, and
what CoQui's outbox plan receives from it. Session estimates assume sessions like those in
`SESSION.md`.

### Phase 0: Ground truth (1 session) — done 2026-10-07, PR #1

**Goal.** Make the repository say true things about itself before building on it.
**Serves:** P2 (a credible infrastructure project), and every later phase.

Work:
- [x] Fix `app/app/api/coverage/[moduleId]/route.ts`: status `5000`, three debug logs, error
      handling not routed through `handleTerminusError`, one round trip per objective.
- [x] Reconcile documents: README setup section (Python loader "coming soon"); SESSION.md counts
      ("15 ADRs", "24 document types") and its `Response` mentions; CLAUDE.md stack line
      ("Express or Fastify"); `docs/demo-api.md` coverage response shape and item shape.
- [x] Add CI: a GitHub Actions workflow running `npm run lint` and `npm run check:types` in
      `app/`. CLAUDE.md currently claims the drift check runs in CI; make it true.
- [x] Pin the store and update the client. `docker/docker-compose.yml` uses the `latest` tag;
      pin `terminusdb/terminusdb-server:v12.0.7`, which is the build the local container already
      runs. Replace `@terminusdb/terminusdb-client@12.0.0` in `app/` and `scripts/` with the
      renamed `terminusdb@12.0.5` package, which is the same client under its current name and
      ships TypeScript types. Confirm the server-side `TERMINUSDB_ADMIN_PASS` and the credentials
      in `app/.env.local` agree: on 2026-10-05 the running container rejected the values in that
      file, so the app cannot currently connect.
- [x] Write **ADR-0026: API host and route versioning**. Next.js routes are the API for this
      phase under `/api/v1`; separate service remains the destination; what would trigger the
      move.
- [x] Add a "Reference clients" section to `.claude/PROJECT_CONTEXT.md` with the table from §2,
      and the two-client test as a rule in CLAUDE.md's Development Principles.
- [x] Vendor the TerminusDB documentation reproducibly. Done 2026-10-06:
      `scripts/sync-terminusdb-docs.js` pulls the Markdoc sources from the public
      `dfrnt-labs/terminusdb-docs-static` repository, converts them, commits fifty curated pages
      under `docs/vendor/terminusdb/` with `INDEX.md` and `VERSION.json`, and the
      `.claude/skills/terminusdb` skill tells future sessions which page answers what and when to
      trust the client source or the running store over the docs. Remove the superseded hand copy
      `docs/terminusdb-schema-doc.md` as part of the document reconciliation above.

Exit: CI green on `main`; no document in the repo contradicts another about the stack or the
schema's contents.

### Phase 1: Schema catch-up (2 to 3 sessions) — done 2026-10-07

**Goal.** Land every accepted or proposed ADR that the schema does not yet reflect, so that the
schema file is again the single source of truth it claims to be.
**Serves:** P1 (relations and parts modeled correctly), P9 (the item shape follows real usage).

Work:
- [x] **ADR-0022 and ADR-0023 in `schema.json`.** Remove `Response`. Add `ItemOption` as a
      `@subdocument` with `fragmentId`, `text`, `isCorrect`, optional `feedback`, optional
      `purpose`. Add `stem` as a subdocument with `fragmentId` and `text`; `correctFeedback` and
      `incorrectFeedback` as optional item-level fields with their own `fragmentId`. Use CoQui's
      shape because it is the only observed one, but document each field's purpose in schema
      terms, not CoQui's. Subdocuments must declare `@key` of type `Random` or `ValueHash`; use
      `Random`, since `ValueHash` would change an option's identity when its text changes, the
      defect ADR-0016 diagnosed. Subdocument IRIs nest under the parent and cannot be referenced
      from other documents, which is why `fragmentId` exists (ADR-0023). The v12.0.6 `@shared`
      annotation was considered and rejected: options are never shared across items (ADR-0022).
      Verify on the running store whether subdocuments return inline by default or need the
      `unfold` read parameter (the ADR-0013 gating discipline). Model `ItemOption` as a
      specialization of an abstract `Fragment` subdocument (`fragmentId`, `kind`, optional
      `text`, optional attachment) so that §3's generic part model and the `sys:JSON` payload for
      new item types can sit beside typed options later without re-keying anything. Verify first
      that a `List` of subdocuments accepts subtypes polymorphically on the running store; if it
      does not, record the fallback (one list per kind) in ADR-0033 before landing the shape.
- [x] **Decide reload versus migration for removing `Response`.** TerminusDB v12 has a schema
      migration endpoint with `DeleteClass`, `CreateClassProperty`, `ChangeKey` and a dry-run
      mode that rewrites instance data with the schema. At demo scale a reload of the seed is
      simpler, but the ADR should record that the migration path exists for any deployment that
      holds real data. Note that `Cardinality` is deprecated in v12 in favor of `Set` with
      `@min_cardinality`, which is what the schema already uses.
- [x] **Generator support for subdocuments.** `scripts/generate-types.js` maps class references
      to `string`; subdocument references must inline the type. Same change in
      `generate-schema-appendix.js`.
- [x] **ADR-0017 to Accepted and implemented.** Run its three verification checks first
      (four-level inheritance, `@metadata` survival, empty abstract root). Add `DesignRecord`;
      retype `DesignNote.subject`.
- [x] **ADR-0027: Schema self-description.** `@metadata.armature.category` on every class
      (`artifact`, `relationship`, `infrastructure`); generator derives `JUNCTION_IDS` and
      `CLASS_ORDER` sections from it; the hand-maintained constants are deleted. This is the
      change CoQui's toolkit notes call the highest-leverage one.
- [x] **ADR-0018 to Accepted and implemented.** `AssessmentItem.status: ItemStatus`, required;
      `ItemInstance.status` documentation narrowed.
- [x] **ADR-0020 to Accepted and implemented.** `DesignFinding`, `FindingStatus`.
- [x] **ADR-0024: Client-supplied identifiers.** Accept `@id` on first write for any artifact;
      later writes under the same id are replacements; a write whose id exists under a different
      `@type` is rejected with 409; the hub never deletes a plugin-written document on a
      plugin's behalf (status changes replace deletion). Retire the seed script's slug convention
      or redeclare it as a client choice. Closes ADR-0016 decision 5 and ADR-0023's open
      question. Record the ADR-0016 rule that keys never include mutable fields as still binding.
- [x] **Seed data rewrite.** Items with real option text and fragment ids; varied `status` values
      so Phase 4's coverage story has something to show; one `DesignFinding`; one `DesignNote`
      on a junction document to prove ADR-0017 works.
- [x] Regenerate `types.ts` and `SCHEMA_APPENDIX.md`; commit with the schema.

Exit: `schema.json`, the ADR index, the seed, and the generated files agree. ADRs 0017, 0018,
0020, 0022, 0023, 0024, 0027 are Accepted and implemented. ADR-0019 stays Proposed.

### Phase 2: The version-control model (2 to 3 sessions) — done 2026-10-08, PR #5

**Goal.** Make the paper's "collaboration and version control" section true at the API.
**Serves:** P3 directly; P1 (process data becomes inspectable); P8 (author on every commit).

Work:
- [x] **ADR-0025: Design process data lives in the commit graph.** Accepted 2026-10-08 on
      platform checks M to T. Decides: no `version`, `createdAt`, `updatedAt` or "new version of"
      fields (ADR-0010 amended); every write is a commit whose author is the resolved `User` id
      and whose reason is a required message, carried in a JSON envelope; branches are the unit
      of parallel work; reads are at a named ref (`branch` or `ref`); history, changes and diff
      are read routes over the store; the hub wraps `apply` as a three-way merge with a computed
      base and returns 409 with the witnesses plus the source value on conflict; shared history
      is never rewritten (no reset, squash or rebase exposed or called); `/api/v1` exposes the
      bare commit id as `ETag` and accepts `If-Match` (412 when stale). Corrections to the
      merge facts previously recorded here are in §9. Who may merge and per-type merge
      filtering stay open (§6). Interim identity: an `Armature-User` header carrying a `User`
      id, replaced by ADR-0032's resolver in Phase 3.
- [x] **Routes are Hono routes.** `app/lib/api/routes/documents.ts` and `routes/branches.ts`,
      mounted by `app.ts`. The concurrency token is handled by shared helpers in
      `app/lib/api/http.ts` (`ifMatchFrom`, `setEtag`) rather than middleware, because the commit
      a response carries is known only after the store call; the effect is the same.
- [x] **Decide the shape of the data-version token.** Decided in ADR-0025 decision 7: `/api/v1`
      exposes the bare commit id in `ETag` on every response that touched the store and accepts
      `If-Match` on writes; the adapter translates to and from the store's `branch:<id>` token and
      maps `api:DataVersionMismatch` to 412. The store's header never appears in the contract.
- [x] **ADR-0055: the API layer reaches the store over HTTP.** Accepted 2026-10-08 on a reading
      of the installed client source. One `fetch`-based adapter under `app/lib/api/` owns URL
      construction, credentials, `author` and `message`, the data-version header and typed error
      parsing; the JavaScript client stays in `scripts/` and may re-enter the API layer only to
      build WOQL JSON. The two behaviors it relies on that §9 did not yet record have their
      checks: the stale data-version error body (M5) and `diff=true` on history (N2).
- [x] **Per-request store adapter and the write path (ADR-0055).** `app/lib/api/store.ts`:
      `createStore(ref)` per request; `getDocument`, `putDocument` (author, message, If-Match),
      `log`, `head`, `getCommit`, `history`, `diff`, `listBranches`, `createBranch`,
      `deleteBranch`, `apply`. Typed `StoreError` carries the server's `@type`; `app.onError`
      matches on it. Identity in `app/lib/api/identity.ts`, interim in Phase 2 (`Armature-User`
      header naming a `User`), replaced by ADR-0032's resolver in Phase 3. A provisional
      `PUT /api/v1/documents/:type/:id` exists so the walkthrough can write; Phase 3 wraps it in
      the invariants engine.
- [x] **Branch routes.** `POST /api/v1/branches` (`{ name, from: { branch } | { commit } }`,
      201 with the head), `GET /api/v1/branches` (names with heads), `GET /api/v1/branches/:name`
      (head commit). `DELETE /api/v1/branches/:name` decided in Phase 3 (ADR-0025 decision 6,
      amended 2026-10-08): never `main`, and only when another branch holds the head, else 409
      `unmerged_branch`; tests still delete their unmerged scratch branches through the adapter.
- [x] **Merge route.** `POST /api/v1/branches/:name/merge` with `{ message, from }`: computes the
      merge base from the logs and the merge commits' metadata, calls `apply`, returns the merge
      commit or `upToDate: true`; on conflict 409 `merge_conflict` with `{ id, field, base,
      target, source }` per witness, the source value read from the source head. Per-type merge
      filtering and a conflict view are not built here.
- [x] **Read at ref.** `GET /api/v1/documents/:type/:id?branch=|ref=`; `ETag` is the commit. A
      caller-supplied commit id is checked against the commit graph first, because the store
      answers a read at a non-existent commit with a 500 (check U).
- [x] **History routes.** `GET /api/v1/documents/:type/:id/history?branch=&start=&count=&diff=`
      returning `{ commit, author, message, timestamp, diff }` per entry, newest first.
      `GET /api/v1/branches/:name/changes?since=<commit>` returning `{ id, op }` per changed
      document (`insert`, `delete`, `update`).
- [x] **Diff route.** `GET /api/v1/documents/:type/:id/diff?from=<commit>&to=<commit>` returning
      the store's structural diff. List fields diff positionally in the store, so fragment-aware
      diffing stays in the plugin, as CoQui concluded.

Exit: a scripted walkthrough creates a branch from a commit, writes to it as a named author,
reads the same document at two commits, lists its history with diffs, merges the branch, and
provokes one conflict, without touching the TerminusDB API directly. **Met on 2026-10-08:** the
walkthrough is the second `describe` block of `app/lib/api/app.test.ts`, run with `npm test`
against the container; it works on scratch branches and leaves `main` untouched.

### Phase 3: Generic writes and the invariants engine (2 to 3 sessions) — done 2026-10-08, PR #7

**Goal.** One write path for every type, with every ADR-0006 constraint enforced on it.
**Serves:** P2 (constraints are infrastructure), P5 (one write path for humans and agents alike).
(As first written this also served "P4: computed fields stay correct"; ADR-0056 removed the
computed fields.)

Work:
- [x] **`PUT /api/v1/documents/:type/:id` and `POST /api/v1/documents`** (2026-10-08), one
      pipeline in `app/lib/api/write.ts`. Both are the store's `PUT` with `create=true` over a
      list (checks X1, X2b, X5): Hash-keyed junctions need no `@id`, `@capture` and `@ref` work
      within the list, the response carries the written ids, and the list fails together. The
      store's `POST overwrite=true` turned out to merge triples rather than replace (X3a), so the
      hub never uses it. An existing document is found by `@id`, or for a Hash-keyed class by its
      key fields (X1c), so a replace is recognized either way; an id held by another type is a
      409 before the store sees it. `GET /api/v1/documents/:type?field=value&count=&skip=` lists
      with filters from the template query (W1).
- [x] **Invariants engine** in `app/lib/api/invariants/` (under the API directory, since it is
      host-neutral API code): `index.ts` holds the write context, the validator registry and the
      422 `invariant_violation` response carrying every violation; `references.ts` is constraint
      0 for every type, walking into subdocuments; one module per constrained type
      (`assessmentItem`, `itemInstance`, `moduleContent`, `designFinding`). Validators see the
      whole batch and read the branch being written. Shape is the generated Zod schemas'
      job (400 `invalid_document`); `@min_cardinality` becomes `.min(n)`, so constraints 1 and 2
      are shape. Flatness is constraint 0's doing. Every CLAUDE.md constraint has a failing and
      a passing test in `app/lib/api/write.test.ts`.
- [x] ~~**Recompute hooks.** `afterWrite` for `AssessmentItem`, `ItemInstance`, `ModuleObjective`
      in `invariants/recompute.ts` names the affected modules; Phase 4 gives it a body.~~
      **Removed in Phase 4 by ADR-0056:** coverage is computed on read; `recompute.ts` is gone.
- [x] **Users and ADR-0032: Identity resolution** (accepted 2026-10-08, PR #7).
      `app/lib/api/identity.ts`: a pluggable resolver chosen by `ARMATURE_IDENTITY` (`header`
      now, carrying the caller's `externalId`; `oidc` named for later) yields claims; the hub
      resolves them to a `User` on `main`, the registry of record, by template query (check W1),
      registering one there on first encounter when the claims carry a `displayName`. The commit
      author and `createdBy` come from the resolved `User`, never from the body: set on create,
      preserved on replace. A write on a branch that lacks the `User` carries `main`'s copy in
      the same commit (W3b); identical copies merge clean (W2). `GET /api/v1/users`,
      `GET /api/v1/users/me`, `POST /api/v1/users` (main only; 409 `user_exists`). Agent users
      are `User` documents with an `agent:` `externalId`, registered by a person. The generator
      emits `CLASS_ANCESTORS` so the hub knows which classes carry `createdBy`; the same map
      serves constraint 0. The merge route reports the `InsertConflict` witness (W2d).
- [x] Identity resolution and request validation are functions the write routes call rather
      than middleware, because both depend on the ref the route resolved; the TerminusDB error
      mapping lives in the app's `onError` (ADR-0054 decision 4), which now also maps the store's
      id-prefix refusal to 400. Zod request schemas are emitted by `scripts/generate-types.js`
      into `app/lib/schemas.ts` from `schema.json`, strict objects with `@min_cardinality` as
      `.min(n)`, enums from the same `VALID_*` arrays, and references as an id or `{ "@ref" }`;
      `check:types` covers both outputs. The generator also emits the schema as data,
      `CLASS_KEY` and `CLASS_FIELDS`, which the pipeline and the reference check read.
- [x] Retired the per-type routes, `app/lib/terminusdb.ts`, `app/lib/routeHelpers.ts` and
      `app/lib/validate.ts` (2026-10-08); the `terminusdb` client package left `app/`. Nothing
      aliases them: the list route covers the eight GET routes, the write path covers the two
      POST routes, and coverage became the Phase 4 intelligence read.

Exit (met 2026-10-08): every constraint in CLAUDE.md has a failing test and a passing test
against the running store (`app/lib/api/write.test.ts`). The old per-type routes are gone.
`DELETE /api/v1/branches/:name` is decided and built: a branch goes only when another branch
holds its head, because a deletion is the one mutation the store records nowhere (ADR-0025
decision 6, amended).

### Phase 4: Design intelligence (2 to 3 sessions) — done 2026-10-08, PRs #8 to #10

**Goal.** Deliver the paper's §4 as read endpoints, starting with the four the paper names for a
quiz tool.
**Serves:** P4 directly; it is also the demo payoff for both narratives in PROJECT_CONTEXT.

Work:
- [x] **ADR-0029: Coverage algorithm** (decisions 1 to 3 accepted 2026-10-08; 4 to 6 superseded
      by ADR-0056 the same day). Defines the verdict: `Uncovered` is zero eligible items,
      `PartiallyAssessed` is one, `FullyAssessed` is two to four, `OverAssessed` is five or more.
      These are the default thresholds (`DEFAULT_THRESHOLDS` in `app/lib/api/intelligence/coverage.ts`),
      which the coverage read takes as query parameters (`fullyAssessedAt`, `overAssessedAbove`);
      no module field until two clients need modules to differ. Counts distinct items placed in the
      module's assessments, not the bank. Adopts ADR-0019's eligibility rule as the read's two
      figures (delivered: Approved items in Approved placements; projected: nothing Retired) and
      promotes ADR-0019 to Accepted. The thresholds are provisional (P9); the ADR says what would
      revise them.
- [x] ~~`deriveCoverage(ctx)` in the write pipeline~~ **Reversed the same day by ADR-0056.** Built
      first as a pre-commit recompute with the fields declared computed in the schema metadata,
      then a merge-route recompute with a resolution path for conflicts on the computed fields
      alone (platform check Z). Weighing that machinery showed the stored field was the mistake:
      a verdict is a reading of the structure, not a design fact, and a derived value in a
      versioned graph conflicts on merge without any disagreement behind it. `coverageStatus`,
      `projectedCoverageStatus` and the `CoverageStatus` enum left the schema; coverage is
      computed by the read at any ref, with the counts returned and the thresholds as parameters.
      Coverage stops being seeded at all.
- [x] **`GET /api/v1/intelligence/coverage/:moduleId`** (2026-10-08), returning the summary block
      `demo-api.md` promised, both coverage figures with their counts and default verdicts, the
      thresholds in force, the items behind each, and the objectives the module assesses without
      declaring. A course-wide form, `GET /api/v1/intelligence/coverage?course=`, returns every
      module (every module in the database when `course` is omitted).
- [x] **`GET /api/v1/intelligence/alignment?module=`** (2026-10-08): items whose `bloomsLevel`
      is below an objective they assess, with the gap in levels; objectives no item reaches at or
      above their level; objectives no activity targets; and the objectives and items that have no
      level to judge. `LearningActivity` has no level, so "activity at their level" is read as
      "any activity targets it" until the schema says otherwise.
- [x] **`GET /api/v1/intelligence/trace/:type/:id`** (2026-10-08): the lifecycle walk, evidence
      to metric, both ways from any document on it, each hop naming the field and the junction it
      went through (with the link's confidence, the placement's status, the declaration's role); modules attached as context to every objective and assessment reached; the notes
      and findings about anything reached. A metric traces to the module that declared the
      objective its item assessed, which is Narrative 1.
- [x] **`GET /api/v1/intelligence/impact/:type/:id`** (2026-10-08): every document that
      references this one, found from CLASS_FIELDS (the inverse of constraint 0), each with the
      field and, for a junction, the artifact it sits in. Platform check Y records why Optional
      and Set references are listed and filtered rather than queried.
- [x] Redundancy detection ("a new item is redundant in the bank") is deferred: it needs text
      similarity and is not structural (P4). Recorded in the routes' header comment.
- [x] A first read-only Coverage View page in the app (2026-10-08): `/` lists a branch's modules,
      `/coverage/<module>` renders the coverage read with both figures, their counts and the cut
      in force, both calling the Hono app in-process so the page is a client of the API like any
      plugin. `?branch=` reads another branch; `?fullyAssessedAt=&overAssessedAbove=` change the cut.

Exit: both PROJECT_CONTEXT narratives can be walked through on seed data using only intelligence
routes. **Met 2026-10-08:** `app/lib/api/intelligence.test.ts` walks Narrative 2 through the
coverage and alignment reads and Narrative 1 from a metric to the declaring module through the
trace read. What Narrative 1 then lacked, the commit an administration was taken from, is
ADR-0057's `asOf`, accepted and built 2026-10-18; the test now reads coverage at it.

### Phase 5: Review vocabulary: findings and attestations (1 to 2 sessions) — done 2026-10-18, PR #16

**Goal.** Give the hub a minimal, tool-neutral way to record that someone judged an artifact, so
"how those alignments were established and whether they have since changed" is answerable.
**Serves:** P1 (a judgment is a relation with properties), P5 (human and agent judgments look
alike), P8 (non-aggregation enforced).

Work:
- [x] **ADR-0028: Attestation.** Written and accepted 2026-10-18 after platform checks AA (a Hash
      key over Optional fields) and AB (fragment-level change between commits). A `User`
      gives a verdict about a design record, or one part of it, as of a commit. A relationship
      record inheriting `DesignRecord`: `subject: DesignRecord`; `fragmentId?`; `claimRef?` and
      `claimText?`, both or neither (422 `claim_incomplete`); `verdict: AttestationVerdict`
      (`Affirmed`, `Declined`); `reason?`; `asOf?` and `attestedBy?: User`, always filled by
      the hub. **The claim is optional** (decided at writing; the plan had `claimText`
      required): with one, the verdict is about the claim (CoQui, curriculum mapper); without
      one, it is an endorsement of the subject (a sign-off tool, the AI assistant's accepted
      proposal). Key: Hash over `subject`, `fragmentId`, `claimRef`, `attestedBy`, so one
      current verdict per person, part and claim is a store guarantee; no client `@id`.
      `attestedBy` is the resolved identity, filled before the replace lookup (422
      `attester_not_caller` for anyone else). A replace refills `asOf` from the head (amends
      ADR-0057 decision 5 for attestations). Staleness compares the judged part at `asOf` and
      at the ref by `fragmentId`, never walks history (a merge leaves the attested commit out of
      the target's history, AB6). The compound-target rule from ADR-0023 §5 is general:
      `DesignNote` and `DesignFinding` gain an optional `fragmentId` (one subject only, 422
      `fragment_needs_one_subject`; the fragment must exist, 422 `unknown_fragment`)
- [x] **Schema:** `Attestation`, `AttestationVerdict`, `fragmentId` on `DesignNote` and
      `DesignFinding`; regenerate types, schemas and the appendix; reload (no stored document
      changes)
- [x] **Pipeline:** fill `attestedBy` before write step 2; `Attestation` in `AS_OF_SUBJECTS`;
      refill `asOf` on an attestation's replace. Found while building: the Hash-key replace lookup
      now matches Optional key fields in the hub (a store template on one is a 500, Y2); and an
      attestation's subject may not be written in the same request (422 `subject_in_same_write`,
      added to ADR-0028 decision 5)
- [x] **Non-aggregation guard (ADR-0021).** The generic list route refuses `attestedBy` and
      `createdBy` as filter keys, and the ADR records why this one restriction lives in the
      generic layer. **Done 2026-10-18, ahead of the phase:** any field targeting `User` is
      refused (400 `person_filter_refused`), so `attestedBy` needs no change; it landed with the
      list route's hub filtering, which would otherwise have made `?createdBy=` work.
- [x] **Invariants:** an `Attestation` validator (`claim_incomplete`, `attester_not_caller`) and
      a fragment rule shared by attestations, notes and findings (`fragment_needs_one_subject`,
      `unknown_fragment`, the fragment looked up through the schema's `fragment` category). The
      `DesignFinding` validator, rule 11, has existed since Phase 3
- [x] **Read:** `GET /api/v1/intelligence/attestations/:type/:id` at a ref, each attestation with
      a derived `state` (`Current`, `Stale`, `FragmentRemoved`, `Unanchored`); the trace adds
      them to the nodes it reports. No attester parameter, no per-person count (ADR-0021)
- [x] Seed one attestation so the trace route can show "affirmed by an expert at <institution>
      as of commit X". (*Two revisions ago* needs a revision count, left open by ADR-0028: a
      merge breaks the order between `asOf` and the target's history)

Exit: an attestation written on a branch at commit A is reported stale after a write at commit B
touches the same fragment, without the plugin computing anything. **Met 2026-10-18**
(`intelligence.test.ts`): attestations made on a round branch, merged into a second branch,
then reported `Stale` there after option b changes, `Current` for option a, `FragmentRemoved`
for a dropped option, and all `Current` on the round branch and at the attested commit.

### Phase 6: Ecosystem and the research path (2 sessions) — done 2026-10-20 (PRs #24, #25 and the outcomes PR); the hub-managed attachment endpoints wait for a client with a file

**Goal.** Make the paper's §5 and §6 structurally possible: external standards by reference,
and data-first adoption by learning scientists.
**Serves:** P6, P7, P8.

**Research notes.** The precedents survey of 2026-10-20
(`docs/research/schema-precedents-and-plugin-candidates.md`, Part 1 §A and §B) names outside
vocabularies to borrow rather than invent. For ADR-0030: CTDL-ASN's graded alignment terms (exact,
broad, narrow, major, minor, prerequisite) if an `ExternalRef` is given a relation to what it
references, and CaSS's competency relations as the set designers will ask for next. For ADR-0031's
JSON-LD: the W3C Web Annotation Data Model as the shape of notes, findings and attestations (a
target, a fragment selector and a state), PROV-O for provenance, and LRMI `AlignmentObject`
(`assesses`, `teaches`, `requires`) for `assesses` and `targets`, so an export reads in vocabularies
other tools already consume.

Work:
- [x] **ADR-0030: External references and attachments** (written and built 2026-10-20; `ExternalRef` carries `system`, `identifier` and an optional `label`; `Attachment` is as drafted below with `hashAlgorithm` an IANA registry name rather than an enum; attachments also sit on every `Fragment`, whose `text` became optional; constraints 18 and 19; platform check AD). Two optional subdocument sets on
      `ArmatureDocument`, both pointing outward so nothing is duplicated in the graph.
      `externalRefs: Set<ExternalRef>` with `system` (an enum seeded with `CASE`, `QTI`, `xAPI`,
      `LTI`, `Other`) and `identifier` (URI or string). `attachments: Set<Attachment>`, a
      reference to bytes or to a revision of a tree of bytes, in a store the hub may or may not
      operate, with:
      - `store`: the backend kind, an enum seeded with `S3`, `Lore`, `Git`, `Other`, extended
        as backends appear. Naming a kind the hub does not operate is allowed; it tells a reader
        how to interpret the locator.
      - `storeUri`: which instance of that store (an endpoint or bucket), so references survive a
        deployment with more than one.
      - `container`: the repository, bucket or dataset within the store.
      - `revision`: optional, the store's own immutable version identifier for the state
        referenced (a Lore revision hash, a Git commit, an S3 version id). Present whenever the
        source is versioned.
      - `path`: optional, the file or subtree within the container at that revision. Absent for
        a reference to the whole tree at a revision.
      - `contentHash` and `hashAlgorithm`: mandatory. For a single file, the file's hash. For a
        tree, the store's root hash for that revision (Lore and Git both expose one). This is
        what makes the reference an unforgeable coordinate (P3) regardless of backend.
      - `mediaType` and `byteSize`: optional, meaningful for single files.
      - `role`: optional free text for what the reference is to the artifact (source, rendered,
        evidence, export), left as text per P9 until usage shows the categories.
      - `label`: optional.
      Subdocuments take `@key: Random`. The ADR records why attachments are references and not
      blobs (the paper's "not a content repository"), why the hash is mandatory, why `revision`
      and `path` are in the shape from day one (a simulation authoring tool must be able to say
      "this module was built against revision X of this asset tree" without a schema change),
      and that the hub-managed backend is chosen in a separate ADR when a reference client needs
      one (§6). This is the minimum P9 permits that does not foreclose versioned assets.
- [x] **ADR-0025 amendment: externally versioned artifacts** (ADR-0030 decision 6, 2026-10-20). Design process data for an
      artifact whose bytes live in an asset store is carried by the graph commits that move its
      `Attachment.revision`, each with author and reason, plus the asset store's own log reached
      through the reference. The graph is a projection of the asset history, not a replay of it
      (§2). The amendment also states the cross-reference convention: a tool that controls the
      asset store writes the graph commit id into the asset revision message when it can.
- [ ] **Attachment endpoints, in two modes** (the tool-managed validator landed with ADR-0030 on 2026-10-20; the hub does not yet verify hashes; the hub-managed endpoints are not built). For a **hub-managed** store:
      `POST /api/v1/attachments` streams bytes, computes the hash, and returns an `Attachment`
      for the caller to place on its artifact; `GET /api/v1/attachments/url` takes a reference
      and returns a short-lived URL the plugin's browser can fetch, or proxies when the store
      cannot presign. For a **tool-managed** store: the tool places the reference on the artifact
      through the ordinary write path, and the hub validates the shape, verifies the hash when
      it has read access to that store, and otherwise records the reference as unverified. The
      invariants engine enforces that `revision` is present when `store` is a versioned kind.
      The store adapter is one module behind one interface, so adding a backend does not touch
      routes or schema. The hub-managed endpoints are not built until a reference client has a
      concrete file to attach; the tool-managed path costs nothing beyond the validator and
      lands with ADR-0030.
- [x] **ADR-0031: Export profiles and schema slices** (written and built 2026-10-20: `GET /api/v1/export` with `full`, `pseudonymous` and `institutional` profiles, slices in `app/lib/api/export/slices.json`, `unresolved` references reported, re-import an operator step; the exit criterion below is met by `export.test.ts`; platform check AE). A `GET /api/v1/export?ref=&profile=`
      route producing JSON-LD (the store's native shape) for the whole graph or a declared
      slice. The documentation lists Turtle and RDF/XML content negotiation under enterprise
      pages; verify on the open-source build before promising any format beyond JSON and
      JSON-LD. Profiles: `full`, `pseudonymous` (stable tokens for `User`), `institutional`
      (institution only, per ADR-0021's cheapest option). Slices are declared as lists of
      classes in a small JSON file, so the needs-to-objectives-to-outcomes slice the paper
      describes is a configuration, not code.
- [x] **Outcomes import path** (2026-10-20, ADR-0063: constraint 20, a dataset or metric names its source; the seed carries one administration and Narrative 1 walks on `main`). `LearningDataset`, `LearningMetric` and item statistics
      (metrics whose `subject` is the item, ADR-0058, decided and built 2026-10-18) through the
      generic write route, with an invariant for `producedBy` when the assessment is Armature's.
      Seed one dataset so Narrative 1 is live end to end. A bank-wide summary read ("items by
      latest difficulty") is built when the importer or a reviewing client names the summary it needs.
      (*Built 2026-10-22 with the viewer's Coverage View as that client:*
      `GET /api/v1/intelligence/item-statistics` groups every metric about each item, newest
      administration first, and picks no "latest"; ADR-0058 carries a dated note.)
- [x] (2026-10-20) A short `docs/research-path.md` describing how a scientist would stand up a constrained
      Armature for one study: which slice, which profile, what the collection instrument writes.

Exit: an export at a commit, re-imported into an empty database, reproduces the graph; the
pseudonymous profile contains no `displayName` or `email`.

### Phase 7: Toolkit and deployment (2 sessions) — done 2026-10-21 and 22, PRs #27 to #44, except a standing hosted instance (deferred by decision 2026-10-22)

**Goal.** Make the boundary real for a second client and put a hub where stakeholders can reach
it.
**Serves:** P2 (tools-first needs a toolkit), the demo environment in PROJECT_CONTEXT.

Work:
- [x] Move generated types into a workspace package (`packages/types`), published or consumable
      by git reference; the generator writes there and `check:types` still guards drift. (Done
      2026-10-21: `@armatureproject/types`, TypeScript source with no build, exporting `.` and
      `./schemas`; the repository became an npm workspace of `app` and `packages/*`, with
      `scripts/` kept outside so the TerminusDB client resolves only there. Consumable by git
      reference; not published.)
- [x] A thin typed client (`packages/client`): fetch wrappers over the v1 routes, branch and ref
      parameters, data-version handling, and the store-error mapping (now `app.onError` in
      `app/lib/api/app.ts`; formerly `handleTerminusError`) behind the boundary. CoQui's `httpHub` becomes a consumer of it, not a reimplementation.
      (Done 2026-10-21: `@armatureproject/client`, one function per route in the reference's five
      groups, `{ data, commit }` results with the commit from the `ETag`, `ifMatch` → `If-Match`,
      `HubError` carrying the stable code and the body's details, reads typed by the new
      `ClassMap` in `@armatureproject/types`; it takes a `fetch`, and `app/lib/api/client.test.ts` runs
      every route through it over `app.request` in-process. It sends no `Armature-Version`
      until ADR-0059 is built, the next unit.)
- [x] **Contract test owned by Armature.** A test suite that starts TerminusDB as a CI service
      container, loads the schema, seeds, and exercises every v1 route and every invariant.
      CoQui's planned `armature:check` becomes a second opinion, not the only one. (Done
      2026-10-21: the `contract` job in `.github/workflows/ci.yml` runs the existing 145-test
      suite against a v12.0.7 service container after `scripts/wait_for_store.js`,
      `load_schema.js` and `seed_data.js`; `app/vitest.global-setup.mts` waits for the seeded
      database and warms it with a branch, a write and a read before the first test file. `tsc --noEmit` joined the lint job the same day.)
- [x] Containerize the hub: an entry file that serves the Hono app with `@hono/node-server`,
      behind a build or transpile step that resolves the `@/` path alias (Node cannot; the
      ADR-0054 spike needed `tsx` for the standalone check). A compose file that runs store and hub
      together. The Next.js app becomes the demo UI only, deployed
      separately or not at all. (The contract test above runs through `app.request()` against the
      service container, so `npm test` joined CI with it, before the hub was containerized.)
      (Done 2026-10-21: `app/server.ts` and `app/lib/hub.ts`; `npm run build:hub`, esbuild
      bundling the entry, the API, the workspace packages, hono and zod into one `dist/server.mjs`;
      `docker/hub.Dockerfile`, two stages, the runtime image holding Node and that file;
      a `hub` service in `docker/docker-compose.yml` behind the `hub` profile, so the
      store-only `docker compose up` local workflow is unchanged; `lib/hub.test.ts` serving the
      app over a socket and comparing with `app.request()`; CI bundles it and builds and starts
      the image. The alias had already gone: nothing under `app/lib/api/` imports with `@/`,
      and the bundle step exists because the workspace packages are TypeScript source with
      extensionless imports.)
- [x] The operator tools of ADR-0062, with the toolkit as that ADR's decision 5 planned. (Done
      2026-10-22: `check`, `delete` and `put` in `app/lib/operator/`, a command line in
      `app/operator.ts` bundled by `npm run build:operator` into `dist/operator.mjs` and carried in
      the hub's image, so a server repairs with `docker compose exec hub node operator.mjs …`.
      Bundled rather than run as a plain script, since Node cannot import the API's modules as
      they are. `check` runs the invariants engine over a whole branch with the two write-only
      rules skipped by code, and found nothing in the seed; `put --unchecked` passes the
      pipeline's `invariants: 'skip'`, which no route may pass. Building `delete` corrected the
      AC4 fact in §9. CI bundles the tools and runs them inside the hub's image.) (The same day:
      every operator commit marked `armature.operator` in its metadata, through a transient
      branch and `apply`, check AF; and `check` over the seed as a CI step after seeding.)
- [x] A shared vocabulary in the toolkit (added to this phase's list 2026-11-18, ADR-0073; done
      2026-11-19): `@armatureproject/vocabulary`, a third package with no dependencies and no build,
      holding the names every tool shows a person, the reserved words and the avoided words as
      `vocabulary.json` with its JSON Schema, and `findAvoided` and `isReserved` for a tool's own
      suite. `npm run check:vocabulary` holds the file to `docs/naming-vocabulary.md` in CI's first
      job and reports the avoided words on Armature's own pages, failing for none of them until
      each is reworded. The install check installs the package from outside the workspace.
- [ ] Deploy one hosted instance for the public demo so CoQui's recorded hub is a fallback
      rather than the source. What runs is settled and documented (`docs/deployment.md`,
      2026-10-21): the compose file's three containers on one server, the viewer public, the hub
      and the store on loopback, with the viewer container (`docker/viewer.Dockerfile`) added so
      the hub need not be published at all. Left to decide: the server (a small VPS fits the
      compose file as is; PROJECT_CONTEXT named Railway or Render), and, before any writing
      client reaches it from elsewhere, the `oidc` resolver, specified by ADR-0067 (accepted
      2026-10-30; its `Host` and `Origin` checks built 2026-10-30, the resolver itself 2026-11-05,
      the hub's public name beside the viewer to come); an authenticating proxy is a
      deployment of `header`, not the mechanism. (Server chosen 2026-10-21: a small virtual
      private server running the compose
      file as is, a DigitalOcean Droplet, over Railway, Render, Fly.io and App Platform, which
      has no persistent volumes. Rehearsed the same day on a fresh Ubuntu 24.04 VM (Lima, 2
      virtual CPUs, 4 GB), which found three gaps, now closed: no restart policy, so nothing
      came back after a reboot; operator scripts that needed Node on the server, now the
      `operator` compose service; and no TLS, now Caddy behind the `public` profile with the
      viewer moved to loopback. Measured: 375 MiB running, a 1.65 GB peak building on the
      server; Docker's published ports bypass `ufw`. `deployment.md` § "A hosted instance".
      Left: the Droplet itself, with a domain.) (Run the same day on a DigitalOcean Droplet,
      `s-2vcpu-4gb` in `nyc3`, at `armature.amosglenn.com`: a Let's Encrypt certificate on the
      first attempt, HTTPS with a redirect from HTTP, the hub's and store's ports dropped by the
      provider's firewall, back 26 seconds after a reboot. One more gap closed: the settings
      belong in `docker/.env`, since an `up` without them recreates the hub with the
      development password. Destroyed by choice afterward, so this item stays open until an
      instance is kept; standing one up is `deployment.md`'s steps.)
- [x] `docs/schema-guide.md` revised from the reference-client perspective: what a tool author
      needs to know to write and read the graph. (A first conceptual version was written on
      2026-10-08, with `docs/api.md` and `docs/how-armature-works.md`. Rewritten 2026-10-21 in
      three parts: a hub and the client; the graph, the conceptual core kept; the work of a tool,
      with reading, writing, every refusal by code and what to do with it, CoQui's mappings as the
      worked example of mapping a tool's concepts, examples through `@armatureproject/client`, export,
      runtime discovery, what to do when the schema does not fit, and a list of things never to
      do.)

Exit: a developer with the repo, Docker and the client package can write a new plugin without
reading TerminusDB documentation.

### Phase 8: The Design Graph (5 pull requests) — planned 2026-10-22

**Goal.** Draw the graph: every record on a branch at a commit in lifecycle columns, every
relationship as an edge, the intelligence reads laid over the same drawing, and Narrative 1 as a
guided walk from a cohort's result back to the evidence. The pages are the face of Armature and
the source of the figures in papers and slides, so every drawing is at a named commit and an
exported figure carries that commit. No change to the API or the schema: the viewer derives the
drawing from the schema as data and the existing reads.
**Serves:** both demo narratives in PROJECT_CONTEXT, the ICICLE audience, the reproducibility
claim of `docs/research-path.md`.

The plan is `docs/graph-view-plan.md`: the pages (the Design Graph at `/graph`, the Focus page,
the Walkthrough, figure mode), the visual language (stages, hues, glyphs, node and edge
anatomy), navigation and the relations from a selected node, the detail panel, Narrative 1's ten
steps, the lenses, the architecture (React Flow with dagre; everything read by the server, the
browser never calling the hub; every view a URL), the limits, and the five pull requests with
their acceptance criteria. Its §14 records the decisions taken on 2026-10-22, including a
Playwright smoke test in CI from the first pull request.

Work:
- [x] PR 1: the Design Graph page, the derivation and layout modules with their tests, the
      visual language documented, the browser smoke test in CI (built 2026-10-22: `app/lib/graph/`
      with 28 unit tests, the seed deriving to 37 records and 26 junction edges; `/graph` with
      the filter rail, search, the panel's Fields, About it and Referenced by, the neighbors,
      upstream and downstream relations, the URL state; `docs/visual-language.md` with the hues
      validated by the dataviz skill's checks; five Playwright tests as CI's `viewer` job)
- [x] PR 2: the Focus page from the trace read, the trace relation, attestation state and
      history in the panel, links from the Coverage View (built 2026-10-22: `/graph/<Type>/<id>`
      draws the trace with the Graph's own rules, the walk lit and the root outlined; the panel
      gains Focus, Coverage View, "View as of" and Raw JSON actions, a History tab and attestation
      states, read by the server for the selected record; the Trace relation on the Graph; every
      record on the Coverage View linked, a result as "trace this result"; four more browser tests)
- [x] PR 3: the Walkthrough and time travel (coverage at `asOf`, then and now) (built 2026-10-22:
      `lib/graph/walk.ts` orders a trace's records one stage per step with text templated from
      the classes crossed, the seed's metric walking to its ten steps in a test; the Focus page
      fills "adequate when?" from the coverage read at the dataset's `asOf` beside today's and
      "then and now" from the changes read, outlining what the branch gained since; the camera
      follows, ← → step, `?walk=n` is the URL; "trace this result" on the Coverage View opens it)
- [x] PR 4: the lenses, figure mode with PNG export and the commit stamp, the branch picker
      (built 2026-10-22: `lib/graph/lenses.ts` maps the coverage, alignment, attestations,
      outcomes and changes reads onto the drawing as marks with their words and a legend whose
      counts are the read's own, tested on the fixture and the seed; figure mode turns the
      canvas light under any theme, hides its chrome, stamps the branch, commit, view and date
      and exports a PNG through html-to-image; the branch picker in the navigation; the
      explainer's Narrative 1 figure, `docs/figures/narrative-1-adequate-when.png`, exported
      from the page; four more browser tests)
- [ ] PR 5 (when a paper or a larger store asks): vector figures, scoping, virtualization,
      and the hub-side graph read if a second client wants the derivation

Exit: Narrative 1 runs from the Coverage View's item statistic to the evidence in one walk, and
the explainer's figure for it is exported from the page with its commit.

---

## 5. ADR queue

The decision records this plan reserved or produced, in number order, with their status as of
2026-10-30, and from ADR-0065 onward as of 2026-11-15. The full index of all decision records is `schema/docs/adr/README.md`. Numbers 0035 to
0053 are research candidates (`docs/research/adr-candidates.md`), not decisions.

| ADR | Title | Phase | Status | Notes |
|---|---|---|---|---|
| 0017 | DesignRecord abstract root | 1 | Accepted and implemented | Promoted after platform checks A to C |
| 0018 | Item readiness on AssessmentItem | 1 | Accepted and implemented | |
| 0019 | Coverage accounts for readiness | 4 | Accepted 2026-10-08 | Promoted with 0029; its two figures are outputs of the coverage read (amended by 0056) |
| 0020 | DesignFinding | 1 | Accepted and implemented | |
| 0022, 0023 | Embedded parts, fragmentId | 1 | Accepted and implemented | |
| 0024 | Client-supplied identifiers | 1 | Accepted and implemented | Resolves 0016 decision 5 and 0023's open question. Its lossless-write requirement (candidate 0035) is still open; see §6 |
| 0025 | Design process data lives in the commit graph | 2 | Accepted and implemented; amended by 0030 | Reconciles the paper's model with the store; amended 2026-10-20 for externally versioned artifacts (0030 decision 6) |
| 0026 | API host and route versioning | 0 | Accepted; decision 1 amended by 0054 | Resolved the PROJECT_CONTEXT contradiction; the legacy routes it named were retired in Phase 3 |
| 0027 | Schema self-description via `@metadata` | 1 | Accepted and implemented | Replaced `JUNCTION_IDS`; `GET /api/v1/schema` built 2026-10-21 with ADR-0059 |
| 0028 | Attestation | 5 | Accepted and implemented 2026-10-18 | Generic form of CoQui's proposal, with the claim optional; Hash key over subject, fragment, claim and attester; staleness a read; `fragmentId` on notes and findings; amends ADR-0057 decision 5 for attestations |
| 0029 | Coverage algorithm | 4 | Decisions 1 to 3 accepted 2026-10-08; 4 to 6 superseded by 0056 | Counted over placements; two figures; default thresholds as parameters |
| 0030 | External references and attachments | 6 | Accepted and implemented 2026-10-20 | P6; `externalRefs` and `attachments` on every artifact, `attachments` on every fragment, `text` optional; mandatory content hash with IANA algorithm names, `revision` for versioned stores (constraint 18), a fragment has content (constraint 19); backend and hub-managed endpoints left open; amends 0025, 0033, 0002 |
| 0031 | Export profiles and schema slices | 6 | Accepted and implemented 2026-10-20 | P7, P8; implements ADR-0021's deferred section; the graph at a ref as one JSON-LD document with its reloadable schema; three profiles, HMAC tokens under `ARMATURE_EXPORT_KEY`; slices as configuration with unresolved references reported; re-import is operator work (0062); JSON-LD only |
| 0032 | Identity resolution | 3 | Accepted and implemented | Implements ADR-0015's boundary; pluggable resolver; `main` is the `User` registry; carried copies on branches; author and `createdBy` from the resolved identity |
| 0033 | Items as a tree of fragments | 1 (shape), later (generic kinds) | Accepted; shape implemented | Abstract `Fragment` subdocument; `ItemOption` as a specialization; generic kinds with `sys:JSON` payload and per-kind validation land with the first non-text item type |
| 0034 | Interaction types and renderers as versioned artifacts | When the first non-text item type is needed | Reserved, not written | `InteractionType` registry with version, data shape and renderer reference; the eight `ItemType` values become built-ins; renderer contract (H5P and QTI PCI, Portable Custom Interactions, as precedents); the hub never serves executable content from a graph document, and renderers load sandboxed under a content security policy (CSP) |
| 0054 | The API is a Hono application | 0 | Accepted 2026-10-07 | Amends ADR-0026 decision 1; host-neutral app in `app/lib/api/`, served by `app/server.ts` since 2026-10-21 (the catch-all mount until then); numbered past the reserved and candidate blocks |
| 0055 | The API layer reaches TerminusDB over HTTP | 2 | Accepted 2026-10-08 | One `fetch` adapter under `app/lib/api/`; the JavaScript client stays in `scripts/`; supersedes the "keep the JS client" decision and the earlier §3 split |
| 0056 | Coverage is computed on read, never stored | 4 | Accepted 2026-10-08 | Supersedes ADR-0007's computed field and ADR-0029 decisions 4 to 6; the graph stores decisions and observations, the reads derive the rest |
| 0057 | Records that refer to a state of the graph name its commit (`asOf`) | Before or with Phase 5 (needed by Phase 6) | Accepted and implemented 2026-10-18 | `LearningDataset`, `LearningMetric`, `DesignFinding`, Attestation; the hub fills the branch head on create, keeps it on replace, copies a dataset's onto its metrics, and validates a supplied or kept id (rule 13); closes Narrative 1's "adequate when" |
| 0058 | Item statistics are metrics about the item | With Phase 6's importer (decided early) | Accepted and implemented 2026-10-18 | `LearningMetric.subject: Optional<DesignRecord>`; `difficultyIndex` and `discriminationIndex` removed; constraint 13 checks a metric's subject at its `asOf`; the trace follows `subject` both ways |
| 0059 | Capability negotiation per request | 7 (with the typed client) | Accepted and implemented 2026-10-21; a newer revision served on a read, refused on a write | Adopts candidate 0039's capabilities half, from MCP's per-request model: dated contract revisions in `Armature-Version`, namespaced capabilities in `Armature-Capabilities`, `GET /api/v1/discover`, 400 `unsupported_version` and `unsupported_capability` listing what the hub serves; no handshake; shape changes stay a new prefix (ADR-0026). Resolves ADR-0026's deferral; gives `GET /api/v1/schema` an owner by implication |
| 0060 | Items may exist unaligned | Decided 2026-10-20, outside a phase | Accepted and implemented 2026-10-20 | Amends 0013: no minimum on `AssessmentItem.assesses`; rule 1 retired; the alignment read lists `itemsWithoutObjective`; rule 2 stands until a client shows the activity case; encouraging alignment is a §6 question |
| 0061 | Formative use of items inside activities | Decided 2026-10-20, outside a phase | Accepted and implemented 2026-10-20 | `ActivityItemLink` junction with optional `sequence` (constraint 17); counts toward no coverage; trace follows it; the module-content view nests it when built; annotates 0003, 0005, 0029 |
| 0063 | Outcome records name their source | 6 | Accepted and implemented 2026-10-20 | Constraint 20: a dataset has `producedBy` or an `externalRef`, a metric `derivedFrom` or an `externalRef`; closes the rule deferred since Phase 1; the seed gains one administration so Narrative 1 walks on `main` |
| 0062 | Operator repair is a commit outside the plugin API | 7 (the toolkit), or on the first repair that needs it | Accepted and implemented 2026-10-22 (proposed 2026-10-20) | Gives 0024 decision 5 its meaning; 0025 decision 6 holds for operators; three tools (`check`, `delete`, `put --unchecked`) reusing the adapter and the invariants engine in-process; no superuser mode and no raw query route on `/api/v1` (§8) |
| 0064 | `ActivityGroup` is `Lesson` | Decided 2026-10-22, outside a phase | Accepted and implemented 2026-10-22 | Renames the class and its two junctions (`ModuleLessonLink`, `LessonActivityLink`); constraints 3, 4 and 6 keep their numbers; the module-content read says `kind: "lesson"`; annotates 0003 and 0005 |
| 0065 | The workspace hub | After Phase 8 (`docs/workspace-hub-plan.md`) | Accepted 2026-10-30 (proposed 2026-10-28, verified 2026-10-30); built 2026-11-01 to 2026-11-12 (create, clone, push, bring in, deliver, snapshots, remove and discard); Quiver resumed on the program is the plan's last step | The hub's own code in a second mode on a person's machine; workspaces are branches created on the remote, cloned from its export and pushed back through its API; branches, merges and Users stay on the remote; passed the two-client test on Quiver, the Storyline bridge and the MCP server |
| 0066 | The workspace hub's store | With 0065 (plan step 6) | Accepted 2026-11-02 (proposed 2026-10-29); built, decision 4 taken that night (the folder is the one local store); the Windows rehearsal run on a real machine 2026-11-03 and its findings built, a synced-folder warning left to step 7 | A folder of files behind an adapter interface, TerminusDB the test bed meanwhile; amends 0055 decision 1; names TerminusDB's JSON patch as the diff route's format (decision 5); by check AI (2026-11-02) the store computes Hash identifiers rather than mapping them (decision 6) |
| 0067 | Authentication | Prerequisite of 0065 (plan §14) | Accepted 2026-10-30 (proposed 2026-10-29); decision 7 built 2026-10-30, decisions 3, 6 and 8 2026-11-01, the `oidc` resolver with discovery's `identity`, relays, the viewer's credential and `api.<site>` 2026-11-05, native sign-in in the desktop program's core 2026-11-07; decision 10 added 2026-10-30 | The `oidc` resolver, agents acting for people with a hub-written `Armature-On-Behalf-Of` trailer, services and relays; decision 7 is the loopback boundary (`app/lib/api/boundary.ts`, 403 `host_not_allowed` and `origin_not_allowed`); decision 10 confines an agent's own writes to a workspace hub |
| 0068 | Authorization | Prerequisite of 0065, built whole before its push (plan §14) | Accepted 2026-10-30 (proposed 2026-10-29); built 2026-11-01 under `header`, its `oidc` rows 2026-11-05, the migration window's close 2026-12-12 (ADR-0090); decision 9 added 2026-10-30 | `Grant` documents on `main`, branch ownership, only a maintainer merges into `main`, 403 `forbidden`; adds one class, so it lands with a schema change; decision 9: a workspace hub does not authorize, the remote refuses at push |
| 0069 | The desktop program is a Tauri shell over the hub on a Node sidecar | The workspace hub's step 7 (`docs/desktop-program-plan.md`) | Accepted 2026-11-05; built 2026-11-07 and 08; released as `desktop-v0.1.0` to `desktop-v0.1.2` on 2026-11-11, `desktop-v0.1.3` on 2026-11-16 | A small native shell (windows, the tray, the keychain, links, updates) beside the workspace hub on the Node the program carries, the two over a private channel |
| 0070 | Checks: an event feed, check runs and required checks | After the workspace hub; from `docs/lint-plan.md` | Accepted 2026-11-12; built on the hub's side 2026-11-12 to 2026-11-15, and the desktop program's editor for `checks.json`, its overrides and its showing of verdicts on 2026-11-15, released in the program's 0.1.3 on 2026-11-16 | The hub hosts checks and no rules: a pulled feed (`GET /events`), runs posted about a commit and held outside the graph, `CheckRequirement` on `main` (one class, one enum, constraints 23 and 24), the merge gate with overrides and `Armature-Check` trailers, the push gate on a workspace hub; passed the two-client test on Lint, CoQui's round check and the Structure analyzer; answers §6's merge policy in part |
| 0071 | External alignment | With `docs/crosswalk-plan.md` | Proposed 2026-11-12; awaiting review; not built | A relationship record from an objective to an item in an outside framework; adopts candidate 0042 |

ADR-0021 (non-goal) and ADR-0010 (deferrals) are amended where phases touch them rather than
superseded. ADR-0026 is amended by ADR-0054.

---

## 6. Questions to decide deliberately, not by default

These are not in any phase. Each should become an ADR when evidence arrives, and the plan names
what evidence would be enough.

- **Lossless writes across schema versions.** ADR-0024's replace semantics mean a client built
  against an older schema can read a document, edit it, and write it back without fields it does
  not know, erasing them. ADR-0024 paired itself with a Phase 3 requirement that the hub carry such
  fields forward (research candidate ADR-0035, "High"); Phase 3 shipped without it, and the
  generated request schemas reject unknown fields rather than preserving them. Evidence that
  forces it: the first schema change that adds a field to a type a deployed plugin already writes.
- **Item statistics: stored or computed?** *Resolved 2026-10-18 by ADR-0058.* They are imported
  observations, since Armature holds no responses to compute them from, but each describes one
  cohort meeting one version of the item, so they are `LearningMetric`s whose `subject` is the item
  rather than fields on it. `difficultyIndex` and `discriminationIndex` left the schema; summaries
  are reads.
- **`GET /api/v1/schema`.** *Resolved 2026-10-21: built with ADR-0059, which points at it from
  `GET /discover`.* ADR-0027 decision 4 scheduled a route returning the schema graph so a
  tool can discover types from the hub, for "Phase 2 or 3"; it was not built, and no phase owned it
  until Phase 7's toolkit.
- **How `ModuleObjective` declarations are written.** *Resolved 2026-10-18: the generic path is
  the decision, recorded on ADR-0007.* ADR-0007 decided the API would create a
  declaration "programmatically" when a designer assigned an objective to a module, and that it
  would not be created or edited directly through a UI. What was built treats it like any other
  relationship: clients write it through `PUT`/`POST /api/v1/documents`, and the seed writes seven.
  Either amend ADR-0007 so the generic path is the recorded decision (the two-client test favors
  it: a curriculum mapper and an AI design assistant would both write declarations), or add a
  rule restricting writes. Evidence: the objective and curriculum mapper reference client.
- **The ordered module-content view.** *Resolved 2026-10-22: built as
  `GET /api/v1/intelligence/module-content/:moduleId`, with the Coverage View as its first
  client. A tree of placements: an activity placed twice in one module appears at each place and
  in `repeated`; an unsequenced entry comes last (ADR-0005's note of that date). The course tree
  at one commit, the course builder's other ask, waits for that client.* ADR-0005 assigns the API the job of merging
  `ModuleActivityLink` and `ModuleLessonLink` by `sequence` into one ordered view of a
  module, with each lesson's activities in their own order. The uniqueness rules are enforced
  (constraints 3 and 4), but the composed view has not been built; clients sort the links
  themselves. Evidence: the activity and strategy designer reference client, or a Coverage View
  that shows a module's activities. *Since 2026-10-18 the course builder reference client needs
  it too, so it passes the two-client test* (`docs/research/tessera-mapping.md` §5); it is built
  when the next phase touches module content. *Since 2026-10-20 the view also nests an activity's
  formative items (`ActivityItemLink`, ADR-0061) by their own `sequence`.*
- **Filtering the list route on optional and multi-valued references.** *Resolved 2026-10-18.*
  The store answers a template query on an `Optional` enum or reference, or on a `Set`, with a
  500 (checks Y2, Y3, Y5). The list route now lists the type and filters those in the hub, then
  pages, as `Graph.where` does; Phase 5's non-aggregation guard landed with it. A WOQL query over
  the adapter replaces the full listing when a type outgrows it.
- **Merge policy** (GitHub issue #296). The store's three-way merge lands in Phase 2; what remains open is policy:
  who may merge a branch, whether findings and attestations merge without approval (CoQui's
  O-P), which needs a per-type filtered merge the store does not offer, and where a
  fragment-by-fragment conflict view lives. Evidence: a second writer on any branch, or the
  first real conflict report from CoQui's PR 6. *Noted 2026-10-26: the second writer is planned,
  Quiver, a local-first item manager in its own repository (`mossglenn/quiver`, `docs/plan.md`
  there, §3.1 and §6). Its fragment-by-fragment conflict view lives in the client; its scenarios
  7 and 8 show that the merge route applies the store's merge without running the invariants
  engine over the result, so a clean merge can violate a rule; whether the hub refuses such a
  merge or reports it is the policy to decide when those scenarios run (SESSION.md What's Next
  item 12).* *Noted 2026-10-30:* who may merge is ADR-0068 decision 4 (a maintainer of `main`;
  Proposed 2026-10-29). Running the invariants engine over the merged state, and a dry-run merge
  that returns the conflict report without a commit, are asks in `docs/workspace-hub-plan.md`
  §12 that pass the two-client test (CoQui's round merge and the outcomes importer; CoQui's
  preview). The fragment-by-fragment review is placed in the workspace hub (ADR-0065 decision 6)
  if that record is accepted.* *Decided 2026-10-30 (review B3):* the remote refuses a merge whose
  result breaks a rule, 422, checked on a transient branch before the commit, with a dry run
  (ADR-0025 decision 5, note); the workspace hub's post-merge check becomes a preview. *Built
  2026-11-01.* *Decided 2026-11-12 and built by 2026-11-15 (ADR-0070):* a merge may be made to
  wait for a tool's verdict. A `CheckRequirement` on `main` names the check, the target and the
  agent whose runs count; the merge route answers 409 `bring_in_first`, 409 `checks_pending` or
  422 `checks_failed`, takes an override with a reason from whoever may merge, and records the
  verdicts in the merge commit; a merge from `main` is not gated, nor, since 2026-12-08, a
  workspace's update from its parent. This is the mechanism for
  CoQui's "a round is merged only when every item is affirmed" and for a request for delivery
  (ADR-0068 open question 2), each as a check a tool owns. Still open: findings and attestations
  reaching `main` without approval, and the fragment-by-fragment conflict view.
- **Project boundaries** (GitHub issue #297). One TerminusDB database per course, per program, or per institution?
  Cross-database queries do not exist, and the research path wants comparability across
  courses. Evidence: a second course in any deployment, or the first research slice.
- **AI provenance beyond `createdBy`.** Whether an AI-proposed, human-accepted artifact needs
  `proposedBy` and `acceptedBy`, or whether an `Attestation` with an agent `attestedBy` already
  covers it. Since ADR-0028 (2026-10-18), a person's acceptance is expressible as a claimless
  attestation (an endorsement) of the proposed record, and the agent's own proposal as its
  `createdBy`. Evidence: the AI design assistant reference client becoming real, or a research
  question that needs the distinction. *Noted 2026-10-30:* the evidence arrived, in Quiver's
  drafter and lint agents (2026-10-28) and the MCP server plan (`docs/mcp-server-plan.md`).
  ADR-0067 decision 3 (accepted 2026-10-30, built 2026-11-01) records whom an agent acted for in a hub-written
  `Armature-On-Behalf-Of` trailer on the commit message, with the agent as the commit's author
  and the record's `createdBy`; decision 10 (2026-10-30) confines an agent's own writes to a
  workspace hub, so they reach a remote only through its push, acting for the workspace's owner.
  The proposal/acceptance distinction remains an endorsement attestation by the person
  (ADR-0028); no `proposedBy` or `acceptedBy`.*
- **Fragment ids beyond items.** Activities with steps, objectives with components, rubrics with
  criteria. ADR-0023's pattern generalizes; the plan does not apply it anywhere else until a
  tool needs it.
- **DesignDecision as a structured type.** ADR-0010's intended second layer over `DesignNote`.
  Evidence: `DesignNote.category` usage showing recurring structure, or a needs-analysis tool
  modeling the LEED tracker's columns. *The second arrived (2026-12-14): Ledger is that tool
  (`docs/ledger-plan.md`), and ADR-0093, proposed that day and revised the next, is the record: a
  `DesignDecision` in a `DecisionLog`, on the evidence of the LEED tracker's published corpus. Not
  accepted: that waits on outside evidence (ADR-0093, Verification).*
- **A fourth `DesignFinding` status** (GitHub issue #294). CoQui stretches `Dismissed` to cover a reviewer's own
  withdrawal. Evidence: a second tool needing the distinction (ADR-0018 §5's test).
- **One placement per item per assessment.** `ItemInstance`'s Hash key over `(assessment,
  implements)` means an item appears at most once in an assessment, a client never mints a
  placement id, and writing the pair again is a replace, which keeps `sequence` freely editable
  (a key that included it would orphan the old placement, and the API has no delete). Two forms
  or orderings of the same items are two `Assessment`s of the module; coverage counts distinct
  items per module, so reuse across forms counts once (ADR-0029). Evidence to reopen it: a
  container inside `Assessment` (a section, an in-assessment form) that the same item may belong
  to twice, which would change the key anyway; or the outcomes importer meeting a source that
  references one item twice in one test, which QTI permits. Decided 2026-10-08 as a timing
  decision, not a scope decision.
- **Must every item assess an objective? (Rule 1, reassessed.)** *Raised 2026-10-18; resolved
  2026-10-20 by ADR-0060: no.* `assesses` is zero or more; an unaligned item counts toward no
  objective and the alignment read lists it under `itemsWithoutObjective`; rule 2 stands until a
  client shows the activity case. The record as raised:
  (`docs/research/dq-questionbank-mapping.md` §4.1). `AssessmentItem.assesses` has
  `@min_cardinality: 1` (ADR-0013), so an item cannot exist in the hub before it is aligned.
  CoQui asked for it to be optional while `Draft`, then withdrew the ask because its items always
  arrive from Armature already aligned (§2). A second tool now shows the other case: DQ
  QuestionBank Core holds banks of questions that exist before anyone aligns them, and an
  adapter could satisfy rule 1 only by inventing placeholder objectives, which writes a fiction
  into the graph. The question is whether alignment is a precondition of an item existing, or a
  state the reads already report (an unaligned item covers nothing). Options: keep rule 1, with
  importers holding unaligned items outside the hub; optional while `Draft`, as CoQui first
  asked; or optional always, with the alignment read listing items that assess nothing. Any
  change amends ADR-0013 and is a weakening schema change, so it needs no migration; rule 2
  (`LearningActivity.targets`) follows the same reasoning and would be considered with it.
  Evidence for change: DQ, with the outcomes importer (items arriving from an LMS unaligned) and
  the AI design assistant (drafts) as reference clients. Evidence to settle it: the first real
  import of an unaligned bank.
- **Encouraging alignment without requiring it** (GitHub issue #295). *Opened 2026-10-20 by ADR-0060.* An item may
  now exist with no objective, so nothing at write time asks for alignment; the alignment read
  lists items that assess nothing. The question is how the hub encourages alignment without
  requiring it at all times. Candidates, each a decision and none built: a readiness rule in the
  invariants engine (an item, or a placement of it, may not be `Approved` while the item assesses
  nothing, the same shape as rule 10); the coverage read naming the unaligned items placed in a
  module beside its verdicts; a `DesignFinding` a client raises from the alignment read; the AI
  design assistant proposing alignments for a person to attest (ADR-0028). Evidence to act on: the
  first imported bank, and what its users do with the unaligned list (ignore it, work through it,
  or want it to block approval).
- **Items used formatively, inside activities.** *Raised 2026-10-18; resolved 2026-10-20 by
  ADR-0061:* an `ActivityItemLink` junction (activity, item, optional `sequence`; constraint 17),
  counting toward no coverage, reached by the trace and impact reads; the module-content view
  nests an activity's items when it is built. The record as raised:
  (`docs/research/quiqui-mapping.md` §4). Items reach a module only as placements in an
  `Assessment`, which requires a module and carries summative fields; a `LearningActivity` names
  the objectives it targets but cannot reference an item. So "lecture 3 polls the room with item
  X" or "this practice page asks these questions" has no place in the graph. Coverage counting
  only assessment placements is deliberate (ADR-0029); the question is whether formative use is
  in the graph at all, and how: an item reference on `LearningActivity`, an activity-item junction
  with its own `sequence`, or a formative `Assessment`. It touches ADR-0005, ADR-0019 and ADR-0029.
  Evidence already in hand: QuiQui (live polls) and Tessera (standalone questions on content
  pages), with the activity and strategy designer reference client. Decide before the ordered
  module-content view is built, since that view is where an activity's items would appear.
- **Evidence that argues against a need** (GitHub issue #293). *Raised 2026-10-20* (the precedents survey,
  `docs/research/schema-precedents-and-plugin-candidates.md`, Part 1 §A: Micropublications keeps
  *supports* and *challenges* as distinct claim-evidence relations).
  `NeedEvidenceLink.confidence` records the designer's assessment of a piece of evidence's
  *reliability* (`High`, `Medium`, `Low`, `Preliminary`; ADR-0009 decision 5), not the
  *direction* it points: a rigorous study that contradicts a need and a thin survey that supports
  it differ on both axes, and one field cannot carry both. The link's existence is read as
  support ("informed by", "grounded in"), so evidence that was weighed and found to argue against
  a need has no relation in the graph today. A designer's two workarounds are text in
  `LearningNeed.rationale` and a `DesignFinding` about the need with the evidence in `regarding`,
  which is a concern with a lifecycle, not a standing weight in the analysis. A negative
  confidence value would be the wrong fix: it conflates the two axes and loses the reliability of
  the challenging evidence. The progressive-formalization path (ADR-0010) is a second optional
  enum on the same link, `relation: Supports | Challenges`, read as `Supports` when absent, so
  no existing link changes meaning and no migration runs; a separate junction type is warranted
  only if a challenge turns out to need its own data, such as a rebuttal. Evidence to act: a
  designer recording a contradicting source in `rationale` text, or a finding used as a standing
  weight, because the graph gave them nowhere else to put it. Clients that would need it: the
  needs-analysis intake and the AI design assistant (proposing a need and the evidence against
  it). Until then the schema guide and the explainer say what `confidence` is and is not.
- **Separate API service.** *Resolved 2026-10-21 (ADR-0026 decision 4, done):* the hub runs as
  its own Node process (`app/server.ts` through `app/lib/hub.ts`, bundled by `npm run build:hub`)
  and container (`docker/hub.Dockerfile`), and Next.js no longer mounts the API; the viewer is a
  client of the hub through `@armatureproject/client`. The move was as mechanical as predicted, because
  the API was already a host-neutral Hono application (ADR-0054). Marked resolved 2026-10-22. The
  record as raised: when Phase 7's container and client package exist, the move is
  mechanical. Evidence: a plugin that cannot or should not depend on a Next.js deployment, or
  the hosted demo needing independent scaling.
- **Authentication and authorization.** How a hub knows who is asking once tools write from
  other machines, and what they may then do. Today the `header` resolver trusts the caller and
  the loopback binding is the gate, so a writing client runs on the hub's machine or its private
  network. *Evidence arrived 2026-10-26 to 2026-10-30:* four writing clients elsewhere: Quiver on
  a person's two machines, the MCP server's remote mode, the Storyline bridge on the designer's
  machine, and the workspace hub's push. *Resolved in draft by ADR-0067 (authentication) and
  ADR-0068 (authorization), both proposed 2026-10-29 and accepted 2026-10-30*, prerequisites of the workspace hub
  (ADR-0065). The build order is `docs/workspace-hub-plan.md` §14: ADR-0067 decision 7, the
  `Host` and `Origin` checks, first and on its own (built 2026-10-30, `app/lib/api/boundary.ts`);
  ADR-0068 whole and ADR-0067 decisions 3, 6 and 8 before the workspace hub's push; the rest of
  ADR-0067 (the `oidc` resolver, native sign-in, services' credentials, relaying, discovery's
  issuer) before its release. Still open in the two records: several issuers on one instance,
  the provider for a hosted demonstration, and revocation (ADR-0067); read permissions and a
  request for delivery (ADR-0068).
- **One person, several logins, and affiliation over time** (GitHub issue #298). *Raised 2026-11-08 (Amos, after the
  desktop program's Keycloak rehearsal), left open.* What is settled: the identity is the `User`
  document, whose `@id` every attribution names (commit authors, `createdBy`, `attestedBy`,
  grants) and history never rewrites; a login is bound to it by `(issuer, externalId)`, the
  provider's `sub`, which only an administrator changes (ADR-0067 decision 1, note of
  2026-10-30); `displayName`, `email` and `institution` are attributes, matched by nothing, and
  since `User` lives on a versioned `main` their value at any commit is a read at that commit.
  So a changed email needs nothing under `oidc`, whose `sub` does not change with it (under
  `header` the email is the identifier, a development arrangement). What is not settled: a
  person who changes provider on one instance (a move between institutions behind a federating
  issuer such as CILogon) gets a second `User` with nothing joining the two; there is no
  identifier that crosses instances (ORCID is the research world's, the research exporter's
  likely ask); and an export at a recent commit shows a person's current `institution` beside
  work done elsewhere. The usual shape is several `(issuer, sub)` bindings under one `User`, a
  schema change with an ADR. *Evidence that would settle it:* a person changing provider on one
  instance, or a study that must match contributors across instances or by affiliation at the
  time of the work. Until then a person's own edits of their attributes wait with `User` edits
  (the operator's `put` on `main`).
- **Which store the hub operates for attachments, and when** (GitHub issue #299). The reference shape (ADR-0030) is
  backend-neutral and versioned-tree-capable on purpose, so this question is about operations
  and timing, not about what the graph can express. Two workloads are in view and they want
  different stores:
  - *Write-once media* (evidence PDFs, item images, dataset exports) from the first three
    reference clients. Immutability and integrity are what matter. An S3-compatible bucket
    (MinIO locally) keyed by content hash satisfies the reference and is the cheapest thing to
    run next to one TerminusDB container. Likely first.
  - *Developed assets* (simulations and other complex learning objects): trees of large binaries
    edited in place by several people over many revisions, where the development history is
    itself design process data. This is a version-control workload. A content-hash bucket cannot
    express a tree at a revision, who changed it, or why; a versioned asset store can. The tool
    building such objects may bring its own store, which the tool-managed reference path
    accepts. Whether the hub should *also* operate a versioned asset store, so that tools without
    one can still get their assets under version control through Armature, is the real decision
    here. Evidence: the first tool that develops multi-file assets on Armature, or a partner
    institution that already keeps course assets in a VCS.

  **Epic's Lore was evaluated on 2026-10-06** (v0.10, [github.com/EpicGames/lore](https://github.com/EpicGames/lore))
  and is the leading candidate for the developed-assets store. Its design matches that workload
  closely: BLAKE3 content addressing and full-hash revision ids give unforgeable coordinates
  (P3) and a Merkle root per revision, which is exactly what `Attachment.contentHash` needs for
  a tree; commits carry author and message, so an asset revision can be inscribed like a graph
  write; content-defined chunking and sparse working copies are built for large binaries edited
  in place; a stable per-file identity that survives moves mirrors the fragment-id idea; a
  repository is a hard access partition, which bears on the project-boundary question above;
  presigned URL minting is restricted to service accounts, which is the hub's position; and
  there is an npm SDK. Reasons not to operate it *yet*: three of the last four releases carried
  breaking API changes and the roadmap places 1.0 after 2026; the server needs QUIC and gRPC
  ports, TLS certificates, and OIDC whenever auth is enabled, with no published container image
  and S3 backends compiled into a custom binary; and the npm SDK is a native FFI addon on four
  platforms. None of these affect the reference shape, which is why the shape lands now and the
  operation waits. It is not a TerminusDB replacement under any reading: it has no data model,
  schema, referential integrity or query language, and merges files rather than fields. If
  adopted as a hub-managed store, branching and merging of *design relations* stay in the graph;
  the asset store's branches, if used, belong to the asset tool's workflow and are named in the
  reference like any other revision coordinate.

  **slash-builder/bitchain was evaluated on 2026-10-07** and is not a candidate: a one-person,
  local-first Rust CLI aligned to Lore's storage format with no server, no HTTP or S3 path, no
  revisions or history, a private-registry dependency, and no releases. One thing from it is
  worth keeping. Its `context`, a 16-byte logical identity assigned once at ingest and kept
  separate from the content hash so the slot stays stable while its bytes change, is the same
  split as Armature's `fragmentId` plus attachment reference, and Lore's per-file identity is a
  third instance. Three independent content-addressed designs reaching the same separation of
  stable identity from content is evidence that ADR-0023's `fragmentId` and ADR-0030's reference
  shape are the right pair, and that `fragmentId` must never be derived from content or
  position.

---

## 7. Sequencing

CoQui's sequencing is in its own repository; what a client acts on is `docs/client-changes.md`.

---

## 8. What the plan declines to do

Recorded so the decisions are inherited rather than rediscovered.

- No CoQui vocabulary in the schema: no round, grid, claim version, workflow state, or reviewer
  role. They map onto branches, `claimRef`, `ItemStatus` and `User` at CoQui's boundary.
- No per-type write routes once the generic path exists. Type behavior is a validator, not a
  handler.
- No "new version of" relation, `version` field, or timestamp fields. The commit graph is the
  record (ADR-0010, ADR-0025).
- No per-person aggregate, filter or endpoint, anywhere (ADR-0021).
- No merge *policy* beyond the store's own conflict detection until a second writer exists. The
  merge route itself is cheap and lands in Phase 2.
- No reimplementation of what the store provides: history, diff, patch, time-travel, merge and
  optimistic concurrency are wrapped, not rebuilt.
- No structured replacement for any free-text rationale field without usage evidence (ADR-0010).
- No import or export *format* work beyond JSON-LD. QTI, CASE and xAPI are referenced, not
  implemented; translating to them is plugin work. *Decided 2026-10-20: the first exporter
  plugin targets text2qti's plain-text syntax (v0.8.0, August 2026; Markdown-based text to a QTI
  1.2 package that Canvas imports; multiple-choice, true/false, multiple-answers, numerical,
  short-answer, essay and file-upload items; per-choice feedback, points, groups and titles).
  It was chosen over a Storyline spreadsheet exporter because it reaches an LMS that the outcomes
  importer can read results back from (the Canvas Outcome Results API), so one LMS closes
  Narrative 1 end to end; because its syntax, read in reverse, models a plain-text importer that
  assigns `fragmentId` on parse; and because emitting its text reaches Canvas without writing
  QTI. It lives outside this repository; the hub's part is ADR-0031's export route and
  profiles, and the exporter is the first consumer of the Phase 7 client package (since
  2026-10-26 it is milestone 4 of Quiver, the local-first item manager, `mossglenn/quiver`,
  rather than a plugin of its own). What it loses
  on the way out (`fragmentId`, `assesses`, `purpose`, item identity across re-exports) is the
  evidence ADR-0031 needs about what an export profile must carry beside the format.*
- No raw query route and no superuser mode on `/api/v1` (ADR-0062, proposed 2026-10-20, accepted 2026-10-22). A
  `POST /api/v1/query` taking the store's query language would couple every client to TerminusDB
  (ADR-0055) and make ADR-0021's non-aggregation guard unenforceable; a bypass header would make
  every constraint conditional. Ad-hoc questions are the intelligence reads, the list filters and
  ADR-0031's declared slices; operators query the store with its own credentials and tools. Repairs
  the API's rules prevent are made from outside it, as new commits, never by rewriting history.
- No binary content in the graph. Files and asset trees are referenced by content hash and
  revision coordinate and live in a content-addressed store behind the API or in a store the
  tool manages; the store is a backend, never a schema fact.
- No replay of an asset store's history into the graph. The graph records the revisions that
  matter to design, with author and reason; the asset store keeps the rest, reachable through
  the reference. Branching and merging of design relations happen only in the graph.
- No executable content served from a graph document. Behavior reaches a tool only as a
  registered, hashed, versioned reference, loaded sandboxed. Item documents carry data, never
  code.
- No item type whose parts cannot be enumerated generically. A tool that does not know an item
  type must still be able to list its fragments, read their text, fetch their media, and attach a
  finding or attestation to one.

---

## 9. Platform facts this plan relies on

Checked on 2026-10-05 against the TerminusDB documentation at terminusdb.org (topics: version
control, schema, documents, diff and patch, collaboration, access control, installation), the
server release notes for v12.0.0 to v12.0.7, and the installed client source. Items marked
*corrected* contradict something written earlier in this repository or in the CoQui handoff.
The same pages are now vendored under `docs/vendor/terminusdb/` (see `VERSION.json` for the
pinned docs commit and release), so future checks can diff rather than re-read.

**Versions**
- Server: v12.0.7, released 2026-08-10. Compose pins `terminusdb/terminusdb-server:v12.0.7`
  (done in Phase 0; it previously used `latest`).
- Client: the npm package was renamed from `@terminusdb/terminusdb-client` to `terminusdb` at
  12.0.3; current is 12.0.5 with bundled TypeScript types. `scripts/` uses `terminusdb` ^12.0.5
  (updated in Phase 0); `app/` has no client at all since Phase 3 (ADR-0055).
- Client internals (read 2026-10-08, `terminusdb@12.0.5`, for ADR-0055): every method is a URL
  built by `ConnectionConfig` and dispatched through axios; database, branch, ref and custom
  headers live on the instance; a write given a data version stores it in the instance headers
  and never clears it, and `copy()` does not carry those headers; errors are thrown as a plain
  `Error` with the server's JSON fields concatenated into the message; `DocHistoryParams` does
  not include the `diff` option the server added in v12.0.5.

**Version control** (Phase 2)
- Branch creation accepts an `origin` that is a branch head *or* a commit path
  (`org/db/local/commit/<id>`); the client uses the commit when `ref()` is set.
- Reads at a commit use the `local/commit/<id>` path and are read-only.
- *Corrected:* `apply` is a three-way merge with field-level conflict detection, and the merge
  is rejected rather than resolved. Earlier statements that TerminusDB lacks a three-way merge
  (CoQui handoff §4, and the first draft of this plan) were wrong for v12.
- *Corrected (2026-10-08, checks P and Q):* `apply` takes `before_commit` and `after_commit` as
  bare commit ids (commit paths are `api:NotValidRefError`) and does not compute the merge base;
  the caller supplies it. A conflict is HTTP 409 with `api:status: api:conflict` and witnesses of
  the form `{ "@id", "<field>": { "@op": "Conflict", "@expected": <base>, "@found": <target> } }`;
  the source branch's value is not in the witness. The vendored docs' `@before`/`@after_left`/
  `@after_right` shape is not what the store returns. `rebase` replays commits, gives them new
  identifiers, and leaves the old commit readable at its old id; `POST /api/rebase/<X>` with
  `rebase_from: <Y>` rebases X onto Y (the vendored page reads the other way).
- Branch creation from a commit path starts the branch at that commit with the same identifier
  (check O). Deleting a branch keeps its commits readable at `local/commit/<id>`; the DELETE
  needs a `{}` body when sent with a JSON content type, else 500 (check T).
- A commit's existence is checked by reading `ValidCommit/<id>` from `local/_commits` (200 or
  `api:DocumentNotFound`). A document read at a commit path that does not exist is a 500
  `api:InternalServerError`, so the hub validates commit ids before using them as refs (check U).
- The commit schema (`local/_commits`) declares `parent` as `Optional<Commit>` and `metadata` as
  `Optional<sys:JSON>`. A merge commit made by `apply` has one parent and does not record the
  source commit; the hub records it as `{ armature: { mergeSource } }` in the commit's metadata,
  which `apply` accepts in `commit_info` and `/api/log` returns. `/api/history` entries carry no
  metadata, and a `metadata` query parameter on a document write is ignored (check V, ADR-0025
  decision 5).
- Document history: `/api/history/<path>?id=<doc>&diff=true` returns the commits that touched one
  document, with author, message, identifier, timestamp, and since v12.0.5 the structural diff.
- Diff: `/api/diff` takes two data versions (branch names or commit ids) and an optional document
  id; list fields diff positionally (`CopyList`, `SwapList`).
- Patch: applying a patch whose `@before` no longer matches returns 409 with `api:PatchError` and
  `api:witnesses`. This is the behavior CoQui's handoff relied on.
- *Verified (2026-10-08, check Z):* a conflict on a field is cleared by restoring the base value
  on the target in a new commit: `apply` with the same `before_commit` and `after_commit` then
  succeeds, the source's value lands, and the target's other changes are kept. Verified for the
  merge recompute ADR-0029 decision 6 called for; nothing uses it since ADR-0056.
- *Verified (2026-10-18, check AB):* a one-option edit diffs as `options: [{}, {text: SwapValue}]`,
  by position (AB1). A replace with identical content makes a commit, appears in the item's
  history and regenerates subdocument ids (AB4). Comparing fragments by `fragmentId`, nested `@id`s
  removed, at two commits reports exactly the changed fragment (AB2) and nothing for a reorder
  (AB5). After `apply`, the branch commit is absent from the target's history of the document
  (AB6), yet still readable, and the comparison from it to the target's head holds (AB7).
  Attestation staleness (ADR-0028 decision 7) is that comparison, never a history walk.
- Change requests are an unmaintained dashboard feature, not an API.
- Reset and squash exist; reset moves the head and keeps commits.

**Writes, identity and concurrency** (Phases 2 and 3)
- *Verified (2026-10-20, check AE, for ADR-0031):* the schema graph is readable at a commit path;
  every instance document at a commit comes back in one read with no type given; a branch created
  with no origin is empty, with a schema graph of one entry; the schema the store returns is **not**
  the schema it accepts, since it decorates every `Set` with `@max_cardinality: "inf"` and refuses
  that as `api:BadCast`, so an export drops the decoration before emitting the schema; with that
  done, the schema loads into the empty branch and every exported document posts back in one
  request with its `@id`, Hash-keyed records and nested subdocument ids included, and the two
  states compare equal once nested ids are removed (they regenerate).
- *Measured (2026-12-08, outside the checks):* from 12.0.8 the schema graph has no stable order. Reads
  of one unchanged schema return its classes in an order that changes (19 orders in 50 reads on
  12.0.8, 12.0.9 and 12.1.0-rc6; one on 12.0.7), so paging it with `skip` and `count` can miss
  classes. Instance documents kept their order. Reported as
  [terminusdb/terminusdb#2724](https://github.com/terminusdb/terminusdb/issues/2724). The hub reads the schema in one request, never in
  pages, and `normalizeSchema` sorts the entries, so `GET /schema` and the export are the same at
  every read of a commit. 12.1.0-rc6 also leaves out the `@max_cardinality: "inf"` of check AE5.
- *Verified (2026-10-20, check AC, for ADR-0062):* the document API's `DELETE` is refused with
  400 `api:SchemaCheckFailure` while another document references the target; otherwise it answers
  204 and is a commit carrying the given author and message, after which the document is gone
  from the branch and still readable at the commit before. A `GET` of a missing document answers
  HTTP 200 with a 404 envelope in the body (`api:DocumentNotFound`); the adapter reads the body.
  (*Corrected 2026-10-22:* it did not. The text body passed through as the document until
  building ADR-0062's `delete` showed a write reusing the deleted id refused as `type_conflict`;
  the adapter's `request()` now raises the embedded status.)
- *Verified (2026-10-22, check AF, for ADR-0062's operator marker):* a change made on a transient
  branch cut at a target's head (`origin` a commit) and applied onto the target with
  `commit_info.metadata` is one commit there with that author and metadata, for an insert and for a
  document delete alike; its parent is the target's previous head. The transient commit stays
  readable by id once its branch is deleted, on no branch. An apply of an empty diff answers 200
  and makes no commit.
- *Corrected:* the JavaScript client sets `author` from its connection user and provides no
  override on any write method. The HTTP document API accepts `author` and `message` query
  parameters on `POST`, `PUT` and `DELETE`. All store calls from the API layer go over HTTP
  through one adapter, with the resolved `User` as author on every write (ADR-0055).
- `POST` inserts and errors on an existing id unless `overwrite=true`; `PUT` replaces and errors
  on a missing id unless `create=true` (upsert). `@capture` and `@ref` allow intra-batch
  references.
- `TerminusDB-Data-Version` is returned on every operation and accepted on writes for optimistic
  concurrency. Independently, the server retries a transaction up to three times when the branch
  head moved during it (`TERMINUSDB_SERVER_MAX_TRANSACTION_RETRIES`), so concurrent writers do not
  fail unless they pass a data version. *Corrected (2026-11-06, check AO):* they do not fail then
  either. A data version stale on arrival is refused (check M), but writers sent at once at one
  version all land, every round, whether they insert different documents or replace one (AO1, AO2; verdicts since 2026-11-16, FAIL on 12.0.7 by this defect):
  the retry does not check the version again, so a replace can lose an update with every writer
  told 200. The source at v12.0.7 says why: `before_write` (`src/core/api/api_document.pl`) compares
  the versions ahead of `with_transaction`, and `retry_transaction`
  (`src/core/transaction/database.pl`) reruns only the body. Measured the same day: with
  `TERMINUSDB_SERVER_MAX_TRANSACTION_RETRIES=0`, v12.0.7 and v12.0.9 land one writer and answer the
  rest 500, so the retry is the cause there. v12.1.0-rc2 lands all four with
  `TerminusDB-Transaction-Retry-Count: 0`, retries off or on: nothing retries there, and from reading
  the source its commit queue orders the writes while `before_write` runs before anything is enqueued,
  the queue's module not comparing the version. Older servers do not send that header. `main` shows no
  change to this that day. Only an `@id` is settled among concurrent writers, one winner and the rest
  `DocumentIdAlreadyExists` (AO3). ADR-0032 decision 3, note of that day, relies on AO3; ADR-0025
  decision 7's note of that day records what the hub does about the rest. Retries at 0 would make
  the store refuse the losers on the pinned version, across processes, but it fails plain concurrent
  writes too, answers them 500, and stops working on 12.1, so it is not the fix. *Built (2026-11-06):*
  the hub's per-branch write queue, `Store.exclusive`; the store behaves as AO says, and every write
  through one hub waits its turn. `writeQueue.test.ts`. *Confirmed (2026-11-07):* a defect, by
  TerminusDB's maintainers, the fix planned for 12.1.0
  ([terminusdb/terminusdb#2637](https://github.com/terminusdb/terminusdb/issues/2637)); what the hub
  does when it lands is ADR-0025 decision 7's note of that day. *Fixed in the 12.1.0 candidates
  (2026-12-08):* on 12.1.0-rc3 and 12.1.0-rc6, of 4 or 16 replaces of one document sent at once at
  one version exactly one commits and the rest are `api:DataVersionMismatch`, with no update lost in
  230 rounds on each; 12.0.9 does not have the fix. A replace that changes nothing is answered 200
  without a commit, even beside one that lands; AO2 had counted those as lost updates and now writes
  a new value every time. The pin and the queue stay as they are until 12.1.0 is released.
  12.1.0-rc7 (2026-12-10, the whole script) passes AO1 and AO2 as well.
- *Verified (2026-10-08, check M):* the token is `branch:<commit-id>` on a branch read and
  `commit:<commit-id>` on a read at a commit, and the id is the log head. A write with a stale
  token is HTTP 400 `api:DataVersionMismatch` (not 409); a bare commit id as the token is HTTP
  400 `api:BadDataVersion`. `/api/v1` maps the stale case to 412 (ADR-0025 decision 7).
- Access control is role-based at organization and database scope. No per-branch permissions
  exist, and only basic authentication is documented for self-hosted use. Branch write
  exclusivity is therefore a hub convention, as the CoQui handoff assumed.
- *Verified (2026-10-08, check W):* the document API's template query works over HTTP as a
  `POST` with `X-HTTP-Method-Override: GET` and a body `{ type, as_list, query }`, returning the
  matching documents and the data-version header, `[]` when nothing matches (W1, W1c). `apply`
  of a commit that inserted a document the target already holds with identical fields succeeds
  and makes no commit, since the patch is empty (W2, W2b); the same id inserted on both sides
  with different fields is a 409 with a witness `{ "@op": "InsertConflict",
  "@id_already_exists": "<iri>" }` rather than a per-field witness (W2d). A list body on `POST`,
  and on `PUT` with `create=true`, commits every document in one commit, including a reference
  from one to another (W3, W3b). ADR-0032 rests on these.
- *Verified (2026-10-08, check X):* a `PUT` list with `create=true` writes a Hash-keyed document
  that carries no `@id`, deriving the id from the key fields, and a second write with the same
  key fields replaces it in place (X1, X1c); `@capture` and `@ref` resolve within both a `POST`
  list and a `PUT` list (X2, X2b); both return the written ids as full IRIs in input order; a
  list with one bad document writes nothing (X5). **`POST overwrite=true` does not replace: it
  merged the old and new values of a field into a list (X3a), so the hub never uses it.** `GET`
  with `ids=[...]`, as a query parameter or in a method-override body, returns the documents
  that exist and silently drops the rest (X4, X4b). The generic write path rests on these.

**Schema** (Phase 1)
- *Corrected (2026-10-07):* the store does **not** check the class of a referenced document. A
  field typed `X` accepts any existing document; only a reference to a missing document is
  rejected (`references_untyped_object`). `scripts/platform_checks.js` check L reproduces it.
  Typed references are documentation and generator input; the API enforces the class as a generic
  invariant on every write (ADR-0014 and ADR-0017 amended, CLAUDE.md constraint 0). The earlier
  statement that typing `DesignNote.subject` gave "schema-enforced referential integrity" was true
  only of existence.
- `@subdocument` classes must use `@key` `Random` or `ValueHash`; their IRIs nest under the
  parent; they cannot be retrieved, updated or referenced independently. Verified: they return
  inline by default (no `unfold` needed); a `List` typed to an abstract subdocument accepts
  subclasses polymorphically; `sys:JSON` on a subdocument round-trips; a replace of the parent
  regenerates every subdocument id (checks D to J, `scripts/platform_checks.js`).
- *Verified (2026-10-20, check AD, for ADR-0030):* a `Set` of subdocuments declared on an abstract
  class, added to the schema while instances exist, loads without clearing and is inherited by a
  leaf; an enum inside a subdocument round-trips; a document written before the field existed
  reads back with no field (an empty `Set` is absent); a required field weakened to `Optional`
  loads with instances present; a `Set` of subdocuments inside a `List` subdocument round-trips
  (an option with an attachment and no text); a no-op replace regenerates nested subdocument ids
  at every depth, so two states compare equal only once `@id` is removed throughout, which
  `fragments.ts` does; changing an attachment's hash changes exactly the fragment that carries it.
- A client-supplied `@id` is honored under an explicit `@key: Random`; `POST` under an existing
  id fails with `api:DocumentIdAlreadyExists`; `PUT` replaces; `@capture` and `@ref` resolve
  intra-batch references including to Hash-keyed junctions (check K; the seed uses it).
- `@shared` (v12.0.6) is a regular document with reference-counted cascade deletion. Not needed
  by this plan.
- `@metadata` accepts arbitrary JSON; the documentation recommends nesting it one level deep,
  which is the `@metadata.armature.*` shape ADR-0017 and ADR-0027 use. A `ReplaceClassMetadata`
  migration operation exists.
- `@inherits` forms a DAG; multiple inheritance is allowed when shared properties agree; key
  strategies are not inherited.
- `Cardinality` is deprecated in favor of `Set` with `@min_cardinality` and `@max_cardinality`.
  The schema already follows this.
- `@documentation` may be a list of language-tagged objects, as the schema already does.
- A schema migration endpoint (`/api/migration/<path>`, with `dry_run`) rewrites instance data
  alongside the schema: `DeleteClass`, `CreateClassProperty` with defaults, `CastClassProperty`,
  `ChangeKey`, `MoveClass`, `ExpandEnum` and others. Weakening changes (new optional fields, new
  classes) need no migration.
- `@unfoldable` and field-level `@unfold` expand linked documents on read with cycle detection.
  Considered for the trace route in Phase 4; not used. The trace and impact reads use a
  cached reader (`app/lib/api/intelligence/graph.ts`) over ordinary document reads: per request,
  and since 2027-01-01 a type's listing at a commit across requests (GitHub issue #422).

**Documents API** (Phases 2 to 4)
- `GET` supports `type`, `id`, `ids`, `skip`, `count`, `as_list`, `unfold`, `minimized`, and a
  template `query` sent via `X-HTTP-Method-Override: GET`. The client exposes `skip`, `count` and
  `query`.
- *Verified (2026-10-08, check Y):* a template filters on a required reference field (Y1). A
  template on an `Optional` reference field is a 500 `api:InternalServerError`
  (`unknown_type_casting_error` in the server log), and so is a template on a `Set` reference
  field, whether the value is one member or an array (Y2, Y3). The intelligence reads therefore
  look documents up by an Optional or Set reference by listing the type and filtering in the hub
  (`Graph.where`); a WOQL query over the adapter replaces that when a type outgrows a list.
- *Verified (2026-10-18, check Y):* the same holds for enums, which the store treats as classes:
  a template filters on a required enum field (Y4) and is a 500 on an `Optional` enum field (Y5).
  A template on an `Optional` string field filters (Y6). The list route filters `Optional` enum
  and reference fields and every `Set` in the hub.
- *Measured (2026-10-23, no lettered check, since it is a cost and not a behavior):* `/api/history`
  walks the branch's log until it has `count` commits that touched the document, so a document
  touched rarely costs a walk of the whole log per page: on a `main` of 439 commits, 4.7 s for 20
  entries, 1.8 s for 5, 0.28 s for 1, while the log itself lists 500 commits in 0.7 s. The hub
  keeps a history answer by the head it was read at (`app/lib/api/memo.ts`), and the viewer
  streams a selected record's reads after the page rather than waiting for them. A WOQL query
  over the commit graph is the candidate when a store's history outgrows the memo.
- *Verified (2026-10-18, check AA):* a Hash key may include `Optional` fields (AA1). Absent fields
  are not confused with each other (`fragmentId: "b"` alone and `claimRef: "b"` alone hash apart,
  AA2, AA3); a second insert of the same key fields is `DocumentIdAlreadyExists` (AA4); `PUT
  create=true` with no `@id` replaces in place, with every optional key field absent too (AA5).
  ADR-0028's key relies on it.
- *Verified (2026-11-02, check AI):* a Hash id is computable from the key fields. The store builds
  the Lexical string of the key, each value as a full IRI for a reference (under `@base`) or an
  enum value (under `@schema`), a string or an integer as itself, an absent `Optional` as the
  literal `+none+`, joined with `+` and percent-encoded except for the unreserved characters and
  `!$&'()*,;=@` (AI1); the id is the class name, `/`, and the lower-case hexadecimal SHA-256 of
  that string (AI2, AI3). A Set in a key is order-independent and, empty, hashes as `+none+`
  (AI4); no Armature key holds one. ADR-0066 decision 6's first branch relies on it.
- Turtle and RDF/XML content negotiation appear under enterprise-labeled pages; treat JSON and
  JSON-LD as the guaranteed export formats until verified.

**Connections** (2026-10-25)
- *Verified (2026-10-25, check AG):* the store answers `Connection: Keep-Alive` with no `Keep-Alive`
  header naming a timeout (AG1) and closes an idle connection about two seconds after its answer
  (2002 ms, AG2). Node's fetch (undici), told no timeout, keeps an idle connection for four, so
  for about two seconds a pooled connection looks reusable to the hub while the store is closing
  it. A request written in that moment fails with `fetch failed`, `UND_ERR_SOCKET` "other side
  closed": seen in CI and locally on 2026-10-23, and reproduced on 2026-10-25 by sending a second
  read at idle gaps swept from 1990 to 2012 ms in steps of 0.2 ms (1 of 110 failed, at 1993.6 ms;
  71 gaps at whole milliseconds from 2030 to 2100 all succeeded, since the pool usually sees the
  close first). The race itself has no lettered check, as it takes minutes to show once. The
  adapter sends a read once more after 50 ms (`app/lib/api/store.ts`); a write is never resent,
  since the store may have committed it, and the caller's `If-Match` is what tells. Giving the
  hub's fetch a keep-alive timeout under two seconds would close the window for writes too, at
  the cost of `undici` as a dependency; not done while a dropped write has not been seen.
  *Changed (2027-01-01):* the hub keeps no connection (the next entry), so the window never opens,
  and the resend is gone (ADR-0087 decision 8, later change).
- *Verified (2027-01-01, check BH; GitHub issue #439):* on one kept connection the store gives every
  chunked answer after the first about 40 ms late, about 50 ms against about 8 on a fresh
  connection, a listing (BH1a) and a read by id (BH1b) alike: every answer carrying documents is
  chunked. A refusal, framed by a `Content-Length`, is not late (BH2). A packet capture from the
  hub's container shows why: the store sends the answer's body, then holds its last chunk, five
  bytes (`0\r\n\r\n`), until the hub acknowledges the body, which the hub's kernel delays 40.4 ms;
  on a fresh connection the acknowledgment goes at once and the two segments follow each other.
  Nagle's algorithm on the store's socket meets a delayed acknowledgment on the hub's, so nothing
  the hub sets on its own socket helps (Node cannot set `TCP_QUICKACK`). Through fetch some pooled
  calls are late and some are not (3 of 7 in BH3; five of the seed's twelve listings), which is why
  the cost looked like alternation; with `Connection: close` none is, and the store closes the
  connection after its answer (BH4). Seen inside the compose network and from the Mac alike. Since
  then the adapter sends every call on a fresh connection (`app/lib/api/store.ts`): the seed's trace
  read through a hub on the Mac went from 495 to 242 ms, medians of 15 one at a time. A store that
  wrote its last chunk with the body, or set `TCP_NODELAY`, would let the hub keep connections again;
  reported as terminusdb/terminusdb#2773, with the same stall on v12.1.0-rc9.

**Commit messages** (2026-10-30)
- *Verified (2026-10-30, check AJ):* a message ending in git-style trailers, sent as the write's
  `message` query parameter, comes back byte for byte from `/api/log` and `/api/history` (AJ1); a
  trailing newline, CRLF line endings and non-ASCII text are kept as sent (AJ2 to AJ4). The hub's
  history route returns it unchanged after a `POST /documents` (`app/lib/api/write.test.ts`, the
  trailer cases). ADR-0065 decision 5's push trailers rely on it.
- *Verified (2026-10-31, check AM):* `/api/log` at `local/commit/<id>` lists from that commit back
  (AM1); `/api/history` at a commit path is a 500 (AM2), so a document's history is read only at a
  branch, and the hub proves an answer belongs to one head by reading the head before and after it
  (`GET /documents/:type/:id/history`, 503 `branch_busy` after three moving reads).
- *Named, not written:* AH (a native TerminusDB build a desktop program could ship beside
  itself) and AI (reproducing TerminusDB's Hash identifiers from a record's key fields) are named
  by `docs/workspace-hub-plan.md` and ADR-0066 but have no code yet. AH is no longer needed
  before ADR-0065's acceptance (its Verification), since under ADR-0066 the workspace hub's store
  is a folder of files; AI runs before the plan's step 6, the file-backed store (ADR-0066
  decision 6).

**A database the hub creates** (2026-11-01)
- *Verified (2026-11-01, check AN):* `GET /api/db/admin/<db>` answers 404 for an absent database
  and 200 for a present one (AN1, AN2); creating one that exists is a 400 naming
  `api:DatabaseAlreadyExists` (AN3); a new database's `main` already holds one `InitialCommit` by
  `system` (AN4). The adapter's `ensureDatabase` relies on all four: a workspace hub created its
  own database on the first clone while TerminusDB was its test bed (until ADR-0066 decision 4,
  2026-11-02); the tests' scratch databases rely on it since.

**What one write request holds** (2026-11-01)
- *Verified (2026-11-01, check AL):* one document write takes 500 documents in 0.2 s (AL1) and
  9.6 MiB in 0.9 s (AL3), each as one request and one commit, and more above the hub's caps,
  2000 documents and 19 MiB (AL4), so the batch cap of 500 and the 10 MiB body limit are the
  hub's own; a `@ref` listed before its `@capture` resolves (AL2a), as does one inside a Hash
  key's fields (AL2b). The push's split rule uses the hub's cap as its part limit
  (`app/lib/api/workspace/split.ts`).

**A merge checked before it commits** (2026-11-01)
- *Verified (2026-11-01, check AK):* `/api/apply` ignores a `TerminusDB-Data-Version` header on
  the target: a stale token lands (AK1, 200 `api:ApplyResponse`), as does the head's (AK2). So
  the merge route cannot condition the checked result on the head it checked against; it reads
  the head again before the apply and answers 409 `branch_moved` when it moved, leaving the
  one-request window the operator's repair and a branch delete already accept (ADR-0025
  decision 5, note). *Since 2026-11-06* that read and the apply are in the branch's write queue,
  so the window is a second hub's or the operator's only (decision 7, note of that day).

**Checks for plugins** (2026-11-12, ADR-0070 accepted the same day)
- *Verified (2026-11-12, check AP):* a class with a required `sys:JSON` field and a Hash key over
  three fields, two `Optional`, loads; its four key combinations are four ids, each check AI's
  formula (AP1); a JSON value with nesting and every JSON type reads back structurally equal
  (AP2), but its keys come back in an order of the store's own, which changed between runs, and
  `1.0` as `1` (AP2b), so a hash of such a value is over a canonical form of the value read; a
  top-level `null` is refused, an array, a string or a number accepted (AP2c); a replace swaps
  the value whole, keeping no removed key (AP3); the class and its records survive an export
  reloaded (AP5). *Undocumented (AP4):* the store's diff patches inside a JSON value, a changed
  key as `SwapValue`, a list of scalars as `CopyList`, `PatchList`, `KeepList`, and a list of
  objects of equal length as a plain array of positional patches, `[{}, {"on": {...}}]`, which
  the vendored page covers with one sentence ("Arrays allow index swapping") and
  `app/lib/api/filestore/patch.ts` neither emits nor applies. *Since 2026-11-15 it applies it
  (`applyPatch`, held to AP4's patch as the store gave it; ADR-0070 decision 12) and still does not
  emit it: each store's patch passes through unchanged.*
- *Verified (2026-11-12, check AQ):* the log returns an `apply` commit's metadata and its one
  parent, so a merge is recognizable from the log alone (AQ1); commits written in turn on three
  branches, read from each head back to a common base and taken once each by identifier, come
  out in the order written when sorted by timestamp, which has seven decimals (AQ2); a branch
  cut from `main` has no commit of its own (AQ3); a deleted branch's log is
  `api:UnresolvableAbsoluteDescriptor` while its commits stay readable by id (AQ4); a large write
  sent before a small one on another branch is stamped after it, as it lands (AQ5, three rounds);
  listing 25 branches takes 7 ms and reading every head at once 70 to 390 ms over four runs (AQ6). The
  file-backed store stamps commits with `Date.now()`, so to the millisecond: 191 of 200 commits
  written in turn on two in-memory branches shared the previous commit's stamp. ADR-0070's open
  question 1 weighs these.

**A schema migration over kept data** (2026-12-08, ADR-0084's Verification)
- *Verified (2026-12-08, check AY):* `MoveClass` renames a class no field names in one operation:
  its documents keep the key part of their ids and references held through a parent class follow
  (AY1). *Documented otherwise:* on 12.0.7 it is refused for a class any field is typed to
  (`not_a_class_or_base_type`, AY2) or whose document is in another's Hash key
  (`hash_key_changed`, AY3), and `dry_run` reports success for both, so a dry run does not show
  that a migration will land. Every migration is refused while the schema has a `Set` with
  `@min_cardinality` and no maximum (AY4), as `DesignFinding.subject`, `DesignNote.subject` and
  `LearningActivity.targets` are. `UpcastClassProperty` from a class to its parent is a 500 (AY5).
- *The sequence that works (AY6):* a schema write that widens the fields typed to the class to a
  parent class and lifts the minimums; one migration that sets the Hash classes with a reference
  in their key to `Random`, moves the class and sets them back to `Hash`, a class keyed on another
  Hash-keyed record last; a schema write that narrows the fields and restores the minimums. A
  Hash-keyed record that names a renamed one gets a new id, check AI's formula over the new names.
  Tried once by hand on the real schema and the seed, outside the script: `LearningObjective`,
  `AssessmentItem` and `Lesson` each renamed and renamed back, 6 to 11 seconds a rename, leaving
  the 71 documents and the schema as they were and the operator's `check` with no violation.
- *What it records (AY7):* the author and message sent, not the metadata, so an operator's marker is
  not kept; the commit's `migration` field holds the operations.
- *Merging after it (AY8):* two branches migrated apart and merged from their common ancestor
  conflict (`InsertConflict`) on renamed records when either side had edited one; a branch not
  migrated merges into a migrated `main` with a 200 and its edits to renamed records are lost;
  merged from a copy of the ancestor migrated the same way, both sides' edits are kept. A branch
  with nothing unmerged conflicts at its next edit if it was migrated beside `main`, cannot take
  `main` in if it was left alone, and merges if it was cut again from the migrated `main` (AY9).
  ADR-0084's later change of that day therefore migrates only `main`.
- *Verified (2026-12-08, check AZ):* at the commit before a rename the old id, the whole state and
  the schema read as they did, and the new id is a 404 (AZ1, AZ2; the same through the adapter
  itself in the run on the seed). `/api/history` does not cross the rename: each id has its own
  side (AZ3).
- *Later releases (2026-12-08, the script run on each):* 12.0.9 gives the same verdicts. On
  12.1.0-rc6 AY2, AY4 and AY6a pass, so the whole rename is one migration, and the merge from a
  branch not migrated is a 409; AY3 and AY5 still fail. *Corrected (2026-12-08, later):* this said
  that AO2 fails on that candidate and the store can still lose an update there. It cannot, as far
  as was measured; the check was wrong. See check AO above. 12.1.0-rc7 (2026-12-10) gives rc6's
  verdicts: AY2, AY4 and AY6a pass, AY3 and AY5 fail.

**Target alignment** (2026-12-09, ADR-0071's Verification, before its acceptance)
- *Verified (2026-12-09, check AR, through the hub on the seed; `app/lib/api/intelligence.test.ts`,
  since it reads the hub's attestations read and list route):* an objective carrying one
  `ExternalRef`, a claim about that alignment and an endorsement, both `Current` with `asOf` at the
  objective's commit, and still `Current` after the objective is rewritten unchanged; once a second
  `ExternalRef` is added, both read `Stale`, the claim scoped to the first alignment too (AR1). A list
  filter on `externalRefs.identifier` or on `externalRefs` is 400 `unknown_field` (AR2).
- *Verified (2026-12-09, check AS, on prototypes of ADR-0071's classes in the scratch database):* an
  outside target Hash-keyed over two strings mints check AI's formula over `[framework, identifier]`
  for URIs with `/`, `:`, `#`, `?`, `&` and `%`, a plain code and non-ASCII text, and both strings read
  back as written; an alignment to it is AI's formula over the two full IRIs, and
  `filestore/ids.ts` encodes the same characters, so a client and the file-backed store compute both
  ids (AS1). A template on a required string field is applied by the store, exactly: a framework URI
  does not match one it is a prefix of (AS2). With the hub's staleness rule applied to the store's
  reads, a verdict on an alignment stays `Current` when a second alignment of the same subject is
  written and goes `Stale` when the alignment is replaced with its key unchanged and a new
  `judgedHash` (AS3); a refreshed `statementHash` on the outside target keeps the target's id, leaves
  the verdict `Current`, and leaves the alignment's `judgedHash` different from it (AS4).

**The renames of ADR-0086** (2026-12-09, its Verification, before its acceptance on 2026-12-10)
- *Verified (2026-12-09, check BA, on a record shaped like `DesignFinding`):* `MoveClassProperty` renames
  a required string field with documents present (BA2). `MoveClass` of a class no field is typed to and
  `MoveClassProperty` of its text field go in one migration, with a sign-off Hash-keyed over a reference
  to it set to `Random` and back around the move; the sign-off's new id is check AI's formula over the
  renamed record (BA4). *Documented otherwise:* on 12.0.7 `MoveClass` of an enum a field is typed to is
  refused (`not_a_class_or_base_type`), and `dry_run` reports success (BA1), as for a class (AY2); an
  enum has no parent to widen the field to, so AY6's way round does not apply. `CastClassProperty`
  between two enums, or from an enum to `xsd:string`, loses every value (`instance_not_cardinality_one`,
  with a `Default` too). *The sequence that works on 12.0.7 (BA3):* a migration that creates the new enum
  and an `Optional` field typed to it; a write copying each value into it; a migration that deletes the
  old field, renames the new one and deletes the old enum; a schema write making the field required.
  BA1 is to be run again on 12.1.0, where AY2 passes.
- *Run again (2026-12-10, on 12.1.0-rc7):* BA2 to BA4 pass. BA1 still fails, and differently: the
  migration is accepted and commits, and the field's type or its values are wrong, where 12.0.7 refused
  it and left the branch unchanged. A `MoveClass` of an enum is therefore not used until a release
  passes BA1; the release's migration copies the values (BA3).
- *Reported (2026-12-11):* it is the values. On rc7 the migration answers 200 with
  `instance_operations: 0`; the schema holds the renamed enum and the field is typed to it, but every
  stored value is still the old enum's IRI (`@schema:Status/Open`), and a read returns that IRI as the
  value. Nothing later refuses it: inserts and replaces under the new enum succeed, and writing the same
  schema again with `full_replace=true` succeeds. With no documents the rename is correct. Reported as
  [terminusdb/terminusdb#2731](https://github.com/terminusdb/terminusdb/issues/2731), asking for either
  the values rewritten or the migration refused while any document holds one.
- *Answered (2026-12-11, read 2026-12-12):* a TerminusDB collaborator agrees that it should do one or
  the other, expects to take it up after the first 12.1.0 release, and judges it non-critical for now.
  So 12.1.0 is expected to fail BA1, and the breaking release's migration is planned with the copy of
  the values (BA3).

**Removal in place of an ending mark** (2026-12-10, ADR-0085's open questions 5 and 6, before the
choice between the mark and removal)
- *Read first:* the docs synced that day (`patch-endpoint.md`, the 12.0.7 release note, the `Foreign`
  type in `schema-reference-guide.md`, the 12.1 changelog). Since 12.0.7 `POST /api/patch` takes
  `Insert` and `Delete` beside field patches in one commit; a `Foreign` type has "no referential
  integrity checking"; 12.1.0-rc4 made squash apply report a delete against an edit (#2665).
- *Verified (2026-12-10, check BB, on a unit, a placement Hash-keyed over its ends, a note naming
  records in a `Set` and a sign-off Hash-keyed over one):* a `DELETE` of several ids is checked in the
  state it leaves and is one commit: the unit listed first with everything naming it goes, the unit
  and its placement alone are refused while others name it (BB1). A required, an `Optional`, a `Set`
  and a `Foreign` field holding the unit's own IRI each stop a `DELETE`; a `Foreign` field holding an
  IRI under another base and a string do not (BB2). The whole removal, the note's `Set` rewritten by
  `ForceValue`, three `Delete`s and an `Insert` of the note saying why, is one commit through
  `/api/patch`, with the author and message given (BB3). A string pointer names the removed unit,
  which is readable at the commit kept beside it; pointers to ids that never existed are taken; a
  schema write adds pointer fields with records present (BB7). A branch that removed a unit and wrote
  a pointer to it merges when the pointer is a string or a `Foreign` IRI under another base, and not
  when it is a `Foreign` value equal to the removed id (`deleted_object_still_referenced`), which is
  a reference to apply though unchecked on insert (BB8). The removed id's `/api/history` lists the
  removal (with a `null` diff), and the diff across it says `Delete` for it (BB9). A removal merges
  into an unchanged branch (BB10).
- *Documented otherwise, on 12.0.7 and 12.1.0-rc7 alike:* a patch's `Delete` does not refuse a
  referrer as `DELETE` does: it removes the edge from every record that names the deleted one, an
  `Optional`, a `Set` and a required `Foreign` field included, leaving the last short of its schema,
  and refuses only a required reference (BB4). The diff endpoint writes a `Set` change as `SwapList`,
  which `/api/patch` answers 500, and a `SwapValue` of a whole `Set` conflicts, though the docs say a
  patch is in the diff's form; `ForceValue` works (BB5). `/api/patch` does not hold
  `TerminusDB-Data-Version` and answers with none (BB6, INFO). A removal merged into a branch where a
  new record names the removed one commits, and the merge strips the edge from that record, which the
  merged branch never touched (BB13).
- *Fixed in 12.1.0-rc7, not in 12.0.7:* a removal merged into a branch that edited the record
  meanwhile (BB11), and an edit merged into one that removed it (BB12), apply on 12.0.7 without a
  conflict, the edit lost; on rc7 both are 409 `DeleteEditConflict` and the target is unchanged.
- *Verified (2026-12-10, check BC, on 12.0.7 and 12.1.0-rc7 alike), BB13 by the kind of reference
  and both ways round:* a record naming the unit, written on a branch and merged into a `main` that
  removed it, is refused for a required field, one inside a Hash key, an `Optional` and a `Set` alike
  (400 `references_untyped_object`, BC2). A removal merged into a `main` where such a record was
  written meanwhile is refused for the two required kinds (400 `instance_not_cardinality_one`) and
  commits for an `Optional` and a `Set`, the edge stripped (BC1, FAIL). So a merge's own check is
  needed for those two kinds, written on the receiving side since the base; a `Set` with
  `@min_cardinality` is refused when the removed record was its only member.
- *What follows for the hub:* a removal's pointer is a string or a `Foreign` IRI under another base;
  a removal through `/api/patch` lists and rewrites every referrer itself and checks the head inside
  `Store.exclusive`; a merge carrying a removal has to find a new reference to the removed record
  itself on either release, and a concurrent edit itself until 12.1.0 is pinned. What the API, a
  workspace's push and update, and the merge route need beyond the store is read in ADR-0085's
  question 5 (2026-12-10), moved unchanged to its Context on 2026-12-11.

**A merge of a document whose list of parts differs in length** (2026-12-23, GitHub issue #277;
terminusdb/terminusdb#2675)
- *Verified (2026-12-23, check BF, on 12.0.7, a record shaped like `AssessmentItem`):* when one side adds
  or removes an option and the other changes the same item (its stem, another option, a plain field),
  apply answers success and the item stays exactly as the target had it, every change from the source
  gone, with no witness. With option ids left out, as the store draws new ones on each replace, every
  such case loses the source's change when the branch whose list changed takes in the other's; an option
  removed loses it both ways (BF1b). With ids echoed from a read, an option added against another
  option's edit, or removed against one, still does; an option added at the start is refused by the
  write itself, 400 `SubmittedDocumentIdDoesNotHaveExpectedPrefix` (BF2b). The controls pass: a
  same-length merge lands both edits and a stem changed on both sides conflicts (BF1a, BF2a). The fix
  is in the 12.1.0 candidates; BF has not been run on one.
- *What follows for the hub:* the merge route compares each document both sides changed with what
  landed on its transient branch and reports a field that lost a side's change as 409 `merge_conflict`,
  dry run included (ADR-0089, note of 2026-12-23; `app/lib/api/lostChanges.ts`,
  `app/lib/api/mergeLists.test.ts`).

**A branch keeps the schema it was made under** (2026-12-23, GitHub issue #278; ADR-0095)
- *Verified (2026-12-23, check BG, on 12.0.7, its own scratch database):* the schema graph is per branch,
  so a schema written on `main` leaves a branch made earlier as it was, and the added class reads as 404
  there (BG1). That branch takes in `main` while `main` holds no record of the class (BG2a), and once it
  does, the store's apply answers 400 "Schema check failure" with witnesses and no error type (BG2b).
  The same schema written on the branch keeps its data (BG3), is one commit (BG4) whose data diff is
  empty (BG6), and then the branch takes in `main` (BG5) and merges back into it (BG7). The document API
  takes `author` and `message` for that write, and no commit metadata.
- *What follows for the hub:* a merge brings the source's schema when it only adds to the target's,
  written as a commit just before the merge commit, and answers any other refusal of the store's schema
  check as 409 `schema_differs` (ADR-0095; `app/lib/api/schemaMerge.test.ts`).
