import type { Interval } from '../sweep-line/intervals';

/** Whether touching ends count: half-open [start, end) says no, closed [start, end] says yes. */
export type Convention = 'half-open' | 'closed';

/** The two halves of the overlap test for non-empty intervals: each must start before the other ends. */
export function overlapTest(a: Interval, b: Interval, convention: Convention) {
  const before = (start: number, end: number) => (convention === 'closed' ? start <= end : start < end);
  const aStartsInTime = before(a.start, b.end);
  const bStartsInTime = before(b.start, a.end);
  return { aStartsInTime, bStartsInTime, overlaps: aStartsInTime && bStartsInTime };
}

/** The stretch both cover (a single point when closed intervals only touch), or null. */
export function sharedPart(a: Interval, b: Interval, convention: Convention): Interval | null {
  if (!overlapTest(a, b, convention).overlaps) return null;
  return { start: Math.max(a.start, b.start), end: Math.min(a.end, b.end) };
}

export interface ScanOptions {
  /** Visit the intervals by start; false visits them as typed (the first bug). */
  sorted: boolean;
  /** A joining interval keeps the later end; false takes its own end (the second bug). */
  keepLaterEnd: boolean;
}

export interface ScanStep {
  /** Index in the input list. */
  id: number;
  joined: boolean;
  /** The output block the interval was compared with, before this step. */
  last: Interval | null;
  out: Interval[];
}

/** One pass that compares each interval with the last output block only. Touching joins: that is the union. */
export function scan(input: readonly Interval[], { sorted, keepLaterEnd }: ScanOptions): ScanStep[] {
  const order = input.map((_, i) => i);
  if (sorted) order.sort((a, b) => input[a].start - input[b].start || a - b);
  let out: Interval[] = [];
  return order.map((id) => {
    const x = input[id];
    const last = out.length ? out[out.length - 1] : null;
    const joined = last !== null && x.start <= last.end;
    out = joined
      ? [...out.slice(0, -1), { start: last.start, end: keepLaterEnd ? Math.max(last.end, x.end) : x.end }]
      : [...out, { ...x }];
    return { id, joined, last, out };
  });
}

export type Phase = 'before' | 'absorb' | 'after';

export interface InsertStep {
  phase: Phase;
  /** Index in the list, or null for the step that writes the new block out. */
  id: number | null;
  /** The new block as grown so far. */
  block: Interval;
  /** Output so far, the block included once it has been written. */
  out: Interval[];
}

/** True when the list is sorted by start with a real gap between neighbours. */
export const isTidy = (list: readonly Interval[]) => list.every((x, i) => i === 0 || list[i - 1].end < x.start);

/** Insert into a tidy list in one pass with no sort: copy what ends earlier, absorb what reaches the block, copy the rest. */
export function insertSteps(list: readonly Interval[], added: Interval): InsertStep[] {
  const steps: InsertStep[] = [];
  let block = { ...added };
  let out: Interval[] = [];
  let written = false;
  const write = () => {
    written = true;
    out = [...out, block];
    steps.push({ phase: 'absorb', id: null, block, out });
  };
  list.forEach((x, id) => {
    if (x.end < added.start) {
      out = [...out, x];
      steps.push({ phase: 'before', id, block, out });
    } else if (x.start <= block.end) {
      block = { start: Math.min(block.start, x.start), end: Math.max(block.end, x.end) };
      steps.push({ phase: 'absorb', id, block, out });
    } else {
      if (!written) write();
      out = [...out, x];
      steps.push({ phase: 'after', id, block, out });
    }
  });
  if (!written) write();
  return steps;
}
