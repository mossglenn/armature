# ADR-0074: A Path Read, With Paths in the Request Over Design Records Only

> **In brief.** Many questions a tool asks of a design are walks along its relationships: from an
> item back to the evidence behind its objective, from an objective through its prerequisites and
> theirs, from a module to every metric about its items. Today the hub answers a few such walks as
> fixed reads (the trace, the impact read), and a tool asks anything else by reading the whole design
> with `GET /export` and walking it in its own code. This decision adds one read,
> `GET /api/v1/intelligence/paths`, that takes the walk in the request, in a small grammar: steps
> along the schema's reference fields, forward or backward, a step repeated a bounded number of
> times, and filters on fields with a fixed list of values. The hub checks every step against the
> schema and walks only among design records, so a step to a person, and with it a tally by person,
> cannot be written at all. It answers with the paths found, each node summarized, at one commit, on
> either kind of hub. Lint's three prerequisite rules are its first users. Accepted on 30 November
> 2026, its seven open questions decided as recommended, and built the same day.

## Status

Accepted (2026-11-30, Amos, its seven open questions decided as recommended). Proposed the same day,
drafted at Amos's request to complete Lint's remaining steps. SESSION.md item 18 holds this read
until "the first graph-native plugin is built", and Lint is built (L1 to L3, 2026-11-22 to 30);
Lint's decision 2 of 2026-11-22 kept its three prerequisite rules waiting for this read, so that Lint
would be one of the clients the read is tested against rather than hand-coding traversals over the
export. Amos decided the questions on a decision page together with four of Lint's own about its
prerequisite rules, which are recorded in `mossglenn/armature-lint`'s `docs/plan.md` §2.

> **Note (2026-11-30): built** the same day, as decided: `intelligence/paths.ts` (the parser and the
> walk) and the route in `routes/intelligence.ts`, the capability with the limits as its settings,
> client revision 2026-11-30 and `intelligence.paths` in `@armature/client`, tested in `paths.test.ts`
> and compared across both stores in `filestore/contract.test.ts`. Building settled these points,
> each open to overrule:
>
> - **`from` names one class**: a class name, or ids that all belong to one class, so the first
>   step is checked against a known class; ids of several classes are `bad_path`.
> - **A backward step names a concrete class**, whose documents can be listed; an abstract one
>   (`DesignRecord`) is `bad_path`. A backward step is allowed where the field's declared target and
>   the walk's class overlap either way (the walk at `DesignRecord` after `>subject` may step back
>   along `ItemInstance.implements`); the store's answer holds only documents that name the node.
> - **A repetition must end at the class it starts from** (or a kind of it), so it can be taken
>   again; `{0,n}` keeps the paths that took it no times.
> - **A refusal names the step** in `details.step` beside the message.
> - **Limits are checked as the walk goes**: the steps and a repetition's `max` before anything is
>   read, the starts after the class is listed, the paths and the nodes reached at each step.

**Annotated by ADR-0076** (2026-12-11, accepted, not yet built): after `>prerequisite` the walk is at `AlignmentTarget`,
and the field before it is renamed, so the first worked path is written
`(<PrerequisiteRecord.target >prerequisite:LearningObjective){1,10}`. The second,
`>assesses >generatedBy <NeedEvidenceLink.need >evidence`, is accepted as written, since `generatedBy`
moves to `AlignmentTarget`, and it now reaches the need behind any target (ADR-0076 decisions 1 and
4). The grammar needs no change.

> **Note (2026-12-11), from the review of 2026-12-08 (G2-20):** this record also annotates ADR-0021,
> noted there the same day: the refusal of a step to a person (decision 3) is a second
> non-aggregation guard beside the list route's.

**Choices open to overrule, closed** (2026-12-11, Amos, the review of 2026-12-08, step 7, G5-15 and
G6-27): every choice made in building that this record left open to overrule stands as built, and none
is overruled. Of its seven, six are confirmed and one stands with a correction: the note under decision 2.

## Context

