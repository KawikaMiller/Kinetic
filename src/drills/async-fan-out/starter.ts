/**
 * Call `work` once for each item, at most `limit` calls unfinished at a time, starting them in item
 * order and starting the next as soon as one finishes. Resolves with the results in item order.
 *
 * If a call rejects, reject with that error and start no more calls.
 * Reject or throw when `limit` is not a whole number of at least 1.
 */
export function mapWithLimit<T, R>(items: readonly T[], limit: number, work: (item: T) => Promise<R>): Promise<R[]> {
  throw new Error('Not implemented');
}
