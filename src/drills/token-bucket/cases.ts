import type { Case } from '../types.ts';
import { construct, scenario, withinBudget } from '../runner/helpers.ts';
import { manualClock } from '../sim/clock.ts';

interface Bucket {
  tryTake(n?: number): boolean;
  available(): number;
}

function setup(subject: unknown, capacity: number, rate: number) {
  const clock = manualClock(1_000_000);
  return { clock, bucket: construct<Bucket>(subject, clock, capacity, rate) };
}

export default [
  scenario('A new bucket is full', (subject, t) => {
    const { bucket } = setup(subject, 3, 1);
    t.equal(bucket.available(), 3);
  }),
  scenario('A burst up to the capacity, then refusal', (subject, t) => {
    const { bucket } = setup(subject, 3, 1);
    t.equal([bucket.tryTake(), bucket.tryTake(), bucket.tryTake(), bucket.tryTake()], [true, true, true, false]);
    t.equal(bucket.available(), 0);
  }),
  scenario('Tokens come back with time', (subject, t) => {
    const { clock, bucket } = setup(subject, 2, 10);
    bucket.tryTake(2);
    clock.advance(99);
    t.equal(bucket.tryTake(), false, 'after 99 ms at 10 per second');
    clock.advance(401);
    t.equal(bucket.available(), 2, 'after half a second');
  }),
  scenario('Only whole tokens are reported', (subject, t) => {
    const { clock, bucket } = setup(subject, 5, 10);
    bucket.tryTake(5);
    clock.advance(90);
    t.equal(bucket.available(), 0, 'with 0.9 of a token');
    clock.advance(180);
    t.equal(bucket.available(), 2, 'with 2.7 tokens');
  }),
  scenario('Part-tokens add up across calls', (subject, t) => {
    const { clock, bucket } = setup(subject, 5, 10);
    bucket.tryTake(5);
    clock.advance(50);
    t.equal(bucket.tryTake(), false, 'half a token so far');
    clock.advance(50);
    t.equal(bucket.tryTake(), true, 'two halves make one');
    t.equal(bucket.tryTake(), false);
  }),
  scenario('A refused request spends nothing', (subject, t) => {
    const { bucket } = setup(subject, 5, 1);
    bucket.tryTake(3);
    t.equal(bucket.tryTake(3), false);
    t.equal(bucket.available(), 2);
    t.equal(bucket.tryTake(2), true);
  }),
  scenario('It never overfills', (subject, t) => {
    const { clock, bucket } = setup(subject, 4, 100);
    bucket.tryTake(1);
    clock.advance(60_000);
    t.equal(bucket.available(), 4);
    t.equal(bucket.tryTake(4), true);
    t.equal(bucket.tryTake(), false, 'the surplus was not saved up');
  }),
  scenario('More than the capacity is always refused', (subject, t) => {
    const { clock, bucket } = setup(subject, 2, 5);
    clock.advance(10_000);
    t.equal(bucket.tryTake(3), false);
    t.equal(bucket.available(), 2);
  }),
  scenario('A slow rate takes whole seconds', (subject, t) => {
    const { clock, bucket } = setup(subject, 1, 0.5);
    t.equal(bucket.tryTake(), true);
    clock.advance(1000);
    t.equal(bucket.tryTake(), false);
    clock.advance(1000);
    t.equal(bucket.tryTake(), true);
  }),
  scenario('Hammering it every millisecond holds the steady rate', (subject, t) => {
    const { clock, bucket } = setup(subject, 5, 125);
    let allowed = bucket.tryTake() ? 1 : 0;
    for (let ms = 0; ms < 8000; ms++) {
      clock.advance(1);
      if (bucket.tryTake()) allowed++;
    }
    t.equal(allowed, 1005, 'the burst of 5 plus 8 seconds at 125 per second');
  }),
  scenario('A week of quiet answers at once', (subject, t) => {
    const { clock, bucket } = setup(subject, 3, 1000);
    bucket.tryTake(3);
    clock.advance(7 * 86_400_000);
    t.equal(
      withinBudget(500, () => bucket.available()),
      3,
    );
  }),
  scenario('A bad capacity or rate throws', (subject, t) => {
    const clock = manualClock();
    for (const [capacity, rate] of [[0, 1], [-1, 1], [1.5, 1], [1, 0], [1, -2]]) {
      t.throws(() => construct(subject, clock, capacity, rate), `capacity ${capacity}, rate ${rate}`);
    }
  }),
  scenario('A bad request size throws and spends nothing', (subject, t) => {
    const { bucket } = setup(subject, 3, 1);
    t.throws(() => bucket.tryTake(0), 'n = 0');
    t.throws(() => bucket.tryTake(-1), 'n = -1');
    t.throws(() => bucket.tryTake(1.5), 'n = 1.5');
    t.equal(bucket.available(), 3);
  }),
] satisfies Case[];
