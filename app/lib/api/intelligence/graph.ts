import { CLASS_FIELDS, VALID_BloomsLevel, type FieldShape } from '@armatureproject/types';
import { DOCUMENT_SCHEMAS } from '@armatureproject/types/schemas';
import { inheritsFrom } from '../classes';
import { heldCommit } from '../invariants/asOf';
import { CommitMemo } from '../memo';
import { StoreError, type DocumentReader, type TerminusDocument } from '../store';

/**
 * A read-only view of the graph at one ref for the intelligence routes
 * (plan §3 layer 4). Every read goes through the store adapter (architecture
 * decision record ADR-0055) and is cached for the life of the request, so a
 * route that walks the same objective from three items fetches it once; a
 * listing at a commit is kept for longer (below).
 * `commit` is the ETag (entity tag) for the response: the commit the routes
 * resolved the request's ref to (`snapshot`, the deep review's B1), so every
 * read is at it; given none, the commit the first read was served from.
 *
 * Reverse lookups are schema-driven: `referencing` reads CLASS_FIELDS for
 * every reference field whose declared class the target is or inherits
 * from, and `where` answers "documents of this type whose field names this
 * id". A required scalar reference is a template query the store filters.
 * An Optional reference is listed and filtered here: the store answers a
 * template on an Optional reference field with a 500, unknown_type_casting_error
 * (platform check Y2, plan §9). A Set or List is listed and filtered too:
 * a template on a Set reference field is a 500 in both value forms (Y3).
 *
 * At a commit, a listing is also kept across requests (`keptLists`, below),
 * and a required scalar reference is then answered from the type's kept list
 * rather than by a template, so every id at that commit is answered from one
 * read. On a branch with no commit yet, the store filters and nothing is kept.
 * A WOQL (TerminusDB's Web Object Query Language) query over the adapter is
 * where this goes if a kept list grows too large to hold.
 */
export class Graph {
  private readonly docs = new Map<string, Promise<TerminusDocument | undefined>>();
  private readonly lists = new Map<string, Promise<readonly TerminusDocument[]>>();
  private readonly past = new Map<string, Promise<TerminusDocument | undefined>>();
  constructor(
    readonly store: DocumentReader,
    public commit?: string
  ) {}

  private served(commit: string | undefined): void {
    if (!this.commit && commit) this.commit = commit;
  }

  /** One document, or undefined when the ref has none with that id. */
  get(id: string): Promise<TerminusDocument | undefined> {
    let p = this.docs.get(id);
    if (!p) {
      p = this.store
        .getDocument(id)
        .then((r) => {
          this.served(r.commit);
          return r.document;
        })
        .catch((err: unknown) => {
          if (err instanceof StoreError && err.kind === 'not_found') return undefined;
          throw err;
        });
      this.docs.set(id, p);
    }
    return p;
  }

  /**
   * One document as it stood at another commit (an attestation's `asOf`), or
   * undefined when that commit or that document is not there. Outside the
   * request's ref, so it leaves `commit`, the ETag, alone. The commit is
   * checked first: a read at a commit the store lacks is a 500 (check U3).
   */
  getAt(commitId: string, id: string): Promise<TerminusDocument | undefined> {
    const key = `${commitId} ${id}`;
    let p = this.past.get(key);
    if (!p) {
      p = (async () => {
        if (!/^[a-z0-9]+$/.test(commitId) || !(await heldCommit(this.store, commitId))) return undefined;
        try {
          return (await this.store.at({ commit: commitId }).getDocument(id)).document;
        } catch (err) {
          if (err instanceof StoreError && err.kind === 'not_found') return undefined;
          throw err;
        }
      })();
      this.past.set(key, p);
    }
    return p;
  }

  /** Several documents in one read; ids the ref lacks are left out. */
  async getMany(ids: Iterable<string>): Promise<TerminusDocument[]> {
    const wanted = [...new Set(ids)];
    const missing = wanted.filter((id) => !this.docs.has(id));
    if (missing.length) {
      const fetched = this.store.getDocuments(missing).then((r) => {
        this.served(r.commit);
        return r.documents;
      });
      for (const id of missing) {
        this.docs.set(id, fetched.then((docs) => docs.find((d) => d['@id'] === id)));
      }
    }
    const out: TerminusDocument[] = [];
    for (const id of wanted) {
      const doc = await this.docs.get(id);
      if (doc) out.push(doc);
    }
    return out;
  }

  /**
   * The documents of `type` matching `template` (all of them when it is empty),
   * in an array that is the caller's own to sort. At a commit the documents are
   * shared with every request at it, and frozen (`keptLists`).
   */
  async list(type: string, template: Record<string, unknown> = {}): Promise<TerminusDocument[]> {
    const key = `${type} ${JSON.stringify(template)}`;
    let p = this.lists.get(key);
    if (!p) {
      p = this.readList(type, template).then((documents) => {
        for (const doc of documents) this.docs.set(doc['@id'], Promise.resolve(doc));
        return documents;
      });
      this.lists.set(key, p);
    }
    return [...(await p)];
  }

  /** The commit this graph's store is bound to, if it is; only then are its lists kept across requests. */
  private get boundCommit(): string | undefined {
    return 'commit' in this.store.ref ? this.store.ref.commit : undefined;
  }

