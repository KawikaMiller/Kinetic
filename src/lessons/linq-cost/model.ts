/**
 * linq-cost: the pure model. The lesson's C# can't run in the browser, so these small simulations
 * mirror it, and every number here was also measured by running the C# on .NET 10.0.15 (x64,
 * Release). The tests pin the simulations to those measured numbers. The two tables at the bottom
 * are the measurements themselves.
 */

// ── Scene 1 · deferred execution ───────────────────────────────────

export const DEFER_NUMS = [1, 5, 9];
export const DEFER_ADDED = 7;
export const MIN_AT_DEFINE = 4;
export const MIN_LATER = 6;

export type Materialise = 'no' | 'yes';

export function deferCode(mode: Materialise): string[] {
  return [
    `var nums = new List<int> { ${DEFER_NUMS.join(', ')} };`,
    `int min = ${MIN_AT_DEFINE};`,
    `var big = nums.Where(n => n > min)${mode === 'yes' ? '.ToList()' : ''};`,
    `nums.Add(${DEFER_ADDED});`,
    `min = ${MIN_LATER};`,
    'foreach (var n in big) Console.WriteLine(n);',
  ];
}

/** What the C# prints, and how often the predicate ran. */
export function deferRun(mode: Materialise): { printed: number[]; calls: number } {
  const nums = [...DEFER_NUMS];
  let min = MIN_AT_DEFINE;
  let calls = 0;
  const matches = (n: number) => {
    calls++;
    return n > min;
  };
  function* query() {
    for (const n of nums) if (matches(n)) yield n;
  }
  const big: Iterable<number> = mode === 'yes' ? [...query()] : { [Symbol.iterator]: query };
  nums.push(DEFER_ADDED);
  min = MIN_LATER;
  const printed = [...big];
  return { printed, calls };
}

// ── Scene 2 · enumerating twice ────────────────────────────────────

export const ORDERS = [2, 8, 5, 1, 9, 4];
export const BIG_ORDER = 4;
export const isBig = (x: number) => x > BIG_ORDER;

export type Need = 'all' | 'any';
export type Consumer = 'ToList' | 'Count' | 'Any' | 'foreach';

/** The reads one pass over the source makes: indices, in order. `Any` stops at the first match. */
export function passReads(consumer: Consumer): number[] {
  const all = ORDERS.map((_, i) => i);
  if (consumer !== 'Any') return all;
  const first = ORDERS.findIndex(isBig);
  return first < 0 ? all : all.slice(0, first + 1);
}

export const consumersOf = (need: Need): Consumer[] => (need === 'all' ? ['Count', 'Any', 'foreach'] : ['Any']);

/** The passes over the source: with ToList() first there is exactly one, whatever comes after. */
export const passesOf = (need: Need, mode: Materialise): Consumer[] => (mode === 'yes' ? ['ToList'] : consumersOf(need));

export const sourceReads = (need: Need, mode: Materialise) => passesOf(need, mode).reduce((sum, c) => sum + passReads(c).length, 0);

export function twiceCode(need: Need, mode: Materialise): string[] {
  const query = `LoadOrders().Where(x => x > ${BIG_ORDER})`;
  const use = need === 'all' ? ['int total = big.Count();', 'bool some = big.Any();', 'foreach (var o in big) Ship(o);'] : ['bool some = big.Any();'];
  return [`var big = ${query}${mode === 'yes' ? '.ToList()' : ''};`, ...use];
}

/** The line of `twiceCode` that a pass belongs to (with ToList, the one pass is line 0). */
export const passLine = (need: Need, mode: Materialise, pass: number) => (mode === 'yes' ? 0 : need === 'all' ? pass + 1 : 1);

// ── Scene 3 · streaming and buffering ──────────────────────────────

export type StreamOp = 'where' | 'orderBy';
export const STREAM_TAKES = [1, 2] as const;
export type StreamTake = (typeof STREAM_TAKES)[number];

export interface StreamStep {
  /** Index read from the source, or null for a step that only yields a buffered value. */
  read: number | null;
  /** Value handed to the caller on this step. */
  out: number | null;
}

/** What `Where(...)` or `OrderBy(...)`, followed by `.Take(k)`, does, one step at a time. */
export function streamRun(op: StreamOp, k: StreamTake): { steps: StreamStep[]; result: number[] } {
  const steps: StreamStep[] = [];
  const result: number[] = [];
  if (op === 'where') {
    for (let i = 0; i < ORDERS.length && result.length < k; i++) {
      const out = isBig(ORDERS[i]) ? ORDERS[i] : null;
      if (out !== null) result.push(out);
      steps.push({ read: i, out });
    }
    return { steps, result };
  }
  ORDERS.forEach((_, i) => steps.push({ read: i, out: null }));
  for (const x of [...ORDERS].sort((a, b) => a - b).slice(0, k)) {
    result.push(x);
    steps.push({ read: null, out: x });
  }
  return { steps, result };
}

export const streamCode = (op: StreamOp, k: number) => [
  `var q = LoadOrders().${op === 'where' ? `Where(x => x > ${BIG_ORDER})` : 'OrderBy(x => x)'}.Take(${k});`,
  'foreach (var o in q) Ship(o);',
];

// ── Scene 4 · what .NET 10 skips ───────────────────────────────────

export const SKIP_ITEMS = [5, 2, 8, 1, 6, 4];

export type SourceKind = 'list' | 'iterator';

