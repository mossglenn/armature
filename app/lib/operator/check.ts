import { isActive, type GrantDocument } from '../api/grants';
import { snapshot } from '../api/http';
import { REGISTRY_BRANCH } from '../api/identity';
import { identityKey } from './identity';
import { checkInvariants, createWriteContext, InvariantError, type Violation } from '../api/invariants';
import type { Store, TerminusDocument } from '../api/store';

/**
 * `check` (ADR-0062 decision 5.1): the invariants engine over a whole branch,
 * read-only. Every document at the ref is the batch and every id counts as
 * replaced, so `siblings()` and `resolve()` see exactly the branch and a
 * document is not its own sibling. The validators that gate a write lint a
 * state; no rule code is added for it.
 *
 * Two rules are about the write rather than the state, and are skipped by
 * code after the engine reports them:
 *
 *   attester_not_caller    constraint 15: there is no caller
 *   subject_in_same_write  constraint 13's clause for attestations: the whole
 *                          branch is the batch, so every subject is in it
 *
 * Two rules are about the whole store rather than one branch, and run only
 * when `main` is checked through a store that can list branches (ADR-0068
 * decision 3, note): a grant in force naming a branch the store lacks
 * (`grant_without_branch`), a requirement in force binding merges into a
 * branch the store lacks (`requirement_without_branch`, ADR-0070 decision 5),
 * and a branch with no `Owner` in force (`branch_without_owner`, with no
 * document, so its index is -1), and, since 2026-11-16, two `User` documents
 * under one identity, the issuer and the external identifier together
 * (`duplicate_user`; the code review of 2026-11-09's Q4, which reopened what
 * the deep review set aside: the operator's `put` takes `User` documents and
 * could breach it, and now refuses to); and, since 2026-11-20, an `Active`
 * workspace record naming a branch the store lacks (`workspace_without_branch`,
 * what a creation that failed between its steps leaves; ADR-0072 decision 2)
 * and an `Open` merge request naming one (`request_without_branch`). The repair for each is `put` on the record,
 * as a commit with a reason. A requirement whose reporter is not an agent is
 * constraint 24, which the engine reports like any rule.
 */
export const WRITE_ONLY_RULES: ReadonlyMap<string, string> = new Map([
  ['attester_not_caller', 'constraint 15, the attester is the caller: a check has no caller'],
  ['subject_in_same_write', "constraint 13's same-request clause: a check's batch is the whole branch"],
]);

export interface CheckReport {
  /** The commit the documents were read at. */
  commit: string;
  documents: number;
  violations: Violation[];
  /** The rules left out, by code, with the reason. */
  skipped: Array<{ code: string; reason: string }>;
}

export async function checkBranch(store: Store): Promise<CheckReport> {
  // The branches are listed beside the head and not after the rules, which take
  // seconds: a branch made or deleted meanwhile would be judged against a `main`
  // that says nothing of it yet. Every later read is at the commit read here.
  const [{ at, commit }, names] = await Promise.all([snapshot(store), checksOwnership(store) ? store.listBranches() : undefined]);
  const { documents } = await at.allDocuments();
  const replacing = new Set(documents.map((d) => d['@id']));
  const ctx = createWriteContext(at, documents, replacing, '');
  let violations: Violation[] = [];
  try {
    await checkInvariants(ctx);
  } catch (err) {
    if (!(err instanceof InvariantError)) throw err;
    violations = err.violations.filter((v) => !WRITE_ONLY_RULES.has(v.code));
  }
  if (names) violations.push(...checkOwnership(names, documents));
  return {
    commit: commit ?? '',
    documents: documents.length,
    violations,
    skipped: [...WRITE_ONLY_RULES].map(([code, reason]) => ({ code, reason })),
  };
}

const checksOwnership = (store: Store): boolean => 'branch' in store.ref && store.ref.branch === REGISTRY_BRANCH;

/** The whole-store rules: `main`'s records against the branches there are, as of now. */
function checkOwnership(names: string[], documents: TerminusDocument[]): Violation[] {
  const out: Violation[] = [];
  const active = documents.filter((d): d is GrantDocument => d['@type'] === 'Grant' && isActive(d as GrantDocument));
  for (const grant of active) {
    if (grant.branch !== undefined && !names.includes(grant.branch)) {
      out.push({
        code: 'grant_without_branch',
        id: grant['@id'],
        index: documents.indexOf(grant),
        field: 'branch',
        message: `${grant['@id']} grants ${grant.role} on branch ${grant.branch}, which the store does not have; revoke it (ADR-0068 decision 3)`,
      });
    }
  }
  for (const requirement of documents) {
    if (requirement['@type'] !== 'CheckRequirement' || requirement.status !== 'Active') continue;
    const branch = requirement.branch;
    if (typeof branch === 'string' && !names.includes(branch)) {
      out.push({
        code: 'requirement_without_branch',
        id: requirement['@id'],
        index: documents.indexOf(requirement),
        field: 'branch',
        message: `${requirement['@id']} requires ${String(requirement.check)} of merges into branch ${branch}, which the store does not have; revoke it (ADR-0070 decision 5)`,
      });
    }
  }
  for (const record of documents) {
    if (record['@type'] === 'Workspace' && record.status === 'Active' && typeof record.branch === 'string' && !names.includes(record.branch)) {
      out.push({
        code: 'workspace_without_branch',
        id: record['@id'],
        index: documents.indexOf(record),
        field: 'branch',
        message: `${record['@id']} makes ${record.branch} a workspace, and the store has no such branch; close the record (ADR-0072 decision 2)`,
      });
    }
    if (record['@type'] === 'MergeRequest' && record.status === 'Open') {
      for (const field of ['source', 'target'] as const) {
        const branch = record[field];
        if (typeof branch === 'string' && !names.includes(branch)) {
          out.push({
            code: 'request_without_branch',
            id: record['@id'],
            index: documents.indexOf(record),
            field,
            message: `${record['@id']} is Open and names ${branch} as its ${field}, which the store does not have; close the request (ADR-0072 decision 5)`,
          });
        }
      }
    }
  }
  const identities = new Map<string, string>();
  for (const user of documents) {
    if (user['@type'] !== 'User') continue;
    const key = identityKey(user);
    const first = identities.get(key);
    if (first === undefined) identities.set(key, user['@id']);
    else {
      out.push({
        code: 'duplicate_user',
        id: user['@id'],
        index: documents.indexOf(user),
        field: 'externalId',
        message: `${user['@id']} and ${first} are both registered as ${String(user.externalId)}${typeof user.issuer === 'string' ? ` at ${user.issuer}` : ''}; one person is one User (ADR-0032 decision 2), and resolution finds only one of them`,
      });
    }
  }
  // Whom a branch with no owner is open to meanwhile (ADR-0090): the documents are main's, the rule's record among them.
  const closed = documents.some((doc) => doc['@type'] === 'InstanceRule' && doc.rule === 'BranchesNeedOwners');
  const meanwhile = closed ? 'until then only a maintainer of every branch may change it' : 'until then any registered person may change it';
  for (const name of names) {
    if (name === REGISTRY_BRANCH) continue;
    if (!active.some((grant) => grant.role === 'Owner' && grant.branch === name)) {
      out.push({
        code: 'branch_without_owner',
        index: -1,
        field: 'branch',
        message: `Branch ${name} has no Owner grant in force; an administrator assigns one, and ${meanwhile} (ADR-0068 decision 3, ADR-0090)`,
      });
    }
  }
  return out;
}
