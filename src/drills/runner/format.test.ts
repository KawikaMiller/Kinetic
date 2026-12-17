import { describe, expect, it } from 'vitest';
import { deepEqual } from './deepEqual.ts';
import { formatArgs, formatValue } from './format.ts';

describe('formatValue', () => {
  it('prints primitives the way code would write them', () => {
    expect(formatValue(null)).toBe('null');
    expect(formatValue(undefined)).toBe('undefined');
    expect(formatValue('hi')).toBe('"hi"');
    expect(formatValue(12n)).toBe('12n');
    expect(formatValue(-0)).toBe('-0');
    expect(formatValue(Number.NaN)).toBe('NaN');
  });

  it('elides long arrays and strings so a huge input stays readable', () => {
    expect(formatValue([1, 2, 3])).toBe('[1, 2, 3]');
    expect(formatValue(Array.from({ length: 200_000 }, (_, i) => i))).toBe('[0, 1, 2, 3, 4, 5, 6, 7, … 199992 more]');
    expect(formatValue('a'.repeat(100))).toBe(`"${'a'.repeat(40)}"… (100 chars)`);
  });

  it('nests, and stops at a depth limit', () => {
    expect(formatValue([[1], [2, 3]])).toBe('[[1], [2, 3]]');
    expect(formatValue([[[[1]]]])).toBe('[[[[…]]]]');
    expect(formatValue({ a: 1, b: [2] })).toBe('{ a: 1, b: [2] }');
  });

  it('lists the arguments of a call', () => {
    expect(formatArgs([[2, 7], 9])).toBe('[2, 7], 9');
  });
});

describe('deepEqual', () => {
  it('compares arrays and objects by content', () => {
    expect(deepEqual([1, [2, 3]], [1, [2, 3]])).toBe(true);
    expect(deepEqual([1, 2], [1, 2, 3])).toBe(false);
    expect(deepEqual({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true);
    expect(deepEqual({ a: 1 }, { a: 1, b: undefined })).toBe(false);
  });

  it('treats NaN as equal to NaN, and an array as different from an object', () => {
    expect(deepEqual(Number.NaN, Number.NaN)).toBe(true);
    expect(deepEqual([], {})).toBe(false);
    expect(deepEqual(null, {})).toBe(false);
    expect(deepEqual(1, '1')).toBe(false);
  });

  it('does not tell 0 from -0 (a learner cannot control which they get)', () => {
    expect(deepEqual(0, -0)).toBe(true);
  });
});
