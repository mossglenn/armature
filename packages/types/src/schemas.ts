// GENERATED — do not edit manually
// Source:      schema/schema.json
// Regenerate:  npm run generate:types  (from armature/app/)
// Check drift: npm run check:types
//
// Zod request schemas for the generic write routes (ADR-0054 decision 4,
// Phase 3). Shape only: cross-document rules live in the invariants engine.

import { z } from 'zod';
import { VALID_BloomsLevel, VALID_ObjectiveState, VALID_ItemType, VALID_ItemStatus, VALID_EvidenceMethod, VALID_ObjectiveRole, VALID_ActivityType, VALID_PrerequisiteType, VALID_ConfidenceLevel, VALID_NeedPriority, VALID_DesignNoteCategory, VALID_FindingStatus, VALID_AttestationVerdict, VALID_GrantRole, VALID_GrantStatus, VALID_InstanceRuleName, VALID_CheckLevel, VALID_WorkspaceStatus, VALID_MergeRequestStatus, VALID_ExternalSystem, VALID_AttachmentStore } from './types';

/**
 * A reference to another document: its id, or { "@ref": "<capture>" } naming a
 * document captured earlier in the same batch with "@capture" (platform check X2).
 */
export const ReferenceSchema = z.union([z.string().min(1), z.strictObject({ '@ref': z.string().min(1) })]);

/**
 * A sys:JSON value: any JSON but a top-level null, which the store refuses for a
 * required field (platform check AP2c). A nested null is kept as sent (AP2).
 */
export const JsonValueSchema = z.union([z.string(), z.number(), z.boolean(), z.array(z.json()), z.record(z.string(), z.json())]);

// ── Subdocuments (inline; @type required, nested @id ignored) ─────────────────

export const ExternalRefSchema = z.strictObject({
  '@id': z.string().optional(),
  '@type': z.literal('ExternalRef'),
  system: z.enum(VALID_ExternalSystem),
  identifier: z.string().min(1).max(10_000),
  label: z.string().min(1).max(10_000).optional(),
});

export const AttachmentSchema = z.strictObject({
  '@id': z.string().optional(),
  '@type': z.literal('Attachment'),
  store: z.enum(VALID_AttachmentStore),
  storeUri: z.string().min(1).max(10_000),
  container: z.string().min(1).max(10_000).optional(),
  revision: z.string().min(1).max(10_000).optional(),
  path: z.string().min(1).max(10_000).optional(),
  contentHash: z.string().min(1).max(10_000),
  hashAlgorithm: z.string().min(1).max(10_000),
  mediaType: z.string().min(1).max(10_000).optional(),
  byteSize: z.number().int().optional(),
  role: z.string().min(1).max(10_000).optional(),
  label: z.string().min(1).max(10_000).optional(),
});

export const TextFragmentSchema = z.strictObject({
  '@id': z.string().optional(),
  '@type': z.literal('TextFragment'),
  fragmentId: z.string().min(1).max(10_000),
  text: z.string().min(1).max(10_000).optional(),
  attachments: z.array(AttachmentSchema).optional(),
});

export const ItemOptionSchema = z.strictObject({
  '@id': z.string().optional(),
  '@type': z.literal('ItemOption'),
  fragmentId: z.string().min(1).max(10_000),
  text: z.string().min(1).max(10_000).optional(),
  attachments: z.array(AttachmentSchema).optional(),
  isCorrect: z.boolean(),
  feedback: z.string().min(1).max(10_000).optional(),
  purpose: z.string().min(1).max(10_000).optional(),
});

/** @abstract: any concrete Fragment */
export const FragmentSchema = z.discriminatedUnion('@type', [TextFragmentSchema, ItemOptionSchema]);

// ── Documents (concrete classes; the route fills @id and @type) ───────────────

export const UserSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('User').optional(),
  '@capture': z.string().min(1).optional(),
  displayName: z.string().min(1).max(10_000),
  externalId: z.string().min(1).max(10_000),
  email: z.string().min(1).max(10_000).optional(),
  institution: z.string().min(1).max(10_000).optional(),
  issuer: z.string().min(1).max(10_000).optional(),
});

