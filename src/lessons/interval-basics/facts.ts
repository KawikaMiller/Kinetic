import { mergeIntervals } from '../sweep-line/intervals';
import { span } from '../sweep-line/frames';
import { insertSteps, scan } from './model';
import { INSERT_LIST, INSERT_PRESETS, MERGE_PRESETS, PAIR_PRESETS } from './presets';

const list = (xs: readonly { start: number; end: number }[]) => xs.map(span).join(', ');
const last = <T,>(xs: readonly T[]) => xs[xs.length - 1];
const preset = <T extends { id: string }>(all: readonly T[], id: string) => all.find((p) => p.id === id)!;

const shuffled = preset(MERGE_PRESETS, 'shuffled').intervals;
const nested = preset(MERGE_PRESETS, 'nested').intervals;
const bridge = preset(INSERT_PRESETS, 'bridge').added;

/** Every number the try-this lines quote, computed from the models the scenes run. */
export const FACTS = {
  touching: list(preset(PAIR_PRESETS, 'touching').intervals),
  shuffledUnion: list(mergeIntervals(shuffled).merged),
  shuffledUnsorted: list(last(scan(shuffled, { sorted: false, keepLaterEnd: true })).out),
  nestedUnion: list(mergeIntervals(nested).merged),
  nestedNewestEnd: list(last(scan(nested, { sorted: true, keepLaterEnd: false })).out),
  bridge: span(bridge),
  bridgeOut: list(last(insertSteps(INSERT_LIST, bridge)).out),
};
