import { useMemo, useState, type ReactNode } from 'react';
import { CodePanel } from '../../components/CodePanel';
import { StageFrame } from '../../components/StageFrame';
import { Legend, Segmented, Stat, Stats } from '../../components/ui';
import { usePlayer } from '../../core/usePlayer';
import { streamFrames } from './frames';
import { ORDERS, STREAM_TAKES, streamCode, type StreamOp, type StreamTake } from './model';
import { Row } from './parts';

export function StreamScene({ picker }: { picker: ReactNode }) {
  const [op, setOp] = useState<StreamOp>('where');
  const [k, setK] = useState<StreamTake>(1);
  const frames = useMemo(() => streamFrames(op, k), [op, k]);
  const player = usePlayer(frames, { interval: 1300 });
  const f = player.frame;

  return (
    <StageFrame
      player={player}
      height={400}
      stats={
        <Stats>
          <Stat label="items read" value={`${f.seen} of ${ORDERS.length}`} />
          <Stat label="items held inside" value={f.buffer.length} />
        </Stats>
      }
      legend={
        <Legend
          items={[
            { color: 'var(--hi)', label: 'being read now' },
            { color: 'var(--dim)', label: 'already read' },
            { color: 'var(--violet)', label: 'held by the operator' },
            { color: 'var(--ok)', label: 'delivered to the loop' },
          ]}
        />
      }
      controls={[
        <>
          {picker}
          <Segmented label="operator" value={op} onChange={setOp} options={[{ value: 'where', label: 'Where' }, { value: 'orderBy', label: 'OrderBy' }]} />
          <Segmented label="Take" value={k} onChange={setK} options={STREAM_TAKES.map((t) => ({ value: t, label: String(t) }))} />
        </>,
      ]}
    >
      <div className="lqc stage-pad">
        <div className="lqc-cols">
          <div className="lqc-col">
            <CodePanel title="C#" lines={streamCode(op, k)} active={f.line} className="lqc-code" />
          </div>
          <div className="lqc-col">
            <Row title="source" values={ORDERS} state={(i) => (f.at === i ? 'active' : i < f.seen ? 'dim' : 'idle')} />
            <Row title={op === 'orderBy' ? "inside OrderBy (it keeps them all)" : 'inside Where'} values={f.buffer} tone="violet" empty="holds nothing" />
            <Row title="delivered to the loop" values={f.out} tone="ok" empty="nothing yet" />
          </div>
        </div>
      </div>
    </StageFrame>
  );
}
