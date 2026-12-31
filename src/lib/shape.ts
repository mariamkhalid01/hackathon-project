import type {Article} from '@/types/vocabulary';

/**
 * The visual grammar of the app: der is a square, die a circle, das a triangle.
 *
 * Every shape is a polar outline sampled at the same angles, so any shape can
 * be blended into any other one. `open` is a lens that has not decided yet: the
 * seven-bladed iris of a camera, deliberately unlike any of the three.
 */
export type ShapeName = Article | 'open';

const SAMPLES = 120;
const ANGLES = Array.from({length: SAMPLES}, (_, i) => (i / SAMPLES) * Math.PI * 2);

/** A regular polygon with softened corners, described by the direction each side faces. */
function polygon(sideDirections: readonly number[], sharpness: number): number[] {
  return ANGLES.map((angle) => {
    const sum = sideDirections.reduce(
      (total, side) => total + Math.max(0, Math.cos(angle - (side * Math.PI) / 180)) ** sharpness,
      0,
    );
    return sum ** (-1 / sharpness);
  });
}

/** Scales an outline so that all shapes cover the same area. */
function normalize(radii: readonly number[], size = 1): number[] {
  const mean = Math.sqrt(radii.reduce((sum, r) => sum + r * r, 0) / radii.length);
  return radii.map((r) => (r / mean) * size);
}

const IRIS_BLADES = Array.from({length: 7}, (_, i) => (i * 360) / 7 + 12);

const der = normalize(polygon([0, 90, 180, 270], 9));
const die = ANGLES.map(() => 1);
const das = normalize(polygon([90, 210, 330], 9), 1.04);
const open = normalize(polygon(IRIS_BLADES, 34));

export const OUTLINES: Readonly<Record<ShapeName, readonly number[]>> = {der, die, das, open};

export function outlinePoints(outline: readonly number[], x: number, y: number, radius: number): [number, number][] {
  return outline.map((r, i) => [
    x + Math.cos(ANGLES[i]!) * r * radius,
    y + Math.sin(ANGLES[i]!) * r * radius,
  ]);
}

export function outlinePath(outline: readonly number[], x: number, y: number, radius: number): string {
  return `M${outlinePoints(outline, x, y, radius).map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join('L')}Z`;
}
