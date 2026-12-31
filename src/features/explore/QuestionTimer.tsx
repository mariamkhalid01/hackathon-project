import {useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {config} from '@/config/app';

/** Counts whole seconds and waits while the tab is in the background. */
export function QuestionTimer({onExpire}: {onExpire: () => void}) {
  const {t} = useTranslation();
  const total = config.question.seconds;
  const [left, setLeft] = useState<number>(total);
  const expire = useRef(onExpire);
  useEffect(() => {
    expire.current = onExpire;
  });

  useEffect(() => {
    if (left === 0) {
      expire.current();
      return;
    }
    const timer = setInterval(() => {
      if (!document.hidden) setLeft((seconds) => seconds - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [left]);

  return (
    <div className="grid gap-1.5">
      <div aria-hidden="true" className="h-2 bg-ink/15">
        <div className="h-full bg-ink transition-[width] duration-1000 ease-linear" style={{width: `${(left / total) * 100}%`}} />
      </div>
      <p role="timer" className="text-sm tabular-nums">{t('question.timeLeft', {count: left})}</p>
    </div>
  );
}
