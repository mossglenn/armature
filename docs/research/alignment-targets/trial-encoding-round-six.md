# Trial Encoding, Round Six: A Course Map and a Curriculum Map

The paper test of two records drafted on 7 December: one unit of design at every level (ADR-0080) and a link between two targets a design holds (ADR-0081). Follows `trial-encoding-round-five.md`.

- **Status:** run on 7 December 2026. The pass conditions were written into both records before any source was opened. One change was made to ADR-0081 after the test and is marked there. No schema or code changed.
- **Authors:** Amos Glenn, with Claude (encoding, scoring, drafting).
- **Sources:**
  - **The course map named in the test.** University of Arizona, completed course map for SBE 221, https://ucatt.arizona.edu/sites/default/files/2022-12/SBE221%20CourseMap%2021SP.pdf. Read by text extraction, with its first two pages viewed to confirm.
  - **A second course map, added after the first turned out to state no pairs.** Eastern Illinois University, "Course Alignment", https://www.eiu.edu/instructional_design/course_alignment.php: a map for Module 1 of a Java course. It is an instructional example adapted from a guide. Read from the page's table.
  - **The curriculum map.** California State University, East Bay, B.A. History, "Curriculum Map with ILO Alignment", https://csueastbay.edu/class/files/docs/assessment/2023-hist-ba-curr-map.pdf. Viewed in full.
- **License:** none of the three states one. They are described here by counts and short paraphrase. They can test a model and cannot ship as seed data.
- **Held in two places:** the claude.ai project (`claude/trial-encoding-round-six.md`) and the repository (`docs/research/alignment-targets/`), with the same text.

## Result in brief

1. **The unit passes on containers and levels.** Forty-two units across three designs, none invented. The curriculum map has four rows that are groups of courses, which only a generic unit can hold.
2. **The unit misses one mark.** "R" on 10 of 13 course rows, most likely "required", is a property of membership with no field. The source does not define it.
3. **The target link failed one stated condition and was changed.** Every pair the sources state is bare: a tag, or a row headed "aligned". The draft required a relation. `relation` is now optional.
4. **The named course map states no pairs at all.** Its column is headed for alignment to course objectives and holds none: 16 module outcomes, 5 course objectives, nothing joining them. The anchoring read reports exactly that.
5. **The curriculum map is the shared pattern.** Its 35 marked cells become 35 declarations of the program's own outcomes, with no link. It also holds 8 links nobody predicted: each program outcome aligned to one or two institutional outcomes.
6. **Nesting pairs nothing here.** All 21 finer targets sit under a unit that takes on more than one broader target. Where a designer stated the pair, a link carries it. Where not, nothing does.
7. **Depth is seen clearly for the first time:** introduced, developed or mastered on every cell, from a named scale.
8. **A stated link can be wrong.** Four of the five in the Java example point at a course objective about academic integrity.
9. **Both course maps also fit today's fixed classes.** The unit earns its place on the curriculum map's group rows and on assessments placed in lessons.

---

## 1. What was tested

| Record | Passes if | Fails on |
| --- | --- | --- |
| ADR-0080, the unit | (1) every container a source names is a unit under its own name, none invented, none left out; (2) each unit takes one `level` a reader would accept, or none; (3) nothing a source says about order or membership needs a missing field | A placeholder; a container with no home; a `level` that misdescribes |
| ADR-0081, the target link | (1) every pair of targets the course map states is one link that claims no more than the source; (2) every cell of the curriculum map is a declaration of the program's own outcome, with no link; (3) the anchoring read returns what each source's layout shows | A stated relation that is neither a shared declaration nor a link; a link that must claim more than the source states |

ADR-0081 also asked for one count: how many finer targets sit in a unit whose parent takes on more than one broader target.

---

## 2. What the sources contain

### The Arizona course map (SBE 221)

| Thing | Count | Notes |
| --- | --- | --- |
| Course objectives | 5 | Numbered 1 to 5 above the table |
| Modules | 4 | Each named for a climate |
| Lessons | 15 | 4, 4, 3 and 4. Sub-headings inside the cells of two columns |
| Module outcomes | 16 as numbered | 14 distinct statements. One is repeated word for word in three modules, and the numbering skips 4.4 |
| Outcomes that cite a course objective | 0 | The column is headed "Module Outcomes (CO alignment)" |
| Materials, activities or assessments that cite an outcome | 0 | |
| Assessment entries | 35 | 14 discussion prompts and 13 written assignments named by lesson, one of them listed twice; 4 exams and 4 uses of a discussion tool named by module |

- **One tool is listed as an activity and as an assessment.**
- **A second Arizona map** (ENGL 160A2) was read by extraction only: 7 modules, 21 module objectives, and no course-level outcomes listed. Its template heads the level "Module / Unit / Week".

### The Java example (Module 1)

