import { HubError } from '@armatureproject/client';
import type { CheckRequirement, Grant, GrantRole, InstanceRule } from '@armatureproject/types';
import { isAgent, type Person } from './people';

/**
 * What the Access tab on /me needs besides the hub's answers
 * (app/app/me/Access.tsx; GitHub issue #443): the grants in force grouped by
 * holder and by branch, the branches with no owner, the records a change
 * writes, and each refusal in words for the administrator. No React and no
 * DOM, so each is tested alone (./access.test.ts).
 *
 * Every record here lives on `main` and is written through the document
 * routes (docs/api.md, "Grants" and "Check requirements"); no route was added
 * for the tab (docs/browser-repair-plan.md §1). A grant and a requirement are
 * Hash-keyed, so a write of one the hub already holds replaces it: granting a
 * role once revoked brings the same record back, and withdrawing is a replace
 * with `status: "Revoked"`, never a delete.
 */

export type GrantRecord = Grant & { '@id': string };
export type RequirementRecord = CheckRequirement & { '@id': string };
export type RuleRecord = InstanceRule & { '@id': string };

/** The one rule an instance can put in force (ADR-0090). */
export const OWNERS_RULE = 'BranchesNeedOwners';

/**
 * The roles the tab grants (Amos, 2027-01-01): Maintainer, Administrator and
 * Owner. A Relay grant needs the persons it may speak for and an expiry, and
 * setting up a service is the operator's work today, so the tab shows one and
 * revokes it but does not grant one.
 */
export const GRANTABLE = ['Maintainer', 'Administrator', 'Owner'] as const satisfies readonly GrantRole[];
export type Grantable = (typeof GRANTABLE)[number];

/**
 * Who may hold a role the tab grants. Maintainer and Administrator are persons'
 * by constraint 22 (`grant_holder_kind`); the hub would take an agent as Owner,
 * but writes an Owner only for a person (ADR-0088 item 1), so the tab offers
 * persons for all three.
 */
export const holdersFor = (users: readonly Person[]): Person[] => users.filter((user) => !isAgent(user));

/** Whether a role is for one branch (Owner), every branch (Administrator), or either (Maintainer). */
export const branchFor = (role: Grantable): 'one' | 'every' | 'either' => (role === 'Owner' ? 'one' : role === 'Administrator' ? 'every' : 'either');

/**
 * The value of "Every branch" in the form's choice of branch. Not empty: a
 * required select whose first option has an empty value treats it as a
 * placeholder, so the browser would refuse the form with it chosen (HTML's
 * "placeholder label option"). No branch can be called `*`: the hub's names
 * begin with a letter or a digit (lib/api/http.ts, BRANCH_NAME).
 */
export const EVERY_BRANCH = '*';

/** The branch a grant form's choice names: undefined for every branch. */
export const chosenBranch = (value: string): string | undefined => (value === EVERY_BRANCH || value === '' ? undefined : value);

/** Whether a grant holds now: Active, and not past its `expires` (docs/api.md, Grants). */
export function inForce(grant: Pick<Grant, 'status' | 'expires'>, now: number = Date.now()): boolean {
  return grant.status === 'Active' && (grant.expires === undefined || Date.parse(grant.expires) > now);
}

/** The branch a grant or a requirement is for, in words. */
export const branchWords = (branch: string | undefined): string => branch ?? 'every branch';

/** One holder's grants in force, the holder's name beside them; holders by name, then their grants by role and branch. */
export interface Holding {
  user: string;
  name: string;
  agent: boolean;
  grants: GrantRecord[];
}

const byRoleAndBranch = (a: GrantRecord, b: GrantRecord) =>
  a.role.localeCompare(b.role) || (a.branch === undefined ? -1 : b.branch === undefined ? 1 : a.branch.localeCompare(b.branch));

