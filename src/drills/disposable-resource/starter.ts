interface Sink {
  /** Takes one batch. May throw. */
  send(lines: string[]): void;
  close(): void;
}

/**
 * Collects lines and sends them to `sink` in batches of `batchSize`. Owns the sink.
 *
 * - add(line): keep it; send whenever `batchSize` or more lines are waiting.
 * - flush(): send what is waiting, if anything.
 * - dispose(): send what is waiting and close the sink. Closes it exactly once, even if the send
 *   fails. Calling it again does nothing.
 * - A failed send throws to the caller and keeps the lines for the next send.
 * - add and flush throw after dispose.
 * - The constructor throws, without touching the sink, unless batchSize is a whole number >= 1.
 */
export class BatchWriter {
  constructor(sink: Sink, batchSize: number) {
    throw new Error('Not implemented');
  }

  add(line: string): void {
    throw new Error('Not implemented');
  }

  flush(): void {
    throw new Error('Not implemented');
  }

  dispose(): void {
    throw new Error('Not implemented');
  }
}