export const GrantSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('Grant').optional(),
  '@capture': z.string().min(1).optional(),
  user: ReferenceSchema,
  role: z.enum(VALID_GrantRole),
  branch: z.string().min(1).max(10_000).optional(),
  status: z.enum(VALID_GrantStatus),
  rationale: z.string().min(1).max(10_000).optional(),
  relayedUsers: z.array(ReferenceSchema).optional(),
  expires: z.iso.datetime().optional(),
});

export const InstanceRuleSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('InstanceRule').optional(),
  '@capture': z.string().min(1).optional(),
  rule: z.enum(VALID_InstanceRuleName),
  rationale: z.string().min(1).max(10_000),
});

export const RegistrationEndSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('RegistrationEnd').optional(),
  '@capture': z.string().min(1).optional(),
  user: ReferenceSchema,
  status: z.enum(VALID_GrantStatus),
});

export const CheckRequirementSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('CheckRequirement').optional(),
  '@capture': z.string().min(1).optional(),
  check: z.string().min(1).max(10_000),
  branch: z.string().min(1).max(10_000).optional(),
  fromPrefix: z.string().min(1).max(10_000).optional(),
  reporter: ReferenceSchema,
  level: z.enum(VALID_CheckLevel),
  locked: z.boolean(),
  params: JsonValueSchema,
  status: z.enum(VALID_GrantStatus),
  rationale: z.string().min(1).max(10_000).optional(),
});

export const WorkspaceSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('Workspace').optional(),
  '@capture': z.string().min(1).optional(),
  branch: z.string().min(1).max(10_000),
  owner: ReferenceSchema,
  parent: z.string().min(1).max(10_000),
  link: z.string().min(1).max(10_000).optional(),
  linkedAt: z.iso.datetime().optional(),
  linkLabel: z.string().min(1).max(10_000).optional(),
  status: z.enum(VALID_WorkspaceStatus),
});

export const MergeRequestSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('MergeRequest').optional(),
  '@capture': z.string().min(1).optional(),
  source: z.string().min(1).max(10_000),
  target: z.string().min(1).max(10_000),
  openedBy: ReferenceSchema,
  message: z.string().min(1).max(10_000),
  status: z.enum(VALID_MergeRequestStatus),
  decidedBy: ReferenceSchema.optional(),
  decidedAt: z.iso.datetime().optional(),
  mergeCommit: z.string().min(1).max(10_000).optional(),
});

export const LearningMetricSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('LearningMetric').optional(),
  '@capture': z.string().min(1).optional(),
  label: z.string().min(1).max(10_000),
  description: z.string().min(1).max(10_000).optional(),
  createdBy: ReferenceSchema.optional(),
  externalRefs: z.array(ExternalRefSchema).optional(),
  attachments: z.array(AttachmentSchema).optional(),
  collectedAt: z.iso.datetime(),
  source: z.string().min(1).max(10_000),
  value: z.number(),
  unit: z.string().min(1).max(10_000),
  derivedFrom: ReferenceSchema.optional(),
  asOf: z.string().min(1).max(10_000).optional(),
  subject: ReferenceSchema.optional(),
});

export const DescriptiveEvidenceSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('DescriptiveEvidence').optional(),
  '@capture': z.string().min(1).optional(),
  label: z.string().min(1).max(10_000),
  description: z.string().min(1).max(10_000).optional(),
  createdBy: ReferenceSchema.optional(),
  externalRefs: z.array(ExternalRefSchema).optional(),
  attachments: z.array(AttachmentSchema).optional(),
  collectedAt: z.iso.datetime(),
  source: z.string().min(1).max(10_000),
  method: z.enum(VALID_EvidenceMethod),
  finding: z.string().min(1).max(10_000),
});

