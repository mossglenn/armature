/**
 * A workspace's own records on a workspace hub (docs/workspace-hub-plan.md §4,
 * §5 and §10): which remote and branch it came from, whose it is, and the
 * remote commit it was cloned at, its *base* (`workspace.json`); and the push
 * table (`push.json`), which local commit became which remote commit, with
 * the request possibly on the wire when the process died.
 *
 * Kept outside the store, in the workspace folder the plan lays out, so that
 * no commit message a tool writes can stand in for one; the commit files join
 * them at step 6. The API sees only this interface: the host gives a folder
 * (`app/lib/workspaceFolder.ts`, which uses the file system), a test gives
 * memory, and nothing under `app/lib/api/` touches a file.
 */
import type { InstanceProfile } from '@armatureproject/client';

export type { InstanceProfile };

export interface WorkspaceRecord {
  /** The branch: the same name on the remote and in the local store. */
  branch: string;
  /** The remote hub's address the workspace was cloned from. */
  remote: string;
  /** The owner's `User` id on the remote, and their external identifier. */
  owner: string;
  ownerExternalId: string;
  /** The workspace's parent (`parentOf`): the remote branch it was created from, as the hub that created it knew or the remote's `Workspace` record says; absent on a clone older than 2026-11-20 of a branch someone else made. */
  from?: string;
  /** The remote commit cloned: the base. */
  base: string;
  /** The local commit holding the clone, the base's counterpart in the local store; local work is what follows it. */
  local: string;
  /** When the clone was made, ISO 8601. */
  clonedAt: string;
  /** The remote's connection profile at the clone (since 2026-11-06), which this hub's `GET /discover` repeats; absent when the remote published none or the clone is older. */
  instance?: InstanceProfile;
  /**
   * The installation the remote's `Workspace` record links this workspace to, as this hub last knew: its own
   * (ADR-0072 decision 2; since 2026-11-20). Absent on a workspace made before then until the hub has
   * recorded it on the remote, at its first contact after the upgrade (decision 7; `./links.ts`).
   */
  link?: string;
}

/** A workspace's parent: the branch it was created from, takes updates from and sends its merge requests to; `main` for one made before parents were kept. */
export const parentOf = (record: Pick<WorkspaceRecord, 'from'>): string => record.from ?? 'main';

/** One local commit replayed on the remote (ADR-0065 decision 5). */
export interface PushedCommit {
  local: string;
  /** The remote commit holding the local commit's state: the last part's, when it was split. */
  remote: string;
  /** How many requests the commit was replayed as (ADR-0065 decision 5, note of 2026-10-30: the split rule); 0 for a commit brought in from the remote. */
  parts: number;
  /** The commit came the other way: the remote's merge of `main` into the workspace, recorded here as one local commit (plan §4, bring in). */
  broughtIn?: true;
  /** When the last part landed, ISO 8601. */
  pushedAt: string;
}

/**
 * The marker written before each request of a push (ADR-0066 decision 2,
 * note of 2026-10-30; review B4): after a crash, the request may or may not
 * have landed, and the next push settles it from the remote branch's log,
 * which holds the hub's own `Armature-Workspace-Commit` trailer when it did.
 */
export interface InFlight {
  local: string;
  /** This part, 1-based, of `total`. */
  part: number;
  total: number;
  /** The remote commit the request was conditioned on (`If-Match`). */
  ifMatch: string;
  /** The remote commits of the parts before this one, in order. */
  landed: string[];
  sentAt: string;
}

/**
 * The marker written before a bring-in asks the remote to merge (since
 * 2026-11-11; `./merged.ts`): the remote may merge and this hub not finish
 * reading it back, and the next bring-in or push settles it from here.
 */
export interface BringingIn {
  /** The remote commit the merge was conditioned on (`If-Match`). */
  ifMatch: string;
  /** The local head the merge was asked over: what the merge changed is written after it. */
  localHead: string;
  /** The remote's merge commit, once the remote has answered with one. */
  merged?: string;
  sentAt: string;
}

export interface PushTable {
  /** Oldest first; the clone's own commit is not here, it maps to the base. */
  commits: PushedCommit[];
  inFlight?: InFlight;
  bringingIn?: BringingIn;
}

export const emptyPushTable = (): PushTable => ({ commits: [] });

/**
 * One remote commit a cloned or brought-in record names in `asOf` (plan §8;
 * §16 question 3, decided 2026-10-30; ADR-0066 decision 2): held as the
 * remote's full export at that commit, loaded into a local branch of the
 * store (`./snapshots.ts`), or noted as beyond the budget, where a read at
 * it is forwarded to the remote.
 */
export interface SnapshotRecord {
  commit: string;
  /** How many records of the workspace name it, which orders what the budget keeps. */
  references: number;
  held: boolean;
  /** When held: how many documents the export carried, and when it was fetched. */
  documents?: number;
  fetchedAt?: string;
  /** When not held: why, `budget` or the remote's refusal code. */
  reason?: string;
}

