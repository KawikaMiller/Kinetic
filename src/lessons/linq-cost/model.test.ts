import { describe, expect, it } from 'vitest';
import { expectCaption } from '../../core/testing/captions';
import { deferFrames, streamFrames, twiceFrames } from './frames';
import { ALLOC_ROWS, INT_BYTES, ORDERS, SIZES, SKIP_ITEMS, SKIP_OPS, deferRun, isBig, skipOp, sourceReads, streamRun, type SkipOpId } from './model';

/** The expected numbers in this file were printed by the same C# on .NET 10.0.15. */

describe('deferred execution', () => {
  it('matches C#: the query sees the later list and min', () => expect(deferRun('no')).toEqual({ printed: [9, 7], calls: 4 }));
  it('matches C#: ToList() is a snapshot', () => expect(deferRun('yes')).toEqual({ printed: [5, 9], calls: 3 }));
  it('the frames end with the same output and count', () => {
    for (const mode of ['no', 'yes'] as const) {
      const last = deferFrames(mode).at(-1)!;
      expect({ printed: last.printed, calls: last.calls }).toEqual(deferRun(mode));
    }
  });
});

describe('enumerating twice', () => {
  it.each([['all', 'no', 14], ['all', 'yes', 6], ['any', 'no', 2], ['any', 'yes', 6]] as const)('%s, ToList %s: %i reads', (need, mode, reads) => {
    expect(sourceReads(need, mode)).toBe(reads);
    expect(twiceFrames(need, mode).at(-1)!.total).toBe(reads);
  });
  it('the stored list holds the matches', () => expect(twiceFrames('all', 'yes').at(-1)!.stored).toEqual([8, 5, 9]));
});

describe('streaming and buffering', () => {
  it.each([['where', 1, 2, [8]], ['where', 2, 3, [8, 5]], ['orderBy', 1, 6, [1]], ['orderBy', 2, 6, [1, 2]]] as const)('%s take %i reads %i', (op, k, reads, result) => {
    expect(streamRun(op, k).result).toEqual(result);
    const last = streamFrames(op, k).at(-1)!;
    expect([last.seen, last.out]).toEqual([reads, result]);
  });
});

describe('measured tables', () => {
  /** Values the lambda ran on over a List, then over an iterator, then values the iterator produced: as logged by C#. */
  const LOGGED: Record<SkipOpId, [string, string, string]> = {
    toList: ['528164', '528164', '528164'],
    count: ['528164', '528164', '528164'],
    any: ['', '5', '5'],
    first: ['5', '5', '5'],
    elementAt: ['1', '1', '5281'],
    last: ['4', '4', '528164'],
    skipTake: ['81', '5281', '5281'],
    reverseFirst: ['4', '4', '528164'],
    contains: ['52', '52', '52'],
    orderFirst: ['528164', '528164', '528164'],
    orderCount: ['', '', '528164'],
    orderContains: ['', '', '528'],
  };
  const values = (indices: number[]) => indices.map((i) => SKIP_ITEMS[i]).join('');

  it.each(Object.entries(LOGGED) as [SkipOpId, [string, string, string]][])('%s matches the log', (id, logged) => {
    const { list, iterator } = skipOp(id).measured;
    expect([values(list.ran), values(iterator.ran), values(iterator.produced)]).toEqual(logged);
    expect(list.produced).toEqual([]);
  });
  it('covers every call shown', () => expect(SKIP_OPS.map((o) => o.id)).toEqual(Object.keys(LOGGED)));

  it('allocation rows match the measured bytes at 10, 100 and 1000', () => {
    expect(Object.fromEntries(ALLOC_ROWS.map((r) => [r.id, SIZES.map((n) => r.bytes[n])]))).toEqual({
      loop: [0, 0, 0],
      where: [72, 72, 72],
      capture: [160, 160, 160],
      chain: [152, 152, 152],
      toList: [96, 456, 4056],
      whereToList: [168, 528, 4128],
      addLoop: [216, 1184, 8424],
      orderBy: [400, 1480, 12280],
    });
  });
  it('copies cost at least the data they hold', () => {
    const copy = ALLOC_ROWS.find((r) => r.id === 'toList')!;
    for (const n of SIZES) expect(copy.bytes[n]).toBeGreaterThanOrEqual(n * INT_BYTES);
  });
  it('the orders scene has a first item that does not match', () => expect(isBig(ORDERS[0])).toBe(false));
});

describe('captions', () => {
  it('have no glued sentences', () => {
    const all = [deferFrames('no'), deferFrames('yes'), twiceFrames('all', 'no'), twiceFrames('any', 'yes'), streamFrames('where', 2), streamFrames('orderBy', 2)];
    for (const frames of all) for (const f of frames) if (f.say) expect(() => expectCaption(f.say)).not.toThrow();
  });
});
