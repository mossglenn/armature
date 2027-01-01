# A release roadmap for Armature and its tools

**Date:** 2026-12-22 · **Status:** Adopted 2026-12-22, every recommendation in §9 accepted. The research behind it is `docs/research/roadmap-tools.md`.

> **Status (2026-12-22):** this file is the record of the proposal. By decision 4 the rules for running the roadmap (§3 to §7) moved to `armature-practice`'s `claude/roadmap.md`, which applies to all eight repos and is where they change from now on; read them there. This file changes only by dated notes.

This plan says how to start, fill, run and keep a roadmap whose question is: **what is the shortest path from here to the next release of each product, and what is in the way?** It deliberately carries no dates. It sits beside the issues standard (`armature-practice/claude/issues.md`) and changes it only where §9 says.

Abbreviations: CNCF (Cloud Native Computing Foundation), CI (continuous integration), npm (the Node package registry), GHCR (GitHub Container Registry).

## 1. What the roadmap is, and what it is not

- **It is a list of releases.** The unit is a release of one product ("desktop 0.3.0", "client 0.1.0"), not a feature, a phase or a quarter. A release is done when a person can get the new version: a tag, a published package, an image, an installer.
- **It is not the backlog.** Most issues never appear on it. An issue goes on the roadmap only when a release needs it. Everything else stays in the repo's ready list, as now.
- **It is not the design plan.** `docs/development-plan.md` keeps the hub's phases, design and open questions, and the ADRs keep the decisions. The roadmap says which release a piece of work ships in and how near that release is; it never repeats why.
- **It is not a promise.** Like GitHub's own roadmap, it carries a line saying it is direction, not commitment ([research note](research/roadmap-tools.md#what-the-guidance-on-open-source-roadmaps-says)).

## 2. Where it starts from

Checked 2026-12-22, for the products this repository ships. The other repos' products are on the board itself (§3), since four of them are private and this file is public.

| Product | Version | Released? |
|---|---|---|
| The desktop program (`desktop/`) | 0.2.2 | Yes: nine `desktop-v*` tags, the first on a commit of 2026-11-09, built by `desktop-release.yml` with the updater's artifacts signed |
| `@armatureproject/client`, `@armatureproject/types`, `@armatureproject/vocabulary` | 0.1.0 | No: `npm view` answers 404 for each (and answers for a known package, so the check works); no workflow publishes them |
| The hub and viewer images (`docker/`) | none | No: CI builds both images and pushes neither |

Across all eight repos the desktop program is the only product that has had a release. So the fastest gains are probably **first releases**, whose setup (a registry, a scope, a signing key, a publishing workflow) is a one-time cost that every later version reuses. That is a reading of one inventory, not a measured finding; the first fill (§5) tests it.

## 3. The tool: one GitHub project over the eight repos

The research compared GitHub Projects, a roadmap file and self-hosted open source trackers. The recommendation is **a GitHub project owned by the `mossglenn` account**, because its items are the issues themselves: closing an issue moves its card, and no second list drifts. No open source tracker keeps GitHub issues in step both ways for free (Plane charges for it; Taiga's link is one way; OpenProject links pull requests only; Huly's repository is frozen). The cost is that GitHub Projects is not open source; its contents can be exported with `gh project item-list --format json` at any time. Choosing it is decision 1 in §9.

**The shape, kept small on purpose:**

- **A release is a milestone plus one release issue,** both in the repo that ships it.
  - The **milestone** is named for the product and version (`desktop 0.3.0`) and holds the issues in that repo that ship in it. This is the use `issues.md` already allows: "issues that one event releases together".
  - The **release issue** is titled `Release <product> <version>`. Its body says what "released" means for this one (its "Done when:"), and its "blocked by" links name any issue in another repo the release waits on. It is the only item that carries the roadmap's fields, so a dozen cards carry them, not hundreds.
- **Two fields,** both single-select:
  - **Horizon:** `Now`, `Next`, `Later`, `Shipped` (§4 defines them).
  - **Product:** one option a product: the hub, the desktop program, the packages, CoQui, Quiver, the MCP server, Lint, Ledger, the A4L bridge. Products are added as they appear.
