import { canonical } from '../api/fragments';
import { grantsAt, isActive, recordsName, revokeGrantsNaming, type GrantDocument } from '../api/grants';
import { findUserByExternalId, identityKey, REGISTRY_BRANCH, type ResolvedUser } from '../api/identity';
import { endedAt } from '../api/registrations';
import { createOperatorStore, createStore, type Commit, type OperatorStore, type TerminusDocument } from '../api/store';
import { carriedCopies, twinOf } from '../api/userEdits';
import { parseDocuments, writeDocuments, type WriteResult } from '../api/write';

/**
 * `delete` and `put` (ADR-0062 decisions 4, 5 and 7): repairs the plugin API
 * refuses, each a new commit on the branch it repairs, authored by the
 * operator's own `User` with the reason as the message. History is never
 * rewritten (ADR-0025 decision 6); the store's own checks are the floor
 * (decision 3), so a delete of a referenced document is refused by the store.
 *
 * Every repair commit is marked in its metadata, so a reader of the log can
 * tell an operator's commit from a plugin's without parsing its message:
 *
 *   { "armature": { "operator": { "tool": "put", "rulesSkipped": false } } }
 *
 * beside the merge route's `mergeSource`. The document API ignores commit
 * metadata (check V4) and `apply` stores it (V2), so a repair is made on a
 * transient branch cut at the target's head and applied onto the target as
 * one commit (check AF). The transient commit stays readable by id on no
 * branch (AF3); `/api/history` entries carry no metadata (V3c), so the marker
 * is read from the log or a branch's head.
 */

export class OperatorError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OperatorError';
  }
}

/**
 * Branch name prefixes the tests and the global setup use for scratch
 * branches, and the operator's own transient branches, which a repair deletes
 * when it ends and a crashed one may leave behind.
 */
export const SCRATCH_PREFIXES: readonly string[] = ['test-', 'warmup-', 'anon-', 'future-', 'operator-'];

export interface OperatorMarker {
  tool: 'delete' | 'put';
  rulesSkipped: boolean;
}

/** The metadata an operator commit carries. */
export const operatorMetadata = (marker: OperatorMarker) => ({ armature: { operator: marker } });

/**
 * One repair as one marked commit on `branch`. `change` makes it on a
 * transient branch cut at the head; the difference is applied onto `branch`
 * with the marker. A branch that moved meanwhile is refused rather than
 * merged, since a checked write was checked against the head it started from.
 */
async function asOperatorCommit<T>(
  branch: string,
  who: ResolvedUser,
  message: string,
  marker: OperatorMarker,
  change: (transient: OperatorStore) => Promise<T>
): Promise<{ commit: string; base: Commit; result: T }> {
  const target = createOperatorStore({ branch });
  const base = await target.head();
  if (!base) throw new OperatorError(`Branch ${branch} has no commits`);
  const name = `operator-${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}`;
  await target.createBranch(name, { commit: base.id });
  try {
    const transient = createOperatorStore({ branch: name });
    const result = await change(transient);
    const source = await transient.head();
    if (!source || source.id === base.id) throw new OperatorError('The repair changed nothing');
    const now = await target.head();
    if (now?.id !== base.id) {
      throw new OperatorError(`${branch} moved during the repair (from ${base.id} to ${now?.id}); run it again`);
    }
    const applied = await target.apply(branch, {
      base: base.id,
      source: source.id,
      author: who.id,
      message,
      metadata: operatorMetadata(marker),
    });
    if (!applied.ok) throw new OperatorError(`The repair conflicts with ${branch}: ${JSON.stringify(applied.witnesses)}`);
    return { commit: applied.commit, base, result };
  } finally {
    await target.deleteBranch(name).catch(() => undefined);
  }
}

/**
 * The operator as a registered `User` on `main` (decision 4). An operator
 * registers like anyone else; an unknown externalId is refused rather than
 * registered, since a repair names who made it.
 */
export async function operatorIdentity(externalId: string): Promise<ResolvedUser> {
  const { user } = await findUserByExternalId(createStore({ branch: REGISTRY_BRANCH }), externalId);
  if (!user) {
    throw new OperatorError(`No User with externalId ${externalId} is registered on ${REGISTRY_BRANCH}; register through POST /api/v1/users first`);
  }
  return { id: user['@id'], user };
}

const needReason = (reason: string): string => {
  const trimmed = reason.trim();
  if (!trimmed) throw new OperatorError('A repair needs a reason; it is the commit message');
  return trimmed;
};

