<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import AppIcon from '../components/AppIcon.vue';
import CodeBlock from '../components/CodeBlock.vue';
import FormattedText from '../components/FormattedText.vue';
import { useStore } from '../composables/useStore.ts';
import { fullstackInterviewCards } from '../content/game/fullstackInterview.ts';
import {
  buildGameQuestions,
  FULLSTACK_CATEGORIES,
  GAME_DIFFICULTIES,
  gamePoolSize,
  LEVEL_TO_DIFFICULTY,
} from '../core/game.ts';
import { localizeCard } from '../core/localize.ts';
import type { FullstackCategory, GameDifficulty, GameFocus, GameQuestion } from '../core/game.ts';
import { TRACKS } from '../core/types.ts';
import type { Track } from '../core/types.ts';
import { useT } from '../i18n/index.ts';

const t = useT();
const { cards, store, answer } = useStore();

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const QUESTION_SECONDS = 30;

type Phase = 'setup' | 'playing' | 'done';
const phase = ref<Phase>('setup');

const form = reactive({
  focus: 'all' as GameFocus,
  difficulty: 'all' as GameDifficulty | 'all',
  categories: [] as FullstackCategory[],
  tracks: [] as Track[],
  length: 10,
  timer: false,
});
const activePool = computed(() =>
  form.focus === 'fullstack-interview' ? fullstackInterviewCards : cards,
);
const activeTracks = computed(() =>
  form.focus === 'fullstack-interview' || !form.tracks.length ? undefined : form.tracks,
);
const activeCategories = computed(() =>
  form.focus === 'fullstack-interview' && form.categories.length ? form.categories : undefined,
);
const activeDifficulty = computed(() =>
  form.difficulty === 'all' ? undefined : form.difficulty,
);
const poolSize = computed(() =>
  gamePoolSize(activePool.value, activeTracks.value, activeDifficulty.value, activeCategories.value),
);

const questions = ref<GameQuestion[]>([]);
const index = ref(0);
const selected = ref<number | null>(null);
const timedOut = ref(false);
const score = ref(0);
const streakNow = ref(0);
const bestStreak = ref(0);
const correctCount = ref(0);
const lastGain = ref(0);
const missed = ref<GameQuestion[]>([]);
const secondsLeft = ref(QUESTION_SECONDS);
let timerId: number | undefined;

const current = computed(() => questions.value[index.value]);
const isLast = computed(() => index.value >= questions.value.length - 1);
const answered = computed(() => selected.value !== null);
const wasCorrect = computed(
  () => current.value !== undefined && selected.value === current.value.answerIndex,
);
const accuracy = computed(() =>
  questions.value.length ? Math.round((correctCount.value / questions.value.length) * 100) : 0,
);
const timerPct = computed(() => Math.max(0, (secondsLeft.value / QUESTION_SECONDS) * 100));

function toggleTrack(tr: Track) {
  const idx = form.tracks.indexOf(tr);
  if (idx >= 0) form.tracks.splice(idx, 1);
  else form.tracks.push(tr);
}

function toggleCategory(cat: FullstackCategory) {
  const idx = form.categories.indexOf(cat);
  if (idx >= 0) form.categories.splice(idx, 1);
  else form.categories.push(cat);
}

function stopTimer() {
  if (timerId !== undefined) {
    window.clearInterval(timerId);
    timerId = undefined;
  }
}

function startTimer() {
  stopTimer();
  if (!form.timer || phase.value !== 'playing') return;
  secondsLeft.value = QUESTION_SECONDS;
  timerId = window.setInterval(() => {
    secondsLeft.value = Math.max(0, secondsLeft.value - 0.1);
    if (secondsLeft.value <= 0) {
      stopTimer();
      choose(-1, true);
    }
  }, 100);
}

function start() {
  const lang = store.settings.language;
  const built = buildGameQuestions(activePool.value, {
    tracks: activeTracks.value,
    difficulty: activeDifficulty.value,
    categories: activeCategories.value,
    length: form.length,
    seed: Date.now(),
    localize: (c) => localizeCard(c, lang),
  });
  if (!built.length) return;
  questions.value = built;
  index.value = 0;
  selected.value = null;
  timedOut.value = false;
  score.value = 0;
  streakNow.value = 0;
  bestStreak.value = 0;
  correctCount.value = 0;
  lastGain.value = 0;
  missed.value = [];
  phase.value = 'playing';
  startTimer();
}

