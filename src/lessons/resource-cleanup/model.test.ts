import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../core/random';
import {
  B_TRIES, GC_NEVER, HANDLE_LIMIT, RESOURCES, SCOPE_EXIT, acquiredBefore, bSucceeds, disposeCalls, hiddenOutcome, laneCell, laneCells, leakRun,
  orderViolations, releaseSequence, runHandler, timelineEvents, type LeakConfig, type ResourceId, type ThrowAt, type Variant,
} from './model';

const THROWS: ThrowAt[] = ['lock', 'db', 'work'];
const VARIANTS: Variant[] = ['none', 'finally', 'using'];

describe('runHandler', () => {
  it.each([
    ['lock', ['file']],
    ['db', ['file', 'lock']],
    ['work', ['file', 'lock', 'db']],
  ] as [ThrowAt, ResourceId[]][])('no cleanup, throw at %s: exactly the resources acquired before the throw stay held', (throwAt, held) => {
    const t = runHandler('none', throwAt);
    expect(t.leaked).toEqual(held);
    expect(t.releaseOrder).toEqual([]);
    expect(t.steps.at(-1)!.held).toEqual(held);
  });

  it.each(THROWS.flatMap((t) => (['finally', 'using'] as Variant[]).map((v) => [v, t] as [Variant, ThrowAt])))('%s, throw at %s: everything is released, newest first', (variant, throwAt) => {
    const t = runHandler(variant, throwAt);
    expect(t.leaked).toEqual([]);
    expect(t.releaseOrder).toEqual([...acquiredBefore(throwAt)].reverse());
  });

  it.each(VARIANTS)('%s on the happy path releases all three, newest first', (variant) => {
    const t = runHandler(variant, 'never');
    expect(t.leaked).toEqual([]);
    expect(t.releaseOrder).toEqual(['db', 'lock', 'file']);
  });

  it('a failed acquire is never released', () => {
    const t = runHandler('using', 'db');
    expect(t.releaseOrder).not.toContain('db');
    expect(t.steps.find((s) => s.op === 'throw')!.res).toBe('db');
  });

  it('the exit step is last and a throw is flagged on every step after it', () => {
    const t = runHandler('finally', 'work');
    expect(t.steps.at(-1)!.op).toBe('exit');
    const at = t.steps.findIndex((s) => s.op === 'throw');
    expect(t.steps.slice(at).every((s) => s.threw)).toBe(true);
    expect(t.steps.slice(0, at).every((s) => !s.threw)).toBe(true);
  });
});

describe('leakRun', () => {
  const cfg = (over: Partial<LeakConfig>): LeakConfig => ({ seed: 7, errorPct: 20, cleanup: false, requests: 1000, limit: HANDLE_LIMIT, ...over });

  it('when every request throws, request limit+1 is the one that fails', () => {
    const r = leakRun(cfg({ errorPct: 100 }));
    expect(r.failedAt).toBe(HANDLE_LIMIT + 1);
    expect(r.open).toBe(HANDLE_LIMIT);
    expect(r.requests.at(-1)).toMatchObject({ n: HANDLE_LIMIT + 1, failed: true });
  });

  it('with no errors nothing leaks and nothing fails, whatever the seed', () => {
    for (const seed of [1, 7, 99]) {
      const r = leakRun(cfg({ seed, errorPct: 0 }));
      expect(r).toMatchObject({ failedAt: null, open: 0 });
      expect(r.requests).toHaveLength(1000);
    }
  });

  it('with cleanup the handle count stays 0 even at a 100% error rate', () => {
    const r = leakRun(cfg({ errorPct: 100, cleanup: true }));
    expect(r.failedAt).toBeNull();
    expect(r.open).toBe(0);
    expect(r.requests.every((q) => q.open === 0)).toBe(true);
  });

  it('matches an independent count of the seeded draws (seed 7, 20%)', () => {
    const rnd = mulberry32(7);
    let open = 0;
    let n = 0;
    for (;;) {
      n++;
      const threw = rnd() * 100 < 20;
      if (open >= HANDLE_LIMIT) break;
      if (threw) open++;
    }
    const r = leakRun(cfg({}));
    expect(r.failedAt).toBe(n);
    expect(r.open).toBe(HANDLE_LIMIT);
  });

  it('is deterministic and pins the demo values (seed 7)', () => {
    expect(leakRun(cfg({ errorPct: 20 }))).toEqual(leakRun(cfg({ errorPct: 20 })));
    expect(leakRun(cfg({ errorPct: 20 })).failedAt).toBe(PINNED.at20);
    expect(leakRun(cfg({ errorPct: 5 })).failedAt).toBe(PINNED.at5);
    expect(leakRun(cfg({ errorPct: 5 })).open).toBe(PINNED.open5);
  });

  it('a higher error rate never fails later', () => {
    const at = (p: number) => leakRun(cfg({ errorPct: p })).failedAt ?? Infinity;
    expect(at(40)).toBeLessThanOrEqual(at(20));
    expect(at(20)).toBeLessThanOrEqual(at(10));
  });
});

