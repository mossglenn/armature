import { ApiError } from '../errors';
import { StoreError, type DocumentReader, type TerminusDocument } from '../store';
import { namesFragment } from '../fragments';
import { checkAsOf, hasAsOf } from './asOf';
import { validateAssessmentItem } from './assessmentItem';
import { checkAttachments } from './attachments';
import { validateAttestation } from './attestation';
import { validateDesignFinding } from './designFinding';
import { validateCheckRequirement } from './checkRequirement';
import { validateCoursePrerequisite } from './coursePrerequisite';
import { validateGrant } from './grant';
import { checkFragmentRef } from './fragmentRef';
import { validateItemInstance } from './itemInstance';
import { validateLessonActivityLink, validateActivityItemLink, validateModuleContentLink } from './moduleContent';
import { validateLearningDataset, validateLearningMetric } from './observations';
import { validateMergeRequest } from './mergeRequest';
import { validateWorkspace } from './workspace';
import { checkReferences } from './references';

/**
 * The invariants engine (architecture decision record ADR-0091, plan §4 Phase 3).
 *
 * TerminusDB enforces field types, required fields, @min_cardinality, enum
 * values and that a referenced document exists. It does not check the class
 * of a referenced document, and it cannot express cross-document or
 * conditional rules. Those are the constraints in CLAUDE.md, enforced here on
 * every write regardless of route:
 *
 *   0  reference class            references.ts (generic, every type)
 *   1  (retired by ADR-0060)      an item may assess nothing; the alignment read lists it
 *   2  LearningActivity.targets   Zod .min(1)
 *   3  module content sequence    moduleContent.ts (one namespace for both link types)
 *   4  lesson activity sequence      moduleContent.ts
 *   5  ItemInstance sequence      itemInstance.ts
 *   6  Lesson flatness     constraint 0: a member's activity is typed LearningActivity
 *   7  coverage                   nothing to check: computed on read by the intelligence
 *                                routes, never stored (ADR-0056)
 *   8  fragmentId unique          assessmentItem.ts
 *   9  option text, correct count assessmentItem.ts (text unique where present; a picture option has none)
 *  10  placement not ahead of item itemInstance.ts and assessmentItem.ts (both sides)
 *  11  dismissal needs rationale  designFinding.ts
 *  12  id held by another type    the write pipeline, 409 (ADR-0024)
 *  13  asOf names a state          asOf.ts (generic, every class carrying asOf; ADR-0057):
 *                                the commit exists, the record's subjects exist at it,
 *                                a metric agrees with its dataset
 *  14  a claim comes whole        attestation.ts (claimRef and claimText, both or neither; ADR-0028)
 *  15  attester is the caller     attestation.ts (attestedBy is the resolved identity)
 *                                attestation.ts also keeps constraint 13 meaningful for attestations:
 *                                the subject is not written in the same request
 *  16  a named part exists        fragmentRef.ts (generic, every class with a top-level fragmentId:
 *                                one subject, and it has that part at asOf or after the write)
 *  17  formative use sequence     moduleContent.ts (ActivityItemLink.sequence unique within an activity; ADR-0061)
 *  18  attachment is a coordinate  attachments.ts (generic, every document: revision present for a
 *                                versioned store; contentHash the length its algorithm implies; ADR-0030)
 *  19  a fragment has content     attachments.ts (text or at least one attachment; ADR-0030)
 *  20  an outcome names its source observations.ts (a dataset has producedBy or an externalRef; a metric
 *                                has derivedFrom or an externalRef; ADR-0063)
 *  21  grants live on main       the write pipeline, 400 grants_live_on_main before anything is read
 *                                (ADR-0068 decision 2)
 *  22  a grant's holder suits its role grant.ts (Maintainer and Administrator by persons, Relay by agents;
 *                                relayedUsers only on a Relay grant, naming persons; ADR-0068 decision 2)
 *  23  requirements live on main the write pipeline, 400 requirements_live_on_main before anything is
 *                                read (ADR-0070 decision 5)
 *  24  a reporter is an agent    checkRequirement.ts (a CheckRequirement's reporter; ADR-0070 decision 5)
 *  25, 26                        held for ADR-0071 (external alignment), accepted, not built
 *  27  the hub's records live on main  the write pipeline, 400 workspaces_live_on_main and
 *                                merge_requests_live_on_main before anything is read (ADR-0072
 *                                decisions 2 and 5)
 *  28  one workspace per branch  workspace.ts (at most one Active Workspace record names a branch)
 *  29  a parent is a branch      workspace.ts (parent names no Active workspace, nor the record's own branch)
 *  30  a link comes whole        workspace.ts (link and linkedAt together; linkLabel only with them; none on a
 *                                Closed record)
 *  31  one open request per pair mergeRequest.ts (at most one Open MergeRequest names a source and a target)
 *  32  a target is a branch      mergeRequest.ts (an Open request's target is no workspace, nor its own source)
 *  33  a decision comes whole    mergeRequest.ts (decidedBy, decidedAt and mergeCommit suit the status)
 *  34  rules live on main        the write pipeline, 400 rules_live_on_main before anything is read
 *                                (InstanceRule; ADR-0090 decision 2)
 *  35  registrations end on main the write pipeline, 400 registration_ends_live_on_main before anything is
 *                                read (RegistrationEnd, which no document route takes; ADR-0092 decision 3)
 *  36  a course does not require itself  coursePrerequisite.ts (CoursePrerequisite's two ends are not one course;
 *                                ADR-0096 decision 8; on the spike branch only, never merged)
 *
 * A validator sees the whole batch and the branch being written, never main
 * by default. Every violation is collected and reported at once as a 422.
 */

