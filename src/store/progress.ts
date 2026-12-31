import {create} from 'zustand';
import {persist} from 'zustand/middleware';
import {config} from '@/config/app';
import {dayOf, isDay, today, type Day} from '@/lib/day';
import {LAST_STEP, reschedule, scheduleFromHistory, type Schedule} from '@/services/learning/schedule';
import {scoreAnswer, type AnswerScore} from '@/services/learning/scoring';
import {
  advanceChallenge, CHALLENGE_IDS, currentChallenge, isChallengeDone, type Challenge,
} from '@/services/rewards/challenge';
import {levelFor} from '@/services/rewards/level';
import {earnedStamps, STAMP_IDS, type StampId} from '@/services/rewards/stamps';
import {allWords, getWord, isAcceptedArticle} from '@/services/vocabulary/vocabulary';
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

export interface ProgressData {
  words: WordProgressMap;
  points: number;
  /** Correct answers in a row, right now. */
  run: number;
  days: DayLog;
  mixups: Mixups;
  bestRun: number;
  /** Words answered correctly with the camera. */
  found: readonly string[];
  /** The challenge last worked on; it may be from an earlier day. */
  challenge: Challenge | null;
  challengesDone: number;
  stamps: readonly StampId[];
}

/** What an answer brought, for the feedback right after it. */
export interface AnswerOutcome extends AnswerScore {
  /** Extra points for finishing the daily challenge with this answer. */
  bonus: number;
  /** The level reached with this answer. */
  newLevel: number | null;
  newStamps: readonly StampId[];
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
  source?: 'camera' | 'card';
}

interface ProgressState extends ProgressData {
  recordAnswer: (wordId: string, answer: Answer) => AnswerOutcome;
  setMark: (wordId: string, mark: WordMark | null) => void;
  reset: () => void;
}

const EMPTY: ProgressData = {
  words: {}, points: 0, run: 0, days: {}, mixups: {},
  bestRun: 0, found: [], challenge: null, challengesDone: 0, stamps: [],
};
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

function sanitizeChallenge(value: unknown): Challenge | null {
  if (!isRecord(value) || !isDay(value.day)) return null;
  const id = CHALLENGE_IDS.find((known) => known === value.id);
  return id ? {day: value.day, id, count: count(value.count)} : null;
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
  const run = count(stored.run);
  const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
  const data: ProgressData = {
    words, points: count(stored.points), run, days, mixups,
    bestRun: Math.max(count(stored.bestRun), run),
    found: [...new Set(list(stored.found).filter((id): id is string => typeof id === 'string' && getWord(id) !== undefined))],
    challenge: sanitizeChallenge(stored.challenge),
    challengesDone: count(stored.challengesDone),
    stamps: STAMP_IDS.filter((id) => list(stored.stamps).includes(id)),
  };
  // Progress from before stamps existed counts, without announcing it all at once.
  return {...data, stamps: earnedStamps(data, today())};
}

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      ...EMPTY,
      recordAnswer: (wordId, {correct, usedHint, chosen = null, scored = true, source}) => {
        const state = get();
        const {words, points, run, days, mixups} = state;
        const day = today();
        const before = words[wordId] ?? NEW_WORD;
        const score = scored ? scoreAnswer({correct, usedHint, runBefore: run}) : {points: 0, doubled: false};
        const word = getWord(wordId);
        const mixedUp = scored && word && chosen && !isAcceptedArticle(word, chosen);
        const key = mixedUp ? (`${word.article}-${chosen}` as const) : null;
        const {step, dueOn} = before;
        const challengeBefore = currentChallenge(state.challenge, day, words, allWords().length);
        const challenge = advanceChallenge(challengeBefore, {
          correct, usedHint, scored, card: source === 'card', article: word?.article ?? null, before,
        });
        const finished = isChallengeDone(challenge) && !isChallengeDone(challengeBefore);
        const bonus = finished ? config.rewards.challengePoints : 0;
        const nextRun = !scored ? run : correct ? run + 1 : 0;
        const next: ProgressData = {
          points: points + score.points + bonus,
          run: nextRun,
          bestRun: Math.max(state.bestRun, nextRun),
          found: source === 'camera' && correct && !state.found.includes(wordId) ? [...state.found, wordId] : state.found,
          challenge,
          challengesDone: state.challengesDone + (finished ? 1 : 0),
          stamps: state.stamps,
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
        };
        const stamps = earnedStamps(next, day);
        set({...next, stamps});
        const {level} = levelFor(next.points);
        return {
          ...score,
          bonus,
          newLevel: level > levelFor(points).level ? level : null,
          newStamps: stamps.filter((id) => !state.stamps.includes(id)),
        };
      },
      setMark: (wordId, mark) =>
        set(({words}) => ({words: {...words, [wordId]: {...(words[wordId] ?? NEW_WORD), mark}}})),
      reset: () => set(EMPTY),
    }),
    {
      name: config.storageKeys.progress,
      version: 3,
      // `merge` repairs data of any age, so older versions only need to be let through.
      migrate: (stored) => stored as ProgressState,
      partialize: ({words, points, run, days, mixups, bestRun, found, challenge, challengesDone, stamps}) =>
        ({words, points, run, days, mixups, bestRun, found, challenge, challengesDone, stamps}),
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