const PINNED = { at20: 280, at5: null, open5: 40 };

describe('release order', () => {
  it('reverse order has no violations, forward order violates every pair', () => {
    expect(orderViolations(RESOURCES, releaseSequence(RESOURCES, 'reverse'))).toEqual([]);
    expect(orderViolations(RESOURCES, releaseSequence(RESOURCES, 'forward'))).toHaveLength(3);
  });
});

describe('disposeCalls', () => {
  it('a guarded Dispose called twice releases once; the second call is a no-op', () => {
    const calls = disposeCalls(true, 2);
    expect(calls.map((c) => c.released)).toEqual([true, false]);
    expect(calls.at(-1)!.total).toBe(1);
  });
  it('an unguarded Dispose releases every time', () => {
    expect(disposeCalls(false, 2).at(-1)!.total).toBe(2);
  });
  it('guarded stays at one release however many calls', () => {
    expect(disposeCalls(true, 10).at(-1)!.total).toBe(1);
  });
});

describe('hiddenOutcome', () => {
  it('a throwing cleanup replaces the body exception', () => {
    expect(hiddenOutcome(true, true, false)).toEqual({ surfaced: 'cleanup', lost: 'body' });
  });
  it('a cleanup that catches its own failure lets the original through', () => {
    expect(hiddenOutcome(true, true, true)).toEqual({ surfaced: 'body', lost: null });
  });
  it('no cleanup failure: the body exception is what the caller sees; no exceptions: none', () => {
    expect(hiddenOutcome(true, false, false)).toEqual({ surfaced: 'body', lost: null });
    expect(hiddenOutcome(false, false, false)).toEqual({ surfaced: null, lost: null });
  });
});

describe('finalizer timeline', () => {
  it('the Dispose lane closes the handle at scope exit regardless of the GC', () => {
    for (const gc of [5, 12, GC_NEVER]) expect(laneCell('dispose', gc, SCOPE_EXIT)).toBe('released');
  });
  it('the finalizer lane stays orphaned until the GC tick, and forever when it never runs', () => {
    expect(laneCell('finalizer', 12, 11)).toBe('orphaned');
    expect(laneCell('finalizer', 12, 12)).toBe('released');
    expect(laneCells('finalizer', GC_NEVER).slice(SCOPE_EXIT).every((c) => c === 'orphaned')).toBe(true);
  });
  it('B succeeds in the Dispose lane always, and in the finalizer lane only if the GC came by its try', () => {
    expect(bSucceeds('dispose', GC_NEVER)).toBe(true);
    expect(bSucceeds('finalizer', B_TRIES)).toBe(true);
    expect(bSucceeds('finalizer', B_TRIES + 1)).toBe(false);
    expect(bSucceeds('finalizer', GC_NEVER)).toBe(false);
  });
  it('events come in time order, with the GC before B on a tie, and none for "never"', () => {
    expect(timelineEvents(12).map((e) => e.kind)).toEqual(['open', 'exit', 'b', 'gc']);
    expect(timelineEvents(B_TRIES).map((e) => e.kind)).toEqual(['open', 'exit', 'gc', 'b']);
    expect(timelineEvents(GC_NEVER).map((e) => e.kind)).toEqual(['open', 'exit', 'b']);
  });
});
