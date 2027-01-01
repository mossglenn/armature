/**
 * The layout (docs/graph-view-plan.md §9.2): dagre left to right with every
 * node pinned to its stage's column, same-stage edges drawn but not ranked,
 * and column headers from the stage table.
 */
import { describe, expect, it } from 'vitest';
import { app } from '../api/app';
import { derive, type Doc, type GraphEdge, type GraphNode } from './derive';
import { FIXTURE } from './fixture';
import { NODE_WIDTH, keptLayoutKey, keptLayouts, layout, type Layout } from './layout';
import { columnOf } from './stages';

/** Pairs of edges between the same two columns that cross, by their ends' heights (edges sharing an end excluded). */
function crossings(nodes: GraphNode[], edges: GraphEdge[], laid: Layout): number {
  const stage = new Map(nodes.map((n) => [n.id, Math.floor(n.stage)]));
  const y = (id: string) => laid.positions.get(id)!.y;
  const es = edges.filter((e) => !e.sameStage && laid.positions.has(e.source) && laid.positions.has(e.target));
  let count = 0;
  for (let i = 0; i < es.length; i++) {
    for (let j = i + 1; j < es.length; j++) {
      const a = es[i], b = es[j];
      if (stage.get(a.source) !== stage.get(b.source) || stage.get(a.target) !== stage.get(b.target)) continue;
      if (a.source === b.source || a.target === b.target) continue;
      if ((y(a.source) - y(b.source)) * (y(a.target) - y(b.target)) < 0) count++;
    }
  }
  return count;
}

describe('layout', () => {
  it('puts every node in its stage column, whatever its edges', () => {
    const nodes = [
      { id: 'a', stage: 0 }, { id: 'lonely', stage: 0 }, { id: 'pulled', stage: 0 },
      { id: 'b', stage: 1 }, { id: 'c', stage: 1 }, { id: 'd', stage: 3 }, { id: 'e', stage: 3 },
    ];
    const edges = [
      { source: 'a', target: 'b', sameStage: false },
      { source: 'b', target: 'd', sameStage: false },
      { source: 'b', target: 'c', sameStage: true },
      { source: 'a', target: 'd', sameStage: false },
      // A node whose every edge goes far right: a shortest-edges ranker would
      // pull it out of its column (seen on the seed's objectives, 2026-10-22).
      { source: 'pulled', target: 'd', sameStage: false },
      { source: 'pulled', target: 'e', sameStage: false },
    ];
    const { positions, columns } = layout(nodes, edges);
    const x = (id: string) => positions.get(id)!.x;
    expect(x('a')).toBe(x('lonely'));
    expect(x('a')).toBe(x('pulled'));
    expect(x('b')).toBe(x('c'));
    expect(x('d')).toBe(x('e'));
    expect(x('a')).toBeLessThan(x('b'));
    expect(x('b')).toBeLessThan(x('d'));
    expect(columns.map((c) => c.stage)).toEqual([0, 1, 3]);
    expect(columns.map((c) => c.header)).toEqual([columnOf(0), columnOf(1), columnOf(3)]);
    expect(columns[0]).toMatchObject({ x: x('a'), width: NODE_WIDTH });
  });

  it('lays the fixture out in lifecycle order, one header per column', () => {
    const g = derive(FIXTURE);
    const l = layout(g.nodes, g.edges);
    const headers = l.columns.map((c) => c.header);
    expect(new Set(headers).size).toBe(headers.length);
    const x = (id: string) => l.positions.get(id)!.x;
    // Every node of one stage shares a column, and the stages read left to right.
    for (const n of g.nodes) for (const m of g.nodes) if (n.stage === m.stage) expect(x(n.id), `${n.id} and ${m.id}`).toBe(x(m.id));
    expect(x('DescriptiveEvidence/e')).toBeLessThan(x('LearningNeed/n'));
    expect(x('LearningNeed/n')).toBeLessThan(x('LearningObjective/o1'));
    expect(x('LearningObjective/o1')).toBeLessThan(x('AssessmentItem/i1'));
    expect(x('AssessmentItem/i1')).toBeLessThan(x('Assessment/a'));
    expect(x('Assessment/a')).toBeLessThan(x('Module/m'));
    expect(x('Module/m')).toBeLessThan(x('Course/c'));
    expect(x('Course/c')).toBeLessThan(x('LearningDataset/d'));
    expect(x('LearningDataset/d')).toBeLessThan(x('LearningMetric/mt'));
    expect(x('LearningMetric/mt')).toBeLessThan(x('DesignNote/note'));
    expect(l.width).toBeGreaterThan(0);
    expect(l.height).toBeGreaterThan(0);
  });

  it('lays one design out one way, whatever order its records come in (GitHub issue #421)', () => {
    // Two stores holding the same records export them in different orders;
    // the drawing must not depend on which one was read.
    const laidOut = (docs: Doc[]) => {
      const g = derive(docs);
      const l = layout(g.nodes, g.edges);
      return { positions: Object.fromEntries([...l.positions].sort(([a], [b]) => (a < b ? -1 : 1))), columns: l.columns, width: l.width, height: l.height };
    };
    const expected = laidOut(FIXTURE);
    const orders = [[...FIXTURE].reverse(), ...[1, 2, 3, 4, 5].map((seed) => shuffled(FIXTURE, seed))];
    // The control: each order must reach layout() as different input, or the
    // equality below could pass without testing anything (before the sort,
    // the reversed fixture moved the need and both objectives; 2027-01-01).
    const inputOrder = (docs: Doc[]) => {
      const g = derive(docs);
      return [g.nodes.map((n) => n.id).join(' '), g.edges.map((e) => `${e.source}>${e.target}`).join(' ')];
    };
    const [fixtureNodes, fixtureEdges] = inputOrder(FIXTURE);
    for (const docs of orders) {
      const [nodes, edges] = inputOrder(docs);
      expect(nodes).not.toBe(fixtureNodes);
      expect(edges).not.toBe(fixtureEdges);
    }
    for (const docs of orders) expect(laidOut(docs)).toEqual(expected);
  });
});

