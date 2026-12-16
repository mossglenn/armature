import { CLASS_ANCESTORS, CLASS_FIELDS, type FieldShape } from '@armature/types';
import type { TerminusDocument } from '../store';
import { handleFor, handleOf, isAgentExternalId } from '../identity';
import slicesJson from './slices.json';

/**
 * Export profiles and schema slices (architecture decision record ADR-0031).
 *
 * An export is the graph at one commit, as the store holds it (JSON-LD, the
 * store's native shape), under a profile that says what happens to people
 * and a slice that says which classes are included. Nothing here reads the
 * store: the route gathers the documents and the schema, this module shapes
 * them. The slices are configuration (`slices.json`), not code, so the
 * needs-to-objectives-to-outcomes slice the position paper describes is a
 * list of class names.
 */

export const PROFILES = ['full', 'pseudonymous', 'institutional'] as const;
export type Profile = (typeof PROFILES)[number];

export interface Slice {
  description: string;
  /** Class names; a document is in the slice when its type is one of them or inherits one. */
  classes: string[];
}

export const SLICES: Record<string, Slice> = slicesJson;

const ancestors = CLASS_ANCESTORS as Record<string, readonly string[]>;
const fieldsOf = (type: string): Record<string, FieldShape> =>
  (CLASS_FIELDS as Record<string, Record<string, FieldShape>>)[type] ?? {};

/** True when `type` is one of the slice's classes or inherits one of them. */
export function inSlice(type: string, slice: Slice): boolean {
  return slice.classes.some((c) => c === type || (ancestors[type]?.includes(c) ?? false));
}

export const selectSlice = (documents: TerminusDocument[], slice: Slice): TerminusDocument[] =>
  documents.filter((d) => inSlice(d['@type'], slice));

export interface Unresolved {
  id: string;
  field: string;
  target: string;
}

/**
 * References from documents in the export to documents that are not in it.
 * A full export has none; a slice may, since a `DesignRecord`-typed field
 * (a metric's `subject`, a note's `subject`) can name any record. Re-import
 * of such a slice fails at the store's reference check, which is the right
 * outcome: a slice is for analysis, the full profile is for reproduction.
 */
export function unresolvedReferences(documents: TerminusDocument[]): Unresolved[] {
  const present = new Set(documents.map((d) => d['@id']));
  const out: Unresolved[] = [];
  for (const doc of documents) {
    for (const [field, shape] of Object.entries(fieldsOf(doc['@type']))) {
      if (shape.kind !== 'reference') continue;
      const value = doc[field];
      for (const target of Array.isArray(value) ? value : [value]) {
        if (typeof target === 'string' && !present.has(target)) out.push({ id: doc['@id'], field, target });
      }
    }
  }
  return out;
}

/**
 * Every id a document other than a `User` names in a reference field: the
 * people the records name, among the rest. One boundary for the export below
 * and for the single read of a `User` (`requireUserRead` in authorization.ts;
 * ADR-0068 decision 4, notes of 2026-11-05 and 2026-12-16).
 */
export function referencedIds(documents: TerminusDocument[]): Set<string> {
  const referenced = new Set<string>();
  for (const doc of documents) {
    if (doc['@type'] === 'User') continue;
    for (const [field, shape] of Object.entries(fieldsOf(doc['@type']))) {
      if (shape.kind !== 'reference') continue;
      const value = doc[field];
      for (const target of Array.isArray(value) ? value : [value]) {
        if (typeof target === 'string') referenced.add(target);
      }
    }
  }
  return referenced;
}

/**
 * The export with every `User` the exported records do not name left out
 * (ADR-0068 decision 4, note of 2026-11-05): what a caller who may not list
 * the registry gets under the `full` profile, since the people the records
 * name are readable one by one (the note of 2026-12-16 holds that read to the
 * same boundary), and the registry of everyone registered is what the list
 * keeps. `keep` names ids kept whatever references them, the caller's own.
 * Agents are tools, not people, and stay.
 */
