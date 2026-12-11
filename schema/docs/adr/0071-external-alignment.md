# ADR-0071: Target Alignment: Outside Targets as Records, and Claims That Relate One Target to Another

> **In brief.** This decision answers: when a design points at something owned elsewhere (a state
> standard, an accreditor's competency, a professional framework's activity), where does that
> live, and how is it reviewed and kept current? It proposes two records. An *outside target*,
> `ExternalTarget`, stands for one item in another framework by that framework's identifier, with
> a fingerprint of the item's wording. It is an alignment target (ADR-0076), so a question can
> assess it, an activity can target it and a course can declare it, with nothing copied in. A
> *target alignment*, `TargetAlignment`, is a claim that one of the design's own targets relates
> to another target, one owned elsewhere or another of the design's own: how closely it matches
> or that it contributes to it, where the design says, and why.
> Because the claim is its own record, an expert can affirm it, and the affirmation goes out of date
> only when that claim changes. When a framework's wording changes, the claims judged against the old
> wording can be listed, and each goes back to review as someone updates it. Anyone can ask which
> targets, in any course, relate to a given standard. The framework itself is never copied into
> the graph: by default only identifiers and fingerprints are stored, and statement text only
> where the framework's license allows. Proposed on 12 November 2026, and revised twice on 7
> December, once on 8 December and twice on 11 December 2026 while still proposed. Accepted on 11
> December 2026 with ADR-0081 and ADR-0083; not yet built.

## Status

Accepted (2026-12-11, Amos), with ADR-0081 and ADR-0083, the records that follow the core release
(ADR-0080 decision 9), after a readiness review against the accepted core that day, its fixes made
while Proposed and decisions 7 and 13 settled by Amos as recommended. Nothing is built: no schema
change, route or client revision has been made. The paragraphs below record how it was proposed and
revised.

Proposed (2026-11-12, drafted from `docs/crosswalk-plan.md`); revised twice on 2026-12-07, once
on 2026-12-08 and twice on 2026-12-11 while still Proposed (the five revision notes below). The platform checks it rests on, AR and AS, were run on 2026-12-09 and pass (Verification).

