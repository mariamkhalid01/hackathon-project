import {useCallback, useMemo, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import {ROOM_WORD_IDS} from '@/data/room';
import {QuestionPanel} from '@/features/explore/QuestionPanel';
import {ScoreLine} from '@/features/explore/ScoreLine';
import {usePageTitle} from '@/hooks/usePageTitle';
import {getWord} from '@/services/vocabulary/vocabulary';
import {isSolved, useProgress} from '@/store/progress';
import {RoomScene} from './RoomScene';

/** Exploration without a camera. */
export function RoomPage() {
  const {t} = useTranslation();
  usePageTitle(t('room.title'));
  const progress = useProgress((state) => state.words);
  const [question, setQuestion] = useState<{wordId: string; answered: boolean; key: number} | null>(null);

  const solvedIds = useMemo(
    () => new Set(ROOM_WORD_IDS.filter((id) => isSolved(progress[id]))),
    [progress],
  );
  const pick = useCallback((wordId: string) => {
    // Ignored while a question is open, so an answer cannot be skipped by accident.
    setQuestion((current) => (current && !current.answered ? current : {wordId, answered: false, key: Date.now()}));
  }, []);
  const word = getWord(question?.wordId);
  const complete = solvedIds.size === ROOM_WORD_IDS.length;

  return (
    <div className="flex grow flex-col justify-end md:flex-col-reverse">
      <RoomScene mode="select" targetId={question?.wordId ?? null} reveal={question?.answered ?? false}
        solvedIds={solvedIds} onTarget={pick} label={t('room.title')} follow />
      <div className="flex grow flex-col bg-white md:bg-transparent">
        {word && question ? (
          <QuestionPanel key={question.key} word={word}
            onAnswered={() => setQuestion((current) => current && {...current, answered: true})}
            onNext={() => setQuestion(null)} />
        ) : (
          <div className="page grid gap-5 py-8 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <h1 className="headline">{complete ? t('room.complete') : t('room.prompt')}</h1>
              <p className="mt-3 text-lg">{complete ? t('room.completeBody') : t('room.promptBody')}</p>
            </div>
            <div className="grid gap-1 md:justify-items-end">
              <p className="font-bold">{t('room.solved', {known: solvedIds.size, count: ROOM_WORD_IDS.length})}</p>
              <ScoreLine />
              <Link to="/explore" className="text-link">{t('room.leave')}</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
