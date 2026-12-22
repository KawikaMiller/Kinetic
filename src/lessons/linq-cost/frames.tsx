import { createRecorder } from '../../core/recorder';
import type { Frame } from '../../core/types';
import {
  DEFER_ADDED, DEFER_NUMS, MIN_AT_DEFINE, MIN_LATER, ORDERS, deferRun, isBig, passLine, passReads, passesOf, streamRun,
  type Consumer, type Materialise, type Need, type StreamOp, type StreamTake,
} from './model';

// ── Scene 1 · deferred execution ───────────────────────────────────

export interface DeferFrame extends Frame {
  line: number | null;
  nums: number[];
  min: number | null;
  /** The query object exists, but holds no results. */
  query: boolean;
  /** ToList()'s result, once it exists. */
  stored: number[] | null;
  /** Index into nums being tested now. */
  at: number | null;
  calls: number;
  printed: number[];
}

export function deferFrames(mode: Materialise): DeferFrame[] {
  const rec = createRecorder<DeferFrame>({ line: null, nums: [], min: null, query: false, stored: null, at: null, calls: 0, printed: [] });
  rec.snap(<>Press play, and watch the predicate counter: <b>when</b> does <code>n &gt; min</code> actually run?</>);
  rec.snap(<>A list with three numbers.</>, undefined, { line: 0, nums: [...DEFER_NUMS] });
  rec.snap(<>A local variable, <code>min</code>.</>, undefined, { line: 1, min: MIN_AT_DEFINE });
  if (mode === 'no') {
    rec.snap(<><code>Where</code> builds a query object and returns. <b>The predicate has not run once.</b> The query remembers the list itself and the <i>variable</i> <code>min</code>, not copies of them.</>, 2, { line: 2, query: true });
  } else {
    const stored: number[] = [];
    let calls = 0;
    DEFER_NUMS.forEach((n, i) => {
      calls++;
      if (n > MIN_AT_DEFINE) stored.push(n);
      rec.snap(<><code>ToList()</code> runs the query right now: is <b>{n}</b> &gt; {MIN_AT_DEFINE}? {n > MIN_AT_DEFINE ? 'Yes, keep it.' : 'No.'}</>, undefined, { line: 2, at: i, calls, stored: [...stored] });
    });
  }
  const nums = [...DEFER_NUMS, DEFER_ADDED];
  rec.snap(<>The list changes <b>after</b> the query line: <b>{DEFER_ADDED}</b> is added.</>, undefined, { line: 3, nums, at: null });
  rec.snap(<>And <code>min</code> changes from {MIN_AT_DEFINE} to {MIN_LATER}.</>, undefined, { line: 4, min: MIN_LATER });
  const printed: number[] = [];
  if (mode === 'no') {
    let calls = 0;
    nums.forEach((n, i) => {
      calls++;
      if (n > MIN_LATER) printed.push(n);
      rec.snap(<>Only now does the query run, against the list and <code>min</code> <b>as they are now</b>: is {n} &gt; {MIN_LATER}? {n > MIN_LATER ? <span className="hl ok">yes, print {n}</span> : 'no'}.</>, undefined, { line: 5, at: i, calls, printed: [...printed] });
    });
    rec.set({ at: null });
    rec.close(<>It printed <span className="hl ok">{printed.join(', ')}</span>: the added {DEFER_ADDED} was seen, and 5 was dropped by the <i>new</i> <code>min</code>. This is <b>deferred execution</b>. Loop over <code>big</code> again and the predicate runs all over again.</>, 2);
  } else {
    const { printed: out } = deferRun(mode);
    rec.snap(<>The loop just reads the stored list. No predicate calls: the answer was fixed at the <code>ToList()</code> line.</>, undefined, { line: 5, printed: out });
    rec.close(<>It printed <span className="hl ok">{out.join(', ')}</span>: a snapshot. The added {DEFER_ADDED} and the new <code>min</code> came too late. Same code, different answer, because of one call.</>, 2);
  }
  return rec.frames;
}

// ── Scene 2 · enumerating twice ────────────────────────────────────

export interface TwiceFrame extends Frame {
  line: number | null;
  /** Times each source item has been produced so far. */
  reads: number[];
  at: number | null;
  total: number;
  /** ToList()'s result so far. */
  stored: number[] | null;
}

const PASS_SAYS: Record<Consumer, string> = {
  ToList: 'runs the query once and keeps the matches',
  Count: 'has to see every item to count the matches',
  Any: 'stops at the first match',
  foreach: 'starts again from the first item',
};

