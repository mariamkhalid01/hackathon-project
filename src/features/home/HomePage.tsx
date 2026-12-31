import {InstallApp} from '@/features/install/InstallApp';
import {useInstallWay} from '@/store/pwa';
import {useCallback, useEffect, useMemo, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import {German} from '@/components/German';
import {GENDER_BG, GENDER_TEXT} from '@/components/genderStyles';
import {Shape} from '@/components/Shape';
import {RoomScene} from '@/features/room/RoomScene';
import {usePageTitle} from '@/hooks/usePageTitle';
import {GoalLine} from '@/components/GoalLine';
import {LevelLine} from '@/features/rewards/LevelLine';
import {today} from '@/lib/day';
import {dueWords} from '@/services/learning/stats';
import {allWords} from '@/services/vocabulary/vocabulary';
import {isSolved, useProgress} from '@/store/progress';
import {ARTICLES} from '@/types/vocabulary';

/** The lens shows one word of each gender by itself, then waits for the visitor. */
const TOUR = ['stuhl', 'katze', 'fahrrad', 'katze'];
const TOUR_STEP_MS = 2600;

export function HomePage() {
  const {t} = useTranslation();
  usePageTitle();
  const words = useProgress((state) => state.words);
  const [target, setTarget] = useState(TOUR[0]!);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (touched || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let step = 0;
    const timer = setInterval(() => {
      step += 1;
      const next = TOUR[step];
      if (next) setTarget(next);
      if (step >= TOUR.length - 1) clearInterval(timer);
    }, TOUR_STEP_MS);
    return () => clearInterval(timer);
  }, [touched]);

  const moveLens = useCallback((id: string) => {
    setTouched(true);
    setTarget(id);
  }, []);

  const solvedIds = useMemo(
    () => new Set(allWords().filter((word) => isSolved(words[word.id])).map((word) => word.id)),
    [words],
  );
  const way = useInstallWay();
  const review = dueWords(allWords(), words, today());

  return (
    <>
      <section className="flex min-h-[calc(100dvh-8rem)] flex-col justify-between gap-8 md:min-h-[calc(100dvh-5rem)]">
        <div className="page grid gap-x-16 gap-y-6 pt-4 md:pt-6 lg:grid-cols-[1.9fr_1fr] lg:items-end">
          <h1 className="headline lg:text-[clamp(3.4rem,5.5vw,5.75rem)]">{t('app.tagline')}</h1>
          <div className="grid max-w-md gap-6 lg:pb-3">
            <p className="text-lg md:text-xl">{t('home.lede')}</p>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-2">
              <Link to="/explore" className="btn btn-ink">{t('home.start')}</Link>
              {review.length > 0
                ? <Link to="/practice/review" className="text-link">{t('home.reviewCount', {count: review.length})}</Link>
                : <Link to="/words" className="text-link">{t('home.browse')}</Link>}
            </div>
          </div>
        </div>
        <RoomScene mode="browse" reveal targetId={target} onTarget={moveLens} solvedIds={solvedIds}
          follow label={t('home.roomLabel')} />
      </section>

      <section aria-labelledby="progress-title" className="bg-paper">
        <div className="page grid gap-x-16 gap-y-8 py-14 md:grid-cols-[1.9fr_1fr] md:items-end md:py-20">
          <div>
            <h2 id="progress-title" className="title">{t('home.progressTitle')}</h2>
            {solvedIds.size === 0 && <p className="mt-3 text-ink-soft">{t('home.progressEmpty')}</p>}
          </div>
          <div className="grid gap-6">
            <LevelLine />
            <GoalLine />
          </div>
        </div>
        <ul className="grid md:grid-cols-3">
          {ARTICLES.map((article) => {
            const all = allWords().filter((word) => word.article === article);
            const known = all.filter((word) => solvedIds.has(word.id));
            return (
              <li key={article} className={`text-white ${GENDER_BG[article]}`}>
                <Link to={`/words?article=${article}`} className="group grid h-full content-start gap-5 px-[clamp(1.25rem,4vw,4rem)] py-10 -outline-offset-8">
                  <span className="flex items-center gap-4">
                    <Shape name={article} className="size-14 transition-transform duration-200 group-hover:scale-110" />
                    <German className="font-display text-6xl leading-none font-[800]">{article}</German>
                  </span>
                  <span className="text-lg">{t(`article.${article}.rule`)}</span>
                  <span className="block">
                    <span aria-hidden="true" className="mb-2 block h-3 bg-white/30">
                      <span className="block h-full bg-white" style={{width: `${(known.length / all.length) * 100}%`}} />
                    </span>
                    {t('home.known', {known: known.length, count: all.length})}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        {review.length > 0 && (
          <div className="page py-14 md:py-20">
            <h2 className="title">{t('home.reviewTitle')}</h2>
            <p className="mt-3 text-ink-soft">{t('home.reviewBody')}</p>
            <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
              {review.slice(0, 6).map((word) => (
                <li key={word.id}>
                  <Link to={`/words/${word.id}`} className={`flex min-h-11 items-center font-display text-2xl font-[760] underline-offset-4 hover:underline md:text-3xl ${GENDER_TEXT[word.article]}`}>
                    <German>{word.article} {word.german}</German>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/practice/review" className="btn btn-ink mt-6">{t('home.reviewAll')}</Link>
          </div>
        )}
        {(way === 'prompt' || way === 'ios') && (
          <div className="page grid gap-x-16 gap-y-6 border-t-2 border-ink py-14 md:grid-cols-[1.9fr_1fr] md:items-center">
            <div>
              <h2 className="title">{t('install.title')}</h2>
              <p className="mt-3 max-w-[60ch] text-ink-soft">{t('install.body')}</p>
            </div>
            <div><InstallApp /></div>
          </div>
        )}
      </section>
    </>
  );
}
