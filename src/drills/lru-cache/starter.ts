/**
 * Build 1: LRU (least recently used) cache with a fixed capacity.
 *
 * - get(key): the value, or undefined when absent. A hit counts as a use.
 * - put(key, value): add the key, or update an existing one. Counts as a use.
 *   Adding a NEW key to a full cache evicts the least recently used entry.
 * - size: how many entries are stored.
 * - The constructor throws when capacity < 1.
 *
 * get and put must each be O(1).
 */
export class LruCache<K, V> {
  constructor(capacity: number) {
    throw new Error('Not implemented');
  }

  get size(): number {
    throw new Error('Not implemented');
  }

  get(key: K): V | undefined {
    throw new Error('Not implemented');
  }

  put(key: K, value: V): void {
    throw new Error('Not implemented');
  }
}
