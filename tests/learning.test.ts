import {beforeEach, describe, expect, it, vi, afterEach} from 'vitest';
import {addDays, dayOf, daysBetween, isDay} from '@/lib/day';
import {advance, answerCurrent, startSession} from '@/features/practice/sessionQueue';
import {LAST_STEP, reschedule, STEP_DAYS} from '@/services/learning/schedule';
import {buildSession} from '@/services/learning/session';
import {accuracyByArticle, commonMixup, nextReview, recentDays, wordsPerStep} from '@/services/learning/stats';
import {allWords, getWord, relatedWords} from '@/services/vocabulary/vocabulary';
import {isDue, sanitizeProgress, useProgress} from '@/store/progress';

const DAY = '2027-03-10';
const right = {correct: true, usedHint: false};
const wrong = {correct: false, usedHint: false};
const hinted = {correct: true, usedHint: true};
const ids = allWords().map((word) => word.id);

describe('days', () => {
  it('crosses months, years, leap days and clock changes', () => {
    expect(addDays('2027-12-31', 1)).toBe('2028-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(daysBetween('2027-03-01', '2027-04-30')).toBe(60);
    expect(addDays('2027-03-27', 2)).toBe('2027-03-29');
  });
  it('rejects days that do not exist', () => {
    expect(isDay('2027-02-30')).toBe(false);
    expect(isDay('2027-2-3')).toBe(false);
    expect(isDay('2027-02-28')).toBe(true);
  });
});

describe('spaced repetition', () => {
  it('waits longer after every review and stops at the last step', () => {
    let schedule = {step: 0, dueOn: null as string | null};
    let day = DAY;
    const waits: number[] = [];
    for (let i = 0; i < LAST_STEP + 1; i++) {
      schedule = reschedule(schedule, right, day);
      waits.push(daysBetween(day, schedule.dueOn!));
      day = schedule.dueOn!;
    }
    expect(waits).toEqual([...STEP_DAYS, STEP_DAYS.at(-1)]);
  });
  it('sends a miss back to the start, due the same day', () => {
    expect(reschedule({step: 4, dueOn: DAY}, wrong, DAY)).toEqual({step: 0, dueOn: DAY});
    expect(reschedule({step: 4, dueOn: addDays(DAY, 9)}, wrong, DAY)).toEqual({step: 0, dueOn: DAY});
  });
  it('does not advance a word that is answered before it is due', () => {
    const early = {step: 2, dueOn: addDays(DAY, 1)};
    expect(reschedule(early, right, DAY)).toEqual(early);
  });
  it('keeps the distance when a hint was used', () => {
    expect(reschedule({step: 2, dueOn: DAY}, hinted, DAY)).toEqual({step: 2, dueOn: addDays(DAY, 3)});
    expect(reschedule({step: 0, dueOn: null}, hinted, DAY).step).toBe(1);
  });
});

describe('progress store', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2027, 2, 10, 15));
    useProgress.getState().reset();
  });
  afterEach(() => vi.useRealTimers());
  const record = (id: string, answer: Parameters<ReturnType<typeof useProgress.getState>['recordAnswer']>[1]) =>
    useProgress.getState().recordAnswer(id, answer);

  it('schedules flashcards and repeats without points, run or accuracy', () => {
    record('tisch', {...right, scored: false});
    const {points, run, words, days} = useProgress.getState();
    expect({points, run}).toEqual({points: 0, run: 0});
    expect(words.tisch).toMatchObject({correct: 0, wrong: 0, step: 1, dueOn: '2027-03-11'});
    expect(days).toEqual({[DAY]: 1});
  });
  it('counts wrong choices by article', () => {
    record('tisch', {...wrong, chosen: 'die'});
    record('tisch', {...wrong, chosen: null});
    expect(useProgress.getState().mixups).toEqual({'der-die': 1});
  });
  it('makes a missed word due today and a known one tomorrow', () => {
    record('tisch', wrong);
    record('stuhl', right);
    const {words} = useProgress.getState();
    expect(isDue(words.tisch, DAY)).toBe(true);
    expect(isDue(words.stuhl, DAY)).toBe(false);
    expect(isDue(words.stuhl, '2027-03-11')).toBe(true);
  });
  it('reviews a marked word now, then clears the mark', () => {
    record('stuhl', right);
    useProgress.getState().setMark('stuhl', 'review');
    expect(isDue(useProgress.getState().words.stuhl, DAY)).toBe(true);
    record('stuhl', right);
    expect(useProgress.getState().words.stuhl).toMatchObject({mark: null, step: 2, dueOn: '2027-03-13'});
  });
  it('keeps learned words out of reviews until they are missed', () => {
    record('stuhl', wrong);
    useProgress.getState().setMark('stuhl', 'learned');
    expect(isDue(useProgress.getState().words.stuhl, '2027-09-01')).toBe(false);
    record('stuhl', right);
    expect(useProgress.getState().words.stuhl?.mark).toBe('learned');
    record('stuhl', wrong);
    expect(isDue(useProgress.getState().words.stuhl, DAY)).toBe(true);
  });
  it('gives progress from the first release a schedule', () => {
    const lastAnsweredAt = new Date(2027, 2, 9, 9).getTime();
    const {words, points, days} = sanitizeProgress({
      points: 40, run: 2,
      words: {
        tisch: {correct: 2, wrong: 0, lastAnsweredAt, mark: null},
        stuhl: {correct: 1, wrong: 1, lastAnsweredAt, mark: 'review'},
        bett: {correct: 0, wrong: 0, lastAnsweredAt: null, mark: 'learned'},
      },
    });
    expect(points).toBe(40);
    expect(days).toEqual({});
    expect(words.tisch).toMatchObject({step: 1, dueOn: DAY});
    expect(isDue(words.stuhl, DAY)).toBe(true);
    expect(isDue(words.bett, DAY)).toBe(false);
  });
  it('drops damaged days, mix-ups and steps', () => {
    const clean = sanitizeProgress({
      words: {tisch: {correct: 1, wrong: 0, lastAnsweredAt: 1, mark: null, step: 99, dueOn: DAY}},
      days: {'2027-02-30': 4, [DAY]: 3, x: 1}, mixups: {'der-der': 3, 'der-die': 2, foo: 1},
    });
    expect(clean.days).toEqual({[DAY]: 3});
    expect(clean.mixups).toEqual({'der-die': 2});
    expect(clean.words.tisch?.step).toBe(LAST_STEP);
  });
});

