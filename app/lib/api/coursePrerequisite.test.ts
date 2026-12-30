/**
 * The spike of ADR-0096 (branch spike/adr-0096-unit-prerequisite, never
 * merged): a course that requires another, and a course that declares an
 * objective, written through the generic document route like any record.
 *
 * The case is the record's own (GitHub issue #415): a chain, a branch and an
 * alternative held as text. B requires A, C requires B ("or X and Y", so no
 * type), D and E each require C. What the tests hold:
 *
 * - constraint 36 refuses a course that requires itself, by id or by capture,
 *   and passes every distinct pair (decision 8);
 * - constraint 0 keeps a module out of either end;
 * - the path read walks the links with no change (decision 12);
 * - the links are a separate claim: writing them changes no objective
 *   prerequisite and no coverage result (decision 3);
 * - a course declares an objective with no effect on coverage either;
 * - on this branch a prerequisite between objectives may leave its type out.
 *
 * Integration tests like write.test.ts: the store must be up with the seed.
 * Everything is written to one scratch branch, deleted afterwards.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from './app';

import { deleteScratchBranch } from '../operator/repair';

const AS_OPERATOR = { as: 'demo-designer@example.edu' };
const HEADERS = { 'Content-Type': 'application/json', 'Armature-User': 'demo-designer@example.edu' };
const stamp = Date.now().toString(36);
const BRANCH = `test-courseprereq-${stamp}`;
const q = `?branch=${BRANCH}`;

const post = (path: string, body: unknown) =>
  app.request(path, { method: 'POST', headers: HEADERS, body: JSON.stringify(body) });
const get = (path: string) => app.request(path, { headers: HEADERS });
const json = async (path: string) => {
  const res = await get(path);
  expect(res.status).toBe(200);
  return res.json();
};
const codes = async (res: Response): Promise<string[]> =>
  ((await res.json()).violations as Array<{ code: string }>).map((v) => v.code);

const course = (letter: string) => `Course/spike-${letter}-${stamp}`;
const link = (requirer: string, first: string, extra: Record<string, unknown> = {}) => ({
  '@type': 'CoursePrerequisite',
  label: `${requirer.toUpperCase()} requires ${first.toUpperCase()}`,
  course: course(requirer),
  prerequisite: course(first),
  ...extra,
});
const CLOSURE = '(<CoursePrerequisite.course >prerequisite){1,10}';
const MODULE = 'Module/how-ai-works';
const OBJECTIVE = 'LearningObjective/identify-ai-limitations';

/** What the tests say must not move: every objective prerequisite and every coverage block. */
async function untouched() {
  const prerequisites = (await json(`/api/v1/documents/PrerequisiteRecord${q}`)) as Array<Record<string, unknown>>;
  const coverage = (await json(`/api/v1/intelligence/coverage${q}`)) as { modules: unknown[] };
  return {
    prerequisites: prerequisites.map(({ '@id': id, objective, prerequisite, prerequisiteType }) => ({ id, objective, prerequisite, prerequisiteType })),
    coverage: coverage.modules,
  };
}

