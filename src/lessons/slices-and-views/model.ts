/**
 * Pure logic for the slices-and-views lesson: a backing store with copy and view slices,
 * and the two ways of parsing a comma-separated string (copying vs viewing) with exact
 * element-copy counts. Nothing here touches React.
 */

/** Bytes per `int` element in the array scenes. */
export const INT_BYTES = 4;
/** Bytes per `char` in a .NET string (UTF-16). Object headers are ignored on purpose. */
export const CHAR_BYTES = 2;

/** One array in memory. `id` is its position in `Heap.stores`. */
export interface Store {
  id: number;
  cells: number[];
}

/** A window onto a store: a view is exactly this, and so is a freshly copied array (start 0). */
export interface Slice {
  store: number;
  start: number;
  length: number;
}

/** The arrays that exist, plus the bill so far. */
export interface Heap {
  stores: Store[];
  arraysAllocated: number;
  elementsCopied: number;
  bytesAllocated: number;
}

function checkRange(s: Slice, from: number, length: number): void {
  if (!Number.isInteger(from) || !Number.isInteger(length) || from < 0 || length < 0 || from + length > s.length) {
    throw new RangeError(`slice [${from}, ${from + length}) is outside a length-${s.length} slice`);
  }
}

export const emptyHeap = (): Heap => ({ stores: [], arraysAllocated: 0, elementsCopied: 0, bytesAllocated: 0 });

/** `new int[] { ... }`: a new array from an initialiser. It is an allocation, but not a copy of another array. */
export function allocate(heap: Heap, values: readonly number[]): { heap: Heap; slice: Slice } {
  const id = heap.stores.length;
  return {
    heap: {
      ...heap,
      stores: [...heap.stores, { id, cells: [...values] }],
      arraysAllocated: heap.arraysAllocated + 1,
      bytesAllocated: heap.bytesAllocated + values.length * INT_BYTES,
    },
    slice: { store: id, start: 0, length: values.length },
  };
}

/** A heap holding one array of `values`, and a slice covering all of it. */
export function createHeap(values: readonly number[]): { heap: Heap; whole: Slice } {
  const { heap, slice } = allocate(emptyHeap(), values);
  return { heap, whole: slice };
}

/** `arr[2..5]` on an array: a NEW array holding copies of the elements. */
export function copySlice(heap: Heap, s: Slice, from: number, length: number): { heap: Heap; slice: Slice } {
  checkRange(s, from, length);
  const source = heap.stores[s.store].cells;
  const id = heap.stores.length;
  const cells = source.slice(s.start + from, s.start + from + length);
  return {
    heap: {
      stores: [...heap.stores, { id, cells }],
      arraysAllocated: heap.arraysAllocated + 1,
      elementsCopied: heap.elementsCopied + length,
      bytesAllocated: heap.bytesAllocated + length * INT_BYTES,
    },
    slice: { store: id, start: 0, length },
  };
}

/** `arr.AsSpan(2, 3)`: the same store, a new (start, length). Nothing is copied or allocated. */
export function viewSlice(s: Slice, from: number, length: number): Slice {
  checkRange(s, from, length);
  return { store: s.store, start: s.start + from, length };
}

/** `Array.Resize(ref arr, n)`: a NEW array of the new length with the old elements copied in (zeros fill any extra). */
export function resize(heap: Heap, s: Slice, newLength: number): { heap: Heap; slice: Slice } {
  const kept = Math.min(s.length, newLength);
  const { heap: grown, slice } = copySlice(heap, s, 0, kept);
  const store = grown.stores[slice.store];
  const cells = [...store.cells, ...Array<number>(newLength - kept).fill(0)];
  return {
    heap: {
      ...grown,
      stores: grown.stores.map((st) => (st.id === store.id ? { ...st, cells } : st)),
      bytesAllocated: grown.bytesAllocated + (newLength - kept) * INT_BYTES,
    },
    slice: { store: store.id, start: 0, length: newLength },
  };
}

export function read(heap: Heap, s: Slice, i: number): number {
  checkRange(s, i, 1);
  return heap.stores[s.store].cells[s.start + i];
}

