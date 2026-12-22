import { mulberry32 } from '../../core/random.ts';

/**
 * A pretend network connection. What the other side sent arrives in pieces whose sizes the test
 * chooses, as it can over a real socket, and what is written back is recorded.
 */
export interface SimConnection {
  /** The next piece that arrived, or null once the other side has hung up. */
  read(): Promise<Uint8Array | null>;
  write(bytes: Uint8Array): Promise<void>;
  close(): void;
}

export interface FakeConnection extends SimConnection {
  written(): Uint8Array;
  isClosed(): boolean;
}

export interface FakeConnectionOptions {
  /** Offsets at which the incoming bytes are split, in increasing order. */
  cuts?: readonly number[];
  /** The other side hangs up after sending: the read after the last piece gives null. */
  hangsUp?: boolean;
}

export function joinBytes(parts: readonly Uint8Array[]): Uint8Array {
  const joined = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const part of parts) {
    joined.set(part, at);
    at += part.length;
  }
  return joined;
}

/** Split points for `length` bytes, in pieces of 1 to `maxPiece` bytes. */
export function seededCuts(length: number, seed: number, maxPiece: number): number[] {
  const random = mulberry32(seed);
  const cuts: number[] = [];
  for (let at = 1 + Math.floor(random() * maxPiece); at < length; at += 1 + Math.floor(random() * maxPiece)) cuts.push(at);
  return cuts;
}

export function fakeConnection(incoming: Uint8Array, options: FakeConnectionOptions = {}): FakeConnection {
  const { cuts = [], hangsUp = false } = options;
  const edges = [0, ...cuts.filter((c) => c > 0 && c < incoming.length), incoming.length];
  const pieces = edges.slice(1).map((end, i) => incoming.slice(edges[i], end)).filter((p) => p.length > 0);
  const out: Uint8Array[] = [];
  let next = 0;
  let closed = false;
  let toldOfHangUp = false;
  const mustBeOpen = () => {
    if (closed) throw new Error('The connection is already closed.');
  };
  return {
    async read() {
      mustBeOpen();
      if (next < pieces.length) return pieces[next++];
      if (hangsUp) {
        // Once is enough: a loop that skips the null would otherwise go round for ever.
        if (toldOfHangUp) throw new Error('read() was called again after it returned null: the client has hung up and nothing more will arrive.');
        toldOfHangUp = true;
        return null;
      }
      // A real socket would wait here for ever; failing says so at once.
      throw new Error('read() would wait for ever: everything the client is going to send has arrived, and it is waiting for your answer.');
    },
    async write(bytes) {
      mustBeOpen();
      if (!(bytes instanceof Uint8Array)) throw new TypeError('write() takes bytes (a Uint8Array).');
      out.push(bytes.slice());
    },
    close() {
      closed = true;
    },
    written: () => joinBytes(out),
    isClosed: () => closed,
  };
}
