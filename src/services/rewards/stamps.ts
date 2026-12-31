import {ROOM_WORD_IDS} from '@/data/room';
import type {Day} from '@/lib/day';
import {LAST_STEP} from '@/services/learning/schedule';
import {allWords, getWord} from '@/services/vocabulary/vocabulary';
import type {ProgressData} from '@/store/progress';
import {rhythmFor} from './rhythm';

interface StampRule {
  target: number;
  value: (progress: ProgressData, day: Day) => number;
}

const solved = ({words}: ProgressData, ids: readonly string[]) => ids.filter((id) => (words[id]?.correct ?? 0) > 0).length;
const some = (found: boolean) => (found ? 1 : 0);
const rhythm = (target: number): StampRule => ({target, value: ({days}, day) => rhythmFor(days, day).best});

/** Every stamp can be read off the saved progress, so none can be missed or earned twice. */
const RULES = {
  trio: {
    target: 3,
    value: ({words}) => new Set(
      Object.entries(words).filter(([, word]) => word.correct > 0).map(([id]) => getWord(id)?.article),
    ).size,
  },
  camera1: {target: 1, value: ({found}) => found.length},
  rhythm3: rhythm(3),
  run10: {target: 10, value: ({bestRun}) => bestRun},
  comeback: {target: 1, value: ({words}) => some(Object.values(words).some((word) => word.wrong >= 2 && word.step >= 2))},
  room: {target: ROOM_WORD_IDS.length, value: (progress) => solved(progress, ROOM_WORD_IDS)},
  rhythm7: rhythm(7),
  camera10: {target: 10, value: ({found}) => found.length},
  challenges7: {target: 7, value: ({challengesDone}) => challengesDone},
  mastered: {target: 1, value: ({words}) => some(Object.values(words).some((word) => word.step === LAST_STEP))},
  rhythm30: rhythm(30),
  allWords: {target: allWords().length, value: (progress) => solved(progress, allWords().map((word) => word.id))},
} as const satisfies Record<string, StampRule>;

export type StampId = keyof typeof RULES;
export const STAMP_IDS = Object.keys(RULES) as StampId[];

export interface StampStatus {
  id: StampId;
  value: number;
  target: number;
  earned: boolean;
}

/** An earned stamp stays earned, even when words are added or a word is missed again. */
export function stampStatus(progress: ProgressData, day: Day): StampStatus[] {
  return STAMP_IDS.map((id) => {
    const {target, value} = RULES[id];
    const current = Math.min(value(progress, day), target);
    return {id, target, value: current, earned: current >= target || progress.stamps.includes(id)};
  });
}

export const earnedStamps = (progress: ProgressData, day: Day): StampId[] =>
  stampStatus(progress, day).filter((stamp) => stamp.earned).map((stamp) => stamp.id);
