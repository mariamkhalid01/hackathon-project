import {useCallback, useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {FitWord} from '@/components/FitWord';
import {German} from '@/components/German';
import {ListenButton} from '@/components/ListenButton';
import {ShapeReveal} from '@/components/ShapeReveal';
import {PatternText} from '@/features/explore/PatternText';
import {useStageWordSize} from '@/hooks/useStageWordSize';
import {useProgress} from '@/store/progress';
import type {Locale, VocabularyEntry} from '@/types/vocabulary';

/** Meaning first, so the German word and its article have to be recalled, not recognised. */
export function Flashcard({word, onRated}: {word: VocabularyEntry; onRated: (knew: boolean) => void}) {
  const {t, i18n} = useTranslation();
  const locale = i18n.language as Locale;
  const recordAnswer = useProgress((state) => state.recordAnswer);
  const size = useStageWordSize();
  const [open, setOpen] = useState(false);
  const rated = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const full = `${word.article} ${word.german}`;
  const text = word.translations[locale];

  const rate = useCallback((knew: boolean) => {
    if (rated.current) return;
    rated.current = true;
    recordAnswer(word.id, {correct: knew, usedHint: false, scored: false, source: 'card'});
    onRated(knew);
  }, [word, recordAnswer, onRated]);

  useEffect(() => {
    heading.current?.focus({preventScroll: true});
    if (open) window.scrollTo(0, 0);
  }, [open]);

  useEffect(() => {
    if (open) return;
    const onKey = (event: KeyboardEvent) => {
      // A focused button or link handles the space bar itself.
      if (event.key !== ' ' || event.repeat || (event.target as Element).closest('button, a')) return;
      event.preventDefault();
      setOpen(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) {
    return (
      <section className="page grid grow content-evenly justify-items-start gap-8 py-8">
        <div className="grid gap-4">
          <p className="text-lg font-bold">{t('practice.recall')}</p>
          <h2 ref={heading} tabIndex={-1} className="headline">{text.word}</h2>
          {text.context && <p className="text-xl">{text.context}</p>}
        </div>
        <div className="grid justify-items-start gap-3">
          <button type="button" className="btn btn-ink" onClick={() => setOpen(true)}>{t('practice.reveal')}</button>
          <p className="hidden text-sm pointer-fine:block">{t('practice.revealKey')}</p>
        </div>
      </section>
    );
  }

  return (
    <ShapeReveal article={word.article} className="flex grow flex-col">
      <div className="page grid grow content-evenly gap-8 py-8">
        <div>
          <p className="text-xl">{text.word}</p>
          <h2 ref={heading} tabIndex={-1}><FitWord size={size}>{full}</FitWord></h2>
          <ListenButton text={full} />
        </div>
        <div className="grid gap-x-16 gap-y-5 md:grid-cols-[1.3fr_1fr]">
          <p className="max-w-[60ch]"><PatternText word={word} part="why" /></p>
          <p>
            <German className="block text-lg font-bold rtl:text-right">{word.example}</German>
            <span>{text.example}</span>
          </p>
        </div>
        <div role="group" aria-label={t('practice.judge')} className="grid gap-3">
          <p className="font-bold">{t('practice.judge')}</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn-sun" onClick={() => rate(true)}>{t('practice.knew')}</button>
            <button type="button" className="btn btn-line" onClick={() => rate(false)}>{t('practice.notYet')}</button>
          </div>
        </div>
      </div>
    </ShapeReveal>
  );
}
