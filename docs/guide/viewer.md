# Reading the design in your browser

Part of the [Armature user guide](index.md). The viewer is your instance's web pages. It shows the design and changes nothing: to change the design you use your tools, through [Armature Desktop](getting-started.md). This page describes the viewer in Armature 0.3.1. The words it uses are explained in [How Armature keeps a design](concepts.md).

<!-- A vocabulary-allow marker on a line below quotes a label or a message as the viewer shows it, or a use the vocabulary allows (Delivered, the Draft status). -->

## The start page

Open your instance's address with nothing after it to reach its **start page**. Its heading is the instance's name. It lists:

- **On the web**: tools your instance offers in the browser, when it offers any.
- **Work from your own computer**: **Open in Armature Desktop**, which opens the desktop app with the instance's address filled in, and **Get the app**, which leads to [Installing Armature Desktop](../install-desktop.md). The app connects only after you confirm the instance details it shows you.
- **Tools that run on your computer**: tools that work with the desktop app, each with **Get it**. A tool may ask for your pairing key, which you copy from **Pairing** in the app. No one will send you a key, and no web page shows it.
- **Look at the design**: links to the **Design Graph**, **Modules** and **History**.

The start page holds nothing of the design itself. An instance may keep its design off the web. Then **Look at the design** is missing, and any other page of the viewer answers "This Armature instance does not publish its design." Ask whoever runs the instance how to read it. <!-- vocabulary-allow: publish -->

<!-- The viewer's own sign-in page (/me, "You on this instance" on the start page) came after Armature 0.3.1: describe it here when it is released. -->

## Choosing a branch or a commit

Every page of the design has a bar at the top: **Design Graph**, **Modules**, **History**, **Start page**, and the **Branch** menu. Each branch in the menu shows its latest commit's first characters. Choosing one opens the same page on that branch; `main` comes first and is the default.

To read the design as it stood at one commit, open **History** and choose **Design Graph at this commit**. The menu's label then reads **Commit**. Only the Design Graph and the Focus page show an older commit. Modules, the Coverage View and History always show a branch as it is now.

## Modules and the Coverage View

**Modules** lists the modules on the branch, in their order. Choose one to open its **Coverage View**, which shows how well each objective the module declares is assessed.

### Coverage levels

Each declared objective gets a **level**, from how many different items placed in the module's assessments assess it:

| Level | Color | With the usual settings |
|---|---|---|
| **Uncovered** | red | no item |
| **Partially assessed** | amber | 1 item |
| **Fully assessed** | green | 2 to 4 items |
| **Over-assessed** | blue | 5 items or more |

The page's subline says where "fully" and "over" begin: at 2 and above 4 items, unless the page's address sets other numbers. On the Design Graph, the Coverage lens lets you change them. Each item counts once, however many times it is placed. Two counts are shown side by side:

- **Delivered** counts an item only when the item and its placement are both Approved: what learners would meet today. <!-- vocabulary-allow: deliver -->
- **Projected** counts everything that is not Retired: what the module will hold if the work in progress is approved.

### What the page lists

