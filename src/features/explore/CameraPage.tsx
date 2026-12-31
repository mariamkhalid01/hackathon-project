import {SwitchCamera, X} from 'lucide-react';
import {useCallback, useEffect, useRef, useState, type ReactNode} from 'react';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import {GENDER_VAR} from '@/components/genderStyles';
import {useCamera} from '@/hooks/useCamera';
import {useElementSize} from '@/hooks/useElementSize';
import type {LensTarget} from '@/hooks/useLensMotion';
import {useObjectDetection} from '@/hooks/useObjectDetection';
import {usePageTitle} from '@/hooks/usePageTitle';
import type {Facing} from '@/services/camera/camera';
import {wordIdsForLabel} from '@/services/detection/labelMap';
import type {Box} from '@/services/detection/tracker';
import {getWord, wordsById} from '@/services/vocabulary/vocabulary';
import type {Locale} from '@/types/vocabulary';
import {CameraLens} from './CameraLens';
import {boxToLens} from './lensGeometry';
import {ObjectPicker} from './ObjectPicker';
import {QuestionPanel} from './QuestionPanel';
import {ScoreLine} from './ScoreLine';

type Step =
  | {name: 'scan'}
  | {name: 'confirm'; label: string; box: Box}
  | {name: 'pick'}
  /** `label` and `box` are missing when the word was picked by hand. */
  | {name: 'question'; wordId: string; answered: boolean; label?: string; box?: Box};

