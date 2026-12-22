import { describe, expect, it } from 'vitest';
import { EMPTY_WRITE_UP, afterRun, isWriteUps, repairWriteUp, writeUpStatus } from './progress';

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

describe('write-up records', () => {
  it('is todo until something is in it, and done only when the learner says so', () => {
    expect(writeUpStatus(undefined)).toBe('todo');
    expect(writeUpStatus({ ...EMPTY_WRITE_UP, text: { a: '  ' } })).toBe('todo');
    expect(writeUpStatus({ ...EMPTY_WRITE_UP, text: { a: 'x' } })).toBe('started');
    expect(writeUpStatus({ ...EMPTY_WRITE_UP, timer: { endsAt: null, leftMs: 1 } })).toBe('started');
    expect(writeUpStatus({ ...EMPTY_WRITE_UP, done: true })).toBe('done');
  });

  it('refuses stored data of the wrong shape', () => {
    expect(isWriteUps({ a: EMPTY_WRITE_UP })).toBe(true);
    for (const bad of [[], null, { a: {} }, { a: { ...EMPTY_WRITE_UP, text: { x: 1 } } }, { a: { ...EMPTY_WRITE_UP, picks: 'two-sum' } }, { a: { ...EMPTY_WRITE_UP, timer: { endsAt: 'soon', leftMs: 1 } } }]) {
      expect(isWriteUps(bad), JSON.stringify(bad)).toBe(false);
    }
  });
});

describe('repairWriteUp', () => {
  it('fills missing fields and keeps what was written', () => {
    expect(repairWriteUp({ done: false, text: { a: 'precious', b: 3 }, checks: ['q', 1] })).toEqual({ ...EMPTY_WRITE_UP, text: { a: 'precious' }, checks: ['q'] });
    expect(repairWriteUp('junk')).toBeUndefined();
  });
});