It takes up candidate ADR-0042 (`docs/research/adr-candidates.md`, "Local structure and external
alignment as separate classes") at a new number, and departs from it in one respect. Adopted: structure
within a design has classes of its own (`PrerequisiteRecord`, and the placements of ADR-0080), and
mappings carry a graded strength. Departed from: a claim that one held target serves or matches another
is the same class as a claim about an outside one (decision 13). The reason is under Alternatives.

It depends on ADR-0076, whose class types its fields. ADR-0076 was accepted on 2026-12-11 with the rest
of the breaking release, which is not built. This record is accepted with ADR-0081, the second of ADR-0080
decision 9's three steps, on the same day as ADR-0083, the third, and built after that release. It is additive. It changes the
schema, adding two classes and two enums, so when built it is
implemented with `schema.json`, the generated types and the appendix in one commit (CLAUDE.md,
"After schema changes"), after the platform checks under Verification have run.

> **Revision (2026-12-07), made before acceptance at Amos's request.** The first draft linked an
> objective to an outside item and kept the item's identity as strings on the alignment. Three
> things changed, on four real designs written out by hand (ADR-0076, Context, "The evidence")
> and on decisions Amos took on 2026-12-04 and affirmed on 2026-12-07 (row 4 of §6.1 in
> `docs/research/alignment-targets/intents-scope-restatement.md`):
>
> 1. **The outside item is a record of its own, `ExternalTarget`** (decision 12), so that an
>    item, an activity or a unit can point at it directly, as one of the two designs that cite
>    outside frameworks does (corrected 2026-12-08; the draft said both).
> 2. **The aligned record is any alignment target the design holds**, not only an objective
>    (decisions 1 and 5).
> 3. **A contribution joins the strengths of match** (decision 2). A clerkship's table says its
>    objectives contribute to professional activities, which no strength of match expresses.
>
> The fingerprint moved with the item's identity, and each alignment keeps the fingerprint it was
> judged against (decision 3). Decisions 1 to 11 keep their numbers; decision 12 is new.
> `ExternalRef` is unchanged (decision 4). `docs/crosswalk-plan.md` still describes the first
> draft.

> **Second revision (2026-12-07), by Amos's decision of that day.** The record that relates a
> design's target to an outside target, and the link between two targets a design holds
> (ADR-0081, first drafted as a record of its own), are one record. Three things changed:
>
> 1. **The class is `TargetAlignment`**, renamed from `ExternalAlignment`. "External alignment"
>    remains the plain name for one whose far end is owned elsewhere.
> 2. **`target` is any alignment target** other than the subject: an outside target, or another
>    target the design holds (decisions 1 and 5; decision 13 is new).
> 3. **`relation` is optional** (decision 2). In a paper test of 2026-12-07 every one of 13 pairs
>    that designs stated was bare: a tag, or a row headed "aligned"
>    (`docs/research/alignment-targets/trial-encoding-round-six.md`).
>
> The reason for one record is standpoint. A curriculum map's eight pairs of program and
> institutional outcomes are alignments between held targets on the university's hub and
> external alignments on the department's. Decisions 1 to 12 keep their numbers.

> **Third revision (2026-12-08), after the review of that date**
> (`docs/armature-adr-review-2026-12-08.md`) **and by Amos's decisions that day.**
>
> 1. **An outside target is identified by its framework and its identifier** (decision 12), where the
>    drafts had the kind of system and the identifier, and the exception this makes to ADR-0016 and
>    ADR-0024 is argued.
> 2. **`Proposed` and `Active` are defined once** (decision 6), and `Retired` is renamed `Ended`, as in
>    ADR-0085.
> 3. **The rules the engine enforces are listed in one place** (decision 14, new).
>
> It also corrects what the drafts said of staleness, of the two designs that cite outside frameworks
> (one names them directly), and of checks AR and AS, which are not written. Decisions 1 to 13 keep their
> numbers.

> **Fourth revision (2026-12-11), to ADR-0085 as rewritten that day.** `Ended` stays: the design no
> longer claiming an alignment is a decision, which ADR-0085 keeps as a state of the record's own class,
> and an alignment written by mistake is removed instead (decision 6). Lists return an ended alignment
> with its status, since ADR-0085 no longer leaves anything out of a list. Decision 12's case against
> `Random` keys no longer rests on an outside target having no state.

> **Fifth revision (2026-12-11, later), after the core release was accepted.** A readiness review read
> it against the accepted ADR-0076 to 0086. Decision 6's heading no longer says an alignment never
> vanishes; decision 5 and the trace say that a prerequisite may name an outside target, since ADR-0076
> widened its ends; decision 12 says which differences between two copies of an outside target still
> stop a merge; decision 8 says how the slices take the two classes; decision 9 gains the vocabulary;
> and the list of notes on acceptance is corrected (ADR-0010's section, ADR-0027's half already written,
> ADR-0028's two items answered, ADR-0030's deferred enum overtaken).

Accepted, it amends **ADR-0016** (decisions 2 and 4) and **ADR-0024** (decisions 1, 2 and 6): a
key may include a scalar that identifies the thing and does not change, and one artifact is keyed that
way (decision 12). Three built classes already have such keys (`Attestation`, `Grant`,
`CheckRequirement`), and only ADR-0028 argued its own; the note on ADR-0016 covers them.

It annotates, each with a dated note of 2026-12-11:

- **ADR-0025** decision 5: a merge sets aside one more field when both sides made the same record
  (decision 12).
- **ADR-0031**: two more classes, which `full` takes through `DesignRecord` and which the build adds
  to the `outcomes-loop` slice (decision 8).
- **ADR-0010**: its section "xAPI, LTI, and QTI integration points" leaves interoperability with
  outside standards to the API; a design's claim about an item of a standards framework is design data,
  and has a record here.
- **ADR-0030**, whose Open section waits on "the curriculum mapper" for a graded relation and for
  more about the external record (framework version, change date, retrieval date, statement
  snapshot): both are answered here, on a new record rather than on `ExternalRef` (decision 4).
  Decision 2's last sentence, a graded alignment as an optional enum beside `identifier`, and the
  `relation` enum its Alternatives and Open section defer, are overtaken: a graded claim is a
  `TargetAlignment`.
- **ADR-0028**, whose decision 7 (staleness is a read) applies to the new type with its `status`
  left out of the comparison, as ADR-0085 leaves out `state`; the dated note records that, and that
  the alignment, not the objective, is the judged subject for an alignment verdict (decision 7), and
  answers two of its items: the Negative that a verdict on an alignment is not
  stale when the objective's wording changes, and the Open item on a `regarding` on `Attestation`,
  which an alignment of its own makes unneeded.
- **ADR-0027**: one more `relationship` class, `TargetAlignment`. ADR-0076's note there already puts
  `ExternalTarget` in `artifact`.

> **Note (2026-12-11):** the list leaves out **ADR-0079**, which this record annotates with ADR-0081
> (its Status, "Annotated by ADR-0071 and ADR-0081"): the condition there is met, so the `anchored`
> relation's ties stand once the two are built, an alignment followed from subject to target only
> (decision 13). Found in the index pass after the review of 2026-12-08.

## Context

### The client

The development plan's reference client "objective and curriculum mapper" (`docs/development-plan.md`
§2: "link to CASE competencies") is now proposed as Crosswalk (`docs/crosswalk-plan.md`;
`docs/demo-coverage.md`: "Objectives mapped to a standards framework, affirmed by an SME, and where
else each standard is taught"). ADR-0028 and ADR-0030 both name this client as their second user.
Its three jobs are to record mappings, to have a subject-matter expert (SME) affirm each one, and to
answer, from the graph, which standards a course evidences and where else each is taught.

### Why `ExternalRef` cannot carry an alignment

ADR-0030 gave every artifact a set of `ExternalRef` subdocuments (`system`, `identifier`, `label`),
and the seed already places a fictional CASE item on `distinguish-bias-types` that way. Used for
alignment claims, the embedded shape fails in three places:

1. **Affirmation goes stale when nothing it judged changed.** An attestation's subject is one
   `DesignRecord`, optionally a fragment (ADR-0028 decision 1). An `ExternalRef` has no identity and
   is not a fragment (ADR-0030 decision 5), so an SME's verdict on "LO-3 aligns with item X" has to
   name the objective as its subject. The staleness read compares the whole subject at `asOf` and at
   the ref (ADR-0028 decision 7), and ADR-0030 decision 4 showed that the comparison sees changes
   inside nested subdocuments. Adding a second alignment to LO-3 therefore makes every earlier
   verdict on LO-3 `Stale`, for every alignment it carries. Check AR1 (Verification, run 2026-12-09)
   demonstrates it.
2. **No reverse lookup.** "Which objectives align with item X" is a filter on an embedded part,
   which the list route refuses (`docs/api.md`: "A filter ... on an embedded part: 400
   `unknown_field`"). A client would read every objective at the ref and scan.
3. **No starting point for a trace.** The trace route starts at a record; an `ExternalRef` is not
   one.

### What the research recommends

`docs/research/learning-data-standards-precedents.md`, "Relations and alignment as fallible,
competing claims", surveyed CASE, SKOS, ASN and CTDL-ASN, CaSS, Wikidata and LRMI, and recommended:
keep local structure and external mapping in different classes (CASE mixes `isChildOf` and
`exactMatchOf` in one enum; SKOS separates them); grade strength (only 542 of 5,175 validated
ESCO–O\*NET matches were exact), with only an exact match ever chaining; record who asserted an
alignment and how, not a bare edge; snapshot the item's statement, because CASE edits wording under
the same identifier; treat `replacedBy` as a migration signal with ESCO's three choices. It also
found that fine-grained alignments are unreliable (kappa ≈ .56 on 57 fine topics against ≈ .72 on
10 broad ones), so an alignment's strength and grain should be visible to every reader.

### Copyright

Many frameworks are copyrighted, and their licenses vary from open (Creative Commons) to
restrictive. A framework's identifiers and codes, and a designer's claim that an objective aligns
with an item, are not the publisher's expression; the statement text, and the framework as a
collected whole, are. A schema that requires the statement text would force some deployments to
copy what their license forbids, and every export would carry it on. Change detection does not need
the text: a fingerprint of it detects a changed statement exactly.

### Why this is the hub's and not the plugin's

Development Principle 5 asks whether something is graph infrastructure or a tool's experience. The
alignment is a design relation between a record in the graph and a record outside it, the case P6
names. It has to be a `DesignRecord` for an attestation to name it, a trace to start from it and an
export to carry it, and other clients read it with no Crosswalk code: a linter rule over alignments,
a projection for an accreditor, Whyfinder's chain of reasons, the Structure analyzer, the viewer.
Candidate ADR-0040's plugin-owned extensions, the one middle path, are not built. Everything about
the outside framework (fetching it, browsing its hierarchy, polling it for changes, the mapping
workflow, rolling evidence up by strand) stays in the plugin (decision 10).

## Decision

### 1. `TargetAlignment` is a relationship record

`TargetAlignment` inherits `DesignRecord` directly, like `Attestation`, with
`@metadata.armature.category: "relationship"` (ADR-0027). It carries no `label`, `description` or
`createdBy` of its own; its author is the commit's (ADR-0025, ADR-0032). Being a `DesignRecord`, it
can be the subject of a design note, a design issue or a sign-off with no further schema.

| Field | Type | Meaning |
|---|---|---|
| `subject` | `AlignmentTarget` | The design's own target that the claim is about: an objective, or another kind the design holds (decision 5) |
| `target` | `AlignmentTarget` | The target it is related to: an outside item (decision 12), or another target the design holds (decision 13). Never the subject itself |
| `relation` | `Optional<AlignmentRelation>` | How the subject relates to the target, where the design says (decision 2). Absent means aligned, kind not stated |
| `judgedHash` | `Optional<xsd:string>` | The fingerprint of the item's statement as it stood when this claim was made or last reviewed (decision 3). Outside targets only |
| `hashAlgorithm` | `Optional<xsd:string>` | The IANA Named Information Hash Algorithm name for `judgedHash`, as for `Attachment` |
| `confidence` | `Optional<ConfidenceLevel>` | How sure the mapper is, reusing the existing enum |
| `rationale` | `Optional<xsd:string>` | Why, in the mapper's words; free text (ADR-0010) |
| `status` | `AlignmentStatus` | `Proposed`, `Active` or `Ended` (decision 6) |
| `replacedBy` | `Optional<TargetAlignment>` | The alignment that replaced this one when the item was replaced or retargeted (decision 6) |

`@key: { "@type": "Hash", "@fields": ["subject", "target"] }`. One alignment per subject per
target; a second write with the same two values is a replace (ADR-0024 decision 3), so a
retried push is idempotent. The same two with their ends exchanged are another record, where both are
held targets: A may serve B and B match A, and nothing refuses it. Neither is mutable: retargeting to another item is a new record. A
client never supplies the `@id` (ADR-0024 decision 1); in a batch it reaches
one by `@capture` and `@ref` (`docs/schema-guide.md` §7).

### 2. The relation is a graded match or a contribution, and nothing chains

```json
"AlignmentRelation": ["Exact", "Close", "Broad", "Narrow", "Related", "Contributes"]
```

"The item" here is the target of the alignment, whether owned elsewhere or held. The first five follow
SKOS's mapping properties as candidate 0042 proposed: `Exact` (the subject
and the item mean the same), `Close` (near enough to use interchangeably for this course's
purposes), `Broad` (the item is broader than the subject), `Narrow` (the item is narrower),
`Related` (associated, not a match). `Contributes` is not a match at all: achieving the subject
contributes to the item, as a clerkship's objective contributes to a professional activity it
does not restate. It was added on revision because a real design's table says exactly this, and
forcing it into a strength of match would have every such link claim a similarity its source
never states. The first draft's field `strength` and enum `AlignmentStrength` are renamed, since
not every value is a strength. CTDL-ASN's `major`, `minor` and `prerequisite` are left out until
a framework or a client uses them. The hub infers nothing from the relation: no transitive
alignment, not even through `Exact`, and no alignment between two outside items. Each match
value's export term (SKOS `exactMatch`, `closeMatch`, `broadMatch`, `narrowMatch`,
`relatedMatch`) is recorded in the enum's `@documentation`, ready for the relation-type registry
the precedents research proposes as an extension of ADR-0027; `Contributes` has no SKOS term, and
its export term is chosen with that registry.

