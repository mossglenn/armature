import { createHash } from 'node:crypto';
import type { Context } from 'hono';
import type { RegistrationEnd } from '@armatureproject/types';
import { requirePermission } from './authorization';
import { hubOf } from './config';
import { ApiError } from './errors';
import { grantsAt, isActive, revocationOf, type GrantDocument } from './grants';
// A cycle at the module level (identity.ts asks who is ended), used only inside functions.
import { isAgentExternalId, registry, type ResolvedUser, type UserDocument } from './identity';
import { StoreError, type DocumentReader, type TerminusDocument } from './store';
import { writeDecided } from './write';

/**
 * Ending a registration (architecture decision record ADR-0092): one
 * `RegistrationEnd` on `main` for each `User` whose registration was ended,
 * `Active` while it is. This module holds the read every request starts with
 * (`endedOn`, asked by identity.ts wherever it resolves someone) and what the
 * three routes under /users/:id do (routes/users.ts).
 *
 * The record confers nothing and takes nothing away by itself: it makes the
 * hub refuse to resolve the person, so nothing after identity has to ask. A
 * workspace hub asks nothing (decision 7): it serves one person on their own
 * computer, and its remote refuses them.
 */

type EndDocument = TerminusDocument & RegistrationEnd;

declare module 'hono' {
  interface ContextVariableMap {
    /** The `User`s whose registration is ended, read once per request and never kept between requests (decision 2). */
    ended?: Promise<ReadonlySet<string>>;
  }
}

/**
 * The `User` ids whose registration is ended at the reader's ref. A store
 * whose schema lacks the class refuses the question (check BE1), and the
 * refusal is the caller's to pass on: a read that failed never means that no
 * one is ended (decision 2).
 */
export async function endedAt(main: DocumentReader): Promise<ReadonlySet<string>> {
  const { documents } = await main.queryDocuments('RegistrationEnd', {});
  return new Set((documents as EndDocument[]).filter((end) => end.status === 'Active').map((end) => end.user));
}

const NO_ONE: ReadonlySet<string> = new Set();

/** `endedAt` on `main` for this request, read once; no one on a workspace hub. */
export async function endedOn(c: Context): Promise<ReadonlySet<string>> {
  if (hubOf(c).role !== 'remote') return NO_ONE;
  let kept = c.get('ended');
  if (!kept) {
    kept = endedAt(registry(c));
    c.set('ended', kept);
  }
  return kept;
}

/** What an ended identity is told, whoever sent it and whatever they asked: that it has ended, and which one (decisions 2 and 6; question 4). */
export const registrationEnded = (externalId: string): ApiError =>
  new ApiError(403, 'registration_ended', `The registration of ${externalId} on this instance has ended`, { externalId });

/** A service that may write as a person, by a `Relay` grant that names them or names no one in particular. */
export interface RelayingService {
  user: string;
  externalId: string;
  displayName: string;
  grant: string;
  branch?: string;
  expires?: string;
}

/**
 * Whether a registration is ended and, when it is, what a restore would bring
 * back: the grants in force the person holds, `shown`, the value standing for
 * exactly that list, and the services that may again write as them.
 */
export type Registration = { user: string; externalId: string } & (
  | { ended: false }
  | { ended: true; grants: GrantDocument[]; shown: string; services: RelayingService[] }
);

/**
 * A short value for exactly the authority listed: each grant's id, which its
 * key makes of holder, role and branch, and the two fields that bound it
 * without being in the key. Its `rationale` confers nothing and is left out.
 * A grant running out changes the list with no commit, so this is taken from
 * the list and not from `main`'s head.
 */
export const shownOf = (grants: readonly GrantDocument[]): string =>
  createHash('sha256')
    .update(JSON.stringify(grants.map((grant) => [grant['@id'], grant.expires ?? null, [...(grant.relayedUsers ?? [])].sort()]).sort((a, b) => (String(a[0]) < String(b[0]) ? -1 : 1))))
    .digest('hex')
    .slice(0, 16);

/** The path's `User`, by its id with or without the class; 404 when none is registered under it. */
export async function userAt(main: DocumentReader, id: string): Promise<UserDocument> {
  const docId = id.startsWith('User/') ? id : `User/${id}`;
  try {
    const { document } = await main.getDocument(docId);
    if (document['@type'] === 'User') return document as UserDocument;
  } catch (err) {
    if (!(err instanceof StoreError && err.kind === 'not_found')) throw err;
  }
  throw new ApiError(404, 'not_found', `No User with id ${docId}`);
}

/** What ending keeps and a restore would bring back, read at one ref. */
async function keptBy(main: DocumentReader, user: UserDocument, ended: ReadonlySet<string>): Promise<{ grants: GrantDocument[]; shown: string; services: RelayingService[] }> {
  const id = user['@id'];
  const inForce = (await grantsAt(main)).grants.filter((grant) => isActive(grant));
  const grants = inForce.filter((grant) => grant.user === id).sort((a, b) => `${a.role} ${a.branch ?? ''}`.localeCompare(`${b.role} ${b.branch ?? ''}`));
  // A service delivers a person's work, never an agent's, and an ended one delivers no one's.
  const relays = isAgentExternalId(user.externalId)
    ? []
    : inForce.filter((grant) => grant.role === 'Relay' && !ended.has(grant.user) && (grant.relayedUsers === undefined || grant.relayedUsers.includes(id)));
  const services = await Promise.all(
    relays.map(async (grant): Promise<RelayingService> => {
      const service = await userAt(main, grant.user);
      return {
        user: grant.user,
        externalId: service.externalId,
        displayName: service.displayName,
        grant: grant['@id'],
        ...(grant.branch !== undefined ? { branch: grant.branch } : {}),
        ...(grant.expires !== undefined ? { expires: grant.expires } : {}),
      };
    })
  );
  return { grants, shown: shownOf(grants), services };
}

