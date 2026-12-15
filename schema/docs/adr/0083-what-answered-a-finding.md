# ADR-0083: Diagnoses, and What Answered a Diagnosis or a Design Issue

> **In brief.** A design starts from a gap: a need, or in an action map a goal. Before anything is
> built, a careful designer asks why the gap exists. An action map makes that a step of its own. The
> approach from needs to objectives has no place for the answer, and writes it as a clause in the
> need's rationale. This record gives it one: a `Diagnosis`, which explains a need, rests on
> evidence, and is open until something answers it or it is ruled out. A diagnosis is not a design
> issue. A check on 9 December 2026 showed that a reason in the workplace and a flaw in the design
> cannot be told apart when both are written as one record. The record also gives a diagnosis and a
> design issue the same optional link to the records made or changed in response, so that "what
> was built to answer this?" can be asked of either. Proposed and additive: one class, one list of
> states and one field. Six questions were settled on 9 December; one is open: whether a misconception is a diagnosis.
> Accepted on 11 December 2026 with ADR-0071 and ADR-0081; not yet built.
> (ADR stands for Architecture Decision Record.)

## Status

Accepted (2026-12-11, Amos), with ADR-0071 and ADR-0081, the records that follow the core release
(ADR-0080 decision 9), after a readiness review against the accepted core that day, its fixes made
while Proposed, its condition of acceptance found met and two questions the review raised settled by
Amos as recommended. Nothing is built: no schema change, route or client revision has been made. Its
open question stays open. The paragraphs below record how it was proposed and revised.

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

> **Note (2026-12-15):** the `DesignDecision` named above is proposed as ADR-0093 (2026-12-14, revised
> 2026-12-15). `docs/ledger-plan.md` §11 no longer proposes the class; it lists what Ledger asks of this
> repository.

**What settles a class of its own or a wider record was restated on 2026-12-09, later (Amos).** The i-JAC case
had been encoded on 2026-12-07 (`trial-encoding-round-five.md`) and reports no diagnosis, so it settles
nothing. A second design with causes would in any case test a cause's fields and not the width of its record:
the question turns on a second kind of thing that is a conclusion of analysis, is about the world and not the
design, bears on a design record, and has work built to answer it. The schema already holds one candidate, the
learning need, which this record had not weighed a cause beside. A desk test against it, with its condition
stated under Verification before anything was encoded, is `trial-encoding-round-seven.md`.

**Decided the same day (Amos), on that test, and withdrawn the same day.** The test's fifth condition held
(a need and a cause are "different shapes that serve similar purposes") while its first failed, and Amos
chose a shape the test had left out: an abstract parent class over `LearningNeed` and a class for a cause.
Then, on asking where the word "cause" came from, Amos observed that the records serving similar purposes in
the two approaches are the need and the goal, and that what the action map calls finding out why is a step
both approaches need. A need and its diagnosis are therefore not two of a kind, and the parent has no reason
left (Verification).

**Revised (2026-12-09, later), by Amos's decisions of that day.** Decision 1 is rewritten: a diagnosis is a
class of its own, `Diagnosis`, with no parent shared with the need, for any approach. Decision 2's link sits
on a diagnosis and on a design issue. The body says "design issue" for the record that is `DesignFinding`
in the schema until ADR-0086 is built. The title was changed again, from "What Answered a Design Issue: A
Link to the Response". A misconception is left out of the class, and whether it is a diagnosis is the one open question. Whether a need and
a goal want a common parent or a kind was raised by Amos and decided the same day: neither; a measured
goal is a need, and `LearningNeed` is renamed `Need` in the breaking release (ADR-0082 decision 11). This
record says `LearningNeed`, the class's name until then.

**Six of its seven open questions were settled the same day (Amos), each as recommended;** whether a
misconception is a diagnosis stays open, by the same decision.

**Note (2026-12-10):** ADR-0086 was accepted, so the design issue's names are settled: decision 2's
field is added to `DesignIssue`, and "design issue" in this record names that class. It is still
`DesignFinding` in the schema until the breaking release is built, and this record follows that release.

**Revised (2026-12-11), to ADR-0085 as rewritten that day.** A record that leaves the design is
removed, not ended, so `addressedBy` cannot name a response that removed something. The removal names
the design issue that led to it on its commit instead, and a record removed later leaves
`addressedBy` with the rest of what named it (decision 4).

