import { mulberry32 } from '../../core/random.ts';
import { AssertionFailure } from '../runner/assert.ts';

/**
 * A pretend machine that runs generator "threads" one step at a time. Each `yield` is a point where
 * it may switch to another thread; which one runs next comes from a seed, so a run that goes wrong
 * goes wrong the same way every time.
 */
export type Steps<R = void> = Generator<unknown, R, unknown>;

/** One shared number. Every access is its own step, so other threads can run between two of them. */
export interface SimCell {
  read(): Steps<number>;
  write(value: number): Steps;
  /** Writes `next` only if the value is still `expected`, in a single step. */
  compareAndSet(expected: number, next: number): Steps<boolean>;
  /** The value right now, for the test. Takes no step. */
  peek(): number;
}

/** A lock that one thread at a time may hold. Taking it twice without releasing waits forever. */
export interface SimLock {
  acquire(): Steps;
  release(): void;
}

export interface Machine {
  cell(initial?: number): SimCell;
  lock(): SimLock;
  /** Runs the threads to completion, interleaved, and returns what each one returned. */
  run<R>(threads: readonly Steps<R>[]): R[];
}

/** Far more steps than any correct run of a drill case needs. */
const MAX_STEPS = 200_000;

interface LockState {
  holder: number | null;
}

/** What a thread yields while it cannot go on until `lock` is free. */
class Waiting {
  readonly lock: LockState;
  constructor(lock: LockState) {
    this.lock = lock;
  }
}

export function machine(seed: number, maxSteps = MAX_STEPS): Machine {
  const random = mulberry32(seed);
  const locks: LockState[] = [];
  let current = 0;

  return {
    cell(initial = 0) {
      let value = initial;
      return {
        *read() {
          yield;
          return value;
        },
        *write(next) {
          yield;
          value = next;
        },
        *compareAndSet(expected, next) {
          yield;
          if (value !== expected) return false;
          value = next;
          return true;
        },
        peek: () => value,
      };
    },

    lock() {
      const state: LockState = { holder: null };
      locks.push(state);
      return {
        *acquire() {
          yield;
          while (state.holder !== null) yield new Waiting(state);
          state.holder = current;
        },
        release() {
          if (state.holder !== current) throw new Error('release() was called by a thread that does not hold the lock.');
          state.holder = null;
        },
      };
    },

    run<R>(threads: readonly Steps<R>[]): R[] {
      for (const thread of threads) {
        if (typeof (thread as Partial<Steps> | undefined)?.next !== 'function') {
          throw new TypeError('A thread method did not return a generator. Declare it with a `*`, as the starter does.');
        }
      }
      const results = new Array<R>(threads.length);
      const unfinished = new Set(threads.keys());
      const waitingOn = new Map<number, LockState>();
      for (let step = 0; unfinished.size > 0; step++) {
        const runnable = [...unfinished].filter((i) => (waitingOn.get(i)?.holder ?? null) === null);
        if (runnable.length === 0) throw new AssertionFailure(`seed ${seed}: every unfinished thread is waiting for a lock that nobody will release`);
        if (step >= maxSteps) throw new AssertionFailure(`seed ${seed}: the threads are still running after ${maxSteps} steps`);
        current = runnable[Math.floor(random() * runnable.length)];
        const next = threads[current].next();
        waitingOn.delete(current);
        if (next.done) {
          results[current] = next.value;
          unfinished.delete(current);
        } else if (next.value instanceof Waiting) {
          waitingOn.set(current, next.value.lock);
        }
      }
      if (locks.some((l) => l.holder !== null)) throw new AssertionFailure(`seed ${seed}: all threads finished but a lock is still held`);
      return results;
    },
  };
}