export interface DeleteResult {
  commit: string;
  /** The head before the delete, at which the document stays readable (check AC3). */
  before?: Commit;
}

/** One document deleted as a commit (decision 5.2). The store refuses a referenced one (check AC1). */
export async function deleteDocument(opts: { branch: string; id: string; as: string; reason: string }): Promise<DeleteResult> {
  const message = needReason(opts.reason);
  const who = await operatorIdentity(opts.as);
  const { commit, base } = await asOperatorCommit(opts.branch, who, message, { tool: 'delete', rulesSkipped: false }, (transient) =>
    transient.deleteDocument(opts.id, { author: who.id, message })
  );
  return { commit, before: base };
}

/** A scratch name: one with a scratch prefix, or a workspace branch `<handle>_<name>` whose name has one. */
export const isScratchName = (name: string): boolean => {
  const bare = name.includes('_') ? name.slice(name.indexOf('_') + 1) : name;
  return SCRATCH_PREFIXES.some((p) => name.startsWith(p) || bare.startsWith(p));
};

/**
 * A scratch branch deleted (decision 7): only a name with a scratch prefix,
 * never a branch holding design work, which is process data to name rather
 * than delete. The grants naming the branch are revoked first, and its
 * workspace record and open merge requests closed (ADR-0072), as a marked
 * commit on `main` by the operator (ADR-0068 decision 3: revoke, then
 * delete), when there are any. The deletion itself makes no commit; the
 * branch's commits stay readable by id (check T2), so the head is returned
 * for the record.
 */
export async function deleteScratchBranch(name: string, opts: { as: string }): Promise<{ head?: Commit; revoked: string[] }> {
  if (!isScratchName(name)) {
    throw new OperatorError(`${name} is not a scratch branch (its name must start with ${SCRATCH_PREFIXES.join(', ')}); name an abandoned exploration, do not delete it`);
  }
  const who = await operatorIdentity(opts.as);
  const main = createOperatorStore({ branch: REGISTRY_BRANCH });
  let revoked: string[] = [];
  if (await recordsName(main, name)) {
    const message = 'Scratch branch deleted';
    ({ result: { revoked } } = await asOperatorCommit(REGISTRY_BRANCH, who, message, { tool: 'delete', rulesSkipped: false }, (transient) =>
      revokeGrantsNaming(who, name, message, { main, write: transient })
    ));
  }
  const store = createOperatorStore({ branch: name });
  const head = await store.head();
  await store.deleteBranch(name);
  return { head, revoked };
}

/**
 * What a `put` of `User` documents on `main` may not do, checked or unchecked alike: the two
 * refusals `PUT /users/:id` makes too, whose reasons are `../api/userEdits.ts`. A batch is also
 * held to one `User` per identity among the documents it writes.
 */
async function requireUsersWritable(documents: readonly TerminusDocument[]): Promise<void> {
  const users = documents.filter((doc) => doc['@type'] === 'User');
  if (!users.length) return;
  const main = createOperatorStore({ branch: REGISTRY_BRANCH });
  const held = (await main.queryDocuments('User', {})).documents;
  const written = new Map<string, string>();
  for (const user of users) {
    const key = identityKey(user);
    const other = twinOf(user, held) ?? (written.has(key) && written.get(key) !== user['@id'] ? written.get(key) : undefined);
    if (other) {
      throw new OperatorError(
        `${other} is already registered as ${String(user.externalId)}${typeof user.issuer === 'string' ? ` at ${user.issuer}` : ''}; one person is one User on ${REGISTRY_BRANCH} (ADR-0032 decision 2), so correct that one or delete it first`
      );
    }
    written.set(key, user['@id']);
  }
  // The store's write replaces the whole record, so the input is compared whole, as `PUT /users/:id`
  // compares its own: a field left out is removed, and that is an edit too (GitHub issue #448).
  const edited = users.filter((user) => {
    const before = held.find((u) => u['@id'] === user['@id']);
    return before !== undefined && canonical(user) !== canonical(before);
  });
  const carried = await carriedCopies(main, edited.map((user) => user['@id']));
  if (carried.length) {
    throw new OperatorError(
      carried
        .map(({ branch, users: ids }) => `Branch ${branch} holds a copy of ${ids.join(', ')} that was carried there after the branch was cut`)
        .join('; ') +
        `; an edit on ${REGISTRY_BRANCH} would conflict at every merge of ${carried.length === 1 ? 'that branch' : 'those branches'}, and nothing could then resolve it (ADR-0032 decision 6). Merge or delete ${carried.map(({ branch }) => branch).join(', ')} first, then run this again`
    );
  }
}

