import { useEffect, useState } from 'react';
import { useInterval } from '../../core/useInterval';
import { announcement, remainingMs, type Countdown } from '../countdown';

/** How often the display refreshes: fine enough that no second is visibly skipped. */
const TICK_MS = 250;
/** A live region is only read when its text changes after it is on the page. */
const ANNOUNCE_DELAY_MS = 100;

/** A stored countdown, ticking: the time left and what to put in a live region. */
export function useCountdown(timer: Countdown | null, totalMs: number) {
  const [now, setNow] = useState(() => Date.now());
  const left = remainingMs(timer, totalMs, now);
  const endsAt = timer?.endsAt ?? null;
  const running = endsAt !== null && left > 0;
  useInterval(() => setNow(Date.now()), TICK_MS, running);

  // What was left when this view began listening, taken again on every start and resume.
  const [heard, setHeard] = useState({ endsAt, from: left });
  if (heard.endsAt !== endsAt) setHeard({ endsAt, from: left });

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setMounted(true), ANNOUNCE_DELAY_MS);
    return () => clearTimeout(id);
  }, []);

  return { left, running, now, setNow, said: mounted ? announcement(timer, totalMs, now, heard.from) : '' };
}
