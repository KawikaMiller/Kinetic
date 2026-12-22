export interface Clock {
  /** Milliseconds. The only source of time the stopwatch may use. */
  now(): number;
}

/**
 * A stopwatch that is told the time.
 * start/stop throw an Error when already running/stopped; lap throws when stopped.
 */
export class Stopwatch {
  constructor(clock: Clock) {
    throw new Error('Not implemented');
  }

  get running(): boolean {
    throw new Error('Not implemented');
  }

  start(): void {
    throw new Error('Not implemented');
  }

  stop(): void {
    throw new Error('Not implemented');
  }

  /** Total milliseconds spent running. */
  elapsed(): number {
    throw new Error('Not implemented');
  }

  /** Running time since the previous lap; records it and returns it. */
  lap(): number {
    throw new Error('Not implemented');
  }

  laps(): number[] {
    throw new Error('Not implemented');
  }

  reset(): void {
    throw new Error('Not implemented');
  }
}
