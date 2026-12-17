import { useMemo, type ReactNode } from 'react';
import { CodePanel } from '../../components/CodePanel';
import { StageFrame } from '../../components/StageFrame';
import { Legend } from '../../components/ui';
import { bytes } from '../../core/format';
import { usePlayer } from '../../core/usePlayer';
import {
  ATTEMPTS, BIG_BYTES, RETENTION_CODE, retentionFrames, stackFrames, WINDOW_ELEMENTS, type BigState, type BoxTone, type MemBox,
} from './gotchaFrames';

const STEP_MS = 1900;

const TONE_CLASS: Record<BoxTone, string> = { ok: 'is-ok', bad: 'is-bad', muted: 'is-muted' };

function Zone({ title, boxes, judged }: { title: string; boxes: MemBox[]; judged: boolean }) {
  return (
    <div className="sv-zone">
      <div className="sv-zone-title">{title}</div>
      {boxes.length === 0 && <div className="sv-empty">nothing of ours here</div>}
      {boxes.map((box) => (
        <div key={box.name} className="sv-mem">
          <div className="sv-mem-name">{box.name}</div>
          {box.fields.map((field) => (
            <div key={field.text} className={`sv-field ${judged ? TONE_CLASS[field.tone] : 'is-muted'}`}>
              {field.text}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function StackOnlyScene({ picker }: { picker: ReactNode }) {
  const frames = useMemo(stackFrames, []);
  const player = usePlayer(frames, { interval: STEP_MS });
  const f = player.frame;
  const attempt = ATTEMPTS[f.attempt];
  return (
    <StageFrame
      player={player}
      height={360}
      legend={
        <Legend
          items={[
            { color: 'var(--ok)', label: 'the compiler allows it' },
            { color: 'var(--bad)', label: 'the compiler refuses it' },
          ]}
        />
      }
      controls={picker}
    >
      <div className="sv-split stage-pad">
        <div className="sv-memory">
          <div className="sv-attempt-title">{f.judged ? attempt.title : 'Where can a Span live?'}</div>
          {f.judged && (
            <div className={`sv-verdict is-${attempt.verdict}`}>{attempt.verdict === 'allowed' ? 'compiles' : 'compile error'}</div>
          )}
          <div className="sv-zones">
            <Zone title="Stack" boxes={f.judged ? attempt.stack : []} judged={f.judged} />
            <Zone title="Heap" boxes={f.judged ? attempt.heap : []} judged={f.judged} />
          </div>
        </div>
        <CodePanel title="C#" lines={attempt.code} active={f.judged ? f.lines : null} />
      </div>
    </StageFrame>
  );
}

const BIG_LABEL: Record<BigState, string> = {
  none: 'not allocated yet',
  live: 'in use',
  held: 'still reachable: it cannot be freed',
  garbage: 'unreachable: the next collection can free it',
  freed: 'freed',
};

export function RetentionScene({ picker }: { picker: ReactNode }) {
  const frames = useMemo(retentionFrames, []);
  const player = usePlayer(frames, { interval: STEP_MS });
  const f = player.frame;
  return (
    <StageFrame
      player={player}
      height={330}
      legend={
        <Legend
          items={[
            { color: 'var(--bad)', label: 'memory held by the big array' },
            { color: 'var(--ok)', label: 'the small window' },
            { color: 'var(--dim)', label: 'free to collect, or freed' },
          ]}
        />
      }
      controls={picker}
    >
      <div className="sv-split stage-pad">
        <div className="sv-retain">
          <div className="sv-row-label">
            <code>big</code>
            <span>
              1,000,000 ints, {bytes(BIG_BYTES, { base: 1000, dp: 0 })}: {BIG_LABEL[f.big]}
            </span>
          </div>
          <div className={`sv-bar is-${f.big}`} role="img" aria-label={`The big array: ${BIG_LABEL[f.big]}`}>
            {f.window && <span className="sv-bar-window" title={`${WINDOW_ELEMENTS} elements`} />}
          </div>
          <div className="sv-row-label">
            <code>{f.window ? 'tiny' : 'tiny (none)'}</code>
            <span>{f.window ? `a window on ${WINDOW_ELEMENTS} of them: 12 bytes of interest` : 'no window alive'}</span>
          </div>
          {f.small && (
            <div className="sv-row-label">
              <code>small</code>
              <span>its own 3-element array: 12 bytes</span>
            </div>
          )}
          <p className="sv-note">Sizes are illustrative; no real garbage collector runs here.</p>
        </div>
        <CodePanel title="C#" lines={RETENTION_CODE} active={f.line} />
      </div>
    </StageFrame>
  );
}
