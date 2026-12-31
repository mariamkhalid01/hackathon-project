import {config} from '@/config/app';

export interface AnswerInput {
  correct: boolean;
  usedHint: boolean;
  /** Correct answers in a row before this one. */
  runBefore: number;
}

export interface AnswerScore {
  points: number;
  doubled: boolean;
}

/** 10 points, 5 with a hint, doubled once three answers in a row were right. */
export function scoreAnswer({correct, usedHint, runBefore}: AnswerInput): AnswerScore {
  if (!correct) return {points: 0, doubled: false};
  const base = usedHint ? config.scoring.withHint : config.scoring.correct;
  const doubled = runBefore >= config.scoring.runForDouble;
  return {points: doubled ? base * 2 : base, doubled};
}
