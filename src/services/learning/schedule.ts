import {config} from '@/config/app';
import {addDays, type Day} from '@/lib/day';

/**
 * Spaced repetition in five steps (a Leitner system).
 *
 * A right answer moves a word one step up, and each step waits longer before
 * the next review. A miss sends the word back to the start, due the same day.
 * That is the whole algorithm, so it can be explained to the learner.
 */
export interface Schedule {
  /** 0: not learned yet or just missed. 1 to 5: how long the word has stuck. */
  step: number;
  /** The day of the next review, or null before the first answer. */
  dueOn: Day | null;
}

export const STEP_DAYS: readonly number[] = config.review.stepDays;
export const LAST_STEP = STEP_DAYS.length;

const dueAfter = (step: number, day: Day): Day => addDays(day, STEP_DAYS[step - 1] ?? 0);

export function reschedule(
  {step, dueOn}: Schedule,
  answer: {correct: boolean; usedHint: boolean},
  day: Day,
): Schedule {
  if (!answer.correct) return {step: 0, dueOn: day};
  // Answering early is welcome practice, but only a review after the wait shows that the word stuck.
  if (dueOn !== null && dueOn > day) return {step, dueOn};
  // With a hint the word is repeated at the same distance instead of a longer one.
  const next = answer.usedHint ? Math.max(step, 1) : Math.min(step + 1, LAST_STEP);
  return {step: next, dueOn: dueAfter(next, day)};
}

/** The schedule for a word answered before schedules existed. */
export function scheduleFromHistory(correct: number, needsReview: boolean, lastDay: Day): Schedule {
  if (needsReview || correct === 0) return {step: 0, dueOn: lastDay};
  return {step: 1, dueOn: dueAfter(1, lastDay)};
}