**There is no query route, and there will not be one.** ADR-0062 decision 6 refuses a raw query
route on `/api/v1`, and `docs/research/graph-questions.md` (2026-10-28) gives four further reasons: the
read rules (non-aggregation, ADR-0021; export profiles and slices, ADR-0031) concern what a question
computes, which inspecting a query string cannot decide; the workspace hub's file-backed store has no
WOQL (TerminusDB's query language), so a tool built on queries would fail there (ADR-0066); a query
leaks the store's names and shapes, which ADR-0059's versioning cannot shield; and private queries
skip the two-client test.

**The questions tools ask have a few shapes.** The same document catalogues 38 questions. More than
half are fixed paths (A: an item's evidence, every module that places an item), closures (B: every
prerequisite of an objective at any depth, prerequisite cycles), something missing (C) or conditions
on fields along a path (D: items below their objective's Bloom's level, prerequisites above the
objective that needs them). Questions across time (E) are history, changes and reads at a commit,
combined in the tool; whole-graph algorithms (F) are an export and a graph library in the tool;
three per-person tallies (G, questions 36 to 38) must be refused. It concludes that shapes A to D need
one capability with four features (forward steps, backward steps, a bounded repetition, filters),
and leaves this record two choices: declared paths, configured on the hub the way export slices are,
or paths in the request in a small fixed grammar.

**Who asks.** Lint's three remaining rules (`docs/lint-plan.md` §13): `prereq.cycle` (a closure that
returns to its start), `prereq.bloom-descends` (a prerequisite above the Bloom's level of what needs
it: one hop with a field on each end) and `prereq.assessed-before-taught` (an objective assessed in a
module before its prerequisite is taught: a hop, then the modules each side reaches). The
Whyfinder's chain from an item to the evidence behind it, and its weakest-link confidence along that
chain (`docs/demo-coverage.md`, ideas 1 and 2), is a fixed path of four hops. The reference-client
table's objective and curriculum mapper asks for "transitive prerequisite queries"
(`PROJECT_CONTEXT.md`). Crosswalk names "a standards read, or a path read" for its roll-up (ADR-0071).
The two-client test is met by Lint and the curriculum mapper on closures, and by Lint and the
Whyfinder on fixed paths with fields at each end.

**What the hub already has.** The intelligence reads walk the graph in hub code over
`intelligence/graph.ts`'s `Graph`: every read at one commit (the request's `branch` or `ref`
resolved once, the ETag naming it), documents cached for the request, and a backward step answered by
`Graph.where`, which the store filters for a required scalar reference and the hub filters for an
Optional or a Set (platform checks Y2 and Y3). That code runs unchanged over the file-backed store.
`summarize()` gives each node the attributes the reads report, none of them a person. The list route
already refuses a filter on a `User` field of a design record (400 `person_filter_refused`,
ADR-0021).

**A read must stay a read.** On a workspace hub every request whose method is not `GET`, `HEAD` or
`OPTIONS` must carry the pairing key (`localToken.ts`, ADR-0065 decision 7), and authorization
(ADR-0068) treats such requests as writes to check. A read sent as `POST` with the path in its body
would need an exception in both.

## Decision

1. **A path read, with the path in the request.** `GET /api/v1/intelligence/paths?from=<start>&path=<path>`
   with `branch` or `ref` as every read takes them, under a capability of its own,
   `armature/intelligence.paths`, on both roles. It writes nothing, needs no pairing key and is open
   to whoever may read the branch. Paths are not declared on the hub: a tool brings its own, so a new
   question needs no configuration change and no request to whoever runs the instance.

2. **The grammar.** `from` is either a comma-separated list of document ids, or one class name,
   meaning every document of that class at the ref. `path` is a sequence of steps separated by
   spaces:

   | Step | Means |
   | --- | --- |
   | `>field` | Forward: the documents the current node's reference field names (one, or each of a Set or List) |
   | `<Class.field` | Backward: the documents of `Class` whose reference field `field` names the current node |
   | `…:Class` | After either step: keep only the nodes that are instances of `Class` or a subclass, and continue from that class |
   | `…[field=A\|B,other=C]` | After either step: keep only the nodes whose enumeration fields hold one of the values named |
   | `( steps ){min,max}` | The steps in the parentheses taken between `min` and `max` times, every count in that range yielding paths |

   Every step is checked against the schema as data (`CLASS_FIELDS`, `CLASS_ANCESTORS` in
   `@armature/types`) before anything is read: the field must be a reference field of the class the
   walk is at (forward) or of the named class, whose declared target the walk's class is or inherits
   from (backward); a filter's field must be an enumeration field of the class reached, its values
   that enumeration's. A path that fails is 400 `bad_path`, naming the step and why. Repetitions do
   not nest, and there is no "no such step" condition (§Open questions 6).

   > **Note (2026-12-11), closing a choice left open to overrule (the review of 2026-12-08, step 7):**
   > a backward step is taken when the field's declared target and the walk's class are related either
   > way, the walk's class inheriting from the target or the target from it; only documents that name
   > the node come back, so no wrong class can (Status, note of 2026-11-30; `parsePath` in
   > `intelligence/paths.ts`). Kept as built; no test holds the wider case yet.

   For example, `from=LearningObjective&path=(<PrerequisiteRecord.objective >prerequisite){1,10}` is
   every objective's prerequisites to ten levels, and
   `from=AssessmentItem/x&path=>assesses >generatedBy <NeedEvidenceLink.need >evidence` the
   Whyfinder's chain.