  private readList(type: string, template: Record<string, unknown>): Promise<readonly TerminusDocument[]> {
    const read = () =>
      this.store.queryDocuments(type, template).then((r) => {
        this.served(r.commit);
        return r.documents;
      });
    const commit = this.boundCommit;
    if (!commit) return read();
    this.served(commit);
    const key = CommitMemo.key(commit, type, JSON.stringify(template));
    const kept = keptLists.get(key);
    if (kept) return kept;
    const reading = read().then(frozen);
    keptLists.set(key, reading);
    // A failed read is not kept: the next request reads again.
    reading.catch(() => {
      if (keptLists.get(key) === reading) keptLists.delete(key);
    });
    return reading;
  }

  /**
   * The documents of `type` whose reference `field` names `id`. An Optional or
   * a Set/List field is listed and filtered here (see the class comment); so is
   * a required scalar reference at a commit, where the type's list is kept,
   * and on a branch the store filters it.
   */
  async where(type: string, field: string, id: string): Promise<TerminusDocument[]> {
    const shape = fieldsOf(type)[field];
    if (!shape) throw new Error(`${type} has no field ${field}`);
    if (shape.many) return (await this.list(type)).filter((d) => idsIn(d[field]).includes(id));
    if (shape.optional || this.boundCommit) return (await this.list(type)).filter((d) => d[field] === id);
    return this.list(type, { [field]: id });
  }

  /**
   * Every document whose reference field names `targetId`, with the field.
   * `targetType` decides which fields can hold it: those declared on the
   * target's class or one of its ancestors (the inverse of constraint 0).
   */
  async referencing(targetId: string, targetType: string): Promise<Array<{ document: TerminusDocument; field: string }>> {
    const out: Array<{ document: TerminusDocument; field: string }> = [];
    for (const type of CONCRETE_DOCUMENT_TYPES) {
      for (const [field, shape] of Object.entries(fieldsOf(type))) {
        if (shape.kind !== 'reference' || !inheritsFrom(targetType, shape.type)) continue;
        for (const document of await this.where(type, field, targetId)) out.push({ document, field });
      }
    }
    return out;
  }
}

/**
 * Listings at a commit, kept across requests (GitHub issue #422). A read at a
 * commit never changes (ADR-0025), so a type listed there is listed once for
 * every request at that commit, with nothing to invalidate; a read in flight
 * is shared. Measured on 2027-01-01 against TerminusDB 12.0.7: a document
 * query costs the store about 10 ms whatever it returns, the store answers
 * them about one at a time, and a trace read made seven of them even when
 * its walk found nothing, so 517 trace reads at one commit, eight at a time,
 * took 39 s; with the lists kept, 15 s. Bounded by entries, not bytes: a
 * type of large documents, such as a big item bank, is held whole while it is
 * among the last LISTS_KEPT lists read. Every request at the commit shares the
 * documents, so they are frozen: a route that changed one would change the
 * answers of the others, and fails instead.
 */
const LISTS_KEPT = 200;
const keptLists = new CommitMemo<Promise<readonly TerminusDocument[]>>(LISTS_KEPT);

/** `value` and everything in it frozen, in place. */
function frozen<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const inner of Object.values(value)) frozen(inner);
    Object.freeze(value);
  }
  return value;
}

/** The concrete document classes: what the store can list and the write routes accept. */
const CONCRETE_DOCUMENT_TYPES = Object.keys(DOCUMENT_SCHEMAS);

const fieldsOf = (type: string): Record<string, FieldShape> =>
  (CLASS_FIELDS as Record<string, Record<string, FieldShape>>)[type] ?? {};

/** The reference fields of a class other than `except`, with their current ids. */
export function otherReferences(doc: TerminusDocument, except: string): Array<{ field: string; id: string }> {
  const out: Array<{ field: string; id: string }> = [];
  for (const [field, shape] of Object.entries(fieldsOf(doc['@type']))) {
    if (field === except || shape.kind !== 'reference' || shape.many) continue;
    const value = doc[field];
    if (typeof value === 'string') out.push({ field, id: value });
  }
  return out;
}

/** A node as the intelligence routes report it: identity, label and the attributes that bear on judgment. */
export interface Summary {
  id: string;
  type: string;
  label?: string;
  bloomsLevel?: string;
  status?: string;
  state?: string;
  role?: string;
  confidence?: string;
  method?: string;
  value?: number;
  unit?: string;
  /** The commit a dataset, metric or finding refers to: read the rest at `ref=<asOf>` (ADR-0057 decision 4). */
  asOf?: string;
}

const SUMMARY_KEYS = ['label', 'bloomsLevel', 'status', 'state', 'role', 'confidence', 'method', 'value', 'unit', 'asOf'] as const;

export function summarize(doc: TerminusDocument): Summary {
  const out: Record<string, unknown> = { id: doc['@id'], type: doc['@type'] };
  for (const key of SUMMARY_KEYS) {
    const value = doc[key];
    if (typeof value === 'string' || typeof value === 'number') out[key] = value;
  }
  return out as unknown as Summary;
}

/** Position in Bloom's taxonomy, lowest first; -1 when the document has no level. */
export const bloomsRank = (level: unknown): number =>
  typeof level === 'string' ? (VALID_BloomsLevel as readonly string[]).indexOf(level) : -1;

export const idsIn = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