export interface Snapshots {
  commits: SnapshotRecord[];
}

export const emptySnapshots = (): Snapshots => ({ commits: [] });

/** One entry of the remote branch's log, as `GET /branches/:name/log` lists it. */
export interface RemoteLogEntry {
  commit: string;
  author: string;
  message: string;
  timestamp: number;
}

/**
 * The remote branch's log at the clone, from the base back to the branch's
 * beginning (plan §16 question 3, (c)), so that history offline reaches past
 * the base and the commits a cloned record names have their author, message
 * and time here.
 */
export interface RemoteLog {
  /** The remote commit the log was read from: the base. */
  head: string;
  /** Newest first, the base first. */
  commits: RemoteLogEntry[];
}

export interface WorkspaceRecords {
  get(branch: string): Promise<WorkspaceRecord | undefined>;
  list(): Promise<WorkspaceRecord[]>;
  /** Writes the record whole, replacing any earlier one; a crash leaves the old record or the new, never part of one. */
  put(record: WorkspaceRecord): Promise<void>;
  /** The push table of a workspace this hub holds; undefined before its first push. */
  getPush(branch: string): Promise<PushTable | undefined>;
  /** Writes the table whole, under the same durability as `put`. */
  putPush(branch: string, table: PushTable): Promise<void>;
  /** The snapshots a workspace holds or declined (`snapshots.json`); undefined before any was considered. */
  getSnapshots(branch: string): Promise<Snapshots | undefined>;
  putSnapshots(branch: string, snapshots: Snapshots): Promise<void>;
  /** The remote branch's log kept at the clone (`log.json`); undefined when none was kept. */
  getLog(branch: string): Promise<RemoteLog | undefined>;
  putLog(branch: string, log: RemoteLog): Promise<void>;
  /** Forgets a workspace: its record, its push table, its snapshots and its log, after a delivery that deletes it. */
  remove(branch: string): Promise<void>;
  /**
   * Keeps a copy of everything a workspace holds here, its records and its branch's own files, under
   * `DISCARDED/<branch>.<stamp>`, before a discard removes it (ADR-0065 decision 6, note of 2026-11-12).
   * Nothing reads the copy again; it is the person's, to recover from by hand or to delete. Returns
   * where it went, relative to the hub's folder.
   */
  setAside(branch: string, stamp: string): Promise<string>;
  /**
   * The text of `checks.json` in the hub's folder, the owner's personal requirements (ADR-0070 decision 8;
   * ../checks.ts reads it), or undefined when there is none. Read only: the host writes the file (the
   * desktop program's Settings), and nothing under the API does, so no route can relax the owner's gate.
   */
  getChecks(): Promise<string | undefined>;
}

/** The personal requirements' file, at the root of the hub's folder beside the store's marker. */
export const PERSONAL_CHECKS = 'checks.json';

/**
 * The folder discarded workspaces are set aside in. Not a branch name (`BRANCH_NAME` begins with a
 * letter or a digit), so the store never reads it as a branch and no workspace can be given its name.
 */
export const DISCARDED = '_discarded';

/** Where one discarded workspace is set aside, relative to the hub's folder. */
export const setAsidePath = (branch: string, stamp: string): string => `${DISCARDED}/${branch}.${stamp}`;

/** Records held in memory, for the tests and for a hub that need not outlive its process; `checks` stands for the file the host writes. */
export function memoryRecords(checks: () => string | undefined = () => undefined): WorkspaceRecords {
  const held = new Map<string, WorkspaceRecord>();
  const tables = new Map<string, PushTable>();
  const snapshots = new Map<string, Snapshots>();
  const logs = new Map<string, RemoteLog>();
  return {
    async getChecks() {
      return checks();
    },
    // In memory the records are all this interface holds; the branch's commit files are the store's.
    async setAside(branch, stamp) {
      return setAsidePath(branch, stamp);
    },
    async get(branch) {
      const record = held.get(branch);
      return record && { ...record };
    },
    async list() {
      return [...held.values()].map((r) => ({ ...r })).sort((a, b) => a.branch.localeCompare(b.branch));
    },
    async put(record) {
      held.set(record.branch, { ...record });
    },
    async getPush(branch) {
      const table = tables.get(branch);
      return table && structuredClone(table);
    },
    async putPush(branch, table) {
      tables.set(branch, structuredClone(table));
    },
    async getSnapshots(branch) {
      const s = snapshots.get(branch);
      return s && structuredClone(s);
    },
    async putSnapshots(branch, s) {
      snapshots.set(branch, structuredClone(s));
    },
    async getLog(branch) {
      const log = logs.get(branch);
      return log && structuredClone(log);
    },
    async putLog(branch, log) {
      logs.set(branch, structuredClone(log));
    },
    async remove(branch) {
      held.delete(branch);
      tables.delete(branch);
      snapshots.delete(branch);
      logs.delete(branch);
    },
  };
}
