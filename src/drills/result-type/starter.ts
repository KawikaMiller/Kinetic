/**
 * Either a value (ok) or an error (err), returned instead of thrown.
 * See the problem statement for what each member does.
 */
export class Result<T, E> {
  static ok<T, E = never>(value: T): Result<T, E> {
    throw new Error('Not implemented');
  }

  static err<E, T = never>(error: E): Result<T, E> {
    throw new Error('Not implemented');
  }

  static attempt<T>(body: () => T): Result<T, unknown> {
    throw new Error('Not implemented');
  }

  static all<T, E>(results: Result<T, E>[]): Result<T[], E> {
    throw new Error('Not implemented');
  }

  get isOk(): boolean {
    throw new Error('Not implemented');
  }

  get value(): T {
    throw new Error('Not implemented');
  }

  get error(): E {
    throw new Error('Not implemented');
  }

  map<U>(f: (value: T) => U): Result<U, E> {
    throw new Error('Not implemented');
  }

  andThen<U>(f: (value: T) => Result<U, E>): Result<U, E> {
    throw new Error('Not implemented');
  }

  mapError<F>(f: (error: E) => F): Result<T, F> {
    throw new Error('Not implemented');
  }

  unwrapOr(fallback: T): T {
    throw new Error('Not implemented');
  }

  match<R>(onOk: (value: T) => R, onErr: (error: E) => R): R {
    throw new Error('Not implemented');
  }
}
