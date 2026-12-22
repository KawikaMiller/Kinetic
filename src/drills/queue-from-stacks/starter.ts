/** The only container you may use. The tests supply it. */
export interface Stack<T> {
  push(item: T): void;
  /** Removes and returns the newest item. Throws when empty. */
  pop(): T;
  /** The newest item, left in place. Throws when empty. */
  peek(): T;
  readonly size: number;
}

/**
 * Queue from Two Stacks: a first-in, first-out queue that keeps its items only in stacks.
 *
 * - The constructor gets `createStack`, which returns a new empty stack. Call it at most twice.
 * - enqueue(item): add to the back.
 * - dequeue(): remove the front item and return it.
 * - peek(): the front item, left in place.
 * - size: how many items are queued.
 * - dequeue and peek throw on an empty queue.
 *
 * Each operation must be amortised O(1). The tests count stack pushes and pops.
 */
export class QueueFromStacks<T> {
  constructor(createStack: () => Stack<T>) {
    throw new Error('Not implemented');
  }

  get size(): number {
    throw new Error('Not implemented');
  }

  enqueue(item: T): void {
    throw new Error('Not implemented');
  }

  dequeue(): T {
    throw new Error('Not implemented');
  }

  peek(): T {
    throw new Error('Not implemented');
  }
}
