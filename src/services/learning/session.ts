import type {WordProgress, WordProgressMap} from '@/store/progress';
import {isDue, hasMet} from '@/store/progress';
import type {Day} from '@/lib/day';
import {config} from '@/config/app';
import {getWord} from '@/services/vocabulary/vocabulary';

export type SessionKind = 'review' | 'articles' | 'cards' | 'challenge';

/** Brings a number of words to the front that suit the daily challenge. */
export interface Preference {
  fits: (id: string) => boolean;
  count: number;
}

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

const weakness = (progress: WordProgress | undefined) => progress?.step ?? 0;

/**
 * Picks the words for a session.
 *
 * `review` holds only what is due. The others fill up to ten words: due
 * words first, then new ones (everyday words before rare ones), then those on the lowest step.
 */
export function buildSession(
  kind: SessionKind,
  ids: readonly string[],
  progress: WordProgressMap,
  day: Day,
  random: () => number = Math.random,
  prefer: Preference | null = null,
): string[] {
  const pool = shuffled(ids, random);
  const due = pool.filter((id) => isDue(progress[id], day));
  if (kind === 'review') return due.slice(0, config.practice.maxReview);

  const active = pool.filter((id) => progress[id]?.mark !== 'learned' && !due.includes(id));
  const isRare = (id: string) => Number(getWord(id)?.rare ?? false);
  const fresh = active.filter((id) => !hasMet(progress[id])).sort((a, b) => isRare(a) - isRare(b));
  const known = active
    .filter((id) => hasMet(progress[id]))
    .sort((a, b) => weakness(progress[a]) - weakness(progress[b]));
  const learned = pool.filter((id) => progress[id]?.mark === 'learned');
  const ranked = [...due, ...fresh, ...known, ...learned];
  const fitting = prefer ? ranked.filter(prefer.fits).slice(0, prefer.count) : [];
  const chosen = [...new Set([...fitting, ...ranked])].slice(0, config.practice.sessionLength);
  return shuffled(chosen, random);
}
