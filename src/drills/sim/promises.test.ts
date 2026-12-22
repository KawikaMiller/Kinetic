import { describe, expect, it } from 'vitest';
import { controlledCalls } from './calls.ts';
import { settle, track } from './promises.ts';

describe('track', () => {
  it('reports waiting, then the value', async () => {
    let finish: (n: number) => void = () => {};
    const tracked = track(() => new Promise<number>((resolve) => (finish = resolve)));
    await settle();
    expect(tracked.state()).toBe('waiting');
    expect(() => tracked.value()).toThrow();
    finish(7);
    await settle();
    expect(tracked.state()).toBe('done');
    expect(tracked.value()).toBe(7);
  });

  it('rethrows a rejection or a synchronous throw when asked for the state', async () => {
    const rejected = track(() => Promise.reject(new Error('later')));
    const threw = track(() => {
      throw new Error('now');
    });
    await settle();
    expect(() => rejected.state()).toThrow('later');
    expect(() => threw.state()).toThrow('now');
    expect(rejected.failed()).toBe(true);
    expect((threw.error() as Error).message).toBe('now');
  });
});

describe('controlledCalls', () => {
  it('counts unfinished calls and remembers the peak', async () => {
    const calls = controlledCalls<string, number>();
    const a = calls.work('a');
    void calls.work('b');
    calls.calls[0].resolve(1);
    calls.calls[0].resolve(2);
    void calls.work('c');
    expect(await a).toBe(1);
    expect(calls.unfinished().map((c) => c.item)).toEqual(['b', 'c']);
    expect(calls.peak()).toBe(2);
  });
});