| Thing | Count | Notes |
| --- | --- | --- |
| Course objectives | 6 | One column of the table |
| Module objectives | 5 | Each tagged with one course objective |
| Stated pairs | 5 | Four to the first course objective, one to the sixth |
| Artifacts | 8 | An exam, a textbook reading, three lessons, three activities |
| Artifact-to-objective tags | 28 | Exam 5, reading 5, lessons 12, activities 6 |

- **"Lesson" here names a material,** listed under instructional materials. In the Arizona map it names a container.
- **The first course objective is about an academic integrity policy.** The four module objectives tagged to it are about writing and running programs, which is the second.

### The curriculum map

| Thing | Count | Notes |
| --- | --- | --- |
| Program outcomes | 6 | The columns |
| Institutional outcomes named | 6 | A row aligns each program outcome to one or two of them: 8 pairs |
| Rows | 13 | 9 single courses; 2 rows that name several courses (three and two); 2 rows that name a set without listing it |
| Marked cells | 35 | 36 marks, since one cell holds two |
| Marks | 16, 13, 7 | Introduced, developed, mastered. The legend says the terms follow the accreditor's |
| Every mastered mark | "M/A" | The legend defines M. It does not define A |
| "R" beside a row | 10 of 13 | Not defined. Absent from the applied courses and the two unlisted sets |
| Assessment plan | 2 entries | Two institutional outcomes, each with a course and two terms |

---

## 3. Encoding the Arizona course map

```
Unit "SBE 221"                 level Course        takes on 5 course objectives
 └ Unit "Module 1" … "Module 4"  level Module × 4   take on 16 module outcomes, 4 each
     └ Unit "Lesson 1" … "Lesson 15"  level Lesson × 15   take on nothing
          materials and activities by UnitActivityLink
          discussion prompts and written assignments: Assessment.unit = the lesson
     exams: Assessment.unit = the module

Targets        5 course objectives; 14 module outcomes (one of them declared by three modules)
Declarations   5 by the course; 16 by the modules
Target links   0
Artifact links 0

Reads
  anchored, over everything within the course    16 declarations, 0 shared, 0 linked: 16 unanchored
  within                                         the course's scope read from below: 14 outcomes beside its own 5
  coverage, any relation                         0 of 16 and 0 of 5, reported as unstated
```

- **Today's classes fit this design too,** with one loss. `Assessment.module` places a lesson's written assignment at the module, and the lesson survives only in the assignment's name.
- **The template asked for the alignment and the map left it out.** The read reports the gap without judging it. An approach that requires the column can call it a fault.

---

## 4. Encoding the Java example

```
Unit "Java Programming"   level Course    takes on 6 course objectives
 └ Unit "Module 1"        level Module    takes on 5 module objectives

Target links   5, as tagged: four to course objective 1, one to course objective 6
               relation: the source gives a tag and no more
Artifacts      a reading, three lessons, three activities ─targets─▶ module objectives    23 links
               an exam "covers" module objectives 1 to 5     ← stated for the exam, and `assesses` belongs to a question

Reads
  anchored                       5 of 5 linked
  course objectives with nothing below      2, 3, 4 and 5 (one module of the course is shown)
  targeted, per module objective            6, 5, 5, 4, 3
  targeted through a link                   course objective 1: 7 activities; objective 6: 4; none directly
```

The four links to the first course objective are recorded as stated. A finding can question them. Nothing in nesting or in the link could catch the error.

---

## 5. Encoding the curriculum map

```
Unit "CSU East Bay"          no level         takes on 6 institutional outcomes
 └ Unit "B.A. History"       level Program    takes on 6 program outcomes
     ├ 9 units               level Course     101, 102, 110, 111, 201, 301, 400, 401, 405
     ├ Unit "Applied History"       no level   └ 302, 303, 304    level Course
     ├ Unit "Capstone"              no level   └ 409, 499         level Course
     ├ Unit "Concentration Courses" no level     its courses are not listed
     └ Unit "Labs"                  no level     not listed

Declarations   35, one per marked cell: the row's unit takes on the program's own outcome     shared; no link
  the mark in the cell                     ← no field for depth (ADR-0077, open question 1)
  the "A" beside each mastered mark        ← no field; it seems to mark where the program assesses
  "R" on 10 rows                           ← no field on the placement

Target links   8: each program outcome to one or two institutional outcomes
               relation: the row is headed "aligned" and says no more

Reads
  declared, per program outcome     5, 7, 9, 4, 7, 3 units directly inside take it on
  anchored                          35 of 35 shared; 6 of 6 program outcomes linked upward
  the grid's own question, "is each outcome introduced, developed and mastered somewhere?": not without depth
```

- **If the hub is the department's and not the university's,** the six institutional outcomes are owned elsewhere. The same 8 pairs are then external alignments (ADR-0071), not target links.
- **Today's classes with `Program` cannot hold the four group rows.** Each would become a course that is not one, or be flattened into its members.
- **With depth, the answer to the grid's question is yes for all six.** Introduced, developed and mastered, per outcome: 1, 2, 2; 4, 2, 1; 5, 3, 1; 1, 2, 1; 4, 2, 1; 1, 2, 1.

---

## 6. The conditions, scored

