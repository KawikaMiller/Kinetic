import type { Interval } from './intervals';
import { parseBoundedDecimal } from './parse';
import { snapDragged, type DragSource } from './plot';

/** The limits, typed-list parser and handle dragging behind the interval timeline (components/intervals). */
export const TIME_MAX = 24;
export const MAX_INTERVALS = 10;
/** Dragging snaps to half an hour. */
export const SNAP = 0.5;

export interface IntervalPreset {
  id: string;
  label: string;
  intervals: Interval[];
}

/** `intervalList([9, 10], [10, 11])`: preset data written compactly. */
export const intervalList = (...pairs: [number, number][]): Interval[] => pairs.map(([start, end]) => ({ start, end }));

export const formatIntervals = (list: readonly Interval[]): string => list.map((x) => `${x.start}-${x.end}`).join(', ');

export type IntervalParse = { ok: true; intervals: Interval[] } | { ok: false; error: string; swapOffer?: Interval[] };

const message = (what: string) => ({
  empty: `Type a ${what}.`,
  invalid: (typed: string) => `"${typed}" is not a number: use plain digits like 9 or 10.5.`,
  tooSmall: () => `A ${what} below 0 is off the timeline (0 to ${TIME_MAX}): refused, not clamped.`,
  tooBig: () => `A ${what} above ${TIME_MAX} is off the timeline (0 to ${TIME_MAX}): refused, not clamped.`,
});

/** A typed list "start-end, start-end": plain decimals, start before end, up to MAX_INTERVALS, inside the timeline. */
export function parseIntervals(text: string): IntervalParse {
  const parts = text.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return { ok: false, error: 'Type at least one interval like 9-10.' };
  if (parts.length > MAX_INTERVALS) return { ok: false, error: `The timeline keeps up to ${MAX_INTERVALS} intervals; you typed ${parts.length}.` };
  const out: Interval[] = [];
  for (const part of parts) {
    const m = /^([0-9.]+)\s*-\s*([0-9.]+)$/.exec(part);
    if (!m) return { ok: false, error: `"${part}" is not a pair like 9-10: type start-end with plain numbers.` };
    const s = parseBoundedDecimal(m[1], { min: 0, max: TIME_MAX, messages: message('start') });
    if (!s.ok) return { ok: false, error: `${part}: ${s.error}` };
    const e = parseBoundedDecimal(m[2], { min: 0, max: TIME_MAX, messages: message('end') });
    if (!e.ok) return { ok: false, error: `${part}: ${e.error}` };
    if (s.value === e.value) return { ok: false, error: `${part} has zero length: an interval [start, end) with start equal to end is empty, so it is refused.` };
    if (s.value > e.value) {
      const fixed = parseIntervals(parts.map((p) => (p === part ? `${e.value}-${s.value}` : p)).join(', '));
      return { ok: false, error: `${part} runs backwards: the end must come after the start. Use ${e.value}-${s.value}?`, swapOffer: fixed.ok ? fixed.intervals : undefined };
    }
    out.push({ start: s.value, end: e.value });
  }
  return { ok: true, intervals: out };
}

export const snapTime = (v: number) => Math.min(TIME_MAX, Math.max(0, Math.round(v / SNAP) * SNAP));

/**
 * One handle dragged to `time`: snapped to half an hour (an arrow key moves one half hour), and a
 * zero-length or backwards result is held half a unit from the other end.
 */
export function dragInterval(cur: Interval, end: 'start' | 'end', time: number, via?: DragSource): Interval {
  const t = snapDragged(cur[end], time, snapTime, SNAP, via);
  return end === 'start' ? { start: Math.min(t, cur.end - SNAP), end: cur.end } : { start: cur.start, end: Math.max(t, cur.start + SNAP) };
}
