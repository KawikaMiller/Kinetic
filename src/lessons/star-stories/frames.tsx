import type { Frame } from '../../core/types';
import { PARTS, type PartId } from './model';
import type { Example } from './stories';

export interface TellingFrame extends Frame {
  /** How many parts have been told so far (0 to 4). */
  told: number;
  /** The part being told now, or null in the opening and closing frames. */
  current: PartId | null;
}

export function tellingFrames(example: Example): TellingFrame[] {
  return [
    { told: 0, current: null, say: <>"{example.question}" Two invented people answer. Step through their stories part by part.</> },
    ...PARTS.map((p, i): TellingFrame => ({
      told: i + 1,
      current: p.id,
      hold: 3,
      say: <><b>{p.name}.</b> {example.why[p.id]}</>,
    })),
    {
      told: PARTS.length,
      current: null,
      say: <>Both tellings are done. Compare the bars: where did each person spend their words? Then read the same word-count checks for each.</>,
    },
  ];
}
