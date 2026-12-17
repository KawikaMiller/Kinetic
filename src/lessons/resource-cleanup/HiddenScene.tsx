import { useMemo, useState, type ReactNode } from 'react';
import { CodePanel } from '../../components/CodePanel';
import { SectionTitle } from '../../components/Panel';
import { StageFrame } from '../../components/StageFrame';
import { Legend, Toggle } from '../../components/ui';
import { usePlayer } from '../../core/usePlayer';
import { hiddenFrames } from './frames';
import { HIDDEN_LISTINGS } from './listings';

const STEP_MS = 1700;

export function HiddenScene({ picker }: { picker: ReactNode }) {
  const [catches, setCatches] = useState(false);
  const frames = useMemo(() => hiddenFrames(catches), [catches]);
  const player = usePlayer(frames, { interval: STEP_MS });
  const f = player.frame;
  const out = f.outcome;
  const bodyTone = !f.bodyThrown ? 'idle' : out?.lost === 'body' ? 'lost' : 'bad';
  const cleanupTone = !f.cleanupThrown ? 'idle' : f.cleanupCaught ? 'caught' : 'bad';

  return (
    <StageFrame
      player={player}
      height={420}
      legend={
        <Legend
          items={[
            { color: 'var(--bad)', label: 'exception thrown' },
            { color: 'var(--dim)', label: 'lost: never reaches the caller' },
            { color: 'var(--ok)', label: 'reaches the caller; caught and logged' },
          ]}
        />
      }
      controls={[
        <>
          {picker}
          <Toggle label="Cleanup code" value={catches} onChange={setCatches} off="Lets it escape" on="Catches and logs" />
        </>,
      ]}
    >
      <div className="rc stage-pad">
        <CodePanel title={catches ? 'cleanup that cannot throw' : 'cleanup that throws'} lines={catches ? HIDDEN_LISTINGS.safe : HIDDEN_LISTINGS.plain} className="rc-code" />
        <SectionTitle>exceptions</SectionTitle>
        <ul className="rc-throws">
          <li className={`rc-throw is-${bodyTone}`}>
            <b>InvalidOperationException</b>
            <span>{!f.bodyThrown ? 'not thrown yet' : out?.lost === 'body' ? 'lost: replaced, the caller never sees it' : 'thrown from Process: the real cause'}</span>
          </li>
          <li className={`rc-throw is-${cleanupTone}`}>
            <b>IOException</b>
            <span>{!f.cleanupThrown ? 'not thrown yet' : f.cleanupCaught ? 'caught and logged inside the cleanup' : 'thrown from the finally block'}</span>
          </li>
        </ul>
        <p className={`rc-caller${out ? (out.surfaced === 'body' ? ' is-ok' : ' is-bad') : ''}`}>
          The caller sees: <b>{!out ? '...' : out.surfaced === 'body' ? 'InvalidOperationException' : 'IOException'}</b>
        </p>
      </div>
    </StageFrame>
  );
}
