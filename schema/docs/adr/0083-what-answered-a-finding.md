# ADR-0083: What Answered a Design Issue: A Link to the Response

> **In brief.** A finding records that someone judged part of a design to be a problem, the
> evidence for that, and whether the concern was addressed or dismissed. When it is addressed,
> only a sentence of free text says what was done. An action map written out by hand showed the
> gap. Its designer works out why people do not do what the job needs, then builds an activity
> or a job aid to answer each cause, and the question "which activity was built to answer which
> cause?" could not be asked. This record makes two decisions, as Amos settled them on
> 7 December 2026. A diagnosed cause is written as a finding, not as a new kind of alignment
> target. And a finding gains an optional link to the records made or changed in response. The
> link serves any finding: one raised from learner data about an objective can name the
> questions revised to answer it. Proposed, and not to be accepted until one check is run: whether a
> reader can tell a cause in the workplace from a flaw in the design when both are listed as findings.
> Four open questions. (ADR stands for Architecture Decision Record.)

## Status

Proposed (2026-12-07), drafted with ADR-0082 after Amos settled both choices in conversation
that day. No schema change, route or client revision has been made; nothing is built on it. The
documents cited here by file name alone are the dated snapshots in
`docs/research/alignment-targets/`.

**Revised (2026-12-08), after the review of that date** (`docs/armature-adr-review-2026-12-08.md`)
**and by Amos's decision that day: the check under Verification is a condition of acceptance.** It has
not been run. ADR-0076, ADR-0077 and ADR-0082 rest on a cause not being an alignment target, which does
not depend on it, and now cite the rest as proposed here. The record also says what it means for a
declaration to be named after it has ended, and weighs the commit's message as the place to say what a
change answers.

