import { useMemo, useState, type ReactNode } from 'react';
import { AnimatedValue } from '../../components/AnimatedValue';
import { CodePanel } from '../../components/CodePanel';
import { ConsolePanel } from '../../components/ConsolePanel';
import { StageFrame } from '../../components/StageFrame';
import { Legend, Provenance, Segmented, Stat, Stats } from '../../components/ui';
import { usePlayer } from '../../core/usePlayer';
import { deferFrames } from './frames';
import { deferCode, type Materialise } from './model';
import { Row } from './parts';

export function DeferredScene({ picker }: { picker: ReactNode }) {
  const [mode, setMode] = useState<Materialise>('no');
  const frames = useMemo(() => deferFrames(mode), [mode]);
  const player = usePlayer(frames, { interval: 1800 });
  const f = player.frame;

  return (
    <StageFrame
      player={player}
      height={420}
      stats={
        <Stats>
          <Stat label="predicate calls" value={<AnimatedValue value={f.calls} />} />
          <Stat label="min" value={f.min ?? '-'} />
        </Stats>
      }
      legend={
        <Legend
          items={[
            { color: 'var(--hi)', label: 'running now' },
            { color: 'var(--violet)', label: 'the query (no results inside)' },
            { color: 'var(--ok)', label: 'kept / printed' },
          ]}
        />
      }
      controls={[
        <>
          {picker}
          <Segmented label="big is" value={mode} onChange={setMode} options={[{ value: 'no', label: 'a query' }, { value: 'yes', label: '.ToList()' }]} />
        </>,
      ]}
    >
      <div className="lqc stage-pad">
        <div className="lqc-cols">
          <div className="lqc-col">
            <CodePanel title="C#" lines={deferCode(mode)} active={f.line} className="lqc-code" />
            <ConsolePanel lines={f.printed.map(String)} />
          </div>
          <div className="lqc-col">
            <Row title="nums (the list)" values={f.nums} state={(i) => (f.at === i ? 'active' : 'idle')} empty="not created yet" />
            {mode === 'no' ? (
              <div className={`lqc-query${f.query ? ' is-made' : ''}`}>
                <b>big</b>
                <span>{f.query ? 'source: nums · test: n > min' : 'not created yet'}</span>
              </div>
            ) : (
              <Row title="big (a stored List<int>)" values={f.stored ?? []} tone="ok" empty="not created yet" />
            )}
            <Provenance kind="simulated">replays what .NET 10 printed for this code</Provenance>
          </div>
        </div>
      </div>
    </StageFrame>
  );
}
