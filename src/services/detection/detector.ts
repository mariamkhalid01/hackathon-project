import {MODEL_URL} from '@/services/pwa/cameraModel';
import type {Detection} from './tracker';

export interface ObjectDetector {
  detect(video: HTMLVideoElement): Promise<Detection[]>;
}

let pending: Promise<ObjectDetector> | null = null;

async function load(): Promise<ObjectDetector> {
  // Loaded on demand: TensorFlow is by far the largest part of the app, and
  // only the camera needs it.
  const [tf, cocoSsd] = await Promise.all([
    import('@tensorflow/tfjs-core'),
    import('@tensorflow-models/coco-ssd'),
    import('@tensorflow/tfjs-backend-webgl'),
    import('@tensorflow/tfjs-backend-cpu'),
  ]);
  await tf.ready();
  const model = await cocoSsd.load({base: 'lite_mobilenet_v2', modelUrl: MODEL_URL});
  return {
    async detect(video) {
      const predictions = await model.detect(video);
      return predictions.map((p) => ({label: p.class, score: p.score, box: p.bbox}));
    },
  };
}

/** Shares one model between visits. A failed download is forgotten so it can be retried. */
export function loadDetector(): Promise<ObjectDetector> {
  pending ??= load().catch((error: unknown) => {
    pending = null;
    throw error;
  });
  return pending;
}
