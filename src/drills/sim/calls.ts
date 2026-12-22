/** A stand-in for slow work: every call stays unfinished until the test finishes it. */
export interface PendingCall<T, R> {
  readonly item: T;
  finished: boolean;
  resolve(result: R): void;
  reject(error: unknown): void;
}

export interface ControlledCalls<T, R> {
  work(item: T): Promise<R>;
  /** Every call so far, in the order they were made. */
  readonly calls: PendingCall<T, R>[];
  /** Calls made and not yet finished. */
  unfinished(): PendingCall<T, R>[];
  /** The most calls that were ever unfinished at one moment. */
  peak(): number;
}

export function controlledCalls<T, R>(): ControlledCalls<T, R> {
  const calls: PendingCall<T, R>[] = [];
  let running = 0;
  let peak = 0;
  return {
    calls,
    work(item) {
      return new Promise<R>((resolve, reject) => {
        const call: PendingCall<T, R> = {
          item,
          finished: false,
          resolve(result) {
            finish(call);
            resolve(result);
          },
          reject(error) {
            finish(call);
            reject(error);
          },
        };
        calls.push(call);
        peak = Math.max(peak, ++running);
      });
    },
    unfinished: () => calls.filter((c) => !c.finished),
    peak: () => peak,
  };

  function finish(call: PendingCall<T, R>) {
    if (call.finished) return;
    call.finished = true;
    running--;
  }
}