**Revised (2026-12-11, later), after the core release was accepted.** A readiness review read it against
the accepted ADR-0082, 0084, 0085 and 0086. It now says `Need`, the class's name once the release is
built, as the note of 2026-12-10 did for the design issue; decision 4 follows ADR-0085 for an issue or a
diagnosis about a removed record alone, and ADR-0084 for a client that does not know the new field; and
the list of what acceptance changes adds ADR-0086.

**Decided the same day (Amos), as recommended after that review.** The condition of acceptance set on
2026-12-08 is met: the check asked whether a reason in the workplace and a flaw in the design can be told
apart, it failed with both written as one record, and a diagnosis now has a class of its own, which tells
them apart by type (Verification). A removal made in answer to a diagnosis is described in the
diagnosis's `resolutionRationale`, since ADR-0085's removal entry names a design issue only (decision 4).
And ADR-0020's "if a third case appears, revisit" is answered: no parent over the design issue and the
diagnosis (Alternatives).

It adds one class, one enumeration and one optional field on an existing class, and changes no existing
class or field, so it is additive, and nothing waits on it. It is built after the breaking release of ADR-0080
decision 9. Accepted, it (each a dated note of 2026-12-11 on the record named, unless marked for the
build):

- amends ADR-0020: a field, `addressedBy`, is added to the design issue. Its subject and the meaning of
  `Addressed` stay as ADR-0020 has them, since a diagnosis is no longer written as one. Its decision 3's
  "if a third case appears, revisit" is answered: the diagnosis is that case, and there is no shared
  parent (Alternatives);
- annotates ADR-0057: `asOf` binds a design issue's subject and not its response (decision 5).
  Constraint 13's text changes when built;
- rewords, when built, `Need`'s documentation in the schema, on top of the text ADR-0082 decision 11 gives it:
  `rationale` says why the evidence shows the gap, and a diagnosis of the gap, where one is made, is a
  `Diagnosis`. No accepted record is changed by that;
- annotates ADR-0086, whose Context still names "ADR-0083's wider design-evidence record, if it is
  chosen": it was not, and a diagnosis is a class of its own.

## Context

### Two approaches, and one step missing from one of them

| Role | From needs to objectives | Action mapping |
|---|---|---|
| The gap, with its evidence | A need | A goal |
| What people should come to do | An objective | An action |
| Why the gap exists | No place | "Find out why they aren't doing it" |
| What is built in answer | Activities and questions | Practice, job aids, changes to the work |

The method's own worked example (`trial-encoding-round-four.md`) has five diagnoses behind five
actions: two in the work environment, one of knowledge that belongs on a job aid, one of skill
and one of consequences nobody sees. Its goal was written out as a `LearningNeed` without strain.
Six of its responses are not training at all: a job aid, an article, a report, a management
decision, a change to a tool and an explanation from the sponsor.

The seed, written from needs to objectives, makes the same step in prose. Each of its two needs
has a `rationale` that ends in a diagnosis: knowledge "absent rather than merely incomplete", and
the "absence of evaluative criteria rather than poor judgment". Each picks one explanation and
rules another out. Nothing can ask what a need was diagnosed as, or on what evidence. And the
class's name, a learning need, supposes the answer: that what is missing is knowledge or skill.
A design that cannot record "this is not a training problem" will find only training problems.

### The words

The example's page uses neither "cause" nor "barrier". It says "why they aren't doing it",
"problems" and, twice, "findings". The fixture list said "barriers"; the fourth round of hand
encoding said "diagnosed causes", and the records drafted from it carried that. "Cause" is the
word of human performance technology, where cause analysis follows the measuring of a gap, and
the example's four sorts (environment, knowledge, skill, motivation) are that tradition's. This
record names the class for the act, diagnosis, which both approaches recognize.

### Where a diagnosis was tried, and what the checks showed

| Home | Fits | Misses |
|---|---|---|
| `DescriptiveEvidence` on the need | It is a result of needs analysis, with a method and a source | It is a conclusion drawn from evidence, not the evidence: five diagnoses rest on a few bodies of it. It cannot say what it bears on or what was done |
| A design issue on the action | The structure: subject, evidence, confidence, status, resolution | The meaning. The first check (Verification) failed on it: the graph treats a reason in the workplace and a flaw in the design alike, and the text is not a safe way to tell them apart |
| An alignment target of a kind "cause" | Activities could point at it, and coverage would list the ones nothing answers | It rebuilds status, evidence and confidence on the target, and no unit takes one on (ADR-0082 decision 8) |
| One record with the need, told apart by a kind | Both are conclusions of analysis resting on evidence | The second check (Verification): three of its fields mean nothing for a need, which has no state and bears on nothing |
| A class beside the need, under a common parent | Each keeps its fields | A diagnosis explains a need. They are not two kinds of one thing, and the parent would hold only the link to evidence |

