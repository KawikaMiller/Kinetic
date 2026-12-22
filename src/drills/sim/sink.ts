/** A pretend destination for batches of lines, which must be closed when finished with. */
export interface SimSink {
  send(lines: string[]): void;
  close(): void;
}

export interface FakeSink extends SimSink {
  /** A copy of every batch that was accepted, in order. */
  readonly batches: string[][];
  closes(): number;
  /** Makes the next `count` sends throw. */
  failSends(count: number): void;
}

export function fakeSink(): FakeSink {
  const batches: string[][] = [];
  let closes = 0;
  let failures = 0;
  return {
    batches,
    send(lines) {
      if (closes > 0) throw new Error('send() was called on a sink that is already closed.');
      if (failures > 0) {
        failures--;
        throw new Error('The sink could not be reached.');
      }
      batches.push([...lines]);
    },
    close() {
      closes++;
    },
    closes: () => closes,
    failSends(count) {
      failures = count;
    },
  };
}
