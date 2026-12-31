import type {ReactNode} from 'react';
import {Trans, useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import {German, germanTags} from '@/components/German';
import {GENDER_BG, GENDER_TEXT} from '@/components/genderStyles';
import {Shape} from '@/components/Shape';
import {usePageTitle} from '@/hooks/usePageTitle';
import {today} from '@/lib/day';
import {STEP_DAYS} from '@/services/learning/schedule';
import {accuracyByArticle, commonMixup, recentDays, wordsPerStep} from '@/services/learning/stats';
import {allWords} from '@/services/vocabulary/vocabulary';
import {useProgress} from '@/store/progress';
import {useSettings} from '@/store/settings';
import {LevelLine} from '@/features/rewards/LevelLine';
import {StampAlbum} from '@/features/rewards/StampAlbum';
import {rhythmFor} from '@/services/rewards/rhythm';
import {WeeksChart} from './WeeksChart';
import {DaysChart} from './DaysChart';

const DAYS_SHOWN = 14;

function Section({title, body, children}: {title: string; body?: string; children: ReactNode}) {
  return (
    <section className="grid gap-x-16 gap-y-6 border-t-2 border-ink py-10 lg:grid-cols-[1fr_1.7fr]">
      <div>
        <h2 className="text-2xl">{title}</h2>
        {body && <p className="mt-3 max-w-[44ch]">{body}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export function ProgressPage() {
  const {t, i18n} = useTranslation();
  usePageTitle(t('progress.title'));
  const {words, days, mixups} = useProgress();
  const goal = useSettings((state) => state.dailyGoal);
  const percent = new Intl.NumberFormat(`${i18n.language}-u-nu-latn`, {style: 'percent'});

  if (Object.keys(days).length === 0 && Object.values(words).every((word) => word.lastAnsweredAt === null)) {
    return (
      <div className="page grid grow content-center justify-items-start gap-6 py-12">
        <h1 className="headline">{t('progress.title')}</h1>
        <p className="max-w-[40ch] text-xl">{t('progress.empty')}</p>
        <Link to="/practice" className="btn btn-ink">{t('progress.emptyAction')}</Link>
      </div>
    );
  }

  const rhythm = rhythmFor(days, today());
  const mixup = commonMixup(mixups);
  const steps = wordsPerStep(words);
  const most = Math.max(1, ...steps);
  const learned = Object.values(words).filter((word) => word.mark === 'learned').length;

  return (
    <div className="page pt-6 pb-20 md:pt-10">
      <h1 className="headline mb-10">{t('progress.title')}</h1>

      <Section title={t('rewards.levelTitle')} body={t('rewards.levelBody')}>
        <LevelLine />
      </Section>

      <Section title={t('rewards.rhythmTitle')} body={t('rewards.rhythmBody')}>
        <p className="mb-6 flex flex-wrap items-baseline gap-x-4">
          <span className="font-display text-4xl font-[780]">{t('rewards.rhythmDays', {count: rhythm.days})}</span>
          {rhythm.best > rhythm.days && <span>{t('rewards.rhythmBest', {count: rhythm.best})}</span>}
        </p>
        <WeeksChart log={days} day={today()} goal={goal} />
      </Section>

      <Section title={t('rewards.stampsTitle')} body={t('rewards.stampsBody')}>
        <StampAlbum />
      </Section>

      <Section title={t('progress.daysTitle')}>
        <DaysChart days={recentDays(days, today(), DAYS_SHOWN)} goal={goal} />
      </Section>

      <Section title={t('progress.articlesTitle')} body={t('progress.articlesBody')}>
        <ul className="grid gap-6">
          {accuracyByArticle(allWords(), words).map(({article, correct, total}) => (
            <li key={article} className="grid grid-cols-[auto_1fr] items-center gap-x-5">
              <span className={`flex w-28 items-center gap-3 ${GENDER_TEXT[article]}`}>
                <Shape name={article} className="size-8" />
                <German className="font-display text-3xl font-[780]">{article}</German>
              </span>
              <div className="grid gap-1.5">
                <div aria-hidden="true" className="h-4 bg-line">
                  <div className={`h-full ${GENDER_BG[article]}`} style={{width: `${total ? (correct / total) * 100 : 0}%`}} />
                </div>
                <p className="tabular-nums">
                  {total ? t('progress.accuracy', {percent: percent.format(correct / total), correct, count: total}) : t('progress.noAnswers')}
                </p>
              </div>
            </li>
          ))}
        </ul>
        {mixup && (
          <p className="mt-8 bg-sun px-5 py-4 text-lg">
            <Trans t={t} i18nKey="progress.mixup" components={germanTags} values={{chosen: mixup.chosen, correct: mixup.correct}} />
          </p>
        )}
      </Section>

      <Section title={t('progress.stepsTitle')} body={t('progress.stepsBody')}>
        <ol className="grid gap-2.5">
          {steps.map((amount, step) => (
            <li key={step} className="grid grid-cols-[minmax(8.5rem,1fr)_2fr] items-center gap-4">
              <span>{step === 0 ? t('progress.step0') : t('progress.stepDays', {count: STEP_DAYS[step - 1]})}</span>
              <span className="flex items-center gap-3">
                <span aria-hidden="true" className="flex h-7 grow items-center">
                  <span className={`h-full rounded-e-[4px] bg-ink ${amount ? 'min-w-1' : ''}`} style={{width: `${(amount / most) * 100}%`}} />
                </span>
                <span className="w-24 shrink-0 tabular-nums">{t('words.count', {count: amount})}</span>
              </span>
            </li>
          ))}
        </ol>
        {learned > 0 && <p className="mt-6">{t('progress.learned', {count: learned})}</p>}
      </Section>
    </div>
  );
}