| Record | Condition | Result |
| --- | --- | --- |
| ADR-0080 | 1. Every container is a unit, none invented | **Met.** 42 units: 20, 2 and 20 |
| ADR-0080 | 2. Each unit takes an acceptable `level` or none | **Met.** 37 take one. Five take none: the university and the four groups |
| ADR-0080 | 3. Nothing about order or membership lacks a field | **Not met, in one place.** "R" on 10 placements |
| ADR-0081 | 1. Every stated pair is a link that claims no more than the source | **Not met as drafted.** 13 pairs are stated and all are bare. Met once `relation` is optional |
| ADR-0081 | 2. Every cell is a declaration, with no link | **Met.** 35 |
| ADR-0081 | 3. Anchoring returns what the layout shows | **Met** in all three |
| ADR-0081 | The count | 21 of 21 finer targets sit under a parent with more than one broader target |

- **The fail clause that fired:** a link had to claim more than the source states.
- **The named course map tested the link only by its absence.** The Java example was added after that was known. It is small and instructional, and its pairs are suspect.

---

## 7. What this round shows

### About the two records

| Record | Finding | Change |
| --- | --- | --- |
| ADR-0081 | Designers state that two targets are aligned and do not say how | **Made:** `relation` is optional. Absent means aligned, kind not stated |
| ADR-0081 | The same 8 pairs are target links or external alignments depending on whose hub it is | Suggested: merge the two records sooner (open question 1) |
| ADR-0081 | A link is a claim that can be wrong, and only a reader can tell | None. It is the case for sign-offs and findings on links |
| ADR-0080 | A mark on membership has no field | **Made:** open question 7. No field is added on a mark the source does not define |
| ADR-0080 | "Lesson" is a container in one map and a material in another | None. `level` applies to units only; the word needs care in tools |
| ADR-0080 | One template heads a level "Module / Unit / Week" | None. It is what `levelName` is for |
| ADR-0077 | Depth has a form: a value from a scale the design names, sometimes two in a cell | Suggested: decide the field (Section 8) |
| ADR-0079 | `anchored`, `within` and `declared` each returned something a reader of the source would recognize | None |
| ADR-0079 | The grid's main question needs counts broken out by depth | Follows from the depth field |

### About the cases Amos set out

| Case | Seen here |
| --- | --- |
| Finer targets linked to broader ones | The Java example (5) and the program-to-institution row (8) |
| The same target at two levels | The curriculum map (35) |
| The level above states nothing | Not seen. Every parent stated something |
| Two levels state targets and nothing joins them | The Arizona map (16). The check flags all of them |

### About the artifact side (Problem 7)

- **Alignment stated for a whole exam,** not for its questions.
- **One tool as both activity and assessment,** again.
- **Written assignments listed as assessments** and tied to lessons.

---

## 8. Changes made and suggested

**Made, in the Proposed records:**

1. ADR-0081: `relation` optional, with the test's result under Verification.
2. ADR-0080: the test's result under Verification, and a seventh open question on what a placement says about membership.

**Suggested, not made:**

| Question | Options | I would choose |
| --- | --- | --- |
| The form of depth on a declaration | (a) Free text. (b) A value with the name of its scale, as classification is planned (review candidate O2). (c) A fixed list of introduced, developed, mastered | (b). The map names its scale, and a second design will use another |
| Whether "assessed here" is part of depth | Part of it; or a separate mark on the declaration | Separate. The map writes it beside the level, not in place of it |
| Whether to merge target links with external alignments now | Now; or at ADR-0071's next revision | Now, if ADR-0071 is to be touched for anything else. The standpoint problem returned in the third design that could show it |

---

## 9. Corrections to earlier claims

- **"That pairing is the whole content of a course map."** The one real, completed course map read here states no pairs.
- **"A QM-style course map requires the links."** The Arizona template has the column and neither map mentions Quality Matters. What a rubric requires and what an instructor fills in are different things.
- **ADR-0081's first draft** said `Contributes` is the value designs show. These designs show no value.
- **The fixture list** described the curriculum map as courses against institutional outcomes. It is courses against program outcomes, with program outcomes aligned to institutional ones.
- **ADR-0078** made a course's programs a plain set because membership "carries nothing of its own". Here it carries a mark.
- **Depth.** Round three saw it as a mastery threshold that read as a default. This is the form the first rounds expected.

---

## 10. Limits

- **Three small sources.** One is an instructional example, added after the first result was known.
- **The Arizona map was read mostly by extraction.** Two of its 14 pages were viewed.
- **"R" and "A" are my readings.** The curriculum map defines neither.
- **One institutional outcome's name was hard to read** in the figure. Nothing rests on it.
- **Both course maps fit today's classes,** so they do not test the unit hard.
- **On paper.** Nothing was written to a store.

---

## 11. Next

1. **Decide the three questions of Section 8.**
2. **Decide the fork.** Six rounds in, the open part is how a design holds things that rest on evidence.
3. **Then order the build:** the unit first, since declarations, coverage and links all name it.
