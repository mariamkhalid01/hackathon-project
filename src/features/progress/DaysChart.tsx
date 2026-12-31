import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {toDate, type Day} from '@/lib/day';

interface DaysChartProps {
  days: readonly {day: Day; answers: number}[];
  goal: number;
}

/** Answers per day with the goal as a line. Every bar is a button that names its day and value. */
export function DaysChart({days, goal}: DaysChartProps) {
  const {t, i18n} = useTranslation();
  const [active, setActive] = useState<number | null>(null);
  const locale = `${i18n.language}-u-nu-latn`;
  const full = new Intl.DateTimeFormat(locale, {weekday: 'long', day: 'numeric', month: 'long'});
  const top = Math.max(goal * 1.25, ...days.map((d) => d.answers));
  const shown = days[active ?? days.length - 1]!;

  return (
    <figure>
      {/* Reads out the hovered, focused or tapped day; today otherwise. */}
      <figcaption className="mb-6 flex flex-wrap items-baseline gap-x-4">
        <span className="font-display text-4xl font-[780]">{t('progress.answers', {count: shown.answers})}</span>
        <span>{full.format(toDate(shown.day))}</span>
        <span className="ms-auto flex items-center gap-2">
          <span aria-hidden="true" className="w-7 border-t-2 border-dashed border-ink-soft" />
          {t('progress.goalLine', {count: goal})}
        </span>
      </figcaption>
      <div className="relative h-52 border-b-2 border-ink" onPointerLeave={() => setActive(null)}>
        <div className="absolute inset-x-0 border-t-2 border-dashed border-ink-soft" style={{bottom: `${(goal / top) * 100}%`}} />
        <div role="group" aria-label={t('progress.daysLabel', {count: days.length})} className="relative flex h-full items-end">
          {days.map(({day, answers}, index) => (
            <button key={day} type="button" aria-label={`${full.format(toDate(day))}: ${t('progress.answers', {count: answers})}`}
              onPointerEnter={() => setActive(index)} onFocus={() => setActive(index)} onBlur={() => setActive(null)}
              onClick={() => setActive(index)}
              className="flex h-full flex-1 cursor-default items-end justify-center -outline-offset-2">
              <span className={`w-3/5 max-w-7 rounded-t-[4px] ${index === (active ?? days.length - 1) ? 'bg-ink' : 'bg-ink/45'}`}
                style={{height: `${(answers / top) * 100}%`}} />
            </button>
          ))}
        </div>
      </div>
      <div aria-hidden="true" className="flex pt-2 text-center text-xs text-ink-soft sm:text-sm">
        {days.map(({day}) => (
          <span key={day} className="min-w-0 flex-1 tabular-nums">{toDate(day).getDate()}</span>
        ))}
      </div>
    </figure>
  );
}
