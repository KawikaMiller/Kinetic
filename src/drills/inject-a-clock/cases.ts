import type { Case } from '../types.ts';
import { construct, scenario } from '../runner/helpers.ts';
import { manualClock } from '../sim/clock.ts';

interface Stopwatch {
  readonly running: boolean;
  start(): void;
  stop(): void;
  elapsed(): number;
  lap(): number;
  laps(): number[];
  reset(): void;
}

function setup(subject: unknown, startAt = 1_000_000) {
  const clock = manualClock(startAt);
  return { clock, watch: construct<Stopwatch>(subject, clock) };
}

export default [
  scenario('A new stopwatch is stopped at zero', (subject, t) => {
    const { clock, watch } = setup(subject);
    clock.advance(500);
    t.equal(watch.running, false);
    t.equal(watch.elapsed(), 0);
    t.equal(watch.laps(), []);
  }),
  scenario('It counts while running', (subject, t) => {
    const { clock, watch } = setup(subject);
    watch.start();
    t.equal(watch.running, true);
    t.equal(watch.elapsed(), 0);
    clock.advance(250);
    t.equal(watch.elapsed(), 250);
    clock.advance(250);
    t.equal(watch.elapsed(), 500, 'asking twice must not disturb the count');
  }),
  scenario('Stopped time does not count', (subject, t) => {
    const { clock, watch } = setup(subject);
    watch.start();
    clock.advance(300);
    watch.stop();
    clock.advance(5000);
    t.equal(watch.running, false);
    t.equal(watch.elapsed(), 300);
  }),
  scenario('Several runs add up', (subject, t) => {
    const { clock, watch } = setup(subject);
    for (const ms of [10, 20, 30]) {
      watch.start();
      clock.advance(ms);
      watch.stop();
      clock.advance(1000);
    }
    t.equal(watch.elapsed(), 60);
    watch.start();
    clock.advance(5);
    t.equal(watch.elapsed(), 65, 'including the current run');
  }),
  scenario('A clock that starts at zero', (subject, t) => {
    const { clock, watch } = setup(subject, 0);
    watch.start();
    t.equal(watch.running, true, 'running, started at time 0');
    t.throws(() => watch.start(), 'a second start');
    clock.advance(40);
    t.equal(watch.elapsed(), 40);
    watch.stop();
    t.equal(watch.elapsed(), 40);
  }),
  scenario('Time comes only from the given clock', (subject, t) => {
    const { clock, watch } = setup(subject);
    watch.start();
    clock.advance(86_400_000);
    t.equal(watch.elapsed(), 86_400_000, 'a day passed on the clock');
  }),
  scenario('Starting twice throws and keeps counting', (subject, t) => {
    const { clock, watch } = setup(subject);
    watch.start();
    clock.advance(100);
    t.throws(() => watch.start());
    clock.advance(100);
    t.equal(watch.elapsed(), 200);
  }),
  scenario('Stop and lap throw while stopped', (subject, t) => {
    const { watch } = setup(subject);
    t.throws(() => watch.stop(), 'stop on a new stopwatch');
    t.throws(() => watch.lap(), 'lap on a new stopwatch');
    watch.start();
    watch.stop();
    t.throws(() => watch.stop(), 'stop twice');
    t.throws(() => watch.lap(), 'lap after stop');
  }),
  scenario('Laps measure from the previous lap', (subject, t) => {
    const { clock, watch } = setup(subject);
    watch.start();
    clock.advance(100);
    t.equal(watch.lap(), 100);
    clock.advance(50);
    t.equal(watch.lap(), 50);
    t.equal(watch.lap(), 0, 'two laps at the same moment');
    t.equal(watch.laps(), [100, 50, 0]);
    t.equal(watch.elapsed(), 150, 'laps do not change the total');
  }),
  scenario('A lap across a pause leaves the pause out', (subject, t) => {
    const { clock, watch } = setup(subject);
    watch.start();
    clock.advance(100);
    watch.lap();
    clock.advance(30);
    watch.stop();
    clock.advance(9999);
    watch.start();
    clock.advance(20);
    t.equal(watch.lap(), 50);
  }),
  scenario('The returned laps are a copy', (subject, t) => {
    const { clock, watch } = setup(subject);
    watch.start();
    clock.advance(10);
    watch.lap();
    watch.laps().push(999);
    t.equal(watch.laps(), [10]);
  }),
  scenario('Reset makes it new again, even while running', (subject, t) => {
    const { clock, watch } = setup(subject);
    watch.start();
    clock.advance(70);
    watch.lap();
    watch.reset();
    clock.advance(70);
    t.equal(watch.running, false);
    t.equal(watch.elapsed(), 0);
    t.equal(watch.laps(), []);
    watch.start();
    clock.advance(5);
    t.equal(watch.lap(), 5);
  }),
  scenario('Two stopwatches on one clock are independent', (subject, t) => {
    const { clock, watch } = setup(subject);
    const other = construct<Stopwatch>(subject, clock);
    watch.start();
    clock.advance(10);
    other.start();
    clock.advance(10);
    watch.stop();
    clock.advance(10);
    t.equal([watch.elapsed(), other.elapsed()], [20, 20]);
  }),
] satisfies Case[];
