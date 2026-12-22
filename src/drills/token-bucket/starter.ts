export interface Clock {
  /** Milliseconds. The only source of time the bucket may use. */
  now(): number;
}

/**
 * A rate limiter: at most `capacity` tokens, full at the start, refilled continuously.
 * Throws an Error for a bad capacity, rate or request size.
 */
export class TokenBucket {
  constructor(clock: Clock, capacity: number, refillPerSecond: number) {
    throw new Error('Not implemented');
  }

  /** Spends n tokens if they are all there; otherwise spends nothing. */
  tryTake(n = 1): boolean {
    throw new Error('Not implemented');
  }

  /** Whole tokens there right now. */
  available(): number {
    throw new Error('Not implemented');
  }
}
