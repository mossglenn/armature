import type { Context } from 'hono';
import type { GrantRole } from '@armatureproject/types';
import { hubOf, storeFor, type HubConfig } from './config';
import { ApiError } from './errors';
import { grantsAt, isActive, ruleInForce, type GrantDocument } from './grants';
import { isAgentExternalId, principalOf, registry, REGISTRY_BRANCH, resolveUser, type ResolvedUser } from './identity';
import type { DocumentReader, TerminusDocument } from './store';
import { findExisting } from './write';
import { referencedIds } from './export/exporter';
import { CommitMemo } from './memo';

/**
 * Authorization (architecture decision record ADR-0068 decisions 1 and 4):
 * once a request's identity is resolved and before anything is written, may
 * it do what it asks? The answer is read from the grants in force on `main`,
 * once per request, and a refusal is 403 `forbidden` naming the permission
 * that is missing and the branch it concerns.
 *
 * The table, as decision 4 has it:
 *
 *   create a branch          any registered User (nothing to check here)
 *   write to / merge into B  B's Owner, or a Maintainer of B or of every branch
 *   write to / merge into main   a Maintainer of main or of every branch
 *   delete B                 B's Owner, or a Maintainer of B or of every branch
 *   grant Maintainer on B    B's Owner, or an Administrator
 *   grant anything else      an Administrator
 *   put a rule in force      an Administrator (ADR-0090 decision 2)
 *   register an agent        any person
 *   register a person        an Administrator
 *   correct a person's       an Administrator (ADR-0062, note of 2027-01-01): `PUT /users/:id`,
 *   record                   never `externalId` or `issuer`, which stay the operator's `put`
 *   end or restore a         an Administrator, never of their own (409 `own_registration`;
 *   registration             ADR-0092 decisions 3 and 4)
 *   check a branch           an Administrator (ADR-0062, note of 2026-12-14): every rule over every
 *                            document, `GET /branches/:name/violations`
 *   list users               under `oidc`, a Maintainer of main or an Administrator; a full
 *                            export to anyone else carries only the users its records name
 *                            (decision 4's notes of 2026-10-30 and 2026-11-05; under `header`
 *                            open, since the caller is trusted and on loopback)
 *   report a check           any identity that may read the branch (ADR-0070 decision 4): a
 *                            run is advisory unless its reporter is the agent a requirement
 *                            names, which the merge gate compares, not this; a service's own
 *                            credential posts one, since a run is not a write to the graph
 *   write a requirement      for merges into main, a Maintainer of main or of every branch;
 *                            for merges into B, B's Owner or a Maintainer of B or of every
 *                            branch; a `locked` one, an Administrator (ADR-0070 decision 5;
 *                            decision 4's note of 2026-11-12). Judged on the record as written
 *                            and on the one it replaces, since `locked` is not in the key: the
 *                            right to unlock a requirement is the right to lock one
 *   override a required check   whoever may perform the merge; a `locked` requirement, an
 *                            Administrator (ADR-0070 decision 6)
 *   open a merge request     whoever may write its source; for a workspace, its owner
 *                            (ADR-0072 decision 6)
 *   merge a request          whoever may merge into its target: the `merge` row above
 *   close a request          its opener, its source's owner, or whoever may merge into its
 *                            target
 *   link a workspace         its owner
 *   unlink, list workspaces  its owner; an Administrator may list and unlink any
 *   make a branch a workspace   the branch's Owner (decision 7: the desktop app's record for a
 *                            workspace it held before this)
 *
 * A branch with no Owner in force is writable, mergeable and deletable by any
 * registered User until the instance's administrator closes the migration
 * window of decision 3's note, by the `InstanceRule` `BranchesNeedOwners` on
 * `main` (ADR-0090); from then on the table holds as written, so a Maintainer
 * of every branch alone changes such a branch. `GET /discover` says which
 * (`ownerlessBranches`). A
 * requirement for such a branch is not in that window: it binds what reaches
 * the branch by merge, and no one has yet claimed the branch, so only a
 * maintainer writes one (chosen 2026-11-13; an Owner grant on the branch
 * opens it). The check runs on a remote hub under every resolver; a
 * workspace hub does not
 * authorize (decision 9), it only keeps each workspace to its owner (below).
 * On a remote hub an agent's own credential may read and never write
 * (ADR-0067 decision 10). The operator tools are outside the API and outside
 * this (ADR-0062). An agent acting for a person may do what the person may
 * (ADR-0067 decision 3): the person's grants are read, the agent's never. A
 * service relaying a person's earlier work (ADR-0067 decision 5, since
 * 2026-11-05) writes documents only, to a branch its Relay grant covers, and
 * then as the person: the person's grants decide, the service's grant bounds.
 */
