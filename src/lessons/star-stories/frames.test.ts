import { describe, expect, it } from 'vitest';
import { tellingFrames } from './frames';
import { EXAMPLES } from './stories';

describe('tellingFrames', () => {
  it.each(EXAMPLES)('$id: opens empty, tells one part at a time and closes with all four', (e) => {
    const frames = tellingFrames(e);
    expect(frames.map((f) => f.told)).toEqual([0, 1, 2, 3, 4, 4]);
    expect(frames.map((f) => f.current)).toEqual([null, 's', 't', 'a', 'r', null]);
    expect(frames.every((f) => f.say !== undefined)).toBe(true);
  });
});
