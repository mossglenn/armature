# Roadmap tools for the Armature repos

> **Status (2026-12-22):** research for `docs/roadmap-plan.md`. No tool has been adopted; the choice is Amos's (the plan's §9). The sources were read on 2026-12-22, and the products' plans and prices change, so recheck a fact before it settles anything.

## The question

Which free tool, preferably open source, can hold a roadmap for Armature and the repos around it, and work with the GitHub issues those repos already use? The roadmap's job is the shortest path to the next release of each product, not a timeline. A tool that needs dates to work is a poor fit.

What the tool has to handle:

- **Eight repositories under one personal GitHub account** (`mossglenn`, not an organization), four public and four private (`practice.md` § Public and private).
- **Issues are already the unit of work.** `armature-practice/claude/issues.md` sets the rules: one label for the kind of work, `waiting` for work that can't start yet, "blocked by" links between issues, and milestones only for "issues that one event releases together". A roadmap tool either reads those issues or becomes a second list that has to be kept in step with them by hand.
- **One maintainer, with Claude doing much of the upkeep** through the `gh` command-line tool. A tool Claude can drive from the terminal costs less to keep current.

## The options in brief

| | GitHub Projects | A roadmap file in the repository | A self-hosted open source tracker (Plane) |
|---|---|---|---|
| Cost | Free, public and private repos | Free | Free to self-host; GitHub sync is paid |
| Open source | No (GitHub's own service) | Yes: plain Markdown, plus a script if generated | Yes (AGPL-3.0, Plane Community Edition) |
| Works with GitHub issues | Natively: the items are the issues | By links, or generated from issues by a script | Not in the free edition |
| Spans the eight repos | Yes, one project at the user level | One file per repo, or one file in one repo | Yes, inside Plane |
| Needs dates | No: a board or table grouped by any field | No | No |
| Claude can drive it | `gh project` (needs the `project` token scope) | Edits files and opens a pull request, as now | Through Plane's API; not with `gh` |
| Upkeep | Low: closing an issue moves its card | High if hand-kept; low if generated | High: a server to run, and two trackers |

The recommendation, argued in the plan, is **GitHub Projects for the live view, with releases as milestones**, and a file only for the short public statement of direction. The rest of this note gives the evidence for each option.

## Option 1: GitHub Projects

A project is a table, board or roadmap view over issues and pull requests, with custom fields. It belongs to a user or an organization, not to one repository, so one project can gather issues from all eight repos.

**What it offers** (GitHub Docs, read 2026-12-22):

- **Three layouts:** "a high-density table layout, as a kanban board, or a timeline-style roadmap" ([About Projects][gh-about]). The timeline layout needs date or iteration fields; the table and the board do not, so a project can be run with no dates at all.
- **Custom fields:** text, number, date, single select and iteration, up to 50 fields a project ([About Projects][gh-about]) and 50 options a single-select field ([single-select fields][gh-select]). A "Horizon" field with Now, Next and Later, and a "Product" field, are single-select fields.
- **Built-in workflows:** an issue closed or a pull request merged sets the item's status to Done by default ([built-in automations][gh-auto]); items can be archived automatically by a filter, and an archived item "retains all of its custom field data" ([auto-archive][gh-archive]).
- **Automatic adding is limited on the free plan:** GitHub Free allows **one** auto-add workflow a project, Pro and Team five, and existing items are not added when it is turned on ([adding items automatically][gh-autoadd]). Across eight repos that means adding items by hand or by a command, which suits a roadmap that should hold only the work on the way to a release.
- **Draft issues** live only in the project, for an idea not yet ready to be an issue in a repo ([adding items][gh-add]). A project holds at most 50,000 items, the archive included ([archiving items][gh-archive-items]).
- **Sub-issues and issue types:** up to 100 sub-issues a parent and eight levels of nesting ([sub-issues][gh-sub]); issue types (task, bug, feature by default) are "included in every organization and user account" ([issue types][gh-types]). A release can be a parent issue with its work as sub-issues, an alternative to a milestone.
- **The command line:** `gh project` (version 2.105.0 here) creates projects and fields, adds and edits items and lists them as JSON, so Claude can keep the project current and export it.

**Visibility.** A public project can be seen by "everyone on the internet", but "only people with access to a private repository will be able to view project items from that private repository" ([visibility][gh-vis]). The page does not say what an outside viewer sees in the item's place, and a draft issue has no repository to hide it, so a public project's drafts, fields and description are public. A public board over private repos needs a check from a signed-out browser before anyone relies on it.

**How others use it.** GitHub keeps its own public roadmap as a project over issues in `github/roadmap`, in four columns, "Up Next", "Exploring", "Shipped" and "Paused", with a release-phase label on each item; a shipped item is closed with a link to the changelog ([github/roadmap][gh-roadmap]). The Cloud Native Computing Foundation's (CNCF) guide for maintainers recommends project boards that link issues and pull requests to the roadmap ([CNCF guide][cncf-guide]).

**Pros:**

- No second list: an issue is the roadmap item, and closing it moves the card.
- Spans public and private repos in one place, and hides private items from those without access.
- Release milestones are a built-in field, so a view grouped by milestone is a list of releases.
- Claude can read and change it with `gh`, inside the session habits that already exist.

**Cons:**

- Not open source. The data can be exported as JSON with `gh project item-list --format json`, but the views and fields are GitHub's.
- One auto-add workflow on the free plan, so items are added deliberately.
- The current `gh` login lacks the `project` scope (checked 2026-12-22: the token has `gist`, `read:org`, `repo` and `workflow`), so Amos runs `gh auth refresh -s project` once before Claude can touch a project.
- A project's fields hold state that is not in the issues, so the project is one more place to keep true.

## Option 2: a roadmap file in the repository

The roadmap is a Markdown file, often `ROADMAP.md`, kept in git and changed by pull request. Many open source projects do this, among them Tekton, whose file points to a GitHub project for the live detail (search results, 2026-12-22). The Rust project keeps its goals as a site built from files, with "a tracking issue" for each goal and regular updates posted to it ([Rust project goals][rust]), so the file holds the direction and the issues hold the progress.

The usual format without dates is **Now, Next, Later**, which Janna Bastow of ProdPad says she devised: "Now" is work "clearly defined", "Next" is "broken down less finely" and "Later" is "hazy", and the columns "don't need to be equal in size" ([ProdPad][prodpad]). That is a vendor's blog, and a commenter there dates a similar idea to a 2012 Thoughtworks post; the format, not its origin, is what matters here.

A file can also be **generated**: a short script reads issues by milestone or label with `gh` and writes the file, so the issues stay the source and the file is a snapshot.

**Pros:**

- Fully open and portable; it lives with the code, has a history, and is reviewed like any change.
- The natural place for the public statement of direction, beside the README.
- Works offline and needs no new account, scope or service.

**Cons:**

- Hand-kept, it drifts from the issues; generated, it is one more script to keep.
- No board to work from; it is read, not used.
- A file in one repo describing the others runs against the shared rule that "a repo's documents describe that repo" (`practice.md` § Writing), and private repos' plans cannot go in a public file at all.

## Option 3: a self-hosted open source tracker

These are full project-management applications released under open source licenses, run on one's own server, with their own issues, boards and roadmaps. Each one replaces GitHub issues as the place work is tracked unless it keeps the two in step, and that is where they fall short.

| Tool | License | What its GitHub link does | Source |
|---|---|---|---|
| **Plane** (Community Edition) | AGPL-3.0 | Two-way issue sync, but only on paid plans: the pricing table marks GitHub "No" for Free and the docs badge it "Pro"; the open source page lists GitHub among what the commercial edition adds. Initiatives and milestones are Pro too, releases Business | [Plane open source][plane-oss], [pricing][plane-price], [GitHub docs][plane-gh] |
| **Taiga** | MPL-2.0, per its docs | One way, GitHub to Taiga: issues created on GitHub after the hook is set appear in Taiga; "dual synchronization" is not supported, and existing issues are not synced | [Taiga GitHub integration][taiga-gh] |
| **OpenProject** (Community edition) | GPL-3.0 | Links pull requests to work packages; does not sync issues (read through a summary of the page, so secondary) | [OpenProject GitHub integration][op-gh] |
| **Huly** | EPL-2.0 | Two-way sync when self-hosted, through a GitHub App one registers oneself; but the platform's repository says it "is frozen and is no longer actively maintained" and that "hosted Huly has shut down" | [Huly platform][huly], [Huly self-host][huly-self] |

**Pros:**

- Open source, and a richer planning model than GitHub's (Plane's cycles, modules and initiatives; OpenProject's versions and roadmap).
- The data is on one's own server.

**Cons:**

- No free edition keeps GitHub issues and the tracker in step both ways, so either the issues move out of GitHub (and with them the `github-issues` skill, the cross-repo view and pull requests' `Closes` lines) or two trackers are kept by hand.
- A server to run, back up and update, for one maintainer.
- Claude would drive it through a new API rather than `gh`.

Plane is the strongest of the four and the one to reconsider if Armature ever gains a team that needs its planning model and pays for the sync.

## Ruled out early

- **Paid or closed trackers** (ZenHub, Linear, Jira, Shortcut): the request was for free and preferably open source. Their free tiers exist but sync with GitHub is the paid part or the product is closed, and none adds what GitHub Projects lacks for one maintainer.
- **Focalboard and other board-only tools:** a board without GitHub issues is a second list.
- **The timeline layout of GitHub Projects:** it needs dates, which this roadmap avoids. The Jenkins project's report on its public roadmap (Oleg Nenashev and Mark Waite, cdCon 2021) was found through a summary that called GitHub Projects' date view a poor fit for open source; the slides themselves were not read ([Jenkins report][jenkins]).

## What the guidance on open source roadmaps says

Used by the plan; listed here with how far each source can be trusted.

- **Keep it living, and review it on a rhythm.** The CNCF guide calls roadmaps "living documents", suggests workshops "approximately every 6 weeks" in a project's early months and "an annual review", and "spring cleaning" sessions against bloat ([CNCF guide][cncf-guide]). It names no author and cites nothing.
- **Start from the repositories' hygiene.** A CNCF guest post (Riaan Kleinhans, 2023) is one project's experience: a clear README in each repo, old issues closed or updated, labels that power the board's views, and workflows that route new issues to it ([CNCF blog][cncf-blog]).
- **Fit the horizon to capacity, and keep it maintained.** Two pages found by search (a FOSSHub resource page among them) say a volunteer project should plan only its next release or two, that "a stale polished roadmap is worse than a simple maintained one", and that a slip gets a short note rather than a deletion. They were read only as search summaries.
- **Say what it is not.** GitHub's roadmap carries a disclaimer that it is not "a commitment, guarantee, obligation or promise" ([github/roadmap][gh-roadmap]).
- **Version numbers carry the promise.** Semantic Versioning: a major version for incompatible changes, a minor for added features, a patch for fixes, and "major version zero (0.y.z) is for initial development. Anything MAY change at any time" ([SemVer][semver]). Every Armature product is at 0.y.z.
- **Release tools, if cutting releases becomes the slow step.** Release Please opens a release pull request from conventional commits and supports several packages in one repository ([release-please][rp]); Changesets manages versions and changelogs "with a focus on monorepos" ([Changesets][changesets]). Both are open source.

The Red Hat post "Building community roadmaps" returned 404 and was not read.

## Sources

Read on 2026-12-22 unless marked.

[gh-about]: https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects
[gh-select]: https://docs.github.com/en/issues/planning-and-tracking-with-projects/understanding-fields/about-single-select-fields
[gh-auto]: https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/using-the-built-in-automations
[gh-archive]: https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/archiving-items-automatically
[gh-autoadd]: https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/adding-items-automatically
[gh-add]: https://docs.github.com/en/issues/planning-and-tracking-with-projects/managing-items-in-your-project/adding-items-to-your-project
[gh-archive-items]: https://docs.github.com/en/issues/planning-and-tracking-with-projects/managing-items-in-your-project/archiving-items-from-your-project
[gh-sub]: https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/adding-sub-issues
[gh-types]: https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/managing-issue-types-in-an-organization
[gh-vis]: https://docs.github.com/en/issues/planning-and-tracking-with-projects/managing-your-project/managing-visibility-of-your-projects
[gh-roadmap]: https://github.com/github/roadmap
[cncf-guide]: https://contribute.cncf.io/maintainers/community/contributor-growth-framework/open-source-roadmaps/
[cncf-blog]: https://www.cncf.io/blog/2023/09/14/navigating-success-the-power-of-roadmaps-in-open-source-projects/
[jenkins]: https://community.jenkins.io/t/roadmaps-for-open-source-projects-experience-report-at-cdcon/193
[prodpad]: https://www.prodpad.com/blog/invented-now-next-later-roadmap/
[rust]: https://goals.rust-lang.org/2026/index.html
[plane-oss]: https://plane.so/open-source
[plane-price]: https://plane.so/pricing
[plane-gh]: https://docs.plane.so/integrations/github
[taiga-gh]: https://docs.taiga.io/integrations-github.html
[op-gh]: https://www.openproject.org/docs/system-admin-guide/integrations/github-integration/
[huly]: https://github.com/hcengineering/platform
[huly-self]: https://github.com/hcengineering/huly-selfhost
[semver]: https://semver.org/
[rp]: https://github.com/googleapis/release-please
[changesets]: https://github.com/changesets/changesets

- GitHub Docs: [About Projects][gh-about], [single-select fields][gh-select], [built-in automations][gh-auto], [archiving automatically][gh-archive], [adding automatically][gh-autoadd], [adding items][gh-add], [archiving items][gh-archive-items], [sub-issues][gh-sub], [issue types][gh-types], [visibility][gh-vis]
- GitHub's public roadmap: [github/roadmap][gh-roadmap]
- CNCF: [the maintainers' roadmap guide][cncf-guide], [Kleinhans 2023][cncf-blog]; Jenkins: [cdCon 2021 report][jenkins] (abstract only)
- ProdPad: [Bastow 2022, Now-Next-Later][prodpad]; Rust: [project goals 2026][rust]
- Plane: [open source][plane-oss], [pricing][plane-price], [GitHub integration][plane-gh]; Taiga: [GitHub integration][taiga-gh]; OpenProject: [GitHub integration][op-gh]; Huly: [platform][huly], [self-host][huly-self]
- [Semantic Versioning 2.0.0][semver], [Release Please][rp], [Changesets][changesets]
