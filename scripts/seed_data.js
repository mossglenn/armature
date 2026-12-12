/**
 * seed_data.js
 *
 * Inserts a complete demo artifact graph into the Armature database.
 * Course: "Introduction to AI for Instructional Designers"
 *
 * Graph structure:
 *   2 LearningNeeds → 2 DescriptiveEvidence (via NeedEvidenceLink)
 *   7 LearningObjectives (4 with PrerequisiteRecords)
 *   3 Modules → 3 Assessments → 8 ItemInstances
 *   8 AssessmentItems, each with embedded stem and 4 options (32 options); one
 *     is a Draft that assesses no objective yet (ADR-0060)
 *   7 ModuleObjectives (design intent only; coverage is computed on read,
 *     architecture decision record ADR-0056). Write Effective Prompts in
 *     Module 2 has two Approved items, so it reads FullyAssessed; every other
 *     declaration is Uncovered or PartiallyAssessed in this commit (the fifth
 *     makes Distinguish Bias Types FullyAssessed too)
 *   Module 1's activities: a Practice activity and a Lesson of two
 *     sharing the module's sequence (ADR-0005), and the Draft item used
 *     formatively inside one of them (ActivityItemLink, ADR-0061)
 *   2 DesignNotes (one on an AssessmentItem, one on a ModuleObjective junction)
 *   1 DesignFinding (on the Draft item), raised by the reviewer
 *   1 Attestation (the reviewer's verdict on one option of an Approved item,
 *     in a second commit so its asOf can name the first; ADR-0028)
 *   1 LearningDataset and 3 LearningMetrics (one administration of the Module 3
 *     capstone to a spring pilot cohort, in a third commit whose asOf names the
 *     first; two item difficulties and a mean score; ADR-0057, ADR-0058, ADR-0063),
 *     so Narrative 1 walks on main
 *   the design's response to the pilot (ADR-0020): a DesignFinding by the
 *     designer on the bias item, with its difficulty as evidence, Open, in a
 *     fourth commit whose asOf names the third; then a second AssessmentItem for
 *     Distinguish Bias Types, its placement in the capstone, and the finding
 *     Addressed, in a fifth. That declaration reads PartiallyAssessed at the
 *     dataset's asOf and FullyAssessed now: "adequate when?" has two answers
 *   external references (ADR-0030): a CASE competency on one objective, an xAPI
 *     activity on the dataset
 *   1 Course
 *   2 Users: User/demo-designer, the identity the tests and local clients send,
 *     and User/demo-reviewer, a subject-matter reviewer from a partner college.
 *     Every record whose class carries createdBy names one of them: the
 *     reviewer the finding, the designer the rest. The API sets createdBy from
 *     the caller (ADR-0032); the seed writes the store directly and sets it
 *   2 Grants (ADR-0068 decision 6): the designer as Administrator and as
 *     Maintainer of every branch, so the demonstration and the tests run as
 *     they did before authority was checked; the reviewer holds none
 *   1 InstanceRule (ADR-0090): a branch with no owner is changed only by a
 *     maintainer of every branch, as on every new instance
 *
 * Every rule the hub enforces holds over the seed: CI runs the operator's
 * `check` after seeding (ADR-0062).
 *
 * Safe to re-run: clears existing instance data before inserting.
 *
 * Usage:
 *   node seed_data.js
 *
 * Environment variables (all have defaults for local dev):
 *   TERMINUS_URL    - TerminusDB server URL  (default: http://localhost:6363)
 *   TERMINUS_USER   - Admin username          (default: admin)
 *   TERMINUS_PASS   - Admin password          (default: admin)
 *   TERMINUS_DB     - Database name           (default: armature)
 */

import { readFileSync } from "node:fs";
import { WOQLClient } from "terminusdb";

const TERMINUS_URL  = process.env.TERMINUS_URL  || "http://localhost:6363";
const TERMINUS_USER = process.env.TERMINUS_USER || "admin";
const TERMINUS_PASS = process.env.TERMINUS_PASS || "admin";
const TERMINUS_DB   = process.env.TERMINUS_DB   || "armature";

// ---------------------------------------------------------------------------
// ID helpers
// Explicit @id values let us reference documents before they exist in the DB.
// TerminusDB uses the schema base URI + type/id pattern.
// Using short local IDs — TerminusDB resolves these against @base automatically.
// ---------------------------------------------------------------------------

const id = (type, key) => `${type}/${key}`;

// The classes that carry createdBy, read from the schema (declared or
// inherited) so the seed keeps no list of types. A record whose class carries
// it names the designer unless it names someone else already.
const schemaClasses = Object.fromEntries(
  JSON.parse(readFileSync(new URL("../schema/schema.json", import.meta.url), "utf8"))
    .filter((c) => c["@type"] === "Class")
    .map((c) => [c["@id"], c]),
);
const carriesCreatedBy = (name) => {
  const c = schemaClasses[name];
  if (!c) return false;
  const parents = [c["@inherits"] ?? []].flat();
  return "createdBy" in c || parents.some(carriesCreatedBy);
};
const authored = (docs) =>
  docs.map((d) => (carriesCreatedBy(d["@type"]) && d.createdBy === undefined ? { ...d, createdBy: id("User", "demo-designer") } : d));

// ---------------------------------------------------------------------------
// Seed documents
// Organized by type in dependency order (referenced docs defined before referencing docs)
// ---------------------------------------------------------------------------

