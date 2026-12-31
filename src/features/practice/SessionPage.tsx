import {useCallback, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import {QuestionPanel} from '@/features/explore/QuestionPanel';
import {usePageTitle} from '@/hooks/usePageTitle';
import {today} from '@/lib/day';
import {buildSession, type SessionKind} from '@/services/learning/session';
import {allWords, getWord} from '@/services/vocabulary/vocabulary';
import {useProgress} from '@/store/progress';
import {Flashcard} from './Flashcard';
import {advance, answerCurrent, startSession} from './sessionQueue';
import {SessionSummary} from './SessionSummary';

const TITLE_KEYS = {
  review: 'home.reviewTitle',
  articles: 'practice.articlesTitle',
  cards: 'practice.cardsTitle',
} as const satisfies Record<SessionKind, string>;

/** Give it a `key` per kind: the words are chosen once, when the session starts. */
export function SessionPage({kind}: {kind: SessionKind}) {
  const {t} = useTranslation();
  usePageTitle(t(TITLE_KEYS[kind]));
  const [session, setSession] = useState(() =>
    startSession(buildSession(kind, allWords().map((word) => word.id), useProgress.getState().words, today())));

  const answered = useCallback((correct: boolean) => setSession((current) => answerCurrent(current, correct)), []);
  const next = useCallback(() => setSession(advance), []);
  const rated = useCallback((knew: boolean) => setSession((current) => advance(answerCurrent(current, knew))), []);

  if (session.first.length === 0) {
    return (
      <div className="page grid grow content-center justify-items-start gap-5 py-12">
        <h1 className="headline">{t('practice.emptyTitle')}</h1>
        <p className="text-xl">{t('practice.emptyBody')}</p>
        <Link to="/practice" className="btn btn-ink">{t('practice.finish')}</Link>
      </div>
    );
  }

  const item = session.items[session.position];
  const word = getWord(item?.wordId);
  if (!item || !word) {
    return <SessionSummary session={session} onRetry={() => setSession(startSession(session.missed, true))} />;
  }

  const {first, position} = session;
  return (
    <div className="flex grow flex-col">
      <h1 className="sr-only">{t(TITLE_KEYS[kind])}</h1>
      <div className="page flex items-center gap-5">
        <div aria-hidden="true" className="flex h-3 grow gap-1">
          {session.items.map((_, index) => (
            <span key={index} className={`grow ${index < position ? 'bg-ink' : index === position ? 'bg-sun-deep' : 'bg-line'}`} />
          ))}
        </div>
        <p className="font-semibold tabular-nums">
          {item.repeat ? t('practice.repeats') : t('practice.position', {current: position + 1, count: first.length})}
        </p>
        <Link to="/practice" className="text-link">{t('practice.quit')}</Link>
      </div>
      {kind === 'cards'
        ? <Flashcard key={position} word={word} onRated={rated} />
        : <QuestionPanel key={position} word={word} layout="stage" repeat={item.repeat || session.retry}
            onAnswered={answered} onNext={next} nextLabel={position < session.items.length - 1 ? t('practice.next') : t('practice.result')} />}
    </div>
  );
}
