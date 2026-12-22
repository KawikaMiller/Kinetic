interface Disk {
  /** The whole file. */
  read(): Uint8Array;
  append(bytes: Uint8Array): void;
  /** Makes everything appended so far survive a crash. */
  flush(): void;
  /** Keeps only the first `length` bytes. */
  truncate(length: number): void;
}

/**
 * A string key-value store kept in the file on `disk`.
 *
 * - A new store starts with whatever the file holds.
 * - Once set or delete returns, the change survives a crash.
 * - A crash during a call keeps the whole change or none of it.
 * - delete returns whether the key was there.
 *
 * `new TextEncoder().encode(text)` and `new TextDecoder().decode(bytes)` convert to and from UTF-8.
 */
export class KvStore {
  constructor(disk: Disk) {
    throw new Error('Not implemented');
  }

  get size(): number {
    throw new Error('Not implemented');
  }

  get(key: string): string | undefined {
    throw new Error('Not implemented');
  }

  set(key: string, value: string): void {
    throw new Error('Not implemented');
  }

  delete(key: string): boolean {
    throw new Error('Not implemented');
  }
}
