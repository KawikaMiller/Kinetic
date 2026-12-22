import type { Assert, Case } from '../types.ts';
import { scenario } from '../runner/helpers.ts';
import { controlledCalls, type ControlledCalls } from '../sim/calls.ts';
import { settle, track, type Tracked } from '../sim/promises.ts';

type MapWithLimit = <T, R>(items: readonly T[], limit: number, work: (item: T) => Promise<R>) => Promise<R[]>;

const mapOf = (subject: unknown) => subject as MapWithLimit;

interface Run {
  calls: ControlledCalls<string, string>;
  result: Tracked<string[]>;
}

async function start(subject: unknown, items: readonly string[], limit: number): Promise<Run> {
  const calls = controlledCalls<string, string>();
  const result = track(() => mapOf(subject)(items, limit, calls.work));
  await settle();
  result.state(); // surfaces an early rejection
  return { calls, result };
}

const started = (run: Run) => run.calls.calls.map((c) => c.item);

async function finish(run: Run, item: string) {
  const call = run.calls.unfinished().find((c) => c.item === item);
  if (!call) throw new Error(`test: no unfinished call for ${item}`);
  call.resolve(item.toUpperCase());
  await settle();
}

function expectStarted(t: Assert, run: Run, items: string[], label: string) {
  t.equal(started(run), items, `${label}: calls started so far`);
}

export default [
  scenario('No items: resolves empty without calling work', async (subject, t) => {
    const run = await start(subject, [], 3);
    t.equal(run.result.state(), 'done');
    t.equal(run.result.value(), []);
    expectStarted(t, run, [], 'no items');
  }),
  scenario('One item', async (subject, t) => {
    const run = await start(subject, ['a'], 3);
    expectStarted(t, run, ['a'], 'at the start');
    t.equal(run.result.state(), 'waiting', 'before the call finishes');
    await finish(run, 'a');
    t.equal(run.result.value(), ['A']);
  }),
  scenario('Only `limit` calls start at first', async (subject, t) => {
    const run = await start(subject, ['a', 'b', 'c', 'd', 'e'], 2);
    expectStarted(t, run, ['a', 'b'], 'at the start');
  }),
  scenario('A finished call is replaced at once', async (subject, t) => {
    const run = await start(subject, ['a', 'b', 'c', 'd', 'e'], 2);
    await finish(run, 'b');
    expectStarted(t, run, ['a', 'b', 'c'], 'after b');
    await finish(run, 'c');
    expectStarted(t, run, ['a', 'b', 'c', 'd'], 'after c, with a still running');
    await finish(run, 'd');
    expectStarted(t, run, ['a', 'b', 'c', 'd', 'e'], 'after d');
    await finish(run, 'e');
    t.equal(run.result.state(), 'waiting', 'a is still running');
    await finish(run, 'a');
    t.equal(run.result.value(), ['A', 'B', 'C', 'D', 'E']);
    t.equal(run.calls.peak(), 2, 'most calls running at once');
  }),
  scenario('Results are in item order, however calls finish', async (subject, t) => {
    const run = await start(subject, ['x', 'y', 'z'], 3);
    for (const item of ['z', 'y', 'x']) await finish(run, item);
    t.equal(run.result.value(), ['X', 'Y', 'Z']);
  }),
  scenario('limit 1 runs one at a time', async (subject, t) => {
    const run = await start(subject, ['a', 'b', 'c'], 1);
    for (const [i, item] of ['a', 'b', 'c'].entries()) {
      expectStarted(t, run, ['a', 'b', 'c'].slice(0, i + 1), `waiting on ${item}`);
      await finish(run, item);
    }
    t.equal(run.result.value(), ['A', 'B', 'C']);
  }),
  scenario('A limit larger than the number of items starts them all', async (subject, t) => {
    const run = await start(subject, ['a', 'b'], 10);
    expectStarted(t, run, ['a', 'b'], 'at the start');
  }),
  scenario('Duplicate items each get their own call, and items are not modified', async (subject, t) => {
    const items = ['a', 'a', 'b', 'a'];
    const run = await start(subject, items, 2);
    for (let i = 0; i < items.length; i++) {
      run.calls.unfinished()[0]?.resolve(`${i}`);
      await settle();
    }
    t.equal(run.result.value(), ['0', '1', '2', '3']);
    expectStarted(t, run, ['a', 'a', 'b', 'a'], 'at the end');
    t.equal(items, ['a', 'a', 'b', 'a'], 'items');
  }),
  scenario('A limit below 1 or not whole is refused', async (subject, t) => {
    for (const bad of [0, -2, 1.5]) await t.rejects(() => mapOf(subject)(['a'], bad, async (x) => x), `limit ${bad}`);
  }),
  scenario('A failed call fails the whole run and nothing new starts', async (subject, t) => {
    const run = await start(subject, ['a', 'b', 'c', 'd', 'e'], 2);
    const boom = new Error('boom');
    run.calls.calls[0].reject(boom);
    await settle();
    // b may still be running; a correct answer may wait for it or not.
    for (const call of run.calls.unfinished()) call.resolve('late');
    await settle();
    t.ok(run.result.failed(), 'the returned promise should have rejected');
    t.ok(run.result.error() === boom, 'it should reject with the error the call gave');
    expectStarted(t, run, ['a', 'b'], 'after the failure');
  }),
  scenario('A failure of the last call still rejects', async (subject, t) => {
    const run = await start(subject, ['a'], 4);
    const boom = new Error('boom');
    run.calls.calls[0].reject(boom);
    await settle();
    t.ok(run.result.failed() && run.result.error() === boom, 'should reject with the call’s error');
  }),
  scenario('10,000 quick calls, 100 at a time', async (subject, t) => {
    const items = Array.from({ length: 10_000 }, (_, i) => i);
    let running = 0;
    let peak = 0;
    const result = track(() =>
      mapOf(subject)(items, 100, async (n) => {
        peak = Math.max(peak, ++running);
        await Promise.resolve();
        running--;
        return n * 2;
      }),
    );
    await settle();
    t.equal(result.state(), 'done');
    t.ok(
      result.value().length === 10_000 && result.value().every((r, i) => r === i * 2),
      'results should be twice each item, in order',
    );
    t.equal(peak, 100, 'most calls running at once');
  }),
] satisfies Case[];