### What a design issue records today, and the same gap there

A design issue (`DesignFinding`, ADR-0020; renamed by ADR-0086) holds a concern in the reporter's
words, the records it is about, its `evidence`, the reporter's `confidence`, and a `status`:
`Open`, `Addressed` when the design changed in response, or `Dismissed`. `resolutionRationale`
says why, as text. ADR-0020 expected that for an addressed concern the revision would usually be
the explanation. Nothing says which revision. A design issue raised by a reviewer, or from
learner data about an objective, cannot name the questions rewritten or the activity added
because of it, except by comparing two commits and guessing. A diagnosis has the same need: the
example's one question that could not be phrased was which activity was built to answer which
diagnosis.

## Decision

### 1. A diagnosis is a record of its own

```json
{
  "@type": "Class",
  "@id": "Diagnosis",
  "@inherits": "ArmatureDocument",
  "@key": { "@type": "Random" },
  "@metadata": { "armature": { "category": "artifact" } },
  "diagnosis": "xsd:string",
  "subject": { "@type": "Set", "@class": "DesignRecord", "@min_cardinality": 1 },
  "evidence": { "@type": "Set", "@class": "LearningEvidence" },
  "confidence": { "@type": "Optional", "@class": "ConfidenceLevel" },
  "status": "DiagnosisStatus",
  "resolutionRationale": { "@type": "Optional", "@class": "xsd:string" },
  "addressedBy": { "@type": "Set", "@class": "DesignRecord" }
}
```

- `diagnosis` is the explanation in the analyst's words: why the gap exists. The class's noun
  names its text, as `DescriptiveEvidence.finding` and ADR-0086's `issue` do.
- `evidence` and `confidence` are what a design issue has: the evidence the diagnosis rests on, as
  `DescriptiveEvidence` or a `LearningMetric`, and how sure the analyst is (settled question 5).
- It belongs to no approach. A design from needs to objectives writes one where it now writes a
  clause of `rationale`; an action map writes one for each answer to its third step.
- It shares no parent with `Need` but `ArmatureDocument`. One explains the other.
- It is not a design issue and not an alignment target (ADR-0082 decision 8). It carries no
  `asOf`: it is a judgment about the world, not about the design as it stood at a commit.

### 2. What a diagnosis explains

`subject` names the need the diagnosis explains, and the targets it bears on where the design
says which. The example ties every diagnosis to its goal and names an action for three of the
five. So the need is the surest subject, and a target is added when it is known.

The engine checks that each is a design record (constraint 0) and nothing narrower. A diagnosis
of a gap seen in a unit's results, with no need written, may name the unit (settled question 2).
A diagnosis whose only subject is removed is removed with it, and one with other subjects loses that
one (ADR-0085 decision 3).

### 3. Its states

`DiagnosisStatus` has three values.

| Value | Meaning |
|---|---|
| `Open` | Held to be so, and nothing has yet been done about it |
| `Addressed` | Something was done in response: in the design, named by `addressedBy`, or outside it, described in `resolutionRationale` |
| `RuledOut` | No longer held to be so. `resolutionRationale` is required and says why |

`RuledOut` is why a state is stored and not read from the link. The seed's two diagnoses each
rule an explanation out, and the method revisits its diagnosis when the measure does not move.
The rule that `RuledOut` needs its reason is the engine's, as constraint 11 is for a dismissed
design issue (422 `invariant_violation`; its number is given when it is built).

### 4. A diagnosis and a design issue name the records made in response

```json
"addressedBy": { "@type": "Set", "@class": "DesignRecord" }
```

`addressedBy` is a field of `Diagnosis` and a new field of the design issue. It holds the records
made or changed in response: an activity built to answer a diagnosis, the questions rewritten
after a review, a declaration added or declined. A response that removed a record cannot be named
here, since the record is gone: the removal names the design issue that led to it, on the commit
that removed the record (ADR-0085 decision 6). An issue that also names another subject stays, and
may be `Addressed`, with the removal described in `resolutionRationale`; an issue about the removed
record alone is removed with it (ADR-0085 decision 3), and its trace is the entry on the removal
commit. A diagnosis answered by a removal records it in `resolutionRationale`, since a removal's entry
names a design issue and nothing else (ADR-0085 decision 5; Amos, 2026-12-11). If a design shows the
case, the entry is widened when ADR-0085 is built. A record named here and removed later is dropped
from the set (ADR-0085 decision 3), and the removal commit lists it (decision 6). It is optional and may be empty. A design issue without it
reads as it does today.

