/** A half-open interval [start, end): an interval ending at 10 and one starting at 10 do not overlap. */
export interface Interval {
  start: number;
  end: number;
}

/** Sort by start, then end (stable and total, so identical intervals stay together). */
export const byStart = (a: Interval, b: Interval) => a.start - b.start || a.end - b.end;

/** "[9, 10.5)": the half-open way an interval is written in captions. */
export const span = (x: Interval) => `[${x.start}, ${x.end})`;

export const sameList = (a: readonly Interval[], b: readonly Interval[]) =>
  a.length === b.length && a.every((x, i) => x.start === b[i].start && x.end === b[i].end);

/** Letter names by input position, shared by the timeline labels and the captions. */
export const INTERVAL_NAMES = 'abcdefghij';

export interface MergeStep {
  /** Index into the sorted list. */
  index: number;
  interval: Interval;
  /** What the sweep did with it. */
  action: 'open' | 'extend' | 'close-and-open';
  /** Merged output after this step, with the last entry still open. */
  merged: Interval[];
}

export interface MergeResult {
  merged: Interval[];
  sorted: Interval[];
  /** Original index of each sorted interval. */
  order: number[];
  steps: MergeStep[];
}

/**
 * Merge intervals into their union. Touching intervals join ([1,3) and [3,5) become [1,5)) because that is exactly their union;
 * counting rooms uses the opposite reading, where touching intervals do not overlap.
 */
export function mergeIntervals(input: readonly Interval[]): MergeResult {
  const order = input.map((_, i) => i).sort((a, b) => byStart(input[a], input[b]) || a - b);
  const sorted = order.map((i) => input[i]);
  const merged: Interval[] = [];
  const steps: MergeStep[] = [];
  sorted.forEach((iv, index) => {
    const last = merged[merged.length - 1];
    let action: MergeStep['action'] = 'open';
    if (last && iv.start <= last.end) {
      last.end = Math.max(last.end, iv.end);
      action = 'extend';
    } else {
      merged.push({ ...iv });
      action = last ? 'close-and-open' : 'open';
    }
    steps.push({ index, interval: iv, action, merged: merged.map((m) => ({ ...m })) });
  });
  return { merged, sorted, order, steps };
}
