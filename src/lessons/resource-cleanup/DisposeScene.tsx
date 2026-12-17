import { useMemo, useState, type ReactNode } from 'react';
import { CodePanel } from '../../components/CodePanel';
import { SectionTitle } from '../../components/Panel';
import { StageFrame } from '../../components/StageFrame';
import { Legend, Stat, Stats, Toggle } from '../../components/ui';
import { usePlayer } from '../../core/usePlayer';
import { disposeFrames } from './frames';
import { DISPOSE_LISTINGS } from './listings';

const STEP_MS = 1600;
const CALL_SOURCE = ['conn.Close() in the middle of the method', 'using, at the end of the scope'];

export function DisposeScene({ picker }: { picker: ReactNode }) {
  const [guarded, setGuarded] = useState(false);
  const frames = useMemo(() => disposeFrames(guarded), [guarded]);
  const player = usePlayer(frames, { interval: STEP_MS });
  const f = player.frame;
  const releases = f.calls.at(-1)?.total ?? 0;

  return (
    <StageFrame
      player={player}
      height={380}
      stats={
        <Stats>
          <Stat label="Times the connection was returned" value={releases} color={releases > 1 ? 'var(--bad)' : undefined} />
        </Stats>
      }
      legend={
        <Legend
          items={[
            { color: 'var(--ok)', label: 'released once; or a harmless no-op' },
            { color: 'var(--bad)', label: 'released again' },
            { color: 'var(--dim)', label: 'not called yet' },
          ]}
        />
      }
      controls={[
        <>
          {picker}
          <Toggle label="Dispose" value={guarded} onChange={setGuarded} off="No flag" on="Guarded by a flag" />
        </>,
      ]}
    >
      <div className="rc stage-pad">
        <CodePanel title={guarded ? 'idempotent Dispose' : 'Dispose without a guard'} lines={guarded ? DISPOSE_LISTINGS.guarded : DISPOSE_LISTINGS.unguarded} className="rc-code" />
        <SectionTitle>the calls</SectionTitle>
        <ol className="rc-calls">
          {CALL_SOURCE.map((source, i) => {
            const call = f.calls[i];
            const tone = !call ? 'idle' : call.released && i > 0 ? 'bad' : 'ok';
            return (
              <li key={source} className={`rc-call is-${tone}`}>
                <b>Call {i + 1}</b>
                <span>{source}</span>
                <span className="rc-call-result">{!call ? 'not called yet' : call.released ? (i > 0 ? 'returned to the pool again' : 'returned to the pool') : 'no-op'}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </StageFrame>
  );
}
