import { HubError, type Violation } from '@armatureproject/client';

/**
 * What the Health tab on /me needs besides the hub's answer
 * (app/app/me/Health.tsx; GitHub issue #444): the findings of
 * `GET /branches/:name/violations` grouped, each with its repair, and each
 * refusal in words for the administrator. No React and no DOM, so each is
 * tested alone (./health.test.ts).
 *
 * The repairs are docs/api.md's, Branches, the table under the violations
 * read. Decided in building it (Amos, 2027-01-01):
 *
 *   - a grant, a requirement or a branch the Access tab already lists is
 *     repaired there, and Health links to its section rather than repeat the
 *     write: one place for each change, as with the branches with no owner;
 *   - a merge request is closed in place, since no other tab lists them;
 *   - what no route may do is the operator's, and the tab shows the command:
 *     filled in for a workspace record whose branch is gone, where the repair
 *     is mechanical, and a template for two users under one identity and for
 *     a record older than a rule, where which record, or what it should say,
 *     is someone's judgment;
 *   - any branch may be checked, `main` by default; only `main`'s answer has
 *     the rules about the whole store.
 */

/** The rules about the whole store, in the order docs/api.md's table gives them: found on `main` only. */
export const STORE_RULES = ['grant_without_branch', 'requirement_without_branch', 'branch_without_owner', 'request_without_branch', 'workspace_without_branch', 'duplicate_user'] as const;

/** One thing wrong: a rule broken by one record, or about one branch, with every violation the hub gave for it. */
export interface Finding {
  code: string;
  /** The record, when the rule is about one. */
  id?: string;
  /** The hub's words for each violation, written for a person. */
  messages: string[];
}

/** Where a repair is made. */
export type Repair =
  /** On the Access tab, in the section with this element id. */
  | { kind: 'access'; section: 'access-grants' | 'access-checks' | 'access-owners'; words: string }
  /** Here: `POST /merge-requests/:id/close`. */
  | { kind: 'close'; request: string }
  /** On the server, by the instance's operator. `filled` says the command runs as shown; otherwise its `<…>` are to be filled in. */
  | { kind: 'command'; words: string; command: string; filled: boolean };

const storeOrder = (code: string): number => {
  const at = (STORE_RULES as readonly string[]).indexOf(code);
  return at === -1 ? STORE_RULES.length : at;
};

/**
 * The violations as findings: one per rule and record, so a merge request
 * naming two branches that are gone is one finding with two messages, and one
 * per violation where there is no record (a branch with no owner). The rules
 * about the whole store first, in the table's order, then the rest by code and
 * record.
 */
export function findingsOf(violations: readonly Violation[]): Finding[] {
  const found: Finding[] = [];
  const byRecord = new Map<string, Finding>();
  for (const violation of violations) {
    if (violation.id === undefined) {
      found.push({ code: violation.code, messages: [violation.message] });
      continue;
    }
    const key = `${violation.code} ${violation.id}`;
    const held = byRecord.get(key);
    if (held) held.messages.push(violation.message);
    else {
      const finding = { code: violation.code, id: violation.id, messages: [violation.message] };
      byRecord.set(key, finding);
      found.push(finding);
    }
  }
  return found.sort((a, b) => storeOrder(a.code) - storeOrder(b.code) || a.code.localeCompare(b.code) || (a.id ?? '').localeCompare(b.id ?? '') || a.messages[0].localeCompare(b.messages[0]));
}