export function byHolder(grants: readonly GrantRecord[], users: readonly Person[]): Holding[] {
  const named = new Map(users.map((user) => [user['@id'], user]));
  const held = new Map<string, GrantRecord[]>();
  for (const grant of grants) held.set(grant.user, [...(held.get(grant.user) ?? []), grant]);
  return [...held.entries()]
    .map(([user, list]) => {
      const person = named.get(user);
      // A holder the registry does not list is shown by their ID, so a grant is never hidden.
      return { user, name: person?.displayName ?? user, agent: person ? isAgent(person) : false, grants: [...list].sort(byRoleAndBranch) };
    })
    .sort((a, b) => Number(a.agent) - Number(b.agent) || a.name.localeCompare(b.name) || a.user.localeCompare(b.user));
}

/** The grants in force on one branch, or on every branch (`branch` undefined). */
export interface OnBranch {
  branch?: string;
  grants: GrantRecord[];
  /** The branch is named by a grant but the hub has no such branch: the Health tab's repair, shown here so it is not missed. */
  gone: boolean;
}

/** Every branch first, then `main`, then the rest by name; each branch the hub has is listed, those with no grant too. */
export function byBranch(grants: readonly GrantRecord[], branches: readonly string[]): OnBranch[] {
  const exists = new Set(branches);
  const on = new Map<string | undefined, GrantRecord[]>([[undefined, []]]);
  for (const name of branches) on.set(name, []);
  for (const grant of grants) on.set(grant.branch, [...(on.get(grant.branch) ?? []), grant]);
  const order = (name: string | undefined) => (name === undefined ? 0 : name === 'main' ? 1 : 2);
  return [...on.entries()]
    .map(([branch, list]) => ({ branch, grants: [...list].sort(byRoleAndBranch), gone: branch !== undefined && !exists.has(branch) }))
    .sort((a, b) => order(a.branch) - order(b.branch) || (a.branch ?? '').localeCompare(b.branch ?? ''));
}

/** The branches with no Owner in force; `main` has none by design (docs/api.md, Grants), so it is never among them. */
export function ownerlessBranches(branches: readonly string[], grants: readonly GrantRecord[]): string[] {
  const owned = new Set(grants.filter((grant) => grant.role === 'Owner').map((grant) => grant.branch));
  return branches.filter((name) => name !== 'main' && !owned.has(name)).sort();
}

/** The Grant a grant writes, with no `@id`: the hub finds one held already by its key and replaces it. */
export function grantRecord(opts: { user: string; role: Grantable; branch?: string; reason: string }): Record<string, unknown> {
  const branch = opts.role === 'Administrator' ? undefined : opts.branch;
  return { '@type': 'Grant', user: opts.user, role: opts.role, ...(branch === undefined ? {} : { branch }), status: 'Active', rationale: opts.reason };
}

/** A grant revoked: the record as read, every field kept (a Relay grant's `relayedUsers` and `expires` among them), with the reason as its rationale. */
export const revokedGrant = (grant: GrantRecord, reason: string): Record<string, unknown> => ({ ...grant, status: 'Revoked', rationale: reason });

/** A requirement withdrawn, in the same way. */
export const withdrawnRequirement = (requirement: RequirementRecord, reason: string): Record<string, unknown> => ({ ...requirement, status: 'Revoked', rationale: reason });

/** The rule that closes branches with no owner; no route removes it (ADR-0090). */
export const rulesRecord = (reason: string): Record<string, unknown> => ({ '@type': 'InstanceRule', rule: OWNERS_RULE, rationale: reason });

/** What the form for a new requirement holds, as text. */
export interface RequirementForm {
  check: string;
  /** The merge target; empty means `main`, which the record leaves out. */
  branch: string;
  fromPrefix: string;
  reporter: string;
  level: 'Required' | 'Advisory';
  locked: boolean;
  /** The plugin's settings as JSON text; empty means `{}`. */
  params: string;
  reason: string;
}

/** The CheckRequirement a form writes, or what is wrong with the form. `params` is any JSON value but `null` (docs/api.md, Check requirements). */
export function requirementRecord(form: RequirementForm): { record: Record<string, unknown> } | { problem: string } {
  let params: unknown = {};
  if (form.params.trim()) {
    try {
      params = JSON.parse(form.params);
    } catch {
      return { problem: 'The settings are not JSON. Leave them empty for none, or write an object such as {"rules": ["every-objective-assessed"]}.' };
    }
    if (params === null) return { problem: 'The settings may be any JSON value but null. Leave them empty for none.' };
  }
  const branch = form.branch.trim();
  const fromPrefix = form.fromPrefix.trim();
  return {
    record: {
      '@type': 'CheckRequirement',
      check: form.check.trim(),
      ...(branch && branch !== 'main' ? { branch } : {}),
      ...(fromPrefix ? { fromPrefix } : {}),
      reporter: form.reporter,
      level: form.level,
      locked: form.locked,
      params,
      status: 'Active',
      rationale: form.reason.trim(),
    },
  };
}

