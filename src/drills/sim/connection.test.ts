import { describe, expect, it } from 'vitest';
import { fakeConnection, joinBytes, seededCuts } from './connection.ts';

const bytes = Uint8Array.from([1, 2, 3, 4, 5]);

describe('fakeConnection', () => {
  it('hands the bytes over in the chosen pieces, then null when the peer hangs up', async () => {
    const c = fakeConnection(bytes, { cuts: [2, 3], hangsUp: true });
    expect([await c.read(), await c.read(), await c.read(), await c.read()]).toEqual([Uint8Array.from([1, 2]), Uint8Array.from([3]), Uint8Array.from([4, 5]), null]);
  });

  it('fails a second read after the hang-up', async () => {
    const c = fakeConnection(new Uint8Array(), { hangsUp: true });
    expect(await c.read()).toBeNull();
    await expect(c.read()).rejects.toThrow(/after it returned null/);
  });

  it('fails a read that would wait for ever, and any use after close', async () => {
    const c = fakeConnection(bytes);
    await c.read();
    await expect(c.read()).rejects.toThrow(/wait for ever/);
    await c.write(bytes);
    c.close();
    expect(c.isClosed()).toBe(true);
    expect(c.written()).toEqual(bytes);
    await expect(c.write(bytes)).rejects.toThrow(/closed/);
  });

  it('cuts the same way for the same seed, within range', () => {
    const cuts = seededCuts(100, 4, 7);
    expect(seededCuts(100, 4, 7)).toEqual(cuts);
    const edges = [0, ...cuts, 100];
    expect(edges.slice(1).every((e, i) => e - edges[i] >= 1 && e - edges[i] <= 7)).toBe(true);
    expect(joinBytes([bytes, bytes])).toHaveLength(10);
  });
});
