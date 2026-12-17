import { useMemo, useState } from 'react';
import { StageFrame } from '../../components/StageFrame';
import { ChipButton, Legend, Stat, Stats } from '../../components/ui';
import { integer } from '../../core/format';
import { usePlayer } from '../../core/usePlayer';
import { ApiPanel } from './ApiPanel';
import { DataPanel } from './DataPanel';
import { Diagram } from './Diagram';
import { buildFrames, stageStart } from './frames';
import { DEFAULT_REQUIREMENTS, type RedirectStatus, type Requirements, STAGES, suggestedRedirect } from './model';
import { LINKS_PER_DAY, NumbersPanel, type NumbersChoice } from './NumbersPanel';
import { dataSize, estimate } from './numbers';
import { RequirementsPanel } from './RequirementsPanel';
import { ScalePanel } from './ScalePanel';
import { TradeoffsPanel } from './TradeoffsPanel';
import './styles.css';

const DEFAULT_NUMBERS: NumbersChoice = { linksIndex: 1, readsPerWrite: 100, years: 5 };
/** Milliseconds a frame stays up on autoplay: long enough to read a caption of this length. */
const FRAME_MS = 4200;

export function Stage() {
  const [req, setReq] = useState<Requirements>(DEFAULT_REQUIREMENTS);
  const [choice, setChoice] = useState<NumbersChoice>(DEFAULT_NUMBERS);
  const [redirect, setRedirect] = useState<RedirectStatus>(suggestedRedirect(DEFAULT_REQUIREMENTS));

  const est = useMemo(
    () => estimate({ newLinksPerDay: LINKS_PER_DAY[choice.linksIndex], readsPerWrite: choice.readsPerWrite, years: choice.years, analytics: req.analytics, expiry: req.expiry }),
    [choice, req.analytics, req.expiry],
  );
  const frames = useMemo(() => buildFrames({ req, est, redirect }), [req, est, redirect]);
  const player = usePlayer(frames, { interval: FRAME_MS, autoplayOnChange: false });
  const f = player.frame;

  /** An edit rebuilds the frames: stay on the frame being read instead of rewinding. */
  const stay = () => player.queueNext({ play: false, from: player.index });
  const editReq = (patch: Partial<Requirements>) => { stay(); setReq({ ...req, ...patch }); };
  const editNumbers = (patch: Partial<NumbersChoice>) => { stay(); setChoice({ ...choice, ...patch }); };
  const editRedirect = (r: RedirectStatus) => { stay(); setRedirect(r); };
  const seekBeat = (beat: number) => player.seek(stageStart(frames, f.stage) + beat);

  return (
    <StageFrame
      player={player}
      height={520}
      stats={f.stage >= 1 && (
        <Stats>
          <Stat label="Writes" value={`${integer(est.writesPerSec)}/s`} sub="assumed" />
          <Stat label="Peak redirects" value={`${integer(est.peakReadsPerSec)}/s`} color="var(--info)" sub="assumed" />
          <Stat label="Storage" value={dataSize(est.storageBytes)} sub="assumed" />
        </Stats>
      )}
      legend={
        <Legend items={[
          { color: 'var(--hi)', label: 'in focus now', shape: 'square' },
          { color: 'var(--violet)', label: 'shards', shape: 'square' },
          { color: 'var(--bad)', label: 'fails', shape: 'square' },
        ]} />
      }
    >
      <div className="sdf">
        <nav className="sdf-nav" aria-label="The six stages">
          {STAGES.map((s, i) => (
            <ChipButton
              key={s.id}
              tone={i < f.stage ? 'ok' : i === f.stage ? 'hi' : 'muted'}
              on={i === f.stage}
              onStyle="solid"
              size="md"
              onClick={() => player.seek(stageStart(frames, i))}
            >
              {s.label}
            </ChipButton>
          ))}
        </nav>
        <div className="sdf-main">
          <div className="sdf-diagram">
            <Diagram frame={f} servers={est.servers} />
          </div>
          <div className="sdf-panel">
            {f.stage === 0 && <RequirementsPanel req={req} onChange={editReq} />}
            {f.stage === 1 && <NumbersPanel choice={choice} est={est} onChange={editNumbers} />}
            {f.stage === 2 && <ApiPanel beat={f.beat} req={req} redirect={redirect} onRedirect={editRedirect} />}
            {f.stage === 3 && <DataPanel req={req} est={est} beat={f.beat} />}
            {f.stage === 4 && <ScalePanel beat={f.beat} est={est} req={req} onSeek={seekBeat} />}
            {f.stage === 5 && <TradeoffsPanel beat={f.beat} req={req} onSeek={seekBeat} />}
          </div>
        </div>
      </div>
    </StageFrame>
  );
}
