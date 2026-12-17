import { describe, expect, it } from 'vitest';
import { captionText } from '../../core/testing/captions';
import { disposeFrames, errorFrames, finalizerFrames, hiddenFrames, leakFrames, orderFrames } from './frames';
import { HANDLE_LIMIT, REQUESTS, SEED, leakRun, type LeakConfig, type ThrowAt, type Variant } from './model';

const THROWS: ThrowAt[] = ['never', 'lock', 'db', 'work'];
const VARIANTS: Variant[] = ['none', 'finally', 'using'];
const hasCaptions = (frames: { say?: unknown }[]) => frames.every((f) => !!f.say);

describe('frame builders', () => {
  it.each(VARIANTS.flatMap((v) => THROWS.map((t) => [v, t] as [Variant, ThrowAt])))('error frames %s / %s: a caption on every frame', (v, t) => {
    expect(hasCaptions(errorFrames(v, t))).toBe(true);
  });

  it('no cleanup leaves cards red at the end, using leaves none', () => {
    expect(Object.values(errorFrames('none', 'work').at(-1)!.status)).toEqual(['leaked', 'leaked', 'leaked']);
    expect(Object.values(errorFrames('using', 'work').at(-1)!.status)).toEqual(['released', 'released', 'released']);
    expect(errorFrames('none', 'db').at(-1)!.status).toEqual({ file: 'leaked', lock: 'leaked', db: 'failed' });
  });

  it('the line that threw is marked and the lines after it are cut', () => {
    const last = errorFrames('none', 'work').at(-1)!;
    expect(last.badLine).toBe(5);
    expect(last.cut).toEqual([6, 7, 8]);
  });

  it('leak frames: captions everywhere, and the failing frame says too many open files', () => {
    for (const cleanup of [false, true]) {
      for (const errorPct of [0, 5, 20, 50]) {
        const cfg: LeakConfig = { seed: SEED, errorPct, cleanup, requests: REQUESTS, limit: HANDLE_LIMIT };
        const frames = leakFrames(cfg, leakRun(cfg));
        expect(hasCaptions(frames)).toBe(true);
        expect(frames.length).toBeLessThan(80);
      }
    }
    const cfg: LeakConfig = { seed: SEED, errorPct: 50, cleanup: false, requests: REQUESTS, limit: HANDLE_LIMIT };
    const frames = leakFrames(cfg, leakRun(cfg));
    expect(frames.some((f) => f.failed && captionText(f.say).includes('Too many open files'))).toBe(true);
  });

  it('order, dispose, hidden and finalizer frames all have captions', () => {
    expect(hasCaptions(orderFrames('reverse'))).toBe(true);
    expect(hasCaptions(orderFrames('forward'))).toBe(true);
    expect(hasCaptions(disposeFrames(true))).toBe(true);
    expect(hasCaptions(disposeFrames(false))).toBe(true);
    expect(hasCaptions(hiddenFrames(true))).toBe(true);
    expect(hasCaptions(hiddenFrames(false))).toBe(true);
    for (const gc of [5, 8, 9, 12, 16]) expect(hasCaptions(finalizerFrames(gc))).toBe(true);
  });

  it('forward release ends with exposed resources, reverse never has any', () => {
    expect(orderFrames('reverse').every((f) => f.exposed.length === 0)).toBe(true);
    expect(orderFrames('forward').some((f) => f.exposed.length > 0)).toBe(true);
  });
});