export type SkipOpId = 'toList' | 'count' | 'any' | 'first' | 'elementAt' | 'last' | 'skipTake' | 'reverseFirst' | 'contains' | 'orderFirst' | 'orderCount' | 'orderContains';

export interface Touched {
  /** Indices the selector (or, for OrderBy, the key selector) ran on, in order. */
  ran: number[];
  /** Indices an iterator method had to produce (a List is indexed directly, so nothing to count). */
  produced: number[];
}

export interface SkipOp {
  id: SkipOpId;
  call: string;
  /** Which lambda the counts are about. */
  lambda: 'selector' | 'key';
  measured: Record<SourceKind, Touched>;
  note: string;
}

const ALL = [0, 1, 2, 3, 4, 5];
const both = (ranList: number[], ranIter: number[], produced: number[]): SkipOp['measured'] => ({
  list: { ran: ranList, produced: [] },
  iterator: { ran: ranIter, produced },
});

/** Measured on .NET 10.0.15 by logging every call, for `src.Select(Ten)…` and `src.OrderBy(Ten)…`. */
export const SKIP_OPS: SkipOp[] = [
  { id: 'toList', call: 'Select(Ten).ToList()', lambda: 'selector', measured: both(ALL, ALL, ALL), note: 'The baseline: everything is read and every value is converted.' },
  { id: 'count', call: 'Select(Ten).Count()', lambda: 'selector', measured: both(ALL, ALL, ALL), note: 'Count() still runs the selector on every item, even though the count does not depend on it.' },
  { id: 'any', call: 'Select(Ten).Any()', lambda: 'selector', measured: both([], [0], [0]), note: 'Over a List, Any() knows the length and never calls the selector. An iterator has no known length, so one item is produced and converted.' },
  { id: 'first', call: 'Select(Ten).First()', lambda: 'selector', measured: both([0], [0], [0]), note: 'One item is all it needs.' },
  { id: 'elementAt', call: 'Select(Ten).ElementAt(3)', lambda: 'selector', measured: both([3], [3], [0, 1, 2, 3]), note: 'The selector runs once. An iterator still has to produce the three items before it.' },
  { id: 'last', call: 'Select(Ten).Last()', lambda: 'selector', measured: both([5], [5], ALL), note: 'A List jumps to the end. An iterator must be walked to the end, but only the last item is converted.' },
  { id: 'skipTake', call: 'Select(Ten).Skip(2).Take(2).ToList()', lambda: 'selector', measured: both([2, 3], [0, 1, 2, 3], [0, 1, 2, 3]), note: 'Over a List the skipped items are never converted. Over an iterator they are.' },
  { id: 'reverseFirst', call: 'Select(Ten).Reverse().First()', lambda: 'selector', measured: both([5], [5], ALL), note: 'Only the item that ends up first is converted.' },
  { id: 'contains', call: 'Select(Ten).Contains(20)', lambda: 'selector', measured: both([0, 1], [0, 1], [0, 1]), note: 'It stops at the first match.' },
  { id: 'orderFirst', call: 'OrderBy(Key).First()', lambda: 'key', measured: both(ALL, ALL, ALL), note: 'It finds the smallest in one scan instead of sorting: every key is still computed once.' },
  { id: 'orderCount', call: 'OrderBy(Key).Count()', lambda: 'key', measured: both([], [], ALL), note: 'Sorting cannot change a count, so no key is computed.' },
  { id: 'orderContains', call: 'OrderBy(Key).Contains(8)', lambda: 'key', measured: both([], [], [0, 1, 2]), note: 'Order cannot change membership: no keys, no sort, just a search of the source.' },
];

export const skipOp = (id: SkipOpId) => SKIP_OPS.find((o) => o.id === id)!;

// ── Scene 5 · allocations ──────────────────────────────────────────

export const SIZES = [10, 100, 1000] as const;
export type Size = (typeof SIZES)[number];

export interface AllocRow {
  id: string;
  code: string;
  /** Bytes allocated by one run, per size. */
  bytes: Record<Size, number>;
}

/** GC.GetAllocatedBytesForCurrentThread() around 1,000 runs, after warm-up; List<int> source. */
export const ALLOC_ROWS: AllocRow[] = [
  { id: 'loop', code: 'foreach (var x in list)', bytes: { 10: 0, 100: 0, 1000: 0 } },
  { id: 'where', code: 'list.Where(x => x > -1)   // defined only', bytes: { 10: 72, 100: 72, 1000: 72 } },
  { id: 'capture', code: 'list.Where(x => x > min)  // captures a local, defined only', bytes: { 10: 160, 100: 160, 1000: 160 } },
  { id: 'chain', code: 'foreach over Where(…).Select(…)', bytes: { 10: 152, 100: 152, 1000: 152 } },
  { id: 'toList', code: 'list.ToList()', bytes: { 10: 96, 100: 456, 1000: 4056 } },
  { id: 'whereToList', code: 'list.Where(x => x > -1).ToList()', bytes: { 10: 168, 100: 528, 1000: 4128 } },
  { id: 'addLoop', code: 'new List<int>() + Add in a loop', bytes: { 10: 216, 100: 1184, 1000: 8424 } },
  { id: 'orderBy', code: 'foreach over list.OrderBy(x => x)', bytes: { 10: 400, 100: 1480, 1000: 12280 } },
];

export const INT_BYTES = 4;
