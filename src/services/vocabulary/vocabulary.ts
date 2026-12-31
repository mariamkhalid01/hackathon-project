import {WORDS} from '@/data/vocabulary/words';
import type {Article, VocabularyEntry} from '@/types/vocabulary';

/** The only module that reads the raw dataset, so it can later be swapped for a database. */

const byId = new Map(WORDS.map((entry) => [entry.id, entry]));
const collator = new Intl.Collator('de');
const sorted = [...WORDS].sort((a, b) => collator.compare(a.german, b.german));

export function allWords(): readonly VocabularyEntry[] {
  return sorted;
}

export function getWord(id: string | undefined): VocabularyEntry | undefined {
  return id === undefined ? undefined : byId.get(id);
}

export function wordsById(ids: readonly string[]): VocabularyEntry[] {
  return ids.map((id) => byId.get(id)).filter((entry) => entry !== undefined);
}

export function isAcceptedArticle(entry: VocabularyEntry, article: Article): boolean {
  return entry.article === article || (entry.alsoAccepted?.includes(article) ?? false);
}

/** Folds case, accents, umlaut spellings and Arabic letter variants for forgiving search. */
export function normalizeForSearch(text: string): string {
  return text
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

/** "Schlüssel" typed as "schluessel" should match too. */
function expandUmlauts(text: string): string {
  return text.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
}

const searchIndex = new Map(
  WORDS.map((entry) => {
    const full = `${entry.article} ${entry.german}`;
    const texts = [full, ...Object.values(entry.translations).map((t) => t.word)];
    return [entry.id, [...texts.map(normalizeForSearch), expandUmlauts(full)]] as const;
  }),
);

export function matchesQuery(entry: VocabularyEntry, query: string): boolean {
  const needle = normalizeForSearch(query);
  if (!needle) return true;
  return searchIndex.get(entry.id)?.some((text) => text.includes(needle)) ?? false;
}