It is a set and not a relationship record, for the reason ADR-0020 gave for `evidence`: the
link carries no data of its own (ADR-0003).

It sits on the diagnosis or the issue and not on the response, because neither edits the thing
it is about (ADR-0020). A tool that may write them can record what answered one without writing
to the records that did. That is a tool's restraint and not a permission the hub enforces:
authorization is by branch (ADR-0068).

A client that does not know the field and replaces a design issue keeps it if the request names an
earlier revision, and drops it if it names the current one or none (ADR-0084 decision 3).

### 5. What the link does not hold, and what does not bind it

- **A response outside the design.** A change to a tool or a manager's decision has no record
  to point at. It stays in `resolutionRationale`. So an empty `addressedBy` does not mean nothing
  was done.
- **The kind of response** (training, a job aid, a change to the work) and the sort of diagnosis
  (environment, knowledge, skill, motivation). Both are text until a client needs to group by
  them (settled question 3).
- **A verdict.** The link says what was done in response. `status` says where the matter stands.
  Neither implies the other.
- **The commit a design issue was judged at.** `asOf` names the commit at which an issue's subject
  was judged, and the engine checks that the subject exists there (ADR-0057; constraint 13). A
  response is usually made later, so the check does not extend to `addressedBy`. Its records must
  exist in the state the write leaves, like any reference.

### 6. A misconception is left out

A misconception is close kin: an explanation, resting on evidence, of why learners get an
objective wrong, with questions and activities built to answer it. ADR-0082 decision 7 would
make it an alignment target when it becomes a record, and decision 8 says a diagnosis is not
one, for a reason that seems to reach a misconception too. No design written out so far holds a
misconception, so neither record is changed for it (Amos, 2026-12-09; Open questions).

### 7. Reads and contract

- **Reads.** No new read. What answered a diagnosis or a design issue is the field. Which of them
  a record answered is the list route filtered on `addressedBy`. A need's diagnoses are the list
  route filtered on `subject`.
- **The contract.** An additive change: a dated entry in `docs/client-changes.md`, a
  revision in `REVISIONS`, and `DesignIssue.addressedBy` in the record beside it of the fields each
  revision added (ADR-0084 decision 3).
- **The vocabulary.** "Diagnosis" enters `docs/naming-vocabulary.md` in the pull request that
  builds this record (ADR-0073), checked against "Diagnostics", the desktop program's page, which
  sits beside it. "Finding" is not given to it; it becomes an avoided word pointing at "design
  issue" when the release is built (ADR-0086 decision 3).

## Alternatives considered

- **A diagnosis as a design issue.** This record's first draft. The first check failed on it.
- **A diagnosis as an alignment target of its own kind.** Activities could point at it and
  coverage could count over it. It would need status, evidence and confidence rebuilt on the
  target, and ADR-0082 decision 8 says why it is not one.
- **A diagnosis as evidence on the need.** It is a conclusion from evidence, not evidence. It
  could not say what it bears on or carry what was done.
- **One record for a need and a diagnosis, with a kind,** and **a common parent over the two.**
  Both were weighed in the second check, and the parent was chosen and withdrawn in one day. A
  diagnosis explains a need; the two differ in role, not in kind.
- **A common parent over the design issue and the diagnosis,** the revisit ADR-0020 decision 3 asked
  for "if a third case appears". Their fields are nearly alike: subject, evidence, confidence, a state,
  a reason and `addressedBy`. Turned down (Amos, 2026-12-11), for the reason the parent over the need
  was: one is about the design and the other about the world, which is what the first check showed
  must not read alike, and no read yet asks over both. Their two lists of states also differ. A read
  that needs both is the case for reopening it.
- **Leaving it in the need's `rationale`,** as the seed does. Nothing can be asked of it, it has
  no state, and a need diagnosed as not a matter of learning has nowhere to say so.
- **A relationship record between a diagnosis or an issue and each response,** carrying the kind
  of response. Not until the link has data to carry (ADR-0003; settled question 3).
- **A field on the response** naming what it answers, as a child names its parent (ADR-0004).
  Every class of design record would gain it, and a tool would need to write to the records it
  has concerns about.
- **Reading the response from history,** between an issue's `asOf` and the commit that set
  `Addressed`. That finds what changed in the span, not what changed because of the issue.
