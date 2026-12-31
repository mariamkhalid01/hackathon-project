export const ARTICLES = ['der', 'die', 'das'] as const;
export type Article = (typeof ARTICLES)[number];

export const LOCALES = ['en', 'ar'] as const;
/** Interface languages. Adding one means a locale file plus a translation per word. */
export type Locale = (typeof LOCALES)[number];

/**
 * Which explanation applies to a noun's gender. The wording lives in the locale
 * files under `patterns.<key>`; most patterns are tendencies, and say so.
 */
export type GenderPattern =
  | 'endingE'
  | 'endingUng'
  | 'endingUr'
  | 'endingEr'
  | 'endingErException'
  | 'endingChen'
  | 'compound'
  | 'cutlery'
  | 'fruit'
  | 'fruitException'
  | 'loanword'
  | 'loanwordException'
  | 'bothArticles'
  | 'humanWord'
  | 'endingEl'
  | 'endingIch'
  | 'endingEn'
  | 'endingAnt'
  | 'endingA'
  | 'oneSyllable'
  | 'oneSyllableException';

export interface LocalizedWord {
  /** The word itself. */
  word: string;
  /** Optional clarification, shown when one object has several possible words. */
  context?: string;
  /** Translation of the German example sentence. */
  example: string;
}

export interface VocabularyEntry {
  id: string;
  /** The noun without its article. */
  german: string;
  article: Article;
  /** Further articles that are also standard German, e.g. das Laptop. */
  alsoAccepted?: readonly Article[];
  /** Plural noun, without article. Omitted when it is not in everyday use. */
  plural?: string;
  pattern: GenderPattern;
  /** For compounds: the final part that decides the gender. */
  base?: {article: Article; german: string};
  /** Not needed in everyday life. Practice brings these in last. */
  rare?: boolean;
  /** The standard Arabic word where it differs from the Egyptian one. Only search uses it. */
  formalArabic?: string;
  /** German example, always in the nominative so the article is the one being learned. */
  example: string;
  translations: Record<Locale, LocalizedWord>;
}