export function twiceFrames(need: Need, mode: Materialise): TwiceFrame[] {
  const rec = createRecorder<TwiceFrame>({ line: null, reads: ORDERS.map(() => 0), at: null, total: 0, stored: null });
  rec.snap(<><code>LoadOrders()</code> is an iterator method (imagine each item costs a database row). <code>big</code> is a query over it, not a list.</>);
  const passes = passesOf(need, mode);
  passes.forEach((c, p) => {
    const line = passLine(need, mode, p);
    rec.snap(<><code>{c}{c === 'foreach' ? '' : '()'}</code> {PASS_SAYS[c]}.</>, undefined, { line, at: null, stored: c === 'ToList' ? [] : rec.get().stored });
    for (const i of passReads(c)) {
      const x = ORDERS[i];
      const reads = [...rec.get().reads];
      reads[i]++;
      const stored = rec.get().stored;
      rec.snap(
        <>Read <b>{x}</b>{reads[i] > 1 ? <> <span className="hl bad">again (time {reads[i]})</span></> : null}: {isBig(x) ? 'a match' : 'not a match'}.</>,
        undefined,
        { at: i, reads, total: rec.get().total + 1, stored: stored && isBig(x) ? [...stored, x] : stored },
      );
    }
  });
  rec.set({ at: null });
  const total = rec.get().total;
  let end;
  if (mode === 'no' && need === 'all') end = <><span className="hl bad">{total} reads</span> for {ORDERS.length} items: each operator ran the whole query from the start. With a database or a file behind it, that is three trips.</>;
  else if (mode === 'no') end = <><span className="hl ok">{total} reads</span>. <code>Any()</code> alone stops early, so <code>ToList()</code> here would only add work and memory.</>;
  else if (need === 'all') end = <><span className="hl ok">{total} reads</span>, once. <code>Count</code>, <code>Any</code> and <code>foreach</code> now work on the stored list.</>;
  else end = <><span className="hl bad">{total} reads</span> to answer a question <code>Any()</code> settles in {passReads('Any').length}. <code>ToList()</code> is not free.</>;
  rec.close(end, 2);
  return rec.frames;
}

// ── Scene 3 · streaming and buffering ──────────────────────────────

export interface StreamFrame extends Frame {
  line: number;
  at: number | null;
  /** How many source items have been read. */
  seen: number;
  /** Items held inside the operator (only OrderBy holds any). */
  buffer: number[];
  out: number[];
}

export function streamFrames(op: StreamOp, k: StreamTake): StreamFrame[] {
  const { steps, result } = streamRun(op, k);
  const rec = createRecorder<StreamFrame>({ line: 0, at: null, seen: 0, buffer: [], out: [] });
  rec.snap(<>The first line only builds the query. The <code>foreach</code> below is what pulls values.</>);
  for (const s of steps) {
    if (s.read !== null) {
      const x = ORDERS[s.read];
      const patch = { line: 1, at: s.read, seen: rec.get().seen + 1 };
      if (op === 'orderBy') {
        rec.snap(<><code>OrderBy</code> reads <b>{x}</b> and must hold it: a smaller one might still be coming.</>, undefined, { ...patch, buffer: [...rec.get().buffer, x] });
      } else if (s.out !== null) {
        rec.snap(<><code>Where</code> reads <b>{x}</b>, it matches, and it goes <b>straight to the loop</b>.</>, undefined, { ...patch, out: [...rec.get().out, s.out] });
      } else {
        rec.snap(<><code>Where</code> reads <b>{x}</b> and rejects it, so it asks for the next.</>, undefined, patch);
      }
    } else {
      const buffer = [...rec.get().buffer].sort((a, b) => a - b);
      rec.snap(<>Now that it has everything, <code>OrderBy</code> can hand out <b>{s.out}</b>.</>, undefined, { line: 1, at: null, buffer, out: [...rec.get().out, s.out!] });
    }
  }
  rec.set({ at: null });
  const read = rec.get().seen;
  rec.close(
    op === 'where'
      ? <><span className="hl ok">{read} of {ORDERS.length} read</span>, result {result.join(', ')}. <code>Where</code> and <code>Select</code> <b>stream</b>: one item at a time, and <code>Take</code> can stop early.</>
      : <><span className="hl bad">all {read} read</span> for result {result.join(', ')}. <code>OrderBy</code> <b>buffers</b>: nothing comes out until everything has gone in. It is still deferred: nothing ran until the loop asked.</>,
    2,
  );
  return rec.frames;
}