export interface Violation {
  /** A stable code a client can act on. */
  code: string;
  /** The offending document's id, when it has one; else its index in the batch. */
  id?: string;
  index: number;
  field?: string;
  message: string;
}

export class InvariantError extends ApiError {
  constructor(readonly violations: Violation[]) {
    super(422, 'invariant_violation', `${violations.length} invariant violation(s)`, { violations });
    this.name = 'InvariantError';
  }
}

/** What a validator may ask about the write it is checking. */
export interface WriteContext {
  /** The branch being written. */
  branch: DocumentReader;
  /** Every document in the write, after the pipeline filled @id and @type. */
  batch: TerminusDocument[];
  /** Batch documents by @capture. */
  byCapture: Map<string, TerminusDocument>;
  /** Ids of documents on the branch this write replaces. */
  replacing: Set<string>;
  /** The `User` id the request resolved to (ADR-0032), which attestations must name (constraint 15). */
  caller: string;
  /**
   * Batch documents whose `asOf` the pipeline filled from the branch head or
   * copied from a parent record, rather than the client supplying it or a
   * replace keeping it (ADR-0057 decision 2). Constraint 13 does not check them.
   */
  asOfFilled: Set<TerminusDocument>;
  /**
   * The document a reference names: a batch document first (by id, or by
   * capture for `{ "@ref" }`), then the branch. Undefined when it is nowhere.
   */
  resolve(ref: unknown): Promise<TerminusDocument | undefined>;
  /**
   * Documents of `type` whose fields match `template`, as the branch will
   * look after the write: branch documents not being replaced, plus the
   * batch documents of that type that match. `template` values are ids.
   */
  siblings(type: string, template: Record<string, string>): Promise<TerminusDocument[]>;
}

export type Validator = (doc: TerminusDocument, index: number, ctx: WriteContext) => Promise<Violation[]>;

/** Per-type validators, keyed by @type. Types absent here have only the generic checks. */
const VALIDATORS: Record<string, Validator> = {
  AssessmentItem: validateAssessmentItem,
  ItemInstance: validateItemInstance,
  ModuleActivityLink: validateModuleContentLink,
  ModuleLessonLink: validateModuleContentLink,
  LessonActivityLink: validateLessonActivityLink,
  ActivityItemLink: validateActivityItemLink,
  DesignFinding: validateDesignFinding,
  Attestation: validateAttestation,
  Grant: validateGrant,
  CheckRequirement: validateCheckRequirement,
  CoursePrerequisite: validateCoursePrerequisite,
  Workspace: validateWorkspace,
  MergeRequest: validateMergeRequest,
  LearningDataset: validateLearningDataset,
  LearningMetric: validateLearningMetric,
};

/** Runs every check over the batch; throws a 422 carrying all violations. */
export async function checkInvariants(ctx: WriteContext): Promise<void> {
  const violations: Violation[] = [];
  for (const [index, doc] of ctx.batch.entries()) {
    violations.push(...(await checkReferences(doc, index, ctx)));
    violations.push(...(await checkAttachments(doc, index)));
    if (hasAsOf(doc['@type'])) violations.push(...(await checkAsOf(doc, index, ctx)));
    if (namesFragment(doc['@type'])) violations.push(...(await checkFragmentRef(doc, index, ctx)));
    const validator = VALIDATORS[doc['@type']];
    if (validator) violations.push(...(await validator(doc, index, ctx)));
  }
  if (violations.length) throw new InvariantError(violations);
}

/** A reference value's id when it is a plain id, else undefined (`{ "@ref" }` has none yet). */
export const refId = (value: unknown): string | undefined => (typeof value === 'string' ? value : undefined);

/**
 * Builds the context the validators read from. `alongside` are documents
 * the same commit will carry without their being part of the client's write,
 * such as the `User` copy of ADR-0032 decision 5: resolvable, not validated.
 */
export function createWriteContext(
  branch: DocumentReader,
  batch: TerminusDocument[],
  replacing: Set<string>,
  caller: string,
  alongside: TerminusDocument[] = []
): WriteContext {
  const byId = new Map<string, TerminusDocument>();
  const byCapture = new Map<string, TerminusDocument>();
  for (const doc of [...alongside, ...batch]) {
    if (typeof doc['@id'] === 'string' && doc['@id']) byId.set(doc['@id'], doc);
    if (typeof doc['@capture'] === 'string') byCapture.set(doc['@capture'], doc);
  }
  const fromBranch = new Map<string, Promise<TerminusDocument | undefined>>();
  const read = (id: string): Promise<TerminusDocument | undefined> => {
    let p = fromBranch.get(id);
    if (!p) {
      p = branch
        .getDocument(id)
        .then((r) => r.document)
        .catch((err: unknown) => {
          if (err instanceof StoreError && err.kind === 'not_found') return undefined;
          throw err;
        });
      fromBranch.set(id, p);
    }
    return p;
  };
  return {
    branch,
    batch,
    byCapture,
    replacing,
    caller,
    asOfFilled: new Set(),
    async resolve(ref) {
      if (typeof ref === 'string') return byId.get(ref) ?? read(ref);
      if (ref && typeof ref === 'object' && typeof (ref as Record<string, unknown>)['@ref'] === 'string') {
        return byCapture.get((ref as Record<string, string>)['@ref']);
      }
      return undefined;
    },
    async siblings(type, template) {
      const { documents } = await branch.queryDocuments(type, template);
      const kept = documents.filter((d) => !replacing.has(d['@id']));
      const added = batch.filter(
        (d) => d['@type'] === type && Object.entries(template).every(([k, v]) => d[k] === v)
      );
      return [...kept, ...added];
    },
  };
}
