import {config} from '@/config/app';
import {daysBetween, type Day} from '@/lib/day';
import type {WordProgress, WordProgressMap} from '@/store/progress';
import type {Article} from '@/types/vocabulary';

export const CHALLENGES = {
  der: 4,
  run: 5,
  newWords: 4,
  die: 4,
  noHint: 8,
  cards: 8,
  das: 4,
} as const;

export type ChallengeId = keyof typeof CHALLENGES;
export const CHALLENGE_IDS = Object.keys(CHALLENGES) as ChallengeId[];

export interface Challenge {
  day: Day;
  id: ChallengeId;
  count: number;
}

export const challengeTarget = (id: ChallengeId): number => CHALLENGES[id];
export const isChallengeDone = ({id, count}: Challenge): boolean => count >= CHALLENGES[id];

/** One challenge per day, in a fixed cycle, so two days in a row never ask for the same thing. */
export function challengeOf(day: Day, words: WordProgressMap, totalWords: number): ChallengeId {
  const cycle = CHALLENGE_IDS.length;
  const index = ((daysBetween('2027-01-01', day) % cycle) + cycle) % cycle;
  const id = CHALLENGE_IDS[index]!;
  if (id !== 'newWords') return id;
  const solved = Object.values(words).filter((word) => word.correct > 0).length;
  // Too few new words left. Its neighbours in the cycle are `run` and `die`, so this repeats neither.
  return totalWords - solved >= CHALLENGES.newWords ? id : 'noHint';
}

export function currentChallenge(
  saved: Challenge | null, day: Day, words: WordProgressMap, totalWords: number,
): Challenge {
  return saved?.day === day ? saved : {day, id: challengeOf(day, words, totalWords), count: 0};
}

export interface ChallengeAnswer {
  correct: boolean;
  usedHint: boolean;
  scored: boolean;
  card: boolean;
  article: Article | null;
  before: WordProgress;
}

export function advanceChallenge(challenge: Challenge, answer: ChallengeAnswer): Challenge {
  if (isChallengeDone(challenge)) return challenge;
  const {id, count} = challenge;
  if (id === 'cards') return answer.card ? {...challenge, count: count + 1} : challenge;
  if (!answer.scored) return challenge;
  if (id === 'run') return {...challenge, count: answer.correct ? count + 1 : 0};
  const counts = answer.correct && (
    id === 'noHint' ? !answer.usedHint
    : id === 'newWords' ? answer.before.correct === 0
    : answer.article === id
  );
  return counts ? {...challenge, count: count + 1} : challenge;
}

/** How many words that fit the challenge a session brings in, so a few misses still leave room. */
export const FITTING_WORDS = config.practice.sessionLength - 4;

/** Which words help with a challenge. Null when any word does. */
export function fitsChallenge(
  id: ChallengeId, words: WordProgressMap, articleOf: (wordId: string) => Article | undefined,
): ((wordId: string) => boolean) | null {
  if (id === 'newWords') return (wordId) => !words[wordId]?.correct;
  if (id === 'der' || id === 'die' || id === 'das') return (wordId) => articleOf(wordId) === id;
  return null;
}
