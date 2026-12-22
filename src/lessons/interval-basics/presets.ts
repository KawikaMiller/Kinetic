import type { IntervalPreset } from '../../core/intervalInput';
import type { Interval } from '../../core/intervals';

const iv = (...pairs: [number, number][]): Interval[] => pairs.map(([start, end]) => ({ start, end }));

/** Each pair is [a, b]. */
export const PAIR_PRESETS: IntervalPreset[] = [
  { id: 'partial', label: 'Partly over', intervals: iv([4, 12], [9, 18]) },
  { id: 'a-first', label: 'a, gap, b', intervals: iv([3, 8], [12, 19]) },
  { id: 'b-first', label: 'b, gap, a', intervals: iv([14, 20], [4, 10]) },
  { id: 'touching', label: 'Touching', intervals: iv([4, 11], [11, 18]) },
  { id: 'contains', label: 'b inside a', intervals: iv([4, 19], [9, 13]) },
  { id: 'same', label: 'Identical', intervals: iv([7, 15], [7, 15]) },
];

export const MERGE_PRESETS: IntervalPreset[] = [
  { id: 'shuffled', label: 'Out of order', intervals: iv([13, 16], [2, 5], [9, 11], [4, 7], [15, 18]) },
  { id: 'nested', label: 'One inside another', intervals: iv([1, 10], [2, 4], [6, 8], [12, 15], [14, 17]) },
  { id: 'chain', label: 'A touching chain', intervals: iv([7, 9], [3, 5], [5, 7], [12, 14]) },
];

export const INSERT_LIST: Interval[] = iv([1, 3], [5, 7], [9, 11], [15, 17], [20, 22]);

export const INSERT_PRESETS: { id: string; label: string; added: Interval }[] = [
  { id: 'bridge', label: 'Bridges two', added: { start: 6, end: 13 } },
  { id: 'gap', label: 'Fits a gap', added: { start: 12, end: 14 } },
  { id: 'touch', label: 'Touches both sides', added: { start: 11, end: 15 } },
  { id: 'first', label: 'Before everything', added: { start: 0, end: 0.5 } },
  { id: 'last', label: 'After everything', added: { start: 23, end: 24 } },
  { id: 'all', label: 'Swallows all', added: { start: 0, end: 24 } },
];
