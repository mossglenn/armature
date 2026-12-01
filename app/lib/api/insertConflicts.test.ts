/**
 * The comparison behind an `InsertConflict` (./insertConflicts.ts; ADR-0025
 * decision 5, note of 2026-12-01): two copies of one record compared with
 * nested store ids set aside, a `Set` as a set, the schema's one `List` in
 * order; what the hub fills told apart from what a person wrote; and whether a
 * copy has parts. No store: the merge route's tests in app.test.ts hold it
 * against TerminusDB.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { differingFields, hasParts, ORDERED_FIELDS, sameContent } from './insertConflicts';

const need = (fields: Record<string, unknown>) => ({ '@id': 'LearningNeed/n', '@type': 'LearningNeed', label: 'N', rationale: 'r', ...fields });

describe('differingFields', () => {
  it('names the fields whose values differ, @type included and @id never', () => {
    expect(differingFields(need({ createdBy: 'User/a' }), need({ createdBy: 'User/b', label: 'M' }))).toEqual(['createdBy', 'label']);
    expect(differingFields(need({}), { ...need({}), '@type': 'LearningEvidence' })).toEqual(['@type']);
    expect(differingFields(need({}), { ...need({}), '@id': 'LearningNeed/other' })).toEqual([]);
    expect(differingFields(need({ priority: 'High' }), need({}))).toEqual(['priority']);
  });

  it('sets nested store ids aside, at any depth, which the store draws on every write', () => {
    const ref = (id: string) => ({ '@id': `LearningNeed/n/externalRefs/ExternalRef/${id}`, '@type': 'ExternalRef', system: 'Other', identifier: 'x' });
    expect(differingFields(need({ externalRefs: [ref('1')] }), need({ externalRefs: [ref('2')] }))).toEqual([]);
    expect(differingFields(need({ externalRefs: [ref('1')] }), need({ externalRefs: [{ ...ref('2'), identifier: 'y' }] }))).toEqual(['externalRefs']);
  });

  it('compares a Set as a set and the one List in order', () => {
    const item = (options: unknown[], assesses: string[]) => ({ '@id': 'AssessmentItem/i', '@type': 'AssessmentItem', assesses, options });
    expect(differingFields(item([], ['LearningObjective/a', 'LearningObjective/b']), item([], ['LearningObjective/b', 'LearningObjective/a']))).toEqual([]);
    const a = { '@type': 'ItemOption', fragmentId: 'a', text: 'A' };
    const b = { '@type': 'ItemOption', fragmentId: 'b', text: 'B' };
    expect(differingFields(item([a, b], []), item([b, a], []))).toEqual(['options']);
  });
});

describe('sameContent', () => {
  it('holds when only what the hub fills differs: createdBy and asOf', () => {
    expect(sameContent([])).toBe(true);
    expect(sameContent(['createdBy', 'asOf'])).toBe(true);
    expect(sameContent(['createdBy', 'label'])).toBe(false);
  });
});

describe('hasParts', () => {
  it('finds a subdocument at any depth, and never takes a reference for one', () => {
    expect(hasParts(need({ assesses: ['LearningObjective/a'] }))).toBe(false);
    expect(hasParts(need({ externalRefs: [{ '@id': 'x', '@type': 'ExternalRef' }] }))).toBe(true);
    expect(hasParts({ '@id': 'AssessmentItem/i', '@type': 'AssessmentItem', stem: { '@id': 's', '@type': 'TextFragment', text: 'Q' } })).toBe(true);
    expect(hasParts(need({ params: { rules: {} } }))).toBe(false);
  });
});

describe('ORDERED_FIELDS', () => {
  it("names every List in the schema and nothing else, so a new List fails here until it is named", () => {
    const schema = JSON.parse(readFileSync(join(__dirname, '../../../schema/schema.json'), 'utf8')) as Array<Record<string, unknown>>;
    const lists = schema.flatMap((c) =>
      Object.entries(c)
        .filter(([, v]) => typeof v === 'object' && v !== null && (v as { '@type'?: string })['@type'] === 'List')
        .map(([field]) => `${String(c['@id'])}.${field}`)
    );
    expect([...ORDERED_FIELDS].sort()).toEqual(lists.sort());
  });
});
