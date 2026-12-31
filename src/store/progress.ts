import {create} from 'zustand';
import {persist} from 'zustand/middleware';
import {config} from '@/config/app';
import {scoreAnswer, type AnswerScore} from '@/services/learning/scoring';
import {getWord} from '@/services/vocabulary/vocabulary';

export type WordMark = 'learned' | 'review';

export interface WordProgress {
  correct: number;
  wrong: number;
  /** Epoch milliseconds; the revision schedule in phase 2 builds on this. */
  lastAnsweredAt: number | null;
  mark: WordMark | null;
}

export type WordProgressMap = Readonly<Record<string, WordProgress>>;

interface ProgressData {
  words: WordProgressMap;
  points: number;
  /** Correct answers in a row, right now. */
  run: number;
}

interface ProgressState extends ProgressData {
  recordAnswer: (wordId: string, answer: {correct: boolean; usedHint: boolean}) => AnswerScore;
  setMark: (wordId: string, mark: WordMark | null) => void;
  reset: () => void;
}

const EMPTY: ProgressData = {words: {}, points: 0, run: 0};
const NEW_WORD: WordProgress = {correct: 0, wrong: 0, lastAnsweredAt: null, mark: null};

const count = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Stored data can be edited, outdated or damaged; keep only what makes sense. */
export function sanitizeProgress(stored: unknown): ProgressData {
  if (!isRecord(stored)) return EMPTY;
  const words: Record<string, WordProgress> = {};
  for (const [id, value] of Object.entries(isRecord(stored.words) ? stored.words : {})) {
    if (!getWord(id) || !isRecord(value)) continue;
    words[id] = {
      correct: count(value.correct),
      wrong: count(value.wrong),
      lastAnsweredAt: count(value.lastAnsweredAt) || null,
      mark: value.mark === 'learned' || value.mark === 'review' ? value.mark : null,
    };
  }
  return {words, points: count(stored.points), run: count(stored.run)};
}

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      ...EMPTY,
      recordAnswer: (wordId, {correct, usedHint}) => {
        const {words, points, run} = get();
        const before = words[wordId] ?? NEW_WORD;
        const score = scoreAnswer({correct, usedHint, runBefore: run});
        set({
          points: points + score.points,
          run: correct ? run + 1 : 0,
          words: {
            ...words,
            [wordId]: {
              correct: before.correct + (correct ? 1 : 0),
              wrong: before.wrong + (correct ? 0 : 1),
              lastAnsweredAt: Date.now(),
              // A miss always comes back for review. A hit never clears a mark:
              // one right answer is not proof that the word has stuck.
              mark: correct ? before.mark : 'review',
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
      version: 1,
      partialize: ({words, points, run}) => ({words, points, run}),
      merge: (stored, current) => ({...current, ...sanitizeProgress(stored)}),
    },
  ),
);

export const hasMet = (progress: WordProgress | undefined): boolean =>
  progress !== undefined && progress.lastAnsweredAt !== null;

export const isSolved = (progress: WordProgress | undefined): boolean =>
  progress !== undefined && progress.correct > 0;
