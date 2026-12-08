# Fixture Corpus: Real-World Design Examples

> **Status (2026-12-07): a dated snapshot, kept as written.** This is a copy of the document
> `claude/fixture-corpus-examples.md` from the claude.ai project "Armature Development and Demo",
> placed here so that the architecture decision records that cite it (ADR-0071 as revised, ADR-0076
> to ADR-0079, and the note of 2026-12-07 on ADR-0060) have their evidence in this repository. It
> is not a decision and changes nothing in the schema or the API; where it and a decision record
> disagree, the record holds. Documents it cites as `claude/...` are beside it in this folder under
> the same file names. Its spelling and its terms are its own: "intent", "framework", "scope" and
> "Candidate A and B" are used as they were on the day, and `intents-scope-restatement.md` (Section
> 4) says how those words changed. Copied by retyping from the project's copy, since the project's
> documents cannot be moved as files; the project's copy is the original.

Candidate real designs to encode by hand against the candidate intent-framework schemas before anything is built. Companion to `claude/intent-frameworks-review.md`.

- **Status:** found by web search on 4 December 2026. Nothing encoded yet.
- **Authors:** Amos Glenn, with Claude (search, drafting).
- **How checked:** page fetches that return a summary of each page. Each entry below says what was read and what was only seen in search results.

---

## How to use this document

Encode each design as instance data against each candidate schema (three families as decided; facets plus generated classes; commitment-as-record). Score each design on:

1. Items with no home in the model.
2. Forced duplication (restating something that already exists elsewhere).
3. Items that need two roles.
4. Questions a designer would ask that the model cannot phrase.
5. Scoping: what was the universe, what was selected, what was declined, who decided.

## Summary

| # | Design type | Best example | Strength | Reuse terms |
| --- | --- | --- | --- | --- |
| 1 | QM-style course map | University of Arizona: SBE 221, ENGL 160A2 | Usable; contents not yet read | Not stated |
| 2 | Standards-tagged UbD unit | Trinity University UbD collection | Strong | CC BY-NC-SA 3.0 |
| 3 | OLI skill map | DataShop OLI Engineering Statics | Weak; access by request | DataShop terms |
| 4 | Action map | i-JAC case study (Saskatchewan Polytechnic) | Strong | CC BY |
| 5 | EPA-based rotation | University of Minnesota clerkship tables | Strong, but objective-first | Not stated |
| 6 | Studio course | MIT Architecture Core 1 syllabus | Strong | Not stated (OCW 4.101 is CC BY-NC-SA 4.0) |
| 7 | Content-first syllabus | MIT OCW HST.151 Principles of Pharmacology | Strong | MIT OCW terms |
| 8 | ABC storyboard | UCL Press open-access book, figure A1.14 | Unverified; figure only | Open access; ABC resources CC BY-NC-SA 4.0 |
| 9 | Curriculum map with levels (added) | CSU East Bay History BA | Seen in search only | Not stated |

**Licence flag:** several sources are NonCommercial. If fixtures become shipped seed data, check the terms first, or write original fictional designs that copy only the structure.

---

## 1. QM-style course map

**Primary:** University of Arizona, "Examples of Completed Course Maps" (21 July 2021).
- Page: https://ucatt.arizona.edu/news/examples-completed-course-maps
- SBE 221, spring 2021: https://ucatt.arizona.edu/sites/default/files/2022-12/SBE221%20CourseMap%2021SP.pdf
- ENGL 160A2: https://ucatt.arizona.edu/sites/default/files/2022-12/ENGL%20160A2%20Course%20Map.pdf

**Read:** the article only. Both maps were completed by Arizona Online instructors on one shared template. The article does not describe the columns or mention Quality Matters, so both need confirming from the PDFs.

**Backups (seen in search results only):**
- New Mexico State University History 201 course map (Bronstein, Spring 2015) and Anthropology 301 course alignment. Referenced at https://ccs.instructure.com/courses/1938565/modules/items/56415071; the files could not be reached. NMSU's Online Course Improvement Program lists resources at ocip.nmsu.edu.
- Eastern Illinois University, Java Programming Module 1 map, including a weak-alignment example: https://www.eiu.edu/instructional_design/course_alignment.php
- College of the North Atlantic, partial map for an office-careers course: https://dls.cna.nl.ca/teach/pdf/SME_Course_Alignment_Map.pdf

**Tests:** the baseline objectives spine; course-level to module-level objectives; alignment of materials, activities and assessments.

## 2. Standards-tagged UbD unit

**Primary:** Trinity University Digital Commons, "Understanding by Design: Complete Collection".
- Collection: https://digitalcommons.trinity.edu/educ_understandings
- Units were written at Trinity's Summer Curriculum Writing Institute from 2005 onward. Earlier units use the original UbD template; newer ones use version 2.0. Licence: CC BY-NC-SA 3.0.

