import {create} from 'zustand';
import {persist} from 'zustand/middleware';
import {config} from '@/config/app';
import {dayOf, isDay, today, type Day} from '@/lib/day';
import {LAST_STEP, reschedule, scheduleFromHistory, type Schedule} from '@/services/learning/schedule';
import {scoreAnswer, type AnswerScore} from '@/services/learning/scoring';
import {getWord, isAcceptedArticle} from '@/services/vocabulary/vocabulary';
import {ARTICLES, type Article} from '@/types/vocabulary';

/** `learned` takes a word out of the reviews. `review` makes it due right away. */
export type WordMark = 'learned' | 'review';

export interface WordProgress extends Schedule {
  /** Scored questions only; flashcards and repeats are not counted here. */
  correct: number;
  wrong: number;
  /** Epoch milliseconds. */
  lastAnsweredAt: number | null;
  mark: WordMark | null;
}

export type WordProgressMap = Readonly<Record<string, WordProgress>>;
/** Answers given per day, flashcards included. */
export type DayLog = Readonly<Record<Day, number>>;
/** Wrong choices, counted as "correct-chosen", e.g. "der-die". */
export type Mixups = Readonly<Partial<Record<`${Article}-${Article}`, number>>>;

interface ProgressData {
  words: WordProgressMap;
  points: number;
  /** Correct answers in a row, right now. */
  run: number;
  days: DayLog;
  mixups: Mixups;
}

export interface Answer {
  correct: boolean;
  usedHint: boolean;
  /** The chosen article, when there was one. */
  chosen?: Article | null;
  /**
   * False for flashcards, which learners rate themselves, and for repeats
   * right after seeing the answer. Both count for reviews but earn no points.
   */
  scored?: boolean;
}

interface ProgressState extends ProgressData {
  recordAnswer: (wordId: string, answer: Answer) => AnswerScore;
  setMark: (wordId: string, mark: WordMark | null) => void;
  reset: () => void;
}

const EMPTY: ProgressData = {words: {}, points: 0, run: 0, days: {}, mixups: {}};
const NEW_WORD: WordProgress = {correct: 0, wrong: 0, lastAnsweredAt: null, mark: null, step: 0, dueOn: null};

const count = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const entriesOf = (value: unknown) => Object.entries(isRecord(value) ? value : {});

function sanitizeWord(value: Record<string, unknown>): WordProgress {
  const correct = count(value.correct);
  const lastAnsweredAt = count(value.lastAnsweredAt) || null;
  const mark = value.mark === 'learned' || value.mark === 'review' ? value.mark : null;
  let schedule: Schedule = {step: Math.min(count(value.step), LAST_STEP), dueOn: isDay(value.dueOn) ? value.dueOn : null};
  // Saved by the first release, or damaged: rebuild the schedule from what is known.
  if (schedule.dueOn === null && lastAnsweredAt !== null) {
    schedule = scheduleFromHistory(correct, mark === 'review', dayOf(new Date(lastAnsweredAt)));
  }
  return {correct, wrong: count(value.wrong), lastAnsweredAt, mark, ...schedule};
}

/** Stored data can be edited, outdated or damaged; keep only what makes sense. */
export function sanitizeProgress(stored: unknown): ProgressData {
  if (!isRecord(stored)) return EMPTY;
  const words: Record<string, WordProgress> = {};
  for (const [id, value] of entriesOf(stored.words)) {
    if (getWord(id) && isRecord(value)) words[id] = sanitizeWord(value);
  }
  const days: Record<Day, number> = {};
  for (const [day, answers] of entriesOf(stored.days)) {
    if (isDay(day) && count(answers) > 0) days[day] = count(answers);
  }
  const mixups: Partial<Record<`${Article}-${Article}`, number>> = {};
  const storedMixups = isRecord(stored.mixups) ? stored.mixups : {};
  for (const correct of ARTICLES) {
    for (const chosen of ARTICLES) {
      const times = count(storedMixups[`${correct}-${chosen}`]);
      if (correct !== chosen && times > 0) mixups[`${correct}-${chosen}`] = times;
    }
  }
  return {words, points: count(stored.points), run: count(stored.run), days, mixups};
}

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      ...EMPTY,
      recordAnswer: (wordId, {correct, usedHint, chosen = null, scored = true}) => {
        const {words, points, run, days, mixups} = get();
        const day = today();
        const before = words[wordId] ?? NEW_WORD;
        const score = scored ? scoreAnswer({correct, usedHint, runBefore: run}) : {points: 0, doubled: false};
        const word = getWord(wordId);
        const mixedUp = scored && word && chosen && !isAcceptedArticle(word, chosen);
        const key = mixedUp ? (`${word.article}-${chosen}` as const) : null;
        const {step, dueOn} = before;
        set({
          points: points + score.points,
          run: !scored ? run : correct ? run + 1 : 0,
          days: {...days, [day]: (days[day] ?? 0) + 1},
          mixups: key ? {...mixups, [key]: (mixups[key] ?? 0) + 1} : mixups,
          words: {
            ...words,
            [wordId]: {
              correct: before.correct + (scored && correct ? 1 : 0),
              wrong: before.wrong + (scored && !correct ? 1 : 0),
              lastAnsweredAt: Date.now(),
              // Marking a word for review makes it due now, whatever its schedule says.
              ...reschedule({step, dueOn: before.mark === 'review' ? day : dueOn}, {correct, usedHint}, day),
              // From here the schedule takes over, unless the learner has set the word aside.
              mark: correct && before.mark === 'learned' ? 'learned' : null,
            },
          },
        });
        return score;
      },
      setMark: (wordId, mark) =>
        set(({words}) => ({words: {...words, [wordId]: {...(words[wordId] ?? NEW_WORD), mark}}})),
      reset: () => set(EMPTY),
    }),
    {
      name: config.storageKeys.progress,
      version: 2,
      // `merge` repairs data of any age, so older versions only need to be let through.
      migrate: (stored) => stored as ProgressState,
      partialize: ({words, points, run, days, mixups}) => ({words, points, run, days, mixups}),
      merge: (stored, current) => ({...current, ...sanitizeProgress(stored)}),
    },
  ),
);

export const hasMet = (progress: WordProgress | undefined): boolean =>
  progress !== undefined && progress.lastAnsweredAt !== null;

export const isSolved = (progress: WordProgress | undefined): boolean =>
  progress !== undefined && progress.correct > 0;

export function isDue(progress: WordProgress | undefined, day: Day): boolean {
  if (!progress || progress.mark === 'learned') return false;
  return progress.mark === 'review' || (progress.dueOn !== null && progress.dueOn <= day);
}
