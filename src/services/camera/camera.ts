export type CameraErrorKind = 'denied' | 'missing' | 'busy' | 'unsupported' | 'unknown';
export type Facing = 'environment' | 'user';

export class CameraError extends Error {
  constructor(readonly kind: CameraErrorKind, options?: ErrorOptions) {
    super(`Camera unavailable: ${kind}`, options);
    this.name = 'CameraError';
  }
}

export function classifyCameraError(error: unknown): CameraErrorKind {
  const name = error instanceof Error ? error.name : '';
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'denied';
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'missing';
    case 'NotReadableError':
    case 'AbortError':
      return 'busy';
    default:
      return 'unknown';
  }
}

export async function openCamera(facing: Facing): Promise<MediaStream> {
  // Browsers hide mediaDevices entirely on insecure (non-HTTPS) pages.
  if (!navigator.mediaDevices?.getUserMedia) throw new CameraError('unsupported');
  try {
    // `ideal` lets the browser fall back to whichever camera the device has.
    return await navigator.mediaDevices.getUserMedia({
      video: {facingMode: {ideal: facing}, width: {ideal: 1280}, height: {ideal: 720}},
      audio: false,
    });
  } catch (error) {
    throw new CameraError(classifyCameraError(error), {cause: error});
  }
}

export function closeCamera(stream: MediaStream | null): void {
  stream?.getTracks().forEach((track) => track.stop());
}
