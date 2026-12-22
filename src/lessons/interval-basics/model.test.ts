import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../core/random';
import { mergeIntervals, type Interval } from '../sweep-line/intervals';
import { insertSteps, isTidy, overlapTest, scan, sharedPart, type Convention } from './model';

const SIZE = 12;
const all: Interval[] = [];
for (let start = 0; start < SIZE; start++) for (let end = start + 1; end <= SIZE; end++) all.push({ start, end });

/** Membership checked on a half-unit grid, so touching ends and gaps are both visible. */
const points = Array.from({ length: SIZE * 2 + 1 }, (_, i) => i / 2);
const has = (x: Interval, p: number, c: Convention) => x.start <= p && (c === 'closed' ? p <= x.end : p < x.end);

const randomList = (seed: number) => {
  const rnd = mulberry32(seed);
  return Array.from({ length: 1 + Math.floor(rnd() * 7) }, () => all[Math.floor(rnd() * all.length)]);
};
const union = (list: readonly Interval[]) => mergeIntervals(list).merged;
const finalOut = (list: readonly Interval[], sorted = true, keepLaterEnd = true) => scan(list, { sorted, keepLaterEnd }).at(-1)!.out;

describe('overlap test', () => {
  it.each<Convention>(['half-open', 'closed'])('%s: agrees with "some point is in both" for every pair', (c) => {
    for (const a of all) {
      for (const b of all) {
        const common = points.filter((p) => has(a, p, c) && has(b, p, c));
        expect(overlapTest(a, b, c).overlaps).toBe(common.length > 0);
        const shared = sharedPart(a, b, c);
        expect(shared && points.filter((p) => has(shared, p, c === 'closed' || shared.start === shared.end ? 'closed' : c))).toEqual(common.length ? common : null);
      }
    }
  });
});

describe('one pass against the last block', () => {
  it('sorted and keeping the later end gives the union, on 500 seeded lists', () => {
    for (let seed = 1; seed <= 500; seed++) {
      const list = randomList(seed);
      const out = finalOut(list);
      expect(out, `seed ${seed}`).toEqual(union(list));
      for (const p of points) expect(out.some((x) => has(x, p, 'half-open'))).toBe(list.some((x) => has(x, p, 'half-open')));
    }
  });

  it('the order of equal starts does not change the result, so an unstable sort is fine', () => {
    for (let seed = 1; seed <= 500; seed++) {
      const list = randomList(seed);
      expect(finalOut([...list].reverse()), `seed ${seed}`).toEqual(finalOut(list));
    }
  });

  it('each switched-off safeguard can give a wrong answer', () => {
    expect(finalOut([{ start: 5, end: 7 }, { start: 1, end: 3 }], false)).toEqual([{ start: 5, end: 7 }]);
    expect(finalOut([{ start: 1, end: 10 }, { start: 2, end: 4 }], true, false)).toEqual([{ start: 1, end: 4 }]);
  });
});

describe('insert', () => {
  it('equals merging the list plus the newcomer, for every newcomer on 100 seeded tidy lists', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const list = union(randomList(seed));
      expect(isTidy(list)).toBe(true);
      for (const added of all) {
        const steps = insertSteps(list, added);
        expect(steps.at(-1)!.out, `seed ${seed} + ${added.start}-${added.end}`).toEqual(union([...list, added]));
        expect(steps.flatMap((s) => (s.id === null ? [] : [s.id]))).toEqual(list.map((_, i) => i));
        expect(steps.filter((s) => s.id === null)).toHaveLength(1);
      }
    }
  });

  it('a list with touching or overlapping neighbours is not tidy', () => {
    expect(isTidy([{ start: 1, end: 3 }, { start: 3, end: 5 }])).toBe(false);
    expect(isTidy([{ start: 4, end: 6 }, { start: 1, end: 2 }])).toBe(false);
  });
});
