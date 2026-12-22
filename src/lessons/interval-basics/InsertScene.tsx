import { useMemo, useState, type ReactNode } from 'react';
import { StageFrame } from '../../components/StageFrame';
import { IntervalTimeline } from '../../components/intervals/IntervalTimeline';
import { ChipButton, Hint, Legend, Stat, Stats } from '../../components/ui';
import { dragInterval } from '../../core/intervalInput';
import { INTERVAL_NAMES as NAMES, span, sameList, type Interval } from '../../core/intervals';
import type { DragSource } from '../../core/plot';
import { usePlayer } from '../../core/usePlayer';
import { insertFrames } from './frames';
import { isTidy, type Phase } from './model';
import { INSERT_LIST, INSERT_PRESETS } from './presets';

const STEP_MS = 1100;
const PHASE_NAMES: Record<Phase, string> = { before: 'before', absorb: 'absorb', after: 'after' };
const HINT = 'Drag the ends of any interval. The list must stay sorted with gaps; the newcomer can go anywhere.';

/** Scene 3: insert one interval into a sorted, non-overlapping list in a single pass. */
export function InsertScene({ picker }: { picker: ReactNode }) {
  const [list, setList] = useState<Interval[]>(INSERT_LIST);
  const [added, setAdded] = useState<Interval>(INSERT_PRESETS[0].added);
  const [refusal, setRefusal] = useState<string | null>(null);
  const run = useMemo(() => insertFrames(list, added), [list, added]);
  const player = usePlayer(run.frames, { interval: STEP_MS });
  const f = player.frame;
  const done = new Set(f.done);
  const newIndex = list.length;

  const drag = (index: number, end: 'start' | 'end', time: number, via?: DragSource) => {
    if (index === newIndex) {
      setAdded(dragInterval(added, end, time, via));
      setRefusal(null);
      return;
    }
    const next = list.map((x, i) => (i === index ? dragInterval(x, end, time, via) : x));
    if (isTidy(next)) {
      setList(next);
      setRefusal(null);
    } else {
      setRefusal(`Refused: ${NAMES[index]} would meet a neighbour, and this method relies on a list with no overlaps or touches.`);
    }
  };

  return (
    <StageFrame
      player={player}
      height={220}
      stats={
        <Stats>
          <Stat label="Stretch" value={f.phase ? PHASE_NAMES[f.phase] : '–'} color="var(--hi)" />
          <Stat label="Block waiting" value={f.waiting ? span(f.waiting) : '–'} color="var(--violet)" sub="grows while it absorbs" />
          <Stat label="Output" value={f.out.length} color="var(--ok)" sub={`${run.out.length} when finished`} />
        </Stats>
      }
      legend={
        <Legend
          items={[
            { color: 'var(--hi)', label: 'being visited', shape: 'square' },
            { color: 'var(--info)', label: 'visited', shape: 'square' },
            { color: 'var(--dim)', label: 'not reached', shape: 'square' },
            { color: 'var(--violet)', label: `newcomer ${NAMES[newIndex]}, and the block still growing`, shape: 'square' },
            { color: 'var(--ok)', label: 'output (bottom row)', shape: 'square' },
          ]}
        />
      }
      controls={[
        picker,
        <>
          {INSERT_PRESETS.map((p) => (
            <ChipButton
              key={p.id}
              tone="info"
              on={sameList([p.added], [added]) && sameList(list, INSERT_LIST)}
              onClick={() => {
                setList(INSERT_LIST);
                setAdded(p.added);
                setRefusal(null);
              }}
            >
              {p.label}
            </ChipButton>
          ))}
          <Hint>
            <span role="status">{refusal ?? HINT}</span>
          </Hint>
        </>,
      ]}
    >
      <div className="iv-stage stage-pad">
        <IntervalTimeline
          fit
          intervals={[...list, added]}
          lanes={[...list.map(() => 0), 1]}
          laneCount={2}
          tone={(i) => (i === newIndex ? 'violet' : f.current === i ? 'hi' : done.has(i) ? 'info' : 'dim')}
          extra={f.waiting ? [...f.out, f.waiting] : f.out}
          extraTone={(i) => (i < f.out.length ? 'ok' : 'violet')}
          onDrag={drag}
          ariaLabel={`A sorted list of ${list.length} intervals, the new interval ${span(added)} and the output built so far`}
        />
      </div>
    </StageFrame>
  );
}
