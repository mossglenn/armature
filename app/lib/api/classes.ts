import { CLASS_ANCESTORS, CLASS_CATEGORY, CLASS_FIELDS } from '@armatureproject/types';

/**
 * What the schema says about a class, read from the generated maps
 * (architecture decision record ADR-0027). Nothing here is hand-maintained:
 * a new class in schema.json appears in `CLASS_CATEGORY` and `CLASS_ANCESTORS`
 * on the next `npm run generate:types`, and the continuous integration (CI)
 * drift check catches a stale copy.
 */

const categories = CLASS_CATEGORY as Record<string, string>;
const ancestors = CLASS_ANCESTORS as Record<string, readonly string[]>;

export const isKnownType = (type: string): boolean => Object.prototype.hasOwnProperty.call(categories, type);

/**
 * Writable through the document routes: the artifact and relationship
 * categories, and the infrastructure classes clients write: `Grant`,
 * `CheckRequirement` and `InstanceRule` (ADR-0068, ADR-0070, ADR-0090).
 * Fragments are parts of a document; the rest of infrastructure (`User`, the
 * abstract roots, the embedded coordinates) has its own routes or none.
 */
export const isWritable = (type: string): boolean =>
  categories[type] === 'artifact' || categories[type] === 'relationship' || type === 'Grant' || type === 'CheckRequirement' || type === 'InstanceRule';

/**
 * Writable by the operator's `put` (ADR-0062 decision 5.3): what a client may
 * write, and `User`, which a client registers through `POST /users` and never
 * edits, so the operator is the one who corrects an email or adds the
 * `issuer` a person signs in with (ADR-0067 decision 1; found missing by the
 * rehearsal of 2026-11-05). `CheckRequirement` (ADR-0070 decision 5) was the
 * operator's alone until ADR-0068 decision 4's row for it was built
 * (`write_requirement` in authorization.ts, 2026-11-13).
 * `Workspace` and `MergeRequest` (ADR-0072) are the hub's own records, written
 * by its routes in marked commits and by no client; the operator repairs one
 * as it repairs anything else, by a commit with a reason. So is
 * `RegistrationEnd` (ADR-0092 decision 3), which `POST /users/:id/end` and
 * `/restore` write: a document write has nowhere to say which grants come back.
 */
export const isOperatorWritable = (type: string): boolean => isWritable(type) || type === 'User' || type === 'RegistrationEnd' || type === 'Workspace' || type === 'MergeRequest';

/**
 * Classes kept on `main` only, whatever branch a request names, because they
 * are read there for every request: `Grant` (ADR-0068 decision 2; constraint
 * 21), `InstanceRule` (ADR-0090 decision 2; constraint 34),
 * `CheckRequirement` (ADR-0070 decision 5; constraint 23), `RegistrationEnd`
 * (ADR-0092 decision 3; constraint 35), `Workspace`
 * and `MergeRequest` (ADR-0072 decisions 2 and 5; constraint 27), which the
 * hub alone writes, and `User` (ADR-0032 decision 2), which only the
 * operator's `put` writes through the pipeline. Each with the code a write
 * elsewhere is refused with and the decision that keeps it there.
 */
const MAIN_ONLY: Record<string, { code: string; why: string }> = {
  Grant: { code: 'grants_live_on_main', why: 'whatever branch the work is on; write this one there (ADR-0068 decision 2; ADR-0032 decision 2 for a User)' },
  User: { code: 'grants_live_on_main', why: 'whatever branch the work is on; write this one there (ADR-0068 decision 2; ADR-0032 decision 2 for a User)' },
  CheckRequirement: { code: 'requirements_live_on_main', why: 'whatever branch they bind; name the merge target in branch and write this one there (ADR-0070 decision 5)' },
  InstanceRule: { code: 'rules_live_on_main', why: 'since each holds for the whole instance; write this one there (ADR-0090 decision 2)' },
  RegistrationEnd: { code: 'registration_ends_live_on_main', why: 'whatever branch is read; write this one there (ADR-0092 decision 3)' },
  Workspace: { code: 'workspaces_live_on_main', why: 'whatever branch they name (ADR-0072 decision 2)' },
  MergeRequest: { code: 'merge_requests_live_on_main', why: 'whatever branches they name (ADR-0072 decision 5)' },
};

export const livesOnMain = (type: string): boolean => Object.hasOwn(MAIN_ONLY, type);

/** The code a write of a `livesOnMain` class elsewhere is refused with: constraint 21's, 23's, 27's, 34's or 35's. */
export const mainOnlyCode = (type: string): string => MAIN_ONLY[type]?.code ?? 'grants_live_on_main';

/** Why the class is kept there, as the refusal ends. */
export const mainOnlyReason = (type: string): string => MAIN_ONLY[type]?.why ?? '';

/** True when `type` is `ancestor` or inherits from it, transitively. */
export const inheritsFrom = (type: string, ancestor: string): boolean =>
  type === ancestor || (ancestors[type]?.includes(ancestor) ?? false);

/** Classes that carry `createdBy` (ADR-0015, ADR-0032 decision 4). */
export const hasCreatedBy = (type: string): boolean => inheritsFrom(type, 'ArmatureDocument');

/**
 * Classes whose attester is a field filled from the resolved identity
 * (ADR-0028 decision 4): `attestedBy`, part of the record's key.
 */
export const hasAttestedBy = (type: string): boolean =>
  Object.prototype.hasOwnProperty.call((CLASS_FIELDS as Record<string, Record<string, unknown>>)[type] ?? {}, 'attestedBy');
