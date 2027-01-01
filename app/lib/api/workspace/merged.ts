import type { ArmatureClient } from '@armatureproject/client';
import type { ClassName } from '@armatureproject/types';
import type { HubConfig } from '../config';
import { ApiError } from '../errors';
import { referencedIds } from '../export/exporter';
import { canonical } from '../fragments';
import { changesOf, createOperatorStore, isRecord, type Commit, type OperatorStore, type TerminusDocument } from '../store';
import { localCommitsSince } from './commits';
import { emptyPushTable, parentOf, type BringingIn, type PushedCommit, type PushTable, type WorkspaceRecord, type WorkspaceRecords } from './records';
import { fromRemote, remoteCommitOf } from './remote';
import { normalizeSchema, schemaRelation } from '../schemaChange';
import { SCHEMA_FOR_TRAILER, trailerValue, withTrailer } from '../trailers';

/**
 * The remote's merge of a workspace's parent into it (`main`, until a
 * workspace is made from another branch; ADR-0065 decision 6, later change of
 * 2026-11-18), written here: the documents
 * it changed as one local commit the push table maps to the merge commit
 * (`./bringIn.ts` says why outside the pipeline), and the settling of a
 * bring-in that did not finish.
 *
 * A bring-in is three steps that cannot be one: the remote merges, this hub
 * reads back what changed, and writes it with the table's entry. Until
 * 2026-11-11 a connection dropped after the first, or a process ended between
 * them, left the remote one commit ahead of a table that did not know it, and
 * every later bring-in and push was the remote's 412 with no way on (the
 * 2026-11-09 review's W4, "related"; its W8 counts it among the workspaces
 * that can never be pushed). So a marker, `bringingIn` in `push.json`, is
 * written before the request, as push writes `inFlight`: the remote commit the
 * merge was conditioned on and the local head it was made over. It gains the
 * merge commit when the remote answers and goes when the entry is written or
 * the remote refuses. A marker still there is settled by the next bring-in or
 * push, before anything else, here:
 *
 * - With no merge commit, the remote is asked: its branch still at the
 *   commit named means the merge never landed, and the marker goes. Otherwise
 *   the commit directly after it in the remote's log is the merge when it
 *   carries a merge's metadata; any other commit is someone else's write, the
 *   merge was refused for it, and the marker goes, leaving the 412 a moved
 *   branch has always been.
 * - With the merge commit, what it changed is read and written as the
 *   bring-in would have. A local commit made since the marker that holds
 *   exactly those documents is that write, ended before its entry, and is
 *   taken as it is: by its content, never its message, which a tool could
 *   write (`./records.ts`).
 * - Local commits a tool made since the marker stay where they are, unpushed,
 *   and what the merge changed is written after them, which leaves the same
 *   documents as the remote will hold once they are pushed after the merge,
 *   provided none of them changed a document the merge changed. Where one
 *   did, the two orders differ on that document and no merge runs here to say
 *   how (ADR-0065 decision 3): 409 `unpushed_commits` naming the documents,
 *   the marker kept. That workspace is as stuck as it was before the marker
 *   existed, and waits for the review's D6.
 * - With no marker, one case is still settled: the remote branch moved past
 *   the last commit pushed by exactly one commit, a merge's schema commit
 *   (`Armature-Schema-For`; ADR-0095 decision 2). The merge wrote it and then
 *   failed to land, and the remote's refusal took the marker away (GitHub
 *   issue #398). Only this hub writes that trailer, and only this installation
 *   writes a linked workspace's branch (ADR-0072 decision 3), so the commit is
 *   this workspace's own update stopped halfway: the marker it would have left
 *   is made again, and the update settles at the schema commit.
 *
 * Everything here runs holding the workspace's write queue.
 */

const typeOf = (id: string): ClassName => id.split('/')[0] as ClassName;
const LOG_PAGE = 100;
/** How far back the remote's log is read for the commit a marker names, as push's recovery reads it. */
const RECOVERY_PAGES = 50;

