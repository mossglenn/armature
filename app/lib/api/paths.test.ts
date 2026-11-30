/**
 * The path read (architecture decision record ADR-0074), over the seed and a
 * scratch branch. Integration tests like intelligence.test.ts: the container
 * must be up with the seed loaded.
 *
 * The seed holds four prerequisite records in two chains two hops deep
 * (distinguish-bias-types → describe-model-training → distinguish-ai-approaches,
 * write-effective-prompts → evaluate-ai-objectives → distinguish-ai-approaches),
 * three of them Hard. The scratch branch adds one record that closes the first
 * chain into a cycle.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { app } from './app';
import { PATH_LIMITS } from './intelligence/paths';
import { deleteScratchBranch } from '../operator/repair';

const AS_OPERATOR = { as: 'demo-designer@example.edu' };
const HEADERS = { 'Content-Type': 'application/json', 'Armature-User': 'demo-designer@example.edu' };
const BRANCH = `test-paths-${Date.now().toString(36)}`;
const CLOSURE = '(<PrerequisiteRecord.objective >prerequisite){1,10}';

const read = (from: string, path: string, at = '') => app.request(`/api/v1/intelligence/paths?${new URLSearchParams({ from, path })}${at}`, { headers: HEADERS });
async function paths(from: string, path: string, at = '') {
  const res = await read(from, path, at);
  expect(res.status).toBe(200);
  return { etag: res.headers.get('etag'), body: (await res.json()) as { from: string[]; path: string; paths: Array<{ nodes: string[]; cycle?: true }>; nodes: Record<string, Record<string, unknown>> } };
}
async function refused(from: string, path: string, status: number, code: string) {
  const res = await read(from, path);
  expect(res.status).toBe(status);
  const body = (await res.json()) as { error: string; message: string };
  expect(body.error).toBe(code);
  return body;
}
/** The objectives along a path, by their ids' local parts. */
const objectives = (nodes: string[]) => nodes.filter((n) => n.startsWith('LearningObjective/')).map((n) => n.slice(n.indexOf('/') + 1));

