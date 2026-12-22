import { MINUTE_MS, clockText, pauseTimer, startTimer, type Countdown } from '../countdown';
import { useCountdown } from './useCountdown';

interface Props {
  minutes: number;
  timer: Countdown | null;
  onChange: (timer: Countdown | null) => void;
}

/** A countdown the learner starts, pauses and resets. Its state lives with the worksheet, so it survives leaving the page. */
export function WriteUpTimer({ minutes, timer, onChange }: Props) {
  const totalMs = minutes * MINUTE_MS;
  const { left, running, setNow, said } = useCountdown(timer, totalMs);

  const toggle = () => {
    const at = Date.now();
    setNow(at);
    onChange(running && timer ? pauseTimer(timer, totalMs, at) : startTimer(timer, totalMs, at));
  };
  const action = running ? 'Pause' : left === 0 ? 'Start again' : timer ? 'Resume' : 'Start';
  const reset = () => {
    if (!timer) return;
    if (left > 0 && !window.confirm('Reset the timer? The time used in this sitting is lost.')) return;
    onChange(null);
  };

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
      <button type="button" className="btn btn-ghost" aria-disabled={!timer} onClick={reset}>
        Reset<span className="sr-only"> timer</span>
      </button>
      <span className="sr-only" role="status">
        {said}
      </span>
    </div>
  );
}