export type Operation =
  | { permission: 'create'; branch: string }
  | { permission: 'write'; branch: string }
  | { permission: 'merge'; branch: string }
  | { permission: 'delete'; branch: string }
  | { permission: 'grant'; role: GrantRole; branch?: string }
  /** Putting an `InstanceRule` in force (ADR-0090 decision 2). */
  | { permission: 'write_rule'; rule: string }
  | { permission: 'register'; agent: boolean }
  | { permission: 'list_users' }
  /** Correcting the record of `user` on `main`: its name, email and institution (GitHub issue #279). */
  | { permission: 'correct_user'; user: string }
  /** Ending the registration of `user`, reading whether it is ended, or restoring it (ADR-0092 decision 3). */
  | { permission: 'end_registration'; user: string }
  /** Every rule over every document on `branch`, as the operator's `check` runs it (ADR-0062, note of 2026-12-14). */
  | { permission: 'check_branch'; branch: string }
  /** A `CheckRequirement` for merges into `branch` (`main` when the record names none); `locked` when the record written or replaced is. */
  | { permission: 'write_requirement'; branch: string; locked: boolean }
  /** A check run about a commit on `branch` (ADR-0070 decision 4). */
  | { permission: 'report_check'; branch: string }
  /** Overriding a required check on a merge into `branch` (ADR-0070 decision 6); `locked` when a requirement it overrides is. */
  | { permission: 'override_check'; branch: string; check: string; locked: boolean }
  /** Opening a merge request from `branch` (ADR-0072 decision 6); `owner` is the workspace's owner when the source is a workspace. */
  | { permission: 'open_request'; branch: string; owner?: string }
  /** Closing a request unmerged: `branch` is its target, `source` its source, `openedBy` whoever opened it, `owner` the source workspace's owner when it is one. */
  | { permission: 'close_request'; branch: string; source: string; openedBy: string; owner?: string }
  /** Linking a workspace, unlinking it, or listing one person's; `owner` is whose it is, absent when everyone's are listed. */
  | { permission: 'link_workspace' | 'unlink_workspace' | 'list_workspaces'; workspace?: string; owner?: string }
  /** Recording an existing branch as a workspace (decision 7). */
  | { permission: 'adopt_workspace'; branch: string };

declare module 'hono' {
  interface ContextVariableMap {
    /** The grants in force on `main`, read once per request. */
    grants?: GrantDocument[];
  }
}

/** The grants in force on `main` at the request's time, read once per request. */
export async function activeGrants(c: Context): Promise<GrantDocument[]> {
  const kept = c.get('grants');
  if (kept) return kept;
  const { grants } = await grantsAt(registry(c));
  const now = Date.now();
  const active = grants.filter((grant) => isActive(grant, now));
  c.set('grants', active);
  return active;
}

/**
 * Why `who` may not perform `op` given the grants in force; undefined when
 * they may. `windowOpen` is whether a branch with no Owner in force is open to
 * any registered User (ADR-0090); `refusalAsked` asks for it only where the
 * answer turns on it.
 */
