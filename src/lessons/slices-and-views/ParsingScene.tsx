import { useMemo, useState, type ReactNode } from 'react';
import { ArrayStrip, type ArrayCellState } from '../../components/ArrayStrip';
import { CodePanel } from '../../components/CodePanel';
import { Box, SectionTitle } from '../../components/Panel';
import { StageFrame } from '../../components/StageFrame';
import { Legend, Provenance, ProvenanceRow, Slider, Stat, Stats } from '../../components/ui';
import { bytes, integer, plural, times } from '../../core/format';
import { usePlayer } from '../../core/usePlayer';
import { COPY_CODE, parseFrames, SAMPLE_CSV, VIEW_CODE, type ParseFrame } from './parseFrames';
import { CHAR_BYTES, parseCsvCopying, parseCsvViewing, uniformCsv } from './model';

const STEP_MS = 1400;
/** Counts for the slider: the list sizes it can pick. */
const SIZES = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
const SCALE_DIGITS = 3;
const START_SIZE_INDEX = 4;
const CELL_PX = 30;
const CHAR_FONT_PX = 12;

const LEGEND = (
  <Legend
    items={[
      { color: 'var(--bad)', label: 'copied into a new string' },
      { color: 'var(--ok)', label: 'a window on the original' },
      { color: 'var(--hi)', label: 'the number being read' },
    ]}
  />
);

/** The characters of `s` padded with blanks to `columns`, so every strip in a lane shares one grid. */
const padded = (s: string, columns: number) => Array.from({ length: columns }, (_, i) => s[i] ?? '');

function CopyLane({ frame, text }: { frame: ParseFrame; text: string }) {
  const rest = text.slice(frame.restFrom);
  const token = frame.token;
  const inToken = (i: number) => token !== null && i >= token.start - frame.restFrom && i < token.end - frame.restFrom;
  const fresh = frame.fresh ? text.slice(frame.fresh.from, frame.fresh.to) : '';
  return (
    <div className="sv-lane is-copy">
      <SectionTitle>Copying: Substring</SectionTitle>
      <CodePanel lines={COPY_CODE} active={frame.lines} />
      <div className="sv-lane-strip">
        <div className="sv-row-label">
          <code>rest</code>
          <span>the string the loop is working on</span>
        </div>
        <ArrayStrip
          values={padded(rest, text.length)}
          cellState={(i): ArrayCellState => (i < rest.length && inToken(i) ? 'active' : 'idle')}
          cellClass={(i) => (i < rest.length ? '' : 'sv-ghost')}
          cellMax={CELL_PX}
          fontSize={CHAR_FONT_PX}
        />
      </div>
      <div className="sv-lane-strip">
        <div className="sv-row-label">
          <code>new string</code>
          <span>{frame.fresh ? 'just allocated, characters copied in' : 'none this step'}</span>
        </div>
        <ArrayStrip
          values={padded(fresh, text.length)}
          cellTone={(i) => (i < fresh.length ? 'bad' : null)}
          cellClass={(i) => (i < fresh.length ? '' : 'sv-ghost')}
          cellMax={CELL_PX}
          fontSize={CHAR_FONT_PX}
        />
      </div>
    </div>
  );
}

function ViewLane({ frame, text }: { frame: ParseFrame; text: string }) {
  const token = frame.token;
  return (
    <div className="sv-lane is-view">
      <SectionTitle>Viewing: ReadOnlySpan</SectionTitle>
      <CodePanel lines={VIEW_CODE} active={frame.lines} />
      <div className="sv-lane-strip">
        <div className="sv-row-label">
          <code>text</code>
          <span>the one original string, never copied</span>
        </div>
        <ArrayStrip
          values={padded(text, text.length)}
          cellState={(i): ArrayCellState => (i < frame.viewStart ? 'dim' : 'idle')}
          ranges={token ? [{ from: token.start, to: token.end - 1, tone: 'ok' }] : []}
          pointers={[{ i: Math.min(frame.viewStart, text.length - 1), label: 'rest', tone: 'info' }]}
          cellMax={CELL_PX}
          fontSize={CHAR_FONT_PX}
        />
      </div>
    </div>
  );
}

/** The slider's what-if: the same two strategies on a longer list. Counts come from the model, not a clock. */
function ScaleUp({ k }: { k: number }) {
  const text = useMemo(() => uniformCsv(k, SCALE_DIGITS), [k]);
  const copying = useMemo(() => parseCsvCopying(text), [text]);
  const viewing = useMemo(() => parseCsvViewing(text), [text]);
  const factor = copying.charsCopied / text.length;
  return (
    <Box className="sv-scale">
      <SectionTitle hint="same two loops, longer list">Scale it up</SectionTitle>
      <p className="sv-scale-line">
        {plural(k, 'number')} of {SCALE_DIGITS} digits is a text of <b>{integer(text.length)}</b> characters.
      </p>
      <p className="sv-scale-line is-copy">
        Copying: <b>{integer(copying.charsCopied)}</b> characters copied in {plural(copying.allocations, 'new string')}, about{' '}
        {bytes(copying.charsCopied * CHAR_BYTES, { base: 1000, dp: 1 })}, which is <b>{times(Math.round(factor))}</b> the size of the text.
      </p>
      <p className="sv-scale-line is-view">
        Viewing: <b>{integer(viewing.charsCopied)}</b> characters copied, {plural(viewing.allocations, 'new string')}.
      </p>
      <ProvenanceRow>
        <Provenance kind="simulated">counted by a model, nothing is timed; 2 bytes a character, object headers ignored</Provenance>
      </ProvenanceRow>
    </Box>
  );
}

export function ParsingScene({ picker }: { picker: ReactNode }) {
  const frames = useMemo(() => parseFrames(), []);
  const player = usePlayer(frames, { interval: STEP_MS });
  const [sizeIndex, setSizeIndex] = useState(START_SIZE_INDEX);
  const f = player.frame;
  return (
    <StageFrame
      player={player}
      height={560}
      stats={
        <Stats>
          <Stat label="Sum so far" value={f.sum} color="var(--hi)" />
          <Stat label="Copying: chars copied" value={f.charsCopied} color={f.charsCopied > 0 ? 'var(--bad)' : undefined} sub={plural(f.allocations, 'new string')} />
          <Stat label="Viewing: chars copied" value={0} color="var(--ok)" sub="0 new strings" />
        </Stats>
      }
      legend={LEGEND}
      controls={[
        picker,
        <Slider
          key="size"
          label="Numbers in the list"
          value={sizeIndex}
          min={0}
          max={SIZES.length - 1}
          onChange={setSizeIndex}
          format={(i) => integer(SIZES[i])}
        />,
      ]}
    >
      <div className="sv-parse stage-pad">
        <div className="sv-lanes">
          <CopyLane frame={f} text={SAMPLE_CSV} />
          <ViewLane frame={f} text={SAMPLE_CSV} />
        </div>
        <ScaleUp k={SIZES[sizeIndex]} />
      </div>
    </StageFrame>
  );
}
