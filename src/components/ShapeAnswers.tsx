import {useEffect} from 'react';
import {useTranslation} from 'react-i18next';
import {ARTICLES, type Article} from '@/types/vocabulary';
import {GENDER_TEXT} from './genderStyles';
import {Shape} from './Shape';

/** The three articles as pressable shapes, always in the same order. */
export function ShapeAnswers({onAnswer, large = false}: {onAnswer: (article: Article) => void; large?: boolean}) {
  const {t} = useTranslation();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      const article = ARTICLES[Number(event.key) - 1];
      if (article) onAnswer(article);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onAnswer]);

  return (
    <div role="group" aria-label={t('question.choose')} dir="ltr" className="flex justify-between gap-2 sm:justify-start sm:gap-6">
      {ARTICLES.map((article) => (
        <button key={article} type="button" onClick={() => onAnswer(article)}
          className={`relative grid aspect-square w-[30%] place-items-center rounded-control transition-transform duration-150 hover:scale-105 active:scale-95 ${large ? 'max-w-48 sm:w-48' : 'max-w-38 sm:w-34'} ${GENDER_TEXT[article]}`}>
          <Shape name={article} className="absolute inset-0 size-full" />
          <span lang="de" className="relative font-display text-2xl font-[800] text-white sm:text-3xl">
            {article.toUpperCase()}
          </span>
        </button>
      ))}
    </div>
  );
}
