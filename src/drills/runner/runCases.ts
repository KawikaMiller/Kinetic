import type { Case, CaseResult, RunEvent, RunSummary } from '../types.ts';
import { AssertionFailure, assertKit, NOT_IMPLEMENTED } from './assert.ts';
import { createOutputCapture } from './console.ts';

export interface RunOptions {
  /** Called for every event as the run progresses (the worker streams these to the page). */
  onEvent?: (event: RunEvent) => void;
  /** Receives the learner's `console.log`; the runner installs and removes it around each case. */
  capture?: ReturnType<typeof createOutputCapture>;
  /** Clock in ms. Injected so tests don't depend on real time. */
  now?: () => number;
}

function describeError(error: unknown): { message: string; unimplemented: boolean } {
  const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  const unimplemented = error instanceof Error && error.message.startsWith(NOT_IMPLEMENTED);
  return { message, unimplemented };
}

/**
 * Runs every case against `subject` (the learner's exported function or class) and reports
 * each as pass, fail (an assertion said no) or error (their code threw). Cases are independent:
 * one failing never stops the next. Pure and synchronous, so it runs the same in a Worker,
 * in Node and in a unit test.
 */
export function runCases(subject: unknown, cases: readonly Case[], options: RunOptions = {}): { results: CaseResult[]; summary: RunSummary } {
  const { onEvent, now = () => performance.now() } = options;
  const capture = options.capture ?? createOutputCapture();
  const results: CaseResult[] = [];

  cases.forEach((c, index) => {
    onEvent?.({ type: 'start', index, name: c.name });
    const started = now();
    let verdict: CaseResult['verdict'] = 'pass';
    let message: string | undefined;
    let unimplemented = false;
    try {
      c.run(subject, assertKit);
    } catch (error) {
      if (error instanceof AssertionFailure) {
        verdict = 'fail';
        message = error.message;
      } else {
        verdict = 'error';
        ({ message, unimplemented } = describeError(error));
      }
    }
    const result: CaseResult = {
      index,
      name: c.name,
      verdict,
      message,
      unimplemented: unimplemented || undefined,
      output: capture.drain(),
      ms: Math.round((now() - started) * 10) / 10,
    };
    if (verdict !== 'pass') {
      try {
        result.input = c.input?.();
      } catch {
        // building the description must never turn a failure into a crash
      }
    }
    results.push(result);
    onEvent?.({ type: 'case', result });
  });

  onEvent?.({ type: 'done' });
  return { results, summary: summarize(results) };
}

export function summarize(results: readonly CaseResult[]): RunSummary {
  const passed = results.filter((r) => r.verdict === 'pass').length;
  const failed = results.filter((r) => r.verdict === 'fail').length;
  const errored = results.filter((r) => r.verdict === 'error').length;
  return { total: results.length, passed, failed, errored, solved: results.length > 0 && passed === results.length };
}
