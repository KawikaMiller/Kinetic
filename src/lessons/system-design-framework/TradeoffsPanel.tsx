import { useState } from 'react';
import { Box, SectionTitle } from '../../components/Panel';
import { Button, Hint } from '../../components/ui';
import { failures } from './failures';
import { CHECKLIST, checklistText, reactions, type Requirements, STAGES, type StageId } from './model';

type CopyState = 'idle' | 'copied' | 'unavailable';

export function TradeoffsPanel({ beat, req, onSeek }: { beat: number; req: Requirements; onSeek: (beat: number) => void }) {
  const [done, setDone] = useState<ReadonlySet<StageId>>(new Set());
  const [copy, setCopy] = useState<CopyState>('idle');
  const list = failures(req.availability);
  const mine = reactions(req).filter((r) => r.stage === 'tradeoffs');

  const toggle = (id: StageId) => {
    const next = new Set(done);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setDone(next);
  };
  const copyList = () => {
    // Writes the checklist text to the clipboard on this device; nothing is sent anywhere.
    navigator.clipboard.writeText(checklistText(done)).then(() => setCopy('copied'), () => setCopy('unavailable'));
  };

  return (
    <div className="sdf-stack-col">
      <ol className="sdf-steps">
        {list.map((f, i) => (
          <li key={f.id}>
            <button type="button" className={`sdf-step ${i === beat ? 'is-bad-now' : ''}`} onClick={() => onSeek(i)} aria-current={i === beat ? 'step' : undefined}>
              <span className="sdf-step-title">{f.title}</span>
              {i === beat && (
                <>
                  <span>Breaks: {f.breaks}</span>
                  <span className="sdf-step-say">Say: {f.say}</span>
                  <span className="sdf-step-deeper">Deeper: {f.deeper.join(', ')}</span>
                </>
              )}
            </button>
          </li>
        ))}
      </ol>
      {mine.length > 0 && (
        <Box className="sdf-card-static">
          <SectionTitle>From your requirements</SectionTitle>
          <ul className="sdf-list">{mine.map((r) => <li key={r.text}>{r.text}</li>)}</ul>
        </Box>
      )}
      <Box className={`sdf-card-static ${beat === 5 ? 'is-now' : ''}`}>
        <SectionTitle>Your checklist</SectionTitle>
        <ul className="sdf-check">
          {CHECKLIST.map((c, i) => (
            <li key={c.stage}>
              <label>
                <input type="checkbox" checked={done.has(c.stage)} onChange={() => toggle(c.stage)} />
                <span><b>{i + 1}. {STAGES.find((s) => s.id === c.stage)?.name}</b>: {c.ask}</span>
              </label>
            </li>
          ))}
        </ul>
        <div className="sdf-copy">
          <Button onClick={copyList}>Copy checklist</Button>
          <Hint>{copy === 'copied' ? 'Copied to your clipboard.' : copy === 'unavailable' ? 'Copying is blocked here. Select the text above instead.' : 'Copies plain text; nothing is sent anywhere.'}</Hint>
        </div>
      </Box>
    </div>
  );
}
