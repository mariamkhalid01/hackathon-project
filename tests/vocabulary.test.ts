import {describe, expect, it} from 'vitest';
import {WORDS} from '@/data/vocabulary/words';
import {ROOM_WORD_IDS} from '@/data/room';
import {ROOM_ITEMS} from '@/features/room/items';
import en from '@/i18n/locales/en/translation.json';
import {LABEL_TO_WORD_IDS, wordIdsForLabel} from '@/services/detection/labelMap';
import {getWord, isAcceptedArticle, matchesQuery} from '@/services/vocabulary/vocabulary';
// The model's own label list, so a typo in the mapping cannot go unnoticed.
import {CLASSES} from '../node_modules/@tensorflow-models/coco-ssd/dist/classes';

describe('vocabulary data', () => {
  it('has unique ids and nouns', () => {
    expect(new Set(WORDS.map((w) => w.id)).size).toBe(WORDS.length);
    expect(new Set(WORDS.map((w) => w.german)).size).toBe(WORDS.length);
  });

  it.each(WORDS.map((w) => [w.german, w] as const))('%s is complete and consistent', (_, word) => {
    const article = word.article[0]!.toUpperCase() + word.article.slice(1);
    expect(word.example.startsWith(`${article} ${word.german} `)).toBe(true);
    expect(en.patterns[word.pattern].why).toBeTruthy();
    for (const text of Object.values(word.translations)) {
      expect(text.word).toBeTruthy();
      expect(text.example).toMatch(/[.!?]$/);
    }
    expect(word.pattern === 'compound').toBe(word.base !== undefined);
    if (word.base) {
      expect(word.german.toLowerCase().endsWith(word.base.german.toLowerCase())).toBe(true);
      expect(word.base.article).toBe(word.article);
    }
  });

  it('does not give the answer away in a hint', () => {
    for (const word of WORDS) {
      const pattern = en.patterns[word.pattern];
      expect('hint' in pattern ? pattern.hint : '', word.german).not.toMatch(new RegExp(`(der|die|das) ${word.german}<`));
    }
  });

  it('explains two accepted articles wherever there are two', () => {
    for (const word of WORDS) expect(word.pattern === 'bothArticles', word.german).toBe(word.alsoAccepted !== undefined);
  });

  it('applies ending patterns only to words with that ending', () => {
    const endings = {endingE: 'e', endingUng: 'ung', endingUr: 'ur', endingEr: 'er', endingErException: 'er', endingChen: 'chen',
      endingEl: 'el', endingEn: 'en', endingIch: 'ich', endingA: 'a', endingAnt: 'ant'};
    for (const word of WORDS) {
      const ending = endings[word.pattern as keyof typeof endings];
      if (ending) expect(word.german.endsWith(ending), word.german).toBe(true);
    }
  });
});

describe('label mapping', () => {
  const labels = Object.values(CLASSES).map((c) => c.displayName);

  it('uses only labels the model can produce, and only existing words', () => {
    for (const [label, ids] of Object.entries(LABEL_TO_WORD_IDS)) {
      expect(labels).toContain(label);
      for (const id of ids) expect(getWord(id), id).toBeDefined();
    }
  });

  it('gives learners something to tell ambiguous words apart', () => {
    for (const ids of Object.values(LABEL_TO_WORD_IDS).filter((list) => list.length > 1)) {
      for (const id of ids) {
        const {en: enText, ar} = getWord(id)!.translations;
        expect(id === 'uhr' || id === 'wecker' || (enText.context && ar.context), id).toBeTruthy();
      }
    }
  });

  it('has a word for everything the model can recognise', () => {
    expect(labels.filter((label) => wordIdsForLabel(label).length === 0)).toEqual([]);
  });

  it('does not guess for unmapped labels', () => {
    expect(wordIdsForLabel('unicorn')).toEqual([]);
    expect(wordIdsForLabel('constructor')).toEqual([]);
  });

  it('has a word for every object in the room', () => {
    for (const id of ROOM_WORD_IDS) expect(getWord(id), id).toBeDefined();
    expect(ROOM_ITEMS.map((item) => item.id)).toEqual(ROOM_WORD_IDS);
  });
});

describe('answers', () => {
  it('accepts both standard articles of Laptop', () => {
    const laptop = getWord('laptop')!;
    expect(isAcceptedArticle(laptop, 'der')).toBe(true);
    expect(isAcceptedArticle(laptop, 'das')).toBe(true);
    expect(isAcceptedArticle(laptop, 'die')).toBe(false);
  });
});

describe('search', () => {
  it.each([
    ['Löffel', 'loeffel'], ['loffel', 'loeffel'], ['loeffel', 'loeffel'], ['der löffel', 'loeffel'],
    ['SPOON', 'loeffel'], ['ملعقة', 'loeffel'], ['ملعقه', 'loeffel'], ['معلقة', 'loeffel'], ['كنبه', 'sofa'], ['اريكة', 'sofa'],
  ])('%s finds %s', (query, id) => {
    expect(matchesQuery(getWord(id)!, query)).toBe(true);
  });
  it('rejects other words', () => expect(matchesQuery(getWord('tisch')!, 'spoon')).toBe(false));
});