describe('sessions', () => {
  const {words} = sanitizeProgress({words: {
    tisch: {correct: 1, wrong: 0, lastAnsweredAt: 1, mark: null, step: 1, dueOn: DAY},
    stuhl: {correct: 1, wrong: 0, lastAnsweredAt: 1, mark: null, step: 1, dueOn: addDays(DAY, 1)},
    bett: {correct: 1, wrong: 0, lastAnsweredAt: 1, mark: 'learned', step: 1, dueOn: DAY},
  }});
  it('reviews only what is due', () => {
    expect(buildSession('review', ids, words, DAY)).toEqual(['tisch']);
  });
  it('fills a quiz with ten different words, due ones included, learned ones last', () => {
    for (let i = 0; i < 50; i++) {
      const session = buildSession('articles', ids, words, DAY);
      expect(new Set(session).size).toBe(10);
      expect(session).toContain('tisch');
      expect(session).not.toContain('bett');
    }
  });
  it('repeats a missed word once at the end', () => {
    let session = startSession(['tisch', 'stuhl']);
    session = advance(answerCurrent(session, false));
    session = advance(answerCurrent(session, true));
    expect(session.items[2]).toEqual({wordId: 'tisch', repeat: true});
    session = advance(answerCurrent(session, false));
    expect(session.items).toHaveLength(3);
    expect(session.missed).toEqual(['tisch']);
  });
});

describe('statistics', () => {
  it('fills days without answers with zero and ends today', () => {
    expect(recentDays({[DAY]: 4}, DAY, 3).map((d) => d.answers)).toEqual([0, 0, 4]);
    expect(recentDays({}, DAY, 14).at(-1)?.day).toBe(DAY);
  });
  it('adds up accuracy per article', () => {
    const {words} = sanitizeProgress({words: {tisch: {correct: 3, wrong: 1}, tuer: {correct: 0, wrong: 2}}});
    expect(accuracyByArticle(allWords(), words)).toEqual([
      {article: 'der', correct: 3, total: 4}, {article: 'die', correct: 0, total: 2}, {article: 'das', correct: 0, total: 0},
    ]);
  });
  it('names a mix-up only once it has happened three times', () => {
    expect(commonMixup({'der-die': 2})).toBeNull();
    expect(commonMixup({'der-die': 3, 'das-der': 5})).toEqual({correct: 'das', chosen: 'der', count: 5});
  });
  it('finds the next review day and counts words per step', () => {
    const {words} = sanitizeProgress({words: {
      tisch: {correct: 1, lastAnsweredAt: 1, step: 2, dueOn: addDays(DAY, 3)},
      stuhl: {correct: 1, lastAnsweredAt: 1, step: 2, dueOn: addDays(DAY, 3)},
      bett: {correct: 1, lastAnsweredAt: 1, step: 3, dueOn: addDays(DAY, 7)},
    }});
    expect(nextReview(words, DAY)).toEqual({day: addDays(DAY, 3), count: 2});
    expect(wordsPerStep(words)).toEqual([0, 0, 2, 1, 0, 0]);
  });
  it('relates compounds only through their final part', () => {
    for (const word of allWords()) {
      for (const other of relatedWords(word)) {
        expect(other.id).not.toBe(word.id);
        expect(other.article).toBe(word.article);
      }
    }
    expect(getWord('buch') && relatedWords(getWord('buch')!)).toEqual([]);
  });
});

it('uses the local calendar day', () => {
  expect(dayOf(new Date(2027, 0, 1, 0, 5))).toBe('2027-01-01');
});
