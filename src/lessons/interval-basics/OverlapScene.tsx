import { useState, type ReactNode } from 'react';
import { StageFrame } from '../../components/StageFrame';
import { IntervalTimeline } from '../../components/intervals/IntervalTimeline';
import { useIntervals } from '../../components/intervals/useIntervals';
import { ChipButton, Hint, Legend, Segmented, Stat, Stats } from '../../components/ui';
import { span } from '../../core/intervals';
import { sameList } from './frames';
import { overlapTest, sharedPart, type Convention } from './model';
import { PAIR_PRESETS } from './presets';

const answer = (v: boolean) => (v ? 'true' : 'false');

/** Scene 1: two intervals to drag, and the two comparisons that decide whether they overlap. */
export function OverlapScene({ picker }: { picker: ReactNode }) {
  const state = useIntervals(PAIR_PRESETS[0].intervals);
  const [convention, setConvention] = useState<Convention>('half-open');
  const [a, b] = state.intervals;
  const test = overlapTest(a, b, convention);
  const shared = sharedPart(a, b, convention);
  const op = convention === 'closed' ? '<=' : '<';
  const show = (x: { start: number; end: number }) => (convention === 'closed' ? `[${x.start}, ${x.end}]` : span(x));

  return (
    <StageFrame
      height={200}
      intro={
        shared ? (
          <>
            {show(a)} and {show(b)} <span className="hl ok">overlap</span>: each starts in time for the other.{' '}
            {shared.start === shared.end ? `They share the single point ${shared.start}.` : `They share ${show(shared)}.`}
          </>
        ) : (
          <>
            {show(a)} and {show(b)} <span className="hl bad">do not overlap</span>: {test.aStartsInTime ? 'b starts too late, after a is over.' : 'a starts too late, after b is over.'}
          </>
        )
      }
      introKey={[a.start, a.end, b.start, b.end, convention]}
      stats={
        <Stats>
          <Stat label={<span className="keep-case">a.start {op} b.end</span>} value={answer(test.aStartsInTime)} color={test.aStartsInTime ? 'var(--ok)' : 'var(--bad)'} sub={`${a.start} ${op} ${b.end}`} />
          <Stat label={<span className="keep-case">b.start {op} a.end</span>} value={answer(test.bStartsInTime)} color={test.bStartsInTime ? 'var(--ok)' : 'var(--bad)'} sub={`${b.start} ${op} ${a.end}`} />
          <Stat label="Overlap (both true)" value={test.overlaps ? 'yes' : 'no'} color={test.overlaps ? 'var(--ok)' : 'var(--bad)'} />
        </Stats>
      }
      legend={
        <Legend
          items={[
            { color: 'var(--info)', label: 'a (top)', shape: 'square' },
            { color: 'var(--violet)', label: 'b (middle)', shape: 'square' },
            { color: 'var(--ok)', label: 'shared part (bottom)', shape: 'square' },
          ]}
        />
      }
      controls={[
        <>
          {picker}
          <Segmented
            label="Ends"
            value={convention}
            onChange={setConvention}
            options={[
              { value: 'half-open', label: 'half-open [s, e)' },
              { value: 'closed', label: 'closed [s, e]' },
            ]}
          />
        </>,
        <>
          {PAIR_PRESETS.map((p) => (
            <ChipButton key={p.id} tone="info" on={sameList(p.intervals, state.intervals)} onClick={() => state.load(p.intervals)}>{p.label}</ChipButton>
          ))}
          <Hint>Drag any end, or focus it and use the arrow keys.</Hint>
        </>,
      ]}
    >
      <div className="iv-stage stage-pad">
        <IntervalTimeline
          fit
          intervals={state.intervals}
          tone={(i) => (i === 0 ? 'info' : 'violet')}
          extra={shared ? [shared] : []}
          onDrag={state.drag}
          ariaLabel={`Interval a ${show(a)} and interval b ${show(b)}: ${test.overlaps ? 'they overlap' : 'they do not overlap'}`}
        />
      </div>
    </StageFrame>
  );
}
