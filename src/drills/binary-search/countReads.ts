import { AssertionFailure } from '../runner/assert.ts';

const INDEX = /^\d+$/;

/**
 * A view of `values` that counts element reads and fails the case as soon as there are more than `limit`,
 * so a solution that does far too much work is stopped instead of left running.
 */
export function countReads<T>(values: T[], limit: number): T[] {
  let reads = 0;
  return new Proxy(values, {
    get(target, property, receiver) {
      if (typeof property === 'string' && INDEX.test(property) && ++reads > limit) {
        throw new AssertionFailure(`read more than ${limit} elements of a ${target.length} element array. That is too many for the required complexity.`);
      }
      return Reflect.get(target, property, receiver) as unknown;
    },
  });
}
