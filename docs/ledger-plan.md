# Ledger: LEED decision tracking for Armature — plan

*Status: draft 2026-11-12, revised 2026-12-14, rewritten 2026-12-15 on ADR-0093 as revised that day, after a review of both (`docs/ledger-and-adr-0093-review-2026-12-15.md`, whose identifiers are cited here) and Amos's decisions in conversation. A plan for a client of the hub, built outside this repository (proposed `mossglenn/armature-ledger`), in the shape of `docs/mcp-server-plan.md` and `docs/datashop-bridge-plan.md`. Ledger is a decision tracker for Armature, after the LEED tracker (Totino & Kessler). This rewrite replaces the earlier drafts in place; they stay in the history (`git log -- docs/ledger-plan.md`), and §0 says what changed. Sections 9.1, 11, 12 and 14 keep their numbers, since other records cite them.*

Abbreviations: LEED (Learning Engineering Evidence and Decision, the MIT tracker), LE (learning engineering), LEP (the learning engineering process, Kessler et al. 2022), JAID (*Journal of Applied Instructional Design*), SME (subject-matter expert), CIF (Canvas Innovation Fund, the MIT program behind 13 of the paper's projects), ADR (Architecture Decision Record), MCP (Model Context Protocol), AI (artificial intelligence), CLI (command-line interface), API (application programming interface), CI (continuous integration), MIT (Massachusetts Institute of Technology), ICICLE (the IEEE International Consortium for Innovation and Collaboration in Learning Engineering), SIG (special interest group), CSV (comma-separated values), XLSX (the Excel workbook format), LMS (learning management system), VTT (WebVTT, a transcript format).

---

## 0. What changed in this rewrite (2026-12-15)

The revision of 14 December reframed Ledger at the top of the plan and left §2.3 to §9 describing an encoding Amos had declined that day: a `DesignNote` with trailers, coded with the paper's codebook. A review the next day found that a builder following those sections would build it (R4-02), and Amos then changed the record's shape. This rewrite is on that record.

- **The record is ADR-0093's:** a `DesignDecision` in a `DecisionLog`. Ledger writes no trailers, no codes and no status, in any version (§3).
- **A decision belongs to a log, not to a design record.** The anchoring of the earlier drafts, a unit standing in for the project, is gone. A decision's links to design records are optional (§3.2).
- **Three jobs: record, revisit, share.** Share is new: the 2024 paper's third benefit, the tracker as what a team shows to stakeholders (§1, §9.2). Import and export are the way in and the way out.
- **Revisiting and replacing are two links,** `revisits` and `supersedes`, and what a decision changed is `resultedIn`. "Keep, revise, iterate" is no longer a choice the person makes among three (§9.1).
- **What is due for a revisit is a read at the head of a branch.** The event feed only makes notice prompt, and a merge into `main` is not the end of a cycle (§9.1; R2-02, R2-03).
- **The reads of where a decision stands are one module,** run first in the demonstration, then in Ledger, then given by the hub (§3.4).
- **Capture asks two lines, what and why.** A decision with no reason is not saved, and no draft waits in an inbox (§5.3; R4-03).
- **The evaluation counts what the record holds** (§10).
- **The demonstration is one worked example** that loads nothing, in a new repository (§14).
- **The corpus figure is corrected:** 57 of the 67 revisions came from three of the four internal projects (L-01).

---

## 1. Purpose

Ledger is a LEED tracker kept in Armature: the decisions of one design project, each a record that can be linked to what it is about, what it rests on and what it changed, and that a team returns to. Its three jobs are the three benefits Totino & Kessler (2024) give the tracker:

| Job | The benefit it serves | What the person does |
|---|---|---|
| **Record** | "Decisions and justifications become concrete" | Writes a decision in two lines, at the moment it is made |
| **Revisit** | "Decisions become entry points to iteration, supported by new evidence" | Looks again at what is due, with what has come in, and decides |
| **Share** | "Explicit evidence and reasoning guide stakeholder conversations" | Shows the log as a table, hands it to someone, or reads the decisions about one record before changing it |

Import and export are not a job. A team arrives with a spreadsheet and can always leave with one.

**Why record and revisit are the hard jobs.** Totino & Kessler (2025) coded 283 decisions recorded across 18 projects at MIT between fall 2021 and fall 2024. Three quarters were new decisions (211), most made while a project was first taking shape. Revisions (67) came mostly from projects that ran several LE cycles: 57 from three of the four internal projects. Of the 27 decisions influenced by data, 14 cited an existing data source; the rest stated an intent to collect it. One external project logged five decisions at the start and nothing after. The paper's own caution is that "there is no guarantee a practitioner will remain dedicated to using it."

Armature's reading, from the research doc (`docs/research/learning-data-standards-precedents.md`), is that *tracking fades without a payoff*. The paper does not test that cause; Ledger's evaluation does (§10). So recording has to cost almost nothing, and the log has to give something back: decisions brought to the team when there is a reason to look again, and a table a stakeholder can read.

**A tracker holds more than decisions about artifacts.** The 2024 paper says a tracker holds decisions "of varying 'grain size' from overall strategy to specific content choices", and its Fig. 5 recorded "decisions about the enrollment strategy for the optional training and decisions about the actual training experience". Neither paper counts the share of each. A decision about an enrollment strategy has nothing in the graph to point at, so a decision belongs to its log, and Ledger can be the first thing a learning engineering team uses in Armature: a log kept before any of the design is in the graph, with links added as objectives and items arrive.

### What it demonstrates

From `docs/demo-coverage.md`, what Ledger shows: a read at any commit (the log as it stood then); history and what changed since a commit (the due list); the one write path and its batches (a decision in the same commit as its change); external references and attachments (import); attestations (a person's yes to an AI partner's proposal). What it uses without making it the point: the impact and path reads (decisions about a record), agent provenance, the event feed, workspaces and merge requests (a decision handed in with its change), and outcome records as a reason to revisit.

### What it triggers

`docs/development-plan.md` §6 names "a needs-analysis tool modeling the LEED tracker's columns" as a trigger for `DesignDecision`. Ledger is that tool, and ADR-0093 is the record (§11).

---

## 2. The LEED tracker, as data

### 2.1 What practitioners write

LEED has no published template. Totino & Kessler (2024, Fig. 2; the ICICLE book has the same figure) suggest six columns in two groups and tell teams to adapt them, as every example in both papers does.

| | Suggested column | What it holds (the 2024 paper's account) | In the record (ADR-0093) |
|---|---|---|---|
| A | Design Decision | "Decisions that get enacted in a design are recorded" | `label` |
| B | Influence or Source of Decision | What the decision rests on | `source`, word for word; `basedOn` where the source is a record |
| C | Justification | Why: "often a part of the thought process that loses critical nuance or is difficult to communicate unless written down" | `rationale` |
| D | Revisited Decision? | That the team came back, and on what occasion (Fig. 5: "Yes - prep for 2nd round of enrollment strategy implementation") | **Read:** the later decisions that name it in `revisits`; the occasion is in their `rationale` |
| E | Source (i.e., data collected) | When deciding, "what further evidence needs to be collected"; at the revisit, the data looked at | `evidenceNeeded` on the decision; the revisit's `basedOn` and `source` |
| F | Resulted in Iteration? | What the revisit led to (Fig. 5: "Now start pulling TA assignment data before, during, and after semester to watch for dept trends") | **Read:** the revisit's `label`; and its `resultedIn` and `supersedes`, where it has them |

**Whose words are whose.** The columns and the quotations are the source's. The three questions Ledger asks at a revisit (the right decision, the right source, the right justification?) are Amos's reading of columns A to C looked at again; the papers do not state them. `supersedes`, and the whole idea of which decisions are in force, is Armature's: the source records that a decision was revisited and what came of it, not how decisions replace one another over time.

**Seven trackers, no two with the same headers.** That is why import maps columns per tracker (§4):

| Tracker | Its columns |
|---|---|
| A teaching assistant training (2024, Fig. 5) | Design Decision · Influence/Source · Justification · Revisited Decision? · Source (i.e., data collected) · Resulted in Iteration?, the six suggested |
| An instructor training (2024, Fig. 3) | Design Decision · Justification |
| An LMS resource site for instructors (2024, Fig. 4) | Key Decision or Edit/Update? · Description · Date of Decision or Edit/Update · Source · Justification |
| A music course redesign (2024, Fig. 6) | Feature · Influence(s) · Justification |
| External project 1 (2025, Fig. 3) | Feature · Decision by Course Team · Justification · Learner Feedback · Date of change · Change in Rerun |
| Internal project 3 (2025, Fig. 4) | Key Decision or Edit/Update? · Description · When (starting with most recent) · Source · Justification |
| CIF project 2, a curated document (2025, Fig. 2) | Problem · Potential solution · Pros · Cons, the implemented solution highlighted |

Two of the adaptations name what a decision is about in a column of its own, *Feature*: a `subject`, where the graph holds that feature. Dates are months ("Aug 2023", "January 2022"), which `decidedOn` holds as written.

Internal project 3 logged 59 decisions, the most of any project, because it recorded minor edits beside key decisions ("Key Decision or Edit/Update?"). In Armature the reason for an edit is its commit's message, so Ledger never asks for those.

### 2.2 The codebook is not in the record

The 2025 paper's codebook (its Table 5: influences, the type of decision, the LE cycle, a data link) was applied afterwards by its two authors, who agreed only moderately on influences (κ = 0.42). It is analysis of decisions, not part of them (Amos, 2026-12-14; ADR-0093 decision 7). Ledger stores none of it and asks for none of it. What a decision rests on is in the person's words, and a researcher who wants codes gets an export laid out for coding (§10).

One finding from the codebook shapes §9.1: the influences behind the 67 revisions were *Requirements* 39, *Experience* 29, *Context* 28, technology affordance 23, *Data* 10, *Research* 5 and technology constraint 3. Most revisits are prompted by people and platforms, not by data, so a round has to be something a person can start.

---

## 3. The record

### 3.1 Two classes

ADR-0093 defines them, and Ledger writes nothing else. A decision, as Ledger would write it:

```json
{
  "@type": "DesignDecision",
  "@id": "DesignDecision/ledger-01JF3K…",
  "log": "DecisionLog/ta-training",
  "label": "Use scenario-based items for Module 3 checks",
  "rationale": "Recall items didn't discriminate in the SME pilot; the objective is application-level and the old items tested definitions.",
  "subject": ["Assessment/m3-check"],
  "basedOn": ["DescriptiveEvidence/sme-pilot-round2"],
  "source": "SME pilot, round 2",
  "evidenceNeeded": "Per-item discrimination after the spring run",
  "alternatives": "Keep the recall items and add two scenarios (less rework; the objective still untested)",
  "responsible": "the course instructor",
  "decidedOn": "2026-11"
}
```

Three fields are required: `label`, `rationale` and `log`. The hub fills `createdBy` and `asOf`. The links (`subject`, `basedOn`, `resultedIn`, `revisits`, `supersedes`) are all optional, and each answers one question:

| Link | Question | Said |
|---|---|---|
| `subject` | What is this about? | when deciding |
| `basedOn` | What does it rest on? | when deciding, or at a revisit |
| `resultedIn` | What did it create or change? | after acting, best by the tool |
| `revisits` | Which earlier decisions does it look at again? | at a revisit |
| `supersedes` | Which earlier decisions does it replace? | at a revisit, or whenever one is replaced |

### 3.2 The log

A `DecisionLog` holds one project's decisions. It has a name, an optional `subject` (the designs it is about) and no parent.

- **It is created on `main`, by someone who may write there.** ADR-0093 decision 6 refuses a log written on any other branch, so only a maintainer creates one, and two people cannot each start a log for the same project on their own workspaces. Setting Ledger up for a project is that person's step.
- **Ledger finds its log by listing,** once, at setup, and remembers the answer: with one log it uses it; with several it asks which; with none it says that a maintainer creates the first.
- **An instance may hold several logs,** one a project. Combining logs is a feature to remember, not to build (Amos, 2026-12-15): it is a change of `log` on each decision.
- **How setup's one write reaches the remote's `main`** from a person's machine, where Ledger is paired with a workspace hub, is settled in the spike (§13, M2): through the workspace hub's remote client, or by a command the maintainer runs against the remote.

### 3.3 Identifiers

The key is random, so the tool supplies the identifier (ADR-0024; `docs/schema-guide.md`). A capture: `DesignDecision/ledger-<ulid>`, sortable and minted on the person's machine. An imported row: `DesignDecision/leed-<importId>-<rowId>`, and its revisit `…-<rowId>-r<n>`, so importing the same file again names the same records (§4.4).

### 3.4 Where a decision stands

Nothing is stored (ADR-0093 decision 3). At a ref:

- **Accepted** when a person wrote it. An agent's decision is *Proposed* until a person affirms it, *Declined* if one declines it.
- **In force** when accepted and named in no accepted decision's `supersedes`; otherwise *Superseded*. In force means not replaced; it does not mean still followed.
- **Revisited** by each accepted decision that names it in `revisits`.

These rules are one module, `standing`, in `@armature/ledger-core`, with test vectors. The demonstration runs it first (§14). Ledger runs it over a list of the log's decisions until the hub gives the read, and then calls the hub (§11). Until an agent can write decisions (§8), every decision is accepted, and the module follows only `supersedes` and `revisits`.

### 3.5 What Ledger never writes

Trailers in a note's text; influence codes, a decision type or a category; a status; a `Decision:` trailer on a commit; a decision without a reason. A capture a person types is written as the person, with no `Armature-Agent` header (R2-04).

---

## 4. Import and export

### 4.1 Shape

A batch command, the person importing as author, on the person's machine through the workspace hub. Built like a Zotero translator (the research doc's model for importers): a **profile** maps a team's columns onto the record's fields. No single profile fits (§2.1), so the seven printed layouts are presets, the dry run always shows the mapping header by header for the person to confirm or change, and a confirmed mapping is saved as the team's own.

```text
ledger import <file> --log <log> [--profile leed-suggested|<saved>] [--dry-run]
```

### 4.2 Pipeline

1. **Read.** CSV or XLSX, or rows pasted. Hash the source bytes.
2. **Map.** Headers to fields, with tolerant matching (case, punctuation, "Influence/Source" against "Influence"); without a named profile the mapping is proposed from the headers and confirmed in the dry run. A column with no field goes into `description` word for word under "Imported fields", never dropped. The person maps; nothing is guessed by a model (§4.6).
3. **Normalize.** A date becomes `decidedOn` at the precision written ("Aug 2023" is `2023-08`); an ambiguous date is flagged. Multi-decision cells split only on explicit bullets. The source column is kept word for word as `source`. No codes.
4. **Stable row ids.** Row numbers shift when someone sorts the sheet. If the sheet has no id column, the dry run proposes adding one (`LEED-ID`). Without it, a second import falls back to content hashing and warns.
5. **The log.** Every row goes into the log the person names. Import cannot create one (§3.2).
6. **Links, offered and optional.** Each decision's text matched against record labels at the workspace head, candidates shown with scores, for `subject`. Skipped means no subject: there is no fallback. A *Feature* column is offered the same way.
7. **Evidence.** A source that is a link or a file can become a `DescriptiveEvidence` record with an `ExternalRef` or an `Attachment`, named in `basedOn`, when the person says so; otherwise it stays text in `source`.
8. **Revisits.** A row with columns D to F filled becomes two decisions: the row's, and a revisit that names it in `revisits`, its `label` from F, its `rationale` from D's text beyond "yes", its `basedOn` or `source` from E (L-10). `supersedes` is never guessed: a spreadsheet says a decision was revisited, not that it was replaced. A row marked "Edit/Update" names no earlier row in the source; the person links it or leaves it.
9. **Rows that cannot be saved** are held on the import's review screen, not in the graph: a row with no justification needs one, and so does a revisit whose column D says only "yes". The person writes it or skips the row.
10. **Who.** A "Who" column that gives a role becomes `responsible`. Names in it become `Co-Authored-By` claims on the commit, which the hub records as sent (ADR-0067 decision 6). Writing as those people is refused, and Ledger does not try.
11. **Dry run, then write.** A list of what will be created, then one batch with `If-Match`. Each decision carries where it came from: the file as an `Attachment` by `sha-256`, the row as an `ExternalRef`.

### 4.3 Where it lands

On the person's workspace, as any write does: a commit there, then a push, then a merge request, then a merge (ADR-0072). Ledger reads the workspace's status before it writes, and says so when the workspace is not linked (R2-07). The workspace must hold the log, so one made before the log reached `main` takes in `main` first.

### 4.4 A second import shows differences

Deterministic identifiers mean importing the same file twice changes nothing. Importing a changed file shows the differences for the person to take or leave, row by row, under `If-Match`; it never replaces a decision whole, since that would undo every link added since (R3-11). A scheduled import and the sheet as a team's working surface are cut until a team asks: editing a sheet row edits a decision in place, where the record's way to change a decision is a later decision (R4-09).

### 4.5 Export

`ledger export --log <log> --layout <name>` writes the log's decisions as rows, in the six suggested columns or any of the printed layouts. Columns D to F are filled from each decision's revisits, most recent first in the cell; the "Key Decision or Edit/Update?" layouts write each revisit as a row of its own. Each row carries its identifier, and each revisit its own, so export followed by import doubles nothing (R4-09). What a spreadsheet cannot hold (links, `supersedes`) is listed beside the export, not hidden.

### 4.6 Curated documents

Seven of the paper's 18 projects kept decisions, in whole or in part, in a narrative "curated document": in CIF project 2, problems, potential solutions, pros and cons, with the implemented solution highlighted (2025, Fig. 2). The person maps it (Amos, 2026-12-14): the highlighted solution is the decision, the problem and that solution's pros and cons its `rationale`, the solutions not taken its `alternatives`. Help from a model waits for §8.

---

## 5. Recording: the channels considered

Decisions happen in four kinds of place: **inside an Armature tool** (editing, reviewing), **away from the graph** (meetings, a hallway, thinking), **in dialogue with an AI partner**, and **in a shared team artifact** (the sheet). A channel is judged on its cost at the moment, whether it knows what the decision is about and what it rests on, which of the four places it reaches, its build cost, and its fit with Armature's identity rules.

### 5.1 Twelve candidates

| # | Channel | Cost at moment | Knows the subject | Knows the evidence | Reach | Build cost | Notes |
|---|---|---|---|---|---|---|---|
| 1 | **"This was a decision" on a commit** in Armature tools | ~1 keystroke | Yes (the commit's records) | Weak | In-tool | Low per tool, needs adoption | Recording as a byproduct |
| 2 | "Decide…" on any record, by an `armature://decide` deep link | 2–3 s and typing | Yes | Medium | In-tool | Low to medium | The viewer stays read-only; the link hands off |
| 3 | **A global hotkey** (Raycast, or a small window) | 5–10 s | By a picker | By a picker | Anywhere on the machine | Low (Raycast) | The ambient channel |
| 4 | CLI `ledger add "…"` | 5–10 s | `--about` | `--because` | Terminal | Very low | The core of #3; scriptable |
| 5 | **An MCP tool: the AI partner proposes the decision** | ~2 s (confirm) | Good (it read the records) | **Best** (it read the evidence) | AI dialogue | Medium | The agent as author, a person endorses |
| 6 | Meeting-transcript mining (VTT to proposed decisions) | 0 at the moment | Medium | Medium | Meetings | Medium | A batch; only as proposals |
| 7 | The team's sheet, imported (§4) | As today | No | No | The shared artifact | Low | For teams with a tracker already |
| 8 | Chat: Slack `/decide`, Telegram | 5–10 s | No | No | Mobile, team chat | Medium | The workspace hub is on the laptop; needs a relay |
| 9 | Obsidian inline `decision::` lines, watched | 3–5 s inside notes | No | Medium | Note-taking | Medium | Fragile parsing |
| 10 | Voice memo, transcribed | 5 s, hands-free | No | No | Mobile | Medium | A rare need |
| 11 | Browser bookmarklet, the page as evidence | 5 s | No | Good for web sources | Browser | Low | Narrow |
| 12 | Email in | 30 s and more | No | Medium | Anywhere | Medium | Too slow |

### 5.2 Why these three

The pick is **#1 and #2 (in-flow), #3 and #4 (ambient), #5 (the AI partner)**. Together they cover three of the four places, each with a different strength, on one write path:

- **In-flow** knows what the decision changed, for free, but only for decisions made while editing.
- **Ambient** reaches everything else on the machine. It knows nothing about the decision but its words, which is enough: a decision needs no link to be saved.
- **The AI partner** is the only channel that links evidence at the moment of decision. It is also Armature's thesis in miniature: the structure gives the AI the context to be a design partner, and what it writes goes through a person.

The fourth place, the team's sheet, is import. The others are narrow, slow, or a later batch form of #5.

### 5.3 One contract underneath

Every channel produces the same draft. Two lines are required, what and why; a channel that has only one asks for the other before it saves, and nothing waits in an inbox (R4-03).

```ts
type DecisionDraft = {
  label: string;             // the decision, one sentence
  rationale: string;         // why
  log: string;               // DecisionLog id, from setup
  subject?: string[];        // what it is about
  fragmentId?: string;       // one part of an item; needs exactly one subject
  basedOn?: string[];        // records it rests on
  source?: string;           // what it rests on that is no record
  evidenceNeeded?: string;   // what will show whether it worked
  alternatives?: string;
  resultedIn?: string[];     // records created or changed because of it
  revisits?: string[];       // decisions looked at again
  supersedes?: string[];     // decisions replaced
  decidedOn?: string;        // YYYY, YYYY-MM or YYYY-MM-DD; absent means today
  responsible?: string;      // a role, where not the author
};
```

`@armature/ledger-core` owns validation, id minting, the `standing` module (§3.4), the offline spool (§7.4), and the write through `@armature/client` with `Armature-Local-Token`. Every front end is thin.

### 5.4 Completing a decision later

The biggest lever on cost is **not asking for links at the moment of decision**. What a decision lacks is read from the record itself, with no flag stored (R4-04): no `subject`, no `basedOn`, no `evidenceNeeded`, no `alternatives`. `ledger complete` lists such decisions and offers, for each, candidates from the decision's own words and from what was written recently.

**It carries the tracker's prompts.** The paper credits the tracker's structure with nudging practitioners toward learning-engineering habits (centering learners, instrumenting, revisiting), citing Dalsgaard & Halskov (2012), "the key … lies not in the tool itself, but in the practices established for its use". A five-second capture drops those columns. Completing gives them back one at a time, chosen by what the entry lacks: *How will you know this worked?* (`evidenceNeeded`), *What else did you consider?* (`alternatives`), *What is this about?* (`subject`). One question, skippable, never a form.

An edit that completes a decision is an ordinary commit. A change of mind is a later decision (§9.1).

---

## 6. In-flow recording (Armature tools)

**Where:** CoQui, Quiver, and any tool with a commit dialog; the viewer by a deep link.

### 6.1 On a commit

- A shared component, `<DecisionToggle/>`, in `@armature/ledger-ui`, under a tool's commit-message field: `☐ This was a decision`.
- When checked, the commit message's first line is the decision and its body the reason, and the tool writes the decision **in the same commit as the change**, with the records that commit changes in `resultedIn`. A batch may name a record it creates in the same request (`docs/schema-guide.md`, "Several documents, one commit"), so there is one request and no trailer.
- **Cost:** one keystroke beyond what the person already typed.

A commit that touches forty records names the ones the person selected, where the tool knows, and otherwise the unit that holds them. A commit that reverses an earlier decision offers "replaces…" with the decisions in force about the same records, which fills `supersedes`. A tool that updates an attachment can offer the same (ADR-0093 decision 4).

### 6.2 "Decide…" by deep link

The viewer only reads. So it offers a link, `armature://decide?subject=…&ref=…`, that the desktop program would route to Ledger's capture window with the subject filled. That routing is the held half of GitHub issue #176, not a small change (R2-06); this channel waits for it.

### 6.3 For and against

| For | Against |
|---|---|
| Knows what the decision changed, exactly | Covers only decisions made while editing |
| Rides an action the person already takes | Each tool must adopt the component |
| Decision and change are one commit | Commit messages are often terse; the reason may be thin |

---

## 7. Ambient recording (the command line and a hotkey)

**Where:** anywhere on the person's machine: after a meeting, mid-email, while sketching.

### 7.1 The interaction

A global hotkey opens a small window:

```text
┌───────────────────────────────────────────────────────────────┐
│ Decided: Drop the pre-test for M2                             │
│     why: SME time is the bottleneck this term                 │
│    know: (optional) how will you know this worked?            │
│   @ about (optional)        # based on (optional)             │
│                                     ⏎ save   ⇧⏎ save and next │
└───────────────────────────────────────────────────────────────┘
```

- What and why, then **Enter**. That is the whole required interaction.
- `@` opens a record picker for `subject` (labels at the workspace head, recent first); `#` one for `basedOn`, or a pasted link.
- `⇧⏎` saves and clears for the next, since meetings produce decisions in runs.

### 7.2 Front ends, in order

1. **CLI** (`ledger add "…" --why "…" --about Module/m2 --because <id>`). The reference implementation; scriptable; how tests drive capture.
2. **Raycast extension.** Amos's daily driver; React in TypeScript like the rest of the stack. Commands: *Add a decision*, *Complete*, *Due for a revisit*.
3. **A tray window** (Tauri, small). Only when a person without Raycast uses it (Windows, Linux).

**Why not in the desktop program?** Its plan rules it out: "The program is not a tool… nothing a plugin would build" (Development Principle 5). The hotkey belongs to Ledger.

### 7.3 Identity and pairing

Writes go to the workspace hub as the person, with `Armature-Local-Token` from the pairing screen. A tool launched from the program's Tools list is given `ARMATURE_HUB_URL`, `ARMATURE_USER` and `ARMATURE_LOCAL_TOKEN`; the value is kept across starts in the keychain (desktop plan §7).

### 7.4 Never lose a capture

If the hub is not answering (the program quit, the laptop just woke), a complete draft goes to `~/.armature/ledger/spool.jsonl` and is written on the next successful contact, oldest first; the window says "saved locally, will sync". The spool holds only drafts that could be saved as they are. It is not a place for unfinished ones.

### 7.5 For and against

| For | Against |
|---|---|
| Reaches decisions made away from the graph | Knows nothing but the words; links come later, or never |
| The cheapest channel to build | Mac-first until the tray window exists |
| Daily use by Amos is the usage ADR-0010 waited for | A hotkey helps only if the person remembers it |

---

## 8. The AI partner (MCP)

**Where:** any conversation with an assistant that has the Armature MCP server attached.

### 8.1 Interaction

- **Asked:** the person says "log that" or "record this decision".
- **Noticed:** the assistant hears decision language ("let's go with", "we'll drop") and asks *once*: "Log 'Drop the M2 pre-test' as a decision?" It never logs without the person's yes, and does not ask twice in a thread for the same decision (§12 question 8).

The assistant drafts the whole decision: the sentence, the reason, the sources named in the conversation, what it is about, the alternatives the conversation weighed, what would show whether it worked, and **the evidence it read in this conversation** as `basedOn`. It shows the draft and writes on confirmation.

### 8.2 The tool

`propose_decision` is not in `armature-mcp` or its plan today; its write tools are `start_proposal_branch`, `propose_note` and `propose_finding` (R4-06). It goes into that plan first, with the draft of §5.3 as its arguments. It writes as the agent acting for the person (ADR-0067 decision 3), so the decision reads as *Proposed*.

**Ledger shows the proposals waiting for the person,** first in `ledger complete`, with an accept and a decline that write the person's attestation (ADR-0028). The MCP server cannot write it: an attestation's author is whoever calls. Three rules about endorsements wait for this milestone (ADR-0093, "Still open"): whether one still counts after the decision is edited, what one affirmation and one refusal add up to, and whether a merge into `main` accepts.

### 8.3 Later: a batch form

`ledger mine <transcript.vtt>` runs the same drafting over a meeting transcript and writes every candidate as a proposal. Drafted rationale has low precision, so nothing here is ever accepted without a person. A curated document read by a model (§4.6) is the same job.

### 8.4 Risks

- **Too many proposals.** The ask-once rule contains it; §10 tracks how many proposals are accepted. Below about half, noticing is too eager.
- **Logging what the person seems to want decided.** The draft is shown word for word before writing; the person edits or declines.
- **Prompt injection through record text.** The MCP plan's defenses: writes off by default, never to `main`, a person merges.

### 8.5 For and against

| For | Against |
|---|---|
| The only channel that links evidence at decision time | Depends on work in `armature-mcp` |
| Shows agent provenance and endorsement | Covers only decisions made in AI dialogue |
| Records alternatives, which people almost never write down | Depends on the model; needs the scripted conversations of §13 |

---

## 9. Revisit and share

Without these, Ledger is a better spreadsheet and will fade like one. Every read here is computed, at the head of a branch or at any commit; none is stored.

| Read | Question it answers | From |
|---|---|---|
| **The log** | "What have we decided, and why?" The table of §9.2 | The log's decisions, with `standing` |
| **Why is this like this?** | "What decisions are about this record?" | Decisions naming it in `subject` or `resultedIn`; those in force first |
| **Due for a revisit** | "Which decisions is there a reason to look at again?" | §9.1 |
| **To complete** | "What lacks a link, or waits for my yes?" | Absent fields; proposals (§5.4, §8.2) |
| **Changed since** | "What happened to what this decision is about?" | Commits touching its `subject` after its `asOf`; shown apart, never as its result |

### 9.1 Revisiting rounds

*Added 2026-12-14 (Amos):* the tool starts revisiting, not the designer's memory. A **revisiting round** is a set of decisions due for a second look, worked through together, by one person in ten minutes or by a team in a meeting.

**What is due is a read, not an event.** For each decision in force, at the head of the branch:

| Reason | How it is seen |
|---|---|
| What it is about has changed | A commit touching its `subject` after its `asOf` |
| Data about it has arrived | A `LearningDataset` or `LearningMetric` about its `subject`, written after its `asOf`; first where the decision has an `evidenceNeeded` |
| An issue was opened on what it is about | A design issue whose `subject` it shares |
| A source changed | The person marks one, since text cannot be matched by machine; or a record named in `basedOn` changed |
| It was never revisited | It has an `evidenceNeeded`, or is older than the interval the team set, and nothing names it in `revisits` |

The read works offline, after an update from the parent, and in the demonstration. The first reason is a mark on the list, not a round of its own.

**A round is started by a date or by a person** (Amos, 2026-12-15). The team sets when its cycle ends, such as the end of a term. A merge into `main` is not that: every hand-in is a merge request, there may be several a day, and Armature has no record of a release (R2-03).

**Notice is `ledger watch`,** a long-running command on the desktop program's Tools list, as Lint's `watch` is (R4-10). It asks for the read on an interval. Where an event feed is reachable it can ask sooner; on a workspace hub the feed covers only the local store, and an update from the parent arrives as one ordinary commit, so the read after an update is what Ledger relies on (R2-02). Ledger's own imports open no round (R4-05).

**The guided revisit,** for each decision, in the source's order:

1. The decision as written, its alternatives, its earlier revisits, and the reason it is due.
2. *What worked, and what did not?* The tracker's question for column D.
3. *Why was it done in the first place?* Column C, shown.
4. Ledger's three checks, labeled as Ledger's: still the right decision, the right source, the right justification?
5. *What did you look at?* A record picked, text, or a new `DescriptiveEvidence` record for a source the team keeps returning to. No tool writes a dataset or a metric yet (the A4L, DataShop and Storyline bridges are plans), so until one does this is mostly text.
6. *What changes next, keeping the learners' needs at the forefront?* The answer is the revisit's `label`. Then one question: **does this replace the decision?**

What Ledger writes: a decision in the same log, naming the one looked at in `revisits`, and also in `supersedes` if the person said it replaces it. Where records were changed with it, `resultedIn` names them. The person never chooses among "keep, revise, iterate"; the links say which happened.

**One record a decision, by default.** "Keep all the rest" at the end of a round writes one record that names every remaining decision in `revisits`. A decision skipped stays due, its reason kept. A decision may come up in many rounds.

### 9.2 Share

*New 2026-12-15.* The tracker "serves as a communication tool to provide stakeholders from a range of disciplines with a shared understanding of the central challenge for learners" (2024).

- **The table is the home view:** the log's decisions as rows in the suggested columns, the revisit columns filled, decisions in force shown and the rest a filter away. It is what a team recognizes and what a stakeholder is shown.
- **A file to send:** the export of §4.5.
- **A handoff:** the log at one commit, as a link in the viewer or a file. Because every read is at a ref, "the decisions in force when the pilot began" is the same table at that commit.
- **At the point of change:** "why is this like this?" for one record, shown by other tools before a person edits it (§6.2, later). The 2024 paper: tracking "helps teams recall the foundations and intended functions of prior decisions before further changes are made".

Surfaces: `ledger log`, `ledger why <record>` and `ledger due` in the CLI, the Raycast commands, an MCP read tool, and a small Ledger page. The viewer stays the hub's.

---

## 10. Evaluation

Ledger is also a study of the hypothesis in §1: that tracking fades without a payoff, and keeps going with one. Each measure is computed from what the record holds.

| Question | Measure | The paper's figure, where there is one |
|---|---|---|
| Is it kept up? | Decisions a week over a project's life; the fall from weeks 1–2 to weeks 7–8 | One of 18 projects stopped after its first five |
| Is it linked? | The share of decisions with a `subject`, with a `basedOn` record, with an `evidenceNeeded`, with `alternatives` | 14 of 27 *Data* decisions cited a source |
| Is it returned to? | Revisits a cycle; the share of decisions ever revisited; revisits naming an evidence record | 8 of 67 revisions cited a data link |
| Does revisiting change anything? | Revisits with a `resultedIn` or a `supersedes` | 67 of 283 decisions were revisions |
| Do plans to measure get met? | `evidenceNeeded` lines later followed by data about the same subject | n/a |
| Are an AI partner's proposals wanted? | Proposals accepted, of those made | n/a |

How long a capture takes, and by which channel, are facts about the tool's use, not about the design. Ledger does not record them. A study that needs them adds a log on the person's machine that the person switches on; nothing about them goes in the graph or a commit.

**For researchers:** an export laid out for coding, one row a decision with empty columns for the codebook's codes, so Armature's decisions can be coded as the paper's were, by someone other than the designer. It would also hold what the authors say is not yet known (2025): for each revisit, by whom, when, on what evidence and with what result.

No first project is chosen here (Amos, 2026-12-15).

---

## 11. What Armature's repository is asked for

The earlier drafts of this section proposed a `DesignDecision` class once fifty decisions existed as notes; ADR-0083 and ADR-0086 cite it for that. ADR-0093 took the class up directly, and this section now lists what Ledger needs.

1. **ADR-0093 accepted and built:** both classes, the rules of its decision 6, and what its decision 9 lists (the trace's lists, the Design Graph's entries, the export, the deployment step).
2. **The hub read of where decisions stand** (ADR-0093 decision 3), with `standing`'s vectors as its contract tests.
3. **In `armature-mcp`:** `propose_decision` in its plan and its write tools (§8.2).
4. **In `armature-lint`:** decisions and logs as commentary in its orphan rule (R4-08), and a rule for an agent's decision that reaches a merge without a person's endorsement.
5. **The desktop program:** routing `armature://decide` to a paired tool (GitHub issue #176), for §6.2.
6. **`ExternalSystem`** stays on `Other` until a second client names LEED rows (§12 question 4).
7. **Documents** that describe Ledger or a decision in a form 14 and 15 December ended: `README.md`, `docs/demo-coverage.md`, `docs/development-plan.md`, `.claude/PROJECT_CONTEXT.md`, `docs/how-armature-works.md`, `docs/research/adr-candidates.md` and `docs/research/learning-data-standards-precedents.md`, at the lines the review's §6 lists.

**What Ledger builds against meanwhile.** Armature's own development waits for TerminusDB 12.1.0. Ledger is built against a hub from the spike branch `spike/adr-0093-design-decision`, with its own database and port, as the MCP server's and Lint's contract tests have (Amos, 2026-12-15). The class goes onto `main` on its own, after the authors have seen the demonstration and before the breaking release.

---

## 12. Questions to settle

*Kept as asked and answered on 14 December; the section numbers inside them are the earlier draft's. What 15 December decided follows the list.*

1. **Name.** *Recommendation:* Ledger (a decision ledger; nods to LEED without borrowing its mark). Repo `mossglenn/armature-ledger`, packages `@armature/ledger-core`, `@armature/ledger-ui`. *Decided 2026-12-14 (Amos):* Ledger, with a subtitle that credits the LEED tracker without claiming its name, such as "decision tracking for Armature, after the LEED tracker (Totino & Kessler)". "LEED Tracker" was considered, as the practice the tool is built on, and not chosen: LEED is best known as the U.S. Green Building Council's registered trademark for building certification; the name would read as *the* LEED tracker, implying an endorsement the papers' CC BY license expressly does not give; and the record is meant for any decision-tracking practice. Saying what the tool does ("imports and exports LEED trackers") is a statement of compatibility and stays. Totino and Kessler are asked whether they want their names tied to it more closely or less (§14.3); a closer name would be theirs to offer.
2. **Phase 1 encoding.** (a) Trailers in `rationale`; (b) wait for `DesignDecision`. *Recommendation: (a).* ADR-0010 asks for usage before structure, and (b) blocks the usage. *Reopened 2026-12-14 (Amos):* the LEED record may be a full Armature record, like an ADR, rather than trailers on a note. The balance to find is between making a record as easy as possible to add and enforcing the structure and completeness that make it useful. Questions 4, 7 and 9 assume trailers and wait on this one.
3. **Unanchored decisions.** (a) The top-container fallback in the graph, and the unit beside every subject; (b) a local inbox. *Recommendation: (a)*, §3.2. *Revised 2026-12-14:* the fallback is the top unit after ADR-0080, and the unit beside the subject is new, for ADR-0085. *Reopened 2026-12-14 (Amos):* a LEED record is closer to an ADR than to a commit message. The reasons for an edit stay in its commit; a decision that should outlive what it changed (pretests dropped because the project's approach to assessment changed) stays at the current version. So a LEED record may always attach to the top unit, or to a unit that holds the records; settled with question 2.
4. **`ExternalSystem` value.** (a) `Other`; (b) add `LEED`. *Recommendation: (a)* until a second client.
5. **Influence vocabulary.** (a) The codebook's seven verbatim; (b) Armature's own. *Recommendation: (a)*, for corpus comparability. *Revised 2026-12-14:* the seven are confirmed from the paper's Table 5 (§2.2), and its CC BY 4.0 license permits their use with credit. *Moot 2026-12-14:* the record stores no codes (questions 11 and 12).
6. **Ambient front end first.** (a) Raycast + CLI; (b) Tauri tray panel. *Recommendation: (a)*; (b) when a non-Mac user appears.
7. **Write timing for in-flow capture.** (a) Two requests, id minted first; (b) one batch with the note and the design change. *Recommendation:* (b) if the batch route accepts a note whose subject is created in the same batch; otherwise (a). M0 spike settles it.
8. **AI detection default.** (a) Explicit "log that" only; (b) detect and ask once. *Recommendation: (b)*, with (a) as a setting; revisit if Proposed→Accepted < 50%.
9. **Import of "revisited, kept."** (a) Import-report line only; (b) a `DesignNote` saying so. *Recommendation: (b)*, as a note with `Decision-Supersedes` absent and a `Reaffirmed-At` trailer, since a back-dated attestation is impossible (rule 15). *Settled 2026-12-14:* a keep decision, the revisit naming the decision among its subjects (question 18).
10. **MIT involvement.** Aaron Kessler co-created LEED and offered to read the Armature paper for Design SIG fit. *Recommendation:* show him the import and export round trip once it works (M1; under question 17's recommendation, after capture is in daily use). Ask three things: is the codebook's use in Ledger welcome (its license allows it; asking is the courtesy), would the authors code a sample of Ledger's decisions with it for §10's comparison, and would the Design SIG pilot sheet-sync mode (§4.4)? *Decided 2026-12-14 (Amos):* once there is a draft of the LEED record and a basic importer, Amos brings them to Totino and Kessler for their input. The codebook informed the record's shape; the record does not store it. Before the prototype is ready, the demonstration of §14 is what he brings.
11. **Subcodes** (new 2026-12-14). (a) The influences with the *Requirements* and *Experience* subcodes; (b) the seven influences only. *Recommendation: (a).* The paper's Tables 3 and 4 are by subcode, so without them nothing compares, and its coders agreed on the subcodes far better than on the influences (κ 0.94 and 0.87, against 0.42). *Decided 2026-12-14 (Amos):* neither; influences and subcodes are analysis of LEED records, not fields of them. The text holds that information, and a tool may break the text into smaller questions that guide the author to write a better record.
12. **Who applies the codes** (new). (a) The designer at capture only; (b) never at capture: free text then, codes applied in triage, by an agent or by a coder; (c) either, every set of codes recording who applied it. *Recommendation: (c)*, §2.3. (a) makes the data incomparable with the corpus; (b) adds a step to every decision for a code the designer often knows. *Decided 2026-12-14 (Amos):* no codes at capture, or in the record: capture the text now and see whether categories emerge from the data. The paper's own coders found the influences hard to apply, and the codes carry little value for designers.
13. **The type of decision** (new). (a) A `Decision-Type` trailer, *Revision* implied by `Decision-Supersedes`; (b) derived only, from `Decision-Supersedes`. *Recommendation: (a).* (b) cannot tell a revision of a choice never logged, or a *Maintain*, from a new decision. *Reopened 2026-12-14 (Amos):* changes to a LEED record work like changes to any record, in the next commit, though there is a good argument for only adding to it, as with an ADR. A field carrying its state (proposed, accepted, superseded, rejected) may be needed. Settled with question 2.
14. **Who made it** (new). (a) A role in the codebook's terms; (b) a `User`; (c) not recorded. *Recommendation: (a)*, §3.5. (b) puts a person in a field of a design record, which ADR-0021's rule on per-person counts argues against, and the codebook asks only for the role. *Decided 2026-12-14 (Amos):* an optional field for the person responsible for the decision, distinct from whoever was signed in when it was written.
15. **The source-changed queue** (new). (a) In M3 with the other reads; (b) later, once sources recur. *Recommendation: (a).* It follows the influences behind most of the paper's revisions (122 of the 137 influences they cite, against 10 for data); without it the payoff answers one of the least common reasons to revisit. *Decided 2026-12-14 (Amos):* a LEED record is most useful linked to other records, the more the better: it links to other Armature records, a set of references to start, and whatever can be encoded rather than written as free text should be. The queue's form follows from the record's shape.
16. **Curated documents** (new). (a) Imported as agent proposals after M4 (§4.6); (b) out of scope. *Recommendation: (a).* Seven of eighteen projects kept one; a team with such documents is otherwise left out. *Decided 2026-12-14 (Amos):* the person maps the columns of their document to the record's fields; AI-assisted import waits for M4.
17. **The order of the first milestones** (new). (a) Import first, as §13 is written; (b) capture first, M2 before M1, the import's column mapping kept in M0. *Recommendation: (b).* Capture starts the usage clock that M6 and §10 wait for, and Amos, the first user, has no tracker of his own to import; import still comes before the meeting with Kessler (question 10). *Left on the recommendation, 2026-12-14;* with the encoding reopened, a draft of the record and a basic importer come before the meeting (question 10).
18. **How a revisit is recorded** (new 2026-12-14). (a) An `Affirmed` attestation if kept, a superseding decision if changed, a note for why; (b) a review record of its own; (c) a decision of its own, naming the decision revisited among its subjects. *Recommendation: (c)*, how the MIT trackers recorded *Revision* rows. *Decided 2026-12-14 (Amos):* (c), which also lets a decision be revisited more than once (ADR-0093 decision 4).
19. **What starts a revisit** (new). (a) The designer, from a queue; (b) triggers in the tool, opening a revisiting round, the designer able to start one too. *Decided 2026-12-14 (Amos):* (b), §9.1. *Recommendation for the order:* the cycle-end and data-arrived triggers in M3, the others after.

**Decided 2026-12-15 (Amos), after the review.** Each is in ADR-0093 or in the section named.

- **The record:** a decision log, required on every decision, with no parent and no `Project` class for now; created on `main` at setup by someone with the authority, and who may create one limited; `subject` and `fragmentId` optional; `revisits` and `supersedes` as two independent links; `resultedIn`, naming records; `evidenceNeeded`, `asOf`, `decidedOn`; `responsible` as a role; no stored state, where a decision stands being a read the hub gives. This settles questions 2, 3, 9, 13 and 18 above as they now stand.
- **The plan:** Share as a third job, ahead of Revisit in the order (§1, §13); a hub from the spike branch during the pause (§11); a round started by a date or a person (§9.1); one revisit record a decision by default; `resultedIn` filled by the tool where a decision is saved with its change (§6.1); an import into a log the person picks (§4.2); re-import and sheet sync cut until a team asks (§4.4); the demonstration as one worked example, in a new repository (§14); no first project chosen.
- **To remember, not to build:** combining several logs into one.

---

## 13. Implementation plan

Milestones in `mossglenn/armature-ledger`, each a pull request with tests against a seeded hub in CI (the MCP plan's pattern), the hub built from the spike branch until the class is on `main`.

**M0 · Decisions.** *Done 2026-12-15:* the review, ADR-0093 revised, this plan rewritten.

**M1 · The demonstration** (§14), in a new repository, with `standing` and its vectors. *Acceptance:* Fig. 5's row goes in and comes out as printed; the vectors pass. Amos shows it to Totino and Kessler; their answers go into ADR-0093 as a dated note.

**M2 · The spike.** The two classes on `spike/adr-0093-design-decision`, platform check BF, a hub from the branch; how setup's write reaches the remote's `main` (§3.2). *Acceptance:* a log on `main` and a decision on a workspace, written, pushed and merged.

**M3 · Record.** `ledger-core` (the draft, id minting, the spool, the writer on `@armature/client`), `ledger setup`, `ledger add`, `ledger complete`, pairing; then the Raycast extension. *Acceptance:* two lines and Enter put a decision on the workspace in under ten seconds; an offline capture is written on reconnect; a draft without a reason is not saved. **Daily use starts here.**

**M4 · Share.** `ledger log`, `ledger why`, `ledger export` in the printed layouts. *Acceptance:* a log exported, imported into an empty log and exported again is the same file.

**M5 · Revisit.** `ledger due`, the guided revisit, `ledger watch`, "keep all the rest". *Acceptance:* on the seed with a fixture dataset, writing the dataset makes a decision about *Distinguish Bias Types* due; revisited twice, once kept and once replaced, it reads back as two revisits and superseded, and exports both.

**M6 · Import.** `ledger import` with the seven presets, the dry run, the review screen for rows that cannot be saved, differences on a second import. Fixtures: the seven trackers of the two papers' figures rebuilt as sheets, and a messy synthetic sheet. *Acceptance:* importing twice changes nothing; a re-sorted sheet with `LEED-ID` imports cleanly; Fig. 5's row yields a decision and its revisit.

**M7 · The AI partner.** `propose_decision` in `armature-mcp`; the proposals list and the endorsement in Ledger; the three open rules decided. Ten scripted design conversations, scored on whether the logged evidence is what was discussed. *Acceptance:* the conversations pass; no write without confirmation in any transcript.

**M8 · In-flow.** `<DecisionToggle/>` in `ledger-ui`, adopted in CoQui first, then Quiver when it resumes; `armature://decide` with the desktop program. *Acceptance:* a CoQui revision committed as a decision yields one commit holding the change and a decision whose `resultedIn` names the item.

**Later.** Transcript mining; curated documents read by a model; a chat relay into the spool; the tray window; combining logs.

**Order.** Recording stays first, as Amos left it on 14 December (question 17): it starts the daily use everything else waits for. Share comes before Revisit because it is small, and because a table is what makes the first weeks of a log worth keeping. Import comes after the three jobs because Amos, the first user, has no tracker to import; its column mapping is already in the demonstration. In-flow is last because it depends on other tools' releases.

---

## 14. The demonstration for Totino and Kessler

*Planned 2026-12-14, revised 2026-12-15.* ADR-0093's acceptance waits on showing the record to the tracker's authors, and a draft alone will not show it well. The demonstration is smaller than a prototype and larger than pictures of one: the record's shape working on the papers' own examples, and the revisiting the tool is for, with no hub behind it.

### 14.1 What it is

One web page, "From LEED tracker to design decisions: a demonstration", published as a claude.ai artifact, private until Amos shares it. Ledger's name appears once, as the tool the page is a first draft of (§12 question 1). It runs in the reader's browser alone: it reads rows the reader pastes or a CSV file the reader opens, keeps nothing between visits, sends nothing anywhere, and loads nothing from anywhere, so Totino and Kessler can try a tracker of their own without sending it to anyone. Asking for their trackers as data stays a separate, later question.

It says on every screen what it is: a demonstration of a draft record (ADR-0093, Proposed), dated, with no Armature behind it. And it says whose words are whose: the source's columns and quotations, Amos's three questions, Ledger's terms (§2.1).

Its source is in a new repository (Amos, 2026-12-15), not this one, which keeps import formats and interface code out. Its column mapping, its row-to-record functions and `standing` become `ledger-core`'s in M3.

### 14.2 What a reader does, in order

1. **Sees a tracker's table.** The teaching assistant training of the 2024 paper's Fig. 5, retyped from the figure and labeled "retyped, layout as published". The table is the first thing on the page; a decision's JSON is behind a toggle.
2. **Sees a row as a decision in a log.** The sentence, the reason, the source; what the row lacks shown as empty, never filled in.
3. **Adds what a spreadsheet cannot hold:** what will show whether it worked (`evidenceNeeded`), and, optionally, what it is about.
4. **Revisits it.** Enrollment data arrives: a small table of enrollment by department, invented for the demonstration, marked as sample data wherever it appears and never attributed to the papers. The decision becomes due, with the reason. The reader walks the guided revisit of §9.1 and answers whether it replaces the decision. The published revisit (Fig. 5's columns D to F) is there already, so this is the decision's second, and column D reads "revisited twice".
5. **Sees a replacement.** The two rows of the 2024 paper's Fig. 4, linked by the reader as one replacing the other; the earlier reads as superseded, and the log's table shows what is in force.
6. **Brings a tracker of their own.** Rows pasted or a CSV opened, the columns mapped from a list of presets for the seven printed layouts, each header changeable.
7. **Exports back.** The decisions as rows on the six suggested columns, Fig. 5's row as printed, with a Copy button (the frame refuses downloads). Beside it, what the round trip kept and what it added.
8. **Answers a few questions** (§14.3).

### 14.3 The questions it asks

ADR-0093's "what would change this record", put to the authors. The first five are close to what they name as future research (2025).

- **Who revisits a decision, and for what reasons?** When did their teams revisit: at a cycle's end, when data came in, when a stakeholder or the platform changed? Would a tool that brings decisions back help a team, or intrude on it?
- **Column E.** Written when the decision is made, as the data to collect, or at the revisit, as the data collected, or both? The record holds the plan in a field of its own (`evidenceNeeded`).
- **Column F.** Does the yes or no matter apart from its sentence? The record keeps the sentence and, where there are records for it, what changed.
- **Column D.** What does a team write there beyond "yes"?
- **Replaced decisions.** Does a team mark a decision that a later one replaced? The record's `supersedes` is Armature's addition.
- **How we read columns D to F:** as one step, a revisit, which ends in a decision of its own. Is that how the columns are meant?
- **Edit/Update rows.** Decisions in their own right, or edits whose reasons a commit message holds (§2.1)?
- **Who decided.** The 2025 paper names, as a limitation, not knowing who on a team made a decision. Is a role in a line of text enough?
- **No codes.** The record keeps influences in the author's words (ADR-0093 decision 7). Does that lose anything the codebook needs?
- **Who reads a tracker** besides the team that keeps it?
- **The name.** The tool is called Ledger and credits the LEED tracker in its description. Would they like their names tied to it more closely, or less?

The answers go in a dated note on ADR-0093. Nothing is sent to the authors without Amos's word, and nothing they share goes into this repository.

### 14.4 Build

- One HTML file, plain JavaScript, no build step and no library. Pasted rows and CSV only.
- The logic is plain functions (parse, propose a mapping, row to record, `standing`, the due read, export), tested with `node --test` before they go into the page. The tests: Fig. 5's and Fig. 4's rows parse to their figures' cells; Fig. 5's row round-trips to the suggested columns with no cell lost; a pasted range with quoted line breaks parses; a header no preset knows is kept in `description`; the sample data makes the decision due; a decision revisited twice reads back two revisits and exports both; the vectors of `standing`, the four rows of ADR-0093 decision 4's table among them.
- Each retyped row checked cell by cell against its figure before publishing. One look at the published page at a phone's width and a desktop's.
- Not in it: a hub, saving, codes, AI, accounts or analytics. It is not the spike, which adds the classes to a store (M2).

---

## Sources

- Totino, L. & Kessler, A. (2024). "Why did we do that?" A systematic approach to tracking decisions in the design and iteration of learning experiences. *JAID* 13(2), 277–281. doi:10.59668/1269.15630. CC BY; read whole 2026-12-14. Its Fig. 2 is the suggested columns of §2.1, Figs. 3 to 6 four of the seven trackers.
- Totino, L. & Kessler, A. (2025). Exploring learning engineering design decision tracking: Emergent themes from practitioners' work. *TechTrends* 69(4), 816–831. doi:10.1007/s11528-025-01076-y. Open access under CC BY 4.0; read whole for the revision of 2026-12-14. Its Table 5 is the codebook of §2.2, Tables 2 to 4 the baselines of §10.
- Dalsgaard, P. & Halskov, K. (2012). Reflective design documentation. *DIS 2012*, 428–437. doi:10.1145/2317956.2318020 (as the paper cites it, §5.4)
- Shaffer, D. W. (2006). Epistemic frames for epistemic games. *Computers and Education* 46(3), 223–234. doi:10.1016/j.compedu.2005.11.003 (as the paper cites it, §5.4)
- Kessler, A., Kurzweil, D., Craig, S., Goodell, J. & Greenwald, S. (2022). Learning engineering is a process. In Goodell & Kolodner (Eds.), *Learning engineering toolkit*, 29–45. Routledge. (The LEP, as the paper cites it)
- Totino, Kessler & Fruchtman (2024). LEED tracker, ICICLE 2024 exploration session. *Corrected 2026-12-14:* the suggested columns appear as a figure in Totino & Kessler (2024) and the ICICLE book; there is no downloadable template.
- Ali, Lis et al. (2024). Using the LEED tracker in a pK-12 context. *ICICLE 2024 Proceedings*.
- Armature repository: ADR-0093 and `docs/ledger-and-adr-0093-review-2026-12-15.md`; ADR-0003, 0004, 0010, 0012, 0021, 0024, 0028, 0056, 0057, 0065, 0067, 0068, 0072, 0074, 0080, 0083, 0085, 0088; `docs/schema-guide.md`; `docs/mcp-server-plan.md`; `docs/desktop-program-plan.md`; `docs/demo-coverage.md`; `docs/research/learning-data-standards-precedents.md`; `docs/research/adr-candidates.md`.