- **The message of the commit that made the change** (ADR-0025 decision 2), which is where a design's
  reasons already go. It needs no schema, and a tool can write an identifier there. It is
  text, so nothing can be asked of it but a search through history; it cannot be corrected later; and it
  covers everything in the commit, where an issue may be answered by one record of ten. For a removal it
  is the chosen place, one entry per removed record and not text over the whole commit (ADR-0085
  decision 6), since a removed record cannot be named here.

## Open questions

1. **Whether a misconception is a diagnosis** (was question 5; left open by Amos, 2026-12-09). It
   explains a shortfall, rests on evidence and has work built to answer it. ADR-0082 decisions 7
   and 8 treat the two differently. *Recommendation:* decide it with the first design that holds a
   misconception, and make the two decisions agree then.

## Settled (Amos, 2026-12-09, each as recommended)

1. **The link's name is `addressedBy`.** It matches the state `Addressed` and follows
   `generatedBy`, which also names a record (`replacedBy`, in ADR-0071, is proposed and does the
   same). `createdBy` and `attestedBy` name people; the risk is taken. `response` was the
   alternative.
2. **One field, `subject`, for what a diagnosis explains,** as a note, an issue and a metric have.
   Two fields (the need, and the targets blocked) would let the need be required, and would refuse
   a diagnosis made where no need was written.
3. **Sorts of diagnosis and kinds of response are text** until the first record for the action-map
   tool, whose method names both; then an optional term beside the text (ADR-0010).
4. **No rule ties the link to the state.** A `RuledOut` diagnosis or a `Dismissed` issue with a
   response is odd, and a linter can say so.
5. **A diagnosis rests on evidence by a set, with one confidence,** as a design issue has, and not
   by a link with a confidence for each pair as a need does (`NeedEvidenceLink`). The example names
   a source for one diagnosis of five and a confidence for none.
6. **"Held to be so" and "answered" are one field,** `status`, until a design holds a diagnosis
   that was answered and later ruled out.

Settled earlier that day: whether a design issue says what sort of concern it is, so that a
diagnosis written as one could be told apart. A diagnosis is not written as one.

## Verification

**On paper (2026-12-07; `trial-encoding-round-four.md`).** With the link, the example's one
question that could not be phrased can be: the activity built to answer a cause is named by
that cause's finding. The gain in that design is small. Its six responses that are not training
have no records to point at, so they stay in text.

**The condition of acceptance, met (Amos, 2026-12-11).** The check below asked whether a reason in the
workplace can be told from a flaw in the design when both are findings. It failed, and the design changed
so that they are not: a diagnosis is a class of its own, which any client lists apart from design
issues. No further check is owed for acceptance.

**The check, run on 2026-12-09: failed (Amos).** The example's five causes were written through the API
into a scratch store as findings, among six ordinary findings about the same design (a missing practice
activity, a scenario ending that contradicts policy, a rubric, customer details in transcripts, an activity's
type, a doubtful baseline), all by one author, with no category word in any label and identifiers the hub
minted. They were opened in the viewer's Design Graph, whose "Notes and findings" column lists them alike.
Amos judged it a failure: a cause in the workplace and a flaw in the design are two very different artifacts,
the graph treats them the same, and the finding's text is not a safe way to tell them apart. Amos added two
points that reach past open question 2 (the numbering of that day; the question, a category on the finding,
was settled the same day): the record for problems found in a design could be better named than
"finding", and "finding" may be too narrow for the kind of design evidence other design approaches need.
The encoding paraphrases a copyrighted example and is not kept in the repository.

The check as specified, before it was run (2026-12-08): write the example's five causes into
a scratch store as findings, among ordinary findings about the same design, and open them in one client
that lists findings. It passes if a reader can tell a cause in the workplace from a defect in the design
without reading every sentence. It fails if the five read as defects, and open question 2's category is
then added before acceptance. Amos is the reader: the encoding was drafted with Claude, which should not
also judge it.

**The second check, as specified (2026-12-09, later; approved by Amos before the encoding).** Eight records
on paper: the example's five causes, its measured goal read as a need, and the seed's two needs with their
evidence. Two shapes: `LearningNeed` as it stands beside a class of its own for a cause, and one record for a
conclusion of analysis with a kind. The one record is chosen if all five of these hold, and a class of its own
if any of the first three fails:

1. every field of the one record means something for both kinds, or is optional with no rule by kind; one
   field used by a single kind is allowed, two is a fail;
