import { describe, expect, it } from 'vitest';
import type { Case } from '../types.ts';
import { createOutputCapture, MAX_OUTPUT_LINES } from './console.ts';
import { callCase, construct, scenario, throwsCase, withinBudget } from './helpers.ts';
import { runCases, summarize } from './runCases.ts';

/** A throwaway drill for testing the runner itself: adding two numbers. It is not a real drill. */
const addCases: Case[] = [
  callCase('adds', [1, 2], 3),
  callCase('adds negatives', [-1, -2], -3),
  throwsCase('throws on NaN', [Number.NaN, 1]),
];

const goodAdd = (a: number, b: number) => {
  if (Number.isNaN(a) || Number.isNaN(b)) throw new RangeError('NaN');
  return a + b;
};

describe('runCases', () => {
  it('passes a correct implementation', async () => {
    const { results, summary } = await runCases(goodAdd, addCases);
    expect(results.map((r) => r.verdict)).toEqual(['pass', 'pass', 'pass']);
    expect(summary).toEqual({ total: 3, passed: 3, failed: 0, errored: 0, solved: true });
  });

  it('reports a wrong answer as a failure that shows what it expected and got', async () => {
    const { results, summary } = await runCases((a: number, b: number) => a - b, addCases.slice(0, 2));
    expect(results[0]).toMatchObject({ verdict: 'fail', message: 'expected 3, got -1', input: '1, 2' });
    expect(summary.solved).toBe(false);
    expect(summary.failed).toBe(2);
  });

  it('reports code that throws as an error, with the error type and message', async () => {
    const { results } = await runCases(() => {
      throw new TypeError('boom');
    }, addCases.slice(0, 1));
    expect(results[0]).toMatchObject({ verdict: 'error', message: 'TypeError: boom' });
  });

  it('marks an unfilled stub as unimplemented, including in "must throw" cases', async () => {
    const stub = () => {
      throw new Error('Not implemented');
    };
    const { results, summary } = await runCases(stub, addCases);
    expect(results.every((r) => r.verdict === 'error' && r.unimplemented)).toBe(true);
    expect(summary.passed).toBe(0);
  });

  it('keeps running after a failing case', async () => {
    const { results } = await runCases((a: number, b: number) => (a < 0 ? 0 : a + b), addCases.slice(0, 2));
    expect(results.map((r) => r.verdict)).toEqual(['pass', 'fail']);
  });

  it('fails a throws-case when the call returns normally', async () => {
    const { results } = await runCases(() => 1, [throwsCase('must throw', [0])]);
    expect(results[0]).toMatchObject({ verdict: 'fail', message: 'expected the call to throw, but it returned normally' });
  });

  it('streams a start and a case event per case, then done', async () => {
    const events: string[] = [];
    await runCases(goodAdd, addCases.slice(0, 2), { onEvent: (e) => events.push(e.type === 'case' ? `case:${e.result.name}` : e.type) });
    expect(events).toEqual(['start', 'case:adds', 'start', 'case:adds negatives', 'done']);
  });

  it('captures what the learner prints, per case', async () => {
    const capture = createOutputCapture();
    const noisy = (a: number, b: number) => {
      capture.log('adding', a, 'and', b, [1, 2]);
      return a + b;
    };
    const { results } = await runCases(noisy, addCases.slice(0, 2), { capture });
    expect(results[0].output).toEqual(['adding 1 and 2 [1, 2]']);
    expect(results[1].output).toEqual(['adding -1 and -2 [1, 2]']);
  });

  it('caps printed output so a loop of console.log cannot flood the page', async () => {
    const capture = createOutputCapture();
    for (let i = 0; i < MAX_OUTPUT_LINES + 25; i++) capture.log(i);
    const lines = capture.drain();
    expect(lines).toHaveLength(MAX_OUTPUT_LINES + 1);
    expect(lines.at(-1)).toBe('… 25 more lines not shown');
    expect(capture.drain()).toEqual([]);
  });

  it('describes a failing input from before the call, even if the code edited it', async () => {
    const mutating = (nums: number[]) => {
      nums.length = 0;
      return -1;
    };
    const { results } = await runCases(mutating, [callCase('edit', [[1, 2, 3]], 6)]);
    expect(results[0].input).toBe('[1, 2, 3]');
  });

  it('fails a keepsInputs case when the input was modified', async () => {
    const mutating = (nums: number[]) => {
      nums.push(9);
      return 1;
    };
    const { results } = await runCases(mutating, [callCase('keeps', [[1]], 1, { keepsInputs: true })]);
    expect(results[0]).toMatchObject({ verdict: 'fail', message: 'the input was modified: it was [1] and is now [1, 9]' });
  });

  it('compares after normalising when the case asks for it', async () => {
    const sortAll = (v: unknown) => (Array.isArray(v) ? [...v].sort() : v);
    const { results } = await runCases(() => [3, 1, 2], [callCase('unordered', [], [1, 2, 3], { normalize: sortAll })]);
    expect(results[0].verdict).toBe('pass');
  });

  it('gives a clear error when the entry point is not a function or class', async () => {
    const { results } = await runCases(undefined, addCases.slice(0, 1));
    expect(results[0]).toMatchObject({ verdict: 'error' });
    expect(results[0].message).toContain('not a function');
  });

  it('runs class scenarios', async () => {
    class Counter {
      n = 0;
      inc() {
        return ++this.n;
      }
    }
    const cases = [
      scenario('counts', (subject, t) => {
        const c = construct<Counter>(subject);
        c.inc();
        t.equal(c.inc(), 2);
      }),
    ];
    expect((await runCases(Counter, cases)).summary.solved).toBe(true);
    expect((await runCases(goodAdd, cases)).results[0].verdict).toBe('error');
  });

  it('fails a case that blows its time budget', async () => {
    const t0 = 0;
    let clock = t0;
    const slow = scenario('slow', (_subject, t) => {
      const original = performance.now.bind(performance);
      let calls = 0;
      performance.now = () => (calls++ === 0 ? 0 : 5000);
      try {
        t.equal(withinBudget(1000, () => 1), 1);
      } finally {
        performance.now = original;
      }
    });
    const { results } = await runCases(undefined, [slow], { now: () => (clock += 1) });
    expect(results[0]).toMatchObject({ verdict: 'fail' });
    expect(results[0].message).toContain('over the 1000 ms allowance');
  });

  it('waits for asynchronous cases, one at a time', async () => {
    const order: string[] = [];
    const later = (name: string) =>
      scenario(name, async (_subject, t) => {
        order.push(`start ${name}`);
        await Promise.resolve();
        order.push(`end ${name}`);
        t.ok(true);
      });
    const { summary } = await runCases(undefined, [later('a'), later('b')]);
    expect(summary.passed).toBe(2);
    expect(order).toEqual(['start a', 'end a', 'start b', 'end b']);
  });

  it('fails a case whose promise never settles, and carries on', async () => {
    const stuck = scenario('stuck', () => new Promise<void>(() => {}));
    const { results } = await runCases(goodAdd, [stuck, addCases[0]], { caseTimeoutMs: 10 });
    expect(results.map((r) => r.verdict)).toEqual(['fail', 'pass']);
    expect(results[0].message).toContain('still waiting after 10 ms');
  });

  it('checks rejections, and reads a rejecting stub as unimplemented', async () => {
    const rejects = scenario('rejects', (subject, t) => t.rejects(subject as () => Promise<void>));
    const run = async (subject: () => Promise<void>) => (await runCases(subject, [rejects])).results[0];
    expect((await run(async () => Promise.reject(new Error('no')))).verdict).toBe('pass');
    expect((await run(async () => {})).message).toContain('expected the call to reject');
    const stub = await run(async () => {
      throw new Error('Not implemented');
    });
    expect(stub.unimplemented).toBe(true);
  });

  it('stops at the probe when that is already too slow, showing the probe input', async () => {
    const calls: number[] = [];
    const slow = (n: number) => {
      calls.push(n);
      const until = performance.now() + 20;
      while (performance.now() < until);
      return n;
    };
    const { results } = await runCases(slow, [callCase('big', [1000], 1000, { probe: { args: [5], budgetMs: 1 } })]);
    expect(calls).toEqual([5]);
    expect(results[0]).toMatchObject({ verdict: 'fail', input: '5' });
  });

  it('summarises an empty run as not solved', async () => {
    expect(summarize([])).toMatchObject({ total: 0, solved: false });
  });

  it('does not call a run that stopped partway solved, however well it was going', () => {
    const passed = { index: 0, name: 'first', verdict: 'pass' as const, output: [], ms: 0 };
    expect(summarize([passed], 3)).toMatchObject({ total: 3, passed: 1, solved: false });
  });
});