export const LearningDatasetSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('LearningDataset').optional(),
  '@capture': z.string().min(1).optional(),
  label: z.string().min(1).max(10_000),
  description: z.string().min(1).max(10_000).optional(),
  createdBy: ReferenceSchema.optional(),
  externalRefs: z.array(ExternalRefSchema).optional(),
  attachments: z.array(AttachmentSchema).optional(),
  administrationDate: z.iso.date().optional(),
  cohort: z.string().min(1).max(10_000).optional(),
  producedBy: ReferenceSchema.optional(),
  asOf: z.string().min(1).max(10_000).optional(),
});

export const LearningNeedSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('LearningNeed').optional(),
  '@capture': z.string().min(1).optional(),
  label: z.string().min(1).max(10_000),
  description: z.string().min(1).max(10_000).optional(),
  createdBy: ReferenceSchema.optional(),
  externalRefs: z.array(ExternalRefSchema).optional(),
  attachments: z.array(AttachmentSchema).optional(),
  rationale: z.string().min(1).max(10_000),
  priority: z.enum(VALID_NeedPriority).optional(),
});

export const NeedEvidenceLinkSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('NeedEvidenceLink').optional(),
  '@capture': z.string().min(1).optional(),
  need: ReferenceSchema,
  evidence: ReferenceSchema,
  confidence: z.enum(VALID_ConfidenceLevel).optional(),
});

export const LearningObjectiveSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('LearningObjective').optional(),
  '@capture': z.string().min(1).optional(),
  label: z.string().min(1).max(10_000),
  description: z.string().min(1).max(10_000).optional(),
  createdBy: ReferenceSchema.optional(),
  externalRefs: z.array(ExternalRefSchema).optional(),
  attachments: z.array(AttachmentSchema).optional(),
  bloomsLevel: z.enum(VALID_BloomsLevel).optional(),
  state: z.enum(VALID_ObjectiveState),
  generatedBy: ReferenceSchema.optional(),
});

export const PrerequisiteRecordSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('PrerequisiteRecord').optional(),
  '@capture': z.string().min(1).optional(),
  label: z.string().min(1).max(10_000),
  description: z.string().min(1).max(10_000).optional(),
  createdBy: ReferenceSchema.optional(),
  externalRefs: z.array(ExternalRefSchema).optional(),
  attachments: z.array(AttachmentSchema).optional(),
  rationale: z.string().min(1).max(10_000),
  prerequisiteType: z.enum(VALID_PrerequisiteType).optional(),
  objective: ReferenceSchema,
  prerequisite: ReferenceSchema,
});

export const CoursePrerequisiteSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('CoursePrerequisite').optional(),
  '@capture': z.string().min(1).optional(),
  label: z.string().min(1).max(10_000),
  description: z.string().min(1).max(10_000).optional(),
  createdBy: ReferenceSchema.optional(),
  externalRefs: z.array(ExternalRefSchema).optional(),
  attachments: z.array(AttachmentSchema).optional(),
  course: ReferenceSchema,
  prerequisite: ReferenceSchema,
  prerequisiteType: z.enum(VALID_PrerequisiteType).optional(),
  statedRule: z.string().min(1).max(10_000).optional(),
  rationale: z.string().min(1).max(10_000).optional(),
});

export const CourseObjectiveSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('CourseObjective').optional(),
  '@capture': z.string().min(1).optional(),
  course: ReferenceSchema,
  target: ReferenceSchema,
  sequence: z.number().int().optional(),
  rationale: z.string().min(1).max(10_000).optional(),
});

export const AssessmentItemSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('AssessmentItem').optional(),
  '@capture': z.string().min(1).optional(),
  label: z.string().min(1).max(10_000),
  description: z.string().min(1).max(10_000).optional(),
  createdBy: ReferenceSchema.optional(),
  externalRefs: z.array(ExternalRefSchema).optional(),
  attachments: z.array(AttachmentSchema).optional(),
  stem: TextFragmentSchema,
  options: z.array(ItemOptionSchema).optional(),
  correctFeedback: TextFragmentSchema.optional(),
  incorrectFeedback: TextFragmentSchema.optional(),
  itemType: z.enum(VALID_ItemType),
  status: z.enum(VALID_ItemStatus),
  bloomsLevel: z.enum(VALID_BloomsLevel).optional(),
  assesses: z.array(ReferenceSchema).optional(),
});

