import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import {GoalLine} from '@/components/GoalLine';
import {Shape} from '@/components/Shape';
import {ChallengePanel} from '@/features/rewards/ChallengePanel';
import {usePageTitle} from '@/hooks/usePageTitle';
import {useRelativeDay} from '@/hooks/useRelativeDay';
import {today} from '@/lib/day';
import {dueWords, nextReview} from '@/services/learning/stats';
import {allWords} from '@/services/vocabulary/vocabulary';
import {useProgress} from '@/store/progress';

export function PracticePage() {
  const {t} = useTranslation();
  usePageTitle(t('practice.title'));
  const words = useProgress((state) => state.words);
  const relativeDay = useRelativeDay();
  const due = dueWords(allWords(), words, today()).length;
  const upcoming = nextReview(words, today());

  return (
    <div className="flex grow flex-col">
      <h1 className="sr-only">{t('practice.title')}</h1>
      <section className="page grid grow content-center gap-x-16 gap-y-10 py-10 md:grid-cols-[1.9fr_1fr] md:items-end">
        <div className="grid justify-items-start gap-6">
          <h2 className="headline max-w-[14ch]">{due > 0 ? t('practice.due', {count: due}) : t('practice.nothingDue')}</h2>
          <p className="max-w-[44ch] text-xl">
            {due > 0 ? t('practice.dueBody')
              : upcoming ? t('practice.nextReview', {count: upcoming.count, when: relativeDay(upcoming.day)})
              : t('practice.noWords')}
          </p>
          {due > 0 && <Link to="/practice/review" className="btn btn-ink">{t('practice.startReview')}</Link>}
        </div>
        <div className="grid gap-3 md:pb-2">
          <h2 className="text-2xl">{t('goal.title')}</h2>
          <GoalLine />
        </div>
      </section>
      <div className="grid lg:grid-cols-3">
        <ChallengePanel className="bg-white px-[clamp(1.25rem,4vw,4rem)] py-10" />
        <section className="grid content-between justify-items-start gap-8 bg-ink px-[clamp(1.25rem,4vw,4rem)] py-10 text-white">
          <div className="grid gap-3">
            <span aria-hidden="true" className="mb-2 flex gap-2 text-sun">
              <Shape name="der" className="size-12" />
              <Shape name="die" className="size-12" />
              <Shape name="das" className="size-12" />
            </span>
            <h2 className="title">{t('practice.articlesTitle')}</h2>
            <p className="max-w-[44ch] text-lg">{t('practice.articlesBody')}</p>
          </div>
          <Link to="/practice/articles" className="btn btn-sun">{t('practice.startArticles')}</Link>
        </section>
        <section className="grid content-between justify-items-start gap-8 bg-sun px-[clamp(1.25rem,4vw,4rem)] py-10">
          <div className="grid gap-3">
            {/* A card, half turned. */}
            <span aria-hidden="true" className="mb-2 flex h-12">
              <span className="h-12 w-9 -skew-y-6 border-4 border-ink bg-white" />
              <span className="h-12 w-9 skew-y-6 border-4 border-s-0 border-ink bg-ink" />
            </span>
            <h2 className="title">{t('practice.cardsTitle')}</h2>
            <p className="max-w-[44ch] text-lg">{t('practice.cardsBody')}</p>
          </div>
          <Link to="/practice/cards" className="btn btn-ink">{t('practice.startCards')}</Link>
        </section>
      </div>
    </div>
  );
}