function refusal(who: ResolvedUser, op: Operation, grants: GrantDocument[], windowOpen: boolean): string | undefined {
  const mine = grants.filter((grant) => grant.user === who.id);
  const has = (role: GrantRole, branch?: string): boolean =>
    mine.some((grant) => grant.role === role && (branch === undefined ? grant.branch === undefined : grant.branch === branch));
  const admin = mine.some((grant) => grant.role === 'Administrator');
  const maintains = (branch: string): boolean => has('Maintainer', branch) || has('Maintainer');
  const owns = (branch: string): boolean => has('Owner', branch);
  const open = (branch: string): boolean => windowOpen && !grants.some((grant) => grant.role === 'Owner' && grant.branch === branch);

  switch (op.permission) {
    case 'create':
      return undefined; // any registered User; whoever creates a branch owns it (decision 3)
    case 'write':
    case 'merge': {
      const verb = op.permission === 'write' ? 'write to' : 'merge into';
      if (op.branch === REGISTRY_BRANCH) {
        return maintains(REGISTRY_BRANCH) ? undefined : `${verb} ${REGISTRY_BRANCH} needs Maintainer of ${REGISTRY_BRANCH} or of every branch`;
      }
      return owns(op.branch) || maintains(op.branch) || open(op.branch)
        ? undefined
        : `${verb} branch ${op.branch} needs its Owner, or Maintainer of it or of every branch`;
    }
    case 'delete':
      return owns(op.branch) || maintains(op.branch) || open(op.branch)
        ? undefined
        : `deleting branch ${op.branch} needs its Owner, or Maintainer of it or of every branch`;
    case 'grant':
      if (op.role === 'Maintainer' && op.branch !== undefined) {
        return owns(op.branch) || admin ? undefined : `granting or revoking Maintainer on branch ${op.branch} needs its Owner or an Administrator`;
      }
      return admin ? undefined : `granting or revoking ${op.role}${op.branch === undefined ? ' on every branch' : ''} needs an Administrator`;
    case 'register':
      if (op.agent) return isAgentExternalId(who.user.externalId) ? 'registering an agent needs a person' : undefined;
      return admin ? undefined : 'registering a person needs an Administrator';
    case 'write_rule':
      return admin ? undefined : `putting the rule ${op.rule} in force for the instance needs an Administrator`;
    case 'end_registration':
      return admin ? undefined : 'ending or restoring a registration needs an Administrator';
    case 'correct_user':
      return admin ? undefined : 'correcting the record of a User needs an Administrator';
    case 'check_branch':
      return admin ? undefined : `reading what breaks a rule on ${op.branch} needs an Administrator`;
    case 'list_users':
      return maintains(REGISTRY_BRANCH) || admin ? undefined : `listing users needs Maintainer of ${REGISTRY_BRANCH} or an Administrator`;
    case 'override_check':
      // The merge itself is checked first, so only the lock is left to judge.
      return !op.locked || admin ? undefined : `overriding ${op.check}, a locked requirement, needs an Administrator`;
    case 'report_check':
      return undefined; // any identity that may read; whether the run counts is the gate's (ADR-0070 decisions 4 and 6)
    case 'write_requirement': {
      if (op.locked) return admin ? undefined : 'writing a locked requirement, which binds merges into every branch, needs an Administrator';
      if (op.branch === REGISTRY_BRANCH) {
        return maintains(REGISTRY_BRANCH) ? undefined : `requiring a check of merges into ${REGISTRY_BRANCH} needs Maintainer of ${REGISTRY_BRANCH} or of every branch`;
      }
      return owns(op.branch) || maintains(op.branch) ? undefined : `requiring a check of merges into branch ${op.branch} needs its Owner, or Maintainer of it or of every branch`;
    }
    case 'open_request': {
      // A workspace is personal: only its owner writes it, so only its owner sends its work on (ADR-0072 decisions 1 and 6).
      if (op.owner !== undefined) return who.id === op.owner ? undefined : `opening a merge request from the workspace ${op.branch} needs its owner`;
      if (op.branch === REGISTRY_BRANCH) {
        return maintains(REGISTRY_BRANCH) ? undefined : `opening a merge request from ${REGISTRY_BRANCH} needs Maintainer of ${REGISTRY_BRANCH} or of every branch`;
      }
      return owns(op.branch) || maintains(op.branch) || open(op.branch)
        ? undefined
        : `opening a merge request from branch ${op.branch} needs the right to write it: its Owner, or Maintainer of it or of every branch`;
    }
    case 'close_request': {
      if (who.id === op.openedBy || who.id === op.owner || owns(op.source)) return undefined;
      const mayMerge = op.branch === REGISTRY_BRANCH ? maintains(REGISTRY_BRANCH) : owns(op.branch) || maintains(op.branch) || open(op.branch);
      return mayMerge ? undefined : `closing this merge request needs its opener, the owner of ${op.source}, or whoever may merge into ${op.branch}`;
    }
    case 'link_workspace':
      return who.id === op.owner ? undefined : `linking the workspace ${op.workspace} needs its owner`;
    case 'unlink_workspace':
      return who.id === op.owner || admin ? undefined : `unlinking the workspace ${op.workspace} needs its owner or an Administrator`;
    case 'list_workspaces':
      return (op.owner !== undefined && who.id === op.owner) || admin ? undefined : "listing workspaces other than one's own needs an Administrator";
    case 'adopt_workspace':
      return owns(op.branch) ? undefined : `recording branch ${op.branch} as a workspace needs its Owner`;
  }
}