export function withoutUnreferencedUsers(documents: TerminusDocument[], keep: Iterable<string> = []): TerminusDocument[] {
  const referenced = referencedIds(documents);
  for (const id of keep) referenced.add(id);
  return documents.filter((doc) => doc['@type'] !== 'User' || referenced.has(doc['@id']) || isAgentExternalId(doc.externalId));
}

/**
 * The store decorates every `Set` it returns with `@max_cardinality: "inf"`,
 * which it then refuses to load (platform check AE5). An export carries the
 * schema as it can be reloaded.
 *
 * The context comes first, then every class and enum by `@id`. From 12.0.8 the
 * store returns them in an order that changes between reads of one commit
 * (docs/development-plan.md §9), and two exports of one commit should be alike.
 * Compared by code unit, never by locale, so every host gives the same order.
 */
export function normalizeSchema(entries: Record<string, unknown>[]): Record<string, unknown>[] {
  const id = (entry: Record<string, unknown>) => (typeof entry['@id'] === 'string' ? entry['@id'] : '');
  const ordered = [...entries].sort((a, b) => (id(a) < id(b) ? -1 : id(a) > id(b) ? 1 : 0));
  return ordered.map((entry) => {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(entry)) {
      if (value && typeof value === 'object' && !Array.isArray(value) && (value as Record<string, unknown>)['@max_cardinality'] === 'inf') {
        const { ['@max_cardinality']: _inf, ...rest } = value as Record<string, unknown>;
        void _inf;
        out[key] = rest;
      } else {
        out[key] = value;
      }
    }
    return out;
  });
}

export type Pseudonyms = 'none' | 'stable' | 'per-export';

/** Fields of each class whose target is `User`, read from the schema (ADR-0021's guard reads the same map). */
function userFields(type: string): string[] {
  return Object.entries(fieldsOf(type))
    .filter(([, shape]) => shape.kind === 'reference' && shape.type === 'User')
    .map(([field]) => field);
}

const hex = (bytes: ArrayBuffer): string =>
  Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');

/**
 * Applies a profile (ADR-0031 decision 3; ADR-0021's deferred section).
 *
 * `full` leaves people as stored. `pseudonymous` replaces every `User` by a
 * stable opaque token and every reference to one by the token's id, keeping
 * nothing else about the person. `institutional` keeps `institution` beside
 * the token (ADR-0021: warrant without identity). The token is an HMAC
 * (hash-based message authentication code, SHA-256) of the `User` id under
 * `key`: the same key gives the same token in every export of a deployment,
 * so a corpus can be compared across time; without a key a random one is
 * minted for this export and the result says so. A `Grant` names a branch,
 * and a workspace branch begins with its owner's handle (`<handle>_<name>`,
 * ADR-0065), so that prefix is rewritten to the person's token too (ADR-0068).
 * Whose the branch is comes from the `Owner` grant naming it, not from the
 * prefix (ADR-0031, note of 2026-11-16; the 2026-11-09 review's E1): until
 * then a prefix was matched against today's handles alone, so an email
 * corrected after the branch was made left the old one in the clear, and of
 * two people whose emails share a local part the second one's branch took the
 * first one's token. A name with a `_` whose beginning is no handle of its
 * owner, or of exactly one person where no owner is on record, keeps none of
 * itself: `<token>_<opaque>` when owned, `branch-<opaque>` otherwise. A name
 * without a `_` is no workspace's and stays as it is. A
 * `CheckRequirement` names a branch too, and in `fromPrefix` the beginning of
 * branch names, so both are rewritten the same way (ADR-0070 decision 5);
 * its `reporter` is a reference to a `User` like any other, and its `params`
 * are a plugin's settings, left as stored like every free value.
 */