export const ItemInstanceSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('ItemInstance').optional(),
  '@capture': z.string().min(1).optional(),
  sequence: z.number().int(),
  pointValue: z.number().int(),
  randomize: z.boolean(),
  status: z.enum(VALID_ItemStatus),
  assessment: ReferenceSchema,
  implements: ReferenceSchema,
});

export const AssessmentSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('Assessment').optional(),
  '@capture': z.string().min(1).optional(),
  label: z.string().min(1).max(10_000),
  description: z.string().min(1).max(10_000).optional(),
  createdBy: ReferenceSchema.optional(),
  externalRefs: z.array(ExternalRefSchema).optional(),
  attachments: z.array(AttachmentSchema).optional(),
  randomize: z.boolean(),
  passingScore: z.number().optional(),
  retakes: z.number().int().optional(),
  module: ReferenceSchema,
});

export const LearningActivitySchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('LearningActivity').optional(),
  '@capture': z.string().min(1).optional(),
  label: z.string().min(1).max(10_000),
  description: z.string().min(1).max(10_000).optional(),
  createdBy: ReferenceSchema.optional(),
  externalRefs: z.array(ExternalRefSchema).optional(),
  attachments: z.array(AttachmentSchema).optional(),
  activityType: z.enum(VALID_ActivityType).optional(),
  targets: z.array(ReferenceSchema).min(1),
});

export const LessonSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('Lesson').optional(),
  '@capture': z.string().min(1).optional(),
  label: z.string().min(1).max(10_000),
  description: z.string().min(1).max(10_000).optional(),
  createdBy: ReferenceSchema.optional(),
  externalRefs: z.array(ExternalRefSchema).optional(),
  attachments: z.array(AttachmentSchema).optional(),
});

export const LessonActivityLinkSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('LessonActivityLink').optional(),
  '@capture': z.string().min(1).optional(),
  lesson: ReferenceSchema,
  activity: ReferenceSchema,
  sequence: z.number().int().optional(),
});

export const ActivityItemLinkSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('ActivityItemLink').optional(),
  '@capture': z.string().min(1).optional(),
  activity: ReferenceSchema,
  item: ReferenceSchema,
  sequence: z.number().int().optional(),
});

export const ModuleObjectiveSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('ModuleObjective').optional(),
  '@capture': z.string().min(1).optional(),
  sequence: z.number().int().optional(),
  role: z.enum(VALID_ObjectiveRole),
  roleRationale: z.string().min(1).max(10_000).optional(),
  module: ReferenceSchema,
  references: ReferenceSchema,
});

export const ModuleSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('Module').optional(),
  '@capture': z.string().min(1).optional(),
  label: z.string().min(1).max(10_000),
  description: z.string().min(1).max(10_000).optional(),
  createdBy: ReferenceSchema.optional(),
  externalRefs: z.array(ExternalRefSchema).optional(),
  attachments: z.array(AttachmentSchema).optional(),
  sequence: z.number().int().optional(),
  course: ReferenceSchema,
});

export const ModuleActivityLinkSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('ModuleActivityLink').optional(),
  '@capture': z.string().min(1).optional(),
  module: ReferenceSchema,
  activity: ReferenceSchema,
  sequence: z.number().int().optional(),
});

export const ModuleLessonLinkSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('ModuleLessonLink').optional(),
  '@capture': z.string().min(1).optional(),
  module: ReferenceSchema,
  lesson: ReferenceSchema,
  sequence: z.number().int().optional(),
});