/**
 * `refusal`, reading whether the migration window is open only when that
 * decides: when the grants alone refuse what an open window would allow. Read
 * after the grants, never before: a window closed and then a grant revoked
 * cannot be seen as the revocation alone, which would open the branch to
 * everyone. `windowOpen` is the remote's `InstanceRule` here and its discovery
 * on a workspace hub (workspace/requests.ts).
 */
export async function refusalAsked(who: ResolvedUser, op: Operation, grants: GrantDocument[], windowOpen: () => Promise<boolean>): Promise<string | undefined> {
  const why = refusal(who, op, grants, false);
  if (why === undefined || refusal(who, op, grants, true) !== undefined) return why;
  return (await windowOpen()) ? undefined : why;
}

/** Whether a branch with no Owner is open to any registered User on this hub: until the administrator closes the window (ADR-0090). */
const windowOpenOn = (main: DocumentReader) => async (): Promise<boolean> => !(await ruleInForce(main, 'BranchesNeedOwners'));

/**
 * The read ADR-0068 decision 4's note keeps for maintainers of `main` and
 * administrators under `oidc`, where anyone with a token may read: the list
 * of everyone registered, by `GET /users` or `GET /documents/User`. The full
 * export is served to anyone, with the users its records name only, unless
 * the caller may list (`mayListUsers`; the note of 2026-11-05). Under
 * `header` nothing is checked, as the note says. On a workspace hub, which
 * runs under `header`, likewise.
 */
export async function requireReadPermission(c: Context, op: { permission: 'list_users' }): Promise<void> {
  if (hubOf(c).identity !== 'oidc') return;
  const who = await resolveUser(c);
  await requirePermission(c, who, op);
}

/**
 * Whether the caller may read the registry of everyone registered: under
 * `header` anyone, under `oidc` a maintainer of `main` or an administrator,
 * never a service's own credential (decision 4's note of 2026-11-05: a
 * `full` export to anyone else carries only the users its records name), and
 * never a relay, whoever it names: a relay delivers documents and reads no
 * registry by the person's grants (ADR-0067 decision 5; the 2026-11-09
 * review's A2).
 */
export async function mayListUsers(c: Context): Promise<boolean> {
  if (hubOf(c).identity !== 'oidc') return true;
  const who = await resolveUser(c);
  if (isAgentExternalId(who.user.externalId) && !who.onBehalfOf) return false;
  if (who.relayedBy) return false;
  return refusal(principalOf(who), { permission: 'list_users' }, await activeGrants(c), false) === undefined;
}

/** The ids named at a commit, kept by the commit (a read at a commit never changes, ADR-0025); a read in flight is shared. */
const namedAt = new CommitMemo<Promise<Set<string>>>(50);

function namedAtCommit(at: DocumentReader, commit: string): Promise<Set<string>> {
  const key = CommitMemo.key(commit);
  const kept = namedAt.get(key);
  if (kept) return kept;
  const reading = at.allDocuments().then(({ documents }) => referencedIds(documents));
  namedAt.set(key, reading);
  // A failed read is not kept: the next request reads again.
  reading.catch(() => {
    if (namedAt.get(key) === reading) namedAt.delete(key);
  });
  return reading;
}

