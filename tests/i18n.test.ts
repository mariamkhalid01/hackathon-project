import {describe, expect, it} from 'vitest';
import ar from '@/i18n/locales/ar/translation.json';
import en from '@/i18n/locales/en/translation.json';
import {WORDS} from '@/data/vocabulary/words';

const PLURAL = /_(zero|one|two|few|many|other)$/;

function flatten(value: object, prefix = ''): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, child] of Object.entries(value)) {
    if (typeof child === 'string') out.set(prefix + key, child);
    else for (const [k, v] of flatten(child as object, `${prefix}${key}.`)) out.set(k, v);
  }
  return out;
}

const baseKeys = (map: Map<string, string>) => [...new Set([...map.keys()].map((k) => k.replace(PLURAL, '')))].sort();
const placeholders = (text: string) => [...new Set(text.match(/\{\{\w+\}\}|<\/?de>/g) ?? [])].sort();

describe('translations', () => {
  const enMap = flatten(en);
  const arMap = flatten(ar);

  it('cover the same keys in both languages', () => expect(baseKeys(arMap)).toEqual(baseKeys(enMap)));

  it('use the same placeholders', () => {
    for (const [key, text] of enMap) {
      if (PLURAL.test(key)) continue;
      expect(placeholders(arMap.get(key)!), key).toEqual(placeholders(text));
    }
  });

  it('stay in everyday Egyptian Arabic', () => {
    const formal = /(^|[^ء-ي])[وف]?(هذا|هذه|الذي|التي|ليس|ليست|لماذا|ماذا|سوف|لم|لن|الآن|أيضًا|غدًا|أم|جدًا|عندما|لديك|لدينا|نحو|إلى)(?![ء-ي])/;
    const texts = [...arMap, ...WORDS.flatMap(({id, translations: {ar: text}}) => Object.values(text).map((value) => [id, value ?? ''] as const))];
    for (const [key, text] of texts) {
      // Names of phone and browser menus are quoted as they appear there.
      expect(text.replace(/«[^»]*»/g, ''), key).not.toMatch(formal);
    }
  });

  it('have all six Arabic plural forms wherever English has a plural', () => {
    const plurals = new Set([...enMap.keys()].filter((k) => PLURAL.test(k)).map((k) => k.replace(PLURAL, '')));
    for (const key of plurals) {
      for (const form of ['zero', 'one', 'two', 'few', 'many', 'other']) expect(arMap.has(`${key}_${form}`), `${key}_${form}`).toBe(true);
    }
  });
});
