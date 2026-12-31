import {addDays, type Day} from '@/lib/day';
import {isDue, hasMet, type DayLog, type Mixups, type WordProgressMap} from '@/store/progress';
import type {VocabularyEntry} from '@/types/vocabulary';
import {ARTICLES, type Article} from '@/types/vocabulary';
import {LAST_STEP} from './schedule';

export function recentDays(log: DayLog, day: Day, count: number): {day: Day; answers: number}[] {
  return Array.from({length: count}, (_, i) => {
    const current = addDays(day, i - count + 1);
    return {day: current, answers: log[current] ?? 0};
  });
}

export interface ArticleAccuracy {
  article: Article;
  correct: number;
  total: number;
}

export function accuracyByArticle(words: readonly VocabularyEntry[], progress: WordProgressMap): ArticleAccuracy[] {
  return ARTICLES.map((article) => {
    let correct = 0;
    let total = 0;
    for (const word of words) {
      const entry = progress[word.id];
      if (word.article !== article || !entry) continue;
      correct += entry.correct;
      total += entry.correct + entry.wrong;
    }
    return {article, correct, total};
  });
}

/** The wrong article chosen most often, once it has happened often enough to mean something. */
export function commonMixup(mixups: Mixups, minimum = 3): {correct: Article; chosen: Article; count: number} | null {
  let top: {correct: Article; chosen: Article; count: number} | null = null;
  for (const correct of ARTICLES) {
    for (const chosen of ARTICLES) {
      const count = mixups[`${correct}-${chosen}`] ?? 0;
      if (count >= minimum && count > (top?.count ?? 0)) top = {correct, chosen, count};
    }
  }
  return top;
}

/** How many answered words stand on each step, from 0 to 5. Words marked as learned are left out. */
export function wordsPerStep(progress: WordProgressMap): number[] {
  const counts = Array.from({length: LAST_STEP + 1}, () => 0);
  for (const entry of Object.values(progress)) {
    if (hasMet(entry) && entry.mark !== 'learned') counts[entry.step]! += 1;
  }
  return counts;
}

export function dueWords(words: readonly VocabularyEntry[], progress: WordProgressMap, day: Day): VocabularyEntry[] {
  return words.filter((word) => isDue(progress[word.id], day));
}

/** The next day with reviews after today, and how many words it holds. */
export function nextReview(progress: WordProgressMap, day: Day): {day: Day; count: number} | null {
  const upcoming = Object.values(progress)
    .filter((entry) => entry.mark !== 'learned' && entry.dueOn !== null && entry.dueOn > day)
    .map((entry) => entry.dueOn!)
    .sort();
  const first = upcoming[0];
  return first === undefined ? null : {day: first, count: upcoming.filter((d) => d === first).length};
}