/**
 * The read of one `User`'s record, or of its history or a diff of it (ADR-0068
 * decision 4, note of 2026-12-16). The list is kept for maintainers of `main`
 * and administrators, but the ids of everyone registered are in `main`'s log,
 * so an open read by id would be the list one record at a time. Anyone who may
 * not list reads their own record, an agent's, or a person's the records at
 * the head of `branch` name: the boundary the export's `full` profile draws
 * (`withoutUnreferencedUsers`). Anyone else's is 403 `forbidden`, as the list is.
 *
 * Judged at a branch's head, `main`'s for a read at a commit or a diff, never
 * at a commit the caller picks: a head moves only by a write, so a reader
 * makes at most one scan of the branch per write, and requests together share
 * it (the code review of PR #269). `record` is the document the route read
 * already, when it did.
 *
 * A later form asks the store which records name the id, by template over
 * each field that references `User` (`CLASS_FIELDS` gives them); but
 * `createdBy`, `attestedBy` and `decidedBy` are `Optional` and `relayedUsers`
 * a `Set`, on which a template was a 500 on 12.0.7 (check Y2, Y3), so that
 * form needs those probes run again, or a WOQL query over the adapter, as a
 * lettered check first.
 */
export async function requireUserRead(c: Context, id: string, branch: string, record?: TerminusDocument): Promise<void> {
  if (await mayListUsers(c)) return;
  const who = await resolveUser(c);
  if (id === who.id || id === principalOf(who).id) return;
  const store = storeFor(c, { branch });
  const held = record ?? (await store.getDocuments([id])).documents[0];
  // No record, nothing to read: the history or the diff of a person who is not there is empty for anyone,
  // and a 403 would only mislead (no route deletes a User; the code review of PR #269).
  if (!held || isAgentExternalId(held.externalId)) return;
  const head = (await store.head())?.id;
  if (head && (await namedAtCommit(store.at({ commit: head }), head)).has(id)) return;
  throw new ApiError(
    403,
    'forbidden',
    `${who.user.externalId} may read their own record, an agent's, or a person's the records on ${branch} name; anyone else's is the user list's (ADR-0068 decision 4, note of 2026-12-16)`,
    { permission: 'list_users' }
  );
}

/** Refuses with 403 `forbidden` when `who` may not perform `op` on this hub. */
export async function requirePermission(c: Context, who: ResolvedUser, op: Operation): Promise<void> {
  const hub = hubOf(c);
  if (hub.role !== 'remote') return requireWorkspaceOwner(hub, who, op); // decision 9: a workspace hub leaves authority to its remote
  const { permission, ...rest } = op;
  // ADR-0067 decision 10: an agent's own work reaches a remote hub only as a
  // workspace hub's push, acting for a person; an agent as the credential
  // itself may read, never write. A check run is not a write to the graph, so
  // a service posts one under its own credential (ADR-0070 decision 4).
  if (isAgentExternalId(who.user.externalId) && !who.onBehalfOf && permission !== 'report_check') {
    throw new ApiError(
      403,
      'forbidden',
      `${who.user.externalId} is an agent; an agent's own work reaches a remote hub only through a workspace hub's push, acting for a person (ADR-0067 decision 10)`,
      { permission, ...rest, credential: who.user.externalId }
    );
  }
  const grants = await activeGrants(c);
  // ADR-0067 decision 5: a relay delivers a person's documents, to a branch its
  // Relay grant covers; the person's own grants then decide the write, as for
  // anyone. Nothing else is done by relay: not a branch, a merge, a grant.
  if (who.relayedBy) {
    const relayedBy = who.relayedBy.user.externalId;
    if (permission !== 'write') {
      throw new ApiError(403, 'forbidden', `${relayedBy} relays ${who.user.externalId}'s earlier work as documents; ${permission} is not a relayed action (ADR-0067 decision 5)`, {
        permission,
        ...rest,
        reason: 'relay',
        relayed: who.user.externalId,
      });
    }
    const covers = grants.some(
      (grant) =>
        grant.role === 'Relay' &&
        grant.user === who.relayedBy!.id &&
        (grant.branch === undefined || grant.branch === op.branch) &&
        (grant.relayedUsers === undefined || grant.relayedUsers.includes(who.id))
    );
    if (!covers) {
      throw new ApiError(403, 'forbidden', `${relayedBy}'s Relay grant does not cover branch ${op.branch} for ${who.user.externalId} (ADR-0067 decision 5)`, {
        permission,
        ...rest,
        reason: 'relay',
        relayed: who.user.externalId,
      });
    }
  }
  const principal = principalOf(who);
  const why = await refusalAsked(principal, op, grants, windowOpenOn(registry(c)));
  if (why === undefined) return;
  throw new ApiError(403, 'forbidden', `${principal.user.externalId} may not: ${why} (ADR-0068 decision 4)`, { permission, ...rest });
}

