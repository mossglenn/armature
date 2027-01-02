# Armature user guide

For the people who design and review courses with Armature: reading your instance's design in the browser, and working on it from your own computer with Armature Desktop. This guide describes **Armature 0.3.1** and **Armature Desktop 0.3.0**.

<!--
For maintainers. This guide is served by the repository's Pages site, a legacy Jekyll build of docs/ on main
(https://mossglenn.github.io/armature/guide/), until the project's website takes it (decided 2027-01-01; the
website stays a pre-release while it offers no tools). It describes what is released, never what is only on main:
a change that reaches people updates these pages in the pull request that releases it, as .claude/CLAUDE.md,
"Documents that follow a change", says. Its pages are held to the vocabulary (npm run check:vocabulary) and its
links to what Pages serves (node scripts/check_guide.js). Each page is one kind: a tutorial (getting-started),
an explanation (concepts), how-to pages, and reference (refusals, older-versions). docs/install-desktop.md stays
where it is: its address is in every hub's GET /discover and in every installed app.
-->

## Start here

- [How Armature keeps a design](concepts.md): records, commits, branches, workspaces and roles, in a few minutes
- [Getting started with Armature Desktop](getting-started.md): from installing the app to your first merge request

## Reading the design

- [Reading the design in your browser](viewer.md): the start page, the Coverage View, History, the Design Graph and the Walkthrough

## Working with Armature Desktop

- [Installing Armature Desktop](../install-desktop.md): which file to download, and what your system asks the first time
- [Connecting and signing in](connect.md)
- [Working in a workspace](workspaces.md): pushing, updating from `main`, merge requests, moving a workspace to another computer, working offline
- [Your tools](tools.md): the pairing key, tools the app starts, a tool's agent
- [Checks](checks.md): required checks on your instance, and your personal checks
- [Running the app](running-the-app.md): the tray, new versions, the settings, where files are kept, removing the app

## Reference

- [When something is refused](refusals.md): the codes the app shows, and what to do about each
- [Older versions of Armature Desktop](older-versions.md): what earlier versions show or do differently

## For other readers

- **Running an instance:** [Running an instance](../deployment.md), for whoever sets Armature up and administers it.
- **Writing a tool:** [the guide for tool authors](../schema-guide.md) and [the API reference](../api.md).
- **Why Armature exists and how it was built:** [How Armature works](../how-armature-works.md).
- **Something wrong in this guide, or in the app:** open an issue at [github.com/mossglenn/armature](https://github.com/mossglenn/armature/issues).
