// @vitest-environment happy-dom
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { fullstackInterviewCards } from '../src/content/game/fullstackInterview.ts';
import { cardTranslationsId } from '../src/content/id/index.ts';
import { buildGameQuestions, FULLSTACK_CATEGORIES, gamePoolSize } from '../src/core/game.ts';
import { localizeCard } from '../src/core/localize.ts';
import { validateCards } from '../src/core/validate.ts';
import GameView from '../src/views/GameView.vue';

describe('Fullstack interview game pool', () => {
  it('validates all Fullstack interview cards and covers easy, medium, hard and all 7 categories', () => {
    expect(validateCards(fullstackInterviewCards)).toEqual([]);
    expect(gamePoolSize(fullstackInterviewCards, undefined, 'easy')).toBeGreaterThanOrEqual(12);
    expect(gamePoolSize(fullstackInterviewCards, undefined, 'medium')).toBeGreaterThanOrEqual(12);
    expect(gamePoolSize(fullstackInterviewCards, undefined, 'hard')).toBeGreaterThanOrEqual(12);
    for (const cat of FULLSTACK_CATEGORIES) {
      expect(gamePoolSize(fullstackInterviewCards, undefined, undefined, [cat]), cat).toBeGreaterThanOrEqual(4);
    }
  });

  it('has Indonesian translations for every Fullstack interview card', () => {
    for (const card of fullstackInterviewCards) {
      const tr = cardTranslationsId[card.id];
      expect(tr, card.id).toBeDefined();
      expect(tr?.question).toBeTruthy();
      expect(tr?.options?.length).toBe(4);
      expect(tr?.explanation).toBeTruthy();
    }
  });

  it('builds localized questions filtered by difficulty and category', () => {
    const qs = buildGameQuestions(fullstackInterviewCards, {
      difficulty: 'hard',
      categories: ['database'],
      length: 10,
      seed: 42,
      localize: (c) => localizeCard(c, 'id'),
    });
    expect(qs.length).toBeGreaterThan(0);
    for (const q of qs) {
      expect(q.card.level).toBe('advanced');
      expect(q.card.tags).toContain('fullstack-cat:database');
      expect(q.card.type).toBe('mcq');
      expect(q.options).toHaveLength(4);
      if (q.card.type === 'mcq') {
        expect(q.options[q.answerIndex]).toBe(cardTranslationsId[q.card.id]!.options![q.card.answerIndex]);
      }
    }
  });
});

describe('GameView focus, subpoints, and difficulty UI', () => {
  it('switches to Fullstack Developer Interview focus and filters by subpoint and difficulty', async () => {
    const wrapper = mount(GameView);

    const fullstackBtn = wrapper.findAll('button').find((b) => b.text().includes('Fullstack Developer Interview'));
    expect(fullstackBtn).toBeDefined();
    await fullstackBtn!.trigger('click');

    expect(wrapper.text()).toContain(`${fullstackInterviewCards.length} questions available`);
    expect(wrapper.text()).toContain('1. Fundamental & Core');
    expect(wrapper.text()).toContain('7. Behavioral & Soft Skill');

    const fundamentalBtn = wrapper.findAll('button').find((b) => b.text() === '1. Fundamental & Core');
    expect(fundamentalBtn).toBeDefined();
    await fundamentalBtn!.trigger('click');

    const expectedFundamental = gamePoolSize(fullstackInterviewCards, undefined, undefined, ['fundamental']);
    expect(wrapper.text()).toContain(`${expectedFundamental} questions available`);

    const hardBtn = wrapper.findAll('button').find((b) => b.text() === 'Hard');
    expect(hardBtn).toBeDefined();
    await hardBtn!.trigger('click');

    await wrapper.find('form').trigger('submit.prevent');
    expect(wrapper.text()).toContain('Question 1 of');
    expect(wrapper.text()).toContain('Hard');
  });
});
