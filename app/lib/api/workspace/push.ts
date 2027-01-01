import type { ArmatureClient } from '@armatureproject/client';

import { blocks, localOverrideTrailers, parsePersonalChecks, personalFor, verdictsOf, type CheckVerdict, type RunStore } from '../checks';
import { ApiError } from '../errors';
import { isAgentExternalId, type UserDocument } from '../identity';
import { MIRROR_BRANCH } from '../role';
import { storeOf, type HubConfig } from '../config';
import { changesOf, type Commit, type Store, type TerminusDocument } from '../store';
import { mirrorMain } from './clone';
import { localCommitsSince, mappingOf } from './commits';
import { settleBringIn } from './merged';
import {
  AUTHORED_AT_TRAILER,
  RESERVED_TRAILERS,
  trailerValue,
  WORKSPACE_COMMIT_TRAILER,
  WORKSPACE_PART_TRAILER,
  withoutTrailers,
  withTrailer,
} from '../trailers';
import { emptyPushTable, type InFlight, type PushedCommit, type WorkspaceRecord, type WorkspaceRecords } from './records';
import { fromRemote, remoteClient, remoteCommitOf, requireRemoteIdentity } from './remote';
import { GroupTooLarge, PART_LIMITS, splitIntoParts, type PartLimits } from './split';

/**
 * Push (ADR-0065 decision 5 with its notes; docs/workspace-hub-plan.md §5):
 * each local commit since the last push becomes one batch write on the
 * remote, in order, through the remote's own /api/v1, so every rule and
 * every identity check runs there as for any other write. Nothing here reads
 * or writes the remote's store.
 *
 * The commit table (`push.json`, ../workspace/records.ts) maps each local
 * commit to the remote commit it became; every `asOf` naming a local commit
 * is rewritten to the remote one before the replay, exactly, since the
 * workspace has one writer and replay starts from the base. The message
 * carries the commit's own identifier and time as trailers, the pusher's
 * claims; the hub-written trailers of the local commit are removed, since
 * the remote writes its own. A commit by an agent is replayed as the agent
 * acting for the owner (ADR-0067 decisions 3 and 10). An in-flight marker is
 * written before each request so that a push interrupted after the remote
 * accepted a part is settled on the next push from the remote branch's log
 * (ADR-0066 decision 2, note). A bring-in that did not finish leaves its own
 * marker, settled before anything is replayed (`./merged.ts`).
 *
 * **The gate** (ADR-0070 decision 8; since 2026-11-15). Before anything is
 * replayed, the owner's personal requirements (`checks.json` in the hub's
 * folder, ../checks.ts) are held to
 * the workspace's head against the runs this hub holds: a run with the
 * requirement's current `paramsHash` must exist there (409 `checks_pending`)
 * and conclude `pass` or `neutral` (422 `checks_failed`), the codes and the
 * verdicts of the remote's merge gate. No reporter is named: every tool on the
 * machine acts as the owner. `overrides` sets a requirement aside with a
 * reason, written on the first commit this push replays as
 * `Armature-Local-Check-Override`, the pusher's claim, which the remote keeps
 * and does not enforce. A push with nothing to replay is not gated. The
 * remote's own requirements are mirrored again first when the remote
 * answers, to be shown here, never enforced here.
 *
 * What stops a push: 403 `forbidden` before its first commit (the owner may
 * not write the branch on the remote), 412 `precondition_failed` (the branch
 * moved on the remote: someone else with a grant wrote it, or the owner
 * pushed from another machine), 422 `invariant_violation` (a rule the remote
 * has and this hub lacked), each with the progress so far; and 502
 * `remote_unreachable`, after which the marker stays for the next push to
 * settle. Only the workspace hub pushes, as the desktop program's own action
 * (ADR-0065 decision 7, note); the route is the development entry until then.
 */

export interface PushResult {
  workspace: WorkspaceRecord;
  /** The local commits this push replayed, oldest first. */
  pushed: PushedCommit[];
  /** The remote branch's head after the push: the last commit landed, or the last known. */
  remoteHead: string;
  /** True when nothing was left to push. */
  upToDate: boolean;
  /** The gate's verdicts on the personal requirements that applied (ADR-0070 decision 8); absent when none did. */
  checks?: CheckVerdict[];
}