/** The message of the local commit holding what a merge changed. */
const broughtInMessage = (record: WorkspaceRecord, merge: string) => `Update from ${parentOf(record)} at ${record.remote}: the instance's commit ${merge}`;

/**
 * The hub's own records on `main`, which a merge from a parent carries into a branch as `main` held them
 * (ADR-0072): the remote's alone, as the clone leaves them out (no export slice holds them), so they are
 * not written here either.
 */
const REMOTE_ONLY_CLASSES = new Set(['Workspace', 'MergeRequest']);

/** The documents the remote branch changed between two of its commits, read at the later one. */
async function changedDocuments(hub: HubConfig, remote: ArmatureClient, branch: string, since: string, at: string): Promise<TerminusDocument[]> {
  const all = (await fromRemote(hub, () => remote.branches.changes(branch, since))).data.changes;
  const changes = all.filter((change) => !REMOTE_ONLY_CLASSES.has(typeOf(change.id)));
  const deleted = changes.filter((change) => change.op === 'delete');
  if (deleted.length) {
    throw new Error(`The instance's merge deleted ${deleted.map((d) => d.id).join(', ')}, which no route of the API does; updating from it is not supported`);
  }
  const documents: TerminusDocument[] = [];
  for (const change of changes) {
    try {
      documents.push((await fromRemote(hub, () => remote.documents.get(typeOf(change.id), change.id, { ref: at }))).data as unknown as TerminusDocument);
    } catch (err) {
      // A person the remote's records do not name, such as one registered at a first sign-in, is the
      // registry's under oidc and is refused to an owner who may not list it (ADR-0068 decision 4, note
      // of 2026-12-16). Nothing here names them, so nothing needs their record: it stays on the remote,
      // as the clone leaves such people there (the note of 2026-11-05).
      if (typeOf(change.id) === 'User' && err instanceof ApiError && err.status === 403 && err.details?.permission === 'list_users') continue;
      throw err;
    }
  }
  return documents;
}

/**
 * The people `documents` name whom the workspace lacked at `localHead` and the documents do not carry,
 * read from the remote at the branch's head, where the merged records name them. A person skipped at an
 * earlier update, as one the remote's records did not yet name, or an author named only on a parent other
 * than main (a read at a commit is judged at main's head), arrives this way when a record first names them
 * here: the file-backed store checks no reference's target, so nothing else would bring them (the code
 * review of PR #269). Judged against `localHead`, the state before the update, so a retry reads the same
 * list and `wroteExactly` still recognizes a commit already made.
 */
async function namedUsers(hub: HubConfig, remote: ArmatureClient, local: OperatorStore, branch: string, localHead: string, documents: readonly TerminusDocument[]): Promise<TerminusDocument[]> {
  const carried = new Set(documents.map((doc) => doc['@id']));
  const named = [...referencedIds([...documents])].filter((id) => typeOf(id) === 'User' && !carried.has(id));
  if (!named.length) return [];
  const held = new Set((await local.at({ commit: localHead }).getDocuments(named)).documents.map((doc) => doc['@id']));
  const missing = named.filter((id) => !held.has(id));
  const read: TerminusDocument[] = [];
  for (const id of missing) {
    read.push((await fromRemote(hub, () => remote.documents.get('User', id, { branch }))).data as unknown as TerminusDocument);
  }
  return read;
}

/** Whether a local commit wrote exactly these documents: the same ids, each the same but for the store's nested ids. */
async function wroteExactly(local: OperatorStore, commit: Commit, documents: readonly TerminusDocument[]): Promise<boolean> {
  if (!commit.parent || !documents.length) return false;
  const ids = changesOf(await local.diff(commit.parent, commit.id)).map((change) => change.id);
  if (ids.length !== documents.length) return false;
  const held = new Map((await local.at({ commit: commit.id }).getDocuments(ids)).documents.map((doc) => [doc['@id'], canonical(doc)]));
  return documents.every((doc) => held.get(doc['@id']) === canonical(doc));
}

export interface Merged {
  /** The remote's merge commit. */
  remote: string;
  /** The local commit the table maps to it. */
  local: string;
  documents: TerminusDocument[];
}

