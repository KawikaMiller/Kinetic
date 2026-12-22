import { describe, expect, it } from 'vitest';
import { expectCaption } from '../../core/testing/captions';
import { deferFrames, streamFrames, twiceFrames } from './frames';
import { ALLOC_ROWS, INT_BYTES, ORDERS, SIZES, SKIP_ITEMS, SKIP_OPS, deferRun, sourceReads, streamRun } from './model';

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
  it('only touches real items, and lists never have a produced row', () => {
    for (const op of SKIP_OPS) {
      for (const t of Object.values(op.measured)) for (const i of [...t.ran, ...t.produced]) expect(SKIP_ITEMS[i]).toBeDefined();
      expect(op.measured.list.produced).toEqual([]);
    }
  });
  it('a lambda never runs on an item an iterator did not produce', () => {
    for (const op of SKIP_OPS) for (const i of op.measured.iterator.ran) expect(op.measured.iterator.produced).toContain(i);
  });
  it('copies cost at least the data they hold', () => {
    const copy = ALLOC_ROWS.find((r) => r.id === 'toList')!;
    for (const n of SIZES) expect(copy.bytes[n]).toBeGreaterThanOrEqual(n * INT_BYTES);
  });
  it('the orders scene has a first item that does not match', () => expect(ORDERS[0]).toBeLessThan(5));
});

describe('captions', () => {
  it('have no glued sentences', () => {
    const all = [deferFrames('no'), deferFrames('yes'), twiceFrames('all', 'no'), twiceFrames('any', 'yes'), streamFrames('where', 2), streamFrames('orderBy', 2)];
    for (const frames of all) for (const f of frames) if (f.say) expect(() => expectCaption(f.say)).not.toThrow();
  });
});
