import { seededShuffle } from './selection.ts';
import type { Card, Flashcard, Level, Track } from './types.ts';

export type GameFocus = 'all' | 'fullstack-interview';
export type GameDifficulty = 'easy' | 'medium' | 'hard';
export type FullstackCategory =
  | 'fundamental'
  | 'frontend'
  | 'backend'
  | 'database'
  | 'system-design'
  | 'devops'
  | 'behavioral';

export const FULLSTACK_CATEGORIES: FullstackCategory[] = [
  'fundamental',
  'frontend',
  'backend',
  'database',
  'system-design',
  'devops',
  'behavioral',
];

export const FULLSTACK_CAT_PREFIX = 'fullstack-cat:';

export const GAME_DIFFICULTIES: GameDifficulty[] = ['easy', 'medium', 'hard'];

export const DIFFICULTY_TO_LEVEL: Record<GameDifficulty, Level> = {
  easy: 'beginner',
  medium: 'intermediate',
  hard: 'advanced',
};

export const LEVEL_TO_DIFFICULTY: Record<Level, GameDifficulty> = {
  beginner: 'easy',
  intermediate: 'medium',
  advanced: 'hard',
};

export interface GameQuestion {
  card: Card;
  /** The four answer options (A-D), already shuffled. */
  options: string[];
  answerIndex: number;
}

export interface GameBuildOptions {
  tracks?: Track[];
  difficulty?: GameDifficulty;
  categories?: FullstackCategory[];
  length: number;
  seed: number;
  /**
   * Optional display transform (e.g. localization) applied to the card text
   * used in the built questions. Eligibility and distractor selection always
   * run on the source cards, so the question set is identical either way.
   */
  localize?: (card: Card) => Card;
}

/** Flashcards become choice questions only when the back is short enough to read as an option. */
const MAX_OPTION_LENGTH = 240;

function withShuffledOptions(card: Card, options: string[], answerIndex: number, seed: number): GameQuestion {
  const order = seededShuffle(
    options.map((_, i) => i),
    seed,
  );
  return {
    card,
    options: order.map((i) => options[i]!),
    answerIndex: order.indexOf(answerIndex),
  };
}

/**
 * Build an ABCD question set from the Learn/Study card pool:
 * - authored `mcq` cards are used as-is,
 * - `output` cards ask what the code prints, using their authored options,
 * - `flashcard` cards turn into "which answer fits this prompt?" with distractors
 *   drawn from other flashcard backs, preferring the same track.
 * `bugspot` cards stay out: spotting buggy lines does not fit four text options.
 */
export function buildGameQuestions(cards: Card[], opts: GameBuildOptions): GameQuestion[] {
  const loc = opts.localize ?? ((c: Card) => c);
  const targetLevel = opts.difficulty ? DIFFICULTY_TO_LEVEL[opts.difficulty] : undefined;
  const catTags = opts.categories?.length
    ? opts.categories.map((c) => `${FULLSTACK_CAT_PREFIX}${c}`)
    : undefined;
  const pool = cards.filter(
    (c) =>
      (!opts.tracks?.length || opts.tracks.includes(c.track)) &&
      (!targetLevel || c.level === targetLevel) &&
      (!catTags || c.tags.some((t) => catTags.includes(t))),
  );

  const flashcards = pool.filter(
    (c): c is Flashcard => c.type === 'flashcard' && c.back.length <= MAX_OPTION_LENGTH,
  );
  const backsByTrack = new Map<Track, Flashcard[]>();
  for (const f of flashcards) {
    const arr = backsByTrack.get(f.track) ?? [];
    arr.push(f);
    backsByTrack.set(f.track, arr);
  }

  const questions: GameQuestion[] = [];
  let n = 0;
  for (const card of pool) {
    n++;
    if (card.type === 'mcq' || card.type === 'output') {
      const display = loc(card);
      if (display.type === 'mcq' || display.type === 'output') {
        questions.push(withShuffledOptions(display, [...display.options], card.answerIndex, opts.seed + n * 31));
      }
    } else if (card.type === 'flashcard' && card.back.length <= MAX_OPTION_LENGTH) {
      const display = loc(card);
      if (display.type !== 'flashcard') continue;
      const correct = display.back;
      const sameTrack = (backsByTrack.get(card.track) ?? []).filter((f) => f.id !== card.id);
      const otherTracks = flashcards.filter((f) => f.track !== card.track);
      const distractors = [
        ...new Set(
          [...seededShuffle(sameTrack, opts.seed + n * 17), ...seededShuffle(otherTracks, opts.seed + n * 13)]
            .map((f) => loc(f))
            .filter((f): f is Flashcard => f.type === 'flashcard')
            .map((f) => f.back)
            .filter((b) => b !== correct),
        ),
      ].slice(0, 3);
      if (distractors.length === 3) {
        questions.push(withShuffledOptions(display, [correct, ...distractors], 0, opts.seed + n * 31));
      }
    }
  }
  return seededShuffle(questions, opts.seed).slice(0, opts.length);
}

/** How many ABCD questions the current filter can produce. */
export function gamePoolSize(
  cards: Card[],
  tracks?: Track[],
  difficulty?: GameDifficulty,
  categories?: FullstackCategory[],
): number {
  return buildGameQuestions(cards, {
    tracks,
    difficulty,
    categories,
    length: Number.POSITIVE_INFINITY,
    seed: 1,
  }).length;
}
