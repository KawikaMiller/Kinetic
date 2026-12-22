import { describe, expect, it } from 'vitest';
import { MAX_INTERVALS, TIME_MAX } from '../../core/intervalInput';
import { expectCaption } from '../../core/testing/captions';
import { sceneElements, sharedSceneComponents } from '../../core/testing/sceneKeys';
import { FACTS } from './facts';
import { insertFrames, scanFrames } from './frames';
import lesson from './index';
import { isTidy } from './model';
import { INSERT_LIST, INSERT_PRESETS, MERGE_PRESETS, PAIR_PRESETS } from './presets';

describe('interval-basics', () => {
  it('every scene component carries its own key', () => {
    const els = sceneElements('interval-basics');
    expect(els).toHaveLength(3);
    expect(els.every((e) => e.keyed)).toBe(true);
    expect(sharedSceneComponents('interval-basics')).toEqual([]);
  });

  it('presets fit the timeline and the lane names', () => {
    const lists = [...PAIR_PRESETS, ...MERGE_PRESETS].map((p) => p.intervals).concat([[...INSERT_LIST, ...INSERT_PRESETS.map((p) => p.added)]]);
    for (const x of lists.flat()) {
      expect(x.start).toBeGreaterThanOrEqual(0);
      expect(x.end).toBeGreaterThan(x.start);
      expect(x.end).toBeLessThanOrEqual(TIME_MAX);
    }
    for (const p of MERGE_PRESETS) expect(p.intervals.length).toBeLessThanOrEqual(MAX_INTERVALS);
    expect(isTidy(INSERT_LIST)).toBe(true);
  });

  it('the try-this numbers are the ones claimed: each bug really changes the answer', () => {
    expect(FACTS.shuffledUnsorted).not.toBe(FACTS.shuffledUnion);
    expect(FACTS.nestedNewestEnd).not.toBe(FACTS.nestedUnion);
    expect(lesson.tryThis.join(' ')).toContain(FACTS.bridgeOut);
  });

  it('merge frames end by saying whether the output is right', () => {
    const list = MERGE_PRESETS[0].intervals;
    expect(scanFrames(list, { sorted: true, keepLaterEnd: true }).frames.at(-1)!.correct).toBe(true);
    const bad = scanFrames(list, { sorted: false, keepLaterEnd: true });
    expect(bad.frames.at(-1)!.correct).toBe(false);
    for (const f of bad.frames) expectCaption(f.say);
  });

  it('every insert preset narrates a frame per step and ends with the full output', () => {
    for (const p of INSERT_PRESETS) {
      const run = insertFrames(INSERT_LIST, p.added);
      for (const f of run.frames) expectCaption(f.say);
      expect(run.frames.at(-1)!.out).toEqual(run.out);
    }
  });
});