describe('GET /api/v1/intelligence/paths on the seed', () => {
  it('walks every prerequisite at any depth, each node summarized with its enumeration fields', async () => {
    const { etag, body } = await paths('LearningObjective/distinguish-bias-types', CLOSURE);
    expect(etag).toMatch(/^"[a-z0-9]+"$/);
    expect(body.path).toBe(CLOSURE);
    expect(body.paths.map((p) => objectives(p.nodes))).toEqual([
      ['distinguish-bias-types', 'describe-model-training'],
      ['distinguish-bias-types', 'describe-model-training', 'distinguish-ai-approaches'],
    ]);
    expect(body.paths.every((p) => !p.cycle)).toBe(true);
    expect(body.nodes['LearningObjective/distinguish-bias-types']).toMatchObject({ type: 'LearningObjective', bloomsLevel: 'Analyze' });
    const record = body.paths[0]!.nodes[1]!;
    expect(body.nodes[record]).toMatchObject({ type: 'PrerequisiteRecord', prerequisiteType: 'Hard' });
    // Nothing that names a person, on any node.
    for (const node of Object.values(body.nodes)) expect(Object.keys(node)).not.toContain('createdBy');
  });

  it('starts from every document of a class, and lists a start with no path in from alone', async () => {
    const { body } = await paths('LearningObjective', '<PrerequisiteRecord.objective >prerequisite');
    expect(body.from.length).toBeGreaterThan(4);
    expect(body.paths.map((p) => objectives(p.nodes).join(' > '))).toEqual([
      'describe-model-training > distinguish-ai-approaches',
      'distinguish-bias-types > describe-model-training',
      'evaluate-ai-objectives > distinguish-ai-approaches',
      'write-effective-prompts > evaluate-ai-objectives',
    ]);
  });

  it('keeps only the nodes a filter names', async () => {
    const { body } = await paths('LearningObjective', '<PrerequisiteRecord.objective[prerequisiteType=Hard] >prerequisite');
    expect(body.paths).toHaveLength(3);
    expect(body.paths.map((p) => objectives(p.nodes)[0])).not.toContain('evaluate-ai-objectives');
  });

  it("follows the Whyfinder's chain from an item to its evidence, with the link's confidence", async () => {
    const { body } = await paths('AssessmentItem/bias-type-mc', '>assesses >generatedBy <NeedEvidenceLink.need >evidence');
    expect(body.paths).toHaveLength(1);
    const [item, objective, need, link, evidence] = body.paths[0]!.nodes;
    expect([item, objective, need]).toEqual(['AssessmentItem/bias-type-mc', 'LearningObjective/distinguish-bias-types', 'LearningNeed/conceptual-gap']);
    expect(body.nodes[link!]).toMatchObject({ type: 'NeedEvidenceLink', confidence: expect.any(String) });
    expect(body.nodes[evidence!]!.type).toBe('DescriptiveEvidence');
  });

  it('narrows a step to a subclass and continues from it', async () => {
    const { body } = await paths('Module/risks-and-ethics', '<Assessment.module <ItemInstance.assessment >implements:AssessmentItem[status=Approved]');
    expect(body.paths.length).toBeGreaterThan(0);
    for (const p of body.paths) expect(body.nodes[p.nodes[p.nodes.length - 1]!]).toMatchObject({ type: 'AssessmentItem', status: 'Approved' });
  });

  it('refuses what is not a path, naming the step', async () => {
    const cases: Array<[string, string, RegExp]> = [
      ['LearningObjective', '>bloomsLevel', /not a reference field/],
      ['LearningObjective', '>nothing', /has no field nothing/],
      ['LearningObjective', '<Nothing.objective', /no class Nothing/],
      ['LearningObjective', '<ItemInstance.assessment', /names a Assessment, never a LearningObjective/],
      ['LearningObjective', '<PrerequisiteRecord.objective[rationale=x]', /not an enumeration/],
      ['LearningObjective', '<PrerequisiteRecord.objective[prerequisiteType=Strict]', /Strict is not a value of PrerequisiteType/],
      ['LearningObjective', '>generatedBy:LearningObjective', /not LearningNeed or a kind of it/],
      ['LearningObjective', '((<PrerequisiteRecord.objective >prerequisite){1,2}){1,2}', /do not nest/],
      ['LearningObjective', '(<PrerequisiteRecord.objective){1,3}', /must end at the class it starts from/],
      ['LearningObjective', '(<PrerequisiteRecord.objective >prerequisite){3,2}', /min <= max/],
      ['LearningObjective', '<DesignRecord.subject', /no field subject|abstract/],
      ['AssessmentItem/a,LearningObjective/b', '>assesses', /one class/],
      ['LearningObjective', '', /Name where the path starts/],
    ];
    for (const [from, path, message] of cases) {
      const res = await read(from, path);
      expect(res.status, `${from} ${path}`).toBe(400);
      const body = (await res.json()) as { error: string; message: string };
      expect(body.error, `${from} ${path}`).toBe('bad_path');
      expect(body.message, `${from} ${path}`).toMatch(message);
    }
  });

  it('cannot be written to tally by person: questions 36 to 38 step to a person (decision 3)', async () => {
    // 36: how many items did each person write or attest?
    await refused('AssessmentItem', '>createdBy', 400, 'person_step_refused');
    await refused('AssessmentItem', '<Attestation.subject >attestedBy', 400, 'person_step_refused');
    // 37: whose attestations go stale most often?
    await refused('Attestation', '>attestedBy', 400, 'person_step_refused');
    // 38: which designer's modules have the lowest coverage?
    await refused('Module', '>createdBy', 400, 'person_step_refused');
    // And nothing outside the design records.
    await refused('Grant', '>user', 400, 'path_outside_design');
    await refused('LearningObjective', '<Grant.user', 400, 'path_outside_design');
  });

  it('refuses a request over a limit rather than answering part of it (decision 6)', async () => {
    const tooLong = Array.from({ length: PATH_LIMITS.maxSteps + 1 }, (_, i) => (i % 2 ? '>prerequisite' : '<PrerequisiteRecord.objective')).join(' ');
    expect((await refused('LearningObjective', tooLong, 422, 'path_too_large')).message).toMatch(/steps/);
    await refused('LearningObjective', `(<PrerequisiteRecord.objective >prerequisite){1,${PATH_LIMITS.maxRepeat + 1}}`, 422, 'path_too_large');
  });

  it('answers 404 for a start the ref does not hold', async () => {
    await refused('LearningObjective/no-such-objective', CLOSURE, 404, 'not_found');
  });

  it('is published with its limits', async () => {
    const discovery = (await (await app.request('/api/v1/discover')).json()) as { capabilities: Record<string, unknown> };
    expect(discovery.capabilities['armature/intelligence.paths']).toMatchObject({ fallback: 'reject', ...PATH_LIMITS });
  });
});