/**
 * Writes what the merge commit named in the marker changed, and the table's
 * entry for it, and takes the marker away. `table` is the caller's copy,
 * changed in place and saved.
 */
export async function writeMerged(hub: HubConfig, records: WorkspaceRecords, record: WorkspaceRecord, remote: ArmatureClient, table: PushTable): Promise<Merged> {
  const marker = table.bringingIn;
  if (!marker?.merged) throw new Error(`No merge of ${record.branch} is waiting to be written`);
  const { branch } = record;
  const local = createOperatorStore({ branch }, hub.store());
  const changed = await changedDocuments(hub, remote, branch, marker.ifMatch, marker.merged);
  const documents = [...changed, ...(await namedUsers(hub, remote, local, branch, marker.localHead, changed))];
  // Oldest first: what has been committed here since the marker was written.
  let since = (await localCommitsSince(local, marker.localHead)).reverse();
  let localCommit = marker.localHead;
  // The remote's merge may have brought its parent's schema (ADR-0095 decision 2), and a record of a class this
  // branch's schema lacks may come with it: the local branch takes the remote branch's schema at the merge commit
  // first (decision 5), so its store knows every class it is given, a Hash key's included. Its commit carries the
  // hub's trailer, so an attempt that stopped after it finds it here; the table maps it too (below), so it is never
  // counted unpushed or replayed.
  let localSchema: string | undefined;
  if (since.length && trailerValue(since[0].message, SCHEMA_FOR_TRAILER) === marker.merged) {
    localSchema = since[0].id;
    since = since.slice(1);
  } else {
    const theirs = normalizeSchema((await fromRemote(hub, () => remote.schema({ ref: marker.merged }))).data.schema as Record<string, unknown>[]);
    if (schemaRelation((await local.getSchema()).entries, theirs).kind !== 'same') {
      ({ commit: localSchema } = await local.replaceSchema(theirs, {
        author: record.owner,
        message: withTrailer(`Schema of ${branch} from ${hub.remote} at ${marker.merged}`, `${SCHEMA_FOR_TRAILER}: ${marker.merged}`),
      }));
    }
  }
  if (localSchema) localCommit = localSchema;
  if (since.length && (await wroteExactly(local, since[0], documents))) {
    localCommit = since[0].id;
  } else {
    if (since.length && documents.length) {
      const theirs = new Set(changesOf(await local.diff(marker.localHead, since[since.length - 1].id)).map((change) => change.id));
      const overlapping = documents.map((doc) => doc['@id']).filter((id) => theirs.has(id));
      if (overlapping.length) {
        throw new ApiError(
          409,
          'unpushed_commits',
          `The instance merged ${parentOf(record)} into ${branch} (commit ${marker.merged}) and this hub did not finish reading it back; ${since.length} commit(s) made here since changed ${overlapping.length} record(s) that merge changed too, and no merge runs here to reconcile them`,
          { unpushed: since.map((commit) => commit.id), merged: marker.merged, overlapping }
        );
      }
    }
    if (documents.length) {
      ({ commit: localCommit } = await local.putDocuments(documents, { author: record.owner, message: broughtInMessage(record, marker.merged), create: true }));
    }
  }
  const pushedAt = new Date().toISOString();
  if (localSchema && localSchema !== localCommit) {
    // The local schema commit holds what the remote's schema commit holds, the records before the merge with the
    // schema it brought, so it maps to that commit, found in the remote's log; to the merge when the remote has none.
    const before = await commitAfter(hub, remote, branch, marker.ifMatch);
    const remoteSchema = before && before.commit !== marker.merged && trailerValue(before.message, SCHEMA_FOR_TRAILER) ? before.commit : marker.merged;
    table.commits.push({ local: localSchema, remote: remoteSchema, parts: 0, broughtIn: true, pushedAt });
  }
  const entry: PushedCommit = { local: localCommit, remote: marker.merged, parts: 0, broughtIn: true, pushedAt };
  table.commits.push(entry);
  delete table.bringingIn;
  await records.putPush(branch, table);
  return { remote: entry.remote, local: localCommit, documents };
}

