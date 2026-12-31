import {config} from '@/config/app';

export type Box = readonly [x: number, y: number, width: number, height: number];

export interface Detection {
  label: string;
  score: number;
  box: Box;
}

export type TrackerState =
  | {status: 'searching'}
  /** Something is clearly visible, but the vocabulary has no word for it. */
  | {status: 'unknown'; box: Box}
  | {status: 'focusing'; label: string; box: Box; progress: number}
  | {status: 'locked'; label: string; box: Box};

export interface TrackerOptions {
  isKnown: (label: string) => boolean;
  minScore: number;
  windowSize: number;
  requiredHits: number;
  minOverlap: number;
  releaseAfterMisses: number;
}

export function overlap(a: Box, b: Box): number {
  const width = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]);
  const height = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]);
  if (width <= 0 || height <= 0) return 0;
  const shared = width * height;
  return shared / (a[2] * a[3] + b[2] * b[3] - shared);
}

/**
 * Turns noisy per-frame predictions into one stable object.
 *
 * It follows a single candidate. The candidate is locked only when the same
 * label, in roughly the same place, shows up in `requiredHits` of the last
 * `windowSize` passes. One dropped frame is forgiven; a flickering label is not.
 */
export class DetectionTracker {
  private candidate: {label: string; box: Box} | null = null;
  private window: boolean[] = [];
  /** Labels already dealt with, and for how many passes each has been out of view. */
  private readonly released = new Map<string, number>();

  constructor(private readonly options: TrackerOptions) {}

  update(detections: readonly Detection[]): TrackerState {
    const {isKnown, minScore, windowSize, requiredHits, minOverlap} = this.options;
    const confident = detections.filter((d) => d.score >= minScore);
    this.updateReleased(confident);

    const usable = confident
      .filter((d) => isKnown(d.label) && !this.released.has(d.label))
      .sort((a, b) => b.score - a.score);

    if (this.candidate) {
      const {label, box} = this.candidate;
      const match = usable.find((d) => d.label === label && overlap(d.box, box) >= minOverlap);
      if (match) this.candidate = {label, box: match.box};
      this.window = [...this.window, match !== undefined].slice(-windowSize);
      const misses = this.window.filter((hit) => !hit).length;
      if (misses > windowSize - requiredHits) this.clearCandidate();
    }

    if (!this.candidate) {
      const best = usable[0];
      if (!best) {
        const unknown = confident.find((d) => !isKnown(d.label));
        return unknown ? {status: 'unknown', box: unknown.box} : {status: 'searching'};
      }
      this.candidate = {label: best.label, box: best.box};
      this.window = [true];
    }

    const hits = this.window.filter(Boolean).length;
    const {label, box} = this.candidate;
    return hits >= requiredHits
      ? {status: 'locked', label, box}
      : {status: 'focusing', label, box, progress: hits / requiredHits};
  }

  /** Marks an object as dealt with, so it is not asked about again until it leaves the view. */
  release(label: string): void {
    this.released.set(label, 0);
    this.clearCandidate();
  }

  private updateReleased(confident: readonly Detection[]): void {
    for (const [label, misses] of this.released) {
      const now = confident.some((d) => d.label === label) ? 0 : misses + 1;
      if (now >= this.options.releaseAfterMisses) this.released.delete(label);
      else this.released.set(label, now);
    }
  }

  private clearCandidate(): void {
    this.candidate = null;
    this.window = [];
  }
}

export function createTracker(isKnown: (label: string) => boolean): DetectionTracker {
  const {minScore, windowSize, requiredHits, minOverlap, releaseAfterMisses} = config.detection;
  return new DetectionTracker({isKnown, minScore, windowSize, requiredHits, minOverlap, releaseAfterMisses});
}
