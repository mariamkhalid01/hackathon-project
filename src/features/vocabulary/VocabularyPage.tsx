import {Check, RotateCcw, Search, X} from 'lucide-react';
import {useMemo} from 'react';
import {useTranslation} from 'react-i18next';
import {Link, useNavigate, useParams, useSearchParams} from 'react-router';
import {German} from '@/components/German';
import {GENDER_TEXT} from '@/components/genderStyles';
import {Shape} from '@/components/Shape';
import {usePageTitle} from '@/hooks/usePageTitle';
import {allWords, getWord, matchesQuery} from '@/services/vocabulary/vocabulary';
import {today} from '@/lib/day';
import {hasMet, isDue, useProgress, type WordMark, type WordProgress} from '@/store/progress';
import {ARTICLES, type Article, type Locale} from '@/types/vocabulary';
import {WordSheet} from './WordSheet';

const STATUSES = ['all', 'met', 'review', 'learned'] as const;
type Status = (typeof STATUSES)[number];

const EMPTY_KEY: Record<Status, string> = {
  all: 'words.emptyFiltered',
  met: 'words.emptyMet',
  review: 'words.emptyReview',
  learned: 'words.emptyLearned',
};

function hasStatus(progress: WordProgress | undefined, status: Status): boolean {
  if (status === 'all') return true;
  if (status === 'met') return hasMet(progress);
  return status === 'review' ? isDue(progress, today()) : progress?.mark === status;
}

function MarkIcon({mark}: {mark: WordMark}) {
  const {t} = useTranslation();
  const Icon = mark === 'learned' ? Check : RotateCcw;
  return (
    <span className="inline-flex text-ink">
      <Icon className="size-4.5" strokeWidth={3} aria-hidden="true" />
      <span className="sr-only">{t(`words.status.${mark}`)}</span>
    </span>
  );
}

/** Words stand in three columns, so a word's place on the page repeats its gender. */
export function VocabularyPage() {
  const {t, i18n} = useTranslation();
  const locale = i18n.language as Locale;
  usePageTitle(t('words.title'));
  const {wordId} = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const progress = useProgress((state) => state.words);

  // Filters live in the URL, so they survive opening a word and can be linked to.
  const query = params.get('q') ?? '';
  const articleFilter = ARTICLES.find((a) => a === params.get('article')) ?? null;
  const status = STATUSES.find((s) => s === params.get('show')) ?? 'all';
  const search = params.size > 0 ? `?${params}` : '';

  const setFilter = (key: 'q' | 'article' | 'show', value: string | null) => {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, {replace: true, preventScrollReset: true});
  };

  const visible = useMemo(
    () => allWords().filter((word) =>
      (!articleFilter || word.article === articleFilter) &&
      hasStatus(progress[word.id], status) &&
      matchesQuery(word, query)),
    [articleFilter, status, query, progress],
  );
  const columns: readonly Article[] = articleFilter ? [articleFilter] : ARTICLES;
  const openWord = getWord(wordId);

  return (
    <div className="page grow pt-6 pb-20 md:pt-10">
      <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[auto_1fr] lg:items-end">
        <h1 className="headline">{t('words.title')}</h1>
        <div className="relative flex items-center border-b-4 border-ink focus-within:border-b-[6px]">
          <Search className="size-6 shrink-0" aria-hidden="true" />
          <input type="search" value={query} maxLength={60} onChange={(e) => setFilter('q', e.target.value)}
            aria-label={t('words.search')} placeholder={t('words.search')}
            className="h-14 min-w-0 grow bg-transparent px-3 text-xl outline-none placeholder:text-ink-soft [&::-webkit-search-cancel-button]:hidden" />
          {query && (
            <button type="button" onClick={() => setFilter('q', null)} aria-label={t('words.clearSearch')} className="grid size-11 place-items-center">
              <X aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-3">
        <div role="group" aria-label={t('words.statusFilter')} className="flex flex-wrap gap-x-6">
          {STATUSES.map((value) => (
            <button key={value} type="button" aria-pressed={status === value}
              onClick={() => setFilter('show', value === 'all' ? null : value)}
              className="min-h-11 font-semibold decoration-[3px] underline-offset-8 hover:underline aria-pressed:underline">
              {t(`words.status.${value}`)}
            </button>
          ))}
        </div>
        <div role="group" aria-label={t('words.articleFilter')} dir="ltr" className="flex gap-2">
          {ARTICLES.map((article) => {
            const active = articleFilter === article;
            return (
              <button key={article} type="button" aria-pressed={active} lang="de"
                onClick={() => setFilter('article', active ? null : article)}
                className={`flex min-h-11 items-center gap-2 rounded-control px-3 font-bold ${active ? 'bg-ink text-white' : `hover:bg-line ${GENDER_TEXT[article]}`}`}>
                <Shape name={article} className="size-6" />
                {article}
              </button>
            );
          })}
        </div>
      </div>

      <p role="status" className="sr-only">{t('words.count', {count: visible.length})}</p>

      {visible.length === 0 ? (
        <div className="grid justify-items-start gap-4 py-20">
          <p className="max-w-[44ch] text-xl">
            {query ? t('words.emptySearch', {query}) : articleFilter && status !== 'all' ? t('words.emptyFiltered') : t(EMPTY_KEY[status])}
          </p>
          <button type="button" className="btn btn-ink" onClick={() => setParams({}, {replace: true})}>{t('words.resetFilters')}</button>
        </div>
      ) : (
        <div className={`mt-8 grid gap-x-12 gap-y-12 ${articleFilter ? '' : 'md:grid-cols-3'}`}>
          {columns.map((article) => {
            const words = visible.filter((word) => word.article === article);
            return (
              <section key={article} aria-labelledby={`column-${article}`}>
                <h2 id={`column-${article}`} className={`sticky top-0 z-10 flex items-center gap-3 border-b-4 border-current bg-paper py-3 ${GENDER_TEXT[article]}`}>
                  <Shape name={article} className="size-9" />
                  <German className="text-5xl">{article}</German>
                  <span className="ms-auto font-sans text-base font-semibold text-ink [font-stretch:100%]">{t('words.count', {count: words.length})}</span>
                </h2>
                <ul className={articleFilter ? 'gap-x-12 md:columns-3' : ''}>
                  {words.map((word) => {
                    const mark = isDue(progress[word.id], today()) ? 'review' : progress[word.id]?.mark;
                    return (
                      <li key={word.id} className="break-inside-avoid border-b border-line">
                        <Link to={`/words/${word.id}${search}`} preventScrollReset
                          className="group flex items-baseline justify-between gap-4 py-2.5 -outline-offset-2">
                          <span className="flex min-w-0 items-baseline gap-2">
                            <German className={`font-display text-2xl leading-snug font-[720] underline-offset-4 [font-stretch:80%] group-hover:underline ${GENDER_TEXT[article]}`}>
                              {word.german}
                            </German>
                            {mark && <MarkIcon mark={mark} />}
                          </span>
                          <span className="text-end text-ink-soft">{word.translations[locale].word}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {wordId && !openWord && <p role="alert" className="mt-8 text-lg">{t('words.notFound')}</p>}
      {openWord && <WordSheet key={openWord.id} word={openWord} search={search} onClose={() => navigate(`/words${search}`, {preventScrollReset: true})} />}
    </div>
  );
}