**Read:** "Shaping Community – Teamwork and Critical Thinking" (Alexander Serna-Wallender, 2013), item 256: https://digitalcommons.trinity.edu/educ_understandings/256
- Stage 1: four New Jersey standards codes (9.1.8.C.1, 9.1.8.C.2, 9.1.8.A.1, 9.1.8.A.2), four understandings, four essential questions, five knowledge items, eight skills.
- Stage 2: one performance task (a "Make A Difference" project), other evidence (reflections, debriefs, journals), three rubrics.
- Stage 3: 18 sessions, each with an essential question, an objective and activities labelled by 5E phase.

**Other units in the listing (not read):** High School Physics Electricity Unit; AP Studio Art – Beginning the Sustained Investigation (could double as a studio example).

**Tests:** standards placed directly in Stage 1; organizers; mixed item types in one template; session-level objectives; rubric criteria.

## 3. OLI skill map

**Read:**
- OLI help, "What are Learning Objectives and Skills?": https://olihelp.freshdesk.com/support/solutions/articles/32000023904-what-are-learning-objectives-and-skills-
  Objectives attach to pages; skills attach to questions. Gives one Biology example of an objective made up of three skills.
- DataShop project "OLI Engineering Statics": https://pslcdatashop.web.cmu.edu/Project?id=48
  Private; access by request. Fifteen datasets, each with between 2 and 20 KC models (for example Fall 2010 has 8; one Fall 2011 CMU dataset has 20).

**Seen in search results only:**
- Bier, Lip, Strader, Thille & Zimmaro (2014), "An Approach to Knowledge Component/Skill Modeling in Online Courses": https://research.google/pubs/pub48380/ (the PDF link did not load).
- DataShop project 22, OLI statistics datasets with 25 to 29 KC models: https://pslcdatashop.web.cmu.edu/Project?id=22
- An OLI Author release note saying skill maps were kept as spreadsheet tabs outside the platform: https://oli.cmu.edu/oli-author-0-7-0-is-live/

**Gap:** no openly downloadable full skill map was found. Routes: a DataShop access request, or a skill-map spreadsheet from an OLI course team.

**Tests:** KCs as spine or overlay; objective to skill to question; competing models over the same items; step-level link sources.

## 4. Action map

**Primary (real client, read):** "From Blueprinting to Action Mapping", case study in the International Journal of Advanced Corporate Learning (accepted 4 November 2025, CC BY).
- https://online-journals.org/index.php/i-jac/article/download/58579/16859/188083
- Saskatchewan Polytechnic's continuing-education centre with an organization that administers health benefit plans; four self-paced micro-credentials for adjudicators.
- The complete map for one microlearning: one performance goal, six job behaviours, eight practice opportunities, thirteen information items. Figure 4 shows the full map; Figure 5 shows one lesson.
- Departures from Moore's method: the root is a performance goal about relationships with plan members, and the author added twelve "Challenge" items.

**Canonical reference (fictional, read):** Cathy Moore, "Action mapping example: a full walkthrough, from business goal to job aid": https://blog.cathy-moore.com/?p=19018
- The company is invented. The map has a dated return-rate target, five actions, five diagnosed barriers, three practice activities, and four problems solved without a course (a job aid, a knowledge-base article, a management decision, a weekly report).

**Also:** Moore's own real map for her scenario design course, as an image only: https://blog.cathy-moore.com/?p=5822

**Tests:** a Purpose root; Work items; barriers as diagnoses; "don't train" dispositions; local variants of a method.

## 5. EPA-based rotation