function choose(i: number, timeout = false) {
  const q = current.value;
  if (!q || selected.value !== null) return;
  stopTimer();
  timedOut.value = timeout;
  selected.value = i;
  const correct = i === q.answerIndex;
  if (correct) {
    lastGain.value = 100 + streakNow.value * 10 + (form.timer ? Math.ceil(secondsLeft.value) * 2 : 0);
    score.value += lastGain.value;
    streakNow.value++;
    bestStreak.value = Math.max(bestStreak.value, streakNow.value);
    correctCount.value++;
  } else {
    lastGain.value = 0;
    streakNow.value = 0;
    missed.value.push(q);
  }
  answer(q.card, correct);
}

function next() {
  if (isLast.value) {
    stopTimer();
    phase.value = 'done';
    return;
  }
  index.value++;
  selected.value = null;
  timedOut.value = false;
  startTimer();
}

function optionClasses(i: number): string {
  const q = current.value;
  if (!q || selected.value === null) {
    return 'border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-500 dark:hover:bg-indigo-950/50';
  }
  if (i === q.answerIndex) {
    return 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-100';
  }
  if (i === selected.value) {
    return 'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-500 dark:bg-rose-950/60 dark:text-rose-100';
  }
  return 'border-slate-200 bg-white opacity-60 dark:border-slate-700 dark:bg-slate-900';
}

function onKeydown(e: KeyboardEvent) {
  if (phase.value !== 'playing') return;
  if (selected.value === null) {
    const key = e.key.toLowerCase();
    const letterIdx = LETTERS.findIndex((l) => l.toLowerCase() === key);
    const numIdx = ['1', '2', '3', '4'].indexOf(key);
    const pick = letterIdx >= 0 ? letterIdx : numIdx;
    if (pick >= 0) choose(pick);
  } else if (e.key === 'Enter') {
    next();
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown);
  stopTimer();
});
</script>

