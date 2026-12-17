import { createRecorder } from '../../core/recorder';
import { bytes } from '../../core/format';
import type { Frame } from '../../core/types';

// ── Stack-only Span ─────────────────────────────────────────────────────────

export type BoxTone = 'ok' | 'bad' | 'muted';

export interface MemBox {
  name: string;
  /** Fields or locals inside the box. */
  fields: { text: string; tone: BoxTone }[];
}

export interface Attempt {
  title: string;
  code: string[];
  stack: MemBox[];
  heap: MemBox[];
  verdict: 'allowed' | 'refused';
}

export const ATTEMPTS: Attempt[] = [
  {
    title: 'A local variable',
    code: ['void Sum(int[] arr)', '{', '    Span<int> s = arr.AsSpan(1, 3);', '    // use s here', '}'],
    stack: [{ name: 'Sum() frame', fields: [{ text: 's: Span<int>  (start 1, length 3)', tone: 'ok' }] }],
    heap: [{ name: 'int[] arr', fields: [] }],
    verdict: 'allowed',
  },
  {
    title: 'A field of a class',
    code: ['class Holder', '{', '    public Span<int> s;', '}'],
    stack: [{ name: 'Make() frame', fields: [{ text: 'h: reference to Holder', tone: 'muted' }] }],
    heap: [{ name: 'Holder object', fields: [{ text: 's: Span<int>', tone: 'bad' }] }],
    verdict: 'refused',
  },
  {
    title: 'Across an await',
    code: [
      'async Task F(int[] a)',
      '{',
      '    Span<int> s = a.AsSpan();',
      '    await Task.Delay(10);',
      '    Use(s);',
      '}',
    ],
    stack: [],
    heap: [{ name: 'F() state machine', fields: [{ text: 's: Span<int>  (kept for later)', tone: 'bad' }] }],
    verdict: 'refused',
  },
  {
    title: 'Memory<T> instead',
    code: ['class Holder', '{', '    public Memory<int> m;', '}', '// later: m.Span[0] = 5;'],
    stack: [{ name: 'Use() frame', fields: [{ text: 'm.Span: Span<int>  (for a moment)', tone: 'ok' }] }],
    heap: [
      { name: 'Holder object', fields: [{ text: 'm: Memory<int>', tone: 'ok' }] },
      { name: 'int[] arr', fields: [] },
    ],
    verdict: 'allowed',
  },
];

export interface StackFrame extends Frame {
  /** Which attempt is on screen. */
  attempt: number;
  /** Lines of that attempt's code that are lit. */
  lines: readonly number[];
  /** Whether the verdict is shown yet. */
  judged: boolean;
}

export function stackFrames(): StackFrame[] {
  const r = createRecorder<StackFrame>({ attempt: 0, lines: [], judged: false });
  r.snap(
    <>
      A <code>Span&lt;T&gt;</code> is a <b>ref struct</b>: the compiler only lets it live on the stack. Four attempts to keep one
      somewhere else; the compiler judges each.
    </>,
  );
  r.snap(
    <>
      A local variable lives in the method's stack frame, and the span dies with it. <span className="hl ok">Allowed</span>. The
      array it looks at lives on the heap and is untouched.
    </>,
    undefined,
    { attempt: 0, lines: [2], judged: true },
  );
  r.snap(
    <>
      A class instance lives on the heap and can outlive the method that made it. A span can point into stack memory (
      <code>stackalloc</code>), so one in a heap object could outlive what it points at. The compiler{' '}
      <span className="hl bad">refuses</span> the field: a compile error, not a crash at run time.
    </>,
    undefined,
    { attempt: 1, lines: [2], judged: true },
  );
  r.snap(
    <>
      The compiler turns an <code>async</code> method into an object on the heap so it can pause at <code>await</code>. A span kept
      across the pause would have to live in that object, so the compiler <span className="hl bad">refuses</span> it.
    </>,
    undefined,
    { attempt: 2, lines: [2, 3, 4], judged: true },
  );
  r.snap(
    <>
      <code>Memory&lt;T&gt;</code> is the heap-safe twin: an ordinary struct that can be a field or cross an <code>await</code>.
      When you need to read or write, ask it for <code>.Span</code>, a short-lived span.{' '}
      <span className="hl ok">Allowed</span>.
    </>,
    undefined,
    { attempt: 3, lines: [2, 4], judged: true },
  );
  r.close(
    <>
      Rule of thumb: <b>Span</b> for work inside one method, <b>Memory</b> when the window has to be stored or awaited. The
      limit is what makes a span cheap and safe: it can never outlive its stack frame.
    </>,
    2,
  );
  return r.frames;
}

