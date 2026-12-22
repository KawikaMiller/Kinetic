import type { CaseResult, RunEvent, RunSummary } from '../types.ts';
import { summarize } from './runCases.ts';
import type { WorkerMessage, WorkerRequest } from './run.worker.ts';

/** A run that takes longer than this is stopped: an infinite loop, or a solution far too slow. */
export const RUN_TIMEOUT_MS = 10_000;

export type RunOutcome =
  /** The code compiled and every case ran (some may have failed). */
  | { status: 'finished'; results: CaseResult[]; summary: RunSummary }
  /** The code didn't compile, or doesn't export what the drill needs. */
  | { status: 'fatal'; message: string }
  /** The run was stopped. `stuckOn` is the case that never finished; `results` are the ones before it. */
  | { status: 'stopped'; reason: 'timeout' | 'cancelled'; results: CaseResult[]; stuckOn: string | null; summary: RunSummary };

export interface RunHandle {
  /** Resolves when the run ends, however it ends. */
  done: Promise<RunOutcome>;
  /** Stops the run now (the learner pressed Stop, or navigated away). Resolves `done` as cancelled. */
  cancel(): void;
}

/**
 * Runs the learner's code in a fresh Web Worker and streams progress. One worker per run, killed
 * afterwards: nothing the code does (leaked globals, an infinite loop) survives into the next run.
 */
export function runInWorker(request: WorkerRequest, onEvent: (event: RunEvent) => void, timeoutMs = RUN_TIMEOUT_MS): RunHandle {
  const worker = new Worker(new URL('./run.worker.ts', import.meta.url), { type: 'module' });
  const results: CaseResult[] = [];
  let current: string | null = null;
  let total = 0;
  let settle: (outcome: RunOutcome) => void = () => {};
  const done = new Promise<RunOutcome>((resolve) => {
    settle = resolve;
  });

  const finish = (outcome: RunOutcome) => {
    clearTimeout(timer);
    worker.terminate();
    settle(outcome);
  };
  const stop = (reason: 'timeout' | 'cancelled') =>
    finish({ status: 'stopped', reason, results: [...results], stuckOn: current, summary: summarize(results, total) });
  const timer = setTimeout(() => stop('timeout'), timeoutMs);

  worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
    const message = event.data;
    if (message.type === 'fatal') return finish({ status: 'fatal', message: message.message });
    if (message.type === 'compiled') total = message.total;
    if (message.type === 'start') current = message.name;
    if (message.type === 'case') {
      results.push(message.result);
      current = null;
    }
    onEvent(message);
    if (message.type === 'done') finish({ status: 'finished', results, summary: summarize(results) });
  };
  worker.onerror = (event) => {
    event.preventDefault();
    finish({ status: 'fatal', message: event.message || 'The worker crashed.' });
  };
  worker.postMessage(request);
  return { done, cancel: () => stop('cancelled') };
}
