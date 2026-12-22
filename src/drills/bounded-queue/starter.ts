/**
 * A first-in, first-out queue holding at most `capacity` items.
 *
 * - put(item): resolves once the queue has accepted the item.
 * - take(): resolves with the oldest item, once there is one.
 * - size: items held now (waiting puts not included).
 * - Waiting callers are served in the order they started waiting.
 * - The constructor throws unless capacity is a whole number of at least 1.
 */
export class BoundedQueue<T> {
  constructor(capacity: number) {
    throw new Error('Not implemented');
  }

  get size(): number {
    throw new Error('Not implemented');
  }

  put(item: T): Promise<void> {
    throw new Error('Not implemented');
  }

  take(): Promise<T> {
    throw new Error('Not implemented');
  }
}
