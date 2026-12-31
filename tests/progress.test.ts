import {today} from '@/lib/day';
import {beforeEach, describe, expect, it} from 'vitest';
import {sanitizeProgress, useProgress} from '@/store/progress';

const answer = (correct: boolean, usedHint = false, id = 'tisch') =>
  useProgress.getState().recordAnswer(id, {correct, usedHint});

describe('progress', () => {
  beforeEach(() => useProgress.getState().reset());

  it('gives 10 points, 5 with a hint, doubled from the fourth in a row', () => {
    expect([answer(true).points, answer(true, true).points, answer(true).points]).toEqual([10, 5, 10]);
    expect(answer(true)).toMatchObject({points: 20, doubled: true, newLevel: null});
    expect(useProgress.getState()).toMatchObject({points: 45, run: 4});
  });
  it('ends the run and queues the word for review after a miss', () => {
    answer(true);
    expect(answer(false).points).toBe(0);
    expect(useProgress.getState()).toMatchObject({points: 10, run: 0});
    expect(useProgress.getState().words.tisch).toMatchObject({correct: 1, wrong: 1, step: 0, dueOn: today()});
  });
  it('does not count a manual mark as having answered', () => {
    useProgress.getState().setMark('buch', 'learned');
    expect(useProgress.getState().words.buch).toMatchObject({mark: 'learned', lastAnsweredAt: null});
  });
  it('survives damaged storage', () => {
    for (const bad of [null, 'x', [], {words: 'x', points: 'NaN'}]) {
      expect(sanitizeProgress(bad)).toEqual({words: {}, points: 0, run: 0, days: {}, mixups: {},
        bestRun: 0, found: [], challenge: null, challengesDone: 0, stamps: []});
    }
    const {words, points} = sanitizeProgress({points: -4, words: {tisch: {correct: 2, mark: 'odd'}, gone: {correct: 1}}});
    expect(points).toBe(0);
    expect(words).toEqual({tisch: {correct: 2, wrong: 0, lastAnsweredAt: null, mark: null, step: 0, dueOn: null}});
  });
});
