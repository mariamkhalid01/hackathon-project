import type {Box} from '@/services/detection/tracker';

interface Size {
  width: number;
  height: number;
}

/**
 * Converts a box in video pixels to a lens on the stage. The video is drawn
 * with `object-fit: cover`, so it is scaled up and cropped equally on both sides.
 */
export function boxToLens(
  box: Box | undefined,
  stage: Size,
  video: {videoWidth: number; videoHeight: number} | null,
  mirrored: boolean,
): {x: number; y: number; radius: number} {
  const shortSide = Math.min(stage.width, stage.height);
  if (!box || !video?.videoWidth) {
    return {x: stage.width / 2, y: stage.height / 2, radius: shortSide * 0.34};
  }
  const scale = Math.max(stage.width / video.videoWidth, stage.height / video.videoHeight);
  const [left, top, width, height] = box;
  const x = (left + width / 2 - video.videoWidth / 2) * scale + stage.width / 2;
  const y = (top + height / 2 - video.videoHeight / 2) * scale + stage.height / 2;
  const radius = (Math.max(width, height) / 2) * scale * 1.1;
  return {
    x: mirrored ? stage.width - x : x,
    y,
    radius: Math.min(Math.max(radius, shortSide * 0.16), shortSide * 0.46),
  };
}
