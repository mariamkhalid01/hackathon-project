import {useTranslation} from 'react-i18next';
import {useProgress} from '@/store/progress';

/** Hidden until there is something to show. */
export function ScoreLine({className = ''}: {className?: string}) {
  const {t} = useTranslation();
  const points = useProgress((state) => state.points);
  const run = useProgress((state) => state.run);
  if (points === 0 && run === 0) return null;
  return (
    <p className={`flex gap-4 font-semibold tabular-nums ${className}`}>
      <span>{t('explore.points', {count: points})}</span>
      {run > 1 && <span>{t('explore.run', {count: run})}</span>}
    </p>
  );
}
