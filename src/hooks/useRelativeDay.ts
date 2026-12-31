import {useCallback} from 'react';
import {useTranslation} from 'react-i18next';
import {daysBetween, today, type Day} from '@/lib/day';

/** "tomorrow", "in 3 days": worded by the browser, with Latin digits like the rest of the app. */
export function useRelativeDay(): (day: Day) => string {
  const {i18n} = useTranslation();
  const locale = i18n.language;
  return useCallback((day) => {
    const format = new Intl.RelativeTimeFormat(`${locale}-u-nu-latn`, {numeric: 'auto'});
    return format.format(daysBetween(today(), day), 'day');
  }, [locale]);
}
