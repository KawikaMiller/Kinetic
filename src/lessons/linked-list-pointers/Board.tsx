import { useMemo, type ReactNode } from 'react';
import { CodePanel, type LineState } from '../../components/CodePanel';
import { Tray } from '../../components/Panel';
import { StageFrame } from '../../components/StageFrame';
import { WideRegion } from '../../components/WideRegion';
import { Legend } from '../../components/ui';
import { minWidthForText } from '../../core/scale';
import { usePlayer } from '../../core/usePlayer';
import { NODE_CLASS } from './code';
import type { ListFrame } from './frames';
import { diagramSize } from './layout';
import { ListDiagram, type TagSpec } from './ListDiagram';
import { valueAt } from './model';

const STEP_MS = 900;
/** The smallest text in the drawing (the dummy label) is 11px: it never shrinks under 8px. */
const SMALLEST_TEXT_PX = 11;
const MIN_STAGE_HEIGHT = 220;

export interface BoardProps {
  frames: ListFrame[];
  code: readonly string[];
  /** Nearest-first: the first tag pointing at a node also tints it. */
  tags: readonly TagSpec[];
  orphanWord: string;
  ariaLabel: string;
  stats?: (frame: ListFrame) => ReactNode;
  controls: ReactNode[];
  /** Extra legend entries on top of the pointer tags. */
  legend?: { color: string; label: string; shape?: 'dot' | 'square' | 'line' }[];
  /** Extra panels under the diagram. */
  below?: ReactNode;
  /** Per-line states for the code panel, overriding the plain "this line is running". */
  codeState?: (frame: ListFrame, line: number) => LineState | null;
}

/** One scene: the list drawn from the current frame, the variables, the C# with the running line, and the player. */
export function Board({ frames, code, tags, orphanWord, ariaLabel, stats, controls, legend = [], below, codeState }: BoardProps) {
  const player = usePlayer(frames, { interval: STEP_MS });
  const f = player.frame;
  const size = useMemo(() => diagramSize(frames.flatMap((x) => x.nodes)), [frames]);
  const declared = tags.filter((t) => f.vars[t.name] !== undefined);

  return (
    <StageFrame
      player={player}
      height={MIN_STAGE_HEIGHT}
      stats={stats?.(f)}
      legend={
        <Legend
          items={[
            ...tags.map((t) => ({ color: `var(--${t.tone})`, label: t.name, shape: 'dot' as const })),
            { color: 'var(--hi)', label: 'arrow just rewired', shape: 'line' },
            { color: 'var(--bad)', label: orphanWord, shape: 'square' },
            ...legend,
          ]}
        />
      }
      controls={controls}
    >
      <div className="lp stage-pad">
        <div className="lp-main">
          <WideRegion minWidth={minWidthForText(size.width, SMALLEST_TEXT_PX)} label="Linked list: scroll sideways to see all of it">
            <ListDiagram step={f} tags={tags} width={size.width} height={size.height} orphanWord={orphanWord} ariaLabel={ariaLabel} />
          </WideRegion>
          <Tray label="Pointer variables" labelWeight="regular" stack ariaLabel="Pointer variables">
            <div className="lp-vars">
              {declared.map((t) => {
                const v = valueAt(f, t.name);
                return (
                  <span key={t.name} className={`chip tone-${t.tone}`}>
                    {t.name} = {v === null ? 'null' : v}
                  </span>
                );
              })}
            </div>
          </Tray>
          {below}
        </div>
        <div className="lp-side">
          <CodePanel
            title="C#"
            className="lp-code"
            lines={code}
            stateOf={(i) => codeState?.(f, i) ?? (i === f.line ? 'now' : 'idle')}
          />
          <p className="lp-note">The shape is the same in any language: Java, C, Python and JavaScript differ only in syntax.</p>
          <details className="lp-class">
            <summary>The Node class these snippets use</summary>
            <CodePanel lines={NODE_CLASS} gutter="none" />
          </details>
        </div>
      </div>
    </StageFrame>
  );
}
