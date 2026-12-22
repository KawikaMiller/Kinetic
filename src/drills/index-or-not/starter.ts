export type Row = Record<string, string | number>;

export interface Store {
  readonly size: number;
  /** Stores a new row and returns its id: 0, 1, 2 … */
  append(row: Row): number;
  /** A copy of the row. Every call is counted. */
  read(rowId: number): Row;
  write(rowId: number, row: Row): void;
}

export interface Index {
  add(value: string | number, rowId: number): void;
  remove(value: string | number, rowId: number): void;
  /** Row ids stored under the value, in no particular order. */
  lookup(value: string | number): number[];
}

/** A table that uses an index when it has one. See the problem statement for the costs. */
export class Table {
  constructor(store: Store, makeIndex: (column: string) => Index) {
    throw new Error('Not implemented');
  }

  insert(row: Row): number {
    throw new Error('Not implemented');
  }

  update(rowId: number, changes: Row): void {
    throw new Error('Not implemented');
  }

  find(column: string, value: string | number): Row[] {
    throw new Error('Not implemented');
  }

  createIndex(column: string): void {
    throw new Error('Not implemented');
  }
}
