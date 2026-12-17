import type { CaseResult, RunSummary } from '../types.ts';
import type { RunOutcome } from '../runner/client.ts';

export type RunView =
  | { phase: 'idle' }
  | { phase: 'running'; results: CaseResult[]; current: string | null }
  | { phase: 'done'; outcome: RunOutcome };

const ICON = { pass: '✓', fail: '✗', error: '!' } as const;

function Summary({ summary, prediction }: { summary: RunSummary; prediction: number | null }) {
  const right = prediction !== null && prediction === summary.passed;
  return (
    <p className={`drill-summary ${summary.solved ? 'is-solved' : ''}`} role="status">
      <strong>
        {summary.passed} of {summary.total} passing
      </strong>
      {summary.solved && ' · solved'}
      {prediction !== null && (
        <span className={right ? 'drill-predict-right' : 'drill-predict-wrong'}>
          {' '}
          · you predicted {prediction}
          {right ? ': right' : ''}
        </span>
      )}
    </p>
  );
}

function CaseRow({ result }: { result: CaseResult }) {
  const bad = result.verdict !== 'pass';
  return (
    <li className={`drill-case is-${result.verdict}`}>
      <div className="drill-case-head">
        <span className="drill-case-icon" aria-hidden="true">
          {ICON[result.verdict]}
        </span>
        <span className="drill-case-name">
          <span className="sr-only">{result.verdict === 'pass' ? 'Passed: ' : result.verdict === 'fail' ? 'Failed: ' : 'Error: '}</span>
          {result.name}
        </span>
        <span className="drill-case-ms">{result.ms} ms</span>
      </div>
      {bad && (
        <div className="drill-case-body">
          {result.input && (
            <p>
              <span className="drill-label">Input</span> <code>{result.input}</code>
            </p>
          )}
          {result.message && (
            <p>
              <span className="drill-label">{result.verdict === 'fail' ? 'Result' : 'Threw'}</span> <code>{result.message}</code>
            </p>
          )}
        </div>
      )}
      {result.output.length > 0 && (
        <pre className="drill-output" aria-label="Printed output">
          {result.output.join('\n')}
        </pre>
      )}
    </li>
  );
}

/** The outcome of a run: a one-line summary, then every case with what went wrong in the ones that failed. */
export function Results({ view, prediction }: { view: RunView; prediction: number | null }) {
  if (view.phase === 'idle') {
    return (
      <p className="drill-hint">
        Press <strong>Run tests</strong> or <kbd>Ctrl</kbd>+<kbd>Enter</kbd>. The tests run in your browser, in a separate worker.
      </p>
    );
  }
  if (view.phase === 'running') {
    return (
      <div role="status">
        <p className="drill-summary">Running{view.current ? `: ${view.current}` : ''}…</p>
        <ul className="drill-cases">
          {view.results.map((r) => (
            <CaseRow key={r.index} result={r} />
          ))}
        </ul>
      </div>
    );
  }
  const { outcome } = view;
  if (outcome.status === 'fatal') {
    return (
      <div className="drill-fatal" role="alert">
        <strong>Your code didn't run.</strong>
        <pre>{outcome.message}</pre>
      </div>
    );
  }
  const results = outcome.results;
  const stubOnly = results.length > 0 && results.every((r) => r.unimplemented);
  return (
    <div>
      {outcome.status === 'stopped' && (
        <div className="drill-fatal" role="alert">
          <strong>{outcome.reason === 'timeout' ? 'Stopped: it ran for too long.' : 'Stopped.'}</strong>
          {outcome.reason === 'timeout' && (
            <p>
              {outcome.stuckOn ? (
                <>
                  It was still working on <em>{outcome.stuckOn}</em> after 10 seconds. That is an infinite loop, or an approach that does too much work for that input.
                </>
              ) : (
                'It took longer than 10 seconds. That is an infinite loop, or an approach that does too much work.'
              )}{' '}
              The cases after it did not run.
            </p>
          )}
        </div>
      )}
      {stubOnly ? (
        <p className="drill-summary" role="status">
          Nothing to check yet: the starter still says <code>Not implemented</code>.
        </p>
      ) : (
        <Summary summary={outcome.summary} prediction={prediction} />
      )}
      <ul className="drill-cases">
        {results.map((r) => (
          <CaseRow key={r.index} result={r} />
        ))}
      </ul>
    </div>
  );
}
