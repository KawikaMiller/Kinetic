import { describe, expect, it } from 'vitest';
import { afterRun } from './progress';

describe('afterRun', () => {
  it('starts a record on the first run', () => {
    expect(afterRun(undefined, 3, 10)).toEqual({ solved: false, attempts: 1, passed: 3, total: 10 });
  });

  it('marks a drill solved when every case passes', () => {
    expect(afterRun({ solved: false, attempts: 2, passed: 9, total: 10 }, 10, 10)).toEqual({ solved: true, attempts: 3, passed: 10, total: 10 });
  });

  it('never un-solves a drill, even if a later run regresses', () => {
    const solved = afterRun(undefined, 10, 10);
    expect(afterRun(solved, 4, 10)).toMatchObject({ solved: true, attempts: 2, passed: 4 });
  });

  it('does not count an empty run as solved', () => {
    expect(afterRun(undefined, 0, 0).solved).toBe(false);
  });
});