**Primary (read):** University of Minnesota Medical School, "Faculty Expectations": https://med.umn.edu/md-students/academics/faculty-expectations
- Nine clerkships: Psychiatry, Emergency Medicine, Family Medicine, Acting Internship in Critical Care, Medicine, Neurology, Obstetrics & Gynecology, Pediatrics, Surgery.
- Each has a five-column table: clerkship learning objective; instructional and assessment methods; graduation competencies; competency subdomain; EPAs.
- Example row (Psychiatry, objective 2): methods AM002 and AM011; four graduation competencies; subdomains PC1, KP2, ICS3, P3, P7; EPAs 1, 5 and 6.
- The method codes look like a controlled vocabulary (possibly the AAMC Curriculum Inventory's). Not verified.

**Reference framework (seen in search results):** AAMC, Core EPAs for Entering Residency toolkits, 13 EPAs with one-page schematics: https://www.aamc.org/media/20196/download

**Finding:** this design is objective-first with EPAs as an overlay. No clerkship with EPAs as the spine was found. Places to look (seen in search results only):
- Pinilla et al. (2021), scoping review of EPAs in undergraduate clinical rotations; 47% of included reports covered EPA-based curriculum development: https://link.springer.com/10.1186/s12909-021-02608-9
- UCSF, EPAs for entry into clerkship: https://escholarship.org/uc/item/3q04t91s

**Tests:** a course taking on items from two reference frameworks at once; levels of entrustment; coded method vocabularies.

## 6. Studio course

**Primary (read):** MIT Architecture, Core 1 Studio syllabus: https://architecture.mit.edu/sites/default/files/course-documents/23fa-4.151-syll-var-instr.pdf
- Goals in three layers: ten open-ended faculty-facing aims; three broad pedagogical objectives; completion requirements judged qualitatively.
- Three exercises of about 2, 4 and 8 weeks, each with reviews.
- Evaluation rests on completion, rigor of process, clarity of representation and progress.

**Secondary (read):** MIT OCW 4.101 Experiencing Architecture Studio, Spring 2003: https://ocw.mit.edu/courses/4-101-experiencing-architecture-studio-spring-2003/pages/syllabus/
- No formal objectives; a purpose statement and two design projects. CC BY-NC-SA 4.0.

**Tests:** expressive aims; aims addressed to three audiences; evidence through activity and review; no item-level assessment.

## 7. Content-first syllabus

**Primary (read):** MIT OCW HST.151 Principles of Pharmacology, Spring 2005.
- Syllabus: https://ocw.mit.edu/courses/hst-151-principles-of-pharmacology-spring-2005/pages/syllabus/
- Calendar: https://ocw.mit.edu/courses/hst-151-principles-of-pharmacology-spring-2005/pages/calendar
- No objectives stated. Each lecture is a set of topics with textbook page ranges and cases.
- Assessment: a case discussion, a drug evaluation report, a problem set, a midterm and a final.
- Same domain as the NURS 1120 seed course.

**Tests:** scope expressed as topics; no intent spine; exam-based assessment.

## 8. ABC storyboard

**Primary (not read; the PDF returned a server error):** Young, Perović, Havemann & Shackleford-Cesare (eds.) (2026), *ABC Learning Design: Active, blended, connected and beyond*, UCL Press, open access.
- https://discovery.ucl.ac.uk/id/eprint/10222069/ (DOI 10.14324/111.9781806550494); also https://library.oapen.org/handle/20.500.12657/111082
- The figure list includes A1.14, a completed module design storyboard, and 1.6, an online storyboard illustration.

**Structured alternative (site description read):** UCL Learning Designer: https://www.ucl.ac.uk/learning-designer/
- A browsable library of existing designs, sorted by pedagogic approach, sector and topic. Each step records learning type, duration and group size. Designs export to Word.

**Also:**
- ABC toolkit and resources (CC BY-NC-SA 4.0): https://blogs.ucl.ac.uk/abc-ld/home/abc-ld-2020-guides-and-toolkit/ and https://abc-ld.org/
- University of Manchester case study (Psychology BSc), screenshots only: https://elearning.bmh.manchester.ac.uk/blog/case-study-abc-learning-design/
- Brunton et al. (2023), "ABC Learning Design in Practice", two case studies (seen in search only).

**Note:** ABC descriptions say the storyboard sequences activities to meet the module's learning outcomes. The method is activity-first, but outcomes are assumed to exist.

**Tests:** activity-first design; learning types as a classification on activities; sequence without an explicit intent spine.

## 9. Curriculum map with levels (added for scoping)

**Seen in search results only:** CSU East Bay, B.A. History curriculum map (2023): https://csueastbay.edu/class/files/docs/assessment/2023-hist-ba-curr-map.pdf
- Courses against institutional learning outcomes, each cell marked Introduced, Developed or Mastered.

**Tests:** allocation from program to course with depth; the scoping record at program level.

---

## Early observations

- **EPA rotation:** the Minnesota tables are a course taking on items from two reference frameworks, which is the scoping record in practice.
- **UbD unit:** external standards codes sit in Stage 1 beside understandings and essential questions.
- **Action map:** the real case departs from the canonical form, so a profile has to tolerate local variants.
- **Studio course:** three layers of aims for three audiences will test roles harder than any other fixture.
- **Format:** action maps and ABC storyboards are published as figures, so encoding them means transcription.

## Next steps

1. Open the two Arizona PDFs and confirm the columns.
2. Retry the UCL Press PDF and check figure A1.14.
3. Decide the route for an OLI skill map (DataShop request or a course team's spreadsheet).
4. Look for a clerkship with EPAs as the spine.
5. First trial encoding: the Minnesota Psychiatry table and the Trinity unit, against each candidate schema.
