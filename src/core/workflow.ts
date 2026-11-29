import type { Bi } from './wiki.ts';

/** Which part of the test a build step belongs to; also the row band it is drawn in. */
export type WorkflowLane = 'part1' | 'part2' | 'part3';
export const WORKFLOW_LANES: readonly WorkflowLane[] = ['part1', 'part2', 'part3'];

/** One build step: what is built, what must exist first, and the command that proves it is done. */
export interface WorkflowNode {
  id: string;
  lane: WorkflowLane;
  title: Bi;
  /** Steps of the written walkthrough this node covers. */
  steps: number[];
  /** What you build here. */
  build: Bi;
  /** Why it sits here: what it needs and what it unblocks. */
  why: Bi;
  /** Command that must pass before moving on. */
  gate: string;
  /** Short commit hashes in the source repo, oldest first. */
  commits: string[];
  /** Nodes that must be done first. */
  deps: string[];
  /** Lab screen of the same project with the annotated screenshot. */
  screen?: string;
  /** Focus topic with the theory. */
  focus?: string;
}

export interface LabWorkflow {
  title: Bi;
  intro: Bi;
  /** Node whose longest chain of prerequisites is the critical path. */
  target: string;
  /** Number of steps in the written walkthrough; every one must be covered by a node. */
  stepCount: number;
  nodes: WorkflowNode[];
}

export interface WorkflowLayout {
  layer: Map<string, number>;
  pos: Map<string, { col: number; row: number }>;
  cols: number;
  rows: number;
  lanes: { lane: WorkflowLane; from: number; to: number }[];
}

/**
 * Layered layout: a node's column is the length of its longest chain of prerequisites, so every
 * edge points right. Lanes stack vertically; inside a lane and column nodes keep their data order.
 */
export function layoutWorkflow(nodes: WorkflowNode[]): WorkflowLayout {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const layer = new Map<string, number>();
  const depth = (id: string, seen = new Set<string>()): number => {
    const known = layer.get(id);
    if (known !== undefined) return known;
    if (seen.has(id)) throw new Error(`cycle at ${id}`);
    seen.add(id);
    const deps = byId.get(id)?.deps ?? [];
    const d = deps.length ? 1 + Math.max(...deps.map((x) => depth(x, seen))) : 0;
    layer.set(id, d);
    return d;
  };
  nodes.forEach((n) => depth(n.id));

  const cols = Math.max(0, ...layer.values()) + 1;
  const pos = new Map<string, { col: number; row: number }>();
  const lanes: WorkflowLayout['lanes'] = [];
  let offset = 0;
  for (const lane of WORKFLOW_LANES) {
    const inLane = nodes.filter((n) => n.lane === lane);
    if (!inLane.length) continue;
    let height = 0;
    for (let col = 0; col < cols; col++) {
      const here = inLane.filter((n) => layer.get(n.id) === col);
      here.forEach((n, i) => pos.set(n.id, { col, row: offset + i }));
      height = Math.max(height, here.length);
    }
    lanes.push({ lane, from: offset, to: offset + height - 1 });
    offset += height;
  }
  return { layer, pos, cols, rows: offset, lanes };
}

/** Nodes on a longest chain of prerequisites that ends at `target` (ties all count). */
export function criticalPath(nodes: WorkflowNode[], target: string): Set<string> {
  const { layer } = layoutWorkflow(nodes);
  const dependents = new Map<string, string[]>();
  for (const n of nodes) for (const d of n.deps) dependents.set(d, [...(dependents.get(d) ?? []), n.id]);
  // Longest distance (in edges) from a node forward to the target; -Infinity when unreachable.
  const memo = new Map<string, number>();
  const toTarget = (id: string): number => {
    if (id === target) return 0;
    const known = memo.get(id);
    if (known !== undefined) return known;
    const next = dependents.get(id) ?? [];
    const d = next.length ? 1 + Math.max(...next.map(toTarget)) : -Infinity;
    memo.set(id, d);
    return d;
  };
  const total = layer.get(target) ?? -1;
  return new Set(nodes.filter((n) => (layer.get(n.id) ?? 0) + toTarget(n.id) === total).map((n) => n.id));
}

export function validateWorkflow(
  wf: LabWorkflow,
  known: { screens: Set<string>; focus: Set<string> },
  label = 'workflow',
): string[] {
  const errors: string[] = [];
  const bi = (id: string, field: string, v: Bi | undefined) => {
    if (!v?.en?.trim() || !v?.id?.trim()) errors.push(`${label}/${id}: ${field} needs non-empty en and id text`);
  };
  bi('workflow', 'title', wf.title);
  bi('workflow', 'intro', wf.intro);
  const ids = new Set<string>();
  for (const n of wf.nodes) {
    if (ids.has(n.id)) errors.push(`${label}/${n.id}: duplicate id`);
    ids.add(n.id);
  }
  if (!ids.has(wf.target)) errors.push(`${label}: unknown target "${wf.target}"`);
  const covered = new Set<number>();
  for (const n of wf.nodes) {
    bi(n.id, 'title', n.title);
    bi(n.id, 'build', n.build);
    bi(n.id, 'why', n.why);
    if (!n.gate.trim()) errors.push(`${label}/${n.id}: needs a gate command`);
    if (!n.commits.length || n.commits.some((c) => !/^[0-9a-f]{7,40}$/.test(c))) errors.push(`${label}/${n.id}: needs commit hashes`);
    for (const d of n.deps) if (!ids.has(d)) errors.push(`${label}/${n.id}: unknown dep "${d}"`);
    if (n.screen && !known.screens.has(n.screen)) errors.push(`${label}/${n.id}: unknown screen "${n.screen}"`);
    if (n.focus && !known.focus.has(n.focus)) errors.push(`${label}/${n.id}: unknown focus topic "${n.focus}"`);
    n.steps.forEach((s) => covered.add(s));
  }
  for (let s = 1; s <= wf.stepCount; s++) if (!covered.has(s)) errors.push(`${label}: walkthrough step ${s} has no node`);
  if (!errors.some((e) => e.includes('unknown dep'))) {
    try {
      layoutWorkflow(wf.nodes);
    } catch (err) {
      errors.push(`${label}: ${(err as Error).message}`);
    }
  }
  return errors;
}
