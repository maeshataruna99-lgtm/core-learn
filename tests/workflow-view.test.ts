// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import WorkflowDiagram from '../src/components/WorkflowDiagram.vue';
import { useStore } from '../src/composables/useStore.ts';
import { mgsLab } from '../src/content/lab/mgs.ts';

async function mountDiagram() {
  const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/:p(.*)*', component: { template: '<div />' } }] });
  await router.push('/lab?project=mgs');
  await router.isReady();
  const wrapper = mount(WorkflowDiagram, {
    props: { workflow: mgsLab.workflow!, projectId: mgsLab.id, repo: mgsLab.repo, screens: mgsLab.screens },
    global: { plugins: [router] },
    attachTo: document.body,
  });
  return { wrapper, router };
}
const node = (w: Awaited<ReturnType<typeof mountDiagram>>['wrapper'], id: string) => w.find(`[data-node="${id}"]`);

describe('WorkflowDiagram', () => {
  beforeEach(() => {
    const { reset, store } = useStore();
    reset();
    store.settings.language = 'en';
  });

  it('draws one button per node and one arrow per dependency', async () => {
    const { wrapper } = await mountDiagram();
    const nodes = mgsLab.workflow!.nodes;
    expect(wrapper.findAll('[data-node]')).toHaveLength(nodes.length);
    expect(wrapper.findAll('[data-edge]')).toHaveLength(nodes.reduce((n, x) => n + x.deps.length, 0));
    wrapper.unmount();
  });

  it('opens a panel with the gate, the needs, the commits and working links', async () => {
    const { wrapper, router } = await mountDiagram();
    expect(wrapper.find('[data-testid="workflow-detail"]').exists()).toBe(false);
    await node(wrapper, 'tickets').trigger('click');
    const panel = wrapper.find('[data-testid="workflow-detail"]');
    expect(panel.text()).toContain('Ticket endpoints');
    expect(panel.text()).toContain('$ npx jest part2-api/test/tickets.spec.ts');
    expect(panel.text()).toContain('Critical path');
    expect(panel.find('a[href$="/commit/e0a75d9"]').exists()).toBe(true);

    await panel.find('[data-testid="workflow-open-screen"]').trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.query).toMatchObject({ project: 'mgs', screen: 'atomic-update' });

    // A "needs first" chip moves the panel to that node.
    const chip = wrapper.findAll('[data-testid="workflow-detail"] button').find((b) => b.text().includes('Prisma error filter'))!;
    await chip.trigger('click');
    expect(wrapper.find('[data-testid="workflow-detail"] h3').text()).toBe('Prisma error filter');
    wrapper.unmount();
  });

  it('follows the arrows with the keyboard and closes with Escape', async () => {
    const { wrapper } = await mountDiagram();
    await node(wrapper, 'apiSetup').trigger('click');
    await node(wrapper, 'apiSetup').trigger('keydown', { key: 'ArrowRight' });
    await flushPromises();
    expect(document.activeElement?.getAttribute('data-node')).toBe('env');
    expect(wrapper.find('[data-testid="workflow-detail"] h3').text()).toBe('Fail-fast env');

    await node(wrapper, 'env').trigger('keydown', { key: 'ArrowLeft' });
    await flushPromises();
    expect(document.activeElement?.getAttribute('data-node')).toBe('apiSetup');

    await node(wrapper, 'apiSetup').trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('[data-testid="workflow-detail"]').exists()).toBe(false);
    wrapper.unmount();
  });

  it('marks the critical path and leaves side branches unmarked', async () => {
    const { wrapper } = await mountDiagram();
    expect(node(wrapper, 'prismaFilter').attributes('aria-label')).toContain('Critical path');
    expect(node(wrapper, 'seed').attributes('aria-label')).not.toContain('Critical path');
    expect(node(wrapper, 'algo').attributes('aria-label')).not.toContain('Critical path');
    wrapper.unmount();
  });
});
