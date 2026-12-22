import type { Assert, Case } from '../types.ts';
import { construct, scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';
import { fakeDisk, PowerCut, type FakeDisk } from '../sim/disk.ts';

interface Store {
  readonly size: number;
  get(key: string): string | undefined;
  set(key: string, value: string): void;
  delete(key: string): boolean;
}

type State = Record<string, string | undefined>;

const open = (subject: unknown, disk: FakeDisk) => construct<Store>(subject, disk);

/** Loses whatever was not flushed and starts the program again. */
function restart(subject: unknown, disk: FakeDisk): Store {
  disk.crash();
  return open(subject, disk);
}

/** What the store says about each key the test cares about. */
const snapshot = (store: Store, keys: string[]): State => Object.fromEntries(keys.map((k) => [k, store.get(k)]));

const sameState = (a: State, b: State) => Object.keys(a).every((k) => a[k] === b[k]);

/** Far more flushes than one change needs. */
const MAX_FLUSHES = 10;

/**
 * Cuts the power at every point of `change`: during each of its flushes, with every possible number
 * of the unflushed bytes having reached the disk. The restarted store must show the state from
 * before or after the change, keep that through another restart, and accept new writes.
 */
function crashEverywhere(t: Assert, subject: unknown, setUp: (s: Store) => void, change: (s: Store) => void, before: State, after: State) {
  const keys = Object.keys(before);
  for (let flush = 1; flush <= MAX_FLUSHES; flush++) {
    let pending = 0;
    for (let keep = 0; keep <= pending; keep++) {
      const disk = fakeDisk();
      const store = open(subject, disk);
      setUp(store);
      disk.crashDuringFlush(flush, keep);
      try {
        change(store);
        // Fewer than `flush` flushes happened: the change returned, so it must be durable.
        t.equal(snapshot(restart(subject, disk), keys), after, 'state after a change that returned, then a crash');
        return;
      } catch (error) {
        if (!(error instanceof PowerCut)) throw error;
      }
      pending = disk.lostAtLastCrash();
      const label = `power cut in flush ${flush}, ${keep} of ${pending} unflushed bytes kept`;
      const revived = open(subject, disk);
      const state = snapshot(revived, keys);
      t.ok(sameState(state, before) || sameState(state, after), `${label}: got ${JSON.stringify(state)}, expected ${JSON.stringify(before)} or ${JSON.stringify(after)}`);
      revived.set('later', 'still works');
      const again = restart(subject, disk);
      t.equal(again.get('later'), 'still works', `${label}: a write made after restarting, then restarting again`);
      t.equal(snapshot(again, keys), state, `${label}: restarting a second time`);
    }
  }
  t.ok(false, `one change called flush() more than ${MAX_FLUSHES} times`);
}

export default [
  scenario('A new store on an empty disk is empty', (subject, t) => {
    const s = open(subject, fakeDisk());
    t.equal(s.size, 0, 'size');
    t.equal(s.get('a'), undefined);
    t.equal(s.delete('a'), false, 'delete of a missing key');
  }),
  scenario('set, overwrite and delete', (subject, t) => {
    const s = open(subject, fakeDisk());
    s.set('a', '1');
    s.set('b', '2');
    s.set('a', '3');
    t.equal([s.get('a'), s.get('b'), s.size], ['3', '2', 2]);
    t.equal(s.delete('a'), true);
    t.equal(s.delete('a'), false, 'deleting twice');
    t.equal([s.get('a'), s.size], [undefined, 1]);
  }),
  scenario('Changes that returned survive a crash', (subject, t) => {
    const disk = fakeDisk();
    const s = open(subject, disk);
    s.set('a', '1');
    t.equal(restart(subject, disk).get('a'), '1', 'after one set');
    const second = restart(subject, disk);
    second.set('b', '2');
    second.set('a', 'changed');
    second.set('c', '3');
    second.delete('c');
    const third = restart(subject, disk);
    t.equal(snapshot(third, ['a', 'b', 'c']), { a: 'changed', b: '2', c: undefined });
    t.equal(third.size, 2, 'size');
  }),
  scenario('Awkward keys and values come back exactly', (subject, t) => {
    const pairs: [string, string][] = [
      ['', 'empty key'],
      ['empty value', ''],
      ['line\nbreak', 'a\r\nb\n'],
      ['k=v;,|\t', '"quoted" \\ {json: [1]}'],
      ['nul\0', '\0\0'],
      ['ünïcode ☕ 𝄞', 'é日本語 😀'],
      ['__proto__', 'constructor'],
      ['long', 'x'.repeat(70_000)],
    ];
    const disk = fakeDisk();
    const s = open(subject, disk);
    for (const [k, v] of pairs) s.set(k, v);
    const revived = restart(subject, disk);
    for (const [k, v] of pairs) t.ok(revived.get(k) === v, `the value for key ${JSON.stringify(k)} came back different`);
    t.equal(revived.size, pairs.length, 'size');
  }),
  scenario('The file only grows by appending', (subject, t) => {
    const disk = fakeDisk();
    const s = open(subject, disk);
    let earlier = disk.read();
    const steps = [() => s.set('a', '1'), () => s.set('a', '2'), () => s.delete('a'), () => s.set('b', '3')];
    for (const step of steps) {
      step();
      const now = disk.read();
      t.ok(now.length > earlier.length && earlier.every((b, i) => now[i] === b), 'each change should add to the end of the file and leave earlier bytes alone');
      earlier = now;
    }
  }),
  scenario('A crash while adding a key', (subject, t) => {
    crashEverywhere(
      t,
      subject,
      (s) => s.set('a', '1'),
      (s) => s.set('b', 'two\nlines ☕'),
      { a: '1', b: undefined },
      { a: '1', b: 'two\nlines ☕' },
    );
  }),
  scenario('A crash while overwriting a key', (subject, t) => {
    crashEverywhere(
      t,
      subject,
      (s) => {
        s.set('a', 'old value');
        s.set('b', 'keep');
      },
      (s) => s.set('a', 'new'),
      { a: 'old value', b: 'keep' },
      { a: 'new', b: 'keep' },
    );
  }),
  scenario('A crash while deleting a key', (subject, t) => {
    crashEverywhere(
      t,
      subject,
      (s) => {
        s.set('a', '1');
        s.set('b', '2');
      },
      (s) => s.delete('a'),
      { a: '1', b: '2' },
      { a: undefined, b: '2' },
    );
  }),
  scenario('A crash during the very first write', (subject, t) => {
    crashEverywhere(
      t,
      subject,
      () => {},
      (s) => s.set('first', 'value'),
      { first: undefined },
      { first: 'value' },
    );
  }),
  scenario('Restoring 20,000 changes', (subject, t) => {
    const disk = fakeDisk();
    withinBudget(SCALE_BUDGET_MS, () => {
      const s = open(subject, disk);
      for (let i = 0; i < 20_000; i++) s.set(`key${i % 5000}`, `value ${i}`);
      const revived = restart(subject, disk);
      t.equal(revived.size, 5000, 'size');
      t.equal(revived.get('key42'), 'value 15042');
    });
  }),
] satisfies Case[];
