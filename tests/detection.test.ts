import {describe, expect, it} from 'vitest';
import {boxToLens} from '@/features/explore/lensGeometry';
import {classifyCameraError} from '@/services/camera/camera';
import {createTracker, type Box, type Detection} from '@/services/detection/tracker';

const HERE: Box = [100, 100, 80, 80];
const seen = (label: string, box: Box = HERE, score = 0.8): Detection[] => [{label, score, box}];
const make = () => createTracker((label) => label !== 'zebra');

function feed(tracker: ReturnType<typeof make>, frames: Detection[][]) {
  return frames.map((frame) => tracker.update(frame).status).at(-1);
}

describe('DetectionTracker', () => {
  it('locks after enough matching passes, not before', () => {
    const tracker = make();
    expect(feed(tracker, Array(5).fill(seen('cup')))).toBe('focusing');
    expect(feed(tracker, [seen('cup')])).toBe('locked');
  });
  it('forgives one dropped frame', () => {
    expect(feed(make(), [seen('cup'), seen('cup'), [], ...Array(4).fill(seen('cup'))])).toBe('locked');
  });
  it('never locks a flickering label', () => {
    const frames = Array.from({length: 40}, (_, i) => seen(i % 2 ? 'cup' : 'bowl'));
    const tracker = make();
    expect(frames.map((f) => tracker.update(f).status)).not.toContain('locked');
  });
  it('never locks a label that jumps around the picture', () => {
    const tracker = make();
    const frames = Array.from({length: 40}, (_, i) => seen('cup', [i % 2 ? 0 : 500, 0, 80, 80]));
    expect(frames.map((f) => tracker.update(f).status)).not.toContain('locked');
  });
  it('ignores low scores and reports unknown objects as unknown', () => {
    expect(feed(make(), Array(20).fill(seen('cup', HERE, 0.4)))).toBe('searching');
    expect(feed(make(), Array(20).fill(seen('zebra')))).toBe('unknown');
  });
  it('does not ask twice about an object until it has left the view', () => {
    const tracker = make();
    feed(tracker, Array(6).fill(seen('cup')));
    tracker.release('cup');
    expect(feed(tracker, Array(30).fill(seen('cup')))).toBe('searching');
    feed(tracker, Array(5).fill([]));
    expect(feed(tracker, Array(6).fill(seen('cup')))).toBe('locked');
  });
  it('does not alternate between two objects that stay in view', () => {
    const tracker = make();
    const both = [...seen('cup'), ...seen('bowl', [400, 100, 80, 80], 0.7)];
    feed(tracker, Array(6).fill(both));
    tracker.release('cup');
    expect(feed(tracker, Array(6).fill(both))).toBe('locked');
    tracker.release('bowl');
    expect(feed(tracker, Array(30).fill(both))).toBe('searching');
  });
});

describe('boxToLens', () => {
  const video = {videoWidth: 640, videoHeight: 480};
  it('maps through object-fit: cover', () => {
    // 1280 wide stage: scale 2, 960 px tall video cropped to 720.
    expect(boxToLens([0, 0, 200, 200], {width: 1280, height: 720}, video, false)).toMatchObject({x: 200, y: 80});
  });
  it('flips for a mirrored picture', () => {
    expect(boxToLens([0, 0, 200, 200], {width: 1280, height: 720}, video, true).x).toBe(1080);
  });
  it('rests in the centre without a box', () => {
    expect(boxToLens(undefined, {width: 400, height: 300}, video, false)).toMatchObject({x: 200, y: 150});
  });
});

describe('classifyCameraError', () => {
  it.each([['NotAllowedError', 'denied'], ['NotFoundError', 'missing'], ['NotReadableError', 'busy'], ['TypeError', 'unknown']])(
    '%s is %s', (name, kind) => expect(classifyCameraError(new DOMException('', name))).toBe(kind));
});