/** What the push gate reads: the runs this hub holds, and the requirements the owner sets aside for this push. */
export interface PushGate {
  runs: RunStore;
  overrides?: ReadonlyMap<string, string>;
}

const LOG_PAGE = 100;
/** How far back the remote's log is read for an in-flight part before it is given up as not landed. */
const RECOVERY_PAGES = 50;
const READ_PAGE = 100;

/** The pushes running in this process, one per workspace at a time. */
const running = new Set<string>();

export { localCommitsSince, mappingOf };

/**
 * A document as the replay sends it: a copy with the store's nested ids
 * removed (a part's identity is its `fragmentId`, ADR-0033; the remote mints
 * its own) and every `asOf` naming a local commit rewritten to the remote one.
 */
function forReplay(doc: TerminusDocument, mapping: Map<string, string>): TerminusDocument {
  const copy = (value: unknown, top: boolean): unknown => {
    if (Array.isArray(value)) return value.map((v) => copy(v, false));
    if (value && typeof value === 'object') {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        if (k === '@id' && !top) continue;
        out[k] = copy(v, false);
      }
      return out;
    }
    return value;
  };
  const out = copy(doc, true) as TerminusDocument;
  if (typeof out.asOf === 'string' && mapping.has(out.asOf)) out.asOf = mapping.get(out.asOf);
  return out;
}

/**
 * The documents one local commit wrote, read at that commit, as the replay
 * sends them. A `User` the local pipeline carried onto the branch is left
 * out: the remote carries its own (ADR-0032 decision 5). A deletion cannot
 * happen through the API, so none is expected.
 */
async function documentsOf(local: Store, commit: Commit, mapping: Map<string, string>): Promise<TerminusDocument[]> {
  if (!commit.parent) throw new Error(`Commit ${commit.id}, made here, has no parent`);
  const changes = changesOf(await local.diff(commit.parent, commit.id));
  const deleted = changes.filter((change) => change.op === 'delete').map((change) => change.id);
  if (deleted.length) throw new Error(`Commit ${commit.id}, made here, deletes ${deleted.join(', ')}, which no route of the API does; a push cannot replay it`);
  const at = local.at({ commit: commit.id });
  const ids = changes.map((change) => change.id);
  const documents: TerminusDocument[] = [];
  for (let i = 0; i < ids.length; i += READ_PAGE) {
    documents.push(...(await at.getDocuments(ids.slice(i, i + READ_PAGE))).documents);
  }
  return documents.filter((doc) => doc['@type'] !== 'User').map((doc) => forReplay(doc, mapping));
}

/** The replayed message: the local one without the hub's own trailers, with the push's. */
function replayMessage(commit: Commit): string {
  const message = withTrailer(withoutTrailers(commit.message, RESERVED_TRAILERS), `${WORKSPACE_COMMIT_TRAILER}: ${commit.id}`);
  return withTrailer(message, `${AUTHORED_AT_TRAILER}: ${new Date(commit.timestamp * 1000).toISOString()}`);
}

/**
 * The client a local commit is replayed with: the owner's, or for a commit
 * an agent made here, the owner's with the agent named (ADR-0067 decision 3),
 * so the remote records the agent as author and the owner in its own
 * trailer. A commit by any other person cannot be pushed as the owner.
 */
async function clientFor(hub: HubConfig, record: WorkspaceRecord, author: string): Promise<ArmatureClient> {
  if (author === record.owner) return remoteClient(hub, record.ownerExternalId);
  const { document } = await storeOf(hub, { branch: MIRROR_BRANCH }).getDocument(author);
  const user = document as UserDocument;
  if (!isAgentExternalId(user.externalId)) {
    throw new ApiError(403, 'forbidden', `A commit by ${user.externalId}, not this workspace's owner, cannot be pushed as the owner`, {
      permission: 'write',
      branch: record.branch,
      owner: record.ownerExternalId,
    });
  }
  return remoteClient(hub, record.ownerExternalId, user.externalId);
}

/** The commit's part trailer, or none for a commit sent whole. */
const partTrailer = (part: number, total: number): string | undefined => (total > 1 ? `${WORKSPACE_PART_TRAILER}: ${part}/${total}` : undefined);

/**
 * Whether an in-flight request landed: the remote branch's log, from its head
 * back to the commit the request was conditioned on, holds a commit carrying
 * this hub's trailer for that local commit and part. The remote commit when
 * it did, undefined when it did not.
 */