/** A copy of `items` in an order fixed by `seed` (Fisher–Yates over mulberry32), so a failure reproduces. */
function shuffled<T>(items: readonly T[], seed: number): T[] {
  let s = seed >>> 0;
  const random = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

describe('keptLayouts', () => {
  const laidOut = (n: number): Layout => ({ positions: new Map(), columns: [], width: n, height: n });

  it('lays out once per key, and every time with no key', () => {
    const kept = keptLayouts();
    let calls = 0;
    const compute = () => laidOut(++calls);
    const first = kept('c1|view', compute);
    expect(kept('c1|view', compute)).toBe(first);
    expect(calls).toBe(1);
    expect(kept('c1|other', compute)).not.toBe(first);
    expect(calls).toBe(2);
    kept(undefined, compute);
    kept(undefined, compute);
    expect(calls).toBe(4);
  });

  it('keeps the most recently used, dropping the oldest past its limit', () => {
    const kept = keptLayouts(2);
    let calls = 0;
    const compute = () => laidOut(++calls);
    kept('a', compute);
    kept('b', compute);
    kept('a', compute); // a is now the most recent
    kept('c', compute); // b goes
    expect(calls).toBe(3);
    kept('a', compute);
    expect(calls).toBe(3);
    kept('b', compute);
    expect(calls).toBe(4);
  });
});

describe('keptLayoutKey', () => {
  const view = {
    at: 'c1', hidden: new Set(['DesignNote']), junctionsAsEdges: true, focus: undefined as Set<string> | undefined,
    ghosts: new Set<string>(), ghostsAt: undefined as string | undefined,
  };

  it('changes with every part that chooses the records drawn', () => {
    const base = keptLayoutKey(view);
    expect(base).toBeDefined();
    // The control: the same view, its sets in another order, is the same key.
    expect(keptLayoutKey({ ...view, hidden: new Set(['DesignNote']) })).toBe(base);
    const others = [
      { ...view, at: 'c2' },
      { ...view, hidden: new Set<string>() },
      { ...view, junctionsAsEdges: false },
      { ...view, focus: new Set(['LearningObjective/o1']) },
      { ...view, ghosts: new Set(['AssessmentItem/gone']) },
    ];
    for (const other of others) expect(keptLayoutKey(other)).not.toBe(base);
    expect(keptLayoutKey({ ...view, focus: new Set(['b', 'a']) })).toBe(keptLayoutKey({ ...view, focus: new Set(['a', 'b']) }));
  });

  it('names the commit the ghosts were read at, and only when there are ghosts', () => {
    const ghosts = new Set(['AssessmentItem/gone']);
    expect(keptLayoutKey({ ...view, ghosts, ghostsAt: 's1' })).not.toBe(keptLayoutKey({ ...view, ghosts, ghostsAt: 's2' }));
    expect(keptLayoutKey({ ...view, ghostsAt: 's1' })).toBe(keptLayoutKey({ ...view, ghostsAt: 's2' }));
  });

  it('is undefined with no commit, so nothing is kept', () => {
    expect(keptLayoutKey({ ...view, at: undefined })).toBeUndefined();
  });
});

describe('the seed', () => {
  it('orders each column by its real edges: few crossings between neighboring columns, a compact drawing', async () => {
    // With the anchor edges weighing as much as real ones (before 2026-10-23)
    // the seed laid out with 24 crossings; with them weighing almost nothing,
    // 8. The bound is half the old figure. The layout no longer depends on the
    // order the store returns documents in (GitHub issue #421: 9 crossings and
    // a height of 1648 on a fresh seed, in its order and reversed,
    // 2027-01-01), but it still moves with the records a store holds, and a
    // local `main` drifts from the seed (app/README.md § Tests), so neither
    // figure is asserted exactly.
    const res = await app.request('/api/v1/export?profile=full');
    expect(res.status).toBe(200);
    const { documents } = (await res.json()) as { documents: Doc[] };
    const g = derive(documents);
    const laid = layout(g.nodes, g.edges);
    expect(crossings(g.nodes, g.edges, laid)).toBeLessThanOrEqual(12);
  });
});