3. **Only among design records.** A walk starts at, passes through and reaches only documents whose
   class is a `DesignRecord` (artifacts and relationships, ADR-0027's categories), along fields whose
   declared target is one. A step along a field that targets `User`, such as `createdBy` or
   `attestedBy`, is 400 `person_step_refused`; one along any other field leaving the design records
   (a `Grant`, a `Workspace`, a `CheckRequirement`) is 400 `path_outside_design`. The grammar has no
   grouping, counting or sorting, so questions 36 to 38 cannot be written: each needs a step to a
   person. The refusal is by construction, as `graph-questions.md` asked, not by analyzing what a
   question means; and as ADR-0021 decision 3 says of every such refusal, it is friction, since a tool
   can still count from an export.

4. **A path never visits a node twice, and says when it would have.** Each path is the sequence of
   nodes from one start. When a step would reach a node already on the path, the path ends there,
   holding that node as its last, with `cycle: true`, and is not extended. So a closure always ends,
   and a cycle is reported where it closes rather than walked until a limit: a prerequisite cycle is
   a path whose last node is a node already on it.

5. **The answer.** `200` with the ETag of the commit read, and:

   ```json
   {
     "from": ["LearningObjective/distinguish-bias-types"],
     "path": "(<PrerequisiteRecord.objective >prerequisite){1,10}",
     "paths": [
       { "nodes": ["LearningObjective/distinguish-bias-types", "PrerequisiteRecord/…", "LearningObjective/describe-model-training"] },
       { "nodes": ["…", "…", "…", "…", "LearningObjective/distinguish-ai-approaches"] }
     ],
     "nodes": { "LearningObjective/distinguish-bias-types": { "id": "…", "type": "LearningObjective", "label": "…", "bloomsLevel": "Analyze", "state": "…" } }
   }
   ```

   Every complete path is listed once, in a stable order (by start, then node by node); a start with
   no path is listed in `from` and in no path. Each node appears once in `nodes`, as the other
   intelligence reads summarize it (`summarize()`), with every enumeration field it holds besides
   (a prerequisite's `prerequisiteType`, a link's `confidence`), and never a field that names a
   person. Nothing else of a document is returned; a tool reads a document it needs in full by id at
   the same commit.

6. **Limits, refused rather than cut.** The hub publishes its limits in the capability's settings and
   refuses a request beyond them with 422 `path_too_large`, naming the limit, rather than answering
   part of it: a check must never read part of an answer as the whole (a cycle past the cut would
   pass unseen). The starting limits: at most 12 steps, a repetition's `max` at most 10, at most 1,000
   starting documents, 5,000 paths and 20,000 nodes reached in one request.

7. **Hub code over the `Graph`, on either store.** The walk is a module in `intelligence/` over the
   request's `Graph`, so every read is at one commit and cached, and it runs unchanged on the
   file-backed store. No WOQL: SESSION.md item 4's trigger (a store too large for the hub's walks)
   applies here as it does to history.

8. **A client revision.** A dated entry in `docs/client-changes.md`, a revision in `REVISIONS`, the
   route in `docs/api.md` with its codes, and `intelligence.paths(from, path, at)` in
   `@armature/client`, taking the path as a string; no path builder until a second tool asks for one.

## Alternatives considered

- **Declared paths**, named in a file on the hub as export slices are in `slices.json`. A new question
  would be a configuration change, never an API change, and every path would be one an operator
  accepted. Rejected as recommended: a tool's author could not ship a question without asking every
  instance's operator, a workspace hub would need the same file, and safety does not need it, since
  the grammar cannot express a step to a person whoever writes it.
- **A prerequisites read** (`GET /intelligence/prerequisites/:id`, the closure in both directions,
  with cycles named). Smaller, and enough for Lint and the curriculum mapper. Rejected as
  recommended: the Whyfinder's chain and Crosswalk's roll-up would each want a read of their own,
  and the catalogue's shapes A to D are one mechanism; this is the narrow fallback if the grammar
  proves too costly to keep (§Open questions 1).