const documents = [

  // -------------------------------------------------------------------------
  // User — the demo's designer. Phase 2 writes name their author as a User
  // document id (ADR-0025 decision 2), so the seed needs at least one.
  // -------------------------------------------------------------------------

  {
    "@type": "User",
    "@id": id("User", "demo-designer"),
    "displayName": "Demo Designer",
    "externalId": "demo-designer@example.edu",
    "email": "demo-designer@example.edu",
    "institution": "Example University",
  },

  // The subject-matter reviewer: raises the finding on the Draft item and
  // attests the bias item's key. From another institution, so the
  // institutional export profile has two to report (ADR-0031).
  {
    "@type": "User",
    "@id": id("User", "demo-reviewer"),
    "displayName": "Demo Reviewer",
    "externalId": "demo-reviewer@example.edu",
    "email": "demo-reviewer@example.edu",
    "institution": "Partner College",
  },

  // -------------------------------------------------------------------------
  // Course
  // -------------------------------------------------------------------------

  {
    "@type": "Course",
    "@id": id("Course", "intro-ai-for-ids"),
    "label": "Introduction to AI for Instructional Designers",
    "description": "A foundational course helping instructional designers understand how AI systems work, apply AI tools effectively in learning design, and evaluate risks and ethical considerations.",
  },

  // -------------------------------------------------------------------------
  // Evidence
  // -------------------------------------------------------------------------

  {
    "@type": "DescriptiveEvidence",
    "@id": id("DescriptiveEvidence", "survey-ai-concepts"),
    "label": "ID Conference Survey: AI Conceptual Knowledge",
    "description": "Survey administered at a regional instructional design conference assessing baseline AI literacy.",
    "collectedAt": "2024-03-15T00:00:00Z",
    "source": "Regional ID Conference, Spring 2024",
    "method": "Survey",
    "finding": "In a survey of 47 instructional designers, 82% could not correctly distinguish between rule-based systems and machine learning models.",
  },

  {
    "@type": "DescriptiveEvidence",
    "@id": id("DescriptiveEvidence", "observation-ai-adoption"),
    "label": "Workplace Observation: AI Tool Adoption Practices",
    "description": "Structured observations of instructional designers using AI tools in three organizations.",
    "collectedAt": "2024-05-01T00:00:00Z",
    "source": "Workplace observation study, Q2 2024",
    "method": "Observation",
    "finding": "Instructional designers across three organizations consistently accepted AI-generated learning objectives without reviewing alignment to course goals.",
  },

  // -------------------------------------------------------------------------
  // Learning Needs
  // -------------------------------------------------------------------------

  {
    "@type": "LearningNeed",
    "@id": id("LearningNeed", "conceptual-gap"),
    "label": "Conceptual Gap: How AI Systems Work",
    "description": "Instructional designers lack foundational understanding of how AI systems work, leading to unrealistic expectations and poor vendor evaluation decisions.",
    "rationale": "Survey data shows the majority of practicing IDs cannot distinguish core AI paradigms, suggesting foundational knowledge is absent rather than merely incomplete.",
  },

  {
    "@type": "LearningNeed",
    "@id": id("LearningNeed", "application-gap"),
    "label": "Application Gap: Evaluating AI Output Quality",
    "description": "Instructional designers are adopting AI tools without frameworks for evaluating output quality or identifying appropriate use cases.",
    "rationale": "Observation data shows IDs accepting AI-generated content uncritically, suggesting absence of evaluative criteria rather than poor judgment.",
  },

  // -------------------------------------------------------------------------
  // Need–Evidence Links
  // -------------------------------------------------------------------------

  {
    "@type": "NeedEvidenceLink",
    "need": id("LearningNeed", "conceptual-gap"),
    "evidence": id("DescriptiveEvidence", "survey-ai-concepts"),
    "confidence": "High",
  },

  {
    "@type": "NeedEvidenceLink",
    "need": id("LearningNeed", "application-gap"),
    "evidence": id("DescriptiveEvidence", "observation-ai-adoption"),
    "confidence": "Medium",
  },

  // -------------------------------------------------------------------------
  // Learning Objectives
  // -------------------------------------------------------------------------

  // Module 1 objectives
  {
    "@type": "LearningObjective",
    "@id": id("LearningObjective", "distinguish-ai-approaches"),
    "label": "Distinguish AI Approaches",
    "description": "Differentiate between rule-based systems and machine learning models.",
    "bloomsLevel": "Understand",
    "state": "Active",
    "generatedBy": id("LearningNeed", "conceptual-gap"),
  },

  {
    "@type": "LearningObjective",
    "@id": id("LearningObjective", "describe-model-training"),
    "label": "Describe Model Training",
    "description": "Explain how a machine learning model learns from data.",
    "bloomsLevel": "Understand",
    "state": "Active",
    "generatedBy": id("LearningNeed", "conceptual-gap"),
  },

  {
    "@type": "LearningObjective",
    "@id": id("LearningObjective", "identify-ai-limitations"),
    "label": "Identify AI Limitations",
    "description": "Identify inherent limitations of current AI systems including hallucination and bias.",
    "bloomsLevel": "Remember",
    "state": "Active",
    "generatedBy": id("LearningNeed", "conceptual-gap"),
  },

  // Module 2 objectives
  {
    "@type": "LearningObjective",
    "@id": id("LearningObjective", "evaluate-ai-objectives"),
    "label": "Evaluate AI-Generated Objectives",
    "description": "Apply alignment criteria to assess the quality of AI-generated learning objectives.",
    "bloomsLevel": "Apply",
    "state": "Active",
    "generatedBy": id("LearningNeed", "application-gap"),
  },

  {
    "@type": "LearningObjective",
    "@id": id("LearningObjective", "write-effective-prompts"),
    "label": "Write Effective Prompts",
    "description": "Construct prompts that produce instructionally sound AI-generated content.",
    "bloomsLevel": "Apply",
    "state": "Active",
    "generatedBy": id("LearningNeed", "application-gap"),
  },

  // Module 3 objectives
  {
    "@type": "LearningObjective",
    "@id": id("LearningObjective", "distinguish-bias-types"),
    "label": "Distinguish Bias Types",
    "description": "Distinguish between training data bias and output bias in AI systems.",
    "bloomsLevel": "Analyze",
    "state": "Active",
    "generatedBy": id("LearningNeed", "conceptual-gap"),
    // The competency this objective realizes in a (fictional) state framework (ADR-0030).
    "externalRefs": [
      { "@type": "ExternalRef", "system": "CASE", "identifier": "https://case.example.edu/ims/case/v1p0/CFItems/ai-eth-2-1", "label": "AI-ETH.2.1 Identify sources of bias in AI systems" },
    ],
  },

  {
    "@type": "LearningObjective",
    "@id": id("LearningObjective", "evaluate-appropriate-use"),
    "label": "Evaluate Appropriate AI Use",
    "description": "Evaluate whether a given instructional design task is appropriate for AI assistance.",
    "bloomsLevel": "Evaluate",
    "state": "Active",
    "generatedBy": id("LearningNeed", "application-gap"),
  },

  // -------------------------------------------------------------------------
  // Prerequisite Records
  // -------------------------------------------------------------------------

  {
    "@type": "PrerequisiteRecord",
    "label": "Model training requires understanding AI approaches",
    "rationale": "Understanding the distinction between rule-based and ML systems is necessary context for explaining how training works — without it, the concept of 'learning from data' has no meaningful contrast.",
    "prerequisiteType": "Hard",
    "objective": id("LearningObjective", "describe-model-training"),
    "prerequisite": id("LearningObjective", "distinguish-ai-approaches"),
  },

  {
    "@type": "PrerequisiteRecord",
    "label": "Evaluating AI objectives requires understanding AI approaches",
    "rationale": "Designers cannot meaningfully evaluate AI output quality without understanding what kind of system produced it and what its constraints are.",
    "prerequisiteType": "Soft",
    "objective": id("LearningObjective", "evaluate-ai-objectives"),
    "prerequisite": id("LearningObjective", "distinguish-ai-approaches"),
  },

  {
    "@type": "PrerequisiteRecord",
    "label": "Writing prompts requires ability to evaluate output",
    "rationale": "Effective prompt construction requires knowing how to recognize good output — designers need evaluative criteria before they can iterate prompts toward instructionally sound results.",
    "prerequisiteType": "Hard",
    "objective": id("LearningObjective", "write-effective-prompts"),
    "prerequisite": id("LearningObjective", "evaluate-ai-objectives"),
  },

  {
    "@type": "PrerequisiteRecord",
    "label": "Distinguishing bias types requires understanding model training",
    "rationale": "Training data bias and output bias are only meaningful distinctions if the learner understands the training pipeline — without that foundation the two categories collapse into a single vague concept.",
    "prerequisiteType": "Hard",
    "objective": id("LearningObjective", "distinguish-bias-types"),
    "prerequisite": id("LearningObjective", "describe-model-training"),
  },

  // -------------------------------------------------------------------------
  // Modules
  // -------------------------------------------------------------------------

  {
    "@type": "Module",
    "@id": id("Module", "how-ai-works"),
    "label": "How AI Systems Work",
    "description": "Foundational concepts: the distinction between rule-based and machine learning systems, how models are trained, and core limitations.",
    "sequence": 1,
    "course": id("Course", "intro-ai-for-ids"),
  },

  {
    "@type": "Module",
    "@id": id("Module", "ai-in-learning-design"),
    "label": "AI in Learning Design",
    "description": "Applying AI tools to instructional design tasks: evaluating AI-generated content and writing effective prompts.",
    "sequence": 2,
    "course": id("Course", "intro-ai-for-ids"),
  },

  {
    "@type": "Module",
    "@id": id("Module", "risks-and-ethics"),
    "label": "Risks and Ethical Use",
    "description": "Understanding bias in AI systems and evaluating the appropriateness of AI assistance for specific instructional design tasks.",
    "sequence": 3,
    "course": id("Course", "intro-ai-for-ids"),
  },

  // -------------------------------------------------------------------------
  // Module Objectives
  // -------------------------------------------------------------------------

  // Module 1
  {
    "@type": "ModuleObjective",
    "role": "Primary",
    "sequence": 1,
    "module": id("Module", "how-ai-works"),
    "references": id("LearningObjective", "distinguish-ai-approaches"),
  },
  {
    "@type": "ModuleObjective",
    "@capture": "mo-how-ai-works-describe-model-training",
    "role": "Primary",
    "sequence": 2,
    "module": id("Module", "how-ai-works"),
    "references": id("LearningObjective", "describe-model-training"),
  },
  {
    "@type": "ModuleObjective",
    "role": "Primary",
    "sequence": 3,
    "module": id("Module", "how-ai-works"),
    "references": id("LearningObjective", "identify-ai-limitations"),
  },

  // Module 2
  {
    "@type": "ModuleObjective",
    "role": "Primary",
    "sequence": 1,
    "module": id("Module", "ai-in-learning-design"),
    "references": id("LearningObjective", "evaluate-ai-objectives"),
  },
  {
    "@type": "ModuleObjective",
    "role": "Primary",
    "sequence": 2,
    "module": id("Module", "ai-in-learning-design"),
    "references": id("LearningObjective", "write-effective-prompts"),
  },

  // Module 3
  {
    "@type": "ModuleObjective",
    "role": "Primary",
    "sequence": 1,
    "module": id("Module", "risks-and-ethics"),
    "references": id("LearningObjective", "distinguish-bias-types"),
  },
  {
    "@type": "ModuleObjective",
    "role": "Primary",
    "sequence": 2,
    "module": id("Module", "risks-and-ethics"),
    "references": id("LearningObjective", "evaluate-appropriate-use"),
  },

  // -------------------------------------------------------------------------
  // Assessments
  // -------------------------------------------------------------------------

  {
    "@type": "Assessment",
    "@id": id("Assessment", "mod1-assessment"),
    "label": "Module 1 Knowledge Check",
    "description": "Formative assessment covering AI system distinctions and core limitations.",
    "randomize": false,
    "passingScore": 0.7,
    "retakes": 2,
    "module": id("Module", "how-ai-works"),
  },

  {
    "@type": "Assessment",
    "@id": id("Assessment", "mod2-assessment"),
    "label": "Module 2 Application Check",
    "description": "Formative assessment covering evaluation of AI-generated objectives and prompt construction.",
    "randomize": false,
    "passingScore": 0.7,
    "retakes": 2,
    "module": id("Module", "ai-in-learning-design"),
  },

  {
    "@type": "Assessment",
    "@id": id("Assessment", "mod3-assessment"),
    "label": "Module 3 Capstone Assessment",
    "description": "Summative assessment covering bias identification, appropriate use evaluation, and prompt construction (item reuse from Module 2).",
    "randomize": true,
    "passingScore": 0.8,
    "retakes": 1,
    "module": id("Module", "risks-and-ethics"),
  },

  // -------------------------------------------------------------------------
  // Assessment Items
  // -------------------------------------------------------------------------

  {
    "@type": "AssessmentItem",
    "@id": id("AssessmentItem", "distinguish-ai-mc"),
    "label": "Rule-based vs. ML distinction",
    "stem": { "@type": "TextFragment", "fragmentId": "distinguish-ai-mc-stem", "text": "Which of the following best describes the difference between a rule-based system and a machine learning model?" },
    "options": [
      { "@type": "ItemOption", "fragmentId": "distinguish-ai-mc-opt-a", "text": "A rule-based system learns patterns from data; a machine learning model follows hand-written logic.", "isCorrect": false, "feedback": "This reverses the two — rule-based systems use explicit logic, not learned patterns.", "purpose": "Targets the common reversal of which paradigm learns from data." },
      { "@type": "ItemOption", "fragmentId": "distinguish-ai-mc-opt-b", "text": "A rule-based system follows explicit, hand-written logic; a machine learning model learns patterns from data.", "isCorrect": true },
      { "@type": "ItemOption", "fragmentId": "distinguish-ai-mc-opt-c", "text": "Both learn from data, but rule-based systems need less of it.", "isCorrect": false, "feedback": "Rule-based systems do not learn from data at all — their logic is hand-coded." },
      { "@type": "ItemOption", "fragmentId": "distinguish-ai-mc-opt-d", "text": "Machine learning models are always more accurate than rule-based systems.", "isCorrect": false, "feedback": "Accuracy depends on the task and data, not the paradigm itself." },
    ],
    "correctFeedback": { "@type": "TextFragment", "fragmentId": "distinguish-ai-mc-fb-correct", "text": "Right: a rule-based system runs logic a person wrote, while a machine learning model infers its logic from examples." },
    "incorrectFeedback": { "@type": "TextFragment", "fragmentId": "distinguish-ai-mc-fb-incorrect", "text": "Revisit the Module 1 reading on paradigms: the key difference is where the logic comes from." },
    "status": "Approved",
    "itemType": "MultipleChoice",
    "bloomsLevel": "Understand",
    "assesses": [id("LearningObjective", "distinguish-ai-approaches")],
  },

  {
    "@type": "AssessmentItem",
    "@id": id("AssessmentItem", "hallucination-mc"),
    "label": "AI hallucination definition",
    "stem": { "@type": "TextFragment", "fragmentId": "hallucination-mc-stem", "text": "What term describes an AI system confidently producing factually incorrect information?" },
    "options": [
      { "@type": "ItemOption", "fragmentId": "hallucination-mc-opt-a", "text": "Hallucination", "isCorrect": true },
      { "@type": "ItemOption", "fragmentId": "hallucination-mc-opt-b", "text": "Overfitting", "isCorrect": false, "feedback": "Overfitting describes a model that performs well on training data but poorly on new data." },
      { "@type": "ItemOption", "fragmentId": "hallucination-mc-opt-c", "text": "Bias", "isCorrect": false, "feedback": "Bias refers to systematic errors from flawed assumptions — distinct from confident fabrication." },
      { "@type": "ItemOption", "fragmentId": "hallucination-mc-opt-d", "text": "Underfitting", "isCorrect": false, "feedback": "Underfitting describes a model that fails to capture patterns in its training data." },
    ],
    "correctFeedback": { "@type": "TextFragment", "fragmentId": "hallucination-mc-fb-correct", "text": "Right: a hallucination is fluent, confident output that is not true, which is why AI-generated facts need checking." },
    "incorrectFeedback": { "@type": "TextFragment", "fragmentId": "hallucination-mc-fb-incorrect", "text": "Revisit the Module 1 reading on limitations: look for the term for output that sounds sure of itself but is wrong." },
    "status": "Draft",
    "itemType": "MultipleChoice",
    "bloomsLevel": "Remember",
    "assesses": [id("LearningObjective", "identify-ai-limitations")],
  },

  {
    "@type": "AssessmentItem",
    "@id": id("AssessmentItem", "evaluate-objective-mc"),
    "label": "Identifying an unmeasurable objective",
    "stem": { "@type": "TextFragment", "fragmentId": "evaluate-objective-mc-stem", "text": "An AI tool generates this objective: 'Learners will understand AI.' Which criterion does it most clearly violate?" },
    "options": [
      { "@type": "ItemOption", "fragmentId": "evaluate-objective-mc-opt-a", "text": "It is not measurable: no observable behaviour is named.", "isCorrect": true },
      { "@type": "ItemOption", "fragmentId": "evaluate-objective-mc-opt-b", "text": "Its Bloom level is too low for a professional audience.", "isCorrect": false, "feedback": "'Understand' is a mid-level Bloom's verb — the problem is that it is not measurable, not that the level is wrong.", "purpose": "Targets confusing Bloom level with measurability." },
      { "@type": "ItemOption", "fragmentId": "evaluate-objective-mc-opt-c", "text": "Its scope is too broad to cover in one course.", "isCorrect": false, "feedback": "The objective covers only one concept (AI) — scope is not the primary issue here." },
      { "@type": "ItemOption", "fragmentId": "evaluate-objective-mc-opt-d", "text": "It states no conditions under which the behaviour is performed.", "isCorrect": false, "feedback": "Missing conditions are a concern, but the more fundamental problem is the unmeasurable verb." },
    ],
    "correctFeedback": { "@type": "TextFragment", "fragmentId": "evaluate-objective-mc-fb-correct", "text": "Right: 'understand' names nothing a learner does that you could observe, so no assessment can show it was met." },
    "incorrectFeedback": { "@type": "TextFragment", "fragmentId": "evaluate-objective-mc-fb-incorrect", "text": "Revisit the Module 2 reading on writing objectives: ask first whether you could see a learner meet this one." },
    "status": "Approved",
    "itemType": "MultipleChoice",
    "bloomsLevel": "Apply",
    "assesses": [id("LearningObjective", "evaluate-ai-objectives")],
  },

  {
    "@type": "AssessmentItem",
    "@id": id("AssessmentItem", "effective-prompt-mc"),
    "label": "Identifying an effective prompt",
    "stem": { "@type": "TextFragment", "fragmentId": "effective-prompt-mc-stem", "text": "Which prompt is most likely to produce a measurable learning objective from an AI tool?" },
    "options": [
      { "@type": "ItemOption", "fragmentId": "effective-prompt-mc-opt-a", "text": "\"Write a learning objective about machine learning.\"", "isCorrect": false, "feedback": "This prompt specifies a topic but provides no cognitive level, audience, or context for the AI to work with." },
      { "@type": "ItemOption", "fragmentId": "effective-prompt-mc-opt-b", "text": "\"Write a learning objective for a corporate training course.\"", "isCorrect": false, "feedback": "Naming a course type adds some context but still leaves cognitive level and audience unspecified." },
      { "@type": "ItemOption", "fragmentId": "effective-prompt-mc-opt-c", "text": "\"Write a measurable learning objective at the Apply level for instructional designers new to machine learning, using an observable verb.\"", "isCorrect": true },
      { "@type": "ItemOption", "fragmentId": "effective-prompt-mc-opt-d", "text": "\"Write a document.\"", "isCorrect": false, "feedback": "This provides no constraints — the AI has nothing to work with beyond the document type." },
    ],
    "correctFeedback": { "@type": "TextFragment", "fragmentId": "effective-prompt-mc-fb-correct", "text": "Right: naming the level, the audience and an observable verb gives the AI what a measurable objective needs." },
    "incorrectFeedback": { "@type": "TextFragment", "fragmentId": "effective-prompt-mc-fb-incorrect", "text": "Revisit the Module 2 reading on prompting: compare what each prompt tells the AI about the objective it should produce." },
    "status": "Approved",
    "itemType": "MultipleChoice",
    "bloomsLevel": "Apply",
    "assesses": [id("LearningObjective", "write-effective-prompts")],
  },

  // The second Approved item for Write Effective Prompts: with it, the Module 2
  // declaration reads FullyAssessed (two to four distinct items, ADR-0029).
  {
    "@type": "AssessmentItem",
    "@id": id("AssessmentItem", "revise-prompt-mc"),
    "label": "Revising a weak prompt",
    "stem": { "@type": "TextFragment", "fragmentId": "revise-prompt-mc-stem", "text": "A designer's prompt, \"Write quiz questions about prompt engineering,\" returns trivia-style recall questions. Which revision most directly addresses the problem?" },
    "options": [
      { "@type": "ItemOption", "fragmentId": "revise-prompt-mc-opt-a", "text": "Add \"Make them good questions.\"", "isCorrect": false, "feedback": "A vague request for quality gives the AI no criteria to act on." },
      { "@type": "ItemOption", "fragmentId": "revise-prompt-mc-opt-b", "text": "Name the Bloom level, the audience and the objective each question should assess.", "isCorrect": true },
      { "@type": "ItemOption", "fragmentId": "revise-prompt-mc-opt-c", "text": "Ask for more questions so the best ones can be chosen.", "isCorrect": false, "feedback": "More output of the same kind does not change the cognitive level of the questions.", "purpose": "Targets treating prompt quality as a volume problem." },
      { "@type": "ItemOption", "fragmentId": "revise-prompt-mc-opt-d", "text": "Shorten the prompt so the AI is less likely to misread it.", "isCorrect": false, "feedback": "Brevity removes context; the original prompt already lacks the constraints that matter." },
    ],
    "correctFeedback": { "@type": "TextFragment", "fragmentId": "revise-prompt-mc-fb-correct", "text": "Right: the prompt never asked for more than recall; naming the level, the audience and the objective does." },
    "incorrectFeedback": { "@type": "TextFragment", "fragmentId": "revise-prompt-mc-fb-incorrect", "text": "Revisit the Module 2 reading on prompting: the questions came back at the wrong level, so look for the change that names one." },
    "status": "Approved",
    "itemType": "MultipleChoice",
    "bloomsLevel": "Apply",
    "assesses": [id("LearningObjective", "write-effective-prompts")],
  },

  // Drafted for the training-loop activity before anyone aligned it, and used
  // there formatively (below). It assesses nothing yet, so it counts toward no
  // coverage and the alignment read lists it under itemsWithoutObjective
  // (ADR-0060), beside Describe Model Training, the Uncovered objective it
  // will probably serve.
  {
    "@type": "AssessmentItem",
    "@id": id("AssessmentItem", "training-loop-mc"),
    "label": "The step after a prediction",
    "stem": { "@type": "TextFragment", "fragmentId": "training-loop-mc-stem", "text": "During training, what happens immediately after a model makes a prediction on a training example?" },
    "options": [
      { "@type": "ItemOption", "fragmentId": "training-loop-mc-opt-a", "text": "The prediction is compared with the correct answer to measure the error.", "isCorrect": true },
      { "@type": "ItemOption", "fragmentId": "training-loop-mc-opt-b", "text": "A designer writes a new rule to handle that example.", "isCorrect": false, "feedback": "That describes building a rule-based system, not training a model.", "purpose": "Targets carrying the rule-based picture into training." },
      { "@type": "ItemOption", "fragmentId": "training-loop-mc-opt-c", "text": "The model is released to learners.", "isCorrect": false, "feedback": "Deployment comes after training ends, not between its steps." },
      { "@type": "ItemOption", "fragmentId": "training-loop-mc-opt-d", "text": "The training example is removed from the data set.", "isCorrect": false, "feedback": "Examples are used again across many passes; nothing is removed after one prediction." },
    ],
    "correctFeedback": { "@type": "TextFragment", "fragmentId": "training-loop-mc-fb-correct", "text": "Right: measuring the error is what lets the model adjust, and the loop repeats for every example." },
    "incorrectFeedback": { "@type": "TextFragment", "fragmentId": "training-loop-mc-fb-incorrect", "text": "Revisit the training-loop activity: think about how a model could find out that a prediction was wrong." },
    "status": "Draft",
    "itemType": "MultipleChoice",
    "bloomsLevel": "Understand",
  },

  {
    "@type": "AssessmentItem",
    "@id": id("AssessmentItem", "bias-type-mc"),
    "label": "Identifying training data bias",
    "stem": { "@type": "TextFragment", "fragmentId": "bias-type-mc-stem", "text": "A facial recognition system trained primarily on images of light-skinned faces performs poorly on darker-skinned faces. What type of bias does this best illustrate?" },
    "options": [
      { "@type": "ItemOption", "fragmentId": "bias-type-mc-opt-a", "text": "Training data bias", "isCorrect": true },
      { "@type": "ItemOption", "fragmentId": "bias-type-mc-opt-b", "text": "Output bias", "isCorrect": false, "feedback": "Output bias refers to systematic skew in what the model produces, not in what it was trained on." },
      { "@type": "ItemOption", "fragmentId": "bias-type-mc-opt-c", "text": "Confirmation bias", "isCorrect": false, "feedback": "Confirmation bias is a human cognitive pattern — not an AI system characteristic." },
      { "@type": "ItemOption", "fragmentId": "bias-type-mc-opt-d", "text": "Automation bias", "isCorrect": false, "feedback": "Automation bias describes human over-reliance on automated systems — not a property of the system itself." },
    ],
    "correctFeedback": { "@type": "TextFragment", "fragmentId": "bias-type-mc-fb-correct", "text": "Right: the system learned from faces that underrepresented darker skin, so the skew began in its training data." },
    "incorrectFeedback": { "@type": "TextFragment", "fragmentId": "bias-type-mc-fb-incorrect", "text": "Revisit the Module 3 reading on bias: ask whether the problem lies in the system's data, its output, or the people using it." },
    "status": "Approved",
    "itemType": "MultipleChoice",
    "bloomsLevel": "Analyze",
    "assesses": [id("LearningObjective", "distinguish-bias-types")],
  },

  {
    "@type": "AssessmentItem",
    "@id": id("AssessmentItem", "appropriate-use-mc"),
    "label": "Evaluating appropriate AI use in sensitive content",
    "stem": { "@type": "TextFragment", "fragmentId": "appropriate-use-mc-stem", "text": "An instructional designer is developing a sensitive course on workplace harassment. Which task is LEAST appropriate for AI assistance?" },
    "options": [
      { "@type": "ItemOption", "fragmentId": "appropriate-use-mc-opt-a", "text": "Drafting the module outline", "isCorrect": false, "feedback": "Generating a structural outline is a low-risk task with no sensitive content generation required." },
      { "@type": "ItemOption", "fragmentId": "appropriate-use-mc-opt-b", "text": "Suggesting background reading", "isCorrect": false, "feedback": "Source suggestions are low-stakes and easily reviewed — appropriate for AI assistance." },
      { "@type": "ItemOption", "fragmentId": "appropriate-use-mc-opt-c", "text": "Generating realistic harassment scenarios for the case studies", "isCorrect": true },
      { "@type": "ItemOption", "fragmentId": "appropriate-use-mc-opt-d", "text": "Formatting the final handout", "isCorrect": false, "feedback": "Formatting is a mechanical task with no content sensitivity — well-suited for AI assistance." },
    ],
    "correctFeedback": { "@type": "TextFragment", "fragmentId": "appropriate-use-mc-fb-correct", "text": "Right: realistic harassment scenarios carry the most risk of harm and need a person's judgment throughout; the other tasks are low-stakes and easy to check." },
    "incorrectFeedback": { "@type": "TextFragment", "fragmentId": "appropriate-use-mc-fb-incorrect", "text": "Revisit the Module 3 reading on appropriate use: weigh which task's output would be hardest to review safely." },
    "status": "InReview",
    "itemType": "MultipleChoice",
    "bloomsLevel": "Evaluate",
    "assesses": [id("LearningObjective", "evaluate-appropriate-use")],
  },

  // -------------------------------------------------------------------------
  // Item Instances
  // -------------------------------------------------------------------------

  // Module 1 assessment
  { "@type": "ItemInstance", "sequence": 1, "pointValue": 1, "randomize": true, "status": "Approved", "assessment": id("Assessment", "mod1-assessment"), "implements": id("AssessmentItem", "distinguish-ai-mc") },
  { "@type": "ItemInstance", "sequence": 2, "pointValue": 1, "randomize": true, "status": "Draft", "assessment": id("Assessment", "mod1-assessment"), "implements": id("AssessmentItem", "hallucination-mc") },

  // Module 2 assessment
  { "@type": "ItemInstance", "sequence": 1, "pointValue": 2, "randomize": true, "status": "Approved", "assessment": id("Assessment", "mod2-assessment"), "implements": id("AssessmentItem", "evaluate-objective-mc") },
  { "@type": "ItemInstance", "sequence": 2, "pointValue": 2, "randomize": true, "status": "Approved", "assessment": id("Assessment", "mod2-assessment"), "implements": id("AssessmentItem", "effective-prompt-mc") },
  { "@type": "ItemInstance", "sequence": 3, "pointValue": 2, "randomize": true, "status": "Approved", "assessment": id("Assessment", "mod2-assessment"), "implements": id("AssessmentItem", "revise-prompt-mc") },

  // Module 3 capstone — note item 4 (effective-prompt-mc) reused here
  { "@type": "ItemInstance", "sequence": 1, "pointValue": 2, "randomize": true, "status": "Approved", "assessment": id("Assessment", "mod3-assessment"), "implements": id("AssessmentItem", "bias-type-mc") },
  { "@type": "ItemInstance", "sequence": 2, "pointValue": 3, "randomize": true, "status": "InReview", "assessment": id("Assessment", "mod3-assessment"), "implements": id("AssessmentItem", "appropriate-use-mc") },
  { "@type": "ItemInstance", "sequence": 3, "pointValue": 2, "randomize": true, "status": "Approved", "assessment": id("Assessment", "mod3-assessment"), "implements": id("AssessmentItem", "effective-prompt-mc") },

  // -------------------------------------------------------------------------
  // Module 1 activities
  // -------------------------------------------------------------------------

  // A practice activity and a lesson of two, in one sequence space for the
  // module (ADR-0005: ModuleActivityLink and ModuleLessonLink share it).
  // A lesson holds activities only (constraint 6). The lesson is the
  // training-loop activity the note on Describe Model Training waits for.
  {
    "@type": "LearningActivity",
    "@id": id("LearningActivity", "sort-ai-systems"),
    "label": "Sort the systems",
    "description": "Learners sort eight described tools into rule-based systems and machine learning models, then compare their sorting with a short explanation of each.",
    "activityType": "Practice",
    "targets": [id("LearningObjective", "distinguish-ai-approaches")],
  },
  {
    "@type": "Lesson",
    "@id": id("Lesson", "how-a-model-learns"),
    "label": "How a model learns",
    "description": "The training loop in two steps: watch one model learn, then trace a single training step by hand.",
  },
  {
    "@type": "LearningActivity",
    "@id": id("LearningActivity", "training-loop-video"),
    "label": "Watch a model learn",
    "description": "A four-minute video of a small classifier improving over successive passes through its training data.",
    "activityType": "Video",
    "targets": [id("LearningObjective", "describe-model-training")],
  },
  {
    "@type": "LearningActivity",
    "@id": id("LearningActivity", "training-loop-worked-example"),
    "label": "Trace one training step",
    "description": "A worked example that follows one training example through prediction, error and adjustment.",
    "activityType": "WorkedExample",
    "targets": [id("LearningObjective", "describe-model-training")],
  },
  { "@type": "ModuleActivityLink", "sequence": 1, "module": id("Module", "how-ai-works"), "activity": id("LearningActivity", "sort-ai-systems") },
  { "@type": "ModuleLessonLink", "sequence": 2, "module": id("Module", "how-ai-works"), "lesson": id("Lesson", "how-a-model-learns") },
  { "@type": "LessonActivityLink", "sequence": 1, "lesson": id("Lesson", "how-a-model-learns"), "activity": id("LearningActivity", "training-loop-video") },
  { "@type": "LessonActivityLink", "sequence": 2, "lesson": id("Lesson", "how-a-model-learns"), "activity": id("LearningActivity", "training-loop-worked-example") },
  // The Draft item as a check inside the worked example (ADR-0061): formative
  // use carries no points and no clearance, and counts toward no coverage.
  { "@type": "ActivityItemLink", "sequence": 1, "activity": id("LearningActivity", "training-loop-worked-example"), "item": id("AssessmentItem", "training-loop-mc") },

  // -------------------------------------------------------------------------
  // Design Note
  // -------------------------------------------------------------------------

  {
    "@type": "DesignNote",
    "@id": id("DesignNote", "item6-authoring-rationale"),
    "label": "Rationale for human-authored harassment scenarios",
    "description": "Design note on assessment item: Evaluating appropriate AI use in sensitive content.",
    "rationale": "Unable to find literature on prompting AI to generate descriptions of inappropriate behavior. Scenarios authored manually to ensure accuracy, sensitivity, and instructional appropriateness.",
    "category": "AssessmentStrategyChoice",
    "subject": [id("AssessmentItem", "appropriate-use-mc")],
  },

  // A note on a relationship, not an artifact: why this objective is declared with no item yet (ADR-0017).
  // The subject is the ModuleObjective captured above; @ref resolves to the id the store mints for it.
  {
    "@type": "DesignNote",
    "@id": id("DesignNote", "model-training-declared-unassessed"),
    "label": "Model training declared Primary ahead of its assessment",
    "description": "Design note on the module declaration of 'Describe Model Training' in How AI Systems Work.",
    "rationale": "Declared Primary now so the gap is visible in coverage. The item will be authored after the training-loop activity is scoped; writing it first risked assessing the wrong representation.",
    "category": "SequencingDecision",
    "subject": [{ "@ref": "mo-how-ai-works-describe-model-training" }],
  },

  // -------------------------------------------------------------------------
  // Design Finding
  // -------------------------------------------------------------------------

  // Why hallucination-mc is still Draft: a reviewer flagged the stem (ADR-0020).
  {
    "@type": "DesignFinding",
    "@id": id("DesignFinding", "hallucination-stem-cues-answer"),
    "label": "Stem may cue the correct option",
    "description": "Expert-review finding on assessment item: AI hallucination definition.",
    "finding": "The stem's phrase 'confidently producing factually incorrect information' is close to the textbook definition the correct option restates, so the item may test recognition of wording rather than the concept.",
    "subject": [id("AssessmentItem", "hallucination-mc")],
    "regarding": id("LearningObjective", "identify-ai-limitations"),
    "confidence": "Medium",
    "status": "Open",
    "createdBy": id("User", "demo-reviewer"),
  },

  // -------------------------------------------------------------------------
  // Grants (ADR-0068 decision 6)
  // -------------------------------------------------------------------------

  // The instance's first administrator comes from outside the API, here from
  // the seed. Hash-keyed over (user, role, branch): the store mints the ids,
  // and an absent branch means every branch.
  {
    "@type": "Grant",
    "user": id("User", "demo-designer"),
    "role": "Administrator",
    "status": "Active",
    "rationale": "The instance's first administrator, from the seed.",
  },
  {
    "@type": "Grant",
    "user": id("User", "demo-designer"),
    "role": "Maintainer",
    "status": "Active",
    "rationale": "Maintains every branch, so the demonstration needs no further grants.",
  },

  // A new instance has no branch older than ownership, so it starts with the
  // migration window closed (ADR-0090 decision 5). Hash-keyed over rule.
  {
    "@type": "InstanceRule",
    "rule": "BranchesNeedOwners",
    "rationale": "A new instance: every branch made through the API has an owner.",
  },

];

