import {useCallback} from 'react';
import {useTranslation} from 'react-i18next';
import {daysBetween, today, type Day} from '@/lib/day';

/** "tomorrow", "in 3 days". Worded in the locale files, because browsers only know formal Arabic. */
export function useRelativeDay(): (day: Day) => string {
  const {t} = useTranslation();
  return useCallback((day) => {
    const days = daysBetween(today(), day);
    if (days <= 0) return t('day.today');
    return days === 1 ? t('day.tomorrow') : t('day.in', {count: days});
  }, [t]);
}