/** A requirement as an administrator reads it: which merges it binds, and how. */
export function requirementWords(requirement: Pick<CheckRequirement, 'branch' | 'fromPrefix' | 'level' | 'locked'>): string {
  const into = requirement.locked ? 'every branch' : (requirement.branch ?? 'main');
  const from = requirement.fromPrefix ? ` from branches starting ${requirement.fromPrefix}` : '';
  return `${requirement.level} for merges into ${into}${from}${requirement.locked ? ', locked' : ''}`;
}

/** What the administrator asked for, since one code can mean two things. */
export type AccessAction = 'list' | 'grant' | 'revoke' | 'require' | 'withdraw' | 'close';

const violationCodes = (err: HubError): string[] =>
  Array.isArray(err.details.violations) ? (err.details.violations as { code?: unknown }[]).map((v) => String(v.code)) : [];

/**
 * A refusal in words for the administrator (docs/api.md, the write pipeline,
 * Grants and Check requirements). The code stays in the console for whoever
 * reads it; an unknown one is shown as the hub said it, since its message is
 * written for a person too.
 */
export function accessRefusalWords(err: unknown, action: AccessAction): string {
  if (!(err instanceof HubError)) return 'The instance did not answer. Try again in a moment.';
  if (err.status === 401) return 'Your sign-in has ended. Sign in again.';
  const violations = violationCodes(err);
  switch (err.code) {
    case 'forbidden':
      // An administrator may grant every role and close the window, but an unlocked requirement is a maintainer's (docs/api.md, Check requirements).
      if (err.details.permission === 'write_requirement' && !err.details.locked) {
        const branch = String(err.details.branch ?? 'main');
        const who = `Maintainer of ${branch} or of every branch${branch === 'main' ? '' : ', or its owner'}, even for an administrator`;
        // Locking is a way to add one as an administrator, not to withdraw one someone else wrote unlocked.
        return action === 'withdraw'
          ? `Withdrawing the check of merges into ${branch} needs ${who}. Give yourself that role first.`
          : `Requiring a check of merges into ${branch} needs ${who}. Give yourself that role first, or lock the requirement.`;
      }
      return 'Only an administrator may do that, and you no longer hold the role. Sign in again to see what you may do.';
    case 'precondition_failed':
    case 'document_moved':
      return 'Someone changed who may do what in the meantime. The lists are shown as they are now; make the change again.';
    case 'invariant_violation':
      if (violations.includes('grant_holder_kind')) return 'An agent cannot hold that role: Maintainer and Administrator are held by persons.';
      if (violations.includes('reporter_not_agent')) return 'The reporter must be an agent: the tool whose runs count.';
      if (violations.includes('unknown_reference')) return action === 'require' ? 'The reporter is no longer registered. Choose another.' : 'That person is no longer registered.';
      return `The instance refused: ${err.message}`;
    case 'invalid_document':
      return action === 'require' ? 'A field is empty or too long. The check’s name and the reason are needed.' : 'A field is empty or too long. The reason is needed.';
    case 'message_required':
      return 'Say why, in the field for it: the reason is kept with the change.';
    case 'registration_ended':
      return 'Your own registration on this instance has ended.';
    case 'store_timeout':
      return 'The instance took too long to answer. The lists are read again; check whether the change was made before making it again.';
    default:
      return `The instance refused: ${err.message}`;
  }
}

/** Whether a refusal means the tab should read the lists again before the administrator tries once more. */
export const accessNeedsReread = (err: unknown): boolean =>
  err instanceof HubError && ['precondition_failed', 'document_moved', 'store_timeout'].includes(err.code);
