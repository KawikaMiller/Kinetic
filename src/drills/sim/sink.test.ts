import { describe, expect, it } from 'vitest';
import { fakeSink } from './sink.ts';

describe('fakeSink', () => {
  it('records copies, fails on request and refuses sends once closed', () => {
    const sink = fakeSink();
    const lines = ['a'];
    sink.send(lines);
    lines.push('b');
    sink.failSends(1);
    expect(() => sink.send(lines)).toThrow();
    sink.send(lines);
    expect(sink.batches).toEqual([['a'], ['a', 'b']]);
    sink.close();
    expect(sink.closes()).toBe(1);
    expect(() => sink.send(lines)).toThrow(/closed/);
  });
});