- **Three views:**
  - *Roadmap:* a board of the release issues, columns by Horizon. This is the roadmap.
  - *Releases:* a table of every item, grouped by milestone, showing repository and status: the work inside each release.
  - *Waiting:* a table filtered to `label:waiting`: the releases held by something outside.
- **Draft items for Later:** a product or version with a direction but no repo or milestone yet is a draft item, made an issue when it moves to Next.
- **Automation:** the built-in "closed sets Done" stays on; closed items not updated for two weeks are archived automatically. The free plan's one auto-add workflow is not used: items are added with `gh project item-add` when a release issue is made, so nothing reaches the board by accident.

## 4. The horizons, defined for releases

Now, Next and Later is the format Janna Bastow of ProdPad describes, chosen because it orders work without dates and lets certainty fall off with distance. Its own advice is that each team defines what the columns mean for it; these are the definitions here:

| Horizon | Means | Holds | Limit |
|---|---|---|---|
| **Now** | Being worked toward; the next session's work comes from here first | Releases with a milestone, every issue in it written, "Done when:" settled | **Two releases** at once |
| **Next** | Starts when a Now release ships | Releases with a milestone; issues may be rough or missing | About five |
| **Later** | A direction, not yet a plan | Draft items or release issues without milestones | None, but pruned monthly (§6) |
| **Shipped** | Released | The closed release issue, linking the tag or package | Archived after two weeks |

The limit on Now is what makes the roadmap about speed: finishing two releases ships sooner than advancing six. It is a starting number for one maintainer, to be changed by experience.

## 5. Starting it: setup, then the first fill