describe('GET /api/v1/intelligence/paths over a prerequisite cycle (decision 4)', () => {
  let before = '';

  beforeAll(async () => {
    const created = await app.request('/api/v1/branches', { method: 'POST', headers: HEADERS, body: JSON.stringify({ name: BRANCH, from: { branch: 'main' } }) });
    expect(created.status).toBe(201);
    before = (await paths('LearningObjective', CLOSURE, `&branch=${BRANCH}`)).etag!.replace(/"/g, '');
    const write = await app.request(`/api/v1/documents?branch=${BRANCH}`, {
      method: 'POST',
      headers: HEADERS,
      body: JSON.stringify({
        message: 'A prerequisite that closes a chain into a cycle',
        documents: [
          {
            '@type': 'PrerequisiteRecord',
            label: 'Approaches require bias types (a cycle, for the test)',
            rationale: 'Written only to make a cycle.',
            prerequisiteType: 'Soft',
            objective: 'LearningObjective/distinguish-ai-approaches',
            prerequisite: 'LearningObjective/distinguish-bias-types',
          },
        ],
      }),
    });
    expect(write.status).toBe(200);
  });

  afterAll(async () => {
    await deleteScratchBranch(BRANCH, AS_OPERATOR).catch(() => undefined);
  });

  it('ends a path where it returns to a node on it, marked cycle, and reports it', async () => {
    const { body } = await paths('LearningObjective/distinguish-bias-types', CLOSURE, `&branch=${BRANCH}`);
    const cycles = body.paths.filter((p) => p.cycle);
    expect(cycles.map((p) => objectives(p.nodes))).toEqual([['distinguish-bias-types', 'describe-model-training', 'distinguish-ai-approaches', 'distinguish-bias-types']]);
    expect(body.paths.filter((p) => !p.cycle).map((p) => objectives(p.nodes).length)).toEqual([2, 3]);
  });

  it('reaches the cycle from outside it and stops there', async () => {
    const { body } = await paths('LearningObjective/write-effective-prompts', CLOSURE, `&branch=${BRANCH}`);
    const longest = body.paths.filter((p) => !p.cycle).map((p) => objectives(p.nodes)).sort((a, b) => b.length - a.length)[0];
    expect(longest).toEqual(['write-effective-prompts', 'evaluate-ai-objectives', 'distinguish-ai-approaches', 'distinguish-bias-types', 'describe-model-training']);
    const ending = body.paths.find((p) => p.cycle);
    expect(ending && objectives(ending.nodes)).toEqual([
      'write-effective-prompts',
      'evaluate-ai-objectives',
      'distinguish-ai-approaches',
      'distinguish-bias-types',
      'describe-model-training',
      'distinguish-ai-approaches',
    ]);
  });

  it('reads at an older commit by ref, where there was no cycle', async () => {
    const { etag, body } = await paths('LearningObjective', CLOSURE, `&ref=${before}`);
    expect(etag).toBe(`"${before}"`);
    expect(body.paths.some((p) => p.cycle)).toBe(false);
  });
});
