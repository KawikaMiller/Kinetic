import type { Case } from '../types.ts';
import { construct, scenario } from '../runner/helpers.ts';
import { settle, track } from '../sim/promises.ts';

interface Queue<T> {
  readonly size: number;
  put(item: T): Promise<void>;
  take(): Promise<T>;
}

const queue = <T = string>(subject: unknown, capacity: number) => construct<Queue<T>>(subject, capacity);

export default [
  scenario('A capacity below 1 or not whole throws', (subject, t) => {
    for (const bad of [0, -1, 1.5]) t.throws(() => queue(subject, bad), `capacity ${bad}`);
  }),
  scenario('A new queue is empty', (subject, t) => {
    t.equal(queue(subject, 3).size, 0, 'size');
  }),
  scenario('With room, put resolves straight away and take returns the item', async (subject, t) => {
    const q = queue(subject, 2);
    const put = track(() => q.put('a'));
    await settle();
    t.equal(put.state(), 'done', 'put into an empty queue');
    t.equal(q.size, 1, 'size');
    const took = track(() => q.take());
    await settle();
    t.equal(took.state(), 'done', 'take');
    t.equal(took.value(), 'a');
    t.equal(q.size, 0, 'size after take');
  }),
  scenario('Items come out in the order they went in', async (subject, t) => {
    const q = queue<number>(subject, 5);
    for (const n of [3, -1, 3, 0, 9]) await q.put(n);
    const out: number[] = [];
    for (let i = 0; i < 5; i++) out.push(await q.take());
    t.equal(out, [3, -1, 3, 0, 9]);
  }),
  scenario('take on an empty queue waits for a put', async (subject, t) => {
    const q = queue(subject, 1);
    const took = track(() => q.take());
    await settle();
    t.equal(took.state(), 'waiting', 'take before any put');
    const put = track(() => q.put('z'));
    await settle();
    t.equal(put.state(), 'done', 'put with someone waiting');
    t.equal(took.state(), 'done', 'the waiting take');
    t.equal(took.value(), 'z');
    t.equal(q.size, 0, 'size: the item went to the waiting caller');
  }),
  scenario('put on a full queue waits for a take', async (subject, t) => {
    const q = queue(subject, 1);
    await q.put('a');
    const second = track(() => q.put('b'));
    await settle();
    t.equal(second.state(), 'waiting', 'put into a full queue');
    t.equal(q.size, 1, 'size while a put waits');
    t.equal(await q.take(), 'a');
    await settle();
    t.equal(second.state(), 'done', 'the waiting put, after a take');
    t.equal(q.size, 1, 'size');
    t.equal(await q.take(), 'b');
  }),
  scenario('Each take lets in exactly one waiting put', async (subject, t) => {
    const q = queue(subject, 1);
    const puts = ['a', 'b', 'c', 'd'].map((item) => track(() => q.put(item)));
    const states = () => puts.map((p) => p.state());
    await settle();
    t.equal(states(), ['done', 'waiting', 'waiting', 'waiting'], 'four puts, room for one');
    const out: string[] = [await q.take()];
    await settle();
    t.equal(states(), ['done', 'done', 'waiting', 'waiting'], 'after one take');
    t.ok(q.size === 1, `size should be 1, was ${q.size}`);
    out.push(await q.take(), await q.take(), await q.take());
    t.equal(out, ['a', 'b', 'c', 'd']);
    await settle();
    t.equal(states(), ['done', 'done', 'done', 'done'], 'after four takes');
  }),
  scenario('Waiting takes are served in the order they arrived', async (subject, t) => {
    const q = queue(subject, 2);
    const takes = [0, 1, 2].map(() => track(() => q.take()));
    await settle();
    await q.put('first');
    await settle();
    t.equal(
      takes.map((x) => x.state()),
      ['done', 'waiting', 'waiting'],
      'one put, three waiting takes',
    );
    await q.put('second');
    await q.put('third');
    await settle();
    t.equal(
      takes.map((x) => x.value()),
      ['first', 'second', 'third'],
    );
    t.equal(q.size, 0, 'size');
  }),
  scenario('A later take does not jump ahead of a waiting put', async (subject, t) => {
    const q = queue(subject, 1);
    await q.put('a');
    void track(() => q.put('b'));
    const first = track(() => q.take());
    const late = track(() => q.put('c'));
    await settle();
    t.equal(first.value(), 'a');
    t.equal(late.state(), 'waiting', '"c" while "b" fills the queue');
    t.equal(await q.take(), 'b');
    t.equal(await q.take(), 'c');
  }),
  scenario('Zero and the empty string are ordinary items', async (subject, t) => {
    const q = queue<number | string>(subject, 1);
    const early = track(() => q.take());
    await q.put(0);
    await settle();
    t.equal(early.value(), 0, 'a waiting take given 0');
    await q.put('');
    const waiting = track(() => q.put(0));
    await settle();
    t.equal(waiting.state(), 'waiting', 'full with an empty string in it');
    t.equal(await q.take(), '');
    t.equal(await q.take(), 0);
  }),
  scenario('Four producers and three consumers, 20,000 items', async (subject, t) => {
    const q = queue<number>(subject, 5);
    const producers = 4;
    const each = 5000;
    const received: number[][] = [[], [], []];
    let largest = 0;
    const produce = async (p: number) => {
      for (let i = 0; i < each; i++) {
        await q.put(p * each + i);
        largest = Math.max(largest, q.size);
      }
    };
    let left = producers * each;
    const consume = async (into: number[]) => {
      while (left > 0) {
        left--;
        into.push(await q.take());
        largest = Math.max(largest, q.size);
      }
    };
    const work = track(() => Promise.all([...Array.from({ length: producers }, (_, p) => produce(p)), ...received.map(consume)]));
    await settle();
    t.equal(work.state(), 'done', 'every producer and consumer finished');
    t.ok(largest <= 5, `size reached ${largest} with a capacity of 5`);
    const all = received.flat().sort((a, b) => a - b);
    t.ok(all.length === producers * each && all.every((n, i) => n === i), 'every item should be received exactly once');
    for (const list of received) {
      const last = new Array<number>(producers).fill(-1);
      for (const n of list) {
        const p = Math.floor(n / each);
        t.ok(n > last[p], `one producer's items arrived out of order: ${n} after ${last[p]}`);
        last[p] = n;
      }
    }
  }),
] satisfies Case[];
