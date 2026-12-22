import type { Case } from '../types.ts';
import { construct, scenario } from '../runner/helpers.ts';
import { fakeSink, type FakeSink } from '../sim/sink.ts';

interface Writer {
  add(line: string): void;
  flush(): void;
  dispose(): void;
}

function open(subject: unknown, batchSize: number, sink: FakeSink = fakeSink()) {
  return { sink, writer: construct<Writer>(subject, sink, batchSize) };
}

const addAll = (writer: Writer, ...lines: string[]) => lines.forEach((line) => writer.add(line));

export default [
  scenario('A batch size below 1 or not whole throws and leaves the sink alone', (subject, t) => {
    for (const bad of [0, -1, 1.5]) {
      const sink = fakeSink();
      t.throws(() => open(subject, bad, sink), `batch size ${bad}`);
      t.equal([sink.closes(), sink.batches.length], [0, 0], `batch size ${bad}: closes, batches`);
    }
  }),
  scenario('Lines are sent when a batch is full', (subject, t) => {
    const { sink, writer } = open(subject, 2);
    writer.add('a');
    t.equal(sink.batches, [], 'after one line');
    writer.add('b');
    t.equal(sink.batches, [['a', 'b']], 'after two lines');
    addAll(writer, 'c', 'd', 'e');
    t.equal(sink.batches, [
      ['a', 'b'],
      ['c', 'd'],
    ]);
  }),
  scenario('dispose sends the rest and then closes', (subject, t) => {
    const { sink, writer } = open(subject, 3);
    addAll(writer, 'a', 'b', 'c', 'd');
    writer.dispose();
    t.equal(sink.batches, [['a', 'b', 'c'], ['d']]);
    t.equal(sink.closes(), 1, 'closes');
  }),
  scenario('Disposing an unused writer closes and sends nothing', (subject, t) => {
    const { sink, writer } = open(subject, 3);
    writer.dispose();
    t.equal(sink.batches, []);
    t.equal(sink.closes(), 1, 'closes');
  }),
  scenario('dispose twice closes once', (subject, t) => {
    const { sink, writer } = open(subject, 5);
    writer.add('a');
    writer.dispose();
    writer.dispose();
    t.equal(sink.batches, [['a']]);
    t.equal(sink.closes(), 1, 'closes');
  }),
  scenario('Using a disposed writer throws', (subject, t) => {
    const { sink, writer } = open(subject, 1);
    writer.dispose();
    t.throws(() => writer.add('a'), 'add');
    t.throws(() => writer.flush(), 'flush');
    t.equal([sink.batches.length, sink.closes()], [0, 1], 'batches, closes');
  }),
  scenario('flush sends a part batch, and nothing when there is nothing', (subject, t) => {
    const { sink, writer } = open(subject, 10);
    writer.flush();
    addAll(writer, 'a', 'a', '');
    writer.flush();
    writer.flush();
    t.equal(sink.batches, [['a', 'a', '']]);
    writer.add('b');
    writer.dispose();
    t.equal(sink.batches, [['a', 'a', ''], ['b']]);
  }),
  scenario('A failed flush keeps the lines for next time', (subject, t) => {
    const { sink, writer } = open(subject, 10);
    addAll(writer, 'a', 'b');
    sink.failSends(1);
    t.throws(() => writer.flush(), 'the send failure should reach the caller');
    writer.add('c');
    writer.flush();
    t.equal(sink.batches.flat(), ['a', 'b', 'c']);
  }),
  scenario('A failed send during add keeps every line', (subject, t) => {
    const { sink, writer } = open(subject, 2);
    writer.add('a');
    sink.failSends(1);
    t.throws(() => writer.add('b'), 'the send failure should reach the caller');
    writer.add('c');
    t.equal(sink.batches.flat(), ['a', 'b', 'c'], 'sent by the next add, before dispose');
    writer.dispose();
    t.equal(sink.batches.flat(), ['a', 'b', 'c']);
    t.equal(sink.closes(), 1, 'closes');
  }),
  scenario('The sink is closed even when the last send fails', (subject, t) => {
    const { sink, writer } = open(subject, 10);
    writer.add('a');
    sink.failSends(1);
    t.throws(() => writer.dispose(), 'the send failure should reach the caller');
    t.equal(sink.closes(), 1, 'closes');
    writer.dispose();
    t.equal(sink.closes(), 1, 'closes after disposing again');
    t.throws(() => writer.add('b'), 'add after dispose');
  }),
  scenario('A sent batch is not changed afterwards, and 10,000 lines all arrive', (subject, t) => {
    const sink = fakeSink();
    const held: string[][] = [];
    const keep = sink.send;
    sink.send = (lines) => {
      keep(lines);
      held.push(lines);
    };
    const { writer } = open(subject, 7, sink);
    const lines = Array.from({ length: 10_000 }, (_, i) => `line ${i}`);
    addAll(writer, ...lines);
    writer.dispose();
    t.ok(sink.batches.every((b) => b.length > 0 && b.length <= 7), 'batches should hold 1 to 7 lines');
    t.ok(sink.batches.flat().join() === lines.join(), 'every line should arrive once, in order');
    t.ok(held.flat().join() === lines.join(), 'an array handed to send() was changed after the call');
  }),
] satisfies Case[];