async function landedCommit(hub: HubConfig, client: ArmatureClient, branch: string, marker: InFlight): Promise<string | undefined> {
  const head = await fromRemote(hub, () => client.branches.head(branch));
  if (head.data.head.commit === marker.ifMatch) return undefined;
  const expectedPart = partTrailer(marker.part, marker.total)?.split(': ')[1];
  for (let page = 0; page < RECOVERY_PAGES; page++) {
    const log = await fromRemote(hub, () => client.branches.log(branch, { start: page * LOG_PAGE, count: LOG_PAGE }));
    for (const commit of log.data.commits) {
      if (commit.commit === marker.ifMatch) return undefined;
      if (trailerValue(commit.message, WORKSPACE_COMMIT_TRAILER) !== marker.local) continue;
      if (trailerValue(commit.message, WORKSPACE_PART_TRAILER) === expectedPart) return remoteCommitOf(hub, commit.commit, `the history of ${branch}`);
    }
    if (log.data.commits.length < LOG_PAGE) return undefined;
  }
  return undefined;
}

/** A refusal from the remote with this push's progress added, and for a 412 what moved on the remote. */
async function explained(err: ApiError, hub: HubConfig, client: ArmatureClient, record: WorkspaceRecord, pushed: PushedCommit[], at: { local: string; part: number; total: number }, since: string): Promise<ApiError> {
  const details: Record<string, unknown> = { ...err.details, pushed, at };
  if (err.status === 412) {
    try {
      details.moved = (await fromRemote(hub, () => client.branches.changes(record.branch, since))).data.changes;
    } catch {
      // The explanation is best effort; the refusal stands without it.
    }
  }
  return new ApiError(err.status, err.code, err.message, details);
}

/**
 * The push gate: the verdicts on the personal requirements that bind this
 * workspace at its head, refused as the merge gate refuses when one stops the
 * push. Read from this machine alone, so it answers offline. Nothing to
 * replay, nothing gated: `overrides` are then left unjudged.
 */
async function gateOf(hub: HubConfig, records: WorkspaceRecords, record: WorkspaceRecord, gate: PushGate): Promise<CheckVerdict[]> {
  const { branch } = record;
  const local = storeOf(hub, { branch });
  const mapping = mappingOf(record, (await records.getPush(branch)) ?? emptyPushTable());
  const unpushed = (await localCommitsSince(local, record.local)).filter((commit) => !mapping.has(commit.id));
  if (!unpushed.length) return [];
  const personal = personalFor(parsePersonalChecks(await records.getChecks()), branch);
  const overrides = gate.overrides ?? new Map<string, string>();
  for (const check of overrides.keys()) {
    if (!personal.some((r) => r.check === check && r.level !== 'Advisory')) {
      throw new ApiError(400, 'bad_request', `overrides names ${check}, which no personal required check of this push is`, { check });
    }
  }
  const head = unpushed[0].id; // newest first: the workspace's head
  const found = verdictsOf(personal, gate.runs, head, overrides);
  const stopping = found.filter(blocks);
  if (stopping.some((v) => v.conclusion !== 'pending')) {
    const failed = stopping.filter((v) => v.conclusion !== 'pending').map((v) => v.check);
    throw new ApiError(422, 'checks_failed', `Pushing ${branch} needs ${failed.join(', ')} to pass at ${head}, by your own requirement; nothing was pushed`, { commit: head, failed, checks: found });
  }
  if (stopping.length) {
    const pending = stopping.map((v) => v.check);
    throw new ApiError(409, 'checks_pending', `Pushing ${branch} waits for ${pending.join(', ')} to report on ${head}, by your own requirement; nothing was pushed`, { commit: head, pending, checks: found });
  }
  return found;
}

