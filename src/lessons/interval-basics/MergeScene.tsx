import { useMemo, useState, type ReactNode } from 'react';
import { StageFrame } from '../../components/StageFrame';
import { IntervalControls } from '../../components/intervals/IntervalControls';
import { IntervalTimeline } from '../../components/intervals/IntervalTimeline';
import { useIntervals } from '../../components/intervals/useIntervals';
import { Legend, Stat, Stats, Toggle } from '../../components/ui';
import { usePlayer } from '../../core/usePlayer';
import { scanFrames } from './frames';
import { MERGE_PRESETS } from './presets';

const STEP_MS = 1100;
const JOIN_HINT = 'Touching intervals join. With [start, end) they share no time but cover one unbroken stretch; with both ends included they share a point, so they join either way. Drag a handle or type the list.';

/** Scene 2: one pass against the last block, with the two classic bugs behind switches. */
export function MergeScene({ picker }: { picker: ReactNode }) {
  const state = useIntervals(MERGE_PRESETS[0].intervals);
  const [sorted, setSorted] = useState(true);
  const [keepLaterEnd, setKeepLaterEnd] = useState(true);
  const run = useMemo(() => scanFrames(state.intervals, { sorted, keepLaterEnd }), [state.intervals, sorted, keepLaterEnd]);
  const player = usePlayer(run.frames, { interval: STEP_MS });
  const f = player.frame;
  const done = new Set(f.done);
  const wrong = f.correct === false;

  return (
    <StageFrame
      player={player}
      height={300}
      stats={
        <Stats>
          <Stat label="Visited" value={`${f.done.length} of ${state.intervals.length}`} />
          <Stat label="Output blocks" value={f.out.length} color={wrong ? 'var(--bad)' : 'var(--ok)'} />
          <Stat
            label="Same as the true union?"
            value={f.correct === null ? '–' : f.correct ? 'yes' : 'no'}
            color={f.correct === null ? undefined : wrong ? 'var(--bad)' : 'var(--ok)'}
            sub="checked when the pass ends"
          />
        </Stats>
      }
      legend={
        <Legend
          items={[
            { color: 'var(--hi)', label: 'being visited', shape: 'square' },
            { color: 'var(--info)', label: 'visited', shape: 'square' },
            { color: 'var(--dim)', label: 'not reached', shape: 'square' },
            { color: 'var(--ok)', label: 'output (bottom row)', shape: 'square' },
            { color: 'var(--bad)', label: 'wrong output', shape: 'square' },
          ]}
        />
      }
      controls={[
        <>
          {picker}
          <Toggle label="Sort by start" value={sorted} onChange={setSorted} />
          <Toggle label="When joining, end =" value={keepLaterEnd} onChange={setKeepLaterEnd} off="newest end" on="later end" />
        </>,
        <IntervalControls key="list" state={state} presets={MERGE_PRESETS} hint={JOIN_HINT} />,
      ]}
    >
      <div className="iv-stage stage-pad">
        <IntervalTimeline
          fit
          intervals={state.intervals}
          tone={(i) => (f.current === i ? 'hi' : done.has(i) ? 'info' : 'dim')}
          extra={f.out}
          extraTone={wrong ? 'bad' : 'ok'}
          onDrag={state.drag}
          ariaLabel={`${state.intervals.length} intervals and the output built so far`}
        />
      </div>
    </StageFrame>
  );
}
