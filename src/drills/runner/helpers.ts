import type { Case } from '../types.ts';
import { AssertionFailure } from './assert.ts';
import { deepEqual } from './deepEqual.ts';
import { formatArgs } from './format.ts';

type Maybe<T> = T | (() => T);
const resolve = <T>(value: Maybe<T>): T => (typeof value === 'function' ? (value as () => T)() : value);

interface CallOptions {
  /** Compare against `expected` after passing both through this (e.g. sort groups first). */
  normalize?: (value: unknown) => unknown;
  /** Also check that the call leaves its arguments as they were. */
  keepsInputs?: boolean;
  /** For scale checks: fail when the call takes longer than this many ms. */
  budgetMs?: number;
  /**
   * A smaller input run first under its own tight budget, so a far too slow solution fails in moments
   * instead of starting on the big one and never finishing. Only its time is checked.
   */
  probe?: { args: Maybe<unknown[]>; budgetMs: number };
}

/** Default allowance for a "must not be quadratic" case. Generous: a linear solution needs a few ms. */
export const SCALE_BUDGET_MS = 3000;

/**
 * Runs `body` and fails if it takes longer than `budgetMs`. A quadratic solution on a large input
 * is far over budget, while a slow laptop running a linear one is nowhere near it.
 */
export function withinBudget<T>(budgetMs: number, body: () => T): T {
  const started = performance.now();
  const value = body();
  const took = Math.round(performance.now() - started);
  if (took > budgetMs) {
    throw new AssertionFailure(`took ${took} ms, over the ${budgetMs} ms allowance for this input. Is something doing more work than it needs to?`);
  }
  return value;
}

function callable(subject: unknown): (...args: unknown[]) => unknown {
  if (typeof subject !== 'function') throw new TypeError('The entry point is not a function. Check that you export it by its exact name.');
  return subject as (...args: unknown[]) => unknown;
}

/**
 * A case for a function drill: call it with `args`, expect `expected`.
 * `args` and `expected` may be thunks so a huge input is only built when the case runs.
 */
export function callCase(name: string, args: Maybe<unknown[]>, expected: Maybe<unknown>, options: CallOptions = {}): Case {
  let shown: string | undefined;
  return {
    name,
    // Described before the call, so a function that mutates its input can't change what we show.
    input: () => shown ?? formatArgs(resolve(args)),
    run(subject, t) {
      const fn = callable(subject);
      if (options.probe) {
        const small = resolve(options.probe.args);
        shown = formatArgs(small);
        withinBudget(options.probe.budgetMs, () => fn(...small));
        shown = undefined;
      }
      const argList = resolve(args);
      shown = formatArgs(argList);
      const before = options.keepsInputs ? structuredClone(argList) : null;
      const actual = options.budgetMs ? withinBudget(options.budgetMs, () => fn(...argList)) : fn(...argList);
      const normalize = options.normalize ?? ((v: unknown) => v);
      t.equal(normalize(actual), normalize(resolve(expected)));
      if (before && !deepEqual(argList, before)) {
        throw new AssertionFailure(`the input was modified: it was ${formatArgs(before)} and is now ${formatArgs(argList)}`);
      }
    },
  };
}

/** A case for a function that must throw on bad input. */
export function throwsCase(name: string, args: Maybe<unknown[]>): Case {
  return {
    name,
    input: () => formatArgs(resolve(args)),
    run(subject, t) {
      const fn = callable(subject);
      const argList = resolve(args);
      t.throws(() => fn(...argList));
    },
  };
}

/** A case written as a free-form test body (for classes and multi-step scenarios). */
export function scenario(name: string, body: Case['run'], input?: Case['input']): Case {
  return { name, input, run: body };
}

/** Builds `new Subject(...args)` for a class drill, with a readable error when it isn't one. */
export function construct<T>(subject: unknown, ...args: unknown[]): T {
  if (typeof subject !== 'function') throw new TypeError('The entry point is not a class. Check that you export it by its exact name.');
  return new (subject as new (...a: unknown[]) => T)(...args);
}
