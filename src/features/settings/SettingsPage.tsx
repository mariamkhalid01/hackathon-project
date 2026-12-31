import {useState, type ReactNode} from 'react';
import {useTranslation} from 'react-i18next';
import {config} from '@/config/app';
import {InstallApp} from '@/features/install/InstallApp';
import {OfflineCamera} from '@/features/install/OfflineCamera';
import {usePageTitle} from '@/hooks/usePageTitle';
import {LOCALE_INFO} from '@/i18n';
import {canSaveModel} from '@/services/pwa/cameraModel';
import {useProgress} from '@/store/progress';
import {useSettings} from '@/store/settings';
import {LOCALES} from '@/types/vocabulary';

function Row({title, children, body}: {title: string; body?: string; children?: ReactNode}) {
  return (
    <section className="grid gap-x-16 gap-y-4 border-t-2 border-ink py-8 md:grid-cols-[1fr_1.3fr]">
      <h2 className="text-2xl">{title}</h2>
      <div className="grid justify-items-start gap-4">
        {body && <p className="max-w-[60ch]">{body}</p>}
        {children}
      </div>
    </section>
  );
}

export function SettingsPage() {
  const {t} = useTranslation();
  usePageTitle(t('settings.title'));
  const {locale, setLocale, timedQuestions, setTimedQuestions, dailyGoal, setDailyGoal} = useSettings();
  const reset = useProgress((state) => state.reset);
  const [resetStep, setResetStep] = useState<'idle' | 'confirm' | 'done'>('idle');
  const {scoring, question, rewards} = config;

  return (
    <div className="page pt-6 pb-20 md:pt-10">
      <h1 className="headline mb-10">{t('settings.title')}</h1>

      <Row title={t('settings.language')} body={t('settings.languageBody')}>
        <fieldset className="flex flex-wrap gap-3">
          <legend className="sr-only">{t('settings.language')}</legend>
          {LOCALES.map((value) => (
            <label key={value} lang={value} className="btn btn-line has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink">
              <input type="radio" name="locale" value={value} checked={locale === value} onChange={() => setLocale(value)} className="sr-only" />
              {LOCALE_INFO[value].name}
            </label>
          ))}
        </fieldset>
      </Row>

      <Row title={t('settings.timed')} body={t('settings.timedBody', {count: question.seconds})}>
        <button type="button" role="switch" aria-checked={timedQuestions} aria-label={t('settings.timed')}
          onClick={() => setTimedQuestions(!timedQuestions)}
          className={`flex h-11 w-20 items-center rounded-control p-1.5 ring-2 ring-ink transition-colors ${timedQuestions ? 'justify-end bg-ink' : 'justify-start bg-white'}`}>
          <span className={`size-8 rounded-[0.3rem] ${timedQuestions ? 'bg-sun' : 'bg-ink'}`} />
        </button>
      </Row>

      <Row title={t('settings.goal')} body={t('settings.goalBody')}>
        <fieldset className="flex flex-wrap gap-3">
          <legend className="sr-only">{t('settings.goal')}</legend>
          {config.practice.dailyGoals.map((value) => (
            <label key={value} className="btn btn-line has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink">
              <input type="radio" name="goal" value={value} checked={dailyGoal === value} onChange={() => setDailyGoal(value)} className="sr-only" />
              {t('settings.goalOption', {count: value})}
            </label>
          ))}
        </fieldset>
      </Row>

      <Row title={t('install.title')} body={t('install.body')}><InstallApp /></Row>

      {canSaveModel() && <Row title={t('offline.title')} body={t('offline.body')}><OfflineCamera /></Row>}

      <Row title={t('settings.reviewTitle')} body={t('settings.reviewBody', {days: config.review.stepDays.join(', ')})} />

      <Row title={t('settings.pointsTitle')}>
        <ul className="grid gap-1.5">
          <li>{t('settings.pointsCorrect', {count: scoring.correct})}</li>
          <li>{t('settings.pointsHint', {count: scoring.withHint})}</li>
          <li>{t('settings.pointsRun', {count: scoring.runForDouble})}</li>
          <li>{t('settings.pointsChallenge', {points: rewards.challengePoints})}</li>
          <li>{t('settings.pointsLevel', {points: rewards.levelStep})}</li>
        </ul>
      </Row>

      <Row title={t('settings.dataTitle')} body={t('settings.dataBody')}>
        {resetStep === 'confirm' ? (
          <div className="grid gap-4">
            <p className="max-w-[60ch] font-bold">{t('settings.resetConfirm')}</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" autoFocus className="btn btn-line" onClick={() => setResetStep('idle')}>{t('settings.resetNo')}</button>
              <button type="button" className="btn btn-ink" onClick={() => { reset(); setResetStep('done'); }}>{t('settings.resetYes')}</button>
            </div>
          </div>
        ) : (
          <button type="button" className="btn btn-line" onClick={() => setResetStep('confirm')}>{t('settings.reset')}</button>
        )}
        <p role="status">{resetStep === 'done' && t('settings.resetDone')}</p>
      </Row>
    </div>
  );
}
