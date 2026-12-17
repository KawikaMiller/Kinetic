import { formatValue } from './format.ts';

/** Lines kept per case: a learner's debug print inside a hot loop must not flood the page. */
export const MAX_OUTPUT_LINES = 40;

/**
 * Collects what the learner's code prints so the page can show it under the case that printed it.
 * `drain()` returns the lines since the last drain and notes how many were dropped.
 */
export function createOutputCapture() {
  let lines: string[] = [];
  let dropped = 0;
  const push = (...parts: unknown[]) => {
    if (lines.length >= MAX_OUTPUT_LINES) {
      dropped++;
      return;
    }
    lines.push(parts.map((p) => (typeof p === 'string' ? p : formatValue(p))).join(' '));
  };
  return {
    log: push,
    drain(): string[] {
      const out = dropped ? [...lines, `… ${dropped} more lines not shown`] : lines;
      lines = [];
      dropped = 0;
      return out;
    },
  };
}
