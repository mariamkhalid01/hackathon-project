import {useEffect, useMemo, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {allWords, matchesQuery} from '@/services/vocabulary/vocabulary';
import type {Locale} from '@/types/vocabulary';

interface ObjectPickerProps {
  onPick: (wordId: string) => void;
  onCancel: () => void;
}

/** Manual fallback. Shows translations only, so picking does not give the article away. */
export function ObjectPicker({onPick, onCancel}: ObjectPickerProps) {
  const {t, i18n} = useTranslation();
  const locale = i18n.language as Locale;
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus({preventScroll: true}), []);

  const matches = useMemo(() => {
    const collator = new Intl.Collator(locale);
    return allWords()
      .filter((word) => matchesQuery(word, query))
      .sort((a, b) => collator.compare(a.translations[locale].word, b.translations[locale].word));
  }, [query, locale]);

  return (
    <section className="page grid w-full gap-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6">
        <h2 className="title">{t('picker.title')}</h2>
        <button type="button" className="text-link" onClick={onCancel}>{t('picker.cancel')}</button>
      </div>
      <input ref={input} type="search" value={query} onChange={(e) => setQuery(e.target.value)} maxLength={60}
        aria-label={t('picker.search')} placeholder={t('picker.search')}
        className="h-13 w-full max-w-xl rounded-control border-2 border-ink bg-white px-4 placeholder:text-ink-soft" />
      {matches.length === 0 ? (
        <p role="status">{t('picker.empty', {query})}</p>
      ) : (
        <ul className="-mx-1 flex max-h-56 flex-wrap content-start gap-2 overflow-y-auto p-1">
          {matches.map((word) => (
            <li key={word.id}>
              <button type="button" className="btn btn-line min-h-11 px-4 py-1.5 font-semibold" onClick={() => onPick(word.id)}>
                {word.translations[locale].word}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
