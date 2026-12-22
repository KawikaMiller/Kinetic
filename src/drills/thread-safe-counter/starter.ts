/** A generator method: each `yield` is a point where another thread may run. */
type Steps<R = void> = Generator<unknown, R, unknown>;

interface Cell {
  read(): Steps<number>;
  write(value: number): Steps;
  /** Writes `next` only if the value is still `expected`. Returns whether it wrote. */
  compareAndSet(expected: number, next: number): Steps<boolean>;
}

interface Lock {
  /** Waits until the lock is free, then holds it. Taking it twice without releasing waits for ever. */
  acquire(): Steps;
  release(): void;
}

/**
 * A counter several threads can use at once. The count lives in `cell`, and anything else the
 * threads share must go through `cell` or `lock` too, not a plain field.
 *
 * - increment(): add one.
 * - add(amount): add any integer (negative and zero included).
 * - tryIncrement(limit): add one only if the count is below `limit`; return whether it did.
 * - value(): the current count.
 *
 * Call other generator methods with `yield*`.
 */
export class Counter {
  constructor(cell: Cell, lock: Lock) {
    throw new Error('Not implemented');
  }

  *increment(): Steps {
    throw new Error('Not implemented');
  }

  *add(amount: number): Steps {
    throw new Error('Not implemented');
  }

  *tryIncrement(limit: number): Steps<boolean> {
    throw new Error('Not implemented');
  }

  *value(): Steps<number> {
    throw new Error('Not implemented');
  }
}
