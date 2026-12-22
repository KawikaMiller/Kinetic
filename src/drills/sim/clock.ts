/**
 * A clock that only moves when the test moves it, so time-based drills run instantly and the same
 * every time. Learner code receives it as an argument and only ever calls `now()`.
 */
export interface ManualClock {
  /** Milliseconds since the clock was made (plus `start`). */
  now(): number;
  advance(ms: number): void;
}

export function manualClock(start = 0): ManualClock {
  let time = start;
  return {
    now: () => time,
    advance(ms) {
      if (ms < 0) throw new RangeError('Time only moves forwards.');
      time += ms;
    },
  };
}
