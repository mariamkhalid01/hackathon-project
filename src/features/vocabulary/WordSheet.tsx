import {Check, RotateCcw, X} from 'lucide-react';
import {useEffect, useRef, type ReactNode} from 'react';
import {Link} from 'react-router';
import {Trans, useTranslation} from 'react-i18next';
import {FitWord} from '@/components/FitWord';
import {German, germanTags} from '@/components/German';
import {GENDER_BG} from '@/components/genderStyles';
import {ListenButton} from '@/components/ListenButton';
import {Shape} from '@/components/Shape';
import {PatternText} from '@/features/explore/PatternText';
import {useRelativeDay} from '@/hooks/useRelativeDay';
import {today} from '@/lib/day';
import {LAST_STEP} from '@/services/learning/schedule';
import {relatedWords} from '@/services/vocabulary/vocabulary';
import {hasMet, isDue, useProgress, type WordMark} from '@/store/progress';
import type {Locale, VocabularyEntry} from '@/types/vocabulary';

function Section({title, children}: {title: ReactNode; children: ReactNode}) {
  return (
    <section className="grid gap-1.5">
      <h3 className="font-sans text-base font-bold [font-stretch:100%]">{title}</h3>
      {children}
    </section>
  );
}

const MARKS = [
  {mark: 'learned', key: 'words.markLearned', icon: Check},
  {mark: 'review', key: 'words.markReview', icon: RotateCcw},
] as const satisfies readonly {mark: WordMark; key: string; icon: unknown}[];

export function WordSheet({word, search, onClose}: {word: VocabularyEntry; search: string; onClose: () => void}) {
  const {t, i18n} = useTranslation();
  const locale = i18n.language as Locale;
  const progress = useProgress((state) => state.words[word.id]);
  const setMark = useProgress((state) => state.setMark);
  const dialog = useRef<HTMLDialogElement>(null);
  const relativeDay = useRelativeDay();
  const related = relatedWords(word);
  const reviewText = progress?.mark === 'learned' ? t('words.setAside')
    : isDue(progress, today()) ? t('words.dueNow')
    : progress?.dueOn ? t('words.nextReview', {when: relativeDay(progress.dueOn)})
    : null;
  const full = `${word.article} ${word.german}`;
  const text = word.translations[locale];

  // A native modal dialog brings focus handling and Escape with it.
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    const {overflow} = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      element?.close();
    };
  }, []);

  return (
    <dialog ref={dialog} aria-label={full}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === dialog.current) onClose(); }}
      className={`ms-auto me-0 mt-0 h-dvh max-h-none w-full max-w-xl overflow-x-hidden overflow-y-auto text-white backdrop:bg-ink/70 ${GENDER_BG[word.article]}`}>
      <div className="grid min-h-full content-start gap-7 px-6 py-5 md:px-10 md:py-8">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-3 text-lg font-semibold">
            <Shape name={word.article} className="size-9" />
            {t(`article.${word.article}.gender`)}
          </span>
          <button type="button" onClick={onClose} aria-label={t('words.close')} className="-me-2 grid size-12 place-items-center rounded-control hover:bg-white/15">
            <X className="size-7" aria-hidden="true" />
          </button>
        </div>

        <div>
          <h2><FitWord size={104}>{full}</FitWord></h2>
          <div className="flex flex-wrap items-center gap-x-6">
            <p className="text-2xl">{text.word}</p>
            <ListenButton text={full} />
          </div>
        </div>

        {word.plural && (
          <Section title={t('words.plural')}><p><German className="text-lg">die {word.plural}</German></p></Section>
        )}
        <Section title={t('words.example')}>
          <p>
            <German className="block text-xl font-semibold rtl:text-right">{word.example}</German>
            <span>{text.example}</span>
          </p>
          <ListenButton text={word.example} />
        </Section>
        <Section title={<Trans t={t} i18nKey="words.why" components={germanTags} values={{article: word.article}} />}>
          <p><PatternText word={word} part="why" /></p>
          {related.length > 0 && (
            <p className="mt-1">
              {t('words.samePattern')}:{' '}
              {related.map((other, index) => (
                <span key={other.id}>
                  {index > 0 && (locale === 'ar' ? '، ' : ', ')}
                  <Link to={`/words/${other.id}${search}`} preventScrollReset className="font-semibold underline underline-offset-4">
                    <German>{other.article} {other.german}</German>
                  </Link>
                </span>
              ))}
            </p>
          )}
        </Section>
        <Section title={t('words.yourWord')}>
          <p>{hasMet(progress) ? t('words.history', {correct: progress!.correct, wrong: progress!.wrong}) : t('words.historyEmpty')}</p>
          {reviewText && <p>{reviewText}</p>}
          {hasMet(progress) && progress!.mark !== 'learned' && <p>{t('words.step', {step: progress!.step, count: LAST_STEP})}</p>}
          <div className="mt-2 flex flex-wrap gap-3">
            {MARKS.map(({mark, key, icon: Icon}) => {
              const active = progress?.mark === mark;
              return (
                <button key={mark} type="button" aria-pressed={active} onClick={() => setMark(word.id, active ? null : mark)}
                  className={`btn ${active ? 'bg-sun text-ink' : 'btn-line'}`}>
                  <Icon className="size-5" aria-hidden="true" />
                  {t(key)}
                </button>
              );
            })}
          </div>
        </Section>
      </div>
    </dialog>
  );
}
