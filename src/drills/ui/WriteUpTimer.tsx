import { useState } from 'react';
import { useInterval } from '../../core/useInterval';
import { announcement, clockText, pauseTimer, remainingMs, startTimer, type Countdown } from '../countdown';

/** How often the display refreshes: fine enough that no second is visibly skipped. */
const TICK_MS = 250;

interface Props {
  minutes: number;
  timer: Countdown | null;
  onChange: (timer: Countdown | null) => void;
}

/** A countdown the learner starts, pauses and resets. Its state lives with the worksheet, so it survives leaving the page. */
export function WriteUpTimer({ minutes, timer, onChange }: Props) {
  const totalMs = minutes * 60_000;
  const [now, setNow] = useState(() => Date.now());
  const left = remainingMs(timer, totalMs, now);
  const running = timer !== null && timer.endsAt !== null && left > 0;
  useInterval(() => setNow(Date.now()), TICK_MS, running);

  const toggle = () => {
    const at = Date.now();
    setNow(at);
    onChange(running ? pauseTimer(timer, totalMs, at) : startTimer(timer, totalMs, at));
  };
  const action = running ? 'Pause' : left === 0 ? 'Start again' : timer ? 'Resume' : 'Start';

  return (
    <div className={`practice-timer ${left === 0 ? 'is-up' : ''}`}>
      <span className="drill-label">{left === 0 ? 'Time is up' : `${minutes}-minute timer`}</span>
      <span className="practice-timer-clock" role="timer" aria-label="Time left">
        {clockText(left)}
      </span>
      <button type="button" className="btn btn-primary" onClick={toggle}>
        {action}
        <span className="sr-only"> timer</span>
      </button>
      {/* aria-disabled, not disabled: pressing it must not throw keyboard focus away */}
      <button type="button" className="btn btn-ghost" aria-disabled={!timer} onClick={() => timer && onChange(null)}>
        Reset<span className="sr-only"> timer</span>
      </button>
      <span className="sr-only" role="status">
        {announcement(timer, totalMs, now)}
      </span>
    </div>
  );
}
