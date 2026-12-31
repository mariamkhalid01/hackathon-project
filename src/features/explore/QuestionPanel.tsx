import {useCallback, useEffect, useRef, useState} from 'react';
import {Trans, useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import {FitWord} from '@/components/FitWord';
import {German, germanTags} from '@/components/German';
import {ListenButton} from '@/components/ListenButton';
import {ShapeAnswers} from '@/components/ShapeAnswers';
import {ShapeReveal} from '@/components/ShapeReveal';
import {config} from '@/config/app';
import {useStageWordSize} from '@/hooks/useStageWordSize';
import {isAcceptedArticle} from '@/services/vocabulary/vocabulary';
import {OutcomeLines} from '@/features/rewards/OutcomeLines';
import {useProgress, type AnswerOutcome} from '@/store/progress';
import {useSettings} from '@/store/settings';
import type {Article, GenderPattern, Locale, VocabularyEntry} from '@/types/vocabulary';
import {PatternText} from './PatternText';
import {QuestionTimer} from './QuestionTimer';

const WITHOUT_HINT: readonly GenderPattern[] = ['endingEl', 'humanWord'];

interface Result {
  /** Null when the time ran out. */
  chosen: Article | null;
  correct: boolean;
  score: AnswerOutcome;
}

interface QuestionPanelProps {
  word: VocabularyEntry;
  onAnswered: (correct: boolean) => void;
  onNext: () => void;
  nextLabel?: string;
  /** `strip` sits next to a picture; `stage` has the page to itself. */
  layout?: 'strip' | 'stage';
  /** The word was missed earlier in this session, so its answer has just been shown. */
  repeat?: boolean;
  source?: 'camera';
}

/** One question from start to explanation. Remount it (via `key`) for the next one. */
export function QuestionPanel({word, onAnswered, onNext, nextLabel, layout = 'strip', repeat = false, source}: QuestionPanelProps) {
  const {t, i18n} = useTranslation();
  const stageSize = useStageWordSize();
  const stage = layout === 'stage';
  const locale = i18n.language as Locale;
  const timed = useSettings((state) => state.timedQuestions);
  const recordAnswer = useProgress((state) => state.recordAnswer);
  const [hintShown, setHintShown] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const done = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);

  const settle = useCallback((chosen: Article | null) => {
    if (done.current) return;
    done.current = true;
    const correct = chosen !== null && isAcceptedArticle(word, chosen);
    setResult({chosen, correct, score: recordAnswer(word.id, {correct, usedHint: hintShown, chosen, scored: !repeat, source})});
    onAnswered(correct);
  }, [word, hintShown, repeat, source, recordAnswer, onAnswered]);

  const answered = result !== null;
  useEffect(() => {
    heading.current?.focus({preventScroll: true});
    heading.current?.scrollIntoView({block: 'nearest'});
  }, [answered]);

  if (!result) {
    return (
      <section className={`page grid w-full gap-x-16 py-6 text-ink ${stage ? 'grow content-evenly gap-y-8' : 'gap-y-5 md:grid-cols-[1fr_auto] md:items-center md:py-8'}`}>
        <div className="min-w-0">
          <h2 ref={heading} tabIndex={-1} className="font-sans text-lg leading-snug font-bold [font-stretch:100%]">
            {t('question.prompt')}
          </h2>
          <div className={stage ? '' : 'max-w-2xl'}><FitWord size={stage ? stageSize : 96}>{word.german}</FitWord></div>
          <div className="flex flex-wrap items-center gap-x-7">
            <span className="text-xl">{word.translations[locale].word}</span>
            {/* Without the article: that is the question. */}
            <ListenButton text={word.german} />
            {!hintShown && !WITHOUT_HINT.includes(word.pattern) && (
              <button type="button" className="text-link" onClick={() => setHintShown(true)}>{t('question.hint')}</button>
            )}
          </div>
          {hintShown && (
            <div role="status" className="mt-2 max-w-[60ch]">
              <p><PatternText word={word} part="hint" /></p>
              <p className="text-sm">{t('question.hintCost', {count: config.scoring.withHint})}</p>
            </div>
          )}
        </div>
        <div className={`grid gap-4 ${stage ? 'justify-items-stretch sm:max-w-2xl' : ''}`}>
          <ShapeAnswers onAnswer={settle} large={stage} />
          {timed && <QuestionTimer onExpire={() => settle(null)} />}
          <p className="hidden text-sm pointer-fine:block">{t('question.keys')}</p>
        </div>
      </section>
    );
  }

  const {article, german} = word;
  const {chosen, correct, score} = result;
  const feedback = !chosen ? 'timeout'
    : !correct ? 'incorrect'
    : chosen === article ? 'correct' : 'alsoCorrect';
  const feedbackArticle = (value: Article) => value.toUpperCase();

  return (
    <ShapeReveal article={article} className="flex grow flex-col">
      <div className={`page grid gap-x-16 py-7 ${stage ? 'grow content-evenly gap-y-8' : 'gap-y-6 md:grid-cols-[1.1fr_1fr] md:items-start md:py-9'}`}>
        <div className="min-w-0">
          <h2 ref={heading} tabIndex={-1} className="font-sans text-xl leading-snug font-bold [font-stretch:100%]">
            <Trans t={t} i18nKey={`question.${feedback}`} components={germanTags}
              values={{
                german,
                article: feedbackArticle(article),
                chosen: chosen && feedbackArticle(chosen),
                gender: t(`article.${article}.gender`),
              }} />
          </h2>
          <div className={stage ? '' : 'max-w-2xl'}><FitWord size={stage ? stageSize : 88}>{`${article} ${german}`}</FitWord></div>
          <p className="mt-1 font-semibold">
            {!correct ? t('question.addedToReview')
              : repeat ? t('question.repeat')
              : t('question.pointsEarned', {count: score.points})}
            {score.doubled && <> {t('question.doubled', {count: config.scoring.runForDouble})}</>}
          </p>
          <OutcomeLines outcome={score} />
        </div>
        <div className={`grid gap-4 ${stage ? 'gap-x-16 md:grid-cols-[1.3fr_1fr]' : ''}`}>
          <p className="max-w-[60ch]"><PatternText word={word} part="why" /></p>
          <p>
            <German className="block text-lg font-bold rtl:text-right">{word.example}</German>
            <span>{word.translations[locale].example}</span>
          </p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-1">
            <button type="button" className="btn btn-sun" onClick={onNext}>{nextLabel ?? t('question.next')}</button>
            <ListenButton text={`${article} ${german}`} />
            <Link to={`/words/${word.id}`} className="text-link">{t('question.openWord')}</Link>
          </div>
        </div>
      </div>
    </ShapeReveal>
  );
}
