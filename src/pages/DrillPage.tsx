import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { InlineText } from '../components/InlineText';
import { usePageHeading } from '../components/usePageHeading';
import { findTopic } from '../core/curriculum';
import { drillCode, useDrillProgress } from '../drills/progress';
import { findDrill, loadStarter, neighbours, phaseOf } from '../drills/registry';
import { runInWorker, type RunHandle } from '../drills/runner/client';
import { Results, type RunView } from '../drills/ui/Results';
import type { DrillMeta } from '../drills/types';
import '../drills/ui/practice.css';

// CodeMirror is a few hundred KB: load it only on this page.
const CodeEditor = lazy(() => import('../drills/ui/CodeEditor').then((m) => ({ default: m.CodeEditor })));

const SAVE_DELAY_MS = 400;
const HINT_NAMES = ['A nudge', 'The concept'] as const;

export function DrillPage() {
  const { id = '' } = useParams();
  const meta = findDrill(id);
  // key: a fresh editor, results and hints for every drill
  return meta ? <DrillView key={id} meta={meta} /> : <NotFound />;
}

function DrillView({ meta }: { meta: DrillMeta }) {
  const heading = usePageHeading(meta.title);
  const lesson = findTopic(meta.lessonId);
  const phase = phaseOf(meta.id);
  const { prev, next } = neighbours(meta.id);
  const { records, recordRun } = useDrillProgress();
  const record = records[meta.id];

  const [starter, setStarter] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [view, setView] = useState<RunView>({ phase: 'idle' });
  const [hintsShown, setHintsShown] = useState(0);
  const [prediction, setPrediction] = useState('');
  const [predicted, setPredicted] = useState<number | null>(null);
  const running = useRef<RunHandle | null>(null);

  // The learner's saved code wins over the pristine starter.
  useEffect(() => {
    let alive = true;
    loadStarter(meta.id).then((text) => {
      if (!alive) return;
      setStarter(text ?? '');
      setCode(drillCode.get(meta.id) ?? text ?? '');
    });
    return () => {
      alive = false;
    };
  }, [meta.id]);

  // Save a moment after the last keystroke. A saved starter is dropped, so edits to the stub are never stale.
  useEffect(() => {
    if (code === null || starter === null) return;
    const timer = setTimeout(() => (code === starter ? drillCode.clear(meta.id) : drillCode.set(meta.id, code)), SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [code, starter, meta.id]);

  useEffect(() => () => running.current?.cancel(), []);

  const run = useCallback(() => {
    if (code === null || running.current) return;
    const guess = prediction.trim() === '' ? null : Number(prediction);
    setPredicted(guess !== null && Number.isInteger(guess) ? guess : null);
    setView({ phase: 'running', results: [], current: null });
    const handle = runInWorker({ drillId: meta.id, entry: meta.entry, source: code }, (event) => {
      if (event.type === 'start') setView((v) => (v.phase === 'running' ? { ...v, current: event.name } : v));
      if (event.type === 'case') setView((v) => (v.phase === 'running' ? { ...v, current: null, results: [...v.results, event.result] } : v));
    });
    running.current = handle;
    handle.done.then((outcome) => {
      running.current = null;
      setView({ phase: 'done', outcome });
      if (outcome.status !== 'fatal') recordRun(meta.id, outcome.summary.passed, outcome.summary.total);
    });
  }, [code, meta.id, meta.entry, prediction, recordRun]);

  const reset = () => {
    if (starter === null || !window.confirm('Replace your code with the original starter? This cannot be undone.')) return;
    drillCode.clear(meta.id);
    setCode(starter);
    setView({ phase: 'idle' });
  };

  const isRunning = view.phase === 'running';
  const total = view.phase === 'done' && view.outcome.status !== 'fatal' ? view.outcome.summary.total : null;

  return (
    <div className="drill">
      <nav className="crumbs">
        <Link to="/practice">Practice</Link>
        {phase && (
          <>
            <span>/</span>
            <span>
              Phase {phase.n} · {phase.name}
            </span>
          </>
        )}
      </nav>

      <header className="drill-head">
        <h1 ref={heading} tabIndex={-1}>
          {meta.title}
        </h1>
        <span className={`drill-diff diff-${meta.difficulty}`}>{meta.difficulty}</span>
        {record?.solved && <span className="done-badge">✓ Solved</span>}
        {lesson && (
          <p>
            Watch first: <Link to={`/lesson/${lesson.id}`}>{lesson.title}</Link>
          </p>
        )}
      </header>

      <div className="drill-grid">
        <section className="drill-brief" aria-label="Problem">
          {meta.prompt.map((p, i) => (
            <p key={i}>
              <InlineText text={p} />
            </p>
          ))}
          <h2>Examples</h2>
          <ul className="drill-examples">
            {meta.examples.map((e) => (
              <li key={e.call}>
                <code>{e.call}</code> → <code>{e.returns}</code>
                {e.note && <span className="drill-note"> {e.note}</span>}
              </li>
            ))}
          </ul>
          <h2>Constraints</h2>
          <ul>
            {meta.constraints.map((c) => (
              <li key={c}>
                <InlineText text={c} />
              </li>
            ))}
          </ul>
          <div className="drill-think">
            <h2>Think before you type</h2>
            <ul>
              {meta.think.map((q) => (
                <li key={q}>
                  <InlineText text={q} />
                </li>
              ))}
            </ul>
          </div>
          <div className="drill-hints">
            <h2>Hints</h2>
            <ol>
              {meta.hints.slice(0, hintsShown).map((h, i) => (
                <li key={h}>
                  <span className="drill-label">{HINT_NAMES[i]}</span> <InlineText text={h} />
                </li>
              ))}
            </ol>
            {hintsShown < meta.hints.length ? (
              <button type="button" className="btn btn-ghost" onClick={() => setHintsShown((n) => n + 1)}>
                Show hint {hintsShown + 1}: {HINT_NAMES[hintsShown].toLowerCase()}
              </button>
            ) : (
              <p className="drill-hint">That is as far as the page goes. Ask the coach for the next rung.</p>
            )}
          </div>
        </section>

        <section className="drill-work" aria-label="Your solution">
          {code === null ? (
            <div className="lesson-loading">Loading…</div>
          ) : (
            <Suspense fallback={<div className="lesson-loading">Loading the editor…</div>}>
              <CodeEditor value={code} onChange={setCode} onRun={run} label={`Your ${meta.entry} solution, in TypeScript`} />
            </Suspense>
          )}
          <div className="drill-actions">
            <button type="button" className="btn btn-primary" onClick={run} disabled={isRunning || code === null}>
              {isRunning ? 'Running…' : 'Run tests'}
            </button>
            {isRunning && (
              <button type="button" className="btn btn-ghost" onClick={() => running.current?.cancel()}>
                Stop
              </button>
            )}
            <button type="button" className="btn btn-ghost" onClick={reset} disabled={isRunning}>
              Reset to starter
            </button>
            <label className="drill-predict">
              Predict: tests passing
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={prediction}
                onChange={(e) => setPrediction(e.target.value)}
                placeholder="?"
                aria-describedby="predict-why"
              />
            </label>
          </div>
          <p id="predict-why" className="drill-hint">
            Guess before you run, and say your Big-O out loud. Predicting is the habit that finds bugs before the tests do.
          </p>
          <Results view={view} prediction={predicted} />
          {total !== null && record && <p className="drill-hint">Attempts: {record.attempts}</p>}
          <p className="drill-hint">
            The browser editor strips types but does not check them: open the same drill in VS Code to see type errors. Esc then Tab leaves the editor.
          </p>

          <details className="drill-vscode">
            <summary>Prefer VS Code?</summary>
            <p>
              <strong>TypeScript:</strong> from the repo root, <code>npm run drill -- {meta.id}</code> creates <code>practice/ts/{meta.id}.ts</code> from the starter the first
              time, runs the same tests, and shows the same output. Add <code>--watch</code> to re-run on save.
            </p>
            {meta.csharp ? (
              <p>
                <strong>C#:</strong> the twin is <code>{meta.csharp}</code>. From <code>practice/</code>:{' '}
                <code>dotnet test --filter "FullyQualifiedName~{meta.csharp.split('/').pop()?.replace('.cs', '')}"</code>
              </p>
            ) : (
              <p>There is no C# twin for this drill yet.</p>
            )}
          </details>
        </section>
      </div>

      <footer className="lesson-foot">
        {prev ? (
          <Link className="foot-link" to={`/practice/${prev.id}`}>
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        <Link className="foot-link" to="/practice">
          All drills
        </Link>
        {next ? (
          <Link className="foot-link" to={`/practice/${next.id}`}>
            {next.title} →
          </Link>
        ) : (
          <span />
        )}
      </footer>
    </div>
  );
}

function NotFound() {
  const heading = usePageHeading('No such drill');
  return (
    <div className="lesson-empty">
      <h1 ref={heading} tabIndex={-1}>
        No such drill
      </h1>
      <Link className="btn btn-primary" to="/practice">
        Back to the practice roadmap
      </Link>
    </div>
  );
}
