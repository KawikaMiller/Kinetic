import { describe, expect, it } from 'vitest';
import { machine, type SimCell, type SimLock, type Steps } from './scheduler.ts';

function* bump(cell: SimCell): Steps {
  const seen = yield* cell.read();
  yield* cell.write(seen + 1);
}

const totalAfter = (seed: number) => {
  const m = machine(seed);
  const cell = m.cell();
  m.run([bump(cell), bump(cell)]);
  return cell.peek();
};
const SEEDS = Array.from({ length: 100 }, (_, i) => i);

describe('machine', () => {
  it('interleaves steps, the same way for the same seed', () => {
    const totals = SEEDS.map(totalAfter);
    expect(new Set(totals)).toEqual(new Set([1, 2]));
    expect(SEEDS.map(totalAfter)).toEqual(totals);
  });

  it('lets one thread at a time hold a lock, and returns results in thread order', () => {
    for (const seed of SEEDS) {
      const m = machine(seed);
      const cell = m.cell();
      const lock = m.lock();
      function* worker(name: string): Steps<string> {
        yield* lock.acquire();
        yield* bump(cell);
        lock.release();
        return name;
      }
      expect(m.run([worker('a'), worker('b'), worker('c')])).toEqual(['a', 'b', 'c']);
      expect(cell.peek()).toBe(3);
    }
  });

  it('compares and writes in one step', () => {
    const m = machine(1);
    const cell = m.cell(5);
    function* swap(): Steps<boolean[]> {
      return [yield* cell.compareAndSet(4, 9), yield* cell.compareAndSet(5, 6)];
    }
    expect(m.run([swap()])).toEqual([[false, true]]);
    expect(cell.peek()).toBe(6);
  });

  const runs = (body: (lock: SimLock, other: SimLock) => Steps[], maxSteps?: number) => () => {
    const m = machine(1, maxSteps);
    m.run(body(m.lock(), m.lock()));
  };

  it('reports a deadlock, a held lock, a wrong release and a runaway thread', () => {
    expect(
      runs((a) => [
        (function* () {
          yield* a.acquire();
          yield* a.acquire();
        })(),
      ]),
    ).toThrow(/nobody will release/);
    expect(
      runs((a) => [
        (function* () {
          yield* a.acquire();
        })(),
      ]),
    ).toThrow(/still held/);
    expect(
      runs((a) => [
        (function* () {
          yield;
          a.release();
        })(),
      ]),
    ).toThrow(/does not hold/);
    expect(
      runs(
        () => [
          (function* () {
            for (;;) yield;
          })(),
        ],
        50,
      ),
    ).toThrow(/after 50 steps/);
  });

  it('refuses a thread that is not a generator', () => {
    expect(() => machine(1).run([undefined as unknown as Steps])).toThrow(TypeError);
  });
});
