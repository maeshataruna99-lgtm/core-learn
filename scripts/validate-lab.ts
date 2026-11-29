import { focusProjects } from '../src/content/focus/index.ts';
import { labProjects } from '../src/content/lab/index.ts';
import { labTours } from '../src/content/lab/tours.ts';
import { validateLab, validateTours } from '../src/core/lab.ts';
import { validateWorkflow } from '../src/core/workflow.ts';

const focus = new Set(focusProjects.flatMap((p) => p.topics.map((t) => t.id)));
const errors = [
  ...validateLab(labProjects),
  ...validateTours(labTours, labProjects),
  ...labProjects.flatMap((p) => (p.workflow ? validateWorkflow(p.workflow, { screens: new Set(p.screens.map((s) => s.id)), focus }, `${p.id}/workflow`) : [])),
];
if (errors.length) {
  console.error(`Lab validation failed (${errors.length}):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
for (const p of labProjects) {
  console.log(`Lab OK: ${p.id}: ${p.screens.length} screens, ${p.parts.length} parts, ${p.screens.reduce((n, s) => n + s.spots.length, 0)} spots`);
  if (p.workflow) console.log(`Workflow OK: ${p.id}: ${p.workflow.nodes.length} nodes`);
}
for (const t of labTours) console.log(`Tour OK: ${t.id}: ${t.steps.length} steps`);
