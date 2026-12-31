import {Volume2} from 'lucide-react';
import {useSyncExternalStore} from 'react';
import {useTranslation} from 'react-i18next';
import {canSpeakGerman, onVoicesChanged, speakGerman} from '@/services/speech/speech';

/** Renders nothing on devices without a German voice, rather than mispronouncing the word. */
export function ListenButton({text, className}: {text: string; className?: string}) {
  const {t} = useTranslation();
  const available = useSyncExternalStore(onVoicesChanged, canSpeakGerman);
  if (!available) return null;
  return (
    <button type="button" className={`text-link ${className ?? ''}`} aria-label={t('words.listenTo', {text})}
      onClick={() => speakGerman(text)}>
      <Volume2 className="size-5" aria-hidden="true" />
      {t('words.listen')}
    </button>
  );
}