`relation` is optional (second revision). A design often states that two targets are aligned and
not how: a tag on a module objective, a row of a curriculum map. Such a claim is written with no
relation, and no reader may take an absent relation for a match of any strength. A mapping tool
that grades its matches fills the field, as before.

### 3. The statement is fingerprinted, its text stored only where allowed

**Constraint 25:** an `ExternalTarget` carries `statementText` or `statementHash`, or both
(422 `target_without_statement`). `statementHash` and `hashAlgorithm` are present together
(422 `hash_incomplete`), and `statementHash` is checked as constraint 18 checks `contentHash`
(`hash_malformed` for an algorithm the hub knows). An alignment's `judgedHash` follows the same
two rules.

- **The hash** is computed by the writing tool over the statement normalized as: Unicode NFC,
  every run of whitespace replaced by one space, leading and trailing whitespace removed, encoded as
  UTF-8. No case folding: a change of case can be a change of meaning in a code or a name. The
  normalization is part of this decision, so two tools hash the same statement alike and a
  publisher's reformatting raises no false change. The hub checks the shape, never the hash against
  the text, as for attachments (ADR-0030 decision 7).
- **The text** is stored only when the writing tool's policy for that framework allows it. The
  policy is the plugin's (decision 10); the schema only makes the text optional and the
  fingerprint sufficient.