- **`POST` with a JSON body.** A structured path, no encoding in a query string. Rejected as
  recommended: a read sent as `POST` needs the pairing key on a workspace hub and passes
  authorization's write check, so both would need a read-by-`POST` exception, and a browser
  preflights it. `GET` with the path as text keeps it a read everywhere (§Open questions 2).
- **Each tool walks the export.** What Lint L1 does for its other rules. It needs no hub change, but
  every tool keeps its own traversal, the hub never learns which questions recur, and Lint's decision
  2 chose not to for these rules.
- **A query language** over Armature's model (a GraphQL schema generated from `schema.json`).
  `graph-questions.md` names it as the safe form if a richer language is ever justified by evidence;
  nothing here needs it.

## Open questions

**Amos decided all seven on 2026-11-30, each as recommended;** the Decision section records them, and
the options are kept here as the record of what was weighed.

1. **Paths in the request, declared paths, or a prerequisites read** (decision 1). *Recommendation:*
   paths in the request: one capability for the shapes A to D, no operator step, safe by
   construction.
2. **How the path travels** (decision 1). *Recommendation:* `GET` with the path as text, keeping it a
   read on both roles; alternatives `GET` with the path as JSON in the query (exact but unreadable in
   logs and documents), or `POST` with a read exception in `localToken.ts` and authorization.
3. **Where a walk may go** (decision 3). *Recommendation:* design records only, refusing a step to a
   person and a step out of the design; the alternative refuses only `User`, letting a walk reach
   grants, workspaces and requirements, which no client asks for.
4. **What a revisit does** (decision 4). *Recommendation:* the path ends at the revisited node, marked
   `cycle`; the alternative drops such paths, which leaves a cycle invisible to a tool that asked for
   a closure.
5. **Over a limit** (decision 6). *Recommendation:* refuse with 422 `path_too_large`; the alternative
   answers the first paths found with `truncated: true`, which a check could misread as whole.
6. **"No such step" and nested repetitions** (decision 2). *Recommendation:* neither until a client
   needs one; Lint's three rules need neither, and the catalogue's shape C is mostly answered by the
   coverage and alignment reads. Each can be added under the same capability with a revision.
7. **What a node carries** (decision 5). *Recommendation:* the summary plus every enumeration field;
   the alternatives are the summary alone (a prerequisite's type and a link's confidence lost, which
   the Whyfinder and Lint read) or ids alone (every tool reads each node again).

## Verification

No platform check is needed: the read uses only document reads the hub already makes (`Graph.get`,
`getMany`, `where`, with checks Y2 and Y3 behind `where`). Tests on building, in the contract suite
over the seed and over a scratch branch:

- the parser: each step form, each filter, a repetition's bounds; `bad_path` for an unknown class or
  field, a field that is not a reference, a backward step whose target the walk's class does not
  reach, a filter on a field that is not an enumeration or a value outside it, a nested repetition;
- `person_step_refused` for `>createdBy`, `<Attestation.attestedBy`, and questions 36 to 38 written as
  closely as the grammar allows; `path_outside_design` for a step to a `Grant`;
- on the seed: the four prerequisite records give two chains two hops deep; the Whyfinder's chain from
  an item reaches its evidence with each link's `confidence`; a filter keeps only `Hard`
  prerequisites;
- on a scratch branch with a prerequisite cycle: the closure ends with `cycle: true` at the objective
  it started from, and a start outside the cycle reaches it and stops;
- `path_too_large` for each limit; the ETag names the commit read, and `ref` reads an older one;
- the same answers from the file-backed store (`filestore/contract.test.ts`, every read alike);
- `@armature/client`'s function, and the revision named in `REVISIONS`.

## Consequences

- **Lint's prerequisite rules can be built** against the read, and Lint stays a client the read is
  tested against (its decision 2). Against a hub without the capability, Lint says those rules were
  not run.
- **The grammar becomes a contract** under ADR-0059: a step form or a limit changed later is a
  revision, and a hub's published limits are what a tool may rely on.
- **Every hub serves it**, the workspace hub's file-backed store included, so a tool written against
  a remote works on a person's computer.
- **The non-aggregation line holds by construction** for this read, with nothing to inspect per
  request; a tool counting from an export is outside the hub, as before.
- **Performance is the hub's walk.** A backward step over an Optional or Set field lists the class
  once per request; at demo scale a few reads, past it SESSION.md item 4's WOQL path, which would
  amend ADR-0055.
- **Questions of shapes E and F stay outside it**: history and changes for time, the export and a graph
  library for algorithms.
