/// <reference lib="webworker" />
// The drill sandbox. The page posts a `WorkerRequest`; this worker compiles the learner's
// TypeScript, runs the drill's cases against it and streams `WorkerMessage`s back. The page
// terminates the worker on a timeout, so an infinite loop costs the learner a message, not
// their tab.
import type { Drill, RunEvent } from '../types.ts';
import { createOutputCapture } from './console.ts';
import { runCases } from './runCases.ts';
import { evaluateModule, transpile } from './transpile.ts';

export interface WorkerRequest {
  drillId: string;
  /** The export the learner's file must provide (`DrillMeta.entry`). */
  entry: string;
  source: string;
}

export type WorkerMessage = RunEvent | { type: 'fatal'; message: string };

const caseLoaders = import.meta.glob<{ default: Drill['cases'] }>('../*/cases.ts');

const post = (message: WorkerMessage) => self.postMessage(message);

/**
 * Takes away the ways learner code could talk to the network or start more workers. A dedicated
 * worker has no DOM, no localStorage and no cookies to begin with. This is a guard rail for the
 * learner's own code in their own browser, not a security boundary against an attacker.
 */
function lockDown() {
  for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'importScripts', 'Worker', 'SharedWorker', 'indexedDB', 'caches']) {
    try {
      Object.defineProperty(self, name, { value: undefined, configurable: false, writable: false });
    } catch {
      /* already locked, or not present in this browser */
    }
  }
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { drillId, entry, source } = event.data;
  try {
    const load = caseLoaders[`../${drillId}/cases.ts`];
    if (!load) throw new Error(`No drill called "${drillId}".`);
    const cases = (await load()).default;

    const js = transpile(source);
    lockDown();
    const exported = evaluateModule(js);
    if (!(entry in exported)) {
      throw new Error(`Your code has to export \`${entry}\`. Add \`export\` in front of it, and keep the name exactly as written.`);
    }
    post({ type: 'compiled', total: cases.length });

    const capture = createOutputCapture();
    const realConsole = self.console;
    const log = capture.log;
    self.console = { ...realConsole, log, info: log, warn: log, error: log, debug: log };
    try {
      await runCases(exported[entry], cases, { capture, onEvent: post });
    } finally {
      self.console = realConsole;
    }
  } catch (error) {
    post({ type: 'fatal', message: error instanceof Error ? `${error.name}: ${error.message}` : String(error) });
  }
};