/** The registration of one `User` at the reader's ref (decision 3, `GET /users/:id/registration`). */
export async function registrationAt(main: DocumentReader, id: string): Promise<Registration> {
  const user = await userAt(main, id);
  const ended = await endedAt(main);
  const about = { user: user['@id'], externalId: user.externalId };
  return ended.has(user['@id']) ? { ...about, ended: true, ...(await keptBy(main, user, ended)) } : { ...about, ended: false };
}

/** The permission all three routes ask: an Administrator's (decision 3). */
export const requireEnding = (c: Context, who: ResolvedUser, id: string): Promise<void> =>
  requirePermission(c, who, { permission: 'end_registration', user: id.startsWith('User/') ? id : `User/${id}` });

/**
 * The caller read again inside `main`'s queue, at the head the write lands on
 * (decision 4): still registered, and still an Administrator. Of two
 * administrators ending each other at once the second is refused here, and so
 * is one whose grant was taken back by the commit ahead, so ending
 * registrations never leaves an instance without an administrator.
 */
async function stillMay(c: Context, who: ResolvedUser, id: string, at: DocumentReader): Promise<ReadonlySet<string>> {
  const ended = await endedAt(at);
  for (const identity of [who.onBehalfOf, who]) {
    if (identity && ended.has(identity.id)) throw registrationEnded(identity.user.externalId);
  }
  c.set('grants', (await grantsAt(at)).grants.filter((grant) => isActive(grant)));
  await requireEnding(c, who, id);
  return ended;
}

const endDocument = (user: string, status: RegistrationEnd['status']): TerminusDocument => ({ '@type': 'RegistrationEnd', user, status }) as unknown as TerminusDocument;

/**
 * Ends a registration (`POST /users/:id/end`). Ending one that is ended
 * already writes nothing and gives the same answer, so a request sent again
 * after its answer was lost is told what it asked.
 */
export async function endRegistration(c: Context, who: ResolvedUser, id: string, message: string): Promise<{ registration: Registration; commit?: string }> {
  let registration: Registration | undefined;
  const written = await writeDecided(
    async (at) => {
      const ended = await stillMay(c, who, id, at);
      const user = await userAt(at, id);
      // The agent's own and its principal's alike: neither is ended by a request made through it (decision 4).
      if (user['@id'] === who.id || user['@id'] === who.onBehalfOf?.id) {
        throw new ApiError(409, 'own_registration', `No one ends their own registration; another administrator ends ${user.externalId}'s (ADR-0092 decision 4)`, { user: user['@id'] });
      }
      registration = { user: user['@id'], externalId: user.externalId, ended: true, ...(await keptBy(at, user, ended)) };
      return ended.has(user['@id']) ? [] : [endDocument(user['@id'], 'Active')];
    },
    { branch: registry(c), who, message }
  );
  return { registration: registration as Registration, commit: written?.commit };
}

/** What an administrator answered about the kept grants: nothing, that those `shown` come back, or that all are removed. */
export type GrantsAnswer = { grants?: undefined } | { grants: 'affirm'; shown: string } | { grants: 'remove' };

/** The reason on a grant a restore removed: free text no export profile rewrites, so it names no one (./grants.ts). */
const REMOVED = 'Removed when the registration was restored';

/**
 * Takes the end of a registration back (`POST /users/:id/restore`), with the
 * administrator's answer about the grants that were kept (decision 3): 409
 * `grants_unconfirmed` when there are some and no answer, 409 `grants_changed`
 * when the list is not the one that was shown, each with the list as it is
 * now and nothing written. Removing them is in the commit that restores.
 */
export async function restoreRegistration(
  c: Context,
  who: ResolvedUser,
  id: string,
  message: string,
  answer: GrantsAnswer
): Promise<{ user: string; externalId: string; grants: GrantDocument[]; removed: string[]; commit: string }> {
  let restored: { user: string; externalId: string; grants: GrantDocument[]; removed: string[] } | undefined;
  const written = await writeDecided(
    async (at) => {
      await stillMay(c, who, id, at);
      const registration = await registrationAt(at, id);
      const { user, externalId } = registration;
      if (!registration.ended) throw new ApiError(409, 'registration_not_ended', `The registration of ${externalId} is in force; there is nothing to restore`, { user, externalId });
      const { grants } = registration;
      if (answer.grants === 'affirm' && answer.shown !== registration.shown) {
        throw new ApiError(409, 'grants_changed', `The grants of ${externalId} are not the ones that were shown; read the list as it is now and answer again (ADR-0092 decision 3)`, registration);
      }
      if (answer.grants === undefined && grants.length) {
        throw new ApiError(
          409,
          'grants_unconfirmed',
          `${externalId} holds ${grants.length} grant(s) that come back with the registration; affirm them with grants: "affirm" and shown, or remove them all with grants: "remove" (ADR-0092 decision 3)`,
          registration
        );
      }
      const removing = answer.grants === 'remove' ? grants : [];
      restored = { user, externalId, grants: removing.length ? [] : grants, removed: removing.map((grant) => grant['@id']) };
      return [endDocument(user, 'Revoked'), ...removing.map((grant) => revocationOf(grant, REMOVED))];
    },
    { branch: registry(c), who, message }
  );
  return { ...(restored as NonNullable<typeof restored>), commit: (written as NonNullable<typeof written>).commit };
}