// ── A tiny view keeps a huge array alive ────────────────────────────────────

export const BIG_ELEMENTS = 1_000_000;
export const BIG_BYTES = BIG_ELEMENTS * 4;
export const WINDOW_ELEMENTS = 3;

export const RETENTION_CODE = [
  'Memory<int> Head()',
  '{',
  '    int[] big = new int[1_000_000];   // about 4 MB',
  '    return big.AsMemory(0, 3);        // hand back 3 of them',
  '}',
  'Memory<int> tiny = Head();',
  '// GC runs: big is out of scope, yet still reachable through tiny',
  'int[] small = tiny.ToArray();   // copy just 3 elements',
  'tiny = default;                 // let go of the window',
  '// GC runs: nothing reaches big any more',
];

/** What the big array is up to. */
export type BigState = 'none' | 'live' | 'held' | 'garbage' | 'freed';

export interface RetentionFrame extends Frame {
  line: number | null;
  big: BigState;
  /** The window onto it exists. */
  window: boolean;
  /** The 3-element copy exists. */
  small: boolean;
}

export function retentionFrames(): RetentionFrame[] {
  const r = createRecorder<RetentionFrame>({ line: null, big: 'none', window: false, small: false });
  const size = bytes(BIG_BYTES, { base: 1000, dp: 0 });
  r.snap(
    <>
      A view is a pointer into the array, and the garbage collector follows pointers. So a tiny view can keep a huge array
      alive. The sizes here are illustrative and no real collector runs.
    </>,
  );
  r.snap(<><code>big</code> is allocated: a million ints, about <span className="hl bad">{size}</span>.</>, undefined, { line: 2, big: 'live' });
  r.snap(
    <>
      <code>AsMemory(0, 3)</code> makes a <span className="hl ok">window</span> on the first 3 elements. Cheap: no copy.
    </>,
    undefined,
    { line: 3, window: true },
  );
  r.snap(
    <>
      <code>Head</code> returns. Its local <code>big</code> is gone, but the 3-element window points inside the array.
    </>,
    undefined,
    { line: 5 },
  );
  r.snap(
    <>
      A collection happens. The array is still reachable through <code>tiny</code>, so all <span className="hl bad">{size}</span> stay
      allocated to protect 12 bytes of interest.
    </>,
    undefined,
    { line: 6, big: 'held' },
  );
  r.snap(
    <>
      The fix is a copy: <code>ToArray()</code> duplicates just the 3 elements into a small array of their own.
    </>,
    undefined,
    { line: 7, small: true },
  );
  r.snap(
    <>
      <code>tiny = default</code> drops the window. Nothing points into <code>big</code> now.
    </>,
    undefined,
    { line: 8, window: false, big: 'garbage' },
  );
  r.snap(
    <>
      The next collection can free all <span className="hl ok">{size}</span>. Go has the same trap: a sub-slice such as{' '}
      <code>big[0:3]</code> keeps the whole backing array alive until you copy it, for example with <code>slices.Clone</code>.
    </>,
    undefined,
    { line: 9, big: 'freed' },
  );
  r.close(
    <>
      A small view of a big array is cheap to make, but while it is alive it holds the whole array. For long-lived data, copy the
      part you need.
    </>,
    2,
  );
  return r.frames;
}
