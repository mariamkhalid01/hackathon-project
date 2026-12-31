import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Shape} from '@/components/Shape';
import {addDays, toDate, type Day} from '@/lib/day';
import type {DayLog} from '@/store/progress';

const WEEKS = 12;

/** Twelve weeks, one column each, Monday first. The larger the lens, the closer that day came to the goal. */
export function WeeksChart({log, day, goal}: {log: DayLog; day: Day; goal: number}) {
  const {t, i18n} = useTranslation();
  const [active, setActive] = useState<Day | null>(null);
  const locale = `${i18n.language}-u-nu-latn`;
  const full = new Intl.DateTimeFormat(locale, {weekday: 'long', day: 'numeric', month: 'long'});
  const sinceMonday = (toDate(day).getDay() + 6) % 7;
  const start = addDays(day, -sinceMonday - (WEEKS - 1) * 7);
  const days = Array.from({length: WEEKS * 7}, (_, i) => addDays(start, i));
  const practised = days.filter((d) => d <= day && (log[d] ?? 0) > 0);
  const shown = active ?? day;

  return (
    <figure>
      <div role="img" aria-label={t('rewards.weeksLabel', {count: practised.length, weeks: WEEKS})}
        onPointerLeave={() => setActive(null)}
        className="grid w-full max-w-xl auto-cols-fr grid-flow-col grid-rows-7 gap-0.5">
        {days.map((d) => {
          const answers = log[d] ?? 0;
          // Area, not width, stands for the number of answers.
          const size = answers > 0 ? Math.max(0.35, Math.sqrt(Math.min(answers / goal, 1))) : 0;
          return (
            <span key={d} onPointerEnter={() => d <= day && setActive(d)} onPointerDown={() => d <= day && setActive(d)}
              className={`grid aspect-square min-w-0 place-items-center ${d === shown ? 'bg-sun' : ''}`}>
              {d > day ? null
                : size === 0 ? <span className="size-1 rounded-full bg-ink-soft/50" />
                : <span style={{width: `${size * 100}%`}}><Shape name="open" className="w-full" /></span>}
            </span>
          );
        })}
      </div>
      <figcaption className="mt-4">
        <span className="font-bold">{t('progress.answers', {count: log[shown] ?? 0})}</span>{i18n.language === 'ar' ? '، ' : ', '}{full.format(toDate(shown))}
      </figcaption>
      {practised.length > 0 && (
        <ul className="sr-only">
          {practised.map((d) => <li key={d}>{full.format(toDate(d))}: {t('progress.answers', {count: log[d]!})}</li>)}
        </ul>
      )}
    </figure>
  );
}
