import type { Case, CaseResult, RunEvent, RunSummary } from '../types.ts';
import { AssertionFailure, assertKit, isUnimplemented } from './assert.ts';
import { createOutputCapture } from './console.ts';

export interface RunOptions {
  /** Called for every event as the run progresses (the worker streams these to the page). */
  onEvent?: (event: RunEvent) => void;
  /** Receives the learner's `console.log`; the runner installs and removes it around each case. */
  capture?: ReturnType<typeof createOutputCapture>;
  /** Clock in ms. Injected so tests don't depend on real time. */
  now?: () => number;
  /** How long one asynchronous case may take before it is reported as stuck. */
  caseTimeoutMs?: number;
}

/** A promise that hasn't settled by now is waiting on something that will never happen. */
export const CASE_TIMEOUT_MS = 2000;

/** Waits for an asynchronous case, failing it if it never settles. */
async function settleWithin(work: Promise<void>, ms: number): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stuck = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new AssertionFailure(`still waiting after ${ms} ms. Is a promise never being resolved?`)), ms);
  });
  try {
    await Promise.race([work, stuck]);
  } finally {
    clearTimeout(timer);
  }
}

function describeError(error: unknown): { message: string; unimplemented: boolean } {
  const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  return { message, unimplemented: isUnimplemented(error) };
}

/**
 * Runs every case against `subject` (the learner's exported function or class) and reports
 * each as pass, fail (an assertion said no) or error (their code threw). Cases are independent:
 * one failing never stops the next. Free of DOM and Node APIs, so it runs the same in a Worker,
 * in Node and in a unit test.
 */
export async function runCases(subject: unknown, cases: readonly Case[], options: RunOptions = {}): Promise<{ results: CaseResult[]; summary: RunSummary }> {
  const { onEvent, now = () => performance.now(), caseTimeoutMs = CASE_TIMEOUT_MS } = options;
  const capture = options.capture ?? createOutputCapture();
  const results: CaseResult[] = [];

  // One at a time: cases share the console capture, and a learner reads the results in order.
  for (const [index, c] of cases.entries()) {
    onEvent?.({ type: 'start', index, name: c.name });
    const started = now();
    let verdict: CaseResult['verdict'] = 'pass';
    let message: string | undefined;
    let unimplemented = false;
    try {
      const work = c.run(subject, assertKit);
      // Synchronous cases stay synchronous, so their timings don't include a trip round the event loop.
      if (work) await settleWithin(work, caseTimeoutMs);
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
  }

  onEvent?.({ type: 'done' });
  return { results, summary: summarize(results) };
}

/** `total` is the drill's case count; pass it when `results` may stop short of it. */
export function summarize(results: readonly CaseResult[], total = results.length): RunSummary {
  const passed = results.filter((r) => r.verdict === 'pass').length;
  const failed = results.filter((r) => r.verdict === 'fail').length;
  const errored = results.filter((r) => r.verdict === 'error').length;
  return { total, passed, failed, errored, solved: total > 0 && passed === total };
}
