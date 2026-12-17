import { describe, expect, it } from 'vitest';
import { expectCaption } from '../../core/testing/captions';
import type { Frame } from '../../core/types';
import { copyViewFrames, staleFrames } from './frames';
import { retentionFrames, stackFrames } from './gotchaFrames';
import { parseCsvCopying, read, toArray, viewSlice } from './model';
import { parseFrames, SAMPLE_CSV } from './parseFrames';

const everyFrameSpeaks = (frames: Frame[]) => frames.forEach((f) => expect(() => expectCaption(f.say)).not.toThrow());
const sayOf = (f: Frame) => expectCaption(f.say);

describe('captions', () => {
  it('every frame of every scene has a caption with no glued sentences', () => {
    for (const frames of [copyViewFrames(), staleFrames(), parseFrames(), stackFrames(), retentionFrames()]) {
      frames.forEach((f) => expect(f.say).toBeDefined());
      everyFrameSpeaks(frames);
    }
  });
});

describe('copy vs view frames', () => {
  const frames = copyViewFrames();
  const last = frames[frames.length - 1];

  it('end with one copy of 3 elements and a window that cost nothing', () => {
    expect(last.heap).toMatchObject({ arraysAllocated: 2, elementsCopied: 3 });
  });

  it('write through the view changes the original, and the copy write does not', () => {
    const arr = last.rows.find((r) => r.name === 'arr')!;
    const copy = last.rows.find((r) => r.name === 'copy')!;
    const view = last.rows.find((r) => r.name === 'view')!;
    expect(read(last.heap, arr.slice, 2)).toBe(99);
    expect(toArray(last.heap, view.slice)).toEqual([99, 40, 50]);
    expect(toArray(last.heap, copy.slice)).toEqual([77, 40, 50]);
  });

  it('creating the view does not touch the bill', () => {
    const before = frames.find((f) => f.line === 1)!;
    const after = frames.find((f) => f.line === 2)!;
    expect(after.heap.arraysAllocated).toBe(before.heap.arraysAllocated);
    expect(after.heap.elementsCopied).toBe(before.heap.elementsCopied);
  });
});

describe('stale view frames', () => {
  const frames = staleFrames();
  const last = frames[frames.length - 1];

  it('after Resize, arr and the view no longer alias', () => {
    const arr = last.rows.find((r) => r.name === 'arr')!;
    const view = last.rows.find((r) => r.name === 'view')!;
    expect(arr.slice.store).not.toBe(view.slice.store);
    expect(read(last.heap, view.slice, 1)).toBe(99);
    expect(read(last.heap, arr.slice, 2)).toBe(0);
  });

  it('the snapshot never saw the write, the view did', () => {
    const f = frames.find((x) => x.line === 3)!;
    const snap = f.rows.find((r) => r.name === 'snap')!;
    const view = f.rows.find((r) => r.name === 'view')!;
    expect(toArray(f.heap, snap.slice)).toEqual([2, 3, 4]);
    expect(toArray(f.heap, view.slice)).toEqual([2, 99, 4]);
    expect(viewSlice(view.slice, 0, 1).store).toBe(0);
  });
});

describe('parsing frames', () => {
  const frames = parseFrames();
  const last = frames[frames.length - 1];

  it('end on the model\'s own counts and the true sum', () => {
    const cost = parseCsvCopying(SAMPLE_CSV);
    expect(last).toMatchObject({ charsCopied: cost.charsCopied, allocations: cost.allocations, sum: cost.sum });
    expect(cost.sum).toBe(67);
  });

  it('never decrease the copy counters', () => {
    frames.forEach((f, i) => {
      if (i > 0) expect(f.charsCopied).toBeGreaterThanOrEqual(frames[i - 1].charsCopied);
    });
  });

  it('say how many characters the final tally was', () => {
    expect(sayOf(last)).toContain(`${parseCsvCopying(SAMPLE_CSV).charsCopied} chars copied`);
  });
});

describe('gotcha frames', () => {
  it('judge the four span attempts: allowed, refused, refused, allowed', () => {
    const judged = stackFrames().filter((f) => f.judged && f.lines.length > 0);
    expect([...new Set(judged.map((f) => f.attempt))]).toEqual([0, 1, 2, 3]);
  });

  it('free the big array only after the window is dropped', () => {
    const states = retentionFrames().map((f) => f.big);
    expect(states.indexOf('held')).toBeLessThan(states.indexOf('garbage'));
    expect(states.indexOf('garbage')).toBeLessThan(states.indexOf('freed'));
    const held = retentionFrames().find((f) => f.big === 'held')!;
    expect(held.window).toBe(true);
  });
});
