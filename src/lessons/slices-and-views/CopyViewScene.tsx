import { useMemo, type ReactNode } from 'react';
import { CodePanel } from '../../components/CodePanel';
import { StageFrame } from '../../components/StageFrame';
import { Legend, Stat, Stats } from '../../components/ui';
import { bytes, plural } from '../../core/format';
import { usePlayer } from '../../core/usePlayer';
import { COPY_VIEW_CODE, copyViewFrames, STALE_CODE, STALE_COLUMNS, staleFrames, type SliceFrame } from './frames';
import { SliceRows } from './SliceRows';

const STEP_MS = 1500;
const COPY_VIEW_COLUMNS = 8;
/** Tall enough for the most rows a scene shows at once, so the caption below doesn't jump. */
const COPY_VIEW_HEIGHT = 330;
const STALE_HEIGHT = 420;

const LEGEND = (
  <Legend
    items={[
      { color: 'var(--ok)', label: 'view: a window on the same cells' },
      { color: 'var(--bad)', label: 'copy: its own new array' },
      { color: 'var(--hi)', label: 'cell written or read now' },
    ]}
  />
);

/** The running bill: what each step has allocated and copied. */
function Bill({ frame }: { frame: SliceFrame }) {
  const { arraysAllocated, elementsCopied, bytesAllocated } = frame.heap;
  return (
    <Stats>
      <Stat label="Arrays allocated" value={arraysAllocated} />
      <Stat label="Elements copied" value={elementsCopied} color={elementsCopied > 0 ? 'var(--bad)' : 'var(--ok)'} sub={plural(elementsCopied, 'element')} />
      <Stat label="Bytes allocated" value={bytes(bytesAllocated, { dp: 0 })} sub="ints are 4 bytes each" />
    </Stats>
  );
}

function SliceScene({
  frames, code, columns, height, picker,
}: {
  frames: SliceFrame[];
  code: string[];
  columns: number;
  height: number;
  picker: ReactNode;
}) {
  const player = usePlayer(frames, { interval: STEP_MS });
  const f = player.frame;
  return (
    <StageFrame player={player} height={height} stats={<Bill frame={f} />} legend={LEGEND} controls={picker}>
      <div className="sv-split stage-pad">
        <SliceRows frame={f} columns={columns} />
        <CodePanel title="C#" lines={code} active={f.line} />
      </div>
    </StageFrame>
  );
}

export function CopyViewScene({ picker }: { picker: ReactNode }) {
  const frames = useMemo(copyViewFrames, []);
  return <SliceScene frames={frames} code={COPY_VIEW_CODE} columns={COPY_VIEW_COLUMNS} height={COPY_VIEW_HEIGHT} picker={picker} />;
}

export function StaleScene({ picker }: { picker: ReactNode }) {
  const frames = useMemo(staleFrames, []);
  return <SliceScene frames={frames} code={STALE_CODE} columns={STALE_COLUMNS} height={STALE_HEIGHT} picker={picker} />;
}
