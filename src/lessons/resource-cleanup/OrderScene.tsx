import { useMemo, useState, type ReactNode } from 'react';
import { SectionTitle } from '../../components/Panel';
import { StageFrame } from '../../components/StageFrame';
import { Legend, Segmented } from '../../components/ui';
import { usePlayer } from '../../core/usePlayer';
import { orderFrames } from './frames';
import { RESOURCES, RESOURCE_LABEL, type ReleaseOrder, type ResourceId } from './model';

const STEP_MS = 1400;
const ORDERS = [
  { value: 'reverse', label: 'Reverse (newest first)' },
  { value: 'forward', label: 'Same as acquired' },
] as const;

export function OrderScene({ picker }: { picker: ReactNode }) {
  const [order, setOrder] = useState<ReleaseOrder>('reverse');
  const frames = useMemo(() => orderFrames(order), [order]);
  const player = usePlayer(frames, { interval: STEP_MS });
  const f = player.frame;
  const stateOf = (r: ResourceId) => (f.released.includes(r) ? 'released' : f.exposed.includes(r) ? 'exposed' : f.held.includes(r) ? 'held' : 'idle');

  return (
    <StageFrame
      player={player}
      height={400}
      legend={
        <Legend
          items={[
            { color: 'var(--info)', label: 'held' },
            { color: 'var(--ok)', label: 'released' },
            { color: 'var(--bad)', label: 'still held, but built on something already released' },
            { color: 'var(--hi)', label: 'acted on now' },
          ]}
        />
      }
      controls={[
        <>
          {picker}
          <Segmented label="Release order" value={order} onChange={setOrder} options={[...ORDERS]} />
        </>,
      ]}
    >
      <div className="rc stage-pad">
        <SectionTitle>the stack: top is the newest</SectionTitle>
        <ol className="rc-stack" aria-label="Resource stack">
          {[...RESOURCES].reverse().map((r) => (
            <li key={r} className={`rc-plate is-${stateOf(r)}${f.flash === r ? ' is-now' : ''}`}>
              <b>#{RESOURCES.indexOf(r) + 1}</b>
              <span>{RESOURCE_LABEL[r].name}</span>
              <code>{RESOURCE_LABEL[r].type}</code>
              <span className="rc-plate-state">{stateOf(r) === 'exposed' ? 'held, unsupported' : stateOf(r) === 'idle' ? 'not yet' : stateOf(r)}</span>
            </li>
          ))}
        </ol>
      </div>
    </StageFrame>
  );
}