// The reviewer affirmed the key of the bias item (ADR-0028). It is written in a
// second commit because asOf names the commit the verdict is about, and a
// commit cannot name itself. Hash-keyed: the store mints the id from subject,
// fragmentId, claimRef and attestedBy, so the seed supplies none. The API
// fills attestedBy and asOf; the seed writes the store directly and sets both.
const attestation = (asOf) => ({
  "@type": "Attestation",
  "subject": id("AssessmentItem", "bias-type-mc"),
  "fragmentId": "bias-type-mc-opt-a",
  "claimRef": "seed:key-is-correct",
  "claimText": "Training data bias is the only correct answer to this stem.",
  "verdict": "Affirmed",
  "reason": "The scenario describes an unrepresentative training set; the distractors name output or human biases.",
  "asOf": asOf,
  "attestedBy": id("User", "demo-reviewer"),
});

// One administration of the Module 3 capstone (ADR-0063): the dataset names the
// assessment that produced it and the LMS activity it was exported from; its
// metrics derive from it. asOf names the seed commit, the state the cohort met,
// so coverage read at ref=<asOf> is "adequate when". Written in a third commit
// for the same reason as the attestation. Narrative 1 starts from the bias
// item's difficulty: approved and attested, yet only 38% of the pilot got it.
const outcomes = (asOf) => [
  {
    "@type": "LearningDataset",
    "@id": id("LearningDataset", "mod3-spring-pilot"),
    "label": "Module 3 capstone, spring 2026 pilot",
    "description": "Results of the Module 3 Capstone Assessment administered to the spring 2026 pilot cohort of 24 learners, exported from the LMS item analysis.",
    "cohort": "Spring 2026 pilot",
    "administrationDate": "2026-05-14",
    "producedBy": id("Assessment", "mod3-assessment"),
    "externalRefs": [
      { "@type": "ExternalRef", "system": "xAPI", "identifier": "https://lms.example.edu/xapi/activities/mod3-capstone", "label": "LMS activity" },
    ],
    "asOf": asOf,
  },
  {
    "@type": "LearningMetric",
    "@id": id("LearningMetric", "mod3-bias-type-difficulty"),
    "label": "Item difficulty: bias type item, spring pilot",
    "description": "Proportion of the pilot cohort answering the bias-type item correctly.",
    "collectedAt": "2026-05-15T09:00:00Z",
    "source": "LMS item analysis export",
    "value": 0.38,
    "unit": "proportion correct",
    "derivedFrom": id("LearningDataset", "mod3-spring-pilot"),
    "subject": id("AssessmentItem", "bias-type-mc"),
    "asOf": asOf,
  },
  {
    "@type": "LearningMetric",
    "@id": id("LearningMetric", "mod3-effective-prompt-difficulty"),
    "label": "Item difficulty: effective prompt item, spring pilot",
    "description": "Proportion of the pilot cohort answering the effective-prompt item correctly.",
    "collectedAt": "2026-05-15T09:00:00Z",
    "source": "LMS item analysis export",
    "value": 0.83,
    "unit": "proportion correct",
    "derivedFrom": id("LearningDataset", "mod3-spring-pilot"),
    "subject": id("AssessmentItem", "effective-prompt-mc"),
    "asOf": asOf,
  },
  {
    "@type": "LearningMetric",
    "@id": id("LearningMetric", "mod3-mean-score"),
    "label": "Mean score, Module 3 capstone, spring pilot",
    "description": "Mean proportion of available points earned by the pilot cohort; about the cohort as a whole, so it names no subject.",
    "collectedAt": "2026-05-15T09:00:00Z",
    "source": "LMS gradebook export",
    "value": 0.71,
    "unit": "proportion of points",
    "derivedFrom": id("LearningDataset", "mod3-spring-pilot"),
    "asOf": asOf,
  },
];