/** What a commit made without the hub's rules says about itself (decision 4). */
export const UNCHECKED_NOTE = "[operator: the hub's rules were skipped]";

/**
 * One document or a batch through the write pipeline (decision 5.3), exactly
 * as on /api/v1 but authored by the operator, and taking `User` documents too,
 * which no document route writes: the `issuer` a person signs in with added
 * (ADR-0067 decision 1; the rehearsal of 2026-11-05 found the ADR's promise
 * unkept) or their `externalId` changed, which `PUT /users/:id` leaves to the
 * operator, or a first administrator, and `RegistrationEnd`, the way back for an
 * instance with no administrator who can act. The route shows the grants a
 * restore brings back and waits for an answer; this asks nothing, so it says
 * which they were (ADR-0092 decision 7). `unchecked` skips the hub's rules, never shape,
 * provenance or the store's checks, and the message says so; run `check`
 * afterward.
 */
export async function putDocuments(opts: {
  branch: string;
  documents: unknown[];
  as: string;
  reason: string;
  unchecked?: boolean;
}): Promise<WriteResult & { restored: RestoredRegistration[] }> {
  const reason = needReason(opts.reason);
  if (!opts.documents.length) throw new OperatorError('Nothing to write: the input holds no documents');
  const documents = parseDocuments(opts.documents, { operator: true });
  const who = (await firstPerson(opts.branch, opts.as, documents)) ?? (await operatorIdentity(opts.as));
  if (opts.branch === REGISTRY_BRANCH) await requireUsersWritable(documents);
  const restored = opts.branch === REGISTRY_BRANCH ? await restoredBy(documents) : [];
  const message = opts.unchecked ? `${reason} ${UNCHECKED_NOTE}` : reason;
  const { commit, result } = await asOperatorCommit(
    opts.branch,
    who,
    message,
    { tool: 'put', rulesSkipped: opts.unchecked === true },
    (transient) =>
      writeDocuments(documents, { branch: transient, target: opts.branch, who, message, invariants: opts.unchecked ? 'skip' : 'check' })
  );
  // The ids as the transient write minted them; the commit is the target's.
  return { commit, ids: result.ids, restored };
}

/**
 * The first person of an instance with no seed: on a `main` that holds no
 * `User` at all, `--as` names the `User` this very `put` registers, with its
 * `@id` (the class's key is Random, and the commit's author and every
 * `createdBy` name it in the same write). Nobody could be named otherwise:
 * `POST /users` needs an administrator, and `--as` a registered person, so
 * docs/deployment.md's first administrator "when the seed is not used" could
 * not be written (found loading a seedless store, 2026-12-29). Once anyone is
 * registered, or on any other branch, `--as` goes through `operatorIdentity`.
 */
async function firstPerson(branch: string, externalId: string, documents: readonly TerminusDocument[]): Promise<ResolvedUser | undefined> {
  if (branch !== REGISTRY_BRANCH) return undefined;
  const { documents: registered } = await createStore({ branch: REGISTRY_BRANCH }).queryDocuments('User', {}, { count: 1 });
  if (registered.length) return undefined;
  const user = documents.find((doc) => doc['@type'] === 'User' && doc.externalId === externalId);
  if (!user || typeof user['@id'] !== 'string') {
    throw new OperatorError(
      `No User is registered on ${REGISTRY_BRANCH} yet, so --as names the first person this put registers: include their User, with its @id and externalId ${externalId}`
    );
  }
  return { id: user['@id'], user: user as ResolvedUser['user'] };
}

/** A registration a `put` takes the end of back, with the grants in force that come back with it. */
export interface RestoredRegistration {
  user: string;
  grants: GrantDocument[];
}

/** The registrations these documents restore: each ended on `main` now, and written `Revoked`. */
async function restoredBy(documents: readonly TerminusDocument[]): Promise<RestoredRegistration[]> {
  const ends = documents.filter((doc) => doc['@type'] === 'RegistrationEnd' && doc.status === 'Revoked');
  if (!ends.length) return [];
  const main = createStore({ branch: REGISTRY_BRANCH });
  const [ended, { grants }] = await Promise.all([endedAt(main), grantsAt(main)]);
  return ends
    .map((doc) => String(doc.user))
    .filter((user) => ended.has(user))
    .map((user) => ({ user, grants: grants.filter((grant) => grant.user === user && isActive(grant)) }));
}