- **The gloss** is the mapper's own words and is theirs to store. It is not a substitute for the
  fingerprint, since it does not change when the publisher's wording does.

The fingerprint is kept in two places with two meanings. The outside target holds the outside
item's wording as last retrieved, and refreshing it after the framework changes is one write, however
many records point at it. Each alignment holds `judgedHash`, the fingerprint its claim was
made against. An alignment whose `judgedHash` differs from its target's `statementHash` was
judged against wording that has since moved: any reader can tell from the two fields, and the
list of such alignments is the mapper's work after a framework changes. Reviewing one and
updating its `judgedHash` is a change to the alignment, so every attestation on it reads `Stale`
(decision 7): exactly the alignments whose wording moved go back to review, and no others. A
question, an activity, a declaration or a prerequisite that names an outside target directly carries
no fingerprint of its own (§Open).

### 4. `ExternalRef` names the same thing; `TargetAlignment` claims a relation to a different thing

The two are not alternatives for one purpose:

- An **`ExternalRef`** says "this record *is* that record in another system": the objective's id in
  a Torus project, an item's QTI source, a dataset's xAPI statements (ADR-0030 decision 2, ADR-0063).
  It carries no strength and no judgment.
- A **`TargetAlignment`** says "this target *relates to* that one, this closely, for this reason": a
  claim someone can affirm or decline.

A tool writing an alignment claim writes a `TargetAlignment`, never an `ExternalRef`. The seed's
CASE `ExternalRef` on `distinguish-bias-types` is such a claim and becomes a `TargetAlignment`
when this decision is implemented. The hub does not refuse an `ExternalRef` with `system: "CASE"`,
since some are identity references; a linter rule can flag an `ExternalRef` whose identifier also
appears as an outside target the same record is aligned to.

An `ExternalTarget` (decision 12) is neither of the two. It stands for the outside item itself,
so that more than one record can point at it; it says nothing about how anything relates to it.
`ExternalRef` keeps its meaning and its uses, among them a dataset's source (ADR-0063). When this
decision is implemented, the seed's claim becomes an `ExternalTarget` and a `TargetAlignment`
to it.

### 5. The aligned record is an alignment target the design holds

`subject` is typed `AlignmentTarget` (ADR-0076): an objective today, and any other kind of target
the design holds once one exists. It is never an `ExternalTarget`: an alignment starts from a target
the design holds and never relates two outside items to each other (decision 2), and the engine
refuses one (decision 14). A unit of design is not a subject either: it declares the outside target
(ADR-0077).

An artifact needs no alignment record to reach an outside target. Because an outside target is
an alignment target (decision 12), an item's `assesses`, an activity's `targets`, a unit's
declaration (ADR-0077) and either end of a prerequisite (ADR-0076 decision 4) may name it directly, as
plain references with no relation or rationale of their own. Two of the first four designs written out by hand cite outside frameworks, and they do it
in the two ways this record holds. A grade 8 unit lists four state standards among its goals, which are
declarations that name them. A clerkship's table relates its objectives to professional activities by
number, which are alignments.

The first draft refused this, so that "the chain cannot disagree with itself". With direct
references an outside target can be reached two ways, directly and through an aligned target of
the design, and the two can disagree. The coverage read reports the two paths apart (ADR-0079
decision 5), and a linter rule can flag an item that assesses a standard directly while the
objective it also assesses is aligned elsewhere.

### 6. An alignment is proposed, claimed or ended, and removed only when written by mistake

```json
"AlignmentStatus": ["Proposed", "Active", "Ended"]
```

- **`Proposed`**: someone or something has suggested the alignment, a mapper or an agent, and the design
  does not claim it yet.
- **`Active`**: the design claims it.
- **`Ended`**: the design no longer claims it. That is a decision, which keeps its state (ADR-0085
  decision 1); an alignment written by mistake is removed instead, with its reason on the commit.

Whoever may write to the branch may move an alignment from one to another, and the hub does not check
who does (Amos, 2026-12-08). An agent asked to enter the forty pairs a course map already states writes
them `Active`. What reaches `main` is merged by a maintainer, who is a person (constraint 22). Whether
an expert agrees is a separate claim, an `Attestation` (decision 7), and an alignment may be `Active`
with none.

Reads that answer "what does this course claim" count `Active` only. The coverage read also says how
many are `Proposed` (ADR-0079 decision 5). Lists return every alignment with its status, as they
return a retired question (ADR-0085 decision 10). The status carries no further hub behavior.