**The check was run on 2026-12-09 and failed (Amos; Verification).** Decision 1, a cause as a finding, is
therefore in question, and so, by Amos's remarks on the result, are the name of the record for flaws found in
a design and whether a finding is wide enough for the evidence other design approaches hold. Amos decided
the same day: a cause is not written as a finding; whether it gets a class of its own or is the first kind of
a wider design-evidence record is left open, with the wider record expected, until a second design is encoded
(the i-JAC case, `trial-encoding-round-four.md` §12); this stays one record, decision 1 revised once that is
settled, since decision 2's link does not depend on the answer and would serve the new record too. `DesignFinding`
is to be renamed `DesignIssue` in the breaking release (Amos, 2026-12-09), for its kinship with an issue in Git
hosting: something raised, open until addressed or dismissed. In the design-rationale literature an issue is the
question a decision resolves (IBIS; the Design Intent Ontology's Design Issue, `docs/research/schema-precedents-and-plugin-candidates.md`),
which fits a record that a later `DesignDecision` (`docs/ledger-plan.md` §11) could answer. The rename is proposed in
ADR-0086, for the breaking release, and this record was retitled the same day (Amos), from "What Answered a
Finding: Diagnosed Causes, and a Link to the Response"; its body says "finding" until decision 1 is revised; references to GitHub issues in the maintained documents and code now say "GitHub issue".

It adds one optional field and no class, so it is additive, and nothing waits on it. It is built after
the breaking release of ADR-0080 decision 9. On acceptance it would:

- amend ADR-0020: a field is added to `DesignFinding`, its subject is what the concern bears on and not
  always what is at fault, and `Addressed`, which meant that the design changed in response, also covers
  a cause answered outside the design;
- annotate ADR-0057 and constraint 13: `asOf` binds the finding's subject and not its response
  (decision 4).

## Context

### What a finding records today

`DesignFinding` (ADR-0020) holds the concern in the reporter's words, the records it is about
(`subject`, and `regarding` for a second one), its `evidence`, the reporter's `confidence`, and
a `status`: `Open`, `Addressed` when the design changed in response, or `Dismissed`.
`resolutionRationale` says why, as text, and is required only for a dismissal (constraint 11).
ADR-0020 expected that for an addressed finding the revision would usually be the explanation.
Nothing says which revision.

### What the action map showed

The method's own worked example (`trial-encoding-round-four.md`) has five diagnosed causes
behind five actions: two in the work environment, one of knowledge that belongs on a job aid,
one of skill and one of consequences nobody sees. They rest on two bodies of evidence,
interviews and a week of work transcripts. One practice activity is built to answer one of
them. Six responses are not training at all: a job aid, an article, a report, a management
decision, a change to a tool and an explanation from the sponsor.

Three homes were weighed for a cause.

| Home | Fits | Misses |
|---|---|---|
| `DescriptiveEvidence` on the need | The meaning: a result of needs analysis, with its method and source | It cannot name the action it blocks or say what was done |
| `DesignFinding` on the action | The structure: subject, evidence, confidence, status, resolution | The meaning: a finding is a concern about a design record, and a cause is about the workplace. What answered it is text |
| An alignment target of a kind "cause" | Activities could point at it, and coverage would list the causes nothing answers | It rebuilds status, evidence and confidence on the target, and a unit taking on a cause means nothing |

Written as findings, the five causes left one question the design asks that could not be
phrased: which activity was built to answer which cause. Both shapes ADR-0076 had left open
could phrase it, with a link.

### The same gap outside action maps

A finding raised by a reviewer, or from learner data about an objective, has the same shape.
Its status can say the design changed. The graph cannot say which questions were rewritten,
which activity was added or which declaration was withdrawn because of it, except by comparing
two commits and guessing.

## Decision

### 1. A diagnosed cause is a finding

A cause found by analysis is written as a `DesignFinding`:

- `finding` is the cause, in the analyst's words;
- `subject` is what it bears on: the target it blocks, where the design says which, and
  otherwise the need or the unit the analysis was made for;
- `evidence` is what the analysis rests on, as `DescriptiveEvidence` or a `LearningMetric`;
- `status` is `Open` until something answers it and `Addressed` after, whether the answer was a change
  to the design or something outside it that `resolutionRationale` describes.

It is not an alignment target (ADR-0082 decision 8).

This widens what a finding may be about in one respect. A finding's subject is the record the
concern bears on. It need not be the record at fault: an action can be well stated and still
be blocked.

### 2. A finding names the records made in response

```json
"addressedBy": { "@type": "Set", "@class": "DesignRecord" }
```

`addressedBy` is a new field on `DesignFinding`. It holds the records made or changed in
response to the finding: an activity built to answer a cause, the questions rewritten after a
review, a declaration added, declined or ended. A record that has ended is still in the graph
(ADR-0085), so it can be named. It is optional and may be empty. A finding without it
reads as it does today.

It is a set and not a relationship record, for the reason ADR-0020 gave for `evidence`: the
link carries no data of its own (ADR-0003).

It sits on the finding and not on the response, because a finding never edits the thing it is
about (ADR-0020). A tool that may write findings can record what answered one without write
access to the records that did.

### 3. What the link does not hold

- **A response outside the design.** A change to a tool or a manager's decision has no record
  to point at. It stays in `resolutionRationale`, which keeps its meaning and its rule.
- **The kind of response** (training, a job aid, a change to the work) and the kind of cause.
  Both are text until a client needs to group by them (open question 3).
- **A verdict.** The link says what was done in response. `status` says whether the concern is
  settled. Neither implies the other.

### 4. The commit a finding was judged at does not bind the response

`asOf` names the commit at which the subject was judged, and the engine checks that the subject
exists there (ADR-0057; constraint 13). A response is usually made after that commit, so the
check does not extend to `addressedBy`. Its records must exist in the state the write leaves,
like any reference.

### 5. Reads and contract

- **Reads.** No new read. What answered a finding is the field. Which findings a record
  answered is the list route filtered on `addressedBy`.
- **The contract.** An additive change: a dated entry in `docs/client-changes.md` and a
  revision in `REVISIONS`. A client that does not know the field ignores it.

## Alternatives considered

- **A cause as an alignment target of its own kind.** Activities could point at it and coverage
  could count over it. It would need status, evidence and confidence rebuilt on the target, and
  ADR-0082 decision 8 says why it is not one: an activity built to answer a cause is still
  aimed at the action the cause blocks, and no unit takes a cause on.
- **A cause as evidence on the need.** The meaning is right. It cannot name the action it
  blocks or carry what was done.
- **A relationship record between a finding and each response,** carrying the kind of response.
  Not until the link has data to carry (ADR-0003; open question 3).
- **A field on the response** naming the findings it answers, as a child names its parent
  (ADR-0004). Every class of design record would gain it, and a tool that writes findings would
  need to write to the records it has findings about.
- **Reading the response from history,** between the finding's `asOf` and the commit that set
  `Addressed`. That finds what changed in the span, not what changed because of the finding.
- **The message of the commit that made the change** (ADR-0025 decision 2), which is where a design's
  reasons already go. It needs no schema, and a tool can write the finding's identifier there. It is
  text, so nothing can be asked of it but a search through history; it cannot be corrected later; and it
  covers everything in the commit, where a finding may be answered by one record of ten.

## Open questions

1. **The field's name.** *Recommendation:* `addressedBy`, which matches the status `Addressed`
   and follows `generatedBy` and `replacedBy`, which also name records. The risk is that
   `createdBy` and `attestedBy` name people. Alternative: `response`.
2. **Whether a finding says what sort of concern it is.** A client that lists findings as
   defects in a design would show five causes that are not defects. *Recommendation:* not yet.
   Run the check under Verification first. If it fails, add an optional category beside the
   text, as `DesignNote` has (ADR-0010's first step). *The check failed on 2026-12-09 (Verification), and
   Amos's reason reaches past a category: see there.*
3. **Kinds of cause and of response.** *Recommendation:* text until the first record for the
   action-map tool, whose method names both.
4. **A rule tying the link to `status`.** *Recommendation:* none. A `Dismissed` finding with a
   response is odd, and a linter can say so.

## Verification

**On paper (2026-12-07; `trial-encoding-round-four.md`).** With the link, the example's one
question that could not be phrased can be: the activity built to answer a cause is named by
that cause's finding. The gain in that design is small. Its six responses that are not training
have no records to point at, so they stay in text.

**The check, run on 2026-12-09: failed (Amos).** The example's five causes were written through the API
into a scratch store as findings, among six ordinary findings about the same design (a missing practice
activity, a scenario ending that contradicts policy, a rubric, customer details in transcripts, an activity's
type, a doubtful baseline), all by one author, with no category word in any label and identifiers the hub
minted. They were opened in the viewer's Design Graph, whose "Notes and findings" column lists them alike.
Amos judged it a failure: a cause in the workplace and a flaw in the design are two very different artifacts,
the graph treats them the same, and the finding's text is not a safe way to tell them apart. Amos added two
points that reach past open question 2: the record for problems found in a design could be better named than
"finding", and "finding" may be too narrow for the kind of design evidence other design approaches need.
The encoding paraphrases a copyrighted example and is not kept in the repository.

The check as specified, before it was run (2026-12-08): write the example's five causes into
a scratch store as findings, among ordinary findings about the same design, and open them in one client
that lists findings. It passes if a reader can tell a cause in the workplace from a defect in the design
without reading every sentence. It fails if the five read as defects, and open question 2's category is
then added before acceptance. Amos is the reader: the encoding was drafted with Claude, which should not
also judge it.

**Limits.** One design, a teaching example written by the method's author. The published
action map states no diagnosis, so nothing in it tests this record. No client was tried.

**Platform checks.** None new. A set of references typed to `DesignRecord` is what `subject`
already is (ADR-0017).

## Consequences

**Positive**

- "What was built to answer this?" and "which findings did this record answer?" can be asked,
  for a diagnosed cause and for any other finding.
- A cause keeps its evidence, its confidence and its history in the record that already holds
  them, and no kind of target is added for it.
- The path from learner data to a revision gains its last step: from the finding to what was
  changed.

**Negative**

- A finding now means slightly more than a concern about a design record, and a client that
  lists findings may need to tell the two apart (open question 2).
- The link is partial by nature. A response outside the design is still text, so an empty
  `addressedBy` does not mean nothing was done.
- One more field for tools that write findings to fill, and for reviewers to keep true.

**Neutral**

- No existing finding changes. The field is optional and the change is additive.
- `resolutionRationale` and constraint 11 are unchanged.

## Related

- ADR-0003, ADR-0004 — a set or a relationship record, and which end names the other
- ADR-0010 — text first, a term beside it when use shows the need
- ADR-0017 — `DesignRecord`, the type of `subject` and of this field
- ADR-0020 — `DesignFinding`; amended on acceptance
- ADR-0025 — a commit's message as the reason for a change
- ADR-0057 — `asOf` on findings; annotated on acceptance
- ADR-0076, ADR-0082 — alignment targets, and why a cause is not one
- ADR-0077 — a target met without training is not delegated
- ADR-0085 — a record that has ended can still be named
- `trial-encoding-round-four.md` — the action-map example