**Setup** (one session, about an hour; every step but the first is Claude's):

1. Amos gives the `gh` login the project scope, once: `! gh auth refresh -s project` (the current token lacks it).
2. Create the project and its fields, private:

   ```sh
   gh project create --owner "@me" --title "Armature roadmap"
   gh project field-create <n> --owner "@me" --name Horizon --data-type SINGLE_SELECT --single-select-options "Now,Next,Later,Shipped"
   gh project field-create <n> --owner "@me" --name Product --data-type SINGLE_SELECT --single-select-options "Hub,Desktop,Packages,CoQui,Quiver,MCP server,Lint,Ledger,A4L bridge"
   gh project link <n> --owner "@me" --repo mossglenn/armature   # and each other repo
   ```

3. In the browser (views and archiving rules have no `gh` command): the three views of §3, the auto-archive rule, and a short project README with the "not a promise" line and a link to this plan.

**The first fill** (one working session with Amos; Claude prepares it):

1. **List the products and where each stands:** the last release, or none, and what a first or next release would have to contain to be worth having. Claude drafts this from each repo's plans, issues and tags; Amos corrects it.
2. **Define each next release as the smallest version someone could use.** The question for every candidate issue is "would this release be worth less without it?" An issue that fails moves to a later release or stays off the roadmap. Cutting scope is preferred to waiting.
3. **Make the milestones and release issues** for every Now and Next release, add the release issues to the project, and set their fields.
4. **Draw the waits across repos** as "blocked by" links from a release issue to the issues it waits on, so a release held by another repo shows that on both.
5. **Choose Now by what unblocks most:** a release that other releases wait on (a published client, a pushed image) goes ahead of one that waits on nothing, then the smallest. Two go in Now; the rest of the planned ones in Next.
6. **Record the result:** one dated comment on each release issue saying why it is where it is, and the session's history file.

## 6. Running it

The roadmap rides on habits the practice already has, so it needs no new meeting.

| When | What | Who |
|---|---|---|
| **Each session start** | The cross-repo view (`github-issues` skill) adds the Now column: the two releases, their open issues, and any wait that has cleared | Claude reports; Amos chooses |
| **Choosing the day's work** | Work on a Now release's open issues comes first; other ready work when both Now releases are blocked or Amos says so | Amos |
| **A release ships** | Close the milestone and the release issue (the issue links the tag or package), set Horizon to Shipped, and move one release from Next to Now by §5's rule 5 | Claude proposes, Amos confirms |
| **The monthly review** (already 15 minutes on the open issues) | Five more minutes: is Now right; does every Next release still have a reason; prune Later; check the waits | Claude prepares, Amos decides |
| **About once a year** | A longer look, as the CNCF guide suggests: which products still matter, and is the format earning its upkeep | Amos |

**A change of plan is noted, not erased.** A release that leaves Now or loses scope gets a dated comment on its release issue saying why, so the history of the roadmap is in the issues (the guidance found in the research says a slip gets a short note rather than a deletion).

## 7. Keeping it true

- **One home per fact.** The milestone holds what ships together; the release issue holds what "released" means and what it waits on; the Horizon field holds how near it is; the ADRs and plans hold why. Nothing else repeats them: `SESSION.md` points at the board rather than listing releases.
- **Only release issues carry fields.** If the fields start spreading to ordinary issues, the board has become a backlog, and the monthly review takes them off.
- **A roadmap nobody reviews is retired.** If two monthly reviews pass without one, say so and either restart it or close the project; a stale roadmap misleads more than none.
- **Check what it shows before it goes public.** The board starts private (decision 2). Before it is made public, one look from a signed-out browser confirms what an outsider sees for a private repo's item, since GitHub's documentation does not say, and every draft item is reread, since a draft has no repository to hide it.

## 8. Making releases cheaper

The roadmap shows where releases are slow; these are the known ways to make them fast, each an issue of its own if chosen, not part of this plan:

- **The first publish of the packages:** an npm scope for `@armature` (who owns the name is not checked), a publishing workflow on a tag, as the desktop program has. Every client that installs the packages from the registry instead of from a path benefits.
  > **Note (2026-12-26):** the `@armature` scope was not available. Amos registered the npm organization `armatureproject`, so the scope to publish under is `@armatureproject` (GitHub issue #404; `README.md`, "Armature's names online"). The packages keep their `@armature/…` names until they are renamed, which comes before the first publish.
  > **Note (2026-12-31):** the packages are renamed `@armatureproject/…` (GitHub issue #405); the first publish itself is GitHub issue #303.
- **Pushing the images:** CI already builds the hub and viewer images; pushing them to GHCR on a tag makes an instance installable from a version.
- **Release automation:** Changesets suits the npm workspace (its packages depend on one another); Release Please suits a repo of conventional commits. Both open the release's pull request with its changelog. Worth adding only when cutting a release becomes the slow step.
- **Versions say what changed:** all products are 0.y.z, which Semantic Versioning reserves for initial development; a minor version may break, and `docs/client-changes.md` is already the record a client reads.

## 9. Decisions (all decided 2026-12-22: the recommendation)

1. **The tool.** *Decided: the recommendation.* *Recommended:* a GitHub project (§3). *Alternatives:* a roadmap file only, open and portable but hand-kept and unable to hold the private repos' plans in a public repo; or a self-hosted Plane, open source but without free GitHub sync. The research note has the full comparison.
2. **Private or public board.** *Decided: the recommendation.* *Recommended:* private to start, public once the §7 check is done and the format has run for two monthly reviews. *Alternative:* public at once, which makes the direction visible to outside readers sooner but risks a draft or description about a private repo being seen.
3. **Fields beside the issues standard.** *Decided: the recommendation.* `issues.md` has no labels for priority or size, and says to choose among ready issues when sitting down to work. Horizon is not a label and sits on release issues only, but it does rank work. *Recommended:* accept it, and record it in `issues.md` through a pull request in `armature-practice`, with the milestone naming (`<product> <version>`) and the release issue. *Alternative:* no fields; a board grouped by milestone alone, with the order kept in each release issue's body.
4. **Where the plan lives.** *Decided: the recommendation.* It is here because it was asked for here, and the research is Armature's. Once adopted, the rules for running it apply to all eight repos, which is `armature-practice`'s job. *Recommended:* move §3 to §7 into `armature-practice` as a module beside `issues.md` once decided, leaving this file as the record of the proposal under a banner. *Alternative:* keep it here, and have the practice point to it.

## 10. What this plan does not do

- Set dates. A release that must be done by an outside event uses the issues standard's `Needed before:` line, not the roadmap.
- Replace `docs/development-plan.md`, the ADRs or any repo's plan.
- Add a server, a paid plan or a new account.
- Describe another repo's plans in this file.
