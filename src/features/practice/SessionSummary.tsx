import {useEffect, useRef} from 'react';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import {German} from '@/components/German';
import {GENDER_TEXT} from '@/components/genderStyles';
import {GoalLine} from '@/components/GoalLine';
import {LevelLens} from '@/features/rewards/LevelLens';
import {Stamp} from '@/features/rewards/Stamp';
import {levelFor} from '@/services/rewards/level';
import {useProgress, type ProgressData} from '@/store/progress';
import {Shape} from '@/components/Shape';
import {wordsById} from '@/services/vocabulary/vocabulary';
import type {Locale} from '@/types/vocabulary';
import type {Session} from './sessionQueue';

/** What the session added. Levels and stamps appear only when there is a new one. */
function Gains({before}: {before: ProgressData}) {
  const {t} = useTranslation();
  const {points, stamps, challengesDone} = useProgress();
  const level = levelFor(points).level;
  const levelUp = level > levelFor(before.points).level;
  const newStamps = stamps.filter((id) => !before.stamps.includes(id));
  return (
    <>
      {points > before.points && (
        <p className="text-xl font-bold">
          {t('question.pointsEarned', {count: points - before.points})}
          {challengesDone > before.challengesDone && <>. {t('rewards.challengeDoneShort')}</>}
        </p>
      )}
      {(levelUp || newStamps.length > 0) && (
        <ul className="flex flex-wrap items-end gap-x-8 gap-y-5">
          {levelUp && (
            <li className="grid justify-items-center gap-2 text-center">
              <LevelLens points={points} className="size-32 text-5xl" />
              <span className="font-bold">{t('rewards.newLevel', {level})}</span>
            </li>
          )}
          {newStamps.map((id) => (
            <li key={id} className="grid max-w-36 justify-items-center gap-2 text-center">
              <Stamp id={id} earned className="w-28" />
              <span className="font-bold">{t('rewards.newStamp', {name: t(`stamps.${id}.name`)})}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function SessionSummary({session, before, onRetry}: {session: Session; before: ProgressData; onRetry: () => void}) {
  const {t, i18n} = useTranslation();
  const locale = i18n.language as Locale;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({preventScroll: true});
    window.scrollTo(0, 0);
  }, []);

  const total = session.first.length;
  const missed = wordsById(session.missed);
  return (
    <div className="page grid grow content-center gap-x-16 gap-y-12 py-10 lg:grid-cols-[1.4fr_1fr]">
      <div className="grid content-start justify-items-start gap-6">
        <h1 ref={heading} tabIndex={-1} className="headline max-w-[12ch]">
          {missed.length === 0 ? t('practice.doneAll', {count: total}) : t('practice.doneTitle', {correct: total - missed.length, count: total})}
        </h1>
        <p className="max-w-[44ch] text-xl">{t('practice.doneBody')}</p>
        <Gains before={before} />
        <div className="flex flex-wrap items-center gap-x-7 gap-y-2">
          <Link to="/practice" className="btn btn-ink">{t('practice.finish')}</Link>
          {missed.length > 0 && <button type="button" className="text-link" onClick={onRetry}>{t('practice.again')}</button>}
        </div>
        <GoalLine className="mt-4 w-full max-w-md" />
      </div>
      {missed.length > 0 && (
        <section>
          <h2 className="border-b-4 border-ink pb-3 text-2xl">{t('practice.missed')}</h2>
          <ul>
            {missed.map((word) => (
              <li key={word.id} className="border-b border-line">
                <Link to={`/words/${word.id}`} className="group flex items-center gap-3 py-2.5">
                  <Shape name={word.article} className={`size-6 shrink-0 ${GENDER_TEXT[word.article]}`} />
                  <German className={`font-display text-2xl leading-snug font-[720] [font-stretch:80%] group-hover:underline ${GENDER_TEXT[word.article]}`}>
                    {word.article} {word.german}
                  </German>
                  <span className="ms-auto text-end text-ink-soft">{word.translations[locale].word}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
