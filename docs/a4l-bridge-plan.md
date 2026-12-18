# The A4L bridge

*Status (2026-12-18): a stub. The bridge's design, accepted 2026-11-22 by Amos, moved on 2026-12-17 to its own repository, [`mossglenn/armature-a4l`](https://github.com/mossglenn/armature-a4l) (public, MIT), as its [`docs/plan.md`](https://github.com/mossglenn/armature-a4l/blob/main/docs/plan.md), verbatim and with its section numbers (GitHub issue #6 there; here GitHub issue #313). A record here that cites `docs/a4l-bridge-plan.md` §n means the section of that number there. The design as it stood here, whole, is [this file at `e40fde6`](https://github.com/mossglenn/armature/blob/e40fde612e11b46d9a49a09ffbc1622667268e88/docs/a4l-bridge-plan.md). This file keeps what Armature needs: what the bridge is, and §14, what it asks of this repository.*

Abbreviations: A4L (the Architecture for AI-Augmented Learning), AI-ALOE (the National AI Institute for Adult Learning and Online Education), ADR (Architecture Decision Record), IRI (Internationalized Resource Identifier), LTI (Learning Tools Interoperability).

---

## 1. What the bridge is

A4L, AI-ALOE's learning-data architecture at Georgia Tech (Goel and Thajchayapong, 2026), collects a course's learning data and turns it into analytics meant to show how well instructional designs are working, but it holds no record of the design itself. The bridge joins the two without copying either. At a named commit it gives A4L a manifest that maps each runtime identifier A4L sees to the Armature record it delivers, with that record's objectives, module and commit; and it brings A4L's aggregate results back as `LearningMetric`s under a `LearningDataset` whose `asOf` is the commit the cohort met, with `DesignFinding`s where the data contradicts the design. It is a client of the hub and needs no change to the API or the schema; learner data never enters the graph.

---

## 14. What Armature's repository is asked for

Nothing in the hub, the API or the schema is required. Four things the plan bears on, each waiting for its own trigger:

1. **The delivery-stamp ADR** (GitHub issue #288). The bridge's stamp in Caliper, after the Storyline build's stamp and the DataShop bridge's model name, makes a third instance, and the first that rides an open standard's own fields.
2. **An IRI for a record outside the hub** (GitHub issue #316). Caliper's `learningObjectives` takes IRIs, and this is the first plan that needs one.
3. **`ExternalSystem`** (GitHub issue #315). The bridge uses `LTI`, which exists, and `Other` with prefixes; a `Caliper` or `EduAPI` value waits, as `DataShop` does, for one ADR when the bridges exist.
4. **A `measure` beside `LearningMetric.unit`** (GitHub issue #287). This bridge's measures (help-seeking, engagement, minutes on task) are evidence for it, as are DataShop's.

The documents the acceptance changed were changed on 2026-11-22.
