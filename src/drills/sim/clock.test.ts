import { describe, expect, it } from 'vitest';
import { manualClock } from './clock.ts';

describe('manualClock', () => {
  it('moves only when advanced', () => {
    const clock = manualClock(100);
    expect(clock.now()).toBe(100);
    clock.advance(50);
    expect(clock.now()).toBe(150);
  });

  it('refuses to go backwards', () => {
    expect(() => manualClock().advance(-1)).toThrow(RangeError);
  });
});