/** A word quoted for a POSIX shell: single quotes, a quote inside closed and reopened. */
export const shellQuote = (word: string): string => (/^[A-Za-z0-9_@%+=:,./-]+$/.test(word) ? word : `'${word.replace(/'/g, `'\\''`)}'`);

/** Where the commands run: the hub's container, from the instance's `docker/` folder (docs/deployment.md, "Repair"). */
const OPERATOR = 'docker compose exec -T hub node operator.mjs';

/** What every operator command ends with: who the repair is by, and why. */
const authored = (as: string, reason: string) => `--as ${shellQuote(as)} --reason ${shellQuote(reason)}`;

/**
 * The record a workspace whose branch is gone is closed by: the record as read,
 * `Closed`, after which the name may be used again (docs/api.md, Workspaces).
 * No document route writes a `Workspace`; the operator's `put` does.
 */
export function closedWorkspaceCommand(record: Record<string, unknown>, as: string): string {
  const reason = `Close the record of workspace ${String(record.branch)}, whose branch is gone`;
  return `${OPERATOR} put - --branch main ${authored(as, reason)} <<'EOF'\n${JSON.stringify({ ...record, status: 'Closed' }, null, 2)}\nEOF`;
}

/**
 * The repair for one finding on `branch`, by the administrator whose
 * `externalId` is `as`. `workspace` is the record a `workspace_without_branch`
 * names, read at the commit checked; without it the command is a template.
 */
export function repairOf(finding: Finding, { branch, as, workspace }: { branch: string; as: string; workspace?: Record<string, unknown> }): Repair {
  switch (finding.code) {
    case 'grant_without_branch':
      return { kind: 'access', section: 'access-grants', words: 'Remove the role on the Access tab, under Roles, where it is marked No such branch.' };
    case 'requirement_without_branch':
      return { kind: 'access', section: 'access-checks', words: 'Withdraw the check on the Access tab, under Required checks, where it is marked No such branch.' };
    case 'branch_without_owner':
      return { kind: 'access', section: 'access-owners', words: 'Assign the branch an owner on the Access tab, under Branches with no owner.' };
    case 'request_without_branch':
      if (finding.id) return { kind: 'close', request: finding.id };
      break;
    case 'workspace_without_branch':
      if (workspace) {
        return {
          kind: 'command',
          words: 'No page or route writes a workspace’s record. On the server, in the instance’s docker folder, this closes it, after which its name may be used again:',
          command: closedWorkspaceCommand(workspace, as),
          filled: true,
        };
      }
      return {
        kind: 'command',
        words: 'No page or route writes a workspace’s record. On the server, in the instance’s docker folder, write it back with "status": "Closed":',
        command: `${OPERATOR} put - --branch main ${authored(as, '<why>')} < workspace.json`,
        filled: false,
      };
    case 'duplicate_user':
      return {
        kind: 'command',
        words: 'One person is one record, and signing in finds only one of the two. On the server, in the instance’s docker folder, remove the one that should go, or give it another ID with put:',
        command: `${OPERATOR} delete <User/…> --branch main ${authored(as, '<why>')}`,
        filled: false,
      };
  }
  // A record older than a rule, or written around the hub.
  return {
    kind: 'command',
    words: `The tool that wrote ${finding.id ?? 'it'} puts it right with an ordinary write. Failing that, on the server, in the instance’s docker folder, the instance’s operator writes the record as it should be; --unchecked only when the repair needs a state the rules refuse, then operator.mjs check:`,
    command: `${OPERATOR} put - --branch ${shellQuote(branch)} ${authored(as, '<why>')} < record.json`,
    filled: false,
  };
}

/** What the administrator asked for. */
export type HealthAction = 'check' | 'close';

/**
 * A refusal in words for the administrator (docs/api.md, Branches and Merge
 * requests). The code stays in the console for whoever reads it; an unknown
 * one is shown as the hub said it, since its message is written for a person too.
 * `branches` are the branches the hub listed last, when it has answered: a
 * role is given on the Access tab only on one of them, so a close refused for
 * a target that is gone is put right by Maintainer of every branch instead.
 */
export function healthRefusalWords(err: unknown, action: HealthAction, branches?: readonly string[]): string {
  if (!(err instanceof HubError)) return 'The instance did not answer. Try again in a moment.';
  if (err.status === 401) return 'Your sign-in has ended. Sign in again.';
  switch (err.code) {
    case 'forbidden':
      if (err.details.permission === 'close_request') {
        const target = typeof err.details.branch === 'string' ? err.details.branch : undefined;
        const needs = `Closing this request needs its opener, the owner of the branch it is from, or whoever may merge into ${target ?? 'its target'}.`;
        if (target && branches && !branches.includes(target)) {
          return `${needs} ${target} is gone, so no role can be given on it: give yourself Maintainer of every branch on the Access tab first.`;
        }
        return `${needs} Give yourself Maintainer of ${target ?? 'its target'} on the Access tab first.`;
      }
      return 'Only an administrator may do that, and you no longer hold the role. Sign in again to see what you may do.';
    case 'unknown_ref':
      return 'That branch is gone, so main is read in its place.';
    case 'request_decided':
      return 'The request was merged or closed in the meantime. The findings are read again.';
    case 'not_found':
      return action === 'close' ? 'That request is gone. The findings are read again.' : `The instance refused: ${err.message}`;
    case 'registration_ended':
      return 'Your own registration on this instance has ended.';
    case 'store_timeout':
      return action === 'close'
        ? 'The instance took too long to answer. The findings are read again; see whether the request was closed before closing it again.'
        : 'The instance took too long to read the branch. Try again in a moment.';
    default:
      return `The instance refused: ${err.message}`;
  }
}

/** Whether a refusal means the tab should check again before the administrator tries once more. */
export const healthNeedsReread = (err: unknown): boolean => err instanceof HubError && ['unknown_ref', 'request_decided', 'not_found', 'store_timeout'].includes(err.code);

/**
 * Whether a reading was refused because its branch is gone: the one refusal
 * that moves the choice back to `main`. A reading that timed out keeps its
 * branch, so that Read again tries it once more.
 */
export const healthBranchGone = (err: unknown): boolean => err instanceof HubError && err.code === 'unknown_ref';
