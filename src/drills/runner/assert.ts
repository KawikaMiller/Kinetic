import type { Assert } from '../types.ts';
import { deepEqual } from './deepEqual.ts';
import { formatValue } from './format.ts';

/** The starter stubs throw this message, so a not-yet-written solution reads as "todo", not "broken". */
export const NOT_IMPLEMENTED = 'Not implemented';

/** Thrown by a failed assertion. `runCases` reports its message as a failure, not an error. */
export class AssertionFailure extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AssertionFailure';
  }
}

export const isUnimplemented = (error: unknown) => error instanceof Error && error.message.startsWith(NOT_IMPLEMENTED);

const withLabel = (label: string | undefined, message: string) => (label ? `${label}: ${message}` : message);

export const assertKit: Assert = {
  equal(actual, expected, label) {
    if (!deepEqual(actual, expected)) {
      throw new AssertionFailure(withLabel(label, `expected ${formatValue(expected)}, got ${formatValue(actual)}`));
    }
  },
  ok(condition, label) {
    if (!condition) throw new AssertionFailure(withLabel(label, 'expected a truthy value'));
  },
  throws(call, label) {
    try {
      call();
    } catch (error) {
      // An unfilled stub throws too, which must not count as the throw the test is looking for.
      if (isUnimplemented(error)) throw error;
      return;
    }
    throw new AssertionFailure(withLabel(label, 'expected the call to throw, but it returned normally'));
  },
  async rejects(call, label) {
    try {
      await call();
    } catch (error) {
      if (isUnimplemented(error)) throw error;
      return;
    }
    throw new AssertionFailure(withLabel(label, 'expected the call to reject, but it resolved'));
  },
};
