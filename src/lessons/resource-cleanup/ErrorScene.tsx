import { useMemo, useState, type ReactNode } from 'react';
import { CodePanel, type LineState } from '../../components/CodePanel';
import { SectionTitle } from '../../components/Panel';
import { StageFrame } from '../../components/StageFrame';
import { Hint, Legend, Segmented, Stat, Stats } from '../../components/ui';
import { usePlayer } from '../../core/usePlayer';
import { ResourceCards } from './Cards';
import { errorFrames } from './frames';
import { EQUIVALENTS, LISTINGS } from './listings';
import { RESOURCES, type ThrowAt, type Variant } from './model';

const STEP_MS = 1500;
const VARIANTS = [
  { value: 'none', label: 'No cleanup' },
  { value: 'finally', label: 'try / finally' },
  { value: 'using', label: 'using' },
] as const;
const THROWS = [
  { value: 'work', label: 'In Process' },
  { value: 'db', label: 'Opening the DB' },
  { value: 'lock', label: 'Taking the lock' },
  { value: 'never', label: 'Nothing' },
] as const;

export function ErrorScene({ picker }: { picker: ReactNode }) {
  const [variant, setVariant] = useState<Variant>('none');
  const [throwAt, setThrowAt] = useState<ThrowAt>('work');
  const frames = useMemo(() => errorFrames(variant, throwAt), [variant, throwAt]);
  const player = usePlayer(frames, { interval: STEP_MS });
  const f = player.frame;
  const listing = LISTINGS[variant];
  const held = RESOURCES.filter((r) => f.status[r] === 'held' || f.status[r] === 'leaked').length;
  const leaking = RESOURCES.some((r) => f.status[r] === 'leaked');

  const lineState = (i: number): LineState => {
    if (i === f.badLine) return 'bad';
    if (i === f.line) return 'now';
    if (f.cut.includes(i)) return 'cut';
    return f.ran.includes(i) ? 'past' : 'idle';
  };

  return (
    <StageFrame
      player={player}
      height={560}
      stats={
        <Stats>
          <Stat label="Held right now" value={`${held} of ${RESOURCES.length}`} color={leaking ? 'var(--bad)' : undefined} />
        </Stats>
      }
      legend={
        <Legend
          items={[
            { color: 'var(--info)', label: 'held' },
            { color: 'var(--ok)', label: 'released' },
            { color: 'var(--bad)', label: 'exception, failed or leaked' },
            { color: 'var(--dim)', label: 'not acquired; skipped code' },
            { color: 'var(--hi)', label: 'running now' },
          ]}
        />
      }
      controls={[
        <>
          {picker}
          <Segmented label="Cleanup" value={variant} onChange={setVariant} options={[...VARIANTS]} />
          <Segmented label="Exception" value={throwAt} onChange={setThrowAt} options={[...THROWS]} />
        </>,
      ]}
    >
      <div className="rc stage-pad">
        <ResourceCards items={RESOURCES.map((id) => ({ id, status: f.status[id] }))} flash={f.flash} />
        <CodePanel title={listing.title} lines={listing.lines} stateOf={lineState} className="rc-code" />
        <SectionTitle>the same idea elsewhere</SectionTitle>
        <ul className="rc-equiv">
          {EQUIVALENTS.map((e) => (
            <li key={e.lang}>
              <span className="chip">{e.lang}</span>
              <code>{e.code}</code>
            </li>
          ))}
        </ul>
        <Hint block>The API (File.Open, locks.Acquire, pool.Open) is invented for the lesson; the language rules are real. For async cleanup, C# has <code>await using</code> with <code>IAsyncDisposable</code>.</Hint>
      </div>
    </StageFrame>
  );
}
