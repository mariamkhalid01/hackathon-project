import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {config} from '@/config/app';
import {addDays} from '@/lib/day';
import {buildSession} from '@/services/learning/session';
import {
  advanceChallenge, CHALLENGE_IDS, challengeOf, challengeTarget, FITTING_WORDS, fitsChallenge, isChallengeDone, type Challenge,
} from '@/services/rewards/challenge';
import {levelFor, levelStart} from '@/services/rewards/level';
import {rhythmFor} from '@/services/rewards/rhythm';
import {stampStatus} from '@/services/rewards/stamps';
import {allWords, getWord} from '@/services/vocabulary/vocabulary';
import {sanitizeProgress, useProgress, type Answer} from '@/store/progress';

const DAY = '2027-03-10';
const ids = allWords().map((word) => word.id);
const log = (...offsets: number[]) => Object.fromEntries(offsets.map((n) => [addDays(DAY, n), 3]));
const status = (id: string) => stampStatus(useProgress.getState(), DAY).find((stamp) => stamp.id === id)!;

describe('levels', () => {
  it('starts at 1 and each level takes longer', () => {
    expect([1, 2, 3, 4].map(levelStart)).toEqual([0, 100, 300, 600]);
    expect(levelFor(0)).toEqual({level: 1, into: 0, size: 100});
    expect(levelFor(99).level).toBe(1);
    expect(levelFor(100)).toEqual({level: 2, into: 0, size: 200});
    expect(levelFor(450)).toEqual({level: 3, into: 150, size: 300});
  });
});

describe('rhythm', () => {
  it('counts days with practice and forgives single days off', () => {
    expect(rhythmFor(log(0, -1, -3, -5), DAY)).toEqual({days: 4, best: 4});
  });
  it('starts again after two days off', () => {
    expect(rhythmFor(log(0, -3, -4, -5), DAY)).toEqual({days: 1, best: 3});
  });
  it('is still alive today when yesterday was off, but not later', () => {
    expect(rhythmFor(log(-2, -3), DAY).days).toBe(2);
    expect(rhythmFor(log(-3, -4), DAY)).toEqual({days: 0, best: 2});
  });
  it('handles an empty log and ignores days in the future', () => {
    expect(rhythmFor({}, DAY)).toEqual({days: 0, best: 0});
    expect(rhythmFor(log(0, 5), DAY)).toEqual({days: 1, best: 1});
  });
});

describe('daily challenge', () => {
  it('never repeats on the next day, with or without new words left', () => {
    const solved = sanitizeProgress({words: Object.fromEntries(ids.map((id) => [id, {correct: 1}]))}).words;
    for (const words of [{}, solved]) {
      for (let i = -30; i < 60; i++) {
        const [a, b] = [i, i + 1].map((n) => challengeOf(addDays(DAY, n), words, ids.length));
        expect(CHALLENGE_IDS).toContain(a);
        expect(a).not.toBe(b);
        if (words === solved) expect(a).not.toBe('newWords');
      }
    }
  });
  const base = {correct: true, usedHint: false, scored: true, card: false, article: 'der' as const,
    before: {correct: 0, wrong: 0, lastAnsweredAt: null, mark: null, step: 0, dueOn: null}};
  const count = (id: Challenge['id'], change: object, from = 1) => advanceChallenge({day: DAY, id, count: from}, {...base, ...change}).count;
  it('counts only answers that fit', () => {
    expect([count('der', {}), count('die', {}), count('der', {correct: false}), count('der', {scored: false})]).toEqual([2, 1, 1, 1]);
    expect([count('noHint', {}), count('noHint', {usedHint: true})]).toEqual([2, 1]);
    expect([count('newWords', {}), count('newWords', {before: {...base.before, correct: 1}})]).toEqual([2, 1]);
    expect([count('run', {}, 3), count('run', {correct: false}, 3), count('run', {correct: false, scored: false}, 3)]).toEqual([4, 0, 3]);
    expect([count('cards', {card: true, scored: false, correct: false}), count('cards', {})]).toEqual([2, 1]);
  });
  it('stays done', () => expect(count('run', {correct: false}, 5)).toBe(5));
  it('can be finished within one session, with a few misses to spare', () => {
    for (const id of CHALLENGE_IDS.filter((c) => c !== 'cards')) {
      const fits = fitsChallenge(id, {}, (wordId) => getWord(wordId)?.article);
      const session = buildSession('challenge', ids, {}, DAY, Math.random, fits && {fits, count: FITTING_WORDS});
      expect(new Set(session).size).toBe(10);
      expect(session.filter(fits ?? (() => true)).length, id).toBeGreaterThan(challengeTarget(id));
    }
  });
});

