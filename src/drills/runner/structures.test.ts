import { describe, expect, it } from 'vitest';
import { listFrom, listValues, treeFrom } from './structures.ts';

describe('listFrom / listValues', () => {
  it('round-trips, including the empty list', () => {
    expect(listValues(listFrom([1, 2, 3]))).toEqual([1, 2, 3]);
    expect(listFrom([])).toBeNull();
  });

  it('links the tail back when asked, and reading such a list throws', () => {
    const head = listFrom([1, 2, 3], 1);
    expect(head?.next?.next?.next).toBe(head?.next);
    expect(() => listValues(head)).toThrow(/never ends/);
  });
});

describe('treeFrom', () => {
  it('fills children level by level, skipping nulls', () => {
    const root = treeFrom([3, 9, 20, null, null, 15, 7]);
    expect(root?.left?.val).toBe(9);
    expect(root?.left?.left).toBeNull();
    expect(root?.right?.left?.val).toBe(15);
    expect(root?.right?.right?.val).toBe(7);
  });

  it('gives an empty tree for no levels or a null root', () => {
    expect(treeFrom([])).toBeNull();
    expect(treeFrom([null])).toBeNull();
  });
});
