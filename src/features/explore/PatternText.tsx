import {Trans, useTranslation} from 'react-i18next';
import {germanTags} from '@/components/German';
import type {VocabularyEntry} from '@/types/vocabulary';

/** `hint` nudges without giving the answer; `why` explains it afterwards. */
export function PatternText({word, part}: {word: VocabularyEntry; part: 'hint' | 'why'}) {
  const {t} = useTranslation();
  return (
    <Trans t={t} i18nKey={`patterns.${word.pattern}.${part}`} components={germanTags}
      values={{base: word.base?.german, baseArticle: word.base?.article,
        german: word.german, article: word.article, otherArticle: word.alsoAccepted?.[0]}} />
  );
}