describe('CoursePrerequisite and CourseObjective (ADR-0096, the spike)', () => {
  let before: Awaited<ReturnType<typeof untouched>>;

  beforeAll(async () => {
    expect((await post('/api/v1/branches', { name: BRANCH, from: { branch: 'main' } })).status).toBe(201);
    const courses = ['a', 'b', 'c', 'd', 'e'].map((l) => ({ '@id': course(l), '@type': 'Course', label: `Course ${l.toUpperCase()}` }));
    expect((await post(`/api/v1/documents${q}`, { message: 'Five courses', documents: courses })).status).toBe(200);
    before = await untouched();
  });

  afterAll(async () => {
    await deleteScratchBranch(BRANCH, AS_OPERATOR).catch(() => undefined);
  });

  it('writes the links through the generic route, each keyed by its two courses', async () => {
    const res = await post(`/api/v1/documents${q}`, {
      message: 'A chain, a branch and an alternative',
      documents: [
        link('b', 'a', { prerequisiteType: 'Hard', statedRule: 'Prereq: A' }),
        link('c', 'b', { statedRule: 'Prereq: B (C- or better), or X and Y' }),
        link('d', 'c', { prerequisiteType: 'Hard', statedRule: 'Prereq: C' }),
        link('e', 'c', { prerequisiteType: 'Corequisite', statedRule: 'Coreq: C' }),
      ],
    });
    expect(res.status).toBe(200);
    const { ids } = (await res.json()) as { ids: string[] };
    expect(ids).toHaveLength(4);
    for (const id of ids) expect(id).toMatch(/^CoursePrerequisite\//);
  });

  it('reads each link back with its direction and its stated rule', async () => {
    const links = (await json(`/api/v1/documents/CoursePrerequisite${q}&course=${encodeURIComponent(course('c'))}`)) as Array<Record<string, unknown>>;
    expect(links).toHaveLength(1);
    expect(links[0]).toMatchObject({ course: course('c'), prerequisite: course('b'), statedRule: 'Prereq: B (C- or better), or X and Y' });
    // An alternative takes no type (decision 5).
    expect(links[0].prerequisiteType).toBeUndefined();
  });

  it('walks every course before a course with the path read, unchanged (decision 12)', async () => {
    const res = await get(`/api/v1/intelligence/paths?${new URLSearchParams({ from: course('d'), path: CLOSURE })}&branch=${BRANCH}`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { paths: Array<{ nodes: string[] }> };
    const reached = new Set(body.paths.flatMap((p) => p.nodes).filter((n) => n.startsWith('Course/')));
    expect([...reached].sort()).toEqual([course('a'), course('b'), course('c'), course('d')].sort());
    // E sits beside D, not before it.
    expect(reached.has(course('e'))).toBe(false);
  });

  it('refuses a course that requires itself (constraint 36)', async () => {
    const res = await post(`/api/v1/documents${q}`, { message: 'x', documents: [link('a', 'a')] });
    expect(res.status).toBe(422);
    expect(await codes(res)).toEqual(['requires_itself']);
  });

  it('refuses it when both ends are one capture of the same write', async () => {
    const res = await post(`/api/v1/documents${q}`, {
      message: 'x',
      documents: [
        { '@type': 'Course', '@capture': 'f', label: 'Course F' },
        { '@type': 'CoursePrerequisite', label: 'F requires F', course: { '@ref': 'f' }, prerequisite: { '@ref': 'f' } },
      ],
    });
    expect(res.status).toBe(422);
    expect(await codes(res)).toEqual(['requires_itself']);
  });

  it('keeps a module out of either end (constraint 0)', async () => {
    const res = await post(`/api/v1/documents${q}`, {
      message: 'x',
      documents: [{ '@type': 'CoursePrerequisite', label: 'Module as course', course: MODULE, prerequisite: course('a') }],
    });
    expect(res.status).toBe(422);
    expect(await codes(res)).toEqual(['reference_class']);
  });

  it('lets a course declare an objective, a course outcome', async () => {
    const res = await post(`/api/v1/documents${q}`, {
      message: 'A course outcome',
      documents: [{ '@type': 'CourseObjective', course: course('a'), target: OBJECTIVE, sequence: 1 }],
    });
    expect(res.status).toBe(200);
    const [declared] = (await json(`/api/v1/documents/CourseObjective${q}&course=${encodeURIComponent(course('a'))}`)) as Array<Record<string, unknown>>;
    expect(declared).toMatchObject({ course: course('a'), target: OBJECTIVE, sequence: 1 });
  });

  it('keeps a module out of a course outcome (constraint 0)', async () => {
    const res = await post(`/api/v1/documents${q}`, {
      message: 'x',
      documents: [{ '@type': 'CourseObjective', course: MODULE, target: OBJECTIVE }],
    });
    expect(res.status).toBe(422);
    expect(await codes(res)).toEqual(['reference_class']);
  });

  it('changes no objective prerequisite and no coverage result (decision 3)', async () => {
    expect(await untouched()).toEqual(before);
  });

  it('takes a prerequisite between objectives with no type, on this branch only', async () => {
    const res = await post(`/api/v1/documents${q}`, {
      message: 'A suggested link',
      documents: [
        {
          '@type': 'PrerequisiteRecord',
          label: 'Suggested',
          rationale: 'Suggested by a model, confidence High; not reviewed',
          objective: OBJECTIVE,
          prerequisite: 'LearningObjective/write-effective-prompts',
        },
      ],
    });
    expect(res.status).toBe(200);
    // The control for decision 3's test: the same comparison sees this write.
    expect(await untouched()).not.toEqual(before);
  });
});
