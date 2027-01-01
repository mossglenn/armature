import { HubError } from '@armatureproject/client';
import type { Grant, RegistrationEnd, User } from '@armatureproject/types';

/**
 * What the People tab on /me needs besides the hub's answers
 * (app/app/me/People.tsx; GitHub issue #442): who is ended, a person's roles in
 * words, and each refusal the registry's routes give, in words for the
 * administrator, who acts on it. No React and no DOM, so each is tested
 * alone (./people.test.ts). The routes are docs/api.md's "Users".
 */

export type Person = User & { '@id': string };

/** Whether an identity is an agent (ADR-0032: `agent:` begins its ID); the hub's own test is the same. */
export const isAgent = (user: Pick<User, 'externalId'>): boolean => user.externalId.startsWith('agent:');

/** The users whose registration is ended now: a `RegistrationEnd` in force names each (ADR-0092). */
export function endedUsers(ends: readonly RegistrationEnd[]): ReadonlySet<string> {
  return new Set(ends.filter((end) => end.status === 'Active').map((end) => end.user));
}

/** People first, then agents, each by name, so a list read twice keeps its order. */
export function byKindAndName(users: readonly Person[]): Person[] {
  return [...users].sort((a, b) => Number(isAgent(a)) - Number(isAgent(b)) || a.displayName.localeCompare(b.displayName) || a['@id'].localeCompare(b['@id']));
}

/** A role as an administrator reads it: the role, and the branch it is for. */
export function roleName(grant: Pick<Grant, 'role' | 'branch'>): string {
  if (grant.role === 'Administrator') return 'Administrator';
  return `${grant.role} of ${grant.branch === undefined ? 'every branch' : grant.branch}`;
}

/** The text of a field as a form holds it, trimmed; empty is left out, as the routes take an absent field. */
export const optional = (value: string): string | undefined => value.trim() || undefined;

/** What the administrator asked for, since one code can mean two things: `user_exists` is an ID taken at a registration and two records sharing one at a correction. */
export type PeopleAction = 'list' | 'register' | 'correct' | 'end' | 'restore';

/**
 * A refusal from the registry's routes in words for the administrator. The
 * code stays in the console for whoever reads it; an unknown one is shown as
 * the hub said it, since its message is written for a person too.
 */
export function refusalWords(err: unknown, action: PeopleAction): string {
  if (!(err instanceof HubError)) return 'The instance did not answer. Try again in a moment.';
  const branches = Array.isArray(err.details.branches) ? (err.details.branches as string[]) : [];
  switch (err.code) {
    case 'user_carried':
      return `${branches.length === 1 ? 'Branch' : 'Branches'} ${branches.join(', ')} ${branches.length === 1 ? 'holds' : 'hold'} a copy of this person from before the correction, so it would conflict at every merge. Merge or delete ${branches.length === 1 ? 'that branch' : 'those branches'} first, then correct the record.`;
    case 'user_exists':
      return action === 'correct'
        ? 'Another person is registered with the same ID, so neither can be corrected here. The instance’s operator puts the two right on the server.'
        : 'Someone is already registered with that ID.';
    case 'identity_fields':
      return 'Who signs in as this person is changed only by the instance’s operator, on the server.';
    case 'document_moved':
    case 'precondition_failed':
      return 'Someone changed this person in the meantime. Their details are shown as they are now; make the change again.';
    case 'own_registration':
      return 'You cannot end your own registration. Another administrator ends it.';
    case 'registration_not_ended':
      return 'This registration is in force already.';
    case 'grants_changed':
      return 'Their roles changed since they were shown. Here they are as they are now; choose again.';
    case 'grants_unconfirmed':
      return 'They hold roles that come back with the registration. Choose whether to bring them back or remove them all.';
    case 'registration_ended':
      return 'Your own registration on this instance has ended.';
    case 'forbidden':
      return 'Only an administrator may do that, and you no longer hold the role. Sign in again to see what you may do.';
    case 'message_required':
      return 'Say why, in the field for it: the reason is kept with the change.';
    default:
      if (err.status === 401) return 'Your sign-in has ended. Sign in again.';
      return `The instance refused: ${err.message}`;
  }
}

/** Whether a refusal means the page should read the registry again before the administrator tries once more. */
export const needsReread = (err: unknown): boolean =>
  err instanceof HubError && ['document_moved', 'precondition_failed', 'grants_changed', 'grants_unconfirmed', 'registration_not_ended'].includes(err.code);

/** Whether a refusal ends the sign-in: the page then forgets the token and says why. */
export const endsSignIn = (err: unknown): boolean => err instanceof HubError && (err.status === 401 || err.code === 'registration_ended');
