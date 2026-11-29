<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import AppIcon from './AppIcon.vue';
import FormattedText from './FormattedText.vue';
import { useStore } from '../composables/useStore.ts';
import type { LabScreen } from '../core/lab.ts';
import { criticalPath, layoutWorkflow, type LabWorkflow, type WorkflowNode } from '../core/workflow.ts';
import { useT } from '../i18n/index.ts';

const props = defineProps<{ workflow: LabWorkflow; projectId: string; repo: string; screens: LabScreen[] }>();

const t = useT();
const { store } = useStore();
const lang = computed(() => store.settings.language);

// Grid geometry in px. Nodes are HTML buttons over an SVG layer that only draws the arrows.
const COL_W = 184;
const ROW_H = 84;
const NODE_W = 156;
const NODE_H = 60;
const PAD = 12;

const layout = computed(() => layoutWorkflow(props.workflow.nodes));
const critical = computed(() => criticalPath(props.workflow.nodes, props.workflow.target));
const byId = computed(() => new Map(props.workflow.nodes.map((n) => [n.id, n])));
const dependents = computed(() => {
  const m = new Map<string, WorkflowNode[]>();
  for (const n of props.workflow.nodes) for (const d of n.deps) m.set(d, [...(m.get(d) ?? []), n]);
  return m;
});
const width = computed(() => layout.value.cols * COL_W + PAD);
const height = computed(() => layout.value.rows * ROW_H + PAD);

const box = (id: string) => {
  const p = layout.value.pos.get(id)!;
  return { x: PAD + p.col * COL_W, y: PAD + p.row * ROW_H };
};
const edges = computed(() =>
  props.workflow.nodes.flatMap((n) =>
    n.deps.map((d) => {
      const a = box(d);
      const b = box(n.id);
      const x1 = a.x + NODE_W, y1 = a.y + NODE_H / 2, x2 = b.x - 6, y2 = b.y + NODE_H / 2;
      const dx = Math.max(24, (x2 - x1) / 2);
      const hot = critical.value.has(d) && critical.value.has(n.id) && layout.value.layer.get(n.id)! - layout.value.layer.get(d)! === 1;
      return { id: `${d}->${n.id}`, from: d, to: n.id, hot, path: `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}` };
    }),
  ),
);

const selectedId = ref<string | null>(null);
const selected = computed(() => (selectedId.value ? byId.value.get(selectedId.value) ?? null : null));
const screenTitle = (id: string) => props.screens.find((s) => s.id === id)?.title[lang.value] ?? id;
const stepLabel = (n: WorkflowNode) => t('workflow.steps', { n: n.steps.join(', ') });
const touches = (e: { from: string; to: string }) => selectedId.value !== null && (e.from === selectedId.value || e.to === selectedId.value);

const buttons = ref<Record<string, HTMLButtonElement | null>>({});
function focusNode(id: string | undefined) {
  if (!id) return;
  void nextTick(() => buttons.value[id]?.focus());
}
function select(id: string) {
  selectedId.value = selectedId.value === id ? null : id;
}
function pick(id: string) {
  selectedId.value = id;
  focusNode(id);
}
const byRow = (list: WorkflowNode[]) => [...list].sort((a, b) => layout.value.pos.get(a.id)!.row - layout.value.pos.get(b.id)!.row);

// Arrow keys follow the graph: right to what this unblocks, left to what it needs, up/down within a column.
function onKey(e: KeyboardEvent, n: WorkflowNode) {
  const col = layout.value.pos.get(n.id)!.col;
  const column = byRow(props.workflow.nodes.filter((x) => layout.value.pos.get(x.id)!.col === col));
  const i = column.findIndex((x) => x.id === n.id);
  let target: string | undefined;
  if (e.key === 'ArrowRight') target = byRow(dependents.value.get(n.id) ?? [])[0]?.id;
  else if (e.key === 'ArrowLeft') target = byRow(n.deps.map((d) => byId.value.get(d)!))[0]?.id;
  else if (e.key === 'ArrowDown') target = column[i + 1]?.id;
  else if (e.key === 'ArrowUp') target = column[i - 1]?.id;
  else if (e.key === 'Escape') {
    selectedId.value = null;
    return;
  } else return;
  e.preventDefault();
  if (target) {
    if (selectedId.value) selectedId.value = target;
    focusNode(target);
  }
}