export const DesignNoteSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('DesignNote').optional(),
  '@capture': z.string().min(1).optional(),
  label: z.string().min(1).max(10_000),
  description: z.string().min(1).max(10_000).optional(),
  createdBy: ReferenceSchema.optional(),
  externalRefs: z.array(ExternalRefSchema).optional(),
  attachments: z.array(AttachmentSchema).optional(),
  rationale: z.string().min(1).max(10_000),
  subject: z.array(ReferenceSchema).min(1),
  category: z.enum(VALID_DesignNoteCategory).optional(),
  fragmentId: z.string().min(1).max(10_000).optional(),
});

export const DesignFindingSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('DesignFinding').optional(),
  '@capture': z.string().min(1).optional(),
  label: z.string().min(1).max(10_000),
  description: z.string().min(1).max(10_000).optional(),
  createdBy: ReferenceSchema.optional(),
  externalRefs: z.array(ExternalRefSchema).optional(),
  attachments: z.array(AttachmentSchema).optional(),
  finding: z.string().min(1).max(10_000),
  subject: z.array(ReferenceSchema).min(1),
  regarding: ReferenceSchema.optional(),
  evidence: z.array(ReferenceSchema).optional(),
  confidence: z.enum(VALID_ConfidenceLevel).optional(),
  status: z.enum(VALID_FindingStatus),
  resolutionRationale: z.string().min(1).max(10_000).optional(),
  asOf: z.string().min(1).max(10_000).optional(),
  fragmentId: z.string().min(1).max(10_000).optional(),
});

export const AttestationSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('Attestation').optional(),
  '@capture': z.string().min(1).optional(),
  subject: ReferenceSchema,
  fragmentId: z.string().min(1).max(10_000).optional(),
  claimRef: z.string().min(1).max(10_000).optional(),
  claimText: z.string().min(1).max(10_000).optional(),
  verdict: z.enum(VALID_AttestationVerdict),
  reason: z.string().min(1).max(10_000).optional(),
  asOf: z.string().min(1).max(10_000).optional(),
  attestedBy: ReferenceSchema.optional(),
});

export const CourseSchema = z.strictObject({
  '@id': z.string().min(1).optional(),
  '@type': z.literal('Course').optional(),
  '@capture': z.string().min(1).optional(),
  label: z.string().min(1).max(10_000),
  description: z.string().min(1).max(10_000).optional(),
  createdBy: ReferenceSchema.optional(),
  externalRefs: z.array(ExternalRefSchema).optional(),
  attachments: z.array(AttachmentSchema).optional(),
});

/** Every concrete document class by @id. */
export const DOCUMENT_SCHEMAS = {
  User: UserSchema,
  Grant: GrantSchema,
  InstanceRule: InstanceRuleSchema,
  RegistrationEnd: RegistrationEndSchema,
  CheckRequirement: CheckRequirementSchema,
  Workspace: WorkspaceSchema,
  MergeRequest: MergeRequestSchema,
  LearningMetric: LearningMetricSchema,
  DescriptiveEvidence: DescriptiveEvidenceSchema,
  LearningDataset: LearningDatasetSchema,
  LearningNeed: LearningNeedSchema,
  NeedEvidenceLink: NeedEvidenceLinkSchema,
  LearningObjective: LearningObjectiveSchema,
  PrerequisiteRecord: PrerequisiteRecordSchema,
  CoursePrerequisite: CoursePrerequisiteSchema,
  CourseObjective: CourseObjectiveSchema,
  AssessmentItem: AssessmentItemSchema,
  ItemInstance: ItemInstanceSchema,
  Assessment: AssessmentSchema,
  LearningActivity: LearningActivitySchema,
  Lesson: LessonSchema,
  LessonActivityLink: LessonActivityLinkSchema,
  ActivityItemLink: ActivityItemLinkSchema,
  ModuleObjective: ModuleObjectiveSchema,
  Module: ModuleSchema,
  ModuleActivityLink: ModuleActivityLinkSchema,
  ModuleLessonLink: ModuleLessonLinkSchema,
  DesignNote: DesignNoteSchema,
  DesignFinding: DesignFindingSchema,
  Attestation: AttestationSchema,
  Course: CourseSchema,
} as const;

export type DocumentClassName = keyof typeof DOCUMENT_SCHEMAS;