`replacedBy` records a retarget, ESCO's second migration choice: when an outside item is replaced
or a mapper decides another item fits better, a new alignment is written and the old one is ended
pointing at it. **Constraint 26:** a `replacedBy` names an alignment of the same subject
(422 `replacement_subject_mismatch`), and an alignment with `replacedBy` is `Ended`
(422 `replaced_not_ended`). The three choices themselves (refresh the fingerprint, retarget,
end) are the plugin's workflow; each is an ordinary write with an author and a reason.

### 7. Verdicts on an alignment use `Attestation`, and its status is not judged

An SME's verdict on an alignment is an `Attestation` whose `subject` is the `TargetAlignment`.
Since the record is the claim, a claimless endorsement (ADR-0028 decision 2) is enough; a tool may
add a `claimRef` when the verdict is about one aspect, such as the relation. Staleness is ADR-0028
decision 7's read: the judged state is the alignment's, so adding another alignment to the same
subject stales nothing (check AS3).

**`status` is left out of the comparison** (Amos, 2026-12-11), as ADR-0085 leaves out a record's
`state`, since the status is not what the expert judged. An expert may affirm a `Proposed`
alignment, and the affirmation stays `Current` when the alignment is made `Active` or later
`Ended`. Every other field counts, `judgedHash` among them.

**A change to the subject or to the outside target does not by itself stale a verdict on their
alignment**, because both are references from the alignment, not parts of it. A change in the
item's wording reaches the verdict through `judgedHash` (decision 3). A reader that wants to know
whether the subject changed after the verdict reads it at the attestation's `asOf` and at the
ref, two ordinary reads at commits. Folding the referenced subject into the staleness read for
this type was considered and deferred (§Alternatives): it would make one relationship type
compare across a reference, a precedent every junction would then inherit, and the client case
has not yet shown which changes to an objective should reopen review (a typo fix should not).

**No guidance about text in claims.** A tool that writes a `claimText` decides what wording goes in
it; one that must not store a framework's statements writes claims in terms of the code.

### 8. Reads

- **Lists.** `GET /api/v1/documents/ExternalTarget` takes filters on `system`, `identifier` and
  `framework`; `GET /api/v1/documents/TargetAlignment` takes filters on `subject`, `target`,
  `relation` and `status`. All but `relation` are required and single-valued, so the store applies
  them; `relation` is optional, so the hub applies that filter itself (`docs/api.md`, list reads).
  An outside target's id is a Hash over `framework` and `identifier`, which a client can compute (check
  AI), so "which targets, in any course of this store, relate to item X" is
  `TargetAlignment?target=`, and "everything this store cites from this framework" is
  `ExternalTarget?framework=`.
- **Trace.** The trace route accepts a `TargetAlignment` or an `ExternalTarget` as a starting
  record. From an alignment it walks to the subject, then as it does from any alignment target
  (ADR-0076, ADR-0080 decision 10), with each alignment's attestations as context (ADR-0028
  decision 7). From an outside target it walks to the alignments, questions, activities, declarations
  and prerequisites that name it.
- **Export.** A slice is a list of classes (ADR-0031 decision 2): `full` takes both through
  `DesignRecord`, and the build adds them to `outcomes-loop`; the export needs no plugin code to be
  read (ADR-0031). The text policy means an export carries statement text only where the writing
  tool stored it.
- **No new intelligence read.** Rolling alignments up by a framework's hierarchy needs the
  hierarchy, which the hub does not hold (decision 10). The path read, built since this record was first
  drafted (ADR-0074), walks from a standard to the targets, questions and units that reach it. A
  standards read is added only when a second client needs the same roll-up, and then takes the hierarchy
  as input rather than fetching it.

### 9. Contract

A dated entry in `docs/client-changes.md` and a revision in `REVISIONS`: two new types a client may
meet in exports, traces and attestation subjects, and the seed change of decision 4. No new
capability: the generic document routes, the trace route and the attestation read already carry
their capabilities (ADR-0059).

The vocabulary (ADR-0073): "target alignment", "external alignment" and "outside target" enter
`docs/naming-vocabulary.md` in the pull request that builds this record. Its entry "alignment" now
means which questions assess which objectives, the alignment read's sense; the build reconciles the
two, so that "alignment" on a page is never left to mean both.

### 10. The hub knows nothing about outside frameworks

The hub never fetches a framework, never parses CASE or CTDL, never stores a framework's hierarchy
and never verifies a hash against a source. `framework`, `identifier` and `statementCode` are
opaque strings to it. A field that only one framework standard would fill does not belong on this
record; it belongs in the writing tool. This is the line Development Principle 5 draws, and it keeps
a CASE consumer from growing inside the hub.

The per-version manifest decided in direction on 2026-12-04 (a list of a framework version's
identifiers and hierarchy, without its statements) is not part of this record. It is a file, so
it would be an `Attachment` (ADR-0030) on a record for the outside framework at a version, and
no set of targets is a record yet (ADR-0082 decision 9).
Until then the hub holds the outside targets a design cites and nothing about the ones it does
not, and this decision stands as written.

### 11. The two-client test, stated

One client writes alignments today: Crosswalk. The test is met by readers. An alignment's value is
in being read by tools that do not write it: a linter rule (`docs/lint-plan.md`), a projection for
an accreditor, Whyfinder's chain of reasons, the Structure analyzer, the viewer, and an export
handed to another institution. ADR-0030 counted its reference clients the same way. The test exists
to keep one tool's workflow out of the hub; this record carries no workflow (decision 10), so the
risk the test guards against is absent. The likeliest second writers are a Torus bridge, if Torus
projects carry standards alignments, and an importer for a publisher's pre-aligned item bank.

### 12. The outside item is a record: `ExternalTarget`

