/**
 * The most recent `capacity` items, oldest first. Storage is sized once, in the constructor.
 *
 * - push(item): add it; when full, the oldest item is dropped.
 * - pop(): remove and return the oldest, or undefined when empty.
 * - peek(): the oldest without removing it, or undefined when empty.
 * - size, capacity: items held now, and the most that can be held.
 * - toArray(): a new array, oldest to newest.
 * - The constructor throws unless capacity is a whole number of at least 1.
 *
 * push, pop and peek must each be O(1).
 */
export class RingBuffer<T> {
  constructor(capacity: number) {
    throw new Error('Not implemented');
  }

  get size(): number {
    throw new Error('Not implemented');
  }

  get capacity(): number {
    throw new Error('Not implemented');
  }

  push(item: T): void {
    throw new Error('Not implemented');
  }

  pop(): T | undefined {
    throw new Error('Not implemented');
  }

  peek(): T | undefined {
    throw new Error('Not implemented');
  }

  toArray(): T[] {
    throw new Error('Not implemented');
  }
}