/**
 * A workspace hub's one rule (docs/workspace-hub-plan.md §7, decided
 * 2026-11-01): a workspace is written by its owner, or by an agent acting for
 * its owner; a request as anyone else is 403 `forbidden` naming the owner. A
 * branch with no workspace record (a scratch branch) is open, as the hub
 * holds one person's work and no grants.
 */
async function requireWorkspaceOwner(hub: HubConfig, who: ResolvedUser, op: Operation): Promise<void> {
  if (!('branch' in op) || op.branch === undefined) return;
  const record = await hub.workspaces?.get(op.branch);
  const principal = principalOf(who);
  if (!record || principal.id === record.owner) return;
  const { permission, ...rest } = op;
  throw new ApiError(403, 'forbidden', `${principal.user.externalId} may not ${permission} ${op.branch}: this workspace is ${record.ownerExternalId}'s`, {
    permission,
    ...rest,
    owner: record.ownerExternalId,
  });
}

/**
 * The operation a document's write needs, for the classes judged by the
 * record rather than by the branch they are written to: each lives on `main`
 * and names inside itself the branch it concerns, so the right to write
 * `main` is not what it takes (`livesOnMain` in classes.ts holds the same
 * classes, and `User`, which only the users routes write). A class absent here needs the
 * right to write the branch. One entry per class, as the invariants engine
 * maps a class to its validator; the next record-judged class is an entry.
 * `main` is the registry at the request's time, read only when the write is
 * for `main`: elsewhere constraint 23 refuses the write whatever is found.
 */
const OPERATION_FOR: Record<string, (doc: TerminusDocument, main: DocumentReader | undefined) => Operation | Promise<Operation>> = {
  Grant: (doc) => ({ permission: 'grant', role: doc.role as GrantRole, branch: doc.branch as string | undefined }),
  InstanceRule: (doc) => ({ permission: 'write_rule', rule: String(doc.rule) }),
  // A requirement's `locked` is not in its key, so the record it replaces is read: unlocking needs what locking did (ADR-0070 decision 5).
  CheckRequirement: async (doc, main) => {
    const replaced = main ? await findExisting(main, doc) : undefined;
    return { permission: 'write_requirement', branch: (doc.branch as string | undefined) ?? REGISTRY_BRANCH, locked: doc.locked === true || replaced?.locked === true };
  },
};

/**
 * The permissions a document write needs: each document's own operation
 * (`OPERATION_FOR`), or the right to write the branch for any other class,
 * asked once. Checked after the shape, so the fields are known, and before
 * the write's queue, as the grants are read: a lock or a revocation landing
 * between this read and the write is unseen, a window open since 2026-11-01
 * that the queue does not close; authorizing inside the pipeline after its
 * own replace lookup would close it, and waits for the race to be seen
 * (ADR-0070, note of 2026-11-13).
 */
export async function requireWrite(c: Context, who: ResolvedUser, branch: string, documents: TerminusDocument[]): Promise<void> {
  const main = branch === REGISTRY_BRANCH ? registry(c) : undefined;
  let needsBranch = false;
  for (const doc of documents) {
    const operationFor = OPERATION_FOR[doc['@type']];
    if (operationFor) await requirePermission(c, who, await operationFor(doc, main));
    else needsBranch = true;
  }
  if (needsBranch) await requirePermission(c, who, { permission: 'write', branch });
}

/** What `GET /discover` says of a branch with no Owner on a remote hub (ADR-0090 decision 3). */
export type OwnerlessBranches = 'writable' | 'closed';

export const ownerlessBranches = async (main: DocumentReader): Promise<OwnerlessBranches> =>
  (await windowOpenOn(main)()) ? 'writable' : 'closed';
