import { Link } from 'react-router-dom';
import { MINUTE_MS, clockText, isLive, type Countdown } from '../countdown';
import { useWriteUps } from '../progress';
import { WRITE_UPS } from '../registry';
import { useCountdown } from './useCountdown';

/** On a drill page during a timed set: the time left and the way back. Nothing otherwise. */
export function SetChip() {
  const { writeUps } = useWriteUps();
  const set = WRITE_UPS.find((w) => w.picksDrills && w.timerMinutes && !writeUps[w.id]?.done && writeUps[w.id]?.timer?.endsAt);
  const timer = set ? writeUps[set.id].timer : null;
  return set && timer ? <RunningChip id={set.id} minutes={set.timerMinutes!} timer={timer} /> : null;
}

function RunningChip({ id, minutes, timer }: { id: string; minutes: number; timer: Countdown }) {
  const { left, now, said } = useCountdown(timer, minutes * MINUTE_MS);
  if (!isLive(timer, now)) return null;
  return (
    <>
      <Link className={`practice-chip ${left === 0 ? 'is-up' : ''}`} to={`/practice/${id}`}>
        <b>{left === 0 ? 'Time is up' : clockText(left)}</b> · back to your set
      </Link>
      <span className="sr-only" role="status">
        {said}
      </span>
    </>
  );
}