`ExternalTarget` inherits `AlignmentTarget` (ADR-0076). It stands for one item in a framework
owned elsewhere, by identity and fingerprint, and holds none of the framework's structure. Its
inherited `label` is the item's code or short name as the writing tool shows it, a convenience
and never the authority.

| Field | Type | Meaning |
|---|---|---|
| `system` | `ExternalSystem` | The kind of outside system, as for `ExternalRef` (`CASE`, or `Other` for one the list does not name) |
| `identifier` | `xsd:string` | The outside item's identifier in its framework: a URI where it has one (a CASE `CFItem` URI), otherwise the framework's own code for it |
| `framework` | `xsd:string` | The framework the item belongs to, by its identifier (a CASE `CFDocument` URI), without its version |
| `frameworkVersion` | `Optional<xsd:string>` | The framework's version as its publisher names it, as last retrieved |
| `statementCode` | `Optional<xsd:string>` | The item's human-readable code (`AI-ETH.2.1`), CASE's `humanCodingScheme` |
| `statementHash` | `Optional<xsd:string>` | A fingerprint of the item's normalized statement as last retrieved (decision 3) |
| `hashAlgorithm` | `Optional<xsd:string>` | The IANA Named Information Hash Algorithm name for `statementHash`, as for `Attachment` |
| `statementText` | `Optional<xsd:string>` | The item's statement as retrieved, only where the framework's license allows (decision 3) |
| `gloss` | `Optional<xsd:string>` | The item summarized in the writer's own words, so a reader without the framework can follow what points at it |
| `sourceChangedAt` | `Optional<xsd:dateTime>` | The item's last change date as the source reports it (CASE `lastChangeDateTime`) |
| `retrievedAt` | `xsd:dateTime` | When the writing tool last read the item |

`@key: { "@type": "Hash", "@fields": ["framework", "identifier"] }`. One record per outside item in
a store, whichever tool wrote it first; a second write with the same two values is a replace
(ADR-0024 decision 3). It is created on first reference: a tool that needs to point at an item
writes the outside target and the record that points at it in one request.

**Why this artifact is not `Random`-keyed.** ADR-0024 gives every primary artifact a `Random` key and
lets a client supply its identifier, and ADR-0016 builds keys from references. An outside target is an
exception to both, for the reason the rules exist. They keep what a person can edit out of a record's
identity, and keep two authors' records apart. Here the identity was fixed by someone else before the
record was written. Neither field is content: changing either makes it a different item. And two people
who cite the same standard mean the same thing and must arrive at one record, or "which courses address
this standard?" is answered in halves. With `Random` keys they would write two, and the second could
only be removed after every record citing it had been moved to the first (ADR-0085).

**Why `framework` and not `system`.** `system` is a short list, and what it does not name is `Other`. Two
frameworks that each have an item "2.1" would collide under `Other`, and adding a value to the list would
change the identity of every item that moved to it. With `framework` in the key, a framework its
publisher reissues at a new address has new items, and alignments move to them by decision 6's
`replacedBy`.

**Two branches that cite the same item** each write the record, with the same identifier and a different
`retrievedAt`. A merge refuses a record both sides made when their content differs (ADR-0025 decision 5),
so nearly every such pair would conflict over a date. The merge sets `retrievedAt` aside when it
compares two copies of an outside target, as it does `createdBy` and `asOf`, and keeps the target
branch's copy. A difference in the fingerprint or the text is still a conflict, since the two read
different wording (Amos, 2026-12-08; what the second person should be told is in §Open), and so is a
difference in any other field, among them `gloss`, `frameworkVersion` and `sourceChangedAt`. Two
copies that carry an `ExternalRef` or an `Attachment` stop the merge even when alike, since the store
draws their nested ids (ADR-0025 decision 5, note of 2026-12-01); a tool writing outside targets
therefore leaves both off them.

**Its category** is `artifact`, as for every alignment target (ADR-0076 open question 1), though nobody
here authored its statement. ADR-0030 made `ExternalRef` and `Attachment` `infrastructure` because they
are coordinates inside another record, which no note or sign-off can be about. An outside target is a
record that a design cites, comments on and signs off.

What it is not:

- **Not a copy of the framework.** It has no parent, no siblings and no place in a hierarchy
  (decision 10).
- **Not design.** Its statement is the publisher's. A change to its fingerprint, text or version
  records a retrieval, never a design decision, and a tool that wants different wording writes a
  target of its own and aligns it.
- **Not yet typed by kind.** Whether an outside target also says what sort of thing it points at
  (a standard, a professional activity, a knowledge component) is ADR-0082's open question 4,
  with the recommendation to wait for a design that needs it.

### 13. The same record relates two targets a design holds

A `TargetAlignment` whose `target` is another target the design holds says that the subject
serves or matches it: a module objective and the course outcome it serves, a behavior and its
goal, two of a design's own statements that mean the same. ADR-0081 says when such a claim is
needed and what nesting says without one. For such an alignment:

- `judgedHash` and `hashAlgorithm` are absent. Both ends have their history in the store, and
  whether the target's wording moved since the claim was made is a read over that history.
- `status`, `confidence`, `rationale`, `replacedBy` and attestation (decisions 6 and 7) apply
  unchanged.
- The subject is the finer of the two where they differ in grain. The reads that use such a link
  follow it from the subject to the target only (ADR-0081 decision 7), so one written the other way
  round anchors nothing; the engine does not refuse it, and a linter can flag it.
- Nothing chains (decision 2), and nothing requires the two targets' units to be nested.
- The copyright rule of decision 3 does not arise: both statements are the design's own.

The hub tells the two cases apart by the class of `target`.

