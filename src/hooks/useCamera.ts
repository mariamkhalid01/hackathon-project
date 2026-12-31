import {useCallback, useEffect, useState} from 'react';
import {CameraError, closeCamera, openCamera, type CameraErrorKind, type Facing} from '@/services/camera/camera';

export type CameraState =
  | {status: 'starting'}
  | {status: 'ready'; stream: MediaStream}
  | {status: 'error'; kind: CameraErrorKind};

function usePageVisible(): boolean {
  const [visible, setVisible] = useState(!document.hidden);
  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  return visible;
}

/**
 * Owns the camera stream: open while the component is mounted and the page is
 * visible, and always closed again, even when permission is granted too late.
 */
export function useCamera(facing: Facing): {state: CameraState; retry: () => void} {
  const [state, setState] = useState<CameraState>({status: 'starting'});
  const [attempt, setAttempt] = useState(0);
  const visible = usePageVisible();

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    let stream: MediaStream | null = null;
    const fail = (kind: CameraErrorKind) => {
      if (!cancelled) setState({status: 'error', kind});
    };
    setState({status: 'starting'});

    openCamera(facing).then(
      (opened) => {
        if (cancelled) {
          closeCamera(opened);
          return;
        }
        stream = opened;
        // Unplugged, or permission revoked while running.
        opened.getVideoTracks().forEach((track) => track.addEventListener('ended', () => fail('busy')));
        setState({status: 'ready', stream: opened});
      },
      (error: unknown) => {
        console.warn('Camera could not be opened', error);
        fail(error instanceof CameraError ? error.kind : 'unknown');
      },
    );

    return () => {
      cancelled = true;
      closeCamera(stream);
    };
  }, [facing, attempt, visible]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return {state, retry};
}
