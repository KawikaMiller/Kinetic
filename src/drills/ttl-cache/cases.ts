import type { Case } from '../types.ts';
import { construct, scenario, SCALE_BUDGET_MS } from '../runner/helpers.ts';
import { manualClock } from '../sim/clock.ts';

interface Cache<K, V> {
  readonly size: number;
  set(key: K, value: V, ttlMs?: number): void;
  get(key: K): V | undefined;
  getOrLoad(key: K, load: () => Promise<V>): Promise<V>;
}

function setup<V = number>(subject: unknown, ttlMs = 100) {
  const clock = manualClock(1_000_000);
  return { clock, cache: construct<Cache<string, V>>(subject, clock, ttlMs) };
}

/** A loader that counts its calls and returns the values given, one per call. */
function source<V>(...values: V[]) {
  const stats = { calls: 0 };
  const load = async () => values[stats.calls++];
  return { stats, load };
}

export default [
  scenario('A new cache is empty', (subject, t) => {
    const { cache } = setup(subject);
    t.equal(cache.size, 0);
    t.equal(cache.get('a'), undefined);
  }),
  scenario('Set then get', (subject, t) => {
    const { cache } = setup(subject);
    cache.set('a', 1);
    cache.set('b', 2);
    t.equal([cache.get('a'), cache.get('b'), cache.size], [1, 2, 2]);
  }),
  scenario('An entry lives just short of its time to live', (subject, t) => {
    const { clock, cache } = setup(subject);
    cache.set('a', 1);
    clock.advance(99);
    t.equal(cache.get('a'), 1, 'after 99 ms');
    clock.advance(1);
    t.equal(cache.get('a'), undefined, 'after 100 ms');
  }),
  scenario('Reading does not extend the life', (subject, t) => {
    const { clock, cache } = setup(subject);
    cache.set('a', 1);
    clock.advance(60);
    cache.get('a');
    clock.advance(60);
    t.equal(cache.get('a'), undefined);
  }),
  scenario('Setting again replaces the value and restarts its life', (subject, t) => {
    const { clock, cache } = setup(subject);
    cache.set('a', 1);
    clock.advance(60);
    cache.set('a', 2);
    clock.advance(60);
    t.equal(cache.get('a'), 2);
    t.equal(cache.size, 1);
  }),
  scenario('An entry can have its own time to live', (subject, t) => {
    const { clock, cache } = setup(subject);
    cache.set('short', 1, 10);
    cache.set('normal', 2);
    cache.set('long', 3, 1000);
    clock.advance(10);
    t.equal([cache.get('short'), cache.get('normal')], [undefined, 2]);
    clock.advance(90);
    t.equal([cache.get('normal'), cache.get('long')], [undefined, 3]);
  }),
  scenario('Size leaves out expired entries nobody has read', (subject, t) => {
    const { clock, cache } = setup(subject);
    cache.set('a', 1, 10);
    cache.set('b', 2, 20);
    cache.set('c', 3, 30);
    clock.advance(20);
    t.equal(cache.size, 1);
  }),
  scenario('Zero, empty string and false are values', (subject, t) => {
    const { cache } = setup<unknown>(subject);
    cache.set('zero', 0);
    cache.set('blank', '');
    cache.set('no', false);
    t.equal([cache.get('zero'), cache.get('blank'), cache.get('no'), cache.size], [0, '', false, 3]);
  }),
  scenario('A time to live that is not above 0 throws', (subject, t) => {
    const { cache } = setup(subject);
    t.throws(() => construct(subject, manualClock(), 0), 'constructor, 0');
    t.throws(() => construct(subject, manualClock(), -5), 'constructor, -5');
    t.throws(() => cache.set('a', 1, 0), 'set, 0');
    t.throws(() => cache.set('a', 1, -1), 'set, -1');
    t.equal(cache.size, 0);
  }),
  scenario('getOrLoad loads once, then answers from the cache', async (subject, t) => {
    const { cache } = setup(subject);
    const { stats, load } = source(7, 8);
    t.equal(await cache.getOrLoad('a', load), 7);
    t.equal(await cache.getOrLoad('a', load), 7);
    t.equal(cache.get('a'), 7);
    t.equal(stats.calls, 1, 'loads');
  }),
  scenario('getOrLoad prefers a value that was set', async (subject, t) => {
    const { cache } = setup(subject);
    cache.set('a', 0);
    const { stats, load } = source(9);
    t.equal(await cache.getOrLoad('a', load), 0);
    t.equal(stats.calls, 0, 'loads');
  }),
  scenario('getOrLoad loads again after expiry', async (subject, t) => {
    const { clock, cache } = setup(subject);
    const { stats, load } = source(1, 2);
    await cache.getOrLoad('a', load);
    clock.advance(100);
    t.equal(await cache.getOrLoad('a', load), 2);
    t.equal(stats.calls, 2, 'loads');
  }),
  scenario('A loaded value lives from when the load finished', async (subject, t) => {
    const { clock, cache } = setup(subject);
    await cache.getOrLoad('a', async () => {
      clock.advance(500); // a slow source
      return 5;
    });
    clock.advance(99);
    t.equal(cache.get('a'), 5);
    clock.advance(1);
    t.equal(cache.get('a'), undefined);
  }),
  scenario('A failed load is passed on and not remembered', async (subject, t) => {
    const { cache } = setup(subject);
    const failure = new Error('source is down');
    let caught: unknown;
    const pending = cache.getOrLoad('a', () => Promise.reject(failure));
    try {
      await pending;
    } catch (error) {
      caught = error;
    }
    t.ok(caught === failure, 'getOrLoad should reject with the error from load');
    t.equal(cache.size, 0);
    t.equal(await cache.getOrLoad('a', async () => 3), 3, 'the next call tries again');
  }),
  scenario('200,000 sets and gets stay fast', (subject, t) => {
    const { cache } = setup(subject, 1000);
    let hits = 0;
    const started = performance.now();
    for (let i = 0; i < 200_000; i++) {
      cache.set(`k${i}`, i);
      if (cache.get(`k${i >> 1}`) === i >> 1) hits++;
      // Checked as it goes: far too slow a cache is stopped here instead of running for minutes.
      if (i % 1000 === 0) t.ok(performance.now() - started < SCALE_BUDGET_MS, `only ${i} of 200000 done after ${SCALE_BUDGET_MS} ms`);
    }
    t.equal(hits, 200_000);
  }),
] satisfies Case[];
