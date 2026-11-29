import { describe, expect, it } from 'vitest';
import { focusProjects } from '../src/content/focus/index.ts';
import { labProjects } from '../src/content/lab/index.ts';
import { criticalPath, layoutWorkflow, validateWorkflow, type LabWorkflow, type WorkflowNode } from '../src/core/workflow.ts';

const bi = (s: string) => ({ en: s, id: s });
const node = (id: string, deps: string[] = [], lane: WorkflowNode['lane'] = 'part2', steps = [1]): WorkflowNode => ({
  id, lane, deps, steps, title: bi(id), build: bi('b'), why: bi('w'), gate: 'npm test', commits: ['abcdef1'],
});
const wf = (nodes: WorkflowNode[], target = nodes.at(-1)!.id, stepCount = 1): LabWorkflow => ({
  title: bi('t'), intro: bi('i'), target, stepCount, nodes,
});
const known = { screens: new Set<string>(), focus: new Set<string>() };

describe('layoutWorkflow', () => {
  it('puts each node one column right of its deepest prerequisite', () => {
    const { layer } = layoutWorkflow([node('a'), node('b', ['a']), node('c', ['a']), node('d', ['b', 'c'])]);
    expect(Object.fromEntries(layer)).toEqual({ a: 0, b: 1, c: 1, d: 2 });
  });

  it('stacks lanes and never places two nodes on the same cell', () => {
    const nodes = [node('a'), node('p1', ['a'], 'part1'), node('b', ['a']), node('c', ['a']), node('r', ['a'], 'part3')];
    const { pos, rows, lanes } = layoutWorkflow(nodes);
    const cells = [...pos.values()].map((p) => `${p.col}:${p.row}`);
    expect(new Set(cells).size).toBe(nodes.length);
    expect(lanes.map((l) => l.lane)).toEqual(['part1', 'part2', 'part3']);
    expect(rows).toBe(1 + 2 + 1);
    expect(pos.get('p1')!.row).toBeLessThan(pos.get('b')!.row);
    expect(pos.get('r')!.row).toBeGreaterThan(pos.get('c')!.row);
  });

  it('throws on a cycle', () => {
    expect(() => layoutWorkflow([node('a', ['b']), node('b', ['a'])])).toThrow(/cycle/);
  });
});

describe('criticalPath', () => {
  it('keeps every longest chain to the target and drops shorter branches', () => {
    const nodes = [node('a'), node('b', ['a']), node('c', ['a']), node('long', ['b']), node('t', ['long', 'c']), node('side', ['a'])];
    expect([...criticalPath(nodes, 't')].sort()).toEqual(['a', 'b', 'long', 't']);
  });
});

describe('validateWorkflow', () => {
  it('reports unknown deps, uncovered steps, bad links and cycles', () => {
    const errors = validateWorkflow(
      wf([{ ...node('a', ['ghost']), screen: 'nope', focus: 'nope' }, node('b')], 'b', 2),
      known,
    ).join('\n');
    expect(errors).toMatch(/unknown dep "ghost"/);
    expect(errors).toMatch(/step 2 has no node/);
    expect(errors).toMatch(/unknown screen "nope"/);
    expect(errors).toMatch(/unknown focus topic "nope"/);
    expect(validateWorkflow(wf([node('a', ['b']), node('b', ['a'])]), known).join('\n')).toMatch(/cycle/);
  });

  it('accepts every shipped workflow', () => {
    const focus = new Set(focusProjects.flatMap((p) => p.topics.map((t) => t.id)));
    const withWorkflow = labProjects.filter((p) => p.workflow);
    expect(withWorkflow.length).toBeGreaterThan(0);
    for (const p of withWorkflow) {
      expect(validateWorkflow(p.workflow!, { screens: new Set(p.screens.map((s) => s.id)), focus }, p.id)).toEqual([]);
    }
  });
});
