import {useTranslation} from 'react-i18next';
import {levelFor} from '@/services/rewards/level';
import {useProgress} from '@/store/progress';
import {LevelLens} from './LevelLens';

export function LevelLine() {
  const {t} = useTranslation();
  const points = useProgress((state) => state.points);
  const {level, into, size} = levelFor(points);
  return (
    <div className="flex items-center gap-5">
      <LevelLens points={points} className="size-24 text-4xl" />
      <div>
        <p className="font-display text-2xl font-[780]" aria-hidden="true">{t('rewards.level', {level})}</p>
        <p className="tabular-nums">{t('explore.points', {count: points})}</p>
        <p className="tabular-nums">{t('rewards.toNext', {count: size - into, level: level + 1})}</p>
      </div>
    </div>
  );
}
