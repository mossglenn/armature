# How Armature keeps a design

Part of the [Armature user guide](index.md). This page explains the ideas the rest of the guide uses. Read it once; the how-to pages assume it.

## The design is a set of connected records

Armature keeps a course's design as **records**, one for each thing a designer makes, and connects them the way the design does:

- A **need** says what learners lack, and **evidence** says how the team knows.
- An **objective** answers a need. One objective may require another as its **prerequisite**.
- An **item** is an assessment question, kept in the **item bank**. An item assesses an objective. It is made of **parts**: its stem, its options, and the feedback a learner gets for a right or a wrong answer.
- An **activity** targets an objective. A **lesson** is an ordered set of activities.
- An **assessment** holds items. Putting an item into an assessment is a **placement**, so the same item can be used in several assessments.
- A **module** groups assessments, activities and lessons, and **declares** the objectives it intends to address. A module belongs to a **course**.
- A **dataset** records one time an assessment was given, and a **measurement** records one result from it, such as how many learners answered an item correctly.

A connection that carries a decision is a record of its own, a **relationship**. When a module declares an objective, the declaration says what role the objective plays in the module and why. When one objective is a prerequisite of another, the relationship says why. That is how the reasons for a design stay with it after the people who made it move on.

Three more kinds of record are judgments about the design rather than parts of it:

- A **design note** is a remark about a record.
- A **finding** is a concern about a record, with evidence, and a status that says whether it was addressed.
<!-- A sign-off's verdict, the one use of the word the vocabulary allows. -->
<!-- vocabulary-allow: verdict -->
- A **sign-off** is one person's verdict, Affirmed or Declined, on a record, or on one part of it, as it stood at one commit. If what was signed off changes afterward, the sign-off is **out of date** (the viewer says **Stale**) until someone looks again.

## Nothing that can be worked out is stored

How well each objective is assessed (its **coverage**), whether items and objectives line up (**alignment**), and whether a sign-off is still current are worked out each time you look, from the records as they stand. No one can forget to update them, and no record claims a score that nobody gave.

## Every change is a commit

A change to the design is recorded as a **commit**: what changed, who made it, when, and a **message** in their words saying why. Tools make commits as you work. The list of commits is the design's **history**.

History is never rewritten. A mistake is undone by a new commit that changes it back, so the history always shows what happened. You can read the design as it stood at any commit. The one exception is yours alone: commits on your own computer that were never pushed can be discarded, and then no one else ever saw them ([Working in a workspace](workspaces.md#discard-commits-you-cannot-push)).

## Branches and main

A **branch** is a line of commits. **`main`** is the instance's shared design, the one everyone reads by default. Work happens on other branches and is then **merged** into `main`. When two branches changed the same thing in different ways, the merge stops at a **conflict** instead of guessing, and a person decides. A merge also stops when the result would break one of the instance's **rules**, when the branch has not yet taken in what its parent has, or when a required check has not passed.

## Your instance, the viewer and the desktop app

- An **instance** is one running copy of Armature, kept by your institution or project. It holds the shared design, its history, the people registered on it and what each may do. Many instances have their own name.
- **The viewer** is the instance's web pages: its start page, and, where the instance makes them public, the pages that show the design. It only reads. See [Reading the design in your browser](viewer.md).
- **Armature Desktop**, the desktop app, runs on your own computer. It keeps a copy of the branch you are working on, and your tools work against that copy. See [Getting started with Armature Desktop](getting-started.md).
- A **tool** is separate software that reads or changes the design through Armature: an item editor, a design checker, an AI assistant. Armature does no editing of its own; your tools do.

## Workspaces and merge requests

A **workspace** is a branch on the instance with your name on it, taken from a **parent** branch, usually `main`. The desktop app keeps a copy of it on your computer, and a workspace is **linked** to that one computer: the instance takes its commits only from there.

Work moves in four steps:

1. Your tools make commits in the workspace on your computer. Nobody else sees them yet.
2. You **push** them to the instance.
3. You **update from `main`** to take in what others merged since you started, so your work fits the current design.
4. You open a **merge request** into `main`. It shows its **health**, what a merge would meet right now, until whoever may merge into `main` merges it or someone closes it.

## Roles

What you may do on an instance depends on your **roles**:

- Whoever creates a branch is its **owner**, and may write to it and merge into it.
- A **maintainer** of a branch may also write to it and merge into it. Only a maintainer of `main` merges into `main`.
- An **administrator** registers people and gives and removes roles. A branch's owner may also make someone a maintainer of that branch.

Reading the design takes no role. When the instance refuses something because of a role, its message says which role can do it.

## Checks

A **check** is a tool that examines a commit and reports a **result**: passed, failed, neutral, or could not run. Your instance may have **required checks** that must pass, or report neutral, before work is merged into a branch. You may set **personal checks** that do the same for your own pushes. Whoever may merge may **override** a required check by giving a reason, which is kept with the merge; a locked check only an administrator may override. See [Checks](checks.md).

## Words you may see elsewhere

This guide uses the names the app and the viewer show. Armature's guides for developers sometimes use other words for the same things. [The naming vocabulary](../naming-vocabulary.md) lists them, with the reasons each name was chosen.