function Prompt({title, body, children}: {title: string; body?: string; children?: ReactNode}) {
  return (
    <section className="page grid w-full gap-x-12 gap-y-4 py-6 md:grid-cols-[1fr_auto] md:items-center">
      <div role="status">
        <h2 className="title">{title}</h2>
        {body && <p className="mt-1.5 max-w-[60ch]">{body}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-x-6 gap-y-2">{children}</div>}
    </section>
  );
}

export function CameraPage() {
  const {t, i18n} = useTranslation();
  const locale = i18n.language as Locale;
  usePageTitle(t('camera.title'));

  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const {width, height} = useElementSize(stage);
  const [facing, setFacing] = useState<Facing>('environment');
  const [mirrored, setMirrored] = useState(false);
  const [step, setStep] = useState<Step>({name: 'scan'});

  const {state: camera, retry: retryCamera} = useCamera(facing);
  const scanning = step.name === 'scan';
  const {model, tracking, release, retry: retryModel} =
    useObjectDetection(video, scanning && camera.status === 'ready');
  const stream = camera.status === 'ready' ? camera.stream : null;

  useEffect(() => {
    const element = video.current;
    if (!element || !stream) return;
    element.srcObject = stream;
    // Desktop webcams face the user even when the rear camera was requested.
    const actual = stream.getVideoTracks()[0]?.getSettings().facingMode;
    setMirrored(actual ? actual === 'user' : facing === 'user');
    return () => {
      element.srcObject = null;
    };
  }, [stream, facing]);

  // The picture freezes while a question is open, so the object stays in view.
  useEffect(() => {
    const element = video.current;
    if (!element || !stream) return;
    if (!scanning) {
      element.pause();
      return;
    }
    element.play().catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === 'AbortError')) console.warn('Video did not play', error);
    });
  }, [stream, scanning]);

  useEffect(() => {
    if (scanning && tracking.status === 'locked') {
      setStep({name: 'confirm', label: tracking.label, box: tracking.box});
    }
  }, [scanning, tracking]);

  const resume = useCallback((label?: string) => {
    if (label) release(label);
    setStep({name: 'scan'});
  }, [release]);
  const markAnswered = useCallback(() => {
    setStep((current) => (current.name === 'question' ? {...current, answered: true} : current));
  }, []);

  const word = step.name === 'question' ? getWord(step.wordId) : undefined;
  const revealed = step.name === 'question' && step.answered && word ? word.article : null;

  const box = step.name === 'confirm' || step.name === 'question' ? step.box
    : scanning && tracking.status !== 'searching' ? tracking.box
    : undefined;
  const lens: LensTarget = {
    ...boxToLens(box, {width, height}, video.current, mirrored),
    shape: revealed ?? 'open',
  };
  const progress = step.name === 'confirm' ? 1
    : scanning && tracking.status === 'focusing' ? tracking.progress
    : 0;

  const pickButton = (
    <button type="button" className="text-link" onClick={() => {
      if (step.name === 'confirm') release(step.label);
      setStep({name: 'pick'});
    }}>{t('camera.pickInstead')}</button>
  );

  const panel = (() => {
    if (step.name === 'question' && word) {
      return <QuestionPanel key={step.wordId} word={word} source={step.label ? 'camera' : undefined} onAnswered={markAnswered} onNext={() => resume(step.label)} />;
    }
    if (step.name === 'pick') {
      return <ObjectPicker onCancel={() => resume()} onPick={(wordId) => setStep({name: 'question', wordId, answered: false})} />;
    }
    if (camera.status === 'error') {
      return (
        <Prompt title={t(`camera.error.${camera.kind}.title`)} body={t(`camera.error.${camera.kind}.body`)}>
          <button type="button" className="btn btn-ink" onClick={retryCamera}>{t('camera.retry')}</button>
          <Link to="/explore/room" className="text-link">{t('camera.useRoom')}</Link>
          {pickButton}
        </Prompt>
      );
    }
    if (step.name === 'confirm') {
      const candidates = wordsById(wordIdsForLabel(step.label));
      const ask = (wordId: string) =>
        setStep({name: 'question', wordId, answered: false, label: step.label, box: step.box});
      const only = candidates.length === 1 ? candidates[0] : undefined;
      return (
        <Prompt title={only ? only.translations[locale].word : t('camera.confirmMany')}
          body={only && t('camera.confirmOne')}>
          {only ? (
            <button type="button" className="btn btn-ink" onClick={() => ask(only.id)}>{t('camera.confirmYes')}</button>
          ) : candidates.map(({id, translations: {[locale]: text}}) => (
            <button key={id} type="button" className="btn btn-ink flex-col gap-0" onClick={() => ask(id)}>
              {text.word}
              {text.context && <span className="text-sm font-normal">{text.context}</span>}
            </button>
          ))}
          <button type="button" className="text-link" onClick={() => resume(step.label)}>{t('camera.confirmNo')}</button>
          {pickButton}
        </Prompt>
      );
    }
    if (camera.status === 'starting') {
      return <Prompt title={t('camera.starting')} body={t('camera.allow')} />;
    }
    if (model === 'failed') {
      return (
        <Prompt title={t('camera.modelFailed')} body={t('camera.modelFailedBody')}>
          <button type="button" className="btn btn-ink" onClick={retryModel}>{t('camera.retry')}</button>
          {pickButton}
        </Prompt>
      );
    }
    if (model === 'loading') {
      return <Prompt title={t('camera.loadingModel')} body={t('camera.loadingModelBody')}>{pickButton}</Prompt>;
    }
    const status = tracking.status === 'unknown' ? 'unknown' : tracking.status === 'searching' ? 'searching' : 'focusing';
    return <Prompt title={t(`camera.${status}`)} body={t(`camera.${status}Body`)}>{pickButton}</Prompt>;
  })();

  return (
    <div className="flex h-[calc(100dvh-8rem)] flex-col md:h-[calc(100dvh-5rem)]">
      <h1 className="sr-only">{t('camera.title')}</h1>
      <div ref={stage} className="relative min-h-44 grow basis-0 overflow-hidden bg-ink">
        <video ref={video} playsInline muted aria-hidden="true"
          className={`absolute inset-0 size-full object-cover ${mirrored ? '-scale-x-100' : ''} ${camera.status === 'ready' ? '' : 'invisible'}`} />
        {width > 0 && (
          <CameraLens target={lens} width={width} height={height} progress={progress}
            shade={revealed ? GENDER_VAR[revealed] : 'var(--color-ink)'} />
        )}
        <div className="page absolute inset-x-0 top-0 flex items-center justify-between py-3">
          <Link to="/explore" className="grid size-12 place-items-center rounded-control bg-ink hover:bg-ink-lift" aria-label={t('camera.close')}>
            <X aria-hidden="true" />
          </Link>
          <div className="flex items-center gap-3">
            <ScoreLine className="rounded-control bg-ink px-4 py-2.5" />
            <button type="button" aria-label={t('camera.flip')} disabled={step.name === 'question' || step.name === 'pick'}
              onClick={() => {
                setStep({name: 'scan'});
                setFacing((current) => (current === 'environment' ? 'user' : 'environment'));
              }}
              className="grid size-12 place-items-center rounded-control bg-ink hover:bg-ink-lift disabled:opacity-50">
              <SwitchCamera aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
      <div className="flex max-h-[72%] shrink-0 flex-col overflow-y-auto bg-white text-ink">{panel}</div>
    </div>
  );
}