2. both kinds rest on evidence through the same link, with `confidence` in the same place;
3. what answered it is named in one direction for both; keeping `generatedBy` on the objective and
   `addressedBy` on the cause, by kind, is a fail;
4. at least one question the design asks is phrased once over the one record and needs two queries over two
   classes;
5. listed together, a need and a cause read to Amos as one sort of artifact, differing in kind.

If the first three hold and the fourth or fifth does not, it is a tie, and a design from another approach
that reports its analysis is encoded next. The test is on paper, proposes no change to `LearningNeed`, and
its encoding and scores are `trial-encoding-round-seven.md`.

**The second check, run on 2026-12-09, later.** By the rule as written the result was a class of its own:
condition 1 failed, three fields of the one record being used by causes alone (what it bears on, a status,
and what was done as text). Conditions 2 and 4 held; condition 3 held only by reversing
`LearningObjective.generatedBy`. Amos judged condition 5 to hold: different shapes that serve similar
purposes. Conditions 1 and 5 therefore argued for different shapes, one asking how the two are built and the
other how they read, and the rule had let the first decide. A third shape, left out of the test, answers
both: an abstract parent with a class for each kind, as `LearningEvidence` stands over its two classes. Amos
chose it, made now and not when a third kind appears. The encoding also showed that a cause explains a need:
the source ties every cause to its goal and names an action for three of the five, the reverse of decision
1's order for `subject`.

**Later the same day, the parent was withdrawn (Amos).** Asked where the word "cause" came from, the
example's page was read again: it uses neither "cause" nor "barrier", and calls the step "find out why they
aren't doing it". Amos then observed that the need and the action map's goal are the two records that serve
similar purposes in the two approaches, that the approach from needs to objectives has no place for a
diagnosis of the need, and that both approaches should have one. The seed bears this out: each of its two
needs carries a diagnosis as a clause of `rationale`. So a need and a diagnosis are not two of a kind, the
reason for the parent is gone, and Amos decided: no common parent; a class of its own, `Diagnosis`, for both
approaches; the misconception left out of it for now (Open questions). The second check's eight records are
three needs and five diagnoses of one of them, which is what decision 1 now says.

**Limits.** One design, a teaching example written by the method's author. The published
action map states no diagnosis, so nothing in it tests this record. No client was tried.

**Platform checks.** None new. A set of references typed to `DesignRecord` is what `subject`
already is (ADR-0017), and a class with a `Random` key, an enum and sets of references is what
`DesignFinding` is.

## Consequences

**Positive**

- Why a gap exists has a record, in any approach, with its evidence, its state and what was done.
  "This is not a training problem" can be written down.
- "What was built to answer this?" and "what did this record answer?" can be asked of a diagnosis
  and of a design issue.
- A design issue keeps the meaning ADR-0020 gave it. Its subject is not widened and `Addressed`
  still means the design changed.
- The path from learner data to a revision gains its last step: from the issue to what was changed.

**Negative**

- One more class, with a list of states of its own, for tools to learn.
- A design from needs to objectives now has two places for a diagnosis, the record and the need's
  `rationale`, and nothing moves the old text.
- The link is partial by nature. A response outside the design is still text.
- The class rests on one teaching example and two seed needs. The published action map states no
  diagnosis.

**Neutral**

- No existing class or field changes. The class and the field are additive.
- `Need` keeps its fields and its link to evidence. Its name changes by ADR-0082 decision 11, not here.
- `resolutionRationale` and constraint 11 are unchanged for a design issue.

## Related

- ADR-0001, ADR-0009 — evidence and the link from a need to it
- ADR-0003, ADR-0004 — a set or a relationship record, and which end names the other
- ADR-0010 — text first, a term beside it when use shows the need
- ADR-0017 — `DesignRecord`, the type of `subject` and of `addressedBy`
- ADR-0020 — the design issue; amended
- ADR-0025 — a commit's message as the reason for a change
- ADR-0057 — `asOf` on design issues; annotated
- ADR-0076, ADR-0082 — alignment targets, why a diagnosis is not one, and the misconception
- ADR-0077 — a target met without training is not delegated
- ADR-0085 — a removal names the design issue that led to it, and a removed record leaves `addressedBy`
- ADR-0086 — the design issue's name
- `trial-encoding-round-four.md`, `trial-encoding-round-seven.md` — the action-map example, and
  the test beside the need
- ADR-0082 decision 11 — a measured goal is a need, with no common parent and no kind, and
  `LearningNeed` is renamed `Need`
