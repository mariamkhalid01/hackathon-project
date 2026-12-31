import {useTranslation} from 'react-i18next';
import {today} from '@/lib/day';
import {useProgress} from '@/store/progress';
import {useSettings} from '@/store/settings';

/** Today's answers against the goal. Drawn in the text colour, so it fits any background. */
export function GoalLine({className = ''}: {className?: string}) {
  const {t} = useTranslation();
  const goal = useSettings((state) => state.dailyGoal);
  const done = useProgress((state) => state.days[today()] ?? 0);
  return (
    <div className={`grid gap-2 ${className}`}>
      <div aria-hidden="true" className="h-3 bg-[color-mix(in_srgb,currentColor_20%,transparent)]">
        <div className="h-full bg-current transition-[width] duration-500" style={{width: `${Math.min(done / goal, 1) * 100}%`}} />
      </div>
      <p className="font-semibold tabular-nums">
        {done >= goal ? t('goal.met', {done}) : t('goal.progress', {done, count: goal})}
      </p>
    </div>
  );
}
