import { useMemo, useState, type ReactNode } from 'react';
import { CodePanel } from '../../components/CodePanel';
import { SectionTitle } from '../../components/Panel';
import { StageFrame } from '../../components/StageFrame';
import { Hint, Legend, Slider } from '../../components/ui';
import { usePlayer } from '../../core/usePlayer';
import { finalizerFrames } from './frames';
import { FINALIZER_LISTINGS } from './listings';
import { B_TRIES, GC_EARLIEST, GC_NEVER, OPEN_AT, SCOPE_EXIT, TICKS, laneCells, timelineEvents, type Lane } from './model';

const STEP_MS = 1500;
const DEFAULT_GC = 12;
const LANES: { lane: Lane; title: string; lines: readonly string[] }[] = [
  { lane: 'dispose', title: 'using: Dispose at scope exit', lines: FINALIZER_LISTINGS.dispose },
  { lane: 'finalizer', title: 'no Dispose: wait for the finalizer', lines: FINALIZER_LISTINGS.finalizer },
];
const MARK: Record<string, string> = { open: 'A', exit: 'x', gc: 'GC', b: 'B' };

export function FinalizerScene({ picker }: { picker: ReactNode }) {
  const [gcAt, setGcAt] = useState(DEFAULT_GC);
  const frames = useMemo(() => finalizerFrames(gcAt), [gcAt]);
  const player = usePlayer(frames, { interval: STEP_MS });
  const f = player.frame;
  const marks = useMemo(() => new Map(timelineEvents(gcAt).map((e) => [e.tick, MARK[e.kind]])), [gcAt]);

  return (
    <StageFrame
      player={player}
      height={520}
      legend={
        <Legend
          items={[
            { color: 'var(--info)', label: 'handle held, in use' },
            { color: 'var(--bad)', label: 'unreachable but still open' },
            { color: 'var(--ok)', label: 'handle closed' },
            { color: 'var(--dim)', label: 'time not reached yet' },
          ]}
        />
      }
      controls={[
        <>
          {picker}
          <Slider label="GC runs at" value={gcAt} min={GC_EARLIEST} max={GC_NEVER} onChange={setGcAt} format={(v) => (v >= GC_NEVER ? 'never' : `tick ${v}`)} />
        </>,
      ]}
    >
      <div className="rc stage-pad">
        <Hint block>Simulated, made-up ticks. A opens the file at tick {OPEN_AT}, leaves its scope at tick {SCOPE_EXIT}; B wants the same file at tick {B_TRIES}.</Hint>
        {LANES.map(({ lane, title, lines }) => {
          const cells = laneCells(lane, gcAt);
          return (
            <div key={lane} className="rc-lane">
              <SectionTitle>{title}</SectionTitle>
              <div className="rc-cells" role="img" aria-label={`${title}: handle state for each tick`}>
                {cells.map((state, t) => (
                  <span key={t} className={`rc-tick is-${t <= f.cursor ? state : 'future'}`} />
                ))}
              </div>
              <CodePanel lines={lines} className="rc-code" />
            </div>
          );
        })}
        <div className="rc-axis" aria-hidden="true">
          {Array.from({ length: TICKS }, (_, t) => (
            <span key={t} className={`rc-axis-cell${t === f.cursor ? ' is-now' : ''}`}>
              <i>{marks.get(t) ?? ''}</i>
              {t}
            </span>
          ))}
        </div>
        <Hint block>A: opens the file. x: A&apos;s scope ends. B: B tries to open it. GC: the garbage collector runs.</Hint>
      </div>
    </StageFrame>
  );
}