export async function pushWorkspace(hub: HubConfig, records: WorkspaceRecords, record: WorkspaceRecord, gate: PushGate, limits: PartLimits = PART_LIMITS): Promise<PushResult> {
  const { branch } = record;
  if (running.has(branch)) throw new ApiError(409, 'push_in_progress', `A push of ${branch} is already running on this hub`);
  running.add(branch);
  try {
    // The owner's own gate first: it reads this machine alone, and stops the push before anything is sent. The route has
    // already asked the remote where the workspace is linked (requireLinkedHere), so an offline push never gets here.
    const checks = await gateOf(hub, records, record, gate);
    let claims = localOverrideTrailers(checks);
    // Under a token, the remote must take this hub for the owner before anything is replayed as them.
    await requireRemoteIdentity(hub, { id: record.owner, externalId: record.ownerExternalId });
    // The remote's requirements, mirrored again for the tools here to read; shown, never enforced (decision 8).
    await mirrorMain(hub, remoteClient(hub, record.ownerExternalId), { id: record.owner, externalId: record.ownerExternalId });
    const local = storeOf(hub, { branch });
    // A bring-in that did not finish is settled first, in the branch's queue since it may commit here
    // (./merged.ts): the remote is then at the merge commit, which the replay below is conditioned on. Asked every
    // time, marker or not, since a merge that stopped after its schema commit leaves none (GitHub issue #398).
    await local.exclusive(() => settleBringIn(hub, records, record, remoteClient(hub, record.ownerExternalId)));
    const table = (await records.getPush(branch)) ?? emptyPushTable();
    const mapping = mappingOf(record, table);
    let lastRemote = table.commits.at(-1)?.remote ?? record.base;
    const pushed: PushedCommit[] = [];
    const save = () => records.putPush(branch, table);

    // A request that may be on the wire from an interrupted push: landed or not.
    let resume: { local: string; landed: string[] } | undefined;
    if (table.inFlight) {
      const marker = table.inFlight;
      const landed = await landedCommit(hub, remoteClient(hub, record.ownerExternalId), branch, marker);
      const parts = landed ? [...marker.landed, landed] : marker.landed;
      if (landed && marker.part === marker.total) {
        const entry = { local: marker.local, remote: landed, parts: marker.total, pushedAt: new Date().toISOString() };
        table.commits.push(entry);
        mapping.set(marker.local, landed);
        pushed.push(entry);
      } else {
        resume = { local: marker.local, landed: parts };
      }
      lastRemote = parts.at(-1) ?? lastRemote;
      delete table.inFlight;
      await save();
    }

    const pending = (await localCommitsSince(local, record.local)).reverse().filter((commit) => !mapping.has(commit.id));
    for (const commit of pending) {
      const client = await clientFor(hub, record, commit.author);
      // The first commit replayed carries the owner's overrides, as their claim.
      const message = claims.reduce(withTrailer, replayMessage(commit));
      claims = [];
      let parts: TerminusDocument[][];
      try {
        parts = splitIntoParts(await documentsOf(local, commit, mapping), limits);
      } catch (err) {
        if (!(err instanceof GroupTooLarge)) throw err;
        throw new ApiError(422, 'group_too_large', `Commit ${commit.id} cannot be pushed: ${err.message}`, { local: commit.id, documents: err.ids, pushed });
      }
      const landed = resume?.local === commit.id ? resume.landed : [];
      resume = undefined;
      for (let part = landed.length + 1; part <= parts.length; part++) {
        const at = { local: commit.id, part, total: parts.length };
        table.inFlight = { ...at, ifMatch: lastRemote, landed: [...landed], sentAt: new Date().toISOString() };
        await save();
        const trailer = partTrailer(part, parts.length);
        let result: { commit: string };
        try {
          result = (
            await fromRemote(hub, () =>
              client.documents.batch({ branch, message: trailer ? withTrailer(message, trailer) : message, documents: parts[part - 1], ifMatch: lastRemote })
            )
          ).data;
        } catch (err) {
          if (err instanceof ApiError && err.code !== 'remote_unreachable') {
            // The remote answered, so the request did not land: the marker goes.
            delete table.inFlight;
            await save();
            throw await explained(err, hub, client, record, pushed, at, lastRemote);
          }
          throw err; // the marker stays: the next push settles it from the remote's log
        }
        // Checked before it is recorded; a refusal here leaves the marker, which the next push settles from the remote's log.
        lastRemote = remoteCommitOf(hub, result.commit, `the commit of ${branch}`);
        landed.push(lastRemote);
      }
      const entry = { local: commit.id, remote: lastRemote, parts: parts.length, pushedAt: new Date().toISOString() };
      table.commits.push(entry);
      mapping.set(commit.id, lastRemote);
      delete table.inFlight;
      await save();
      pushed.push(entry);
    }
    return { workspace: record, pushed, remoteHead: lastRemote, upToDate: pending.length === 0 && pushed.length === 0, ...(checks.length ? { checks } : {}) };
  } finally {
    running.delete(branch);
  }
}
