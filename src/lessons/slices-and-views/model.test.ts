import { describe, expect, it } from 'vitest';
import { mulberry32, randInt } from '../../core/random';
import {
  aliases, allocate, cellOf, copiedAfter, copySlice, copyingCharsFormula, createHeap, csvFields, emptyHeap, INT_BYTES,
  parseCsvCopying, parseCsvViewing, read, resize, toArray, uniformCsv, viewSlice, write,
} from './model';

const VALUES = [10, 20, 30, 40, 50, 60, 70, 80];

describe('copy and view slices', () => {
  it('a view aliases the original: a write through it shows up in the array', () => {
    const { heap, whole } = createHeap(VALUES);
    const view = viewSlice(whole, 2, 3);
    const after = write(heap, view, 0, 99);
    expect(read(after, whole, 2)).toBe(99);
    expect(toArray(after, view)).toEqual([99, 40, 50]);
  });

  it('a write to the array shows up in the view', () => {
    const { heap, whole } = createHeap(VALUES);
    const view = viewSlice(whole, 2, 3);
    expect(toArray(write(heap, whole, 3, 7), view)).toEqual([30, 7, 50]);
  });

  it('a copy does not alias: writes on either side stay on that side', () => {
    const { heap, whole } = createHeap(VALUES);
    const { heap: h1, slice: copy } = copySlice(heap, whole, 2, 3);
    const h2 = write(h1, copy, 0, 77);
    expect(read(h2, whole, 2)).toBe(30);
    const h3 = write(h2, whole, 3, 5);
    expect(toArray(h3, copy)).toEqual([77, 40, 50]);
    expect(aliases(copy, whole)).toBe(false);
  });

  it('only the copy touches the bill', () => {
    const { heap, whole } = createHeap(VALUES);
    expect(heap).toMatchObject({ arraysAllocated: 1, elementsCopied: 0, bytesAllocated: 8 * INT_BYTES });
    viewSlice(whole, 2, 3);
    const { heap: h1 } = copySlice(heap, whole, 2, 3);
    expect(h1).toMatchObject({ arraysAllocated: 2, elementsCopied: 3, bytesAllocated: 11 * INT_BYTES });
  });

  it('views of views stay on the one store, and ranges are relative to the slice', () => {
    const { heap, whole } = createHeap(VALUES);
    const outer = viewSlice(whole, 2, 5);
    const inner = viewSlice(outer, 1, 2);
    expect(inner).toEqual({ store: 0, start: 3, length: 2 });
    expect(toArray(heap, inner)).toEqual([40, 50]);
  });

  it('aliases() is true exactly for overlapping windows on one store', () => {
    const { whole } = createHeap(VALUES);
    const a = viewSlice(whole, 0, 3);
    expect(aliases(a, viewSlice(whole, 2, 3))).toBe(true);
    expect(aliases(a, viewSlice(whole, 3, 3))).toBe(false);
    expect(cellOf(viewSlice(whole, 2, 3), 1)).toEqual(cellOf(whole, 3));
  });

  it('allocate counts an array but not a copy', () => {
    const { heap } = allocate(emptyHeap(), [1, 2, 3]);
    expect(heap).toMatchObject({ arraysAllocated: 1, elementsCopied: 0, bytesAllocated: 3 * INT_BYTES });
  });

  it('refuses out-of-range slices', () => {
    const { heap, whole } = createHeap(VALUES);
    expect(() => viewSlice(whole, 6, 3)).toThrow(RangeError);
    expect(() => copySlice(heap, whole, -1, 2)).toThrow(RangeError);
    expect(() => read(heap, viewSlice(whole, 0, 3), 3)).toThrow(RangeError);
  });

  it('resize makes a new array: the old view keeps looking at the old one', () => {
    const { heap, whole } = createHeap([1, 2, 3, 4, 5, 6]);
    const view = viewSlice(whole, 1, 3);
    const { heap: h1, slice: bigger } = resize(heap, whole, 8);
    expect(toArray(h1, bigger)).toEqual([1, 2, 3, 4, 5, 6, 0, 0]);
    expect(h1.elementsCopied).toBe(6);
    expect(aliases(view, bigger)).toBe(false);
    const h2 = write(h1, bigger, 2, 0);
    expect(toArray(h2, view)).toEqual([2, 3, 4]);
  });
});