### 14. What the engine refuses

| Rule | Code | Number |
|---|---|---|
| An outside target has `statementText` or `statementHash` (decision 3) | `target_without_statement` | 25 |
| A hash and its algorithm come together, on either class (decision 3) | `hash_incomplete` | 25 |
| A hash has the shape its algorithm implies (decision 3) | `hash_malformed` | 25 |
| `replacedBy` names an alignment of the same subject (decision 6) | `replacement_subject_mismatch` | 26 |
| An alignment with `replacedBy` is `Ended` (decision 6) | `replaced_not_ended` | 26 |
| An alignment's `subject` is not an `ExternalTarget` (decision 5) | Named when built | Numbered when built |
| An alignment's `target` is not its `subject` (decision 1) | Named when built | Numbered when built |
| `judgedHash` only where `target` is an `ExternalTarget` (decision 13) | Named when built | Numbered when built |

Conventions, not checked: the subject is the finer of two held targets (decision 13), and a tool writes a
`TargetAlignment` and not an `ExternalRef` for a claim (decision 4).

## Alternatives considered

- **`ExternalRef` on the objective, verdicts as attestations on the objective with a `claimRef` per
  alignment.** No schema change beyond ADR-0030's open fields. Rejected: every alignment change
  stales every verdict on the objective (check AR), the reverse lookup is a scan, and a trace has
  nowhere to start. It remains what a client can do on a hub without this decision.
- **A client-assigned identifier on `ExternalRef`, treated as a part so an attestation can name it.**
  Exact staleness with the existing shape. Rejected: it reverses ADR-0030 decision 5 and stretches
  `fragment` past ADR-0027's meaning (a part of an artifact's content), and the reverse lookup is
  still a filter on an embedded part.
