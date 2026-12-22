import type { Case } from '../types.ts';
import { scenario } from '../runner/helpers.ts';

interface Result<T, E> {
  readonly isOk: boolean;
  readonly value: T;
  readonly error: E;
  map<U>(f: (value: T) => U): Result<U, E>;
  andThen<U>(f: (value: T) => Result<U, E>): Result<U, E>;
  mapError<F>(f: (error: E) => F): Result<T, F>;
  unwrapOr(fallback: T): T;
  match<R>(onOk: (value: T) => R, onErr: (error: E) => R): R;
}

interface ResultStatics {
  ok<T, E = never>(value: T): Result<T, E>;
  err<E, T = never>(error: E): Result<T, E>;
  attempt<T>(body: () => T): Result<T, unknown>;
  all<T, E>(results: Result<T, E>[]): Result<T[], E>;
}

const R = (subject: unknown) => subject as ResultStatics;

/** Fails the case if it is ever called. */
const never = (): never => {
  throw new Error('a function was called that should not have been');
};

export default [
  scenario('An ok result holds its value', (subject, t) => {
    const r = R(subject).ok<number, string>(5);
    t.equal(r.isOk, true);
    t.equal(r.value, 5);
  }),
  scenario('An err result holds its error', (subject, t) => {
    const r = R(subject).err<string, number>('boom');
    t.equal(r.isOk, false);
    t.equal(r.error, 'boom');
  }),
  scenario('Asking for the side that is not there throws', (subject, t) => {
    const good = R(subject).ok<number, string>(5);
    const bad = R(subject).err<string, number>('boom');
    t.throws(() => good.error, 'error of an ok result');
    t.throws(() => bad.value, 'value of an err result');
  }),
  scenario('Empty-looking values and errors still count', (subject, t) => {
    const zero = R(subject).ok<number, string>(0);
    const nothing = R(subject).ok<undefined, string>(undefined);
    const blank = R(subject).err<string, number>('');
    t.equal([zero.isOk, nothing.isOk, blank.isOk], [true, true, false]);
    t.equal(zero.unwrapOr(9), 0);
    t.equal(nothing.value, undefined);
    t.equal(blank.error, '');
    const zeroError = R(subject).err<number, string>(0);
    const noError = R(subject).err<undefined, string>(undefined);
    t.equal([zeroError.isOk, noError.isOk], [false, false], 'errors of 0 and undefined');
    t.equal([zeroError.error, noError.error], [0, undefined]);
  }),
  scenario('map changes an ok value and keeps the original', (subject, t) => {
    const r = R(subject).ok<number, string>(2);
    t.equal(r.map((n) => `n=${n}`).value, 'n=2');
    t.equal(r.value, 2, 'the original');
  }),
  scenario('map leaves an error alone', (subject, t) => {
    const r = R(subject).err<string, number>('boom').map<number>(never);
    t.equal(r.isOk, false);
    t.equal(r.error, 'boom');
  }),
  scenario('andThen continues with the next step', (subject, t) => {
    const r = R(subject).ok<number, string>(2);
    t.equal(r.andThen((n) => R(subject).ok<number, string>(n + 1)).value, 3);
    t.equal(r.andThen(() => R(subject).err<string, number>('no')).error, 'no');
  }),
  scenario('andThen skips the step after a failure', (subject, t) => {
    const r = R(subject).err<string, number>('first').andThen<number>(never);
    t.equal(r.error, 'first');
  }),
  scenario('A chain stops at the first failure', (subject, t) => {
    let ran = 0;
    const step = (limit: number) => (n: number) => {
      ran++;
      return n < limit ? R(subject).ok<number, string>(n + 1) : R(subject).err<string, number>(`limit ${limit}`);
    };
    const r = R(subject).ok<number, string>(0).andThen(step(5)).andThen(step(1)).andThen(step(9)).andThen(step(9));
    t.equal(r.error, 'limit 1');
    t.equal(ran, 2, 'steps that ran');
  }),
  scenario('mapError changes only the error', (subject, t) => {
    t.equal(R(subject).err<string, number>('x').mapError((e) => e.length).error, 1);
    t.equal(R(subject).ok<number, string>(4).mapError<number>(never).value, 4);
  }),
  scenario('unwrapOr gives the fallback only on failure', (subject, t) => {
    t.equal(R(subject).ok<number, string>(1).unwrapOr(9), 1);
    t.equal(R(subject).err<string, number>('x').unwrapOr(9), 9);
  }),
  scenario('match runs exactly one side', (subject, t) => {
    t.equal(R(subject).ok<number, string>(3).match((n) => n * 2, never), 6);
    t.equal(R(subject).err<string, number>('no').match(never, (e) => `failed: ${e}`), 'failed: no');
  }),
  scenario('A throwing function is not swallowed', (subject, t) => {
    const good = R(subject).ok<number, string>(1);
    const bad = R(subject).err<string, number>('x');
    t.throws(() => good.map(never), 'map');
    t.throws(() => good.andThen<number>(never), 'andThen');
    t.throws(() => bad.mapError(never), 'mapError');
    t.throws(() => good.match(never, () => 0), 'match');
  }),
  scenario('attempt wraps a normal return', (subject, t) => {
    const r = R(subject).attempt(() => JSON.parse('[1,2]') as number[]);
    t.equal(r.isOk, true);
    t.equal(r.value, [1, 2]);
  }),
  scenario('attempt turns a throw into an error result', (subject, t) => {
    const thrown = new RangeError('too big');
    const r = R(subject).attempt(() => {
      throw thrown;
    });
    t.equal(r.isOk, false);
    t.ok(r.error === thrown, 'the error should be the thrown object itself');
  }),
  scenario('all collects values in order', (subject, t) => {
    const ok = (n: number) => R(subject).ok<number, string>(n);
    t.equal(R(subject).all([ok(3), ok(1), ok(3)]).value, [3, 1, 3]);
  }),
  scenario('all of nothing is ok and empty', (subject, t) => {
    const r = R(subject).all<number, string>([]);
    t.equal(r.isOk, true);
    t.equal(r.value, []);
  }),
  scenario('all reports the first error', (subject, t) => {
    const Res = R(subject);
    const r = Res.all([Res.ok<number, string>(1), Res.err<string, number>('a'), Res.err<string, number>('b')]);
    t.equal(r.error, 'a');
  }),
] satisfies Case[];
