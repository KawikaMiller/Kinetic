/**
 * The write-up timer as data: while running it holds the wall-clock moment it ends, so it keeps counting
 * when the learner leaves the page (to solve a picked drill) or reloads. `null` means not started.
 * Pure: callers pass the current time in.
 */
export interface Countdown {
  /** Epoch milliseconds when it runs out, or null while paused. */
  endsAt: number | null;
  /** Time left at the last start or pause. */
  leftMs: number;
}

const MINUTE_MS = 60_000;
/** A running timer is announced to screen readers on this grid, and again at one minute. */
const ANNOUNCE_EVERY_MINUTES = 5;

export function remainingMs(timer: Countdown | null, totalMs: number, now: number): number {
  if (!timer) return totalMs;
  const left = timer.endsAt === null ? timer.leftMs : timer.endsAt - now;
  return Math.min(totalMs, Math.max(0, left));
}

/** Start, or resume from where it was paused. One that ran out starts over. */
export function startTimer(timer: Countdown | null, totalMs: number, now: number): Countdown {
  const leftMs = remainingMs(timer, totalMs, now) || totalMs;
  return { endsAt: now + leftMs, leftMs };
}

export function pauseTimer(timer: Countdown, totalMs: number, now: number): Countdown {
  return { endsAt: null, leftMs: remainingMs(timer, totalMs, now) };
}

/** `45:00`. Rounds up, so `0:00` shows only when the time is really gone. */
export function clockText(ms: number): string {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/**
 * What a screen reader should hear. The text changes only at milestones (not every second), so a live
 * region holding it speaks rarely: on start and pause, every five minutes, at one minute and at the end.
 */
export function announcement(timer: Countdown | null, totalMs: number, now: number): string {
  if (!timer) return '';
  const left = remainingMs(timer, totalMs, now);
  if (left === 0) return 'Time is up.';
  if (timer.endsAt === null) return `Timer paused with ${clockText(left)} left.`;
  if (left <= MINUTE_MS) return 'One minute left.';
  const step = ANNOUNCE_EVERY_MINUTES * MINUTE_MS;
  const milestone = Math.ceil(left / step) * step;
  return milestone >= totalMs ? 'Timer running.' : `${milestone / MINUTE_MS} minutes left.`;
}