- **A graded `relation` enum on `ExternalRef`** (ADR-0030's own open item). Rejected for alignment
  claims: it leaves the claim embedded, with all three failures. It could still serve identity
  references that need a relation, if one ever does.
- **A named crosswalk document grouping alignments** (the research's "crosswalks as named
  documents"; candidate ADR-0043's `AlignmentModel`). Deferred: a mapping round is a branch and a
  framework, which is enough until two competing alignments of one course must coexist on `main`
  (a program's and an accreditor's). It would add records beside this one, not replace it, as the
  knowledge-components plan's stage 9 argues for `assesses`.
- **Alignment data in the plugin's own store, the graph holding nothing.** Rejected: alignments
  could not be attested, traced or exported, and every reader would depend on Crosswalk (§Context,
  "Why this is the hub's").
- **A plugin-owned extension** (candidate ADR-0040). Not available: the extension model is not
  built, and an alignment read by five other clients is the kind of data that model would promote
  into the schema anyway.
- **`statementText` required** (the research's "a snapshot of the statement text"). Rejected for
  the copyright reason in §Context; the fingerprint keeps the change detection the snapshot was
  for.
- **The referenced objective folded into the staleness read for this type.** Deferred (decision 7).
- **Subject typed `DesignRecord`**, so that an artifact could be the subject of an alignment.
  Not needed after the revision: an artifact reaches an outside target through its ordinary
  fields (decision 5), and a claim with a relation and a rationale is about a target of the
  design.
- **The outside item's identity as strings on each alignment** (this record's first draft).
  Replaced on revision: nothing but an alignment could then point at the item, so a unit could
  not take on a standard, nor an item assess one, without an objective written to stand between,
  and a change in a framework's wording had to be written once per alignment.
- **Separate classes for links within a design and mappings outside it,** which candidate 0042 and the
  precedents research advise. Their case is against one list that mixes structure with mapping, as
  CASE's `isChildOf` and `exactMatchOf` do, and this record keeps those apart: containment is a placement
  (ADR-0080) and order of learning is a `PrerequisiteRecord`. What it joins is one sort of claim, that a
  target serves or matches another, made about a far end that may or may not be held here. Which of the
  two it is depends on whose hub it is: a curriculum map's eight pairs of program and institutional
  outcomes are links on the university's hub and mappings on the department's (the second revision note).
  The cost is a class whose fingerprint fields apply to one case only (decision 14).
- **An outside target keyed by `system` and `identifier`,** as first drafted, **or `Random`.** Turned down
  in decision 12.
- **Only a person may make an alignment `Active`.** It would stop an agent from entering what a design
  already states, and the merge into `main` is already a person's. **Only an attested alignment counts.**
  Most designs state their links with no sign-off, and their figures would be near zero.
- **The fingerprint in one place only.** On the outside target alone, a refresh would change no
  alignment, so no verdict would go stale and nothing would say which claims were made against
  the old wording. On the alignment alone, as in the first draft, a direct reference would have
  nothing to compare with.

## Verification

Run before acceptance, as soon as possible (Amos, 2026-12-08), since decision 12's key and the
staleness argument rest on them; written and run on 2026-12-09 against the pinned 12.0.7, and all six
pass. AR is the hub's behavior today, so it is in the contract suite (`app/lib/api/intelligence.test.ts`,
"check AR"), not in `scripts/platform_checks.js`, which talks to the store alone. AS is in that script,
on prototypes of decisions 1 and 12's classes in its scratch database; since the hub's staleness read
cannot run on classes the schema lacks, AS3 and AS4 apply its rule (the subject read at `asOf` and at the
head, in canonical form with every `@id` dropped) to the store's reads. What each showed is in
`docs/development-plan.md` §9, "Target alignment".

| Check | What it must show |
|---|---|
| AR1 | Through the API on the seed: an objective carrying one `ExternalRef` and an attestation about it, with `asOf` at that state; a second `ExternalRef` added; the attestations read reports the attestation `Stale`. The motivating case, demonstrated rather than inferred |
| AR2 | `GET /documents/LearningObjective?externalRefs.identifier=...` is 400 `unknown_field` (confirms `docs/api.md`) |
| AS1 | A Hash-keyed class whose key is two string fields, each holding a URI (with `/`, `:` and `#`) round-trips through the store, and the id the store mints is the id check AI's formula computes, so the file-backed store (ADR-0066) mints the same one |
| AS2 | A filter on a required `xsd:string` field of such a class is applied by the store, not the hub (check Y's distinction) |
| AS3 | A replace of an alignment with an unchanged key and a changed `judgedHash` changes the record, and an attestation on it reads `Stale`; a second alignment of the same subject leaves it `Current` |
| AS4 | A replace of an `ExternalTarget` with a changed `statementHash` leaves an attestation on an alignment to it `Current`, and the alignment's `judgedHash` then differs from its target's `statementHash` |

## Consequences

**Positive**

- An SME's verdict goes stale when, and only when, that alignment changes. A change in the framework's
  wording shows at once as a `judgedHash` that differs from its target's `statementHash`, and reaches the
  verdict when someone reviews the alignment and updates it. Where only the text is stored and no hash,
  there is nothing to compare.
- "Which objectives teach this standard" is one filtered read in a store, and the same read against
  each of several hubs.
- A trace can start at a standard's alignment and reach items and metrics, extending Narrative 1
  one step outward.
- Copyrighted frameworks can be aligned to without their text entering the graph or its exports.
- ADR-0030's open items find a home without loading `ExternalRef` with fields only alignments need.

**Negative**

- Two new types every reader may meet, two enums, and five more constraints (decision 14).
- Three ways to point outward (`ExternalRef`, a direct reference to an `ExternalTarget`, and a
  `TargetAlignment`), held apart by rules (decisions 4 and 5) rather than by the schema.
- An outside target can be reached directly and through an alignment, and the two paths can
  disagree (decision 5).
- The fingerprint is held twice, and a tool that refreshes an outside target and forgets the
  alignments leaves the difference for a reader to find (decision 3).
- A change of meaning in an objective does not reopen review of its alignments by itself
  (decision 7); a client has to look.
- With only the fingerprint stored, a reader without access to the framework sees a code and the
  mapper's gloss, not the statement.

**Neutral**

- The seed gains alignments and loses one `ExternalRef`; tests that read the seed's
  `externalRefs` change with it.
- The relation is recorded but drives no hub behavior.

## Open

- **Which changes to an objective should reopen review of its alignments**, and whether the
  staleness read should then compare across the reference (decision 7).
- **Wording that moved under a direct reference.** An item, an activity or a declaration that
  names an outside target carries no `judgedHash`; whether the target's wording changed since the
  link was made is a read over history, built when a client asks.
- **Telling the second person that the citation exists** (Amos, 2026-12-08). Two designers who cite the
  same standard arrive at one record, and setting the date aside lets their branches merge. Neither is
  told that the other had already cited it, which is worth knowing: the first may have written a gloss,
  aligned an objective to it or found that its wording had moved. On one branch the answer to a write
  could say that the record was already there, and since when. Across branches nothing knows until the
  merge, unless the hub looks on `main` as it writes, or the mapping tool does before it asks. To be
  decided with the first tool that writes outside targets.
- **The manifest, and a record for an outside framework at a version** (decision 10).
- **What kind of thing an outside target points at** (decision 12; ADR-0082 open question 4).
- **A named crosswalk or alignment model**, when two alignments of one course must coexist on
  `main` (candidate ADR-0043).
- **A standards roll-up**, when a second client needs Crosswalk's evidence table and the path read
  (ADR-0074) is not enough.
- **More `ExternalSystem` values** (`CTDL`; a value for tool-minted local frameworks), as adapters
  arrive.
- **The relation-type registry** the precedents research proposes as an extension of ADR-0027,
  which would hold the match values' export terms as data.

## Related

- ADR-0002, ADR-0003, ADR-0004 — references and junctions; an alignment is a junction between targets
- ADR-0010 — `rationale` and `gloss` as text; annotated
- ADR-0016 — keys; amended
- ADR-0021 — the alignment read takes no filter by person
- ADR-0024 — identifiers and replace (its "status instead of delete" amended by ADR-0085); amended
- ADR-0025 — merges, and a record both sides made; annotated
- ADR-0027 — a `relationship` class; annotated
- ADR-0028 — the verdicts on an alignment; annotated
- ADR-0030 — `ExternalRef` and `Attachment`; its open items answered here; annotated
- ADR-0031 — export slices and profiles; annotated
- ADR-0057 — `asOf`, which lets a client compare the subject at a verdict's commit
- ADR-0066 — the file-backed store's Hash ids (check AS1)
- ADR-0070 — a required check over alignments is a plugin's verdict, not hub logic
- ADR-0073 — the vocabulary the new terms enter
- ADR-0074 — the path read
- ADR-0076 — alignment targets, the parent of `ExternalTarget` and the class of `subject`
- ADR-0077, ADR-0079 — declarations and coverage, which may name an outside target
- ADR-0080 — units, and the release this record follows
- ADR-0081, ADR-0082 — links between held targets, and the kinds of target
- ADR-0084 — how a breaking change is made; this record is additive
- ADR-0085 — how a record ends
- ADR-0086 — the design issue, which may name an alignment
- Candidate ADR-0042 — adopted here but for one departure (Status); candidates 0040, 0043, 0044
- `docs/crosswalk-plan.md` — the client and its build order
- `docs/research/learning-data-standards-precedents.md` — the precedents
