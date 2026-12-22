import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPersistedStore, isBooleanRecord, isStringArray, parseStored, repairEntries } from './storage';

describe('parseStored', () => {
  it('returns the fallback when nothing is stored', () => {
    expect(parseStored(null, ['x'], isStringArray)).toEqual(['x']);
  });

  it('returns the fallback for invalid JSON', () => {
    expect(parseStored('{not json', [], isStringArray)).toEqual([]);
  });

  it('returns the fallback for valid JSON of the wrong shape', () => {
    // The QA report's white-screen cases: null and {} where an array or record is expected.
    expect(parseStored('null', [], isStringArray)).toEqual([]);
    expect(parseStored('{}', [], isStringArray)).toEqual([]);
    expect(parseStored('[1, "a"]', [], isStringArray)).toEqual([]);
    expect(parseStored('null', {}, isBooleanRecord)).toEqual({});
    expect(parseStored('[]', {}, isBooleanRecord)).toEqual({});
    expect(parseStored('{"sorting": "yes"}', {}, isBooleanRecord)).toEqual({});
  });

  it('keeps a value of the right shape', () => {
    expect(parseStored('["sorting","raft"]', [], isStringArray)).toEqual(['sorting', 'raft']);
    expect(parseStored('{"sorting":true,"raft":false}', {}, isBooleanRecord)).toEqual({ sorting: true, raft: false });
  });
});

describe('createPersistedStore', () => {
  let data: Map<string, string>;
  let full: boolean;
  let tab: EventTarget;

  beforeEach(() => {
    data = new Map();
    full = false;
    tab = new EventTarget();
    vi.stubGlobal('window', tab);
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => {
        if (full) throw new Error('quota');
        data.set(k, v);
      },
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  type Map_ = Record<string, boolean>;
  const make = () => createPersistedStore<Map_>('k', {}, isBooleanRecord, { repair: repairEntries((v) => (typeof v === 'boolean' ? v : undefined)) });
  const storageEvent = (key: string | null) => tab.dispatchEvent(Object.assign(new Event('storage'), { key }));

  it('updates from what another tab wrote, so neither loses its work', () => {
    const one = make();
    const two = make();
    one.update((v) => ({ ...v, a: true }));
    two.update((v) => ({ ...v, b: true }));
    expect(JSON.parse(data.get('kinetic:k')!)).toEqual({ a: true, b: true });
  });

  it('follows storage events for its own key and tells subscribers', () => {
    const store = make();
    const listener = vi.fn();
    store.subscribe(listener);
    data.set('kinetic:k', '{"a":true}');
    storageEvent('kinetic:other');
    expect(store.get()).toEqual({});
    storageEvent('kinetic:k');
    expect(store.get()).toEqual({ a: true });
    data.clear();
    storageEvent(null);
    expect(store.get()).toEqual({});
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['one bad entry', '{"a":true,"b":7}', { a: true }],
    ['text that is not JSON', '{oops', {}],
  ])('keeps what it can of %s and backs the original up before writing', (_, raw, kept) => {
    data.set('kinetic:k', raw);
    const store = make();
    expect(store.get()).toEqual(kept);
    expect(data.get('kinetic:k')).toBe(raw);
    store.update((v) => ({ ...v, c: true }));
    expect(data.get('kinetic:k:backup')).toBe(raw);
    expect(JSON.parse(data.get('kinetic:k')!)).toEqual({ ...kept, c: true });
  });

  it('does not overwrite an earlier backup', () => {
    data.set('kinetic:k:backup', 'older');
    data.set('kinetic:k', 'newer');
    make().set({});
    expect([data.get('kinetic:k:backup'), data.get('kinetic:k:backup-2')]).toEqual(['older', 'newer']);
  });

  it('reports a failed write, keeps the value in memory, and recovers', () => {
    const store = make();
    full = true;
    store.update((v) => ({ ...v, a: true }));
    store.update((v) => ({ ...v, b: true }));
    expect(store.saveFailed()).toBe(true);
    expect(store.get()).toEqual({ a: true, b: true });
    full = false;
    store.update((v) => v);
    expect(store.saveFailed()).toBe(false);
    expect(JSON.parse(data.get('kinetic:k')!)).toEqual({ a: true, b: true });
  });
});
