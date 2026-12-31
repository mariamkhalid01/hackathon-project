import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import {config} from '@/config/app';
import {challengeTarget} from '@/services/rewards/challenge';
import {useChallenge} from './useChallenge';

/** Today's challenge, with one field per answer it needs. */
export function ChallengePanel({className = ''}: {className?: string}) {
  const {t} = useTranslation();
  const {id, count, done} = useChallenge();
  const target = challengeTarget(id);
  return (
    <section className={`grid content-between justify-items-start gap-8 ${className}`}>
      <div className="grid w-full gap-3">
        <div aria-hidden="true" className="mb-2 flex h-12 max-w-sm items-center gap-1.5">
          {Array.from({length: target}, (_, i) => (
            <span key={i} className={`h-8 max-w-8 grow border-3 border-ink ${i < count ? 'bg-ink' : ''}`} />
          ))}
        </div>
        <p className="font-bold">{t('rewards.challengeTitle')}</p>
        <h2 className="title">{t(`challenge.${id}`, {target})}</h2>
        <p className="max-w-[44ch] text-lg">
          {done ? t('rewards.challengeTomorrow')
            : <>{t('rewards.count', {value: count, target})}. {t('rewards.challengeBonus', {points: config.rewards.challengePoints})}</>}
        </p>
      </div>
      {!done && <Link to={id === 'cards' ? '/practice/cards' : '/practice/challenge'} className="btn btn-ink">{t('rewards.challengeStart')}</Link>}
    </section>
  );
}
