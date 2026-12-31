import {useCallback, useEffect, useRef, useState, type RefObject} from 'react';
import {config} from '@/config/app';
import {loadDetector, type ObjectDetector} from '@/services/detection/detector';
import {wordIdsForLabel} from '@/services/detection/labelMap';
import {createTracker, type TrackerState} from '@/services/detection/tracker';

type ModelStatus = 'loading' | 'ready' | 'failed';

const isKnown = (label: string) => wordIdsForLabel(label).length > 0;

/**
 * Loads the model and runs detection while `active`. One pass finishes before
 * the next is scheduled, so slow devices never pile up work.
 */
export function useObjectDetection(video: RefObject<HTMLVideoElement | null>, active: boolean) {
  const [model, setModel] = useState<ModelStatus>('loading');
  const [attempt, setAttempt] = useState(0);
  const [tracking, setTracking] = useState<TrackerState>({status: 'searching'});
  const detector = useRef<ObjectDetector | null>(null);
  const [tracker] = useState(() => createTracker(isKnown));

  useEffect(() => {
    let cancelled = false;
    setModel('loading');
    loadDetector().then(
      (loaded) => {
        if (cancelled) return;
        detector.current = loaded;
        setModel('ready');
      },
      (error: unknown) => {
        console.warn('Object recognition could not be loaded', error);
        if (!cancelled) setModel('failed');
      },
    );
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  useEffect(() => {
    if (!active || model !== 'ready') return;
    let cancelled = false;
    let failures = 0;
    let timer: ReturnType<typeof setTimeout>;

    const pass = async () => {
      const element = video.current;
      if (element && element.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && element.videoWidth > 0) {
        try {
          const detections = await detector.current!.detect(element);
          if (cancelled) return;
          failures = 0;
          setTracking(tracker.update(detections));
        } catch (error) {
          if (cancelled) return;
          failures += 1;
          // A single bad frame is normal, for example while the camera switches.
          if (failures >= config.detection.maxFailures) {
            console.warn('Object recognition stopped working', error);
            setModel('failed');
            return;
          }
        }
      }
      if (!cancelled) timer = setTimeout(pass, config.detection.intervalMs);
    };
    void pass();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [active, model, tracker, video]);

  const release = useCallback((label: string) => {
    tracker.release(label);
    setTracking({status: 'searching'});
  }, [tracker]);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return {model, tracking, release, retry};
}
