/**
 * When two branches insert the same id (ADR-0025 decision 5, note of
 * 2026-12-01; Quiver's `docs/asks.md` §3): what differs between the two
 * copies, and whether they are the same record.
 *
 * The store refuses such a merge whole, naming only the id (check W2d), unless
 * the two copies are identical (W2). Through the API they never are, for two
 * reasons the hub owns rather than the people who wrote them:
 *
 * - **What the hub fills on create**, `createdBy` from the caller's identity
 *   (constraint 15) and `asOf` from the branch's head (constraint 13), so two
 *   people who make the same junction, a placement or a formative use, make
 *   two copies that differ in who made them;
 * - **nested store ids**, which the store draws afresh for every subdocument
 *   on every write and no client or hub can set (checks AB4 and AE;
 *   ADR-0023): a part is addressed by its `fragmentId`, an external reference
 *   or an attachment has no identity of its own.
 *
 * So the copies are compared with both set aside, a `Set` as a set (the store
 * gives no order a client chose), and the one `List` the schema has in order.
 * Two copies that differ only in what the hub fills are the same record
 * (`sameContent`). The merge route takes the target's copy of such a record
 * when neither copy has parts; one with parts still stops the merge, named
 * as the same record, since no write can make the store take the two as one
 * (the merge route says how).
 */
import type { TerminusDocument } from './store';

/** The fields the hub fills on create, which two people's copies of one record differ in. */
export const HUB_FILLED: ReadonlySet<string> = new Set(['createdBy', 'asOf']);

/**
 * The schema's ordered fields, `Class.field` for each `List` (`schema/schema.json`); every other array is a
 * `Set`. `insertConflicts.test.ts` holds this to the schema, so a new `List` fails until it is named here.
 */
export const ORDERED_FIELDS: ReadonlySet<string> = new Set(['AssessmentItem.options']);

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

/** A value as it compares: nested ids removed, keys sorted, a set's members in a canonical order. */
function comparable(value: unknown, ordered: boolean): unknown {
  if (Array.isArray(value)) {
    const members = value.map((v) => comparable(v, false));
    return ordered ? members : members.map((m) => JSON.stringify(m)).sort();
  }
  if (isObject(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .filter((key) => key !== '@id')
        .sort()
        .map((key) => [key, comparable(value[key], false)])
    );
  }
  return value;
}

/** The top-level fields whose values differ between two copies of one record, nested ids set aside; `@type` included. */
export function differingFields(a: TerminusDocument, b: TerminusDocument): string[] {
  const type = String(a['@type'] ?? '');
  const keys = new Set([...Object.keys(a), ...Object.keys(b)].filter((key) => key !== '@id'));
  return [...keys]
    .filter((key) => {
      const ordered = ORDERED_FIELDS.has(`${type}.${key}`);
      return JSON.stringify(comparable(a[key], ordered)) !== JSON.stringify(comparable(b[key], ordered));
    })
    .sort();
}

/** Whether every difference is one the hub made: the same record, written twice. */
export const sameContent = (fields: readonly string[]): boolean => fields.every((field) => HUB_FILLED.has(field));

/** Whether a document holds a subdocument anywhere: a part, an external reference, an attachment, each with a nested id the store draws. */
export function hasParts(document: TerminusDocument): boolean {
  const nested = (value: unknown): boolean =>
    Array.isArray(value) ? value.some(nested) : isObject(value) ? '@id' in value || Object.values(value).some(nested) : false;
  return Object.entries(document).some(([key, value]) => key !== '@id' && nested(value));
}