export async function applyProfile(
  documents: TerminusDocument[],
  profile: Profile,
  key: string | undefined
): Promise<{ documents: TerminusDocument[]; pseudonyms: Pseudonyms }> {
  if (profile === 'full') return { documents, pseudonyms: 'none' };

  const keyBytes = key ? new TextEncoder().encode(key) : crypto.getRandomValues(new Uint8Array(32));
  const hmacKey = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const tokens = new Map<string, string>();
  const tokenFor = async (userId: string): Promise<string> => {
    let token = tokens.get(userId);
    if (!token) {
      token = hex(await crypto.subtle.sign('HMAC', hmacKey, new TextEncoder().encode(userId))).slice(0, 32);
      tokens.set(userId, token);
    }
    return token;
  };

  // A value that stands for a name nobody is known by: the same key gives the same one, as a person's token.
  const opaque = async (value: string): Promise<string> => hex(await crypto.subtle.sign('HMAC', hmacKey, new TextEncoder().encode(`branch:${value}`))).slice(0, 16);

  // Handles by their owner, longest first so `ab_` is not taken for `a`'s. A person's branches
  // may begin with either handle: the email's (since 2026-11-08) or the external identifier's
  // (before, and for a record without an email), so both are rewritten.
  const handles = documents
    .filter((d) => d['@type'] === 'User' && typeof d.externalId === 'string')
    .flatMap((d) => {
      const user = { externalId: d.externalId as string, email: d.email };
      return [...new Set([handleFor(user), handleOf(user.externalId)])].map((handle) => ({ handle, userId: d['@id'] }));
    })
    .sort((a, b) => b.handle.length - a.handle.length);
  const handleIn = (branch: string, of?: string) => handles.filter(({ handle, userId }) => (of === undefined || userId === of) && branch.startsWith(`${handle}_`));
  // Whose a branch is, by the `Owner` grants that name it: the record of ownership (ADR-0068), where the name's
  // beginning is only a label taken when the branch was made.
  const owners = new Map<string, string[]>();
  for (const d of documents) {
    if (d['@type'] === 'Grant' && d.role === 'Owner' && typeof d.branch === 'string' && typeof d.user === 'string') {
      owners.set(d.branch, [...(owners.get(d.branch) ?? []), d.user]);
    }
  }
  const rewriteBranch = async (branch: string): Promise<string> => {
    const owned = owners.get(branch) ?? [];
    // An owner whose handle the name begins with: the token for the handle, the rest as named.
    for (const userId of owned) {
      const [mine] = handleIn(branch, userId);
      if (mine) return `${await tokenFor(userId)}${branch.slice(mine.handle.length)}`;
    }
    if (!branch.includes('_')) return branch;
    // Owned, and beginning with no handle its owner has now: an email corrected since the branch was made left the
    // old one in the name. Where that label ends cannot be told, so none of the name is kept.
    if (owned.length) return `${await tokenFor(owned[0])}_${await opaque(branch)}`;
    // No owner on record (a branch older than ownership, a `fromPrefix`): the handle of exactly one person is
    // theirs; one that two people share, or that nobody has, may be a person's all the same and is not kept.
    const users = new Set(handleIn(branch).map(({ userId }) => userId));
    const [only] = handleIn(branch);
    if (users.size === 1) return `${await tokenFor(only.userId)}${branch.slice(only.handle.length)}`;
    return `branch-${await opaque(branch)}`;
  };

  const out: TerminusDocument[] = [];
  for (const doc of documents) {
    if (doc['@type'] === 'User') {
      const token = await tokenFor(doc['@id']);
      const user: TerminusDocument = { '@id': `User/${token}`, '@type': 'User', externalId: token };
      if (profile === 'institutional' && typeof doc.institution === 'string') user.institution = doc.institution;
      out.push(user);
      continue;
    }
    const copy: TerminusDocument = { ...doc };
    for (const field of userFields(doc['@type'])) {
      const value = copy[field];
      if (typeof value === 'string') copy[field] = `User/${await tokenFor(value)}`;
      else if (Array.isArray(value)) {
        copy[field] = await Promise.all(value.map(async (v) => (typeof v === 'string' ? `User/${await tokenFor(v)}` : v)));
      }
    }
    if (doc['@type'] === 'Grant' || doc['@type'] === 'CheckRequirement') {
      for (const field of ['branch', 'fromPrefix']) {
        if (typeof copy[field] === 'string') copy[field] = await rewriteBranch(copy[field] as string);
      }
    }
    out.push(copy);
  }
  return { documents: out, pseudonyms: key ? 'stable' : 'per-export' };
}
