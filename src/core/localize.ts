import { cardTranslationsId } from '../content/id/index.ts';
import type { Card } from './types.ts';

/** Indonesian translations of a card's human-language fields. Code and literal outputs are never translated. */
export interface CardTranslation {
  question?: string;
  options?: string[];
  front?: string;
  back?: string;
  explanation?: string;
}

/**
 * Return the card with its text fields swapped for the Indonesian translation
 * when `lang` is 'id' and a translation exists. Option order is preserved, so
 * `answerIndex` stays valid. Output-card options are literal program output and
 * are never translated; only their explanation is.
 */
export function localizeCard(card: Card, lang: 'en' | 'id'): Card {
  if (lang !== 'id') return card;
  const tr = cardTranslationsId[card.id];
  if (!tr) return card;
  switch (card.type) {
    case 'mcq':
      return {
        ...card,
        question: tr.question ?? card.question,
        options: tr.options ?? card.options,
        explanation: tr.explanation ?? card.explanation,
      };
    case 'flashcard':
      return {
        ...card,
        front: tr.front ?? card.front,
        back: tr.back ?? card.back,
        explanation: tr.explanation ?? card.explanation,
      };
    case 'output':
    case 'bugspot':
      return { ...card, explanation: tr.explanation ?? card.explanation };
  }
}
