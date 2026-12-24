/**
 * A merge of an item whose options have a different length on each side
 * (GitHub issue #277; terminusdb/terminusdb#2675, platform check BF). On
 * TerminusDB 12.0.7 the store's apply answers success and drops every change
 * the source made to such an item, so the hub's merge, which checks only that
 * the result keeps the rules, would land without them. Whatever the hub does
 * about it, a merge must either carry both sides' changes or be refused with
 * the target unchanged, and a dry run must not call clean a merge that would
 * lose one.
 *
 * Integration tests: the TerminusDB container with the seed loaded. Scratch
 * branches only, deleted through the operator's deleteScratchBranch.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from './app';
import { deleteScratchBranch } from '../operator/repair';

const AS_OPERATOR = { as: 'demo-designer@example.edu' };
const HEADERS = { 'Content-Type': 'application/json', 'Armature-User': 'demo-designer@example.edu' };
const stamp = Date.now().toString(36);
const PARENT = `test-lists-parent-${stamp}`;
const CHILD = `test-lists-child-${stamp}`;
const REMOVER = `test-lists-remover-${stamp}`;
const ITEM = `AssessmentItem/lists-${stamp}`;

const send = (method: string, path: string, body: unknown) => app.request(path, { method, headers: HEADERS, body: JSON.stringify(body) });
const option = (fragmentId: string, text: string) => ({ '@type': 'ItemOption', fragmentId, text, isCorrect: fragmentId === 'a' });
const item = (stem: string, options: Array<ReturnType<typeof option>>) => ({
  '@type': 'AssessmentItem',
  label: `Lists ${stamp}`,
  stem: { '@type': 'TextFragment', fragmentId: 'stem', text: stem },
  options,
  itemType: 'MultipleChoice',
  status: 'Draft',
});
const THREE = [option('a', 'Alpha'), option('b', 'Beta'), option('c', 'Gamma')];
const writeItem = async (branch: string, doc: ReturnType<typeof item>, message: string) =>
  expect((await send('PUT', `/api/v1/documents/${ITEM}?branch=${branch}`, { message, document: doc })).status).toBe(200);
const readItem = async (branch: string) => (await app.request(`/api/v1/documents/${ITEM}?branch=${branch}`)).json();
const headOf = async (branch: string) => (await (await app.request(`/api/v1/branches/${branch}`)).json()).head.commit as string;
const fragmentIds = (doc: { options: Array<{ fragmentId: string }> }) => doc.options.map((o) => o.fragmentId);

/** Merges `source` into `target` and holds the outcome to "both changes landed, or refused with the target unchanged". */
async function mergeKeepsBoth(target: string, source: string, expected: { stem: string; options: string[] }) {
  const before = await headOf(target);
  const dry = await (await send('POST', `/api/v1/branches/${target}/merge`, { message: 'Would it merge?', from: source, dryRun: true })).json();
  const res = await send('POST', `/api/v1/branches/${target}/merge`, { message: `Merge ${source}`, from: source });
  if (res.status === 200) {
    const merged = await readItem(target);
    expect({ stem: merged.stem.text, options: fragmentIds(merged) }).toEqual(expected);
    return;
  }
  expect(res.status).toBe(409);
  expect(await headOf(target)).toBe(before);
  // The dry run said what the merge would meet, so a client never offers a merge that is then refused.
  expect(dry.conflicts.length).toBeGreaterThan(0);
}

describe('a merge of an item whose options differ in length on each side (GitHub issue #277)', () => {
  beforeAll(async () => {
    expect((await send('POST', '/api/v1/branches', { name: PARENT, from: { branch: 'main' } })).status).toBe(201);
    await writeItem(PARENT, item('Which bias?', THREE), 'An item with three options');
  });

  afterAll(async () => {
    for (const name of [CHILD, REMOVER, PARENT]) await deleteScratchBranch(name, AS_OPERATOR).catch(() => undefined);
  });

  it('brings in a stem edit to a branch that added an option', async () => {
    expect((await send('POST', '/api/v1/branches', { name: CHILD, from: { branch: PARENT } })).status).toBe(201);
    await writeItem(CHILD, item('Which bias?', [...THREE, option('d', 'Delta')]), 'Add option d');
    await writeItem(PARENT, item('Which of these biases?', THREE), 'Reword the stem');
    await mergeKeepsBoth(CHILD, PARENT, { stem: 'Which of these biases?', options: ['a', 'b', 'c', 'd'] });
  });

  it('merges an option removed on a branch into a parent that edited the stem', async () => {
    const stem = (await readItem(PARENT)).stem.text as string;
    const current = (await readItem(PARENT)).options.map((o: { fragmentId: string; text: string }) => option(o.fragmentId, o.text));
    expect((await send('POST', '/api/v1/branches', { name: REMOVER, from: { branch: PARENT } })).status).toBe(201);
    await writeItem(REMOVER, item(stem, current.filter((o: { fragmentId: string }) => o.fragmentId !== 'c')), 'Remove option c');
    await writeItem(PARENT, item(`${stem} (revised)`, current), 'Revise the stem');
    await mergeKeepsBoth(PARENT, REMOVER, { stem: `${stem} (revised)`, options: fragmentIds({ options: current }).filter((f) => f !== 'c') });
  });
});
