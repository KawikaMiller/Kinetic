export interface Clock {
  /** Milliseconds. The only source of time the cache may use. */
  now(): number;
}

/** A cache whose entries expire. A time to live that is not above 0 throws an Error. */
export class TtlCache<K, V> {
  constructor(clock: Clock, ttlMs: number) {
    throw new Error('Not implemented');
  }

  /** Entries still alive. */
  get size(): number {
    throw new Error('Not implemented');
  }

  set(key: K, value: V, ttlMs?: number): void {
    throw new Error('Not implemented');
  }

  get(key: K): V | undefined {
    throw new Error('Not implemented');
  }

  /** The live value, or else the result of load(), which is then stored. */
  getOrLoad(key: K, load: () => Promise<V>): Promise<V> {
    throw new Error('Not implemented');
  }
}
