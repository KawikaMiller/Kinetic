import { describe, expect, it } from 'vitest';
import { announcement, clockText, isLive, pauseTimer, remainingMs, startTimer } from './countdown';

const TOTAL = 45 * 60_000;
const T0 = 1_000_000;
const at = (minutes: number, seconds = 0) => T0 + minutes * 60_000 + seconds * 1000;

describe('countdown', () => {
  it('counts down from the start and stops at zero', () => {
    const t = startTimer(null, TOTAL, T0);
    expect(remainingMs(t, TOTAL, at(10))).toBe(35 * 60_000);
    expect(remainingMs(t, TOTAL, at(100))).toBe(0);
  });

  it('holds its time while paused and resumes from there', () => {
    const paused = pauseTimer(startTimer(null, TOTAL, T0), TOTAL, at(5));
    expect(remainingMs(paused, TOTAL, at(30))).toBe(40 * 60_000);
    expect(remainingMs(startTimer(paused, TOTAL, at(30)), TOTAL, at(31))).toBe(39 * 60_000);
  });

  it('starts over after running out, and never exceeds the total', () => {
    const done = startTimer(null, TOTAL, T0);
    expect(remainingMs(startTimer(done, TOTAL, at(60)), TOTAL, at(60))).toBe(TOTAL);
    expect(remainingMs({ endsAt: null, leftMs: TOTAL * 9 }, TOTAL, T0)).toBe(TOTAL);
  });

  it('formats as minutes and seconds, rounding up', () => {
    expect(clockText(TOTAL)).toBe('45:00');
    expect(clockText(61_001)).toBe('1:02');
    expect(clockText(1)).toBe('0:01');
    expect(clockText(0)).toBe('0:00');
  });

  it('announces milestones, not seconds', () => {
    const t = startTimer(null, TOTAL, T0);
    const heard = new Set(Array.from({ length: 45 * 60 + 1 }, (_, s) => announcement(t, TOTAL, T0 + s * 1000, TOTAL)));
    expect([...heard]).toEqual(['Timer running with 45:00 left.', ...[40, 35, 30, 25, 20, 15, 10, 5].map((m) => `${m} minutes left.`), 'One minute left.', 'Time is up.']);
    expect(announcement(t, TOTAL, at(35), TOTAL)).toBe('10 minutes left.');
    expect(announcement(pauseTimer(t, TOTAL, at(1)), TOTAL, at(9), TOTAL)).toBe('Timer paused with 44:00 left.');
    expect(announcement(null, TOTAL, T0, TOTAL)).toBe('');
  });

  it('reads the real time on resume or return, not a milestone that was never crossed', () => {
    const t = startTimer({ endsAt: null, leftMs: 36 * 60_000 }, TOTAL, T0);
    expect(announcement(t, TOTAL, T0, 36 * 60_000)).toBe('Timer running with 36:00 left.');
    expect(announcement(t, TOTAL, at(1), 36 * 60_000)).toBe('35 minutes left.');
    expect(announcement(t, TOTAL, at(35, 30), 30_000)).toBe('Timer running with 0:30 left.');
  });

  it('counts a set as live while running and for an hour after it runs out', () => {
    const t = startTimer(null, TOTAL, T0);
    expect([isLive(t, at(1)), isLive(t, at(100)), isLive(t, at(106)), isLive(pauseTimer(t, TOTAL, at(1)), at(1)), isLive(null, T0)]).toEqual([true, true, false, false, false]);
  });
});
