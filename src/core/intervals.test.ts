import { describe, expect, it } from 'vitest';
import { mergeIntervals, span, type Interval } from './intervals';
import { mulberry32 } from './random';

const GRID = 24;

/** Random integer intervals: identical, nested and touching ones are common. */
function randomIntervals(seed: number): Interval[] {
  const rnd = mulberry32(seed);
  return Array.from({ length: 1 + Math.floor(rnd() * 10) }, () => {
    const start = Math.floor(rnd() * 14);
    return { start, end: start + 1 + Math.floor(rnd() * 7) };
  });
}

/** The union on an integer grid: mark every unit cell, read off runs. */
function gridUnion(iv: readonly Interval[]): Interval[] {
  const cells = new Array<boolean>(GRID + 1).fill(false);
  for (const x of iv) for (let c = x.start; c < x.end; c++) cells[c] = true;
  const runs: Interval[] = [];
  for (let c = 0; c <= GRID; c++) {
    if (cells[c] && (c === 0 || !cells[c - 1])) runs.push({ start: c, end: c });
    if (cells[c]) runs[runs.length - 1].end = c + 1;
  }
  return runs;
}

describe('mergeIntervals', () => {
  it('equals the union read off an integer grid on 500 seeded sets', () => {
    for (let seed = 0; seed < 500; seed++) {
      const iv = randomIntervals(seed);
      expect(mergeIntervals(iv).merged, `seed ${seed}`).toEqual(gridUnion(iv));
    }
  });

  it('joins touching and identical intervals', () => {
    expect(mergeIntervals([{ start: 1, end: 3 }, { start: 3, end: 5 }]).merged).toEqual([{ start: 1, end: 5 }]);
    expect(mergeIntervals([{ start: 2, end: 6 }, { start: 2, end: 6 }]).merged).toEqual([{ start: 2, end: 6 }]);
  });

  it('writes an interval half-open', () => {
    expect(span({ start: 9, end: 10.5 })).toBe('[9, 10.5)');
  });
});
