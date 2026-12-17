import { useMemo, useState, type ReactNode } from 'react';
import { Bar } from '../../components/Bar';
import { SectionTitle } from '../../components/Panel';
import { StageFrame } from '../../components/StageFrame';
import { Hint, Legend, Slider, Stat, Stats, Toggle } from '../../components/ui';
import { usePlayer } from '../../core/usePlayer';
import { leakFrames } from './frames';
import { HANDLE_LIMIT, REQUESTS, SEED, leakRun, type LeakConfig } from './model';

const STEP_MS = 350;
const MAX_ERROR_PCT = 50;
const DEFAULT_ERROR_PCT = 20;
const SLOTS = Array.from({ length: HANDLE_LIMIT }, (_, i) => i);

export function ScaleScene({ picker }: { picker: ReactNode }) {
  const [errorPct, setErrorPct] = useState(DEFAULT_ERROR_PCT);
  const [cleanup, setCleanup] = useState(false);
  const cfg: LeakConfig = useMemo(() => ({ seed: SEED, errorPct, cleanup, requests: REQUESTS, limit: HANDLE_LIMIT }), [errorPct, cleanup]);
  const run = useMemo(() => leakRun(cfg), [cfg]);
  const frames = useMemo(() => leakFrames(cfg, run), [cfg, run]);
  const player = usePlayer(frames, { interval: STEP_MS });
  const f = player.frame;
  const full = f.open >= HANDLE_LIMIT;

  return (
    <StageFrame
      player={player}
      height={420}
      stats={
        <Stats>
          <Stat label="Requests handled" value={f.n.toLocaleString('en-US')} />
          <Stat label="Handles open" value={`${f.open} / ${HANDLE_LIMIT}`} color={f.failed ? 'var(--bad)' : undefined}>
            <Bar value={f.open} max={HANDLE_LIMIT} tone={full ? 'bad' : 'info'} height={6} ariaLabel={`${f.open} of ${HANDLE_LIMIT} handles open`} />
          </Stat>
          <Stat label="Requests that threw" value={f.threw} />
        </Stats>
      }
      legend={
        <Legend
          items={[
            { color: 'var(--bad)', label: 'leaked handle (never closed)' },
            { color: 'var(--dim)', label: 'free slot' },
            { color: 'var(--ok)', label: 'cleanup on: nothing stays open' },
          ]}
        />
      }
      controls={[
        <>
          {picker}
          <Slider label="Error rate" value={errorPct} min={0} max={MAX_ERROR_PCT} onChange={setErrorPct} format={(v) => `${v}%`} />
          <Toggle label="Handler" value={cleanup} onChange={setCleanup} off="No cleanup" on="using" />
        </>,
      ]}
    >
      <div className="rc stage-pad">
        <Hint block>Simulated: seed {SEED}, a limit of {HANDLE_LIMIT} handles for the demo, {REQUESTS.toLocaleString('en-US')} requests at most. Not measured from a real server.</Hint>
        <SectionTitle>open handles, one slot each</SectionTitle>
        <ul className="rc-slots" aria-label={`${f.open} of ${HANDLE_LIMIT} handle slots taken`}>
          {SLOTS.map((i) => (
            <li key={i} className={`rc-slot${i < f.open ? ' is-open' : ''}`} />
          ))}
        </ul>
        {f.failed ? (
          <p className="rc-fail" role="status">
            Request {f.n}: <code>IOException: Too many open files</code>
          </p>
        ) : (
          <p className="rc-fail is-quiet">{f.open === 0 ? 'No handle is leaked.' : 'Each red slot is a handle nobody will close.'}</p>
        )}
      </div>
    </StageFrame>
  );
}