const commitUrl = (hash: string) => `${props.repo}/commit/${hash}`;
</script>

<template>
  <section class="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900" aria-labelledby="wf-title">
    <div class="space-y-1">
      <h2 id="wf-title" class="text-lg font-bold text-slate-900 dark:text-slate-50">{{ workflow.title[lang] }}</h2>
      <p class="max-w-3xl text-sm text-slate-600 dark:text-slate-300">{{ workflow.intro[lang] }}</p>
      <p class="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span class="inline-flex items-center gap-1.5"><span class="inline-block h-3 w-3 rounded border-2 border-fuchsia-600 bg-fuchsia-50 dark:bg-fuchsia-950" />{{ t('workflow.critical') }}</span>
        <span>{{ t('workflow.hint') }}</span>
      </p>
    </div>

    <!-- w-0 min-w-full: the wide graph scrolls here instead of widening the page -->
    <div class="w-0 min-w-full overflow-x-auto pb-1">
      <div class="relative" :style="{ width: `${width}px`, height: `${height}px` }" role="group" :aria-label="workflow.title[lang]" data-testid="workflow-graph">
        <!-- lane bands -->
        <div
          v-for="l in layout.lanes"
          :key="l.lane"
          class="absolute left-0 rounded-xl bg-slate-50 dark:bg-slate-950/50"
          :style="{ top: `${PAD / 2 + l.from * ROW_H}px`, height: `${(l.to - l.from + 1) * ROW_H}px`, width: `${width}px` }"
          aria-hidden="true"
        >
          <span class="absolute bottom-1 right-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">{{ t(`workflow.lane.${l.lane}`) }}</span>
        </div>

        <!-- arrows -->
        <svg class="absolute inset-0" :width="width" :height="height" aria-hidden="true">
          <defs>
            <marker id="wf-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" class="fill-slate-400 dark:fill-slate-500" />
            </marker>
            <marker id="wf-arrow-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" class="fill-fuchsia-600 dark:fill-fuchsia-400" />
            </marker>
          </defs>
          <path
            v-for="e in edges"
            :key="e.id"
            :data-edge="e.id"
            :d="e.path"
            fill="none"
            :stroke-width="touches(e) ? 3 : e.hot ? 2.5 : 1.5"
            :class="[
              e.hot ? 'stroke-fuchsia-600 dark:stroke-fuchsia-400' : 'stroke-slate-300 dark:stroke-slate-600',
              selectedId && !touches(e) ? 'opacity-30' : '',
            ]"
            :marker-end="e.hot ? 'url(#wf-arrow-hot)' : 'url(#wf-arrow)'"
          />
        </svg>

        <!-- nodes -->
        <button
          v-for="n in workflow.nodes"
          :key="n.id"
          :ref="(el) => (buttons[n.id] = el as HTMLButtonElement | null)"
          type="button"
          :data-node="n.id"
          class="absolute flex flex-col items-start justify-center gap-0.5 rounded-xl border-2 px-2.5 text-left text-sm shadow-2xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          :class="[
            selectedId === n.id
              ? 'border-indigo-700 bg-indigo-700 text-white dark:border-indigo-500 dark:bg-indigo-600'
              : critical.has(n.id)
                ? 'border-fuchsia-600 bg-fuchsia-50 text-slate-900 hover:bg-fuchsia-100 dark:border-fuchsia-500 dark:bg-fuchsia-950 dark:text-slate-50 dark:hover:bg-fuchsia-900'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800',
          ]"
          :style="{ left: `${box(n.id).x}px`, top: `${box(n.id).y}px`, width: `${NODE_W}px`, height: `${NODE_H}px` }"
          :aria-pressed="selectedId === n.id"
          :aria-label="`${n.title[lang]}. ${stepLabel(n)}${critical.has(n.id) ? `. ${t('workflow.critical')}` : ''}`"
          @click="select(n.id)"
          @keydown="onKey($event, n)"
        >
          <span class="font-mono text-[11px] opacity-75">{{ n.steps.join(' · ') }}</span>
          <span class="font-semibold leading-tight">{{ n.title[lang] }}</span>
        </button>
      </div>
    </div>

    <!-- detail panel -->
    <div aria-live="polite">
      <article v-if="selected" class="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 dark:border-indigo-900 dark:bg-indigo-950/40" data-testid="workflow-detail">
        <header class="flex items-start gap-2">
          <div class="flex-1 space-y-0.5">
            <p class="font-mono text-xs text-indigo-700 dark:text-indigo-300">
              {{ stepLabel(selected) }}<template v-if="critical.has(selected.id)"> · {{ t('workflow.critical') }}</template>
            </p>
            <h3 class="text-lg font-bold text-slate-900 dark:text-slate-50">{{ selected.title[lang] }}</h3>
          </div>
          <button type="button" class="rounded-lg px-2 text-sm font-medium text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800" @click="selectedId = null">
            <AppIcon name="x" :size="16" /><span class="sr-only">{{ t('workflow.close') }}</span>
          </button>
        </header>

        <section class="space-y-1">
          <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{{ t('workflow.build') }}</h4>
          <FormattedText :text="selected.build[lang]" />
        </section>
        <section class="space-y-1">
          <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{{ t('workflow.why') }}</h4>
          <FormattedText :text="selected.why[lang]" />
        </section>
        <section class="space-y-1">
          <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{{ t('workflow.gate') }}</h4>
          <code class="block rounded-lg bg-slate-900 px-3 py-2 font-mono text-sm text-emerald-300">$ {{ selected.gate }}</code>
        </section>

        <div class="grid gap-3 sm:grid-cols-2">
          <section class="space-y-1">
            <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{{ t('workflow.needs') }}</h4>
            <p v-if="!selected.deps.length" class="text-sm text-slate-500">{{ t('workflow.none') }}</p>
            <div class="flex flex-wrap gap-1.5">
              <button v-for="d in selected.deps" :key="d" type="button" class="rounded-lg border border-slate-300 bg-white px-2 text-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800" @click="pick(d)">
                ← {{ byId.get(d)!.title[lang] }}
              </button>
            </div>
          </section>
          <section class="space-y-1">
            <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{{ t('workflow.unblocks') }}</h4>
            <p v-if="!(dependents.get(selected.id) ?? []).length" class="text-sm text-slate-500">{{ t('workflow.none') }}</p>
            <div class="flex flex-wrap gap-1.5">
              <button v-for="d in dependents.get(selected.id) ?? []" :key="d.id" type="button" class="rounded-lg border border-slate-300 bg-white px-2 text-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800" @click="pick(d.id)">
                {{ d.title[lang] }} →
              </button>
            </div>
          </section>
        </div>

        <section class="space-y-1">
          <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{{ t('workflow.commits') }}</h4>
          <div class="flex flex-wrap gap-1.5">
            <a v-for="c in selected.commits" :key="c" :href="commitUrl(c)" target="_blank" rel="noopener" class="rounded-md bg-slate-100 px-1.5 font-mono text-xs text-indigo-700 underline dark:bg-slate-800 dark:text-indigo-300">{{ c }}</a>
          </div>
        </section>

        <div class="flex flex-wrap gap-2">
          <RouterLink
            v-if="selected.screen"
            :to="{ path: '/lab', query: { project: projectId, screen: selected.screen } }"
            class="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-3 text-sm font-semibold text-white hover:bg-indigo-800 dark:bg-indigo-600"
            data-testid="workflow-open-screen"
          >
            <AppIcon name="monitor" :size="14" /><span>{{ t('workflow.openScreen') }}: {{ screenTitle(selected.screen) }}</span>
          </RouterLink>
          <RouterLink
            v-if="selected.focus"
            :to="{ path: '/focus', query: { item: selected.focus } }"
            class="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300 px-3 text-sm font-semibold text-indigo-800 hover:bg-white dark:border-indigo-700 dark:text-indigo-200 dark:hover:bg-slate-800"
          >
            <AppIcon name="book-open" :size="14" /><span>{{ t('workflow.focus') }}</span>
          </RouterLink>
        </div>
      </article>
    </div>
  </section>
</template>
