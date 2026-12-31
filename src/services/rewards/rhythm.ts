import {daysBetween, type Day} from '@/lib/day';
import type {DayLog} from '@/store/progress';

export interface Rhythm {
  /** Days with practice in the current rhythm. */
  days: number;
  best: number;
}

/** A single day off never breaks a rhythm. */
const LONGEST_STEP = 2;

/**
 * Counts the days with practice, not the calendar days, so a day off is
 * neither punished nor counted. Two days off in a row start a new rhythm.
 */
export function rhythmFor(log: DayLog, day: Day): Rhythm {
  // Days after today come from a clock that was set wrong; they must not hide the real ones.
  const practised = Object.keys(log).filter((d) => d <= day && log[d]! > 0).sort();
  let days = 0;
  let best = 0;
  let last: Day | null = null;
  for (const current of practised) {
    days = last !== null && daysBetween(last, current) <= LONGEST_STEP ? days + 1 : 1;
    best = Math.max(best, days);
    last = current;
  }
  const alive = last !== null && daysBetween(last, day) <= LONGEST_STEP;
  return {days: alive ? days : 0, best};
}