- **Declared objectives**: each with its Bloom's level, the role the module gives it and the reason, its two levels, and the items that assess it. Each item line shows its status, its placement's status, and whether it counts in Delivered, in Projected only, or is retired. <!-- vocabulary-allow: deliver -->
- Under an item, its **item statistics**: each result from a dataset, with **trace this result**, which walks from the result back through the design ([the Walkthrough](#the-focus-page-and-the-walkthrough)).
- **Assessed but not declared**: objectives that the module's items assess but the module does not declare. Declare the objective or move the item.
- **Module content**: the activities and lessons in teaching order, the objectives each targets, and any item an activity asks as practice. An item asked inside an activity is formative and counts toward no level.

Levels are worked out each time the page opens, from the items and placements as they are.

## History

**History** lists every commit on the branch, newest first, up to the newest 50. Each shows its message, who made it, and when. A merge says which commit it merged, and a commit made when the instance was set up says "Set up outside the hub". A commit a tool made as its own **agent** carries that badge and names the person it worked for. Two links follow each commit: **Design Graph at this commit**, and **Changes since**, which opens the Design Graph's [Changes since lens](#lenses) from that commit.

Times on this page are in the instance's own time zone, and times in the Design Graph's panel are in UTC. Neither page says which.

## The Design Graph

The **Design Graph** draws every record on the branch in columns that follow the design from left to right: Evidence, Needs, Objectives, Items, Activities, Assessments and lessons, Modules, Course, Datasets, Metrics, and Notes and findings. Each kind of record has its own color and icon; design notes and findings share a gray one. <!-- vocabulary-allow: metric, note -->

A card shows the kind of record by the name Armature gives it (the table below says what each is), the record's name, and up to three chips: its status, its Bloom's level, an activity's type, a need's priority, a module's number ("Module 2"), a result's value, or a sign-off on it (such as "Affirmed · one part"). An **as of** chip opens the design at the commit a record names. With a lens on, the lens's word takes one of the three places.

Green chips are settled (Approved, Affirmed, Addressed, Current), amber ones are in progress (Draft, InReview, Open, Stale), and red ones are refused or gone (Declined, FragmentRemoved). <!-- vocabulary-allow: draft, fragment -->

| A card that says | Is |
|---|---|
| `DescriptiveEvidence` | evidence |
| `LearningNeed` | a need |
| `LearningObjective` | an objective |
| `AssessmentItem` | an item |
| `LearningActivity` | an activity |
| `Assessment`, `Lesson`, `Module`, `Course` | an assessment, a lesson, a module, a course |
| `LearningDataset`, `LearningMetric` | a dataset, a measurement |
| `DesignNote`, `DesignFinding` | a design note, a finding |
| `ItemInstance` | a placement, when relationships are drawn as cards |
| `ModuleObjective` | a module's declaration of an objective, likewise |
| `PrerequisiteRecord` | a prerequisite, likewise |

Arrows connect the records. A relationship is drawn as a labeled arrow. An arrow to a design note or a finding is dashed. People are not drawn.

### Finding your way

- **Search** with the box at the top, or press `/`. Pick a match to select it and zoom to it.
- **Click** a card or an arrow to select it, and click empty space to clear. **Double-click** a card to open its [Focus page](#the-focus-page-and-the-walkthrough).
- Keys: `f` fits the whole drawing, `z` frames what is selected, the arrow keys move the view (with Shift, farther), and `Esc` clears.
- The left side filters what is drawn: a box for each kind of record and relationship, and **Draw relationships as edges**.

### The panel

Selecting a record opens a panel with its name, and these buttons:

- **Frame** zooms to it. **Focus** opens its Focus page. A module also has **Coverage View**.
- **Neighbors** lights the records around it, **Upstream** those before it in the design, and **Downstream** those after it. **Depth** sets how far each reaches: **1 hop** to begin with, **2 hops**, or **all**.
- **Trace** lights the whole path both ways, with the modules it belongs to. It is there for the records on the design's path, not for a lesson, a course, a design note or a finding.
- **View as of** opens the design at the commit a record names, such as the commit a sign-off or a result was made against.

Its tabs are **Fields** (what the record says; a link to another record selects it), **About it** (each design note, finding and sign-off about the record), **Referenced by** (the records that point at it) and **History** (the commits that changed it, each with **changes since →**).

### Lenses

A lens colors the drawing to answer one question. Choose it under **Lens** on the left. Each has a legend with counts, and a chip on each card says the same thing in words.

- **Coverage**: each objective's level, as on the Coverage View. Choose **Delivered** or **Projected**, and where "fully" and "over" begin. An objective no module declares gets a gray ring. One that two modules declare shows the weaker of its levels, in this order from strongest: Fully assessed, Over-assessed, Partially assessed, Uncovered. <!-- vocabulary-allow: deliver -->
- **Alignment**: what does not line up. An item that assesses no objective, an objective no activity targets, and an objective with no item at its Bloom's level get an amber ring; an item below its objective's Bloom's level gets a red one. Everything aligned is dimmed. Records without a Bloom's level are not judged, and the lens lists them under its legend.
- **Attestations**: whether each sign-off still holds. **Current** means what was signed off (the record, or the one part of it) is as it was then; **Stale** means it changed since; **Fragment removed** means the part that was signed off is gone. **Unanchored** (gray) and **State unread** appear when a sign-off's state cannot be judged or read. <!-- vocabulary-allow: attestation, fragment -->
- **Outcomes**: each measured record tinted by its newest result, from well below the median (dark blue) to well above it (red).
- **Changes since**: what the branch gained, changed and lost since a commit you pick: added records ringed green, changed ones amber, removed ones drawn faded as they were. Everything unchanged is dimmed. It works on a branch only, not while the view is at a commit.

### A figure for a paper or a slide

**Export figure** redraws the view in the light theme with a stamp naming the branch, the commit and the date, and **Download PNG** downloads it as a picture. Choose **Legend tile** to include the legend and **Pixel ratio** for its size; **Exit figure mode** returns.

## The Focus page and the Walkthrough

A record's **Focus page** draws that record and its neighborhood on a page of its own. For the records that lie on the design's path (a measurement, a dataset, an assessment, an item, an objective, a need, evidence, a module or an activity) it draws the whole path from that record.

**Walk it step by step →** starts the **Walkthrough**: from a result back to the assessment, the item, the objective and the module that declares it, how well the objective was assessed then and now, what changed since, and why the objective exists. **Next →** and **← Back**, or the arrow keys, move between steps.

> **Known problem:** in the Walkthrough, **Coverage View as of** a commit opens the Coverage View as it is now, not as it was then. Read the level the Walkthrough itself states for that commit.

<!-- Fixed after Armature 0.3.1 (GitHub issue #454): the Coverage View reads ?ref=. At the release that carries it, replace the note above with: "At the step on how well the objective was assessed, **Coverage View as of** opens the module's Coverage View at the commit the result's learners met, and **Coverage View now** opens it as it is today." Also: under "Choosing a branch or a commit", the Coverage View joins the Design Graph and the Focus page as a page that can show an older commit (a module's Coverage View opened from the Design Graph at a commit shows that commit, and its subline names it), leaving Modules and History; under "What the page lists", levels are worked out "as they are on the branch, or as they stood at the commit the page shows"; under "When a page does not open", a commit that does not exist joins record, module and branch. -->

## When a page does not open

On the Design Graph, a Focus page or a Coverage View, a record, module or branch that does not exist shows "This page could not be found." On Modules and History, a branch that does not exist shows an error page instead, and so does any page when the instance cannot be reached. The start page then says "This instance cannot be reached right now. Try again in a few minutes."

Next: [Getting started with Armature Desktop](getting-started.md).
