import { intervalList, MAX_INTERVALS, type IntervalPreset } from '../../core/intervalInput';
import { snapDragged, type DragSource } from '../../core/plot';
import type { HSeg, VSeg } from './segments';

export const MAX_SEGMENTS = 8;
export const INTERVAL_PRESETS: IntervalPreset[] = [
  { id: 'day', label: 'A calendar day', intervals: intervalList([9, 10.5], [10, 11], [13, 14.5], [14, 15], [9.5, 10.5], [16, 17]) },
  { id: 'nested', label: 'Nested', intervals: intervalList([1, 10], [2, 5], [3, 4], [6, 8]) },
  { id: 'touching', label: 'Touching', intervals: intervalList([1, 3], [3, 5], [5, 7], [8, 9]) },
  { id: 'identical', label: 'Identical', intervals: intervalList([2, 6], [2, 6], [2, 6]) },
];

/** Where each scene opens (pure data, so a test can walk the try-this lines). */
export const OPENING = {
  merge: INTERVAL_PRESETS[0].intervals,
  rooms: intervalList([9, 10], [10, 11], [9.5, 10.5]),
  select: intervalList([1, 4], [3, 5], [0, 6], [5, 7], [3, 9], [5, 9], [6, 10], [8, 11], [8, 12], [2, 14], [12, 16]).slice(0, MAX_INTERVALS),
} as const;

export const ROOMS_PRESETS: IntervalPreset[] = [
  { id: 'meetings', label: 'The back-to-back trio', intervals: [...OPENING.rooms] },
  ...INTERVAL_PRESETS.filter((p) => p.id !== 'nested'),
];

export const SELECT_PRESETS: IntervalPreset[] = [
  { id: 'classic', label: `${OPENING.select.length} activities`, intervals: [...OPENING.select] },
  { id: 'touching', label: 'Touching', intervals: INTERVAL_PRESETS[2].intervals },
  { id: 'identical', label: 'Identical', intervals: INTERVAL_PRESETS[3].intervals },
];

// ── segments ─────────────────────────────────────────────────────────────

export const GRID = 12;

/** A segment end snapped to the grid (an arrow key moves one cell). */
export function snapCell(prev: number, next: number, via?: DragSource): number {
  return snapDragged(prev, next, (v) => Math.min(GRID, Math.max(0, Math.round(v))), 1, via);
}

export interface SegSet {
  hs: HSeg[];
  vs: VSeg[];
}

export interface SegPreset {
  id: string;
  label: string;
  set: SegSet;
}

export const SEG_PRESETS: SegPreset[] = [
  {
    id: 'sparse',
    label: 'A few crossings',
    set: {
      hs: [{ y: 2, x0: 1, x1: 6 }, { y: 5, x0: 3, x1: 10 }, { y: 8, x0: 0, x1: 4 }, { y: 10, x0: 6, x1: 11 }],
      vs: [{ x: 2, y0: 1, y1: 6 }, { x: 5, y0: 4, y1: 9 }, { x: 8, y0: 3, y1: 11 }, { x: 11, y0: 0, y1: 3 }],
    },
  },
  {
    id: 'touching',
    label: 'Touches and T-junctions',
    set: {
      hs: [{ y: 3, x0: 1, x1: 5 }, { y: 6, x0: 5, x1: 9 }, { y: 9, x0: 2, x1: 7 }],
      vs: [{ x: 5, y0: 3, y1: 6 }, { x: 9, y0: 1, y1: 6 }, { x: 2, y0: 9, y1: 11 }, { x: 7, y0: 4, y1: 8 }],
    },
  },
];

export const SEG_OPEN: SegSet = SEG_PRESETS[0].set;
