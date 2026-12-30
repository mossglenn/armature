/**
 * The Focus page's data (docs/graph-view-plan.md §3.2): one record's
 * neighborhood as the hub's trace read returns it, mapped onto the drawing
 * the Graph page already derives, so the Focus page is a clean extract of
 * the Graph rather than a second renderer. Pure, like the rest of lib/graph.
 */
import type { DerivedGraph, GraphNode } from './derive';
import { neighbors, reach, traceSelection, type Selection } from './relations';

/**
 * The types the trace read walks from (docs/api.md, `untraceable_type` for
 * any other). focus.test.ts checks this set against the hub, so the panel
 * can disable the Trace relation for a class without a round trip.
 */
export const TRACEABLE: ReadonlySet<string> = new Set([
  'LearningMetric', 'LearningDataset', 'Assessment', 'AssessmentItem', 'LearningObjective', 'LearningNeed', 'DescriptiveEvidence', 'Module', 'LearningActivity',
]);

export const isTraceable = (cls: string): boolean => TRACEABLE.has(cls);

/** What the trace read returns, as much of it as the drawing uses. */
export interface TraceLike {
  root: { id: string };
  nodes: Array<{ id: string }>;
  edges: Array<{ from: string; to: string; through?: { id?: string } | string }>;
  /** Notes, findings and attestations about any node reached; an attestation carries its `state`. */
  annotations: unknown[];
}

/** The attestations' states from a trace's annotations, by attestation id. */
export function attestationStates(annotations: unknown[]): Map<string, string> {
  const states = new Map<string, string>();
  for (const a of annotations) {
    if (!a || typeof a !== 'object') continue;
    const r = a as Record<string, unknown>;
    if (r.type === 'Attestation' && typeof r.id === 'string' && typeof r.state === 'string') states.set(r.id, r.state);
  }
  return states;
}

export interface Focus {
  root: string;
  /** The records drawn. */
  ids: Set<string>;
  /** The walk itself, lit when nothing is selected. */
  lit: Selection;
  states: Map<string, string>;
}

/**
 * The focus of a traceable record: the trace's nodes, its edges lit, its
 * attestation states; with what the trace does not follow (ADR-0096, the
 * spike): the records a relationship joins the root to directly (an
 * objective's prerequisites and the courses declaring it), and its lineage.
 */
export function focusOfTrace(graph: DerivedGraph, trace: TraceLike): Focus {
  const lit = union(traceSelection(graph, trace), joined(graph, trace.root.id), lineage(graph, trace.root.id));
  const ids = new Set([trace.root.id, ...lit.nodes]);
  return { root: trace.root.id, ids, lit, states: attestationStates(trace.annotations) };
}

/** The focus of any other record: what it references and what references it (plan §3.2), and its lineage. */
export function focusOfNeighbors(graph: DerivedGraph, id: string): Focus {
  const lit = union(neighbors(graph, id), lineage(graph, id));
  return { root: id, ids: new Set(lit.nodes), lit, states: new Map() };
}

/**
 * A record's lineage: every record a chain of same-stage edges leads to it
 * from (what it builds on) or from it to (what builds on it), so a course's
 * page shows the whole chain of its prerequisites rather than one step.
 * Upstream and downstream are walked apart: a record that shares a
 * prerequisite with the root is a sibling, not its lineage.
 */
export function lineage(graph: DerivedGraph, id: string): Selection {
  const within: DerivedGraph = { ...graph, edges: graph.edges.filter((e) => e.sameStage) };
  return union(reach(within, id, 'upstream', Infinity), reach(within, id, 'downstream', Infinity));
}

/** The root and the records its relationship edges join it to, whatever the trace follows. */
function joined(graph: DerivedGraph, id: string): Selection {
  const nodes = new Set([id]);
  const edges = new Set<string>();
  for (const e of graph.edges) {
    if (e.kind !== 'junction' || (e.source !== id && e.target !== id)) continue;
    edges.add(e.id);
    nodes.add(e.source === id ? e.target : e.source);
  }
  return { nodes, edges };
}

function union(...selections: Selection[]): Selection {
  return {
    nodes: new Set(selections.flatMap((s) => [...s.nodes])),
    edges: new Set(selections.flatMap((s) => [...s.edges])),
  };
}

/**
 * The drawing restricted to a set of records: their nodes, the edges between
 * them, the counts recounted over what is drawn (hidden documents and the
 * junctions drawn as edges included, people left out as always).
 */
export function restrict(graph: DerivedGraph, ids: ReadonlySet<string>): DerivedGraph {
  const nodes = graph.nodes.filter((n) => ids.has(n.id));
  const edges = graph.edges.filter((e) => ids.has(e.source) && ids.has(e.target));
  const counts = new Map<string, number>();
  const count = (cls: string) => counts.set(cls, (counts.get(cls) ?? 0) + 1);
  for (const n of nodes) count(n.cls);
  for (const e of edges) if (e.junction) count(e.junction['@type']);
  return { ...graph, nodes, edges, counts };
}

/** A record's local part for a route: `AssessmentItem/bias-type-mc` → `bias-type-mc`. */
export const focusPath = (node: Pick<GraphNode, 'id' | 'cls'>): string =>
  `/graph/${node.cls}/${encodeURIComponent(node.id.startsWith(`${node.cls}/`) ? node.id.slice(node.cls.length + 1) : node.id)}`;