const isMerge = (commit: { metadata?: Record<string, unknown> }): boolean => {
  const armature = commit.metadata?.armature;
  return isRecord(armature) && typeof armature.mergeSource === 'string';
};

/** The commit directly after `since` in the remote branch's log, when the log holds `since` within reach. */
async function commitAfter(hub: HubConfig, remote: ArmatureClient, branch: string, since: string): Promise<{ commit: string; message: string; metadata?: Record<string, unknown> } | undefined> {
  let newer: { commit: string; message: string; metadata?: Record<string, unknown> } | undefined;
  for (let page = 0; page < RECOVERY_PAGES; page++) {
    const log = (await fromRemote(hub, () => remote.branches.log(branch, { start: page * LOG_PAGE, count: LOG_PAGE }))).data.commits;
    for (const commit of log) {
      if (commit.commit === since) return newer;
      newer = { ...commit, commit: remoteCommitOf(hub, commit.commit, `the history of ${branch}`) };
    }
    if (log.length < LOG_PAGE) return undefined;
  }
  return undefined;
}

/**
 * The marker a merge that stopped after its schema commit would have left, when the remote's refusal took it away
 * (the header's last case; GitHub issue #398): the remote branch's head is the one commit past the last pushed, and it
 * carries the schema trailer. Undefined otherwise, and while a push is in flight, which push settles first.
 */
async function schemaCommitAlone(hub: HubConfig, remote: ArmatureClient, record: WorkspaceRecord, table: PushTable): Promise<BringingIn | undefined> {
  if (table.inFlight) return undefined;
  const last = table.commits.at(-1);
  const lastRemote = last?.remote ?? record.base;
  const head = remoteCommitOf(hub, (await fromRemote(hub, () => remote.branches.head(record.branch))).data.head.commit, `the head of ${record.branch}`);
  if (head === lastRemote) return undefined;
  const after = await commitAfter(hub, remote, record.branch, lastRemote);
  if (after?.commit !== head || !trailerValue(after.message, SCHEMA_FOR_TRAILER)) return undefined;
  return { ifMatch: lastRemote, localHead: last?.local ?? record.local, merged: head, sentAt: new Date().toISOString() };
}

/**
 * Settles a bring-in that did not finish: from the table's marker, or with none, from a merge's schema commit left
 * alone on the remote branch (the header says both). What was written, or undefined when there was nothing to settle
 * or the merge never landed. A remote that cannot be reached leaves the marker for the next time.
 */
export async function settleBringIn(hub: HubConfig, records: WorkspaceRecords, record: WorkspaceRecord, remote: ArmatureClient): Promise<Merged | undefined> {
  const table = (await records.getPush(record.branch)) ?? emptyPushTable();
  let marker: BringingIn | undefined = table.bringingIn;
  if (!marker) {
    marker = await schemaCommitAlone(hub, remote, record, table);
    if (!marker) return undefined;
    table.bringingIn = marker;
    await records.putPush(record.branch, table);
  }
  if (!marker.merged) {
    let after = await commitAfter(hub, remote, record.branch, marker.ifMatch);
    // The merge's schema commit comes first when it brought one (ADR-0095 decision 2): the merge is the commit after
    // it, or, when the remote stopped between the two, the schema commit is where the branch now stands, and the
    // update settles at it, so the next push's If-Match is the remote's head.
    if (after && trailerValue(after.message, SCHEMA_FOR_TRAILER)) {
      const next = await commitAfter(hub, remote, record.branch, after.commit);
      if (!next || isMerge(next)) after = next ?? { ...after, metadata: { armature: { mergeSource: trailerValue(after.message, SCHEMA_FOR_TRAILER) } } };
    }
    if (!after || !isMerge(after)) {
      delete table.bringingIn;
      await records.putPush(record.branch, table);
      return undefined;
    }
    marker.merged = after.commit;
    await records.putPush(record.branch, table);
  }
  return writeMerged(hub, records, record, remote, table);
}