describe('parsing a comma-separated list', () => {
  /** An independent oracle: the code as it reads, with real Substring calls, counting what they create. */
  function naive(text: string): { sum: number; charsCopied: number; allocations: number } {
    let rest = text;
    let sum = 0;
    let charsCopied = 0;
    let allocations = 0;
    while (rest.length > 0) {
      const c = rest.indexOf(',');
      let token = rest;
      if (c >= 0) {
        token = rest.substring(0, c);
        charsCopied += token.length;
        allocations++;
      }
      sum += Number(token);
      if (c < 0) break;
      rest = rest.substring(c + 1);
      charsCopied += rest.length;
      allocations++;
    }
    return { sum, charsCopied, allocations };
  }

  const randomText = (rnd: () => number) =>
    Array.from({ length: randInt(1, 12, rnd) }, () => String(randInt(0, 10 ** randInt(1, 4, rnd) - 1, rnd))).join(',');

  it('the counter matches an implementation that really calls Substring', () => {
    const rnd = mulberry32(7);
    for (let t = 0; t < 300; t++) {
      const text = randomText(rnd);
      expect(parseCsvCopying(text)).toEqual(naive(text));
    }
  });

  it('both strategies give the same sum, the real one', () => {
    const rnd = mulberry32(11);
    for (let t = 0; t < 300; t++) {
      const text = randomText(rnd);
      const expected = text.split(',').reduce((a, b) => a + Number(b), 0);
      expect(parseCsvCopying(text).sum).toBe(expected);
      expect(parseCsvViewing(text).sum).toBe(expected);
    }
  });

  it('the view strategy copies 0 characters and allocates 0 strings', () => {
    for (const text of ['5', '1,2,3', uniformCsv(500, 3)]) {
      expect(parseCsvViewing(text)).toMatchObject({ charsCopied: 0, allocations: 0 });
    }
  });

  it('matches the closed form (w+1)·k(k−1)/2 + (k−1)(w−1) for every k and width tried', () => {
    for (let width = 1; width <= 5; width++) {
      for (let k = 1; k <= 80; k++) {
        const cost = parseCsvCopying(uniformCsv(k, width));
        expect(cost.charsCopied).toBe(copyingCharsFormula(k, width));
        expect(cost.allocations).toBe(2 * (k - 1));
      }
    }
  });

  it('one-digit fields copy exactly k(k−1) characters', () => {
    for (let k = 1; k <= 60; k++) expect(parseCsvCopying(uniformCsv(k, 1)).charsCopied).toBe(k * (k - 1));
  });

  it('grows quadratically: ten times the fields is about a hundred times the copying', () => {
    const small = parseCsvCopying(uniformCsv(100, 3)).charsCopied;
    const big = parseCsvCopying(uniformCsv(1000, 3)).charsCopied;
    expect(big / small).toBeGreaterThan(95);
    expect(big / small).toBeLessThan(105);
  });

  it('copiedAfter() runs up to the full bill, one field at a time', () => {
    const text = '4,12,7,30,9,5';
    const total = parseCsvCopying(text);
    expect(copiedAfter(text, 0)).toEqual({ charsCopied: 0, allocations: 0 });
    expect(copiedAfter(text, csvFields(text).length)).toEqual({ charsCopied: total.charsCopied, allocations: total.allocations });
    let previous = 0;
    for (let done = 1; done <= 6; done++) {
      const { charsCopied } = copiedAfter(text, done);
      expect(charsCopied).toBeGreaterThanOrEqual(previous);
      previous = charsCopied;
    }
  });

  it('csvFields finds the fields and refuses empty ones', () => {
    expect(csvFields('4,12,7')).toEqual([{ start: 0, end: 1 }, { start: 2, end: 4 }, { start: 5, end: 6 }]);
    expect(() => csvFields('1,,2')).toThrow(RangeError);
  });
});
