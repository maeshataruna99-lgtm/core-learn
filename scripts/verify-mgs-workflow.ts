// Checks the MGS workflow graph against the real history of core-learn-technical:
// every commit exists, each node's commits are oldest first, and for every arrow A -> B
// A's last commit comes before B's first one. Needs the repo checked out next to this one.
//
// Usage: node scripts/verify-mgs-workflow.ts [path/to/core-learn-technical]
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { mgsWorkflow } from '../src/content/lab/mgsWorkflow.ts';

const repo = resolve(process.argv[2] ?? '../core-learn-technical');
const history = execFileSync('git', ['-C', repo, 'log', '--reverse', '--format=%H'], { encoding: 'utf8' }).trim().split('\n');
const indexOf = (short: string) => history.findIndex((full) => full.startsWith(short));

const errors: string[] = [];
const span = new Map<string, { first: number; last: number }>();
for (const n of mgsWorkflow.nodes) {
  const idx = n.commits.map(indexOf);
  n.commits.forEach((c, i) => {
    if (idx[i]! < 0) errors.push(`${n.id}: commit ${c} not found in ${repo}`);
  });
  if (idx.some((v, i) => i > 0 && v < idx[i - 1]!)) errors.push(`${n.id}: commits are not oldest first`);
  span.set(n.id, { first: Math.min(...idx), last: Math.max(...idx) });
}
let edges = 0;
for (const n of mgsWorkflow.nodes) {
  for (const d of n.deps) {
    edges++;
    const a = span.get(d)!, b = span.get(n.id)!;
    if (!(a.last < b.first)) errors.push(`${d} -> ${n.id}: ${d} was not finished before ${n.id} started in git history`);
  }
}

if (errors.length) {
  console.error(`Workflow does not match git history (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`Workflow matches git history: ${mgsWorkflow.nodes.length} nodes, ${edges} edges, ${history.length} commits in ${repo}`);