// The designer's response to the pilot (ADR-0020): the bias item is approved
// and attested, yet 38% of the cohort answered it, and it is the only item in
// the capstone for its objective, so the results cannot tell a gap in learning
// from a flaw in the item. Raised in a fourth commit, asOf naming the results
// commit it judged; the metric is its evidence.
const PILOT_FINDING = {
  "@type": "DesignFinding",
  "@id": id("DesignFinding", "bias-objective-rests-on-one-item"),
  "label": "One item carries the bias objective",
  "description": "Design finding on the Module 3 capstone after the spring 2026 pilot.",
  "finding": "Only 38% of the spring pilot answered the bias item correctly, and it is the capstone's only item for Distinguish Bias Types, so the result cannot separate learners who had not met the objective from an item that measures it poorly.",
  "subject": [id("AssessmentItem", "bias-type-mc")],
  "regarding": id("LearningObjective", "distinguish-bias-types"),
  "evidence": [id("LearningMetric", "mod3-bias-type-difficulty")],
  "confidence": "Medium",
};
const finding = (asOf) => ({ ...PILOT_FINDING, "status": "Open", "asOf": asOf });

// The revision, in a fifth commit: a second item for the objective, asking the
// distinction from the output side, placed in the capstone after the pilot, and
// the finding marked Addressed. Coverage of Distinguish Bias Types reads
// PartiallyAssessed at the pilot's asOf and FullyAssessed now, which is the
// Walkthrough's "adequate when?" (ADR-0057).
const revision = (asOf) => [
  {
    "@type": "AssessmentItem",
    "@id": id("AssessmentItem", "output-bias-mc"),
    "label": "Telling output bias from training data bias",
    "stem": { "@type": "TextFragment", "fragmentId": "output-bias-mc-stem", "text": "An instructional designer audits an AI writing tool before adopting it. Which observation is evidence of output bias, as distinct from training data bias?" },
    "options": [
      { "@type": "ItemOption", "fragmentId": "output-bias-mc-opt-a", "text": "Across 200 generated case studies, managers are written as men four times as often as women", "isCorrect": true },
      { "@type": "ItemOption", "fragmentId": "output-bias-mc-opt-b", "text": "The vendor reports that 90% of the tool's training texts come from North American sources", "isCorrect": false, "feedback": "This describes what the model was trained on, not a measured skew in what it produces." },
      { "@type": "ItemOption", "fragmentId": "output-bias-mc-opt-c", "text": "The designer expected formal language and noticed each time the tool used it", "isCorrect": false, "feedback": "Noticing what you expected to find is confirmation bias, a pattern in the reviewer rather than the tool." },
      { "@type": "ItemOption", "fragmentId": "output-bias-mc-opt-d", "text": "Reviewers accept the tool's case studies without reading them closely", "isCorrect": false, "feedback": "Over-reliance on the tool is automation bias, a pattern in the people using it." },
    ],
    "correctFeedback": { "@type": "TextFragment", "fragmentId": "output-bias-mc-fb-correct", "text": "Right: only the count of managers in the case studies measures what the tool produces; the other options describe its data or its users." },
    "incorrectFeedback": { "@type": "TextFragment", "fragmentId": "output-bias-mc-fb-incorrect", "text": "Revisit the Module 3 reading on bias: separate what a tool was trained on, what it produces, and how people respond to it." },
    "status": "Approved",
    "itemType": "MultipleChoice",
    "bloomsLevel": "Analyze",
    "assesses": [id("LearningObjective", "distinguish-bias-types")],
  },
  { "@type": "ItemInstance", "sequence": 4, "pointValue": 2, "randomize": true, "status": "Approved", "assessment": id("Assessment", "mod3-assessment"), "implements": id("AssessmentItem", "output-bias-mc") },
  {
    ...finding(asOf),
    "status": "Addressed",
    "resolutionRationale": "Added a second item for the objective that asks the distinction from the output side, so a learner who has the concept answers both; the capstone now carries two items for Distinguish Bias Types, and the next cohort's difficulties for the two can be compared.",
  },
];

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  const client = new WOQLClient(TERMINUS_URL, {
    user: TERMINUS_USER,
    key:  TERMINUS_PASS,
    organization: "admin",
  });
  client.db(TERMINUS_DB);

  console.log(`Seeding "${TERMINUS_DB}" at ${TERMINUS_URL}`);
  console.log(`  → ${documents.length} documents to insert\n`);


  // full_replace on the instance graph deletes every existing instance document
  // and inserts the seed in one transaction, so re-runs are clean and idempotent.
  // The commit message is addDocument's fourth positional argument; the client has
  // no commit_info parameter (an earlier version passed one, which was ignored, and
  // the string "replace" became the commit message).
  console.log("Replacing instance data with the seed...");
  await client.addDocument(
    authored(documents),
    { full_replace: true },
    null,
    "Seed demo data: Introduction to AI for Instructional Designers",
  );

  // The head a later commit's asOf names: the commit just written.
  const auth = "Basic " + Buffer.from(`${TERMINUS_USER}:${TERMINUS_PASS}`).toString("base64");
  const head = async () => {
    const log = await fetch(`${TERMINUS_URL}/api/log/admin/${TERMINUS_DB}?count=1`, { headers: { Authorization: auth } });
    const commit = (await log.json())?.[0]?.identifier;
    if (!commit) throw new Error("could not read the head commit from /api/log");
    return commit;
  };
  const seedCommit = await head();
  console.log("Recording the seed attestation...");
  await client.addDocument(
    [attestation(seedCommit)],
    {},
    null,
    "Seed demo data: an expert affirms the key of the bias item",
  );
  console.log("Recording the spring pilot results...");
  await client.addDocument(
    authored(outcomes(seedCommit)),
    {},
    null,
    "Seed demo data: results of the Module 3 capstone, spring 2026 pilot cohort",
  );
  const resultsCommit = await head();
  console.log("Raising the pilot finding...");
  await client.addDocument(
    authored([finding(resultsCommit)]),
    {},
    null,
    "Seed demo data: the pilot shows the bias objective rests on one item",
  );
  // A replace of the finding beside two inserts: create=true writes both kinds.
  console.log("Revising the capstone...");
  await client.updateDocument(
    authored(revision(resultsCommit)),
    {},
    null,
    "Seed demo data: a second bias item in the capstone, addressing the pilot finding",
    "",
    false,
    false,
    true,
  );

  console.log(`  → Done.\n`);
  console.log(`GraphQL endpoint: ${TERMINUS_URL}/api/graphql/admin/${TERMINUS_DB}`);
}

main().catch(err => {
  console.error("\nError:", err.message || err);
  if (err.data) console.error("Details:", JSON.stringify(err.data, null, 2));
  process.exit(1);
});