describe('new words', () => {
  it('come in everyday words first, then rare ones', () => {
    const rare = allWords().filter((word) => word.rare).map((word) => word.id);
    const progress = sanitizeProgress({words: Object.fromEntries(ids.filter((id) => !rare.includes(id)).map((id) => [id, {correct: 1, lastAnsweredAt: 1, step: 1, dueOn: addDays(DAY, 1)}]))}).words;
    expect(rare.length).toBeGreaterThan(0);
    for (let i = 0; i < 20; i++) expect(buildSession('articles', ids, {}, DAY).filter((id) => rare.includes(id))).toEqual([]);
    expect(buildSession('articles', ids, progress, DAY)).toEqual(expect.arrayContaining(rare));
  });
});

describe('rewards in the store', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2027, 2, 10, 12));
    useProgress.getState().reset();
  });
  afterEach(() => vi.useRealTimers());
  const record = (id: string, answer: Partial<Answer> = {}) =>
    useProgress.getState().recordAnswer(id, {correct: true, usedHint: false, ...answer});
  const setChallenge = (id: Challenge['id'], n: number, day = DAY) => useProgress.setState({challenge: {day, id, count: n}});

  it('pays the bonus once, in the answer that finishes the challenge', () => {
    setChallenge('der', 3);
    expect(record('tisch')).toMatchObject({points: 10, bonus: config.rewards.challengePoints});
    expect(record('stuhl').bonus).toBe(0);
    expect(useProgress.getState()).toMatchObject({points: 50, challengesDone: 1});
  });
  it('replaces the challenge of an earlier day', () => {
    setChallenge('der', 3, addDays(DAY, -1));
    record('tisch');
    const {challenge} = useProgress.getState();
    expect(challenge?.day).toBe(DAY);
    expect(isChallengeDone(challenge!)).toBe(false);
  });
  it('announces a level and a stamp once', () => {
    setChallenge('cards', 0);
    useProgress.setState({points: 95});
    expect(record('tisch').newLevel).toBe(2);
    expect(record('tuer').newLevel).toBeNull();
    expect(record('bett').newStamps).toEqual(['trio']);
    expect(record('bild').newStamps).toEqual([]);
  });
  it('counts camera finds by word and only when right', () => {
    record('hund', {source: 'camera', correct: false});
    expect(status('camera1').earned).toBe(false);
    record('hund', {source: 'camera'});
    record('hund', {source: 'camera'});
    expect(useProgress.getState().found).toEqual(['hund']);
    expect(status('camera10')).toMatchObject({value: 1, earned: false});
  });
  it('remembers the best run after a miss', () => {
    for (let i = 0; i < 10; i++) record('tisch');
    expect(useProgress.getState().stamps).toContain('run10');
    record('tisch', {correct: false});
    expect(useProgress.getState()).toMatchObject({run: 0, bestRun: 10});
  });
  it('keeps a stamp whose condition no longer holds', () => {
    useProgress.setState({stamps: ['mastered']});
    record('tisch', {correct: false});
    expect(status('mastered')).toMatchObject({value: 0, earned: true});
  });
});

describe('stored rewards', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2027, 2, 10, 12));
  });
  afterEach(() => vi.useRealTimers());
  it('credits progress from phase 2 without losing anything', () => {
    const word = {correct: 1, wrong: 0, lastAnsweredAt: 1, step: 5, dueOn: DAY};
    const data = sanitizeProgress({points: 320, run: 2, words: {tisch: word, tuer: word, bett: word}, days: log(-1, -2, -3), mixups: {}});
    expect(data).toMatchObject({points: 320, bestRun: 2, challenge: null, challengesDone: 0, found: []});
    expect([...data.stamps].sort()).toEqual(['mastered', 'rhythm3', 'trio']);
  });
  it('drops damaged values', () => {
    const data = sanitizeProgress({stamps: ['trio', 'x', 4], found: ['hund', 'hund', 'gone', 3], challenge: {day: DAY, id: 'x', count: 2}, bestRun: 'a', challengesDone: -2});
    expect(data).toMatchObject({stamps: ['trio', 'camera1'], found: ['hund'], challenge: null, bestRun: 0, challengesDone: 0});
    expect(sanitizeProgress({stamps: 'trio', found: {}, challenge: 5})).toMatchObject({stamps: [], found: [], challenge: null});
  });
});
