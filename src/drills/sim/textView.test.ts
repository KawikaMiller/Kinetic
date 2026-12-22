import { describe, expect, it } from 'vitest';
import { countedText } from './textView.ts';

describe('countedText', () => {
  it('narrows, searches and compares without copying', () => {
    const { view, copies } = countedText('ab;cd');
    const tail = view.slice(3);
    expect(tail.length).toBe(2);
    expect(tail.equals('cd')).toBe(true);
    expect(tail.equals('c')).toBe(false);
    expect(view.indexOf(';')).toBe(2);
    expect(view.slice(0, 2).indexOf(';')).toBe(-1);
    expect(view.codeAt(0)).toBe(97);
    expect(() => tail.codeAt(2)).toThrow(RangeError);
    expect(copies()).toBe(0);
  });

  it('counts every string made, from any window', () => {
    const { view, copies } = countedText('abc');
    expect(String(view.slice(1))).toBe('bc');
    expect(`${view}`).toBe('abc');
    expect(copies()).toBe(2);
  });
});
