import { useState } from 'react';
import { InlineText } from '../../components/InlineText';
import { EMPTY_WRITE_UP, useWriteUps } from '../progress';
import { findDrill } from '../registry';
import type { WriteUpMeta } from '../types';
import { toMarkdown } from '../worksheet';
import { DrillPicks } from './DrillPicks';
import { PracticeFoot, PracticeHead } from './PracticeFrame';
import { WriteUpTimer } from './WriteUpTimer';
import './practice.css';

/** The page for a write-up: the task, a box per section, a self-check, and "done" when the learner says so. */
export function Worksheet({ meta }: { meta: WriteUpMeta }) {
  const { writeUps, saveFailed, update, clear } = useWriteUps();
  const record = writeUps[meta.id] ?? EMPTY_WRITE_UP;
  const picked = record.picks.flatMap((id) => findDrill(id) ?? []);
  const ticked = meta.selfCheck.filter((q) => record.checks.includes(q)).length;
  const [notice, setNotice] = useState('');

  const markdown = () => toMarkdown(meta, record, picked.map((d) => d.title));
  const copy = () =>
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(markdown()))
      .then(
        () => setNotice('Copied as Markdown.'),
        () => setNotice('The browser blocked copying. Use Download instead.'),
      );
  const download = () => {
    const url = URL.createObjectURL(new Blob([markdown()], { type: 'text/markdown' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${meta.id}.md`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice(`Downloaded ${meta.id}.md.`);
  };
  const startOver = () => {
    if (!window.confirm('Clear everything on this worksheet, including what you wrote? This cannot be undone.')) return;
    clear(meta.id);
    setNotice('Worksheet cleared.');
  };

  return (
    <div className="drill">
      <PracticeHead meta={meta} badge={record.done ? '✓ Done' : null} />

      <div className="drill-grid">
        <section className="drill-brief practice-sheet-brief" aria-label="Task">
          {meta.prompt.map((p, i) => (
            <p key={i}>
              <InlineText text={p} />
            </p>
          ))}
          {meta.picksDrills !== undefined && <DrillPicks count={meta.picksDrills} picked={picked} started={record.timer !== null || Object.values(record.text).some((t) => t.trim() !== '')} onPick={(picks) => update(meta.id, () => ({ picks }))} />}
          {meta.timerMinutes !== undefined && <WriteUpTimer minutes={meta.timerMinutes} timer={record.timer} onChange={(timer) => update(meta.id, () => ({ timer }))} />}
        </section>

        <section className="drill-work" aria-label="Your write-up">
          {meta.sections.map((s) => {
            const fieldId = `ws-${s.id}`;
            return (
              <div key={s.id} className="practice-field">
                <label htmlFor={fieldId}>{s.title}</label>
                <p id={`${fieldId}-help`}>
                  <InlineText text={s.prompt} />
                </p>
                <textarea
                  id={fieldId}
                  aria-describedby={`${fieldId}-help`}
                  rows={5}
                  value={record.text[s.id] ?? ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    update(meta.id, (current) => ({ text: { ...current.text, [s.id]: value } }));
                  }}
                />
              </div>
            );
          })}
          {saveFailed ? (
            <p className="practice-unsaved" role="alert">
              Not saved: this browser refused to store it. Copy or download your text before you leave.
            </p>
          ) : (
            <p className="drill-hint">Saved in this browser as you type.</p>
          )}

          <fieldset className="practice-checks">
            <legend>
              Self-check{' '}
              <span>
                {ticked}/{meta.selfCheck.length}
              </span>
            </legend>
            <p className="drill-hint">Read your answer as if someone else wrote it. Tick only what you could point to.</p>
            {meta.selfCheck.map((q) => (
              <label key={q}>
                <input
                  type="checkbox"
                  checked={record.checks.includes(q)}
                  onChange={(e) => {
                    const on = e.target.checked;
                    update(meta.id, (current) => ({ checks: on ? [...current.checks, q] : current.checks.filter((c) => c !== q) }));
                  }}
                />
                <span>
                  <InlineText text={q} />
                </span>
              </label>
            ))}
          </fieldset>

          <div className="drill-actions">
            <button type="button" className={`btn ${record.done ? 'btn-ghost' : 'btn-primary'}`} onClick={() => update(meta.id, (current) => ({ done: !current.done }))}>
              {record.done ? 'Mark as not done' : 'Mark as done'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={copy}>
              Copy text
            </button>
            <button type="button" className="btn btn-ghost" onClick={download}>
              Download .md
            </button>
            <button type="button" className="btn btn-ghost btn-danger practice-clear" onClick={startOver}>
              Clear worksheet
            </button>
          </div>
          <p className="drill-hint" role="status">
            {notice}
          </p>
          <p className="drill-hint">For a second opinion, copy the text and ask the coach to question it, not to rewrite it.</p>
        </section>
      </div>

      <PracticeFoot id={meta.id} />
    </div>
  );
}
