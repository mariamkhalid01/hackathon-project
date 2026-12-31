import {useTranslation} from 'react-i18next';
import type {AnswerOutcome} from '@/store/progress';

/** Rare news right after an answer: a finished challenge, a new level, a new stamp. */
export function OutcomeLines({outcome: {bonus, newLevel, newStamps}}: {outcome: AnswerOutcome}) {
  const {t} = useTranslation();
  const lines = [
    bonus > 0 && t('rewards.challengeDone', {points: bonus}),
    newLevel !== null && t('rewards.newLevel', {level: newLevel}),
    ...newStamps.map((id) => t('rewards.newStamp', {name: t(`stamps.${id}.name`)})),
  ].filter((line) => typeof line === 'string');
  if (lines.length === 0) return null;
  return (
    <ul className="mt-3 grid justify-items-start gap-1.5">
      {lines.map((line) => <li key={line} className="bg-sun px-3 py-1 font-bold text-ink">{line}</li>)}
    </ul>
  );
}