<template>
  <div class="mx-auto max-w-3xl space-y-6">
    <header class="space-y-1">
      <h1 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
        {{ t('game.title') }}
      </h1>
      <p class="text-sm text-slate-600 dark:text-slate-300">{{ t('game.sub') }}</p>
    </header>

    <!-- Setup -->
    <form
      v-if="phase === 'setup'"
      class="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6 dark:border-slate-800 dark:bg-slate-900"
      @submit.prevent="start"
    >
      <div class="space-y-2">
        <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {{ t('game.focus') }}
        </p>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="rounded-xl border px-3.5 py-1.5 text-sm font-medium transition-colors"
            :class="
              form.focus === 'all'
                ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            "
            @click="form.focus = 'all'"
          >
            {{ t('game.focusAll') }}
          </button>
          <button
            type="button"
            class="rounded-xl border px-3.5 py-1.5 text-sm font-medium transition-colors"
            :class="
              form.focus === 'fullstack-interview'
                ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            "
            @click="form.focus = 'fullstack-interview'"
          >
            {{ t('game.focusFullstack') }}
          </button>
        </div>
        <p
          v-if="form.focus === 'fullstack-interview'"
          class="rounded-xl bg-indigo-50 px-3.5 py-2.5 text-xs text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200"
        >
          {{ t('game.focusFullstackDesc') }}
        </p>
      </div>

      <div class="space-y-2">
        <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {{ t('game.difficulty') }}
        </p>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="rounded-xl border px-3.5 py-1.5 text-sm font-medium transition-colors"
            :class="
              form.difficulty === 'all'
                ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            "
            @click="form.difficulty = 'all'"
          >
            {{ t('game.diffAll') }}
          </button>
          <button
            v-for="diff in GAME_DIFFICULTIES"
            :key="diff"
            type="button"
            class="rounded-xl border px-3.5 py-1.5 text-sm font-medium transition-colors"
            :class="
              form.difficulty === diff
                ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            "
            @click="form.difficulty = diff"
          >
            {{ t(`game.diff.${diff}`) }}
          </button>
        </div>
      </div>

      <div v-if="form.focus === 'fullstack-interview'" class="space-y-2">
        <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {{ t('game.cat') }}
        </p>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            class="rounded-xl border px-3 py-1.5 text-sm font-medium transition-colors"
            :class="
              form.categories.length === 0
                ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            "
            @click="form.categories = []"
          >
            {{ t('game.catAll') }}
          </button>
          <button
            v-for="cat in FULLSTACK_CATEGORIES"
            :key="cat"
            type="button"
            class="rounded-xl border px-3 py-1.5 text-sm font-medium transition-colors"
            :class="
              form.categories.includes(cat)
                ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            "
            @click="toggleCategory(cat)"
          >
            {{ t(`game.cat.${cat}`) }}
          </button>
        </div>
      </div>

      <div v-if="form.focus === 'all'" class="space-y-2">
        <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {{ t('practice.tracks') }}
        </p>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="tr in TRACKS"
            :key="tr"
            type="button"
            class="rounded-xl border px-3 py-1.5 text-sm font-medium transition-colors"
            :class="
              form.tracks.includes(tr)
                ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            "
            @click="toggleTrack(tr)"
          >
            {{ t(`track.${tr}`) }}
          </button>
        </div>
      </div>

      <div class="space-y-2">
        <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {{ t('practice.length') }}
        </p>
        <div class="flex gap-2">
          <button
            v-for="len in [10, 20, 30]"
            :key="len"
            type="button"
            class="rounded-xl border px-4 py-1.5 text-sm font-semibold transition-colors"
            :class="
              form.length === len
                ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            "
            @click="form.length = len"
          >
            {{ len }}
          </button>
          <label class="ml-auto flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <input v-model="form.timer" type="checkbox" class="h-4 w-4 accent-indigo-600" />
            {{ t('practice.timer') }} ({{ QUESTION_SECONDS }}s)
          </label>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3">
        <p class="text-sm text-slate-500 dark:text-slate-400">{{ t('game.pool', { n: poolSize }) }}</p>
        <button
          type="submit"
          :disabled="poolSize === 0"
          class="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 font-semibold text-white shadow-xs transition-colors hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-indigo-600 dark:hover:bg-indigo-500"
        >
          <AppIcon name="play" :size="16" />
          {{ t('game.start') }}
        </button>
      </div>
    </form>

    <!-- Playing -->
    <div v-else-if="phase === 'playing' && current" class="space-y-4">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-slate-600 dark:text-slate-300">
        <span>{{ t('game.question', { i: index + 1, n: questions.length }) }}</span>
        <span class="ml-auto inline-flex items-center gap-1.5">
          <AppIcon name="target" :size="15" class="text-indigo-600 dark:text-indigo-400" />
          {{ t('game.score') }}: <strong class="font-mono text-slate-900 dark:text-slate-50">{{ score }}</strong>
        </span>
        <span class="inline-flex items-center gap-1.5" :class="streakNow >= 3 ? 'text-amber-600 dark:text-amber-400' : ''">
          <AppIcon name="flame" :size="15" />
          {{ streakNow }}
        </span>
        <span v-if="form.timer" class="inline-flex items-center gap-1.5 font-mono" :class="secondsLeft <= 10 ? 'text-rose-600 dark:text-rose-400' : ''">
          <AppIcon name="clock" :size="15" />
          {{ Math.ceil(secondsLeft) }}s
        </span>
      </div>
      <div class="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          class="h-full rounded-full transition-all duration-300"
          :class="form.timer && answered === false ? 'bg-amber-500' : 'bg-indigo-600 dark:bg-indigo-500'"
          :style="{ width: `${form.timer && !answered ? timerPct : ((index + (answered ? 1 : 0)) / questions.length) * 100}%` }"
        />
      </div>

      <section class="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div class="flex flex-wrap gap-1.5 text-[11px] font-semibold uppercase tracking-wide">
          <span class="rounded-md bg-indigo-50 px-2 py-0.5 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">{{ t(`track.${current.card.track}`) }}</span>
          <span class="rounded-md bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{{ current.card.topic }}</span>
          <span class="rounded-md bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{{ t(`game.diff.${LEVEL_TO_DIFFICULTY[current.card.level]}`) }}</span>
        </div>

        <div v-if="current.card.type === 'output'" class="space-y-3">
          <p class="font-semibold text-slate-900 dark:text-slate-50">{{ t('game.outputPrompt') }}</p>
          <CodeBlock :code="current.card.code" :language="current.card.language" />
        </div>
        <div v-else-if="current.card.type === 'mcq'" class="text-base font-medium text-slate-900 dark:text-slate-50">
          <FormattedText :text="current.card.question" />
        </div>
        <div v-else-if="current.card.type === 'flashcard'" class="text-base font-medium text-slate-900 dark:text-slate-50">
          <FormattedText :text="current.card.front" />
        </div>

        <div class="grid gap-2.5 sm:grid-cols-2">
          <button
            v-for="(opt, i) in current.options"
            :key="i"
            type="button"
            :disabled="answered"
            class="flex items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors disabled:cursor-default"
            :class="optionClasses(i)"
            @click="choose(i)"
          >
            <span
              class="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold"
              :class="
                answered && i === current.answerIndex
                  ? 'bg-emerald-600 text-white'
                  : answered && i === selected
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              "
            >
              <AppIcon v-if="answered && i === current.answerIndex" name="check" :size="13" />
              <AppIcon v-else-if="answered && i === selected" name="x" :size="13" />
              <template v-else>{{ LETTERS[i] }}</template>
            </span>
            <span class="min-w-0 flex-1"><FormattedText :text="opt" /></span>
          </button>
        </div>

        <div v-if="answered" class="space-y-3 rounded-xl border p-4" :class="wasCorrect ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/40' : 'border-rose-200 bg-rose-50/70 dark:border-rose-900 dark:bg-rose-950/40'">
          <p class="font-semibold" :class="wasCorrect ? 'text-emerald-800 dark:text-emerald-200' : 'text-rose-800 dark:text-rose-200'">
            <template v-if="timedOut">{{ t('game.timeout') }}</template>
            <template v-else-if="wasCorrect">{{ t('game.correct', { n: lastGain }) }}</template>
            <template v-else>{{ t('game.wrong') }}</template>
          </p>
          <div class="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            <FormattedText :text="current.card.explanation" />
          </div>
          <div class="flex justify-end">
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-xl bg-indigo-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
              @click="next"
            >
              {{ isLast ? t('game.finish') : t('game.next') }}
              <AppIcon name="chevron-right" :size="15" />
            </button>
          </div>
        </div>
      </section>
      <p class="text-center text-xs text-slate-400 dark:text-slate-500">{{ t('game.keysHint') }}</p>
    </div>

    <!-- Results -->
    <div v-else-if="phase === 'done'" class="space-y-4">
      <section class="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-2xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{{ t('game.results') }}</p>
        <p class="font-mono text-5xl font-bold text-slate-900 dark:text-slate-50">{{ score }}</p>
        <div class="mx-auto grid max-w-md grid-cols-3 gap-3 text-sm">
          <div class="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/60">
            <p class="font-mono text-lg font-bold text-slate-900 dark:text-slate-50">{{ correctCount }}/{{ questions.length }}</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">{{ t('game.correctLabel') }}</p>
          </div>
          <div class="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/60">
            <p class="font-mono text-lg font-bold text-slate-900 dark:text-slate-50">{{ accuracy }}%</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">{{ t('game.accuracy') }}</p>
          </div>
          <div class="rounded-xl bg-slate-50 p-3 dark:bg-slate-950/60">
            <p class="font-mono text-lg font-bold text-slate-900 dark:text-slate-50">{{ bestStreak }}</p>
            <p class="text-xs text-slate-500 dark:text-slate-400">{{ t('game.bestStreak') }}</p>
          </div>
        </div>
        <div class="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500"
            @click="start"
          >
            <AppIcon name="rotate-ccw" :size="16" />
            {{ t('game.playAgain') }}
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 font-semibold text-slate-700 transition-colors hover:border-indigo-400 dark:border-slate-700 dark:text-slate-200"
            @click="phase = 'setup'"
          >
            {{ t('game.changeSettings') }}
          </button>
        </div>
      </section>

      <section v-if="missed.length" class="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 class="font-semibold text-slate-900 dark:text-slate-50">{{ t('game.reviewMissed') }}</h2>
        <div v-for="(q, i) in missed" :key="i" class="space-y-1.5 border-b border-slate-100 pb-3 last:border-0 last:pb-0 dark:border-slate-800">
          <p class="text-sm font-medium text-slate-900 dark:text-slate-50">
            <template v-if="q.card.type === 'output'">{{ t('game.outputPrompt') }}</template>
            <FormattedText v-if="q.card.type === 'mcq'" :text="q.card.question" />
            <FormattedText v-else-if="q.card.type === 'flashcard'" :text="q.card.front" />
          </p>
          <CodeBlock v-if="q.card.type === 'output'" :code="q.card.code" :language="q.card.language" />
          <p class="text-sm text-emerald-700 dark:text-emerald-300">
            <span class="font-semibold">{{ t('game.correctAnswer') }}:</span> {{ q.options[q.answerIndex] }}
          </p>
          <div class="text-sm text-slate-600 dark:text-slate-300"><FormattedText :text="q.card.explanation" /></div>
        </div>
      </section>
      <p v-else class="text-center text-sm font-medium text-emerald-700 dark:text-emerald-300">{{ t('game.perfect') }}</p>
    </div>
  </div>
</template>