/** `s[i] = v`: writes the cell the slice points at. Every other slice onto that cell sees it. */
export function write(heap: Heap, s: Slice, i: number, v: number): Heap {
  checkRange(s, i, 1);
  const at = s.start + i;
  return {
    ...heap,
    stores: heap.stores.map((st) => (st.id === s.store ? { ...st, cells: st.cells.map((c, k) => (k === at ? v : c)) } : st)),
  };
}

export function toArray(heap: Heap, s: Slice): number[] {
  return heap.stores[s.store].cells.slice(s.start, s.start + s.length);
}

/** True when the two slices share at least one cell. */
export function aliases(a: Slice, b: Slice): boolean {
  return a.store === b.store && a.start < b.start + b.length && b.start < a.start + a.length;
}

/** Where a slice's element i lives: which array, which cell. Two slices alias exactly when these match. */
export const cellOf = (s: Slice, i: number): { store: number; cell: number } => ({ store: s.store, cell: s.start + i });

// ── Parsing "12,7,30" two ways ──────────────────────────────────────────────

export interface Field {
  /** Index of its first character in the text. */
  start: number;
  /** One past its last character. */
  end: number;
}

/** The fields of a comma-separated list of non-negative whole numbers. Inputs are lesson-authored, so no empty fields. */
export function csvFields(text: string): Field[] {
  const fields: Field[] = [];
  let start = 0;
  for (let i = 0; i <= text.length; i++) {
    if (i === text.length || text[i] === ',') {
      if (i === start) throw new RangeError('empty field');
      fields.push({ start, end: i });
      start = i + 1;
    }
  }
  return fields;
}

/** What one parse cost: a total, and the bill. */
export interface ParseCost {
  sum: number;
  /** Characters duplicated into new strings. */
  charsCopied: number;
  /** New string objects created. */
  allocations: number;
}

/**
 * Copying strategy: per field, `token = rest.Substring(0, c)` then `rest = rest.Substring(c + 1)`.
 * The last field is the whole of `rest`, so it needs no copy. Counted from positions, not by
 * building the strings, so it stays fast for a big n.
 */
export function parseCsvCopying(text: string): ParseCost {
  let sum = 0;
  let charsCopied = 0;
  let allocations = 0;
  const fields = csvFields(text);
  fields.forEach((f, k) => {
    sum += Number(text.slice(f.start, f.end));
    if (k === fields.length - 1) return;
    charsCopied += f.end - f.start; // the token
    charsCopied += text.length - (f.end + 1); // the rest, again
    allocations += 2;
  });
  return { sum, charsCopied, allocations };
}

/** View strategy: `ReadOnlySpan<char>` windows over the one original string. Nothing is copied. */
export function parseCsvViewing(text: string): ParseCost {
  let sum = 0;
  for (const f of csvFields(text)) sum += Number(text.slice(f.start, f.end));
  return { sum, charsCopied: 0, allocations: 0 };
}

/** A list of `k` numbers, each exactly `width` digits, for the scale-up panel. */
export function uniformCsv(k: number, width: number): string {
  const low = 10 ** (width - 1);
  const span = 9 * low;
  return Array.from({ length: k }, (_, i) => String(low + ((i * 37) % span))).join(',');
}

/** Closed form for `parseCsvCopying` on k fields of `width` digits: (w+1)·k(k−1)/2 + (k−1)(w−1). */
export function copyingCharsFormula(k: number, width: number): number {
  return ((width + 1) * k * (k - 1)) / 2 + (k - 1) * (width - 1);
}

/** What the copying strategy has copied after `done` fields have been handled (0..fields.length). */
export function copiedAfter(text: string, done: number): { charsCopied: number; allocations: number } {
  const fields = csvFields(text).slice(0, done);
  let charsCopied = 0;
  let allocations = 0;
  for (const f of fields) {
    if (f.end === text.length) continue;
    charsCopied += f.end - f.start + (text.length - (f.end + 1));
    allocations += 2;
  }
  return { charsCopied, allocations };
}
