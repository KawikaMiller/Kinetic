import { useMemo, useState, type ReactNode } from 'react';
import { AnimatedValue } from '../../components/AnimatedValue';
import { ArrayStrip } from '../../components/ArrayStrip';
import { CodePanel } from '../../components/CodePanel';
import { SectionTitle } from '../../components/Panel';
import { StageFrame } from '../../components/StageFrame';
import { Hint, Legend, Segmented, Stat, Stats } from '../../components/ui';
import { usePlayer } from '../../core/usePlayer';
import { twiceFrames } from './frames';
import { ORDERS, sourceReads, twiceCode, type Materialise, type Need } from './model';
import { Row } from './parts';

export function TwiceScene({ picker }: { picker: ReactNode }) {
  const [need, setNeed] = useState<Need>('all');
  const [mode, setMode] = useState<Materialise>('no');
  const frames = useMemo(() => twiceFrames(need, mode), [need, mode]);
  const player = usePlayer(frames, { interval: 800 });
  const f = player.frame;
  const other: Materialise = mode === 'no' ? 'yes' : 'no';
  const costly = sourceReads(need, mode) > sourceReads(need, other);

  return (
    <StageFrame
      player={player}
      height={400}
      stats={
        <Stats>
          <Stat label="items read from the source" value={<AnimatedValue value={f.total} />} color={costly ? 'var(--bad)' : 'var(--ok)'} />
        </Stats>
      }
      legend={
        <Legend
          items={[
            { color: 'var(--hi)', label: 'being read now' },
            { color: 'var(--violet)', label: 'read before' },
            { color: 'var(--ok)', label: 'stored by ToList(); the cheaper total' },
            { color: 'var(--bad)', label: 'the costlier total' },
          ]}
        />
      }
      controls={[
        <>
          {picker}
          <Segmented label="code needs" value={need} onChange={setNeed} options={[{ value: 'all', label: 'Count, Any, loop' }, { value: 'any', label: 'just Any' }]} />
          <Segmented label="big is" value={mode} onChange={setMode} options={[{ value: 'no', label: 'a query' }, { value: 'yes', label: '.ToList()' }]} />
        </>,
      ]}
    >
      <div className="lqc stage-pad">
        <div className="lqc-cols">
          <div className="lqc-col">
            <CodePanel title="C#" lines={twiceCode(need, mode)} active={f.line} className="lqc-code" />
          </div>
          <div className="lqc-col">
            <div className="lqc-row-block">
              <SectionTitle>LoadOrders() · times each item was read</SectionTitle>
              <ArrayStrip values={ORDERS} cellMax={46} cellState={(i) => (f.at === i ? 'active' : 'idle')} cellTone={(i) => (f.reads[i] ? 'violet' : null)} />
              <ArrayStrip values={f.reads.map((r) => `×${r}`)} cellMax={46} className="lqc-tally" />
            </div>
            {mode === 'yes' && <Row title="the stored list" values={f.stored ?? []} tone="ok" empty="nothing stored yet" />}
            <Hint block>Reading this source means running an iterator method: every new pass runs it again from the top.</Hint>
          </div>
        </div>
      </div>
    </StageFrame>
  );
}
