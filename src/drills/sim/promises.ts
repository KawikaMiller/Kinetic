/** Watching promises without awaiting them, so a test can say "this should still be waiting". */

/** Lets everything that can run without new input run: every queued promise callback. */
export const settle = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export interface Tracked<T> {
  /** 'waiting' or 'done'. Throws the rejection reason if the promise was rejected. */
  state(): 'waiting' | 'done';
  /** The resolved value. Throws if the promise is still waiting or was rejected. */
  value(): T;
  /** True once rejected; never throws. */
  failed(): boolean;
  error(): unknown;
}

/** Calls `work` now and watches what it returns. A synchronous throw counts as a rejection. */
export function track<T>(work: () => Promise<T> | T): Tracked<T> {
  let outcome: { ok: true; value: T } | { ok: false; error: unknown } | undefined;
  const fail = (error: unknown) => {
    outcome = { ok: false, error };
  };
  try {
    Promise.resolve(work()).then((value) => {
      outcome = { ok: true, value };
    }, fail);
  } catch (error) {
    fail(error);
  }
  const state = () => {
    if (outcome && !outcome.ok) throw outcome.error;
    return outcome ? 'done' : 'waiting';
  };
  return {
    state,
    value() {
      if (state() === 'waiting' || !outcome?.ok) throw new Error('The promise has not resolved yet.');
      return outcome.value;
    },
    failed: () => outcome?.ok === false,
    error: () => (outcome && !outcome.ok ? outcome.error : undefined),
  };
}
