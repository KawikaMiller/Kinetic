import { describe, expect, it } from 'vitest';
import { TIME_MAX, dragInterval, formatIntervals, intervalList, parseIntervals, snapTime } from './intervalInput';
import { nudgePoint, plotFrame } from './plot';

const iv = (start: number, end: number) => ({ start, end });
const DAY = intervalList([9, 10.5], [10, 11], [13, 14.5]);

describe('interval input', () => {
  it('typed lists: zero-length, reversed, non-numeric, off-timeline, empty and over-long lists are refused with a sentence', () => {
    expect(parseIntervals('9-10, 10-11.5')).toEqual({ ok: true, intervals: [iv(9, 10), iv(10, 11.5)] });
    expect(parseIntervals('5-5')).toMatchObject({ ok: false });
    expect((parseIntervals('5-5') as { error: string }).error).toContain('zero length');
    const back = parseIntervals('9-10, 8-3, 12-13');
    expect(back).toMatchObject({ ok: false });
    expect(!back.ok && back.swapOffer).toEqual([iv(9, 10), iv(3, 8), iv(12, 13)]);
    for (const bad of ['', 'a-b', '9', '9-', '-3', '9-25', '30-31', '1e1-12', '9-10-11']) expect(parseIntervals(bad).ok, bad).toBe(false);
    const eleven = Array.from({ length: 11 }, (_, i) => `${i}-${i + 1}`).join(', ');
    expect(parseIntervals(eleven)).toMatchObject({ ok: false });
    expect(parseIntervals(formatIntervals(DAY))).toEqual({ ok: true, intervals: DAY });
  });

  it('dragging snaps to half an hour and stays inside the timeline', () => {
    expect(snapTime(9.3)).toBe(9.5);
    expect(snapTime(-4)).toBe(0);
    expect(snapTime(99)).toBe(24);
  });

  it('one ArrowRight on an interval handle moves it exactly half an hour', () => {
    const axis = { domain: [0, TIME_MAX] as [number, number] };
    const { xs, ys } = plotFrame(680, 200, { top: 10, right: 10, bottom: 30, left: 40 }, axis, axis);
    const cur = { start: 9, end: 12 };
    const [x] = nudgePoint([cur.start, 1], 'ArrowRight', xs, ys)!;
    expect(dragInterval(cur, 'start', x, 'key')).toEqual({ start: 9.5, end: 12 });
    expect(dragInterval(cur, 'end', nudgePoint([cur.end, 1], 'ArrowLeft', xs, ys)![0], 'key')).toEqual({ start: 9, end: 11.5 });
  });

  it('holds a handle half a unit from the other end', () => {
    expect(dragInterval({ start: 9, end: 9.5 }, 'end', 9.4, 'key')).toEqual({ start: 9, end: 9.5 });
    expect(dragInterval({ start: 9, end: 10 }, 'start', 12)).toEqual({ start: 9.5, end: 10 });
  });
});
