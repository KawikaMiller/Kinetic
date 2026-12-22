/**
 * A pretend disk holding one file. Appended bytes sit in memory until `flush`; a power cut loses
 * whatever was not flushed, apart from a leading part that had already reached the platter.
 */
export interface SimDisk {
  /** The whole file as the running program sees it, flushed or not. */
  read(): Uint8Array;
  append(bytes: Uint8Array): void;
  /** Makes everything appended so far survive a power cut. */
  flush(): void;
  /** Cuts the file down to its first `length` bytes, durably. */
  truncate(length: number): void;
}

export interface FakeDisk extends SimDisk {
  /** Loses the unflushed bytes, except the first `keep` of them. */
  crash(keep?: number): void;
  /** Cuts the power during the `nth` flush from now, after `keep` unflushed bytes reach the disk. */
  crashDuringFlush(nth: number, keep: number): void;
  /** How many bytes were unflushed at the last power cut. */
  lostAtLastCrash(): number;
}

export class PowerCut extends Error {
  constructor() {
    super('The power went out.');
    this.name = 'PowerCut';
  }
}

export function fakeDisk(): FakeDisk {
  let data = new Uint8Array(1024);
  let length = 0;
  let durable = 0;
  let pendingAtCrash = 0;
  let armed: { flushes: number; keep: number } | null = null;

  const crash = (keep = 0) => {
    pendingAtCrash = length - durable;
    durable += Math.min(Math.max(keep, 0), pendingAtCrash);
    length = durable;
    armed = null;
  };

  return {
    read: () => data.slice(0, length),
    append(bytes) {
      if (!(bytes instanceof Uint8Array)) throw new TypeError('append() takes bytes (a Uint8Array).');
      if (length + bytes.length > data.length) {
        const bigger = new Uint8Array(Math.max(data.length * 2, length + bytes.length));
        bigger.set(data.subarray(0, length));
        data = bigger;
      }
      data.set(bytes, length);
      length += bytes.length;
    },
    flush() {
      if (armed && --armed.flushes === 0) {
        crash(armed.keep);
        throw new PowerCut();
      }
      durable = length;
    },
    truncate(to) {
      if (!Number.isInteger(to) || to < 0 || to > length) throw new RangeError(`Cannot truncate a ${length}-byte file to ${to} bytes.`);
      length = to;
      durable = Math.min(durable, to);
    },
    crash,
    crashDuringFlush(nth, keep) {
      armed = { flushes: nth, keep };
    },
    lostAtLastCrash: () => pendingAtCrash,
  };
}
