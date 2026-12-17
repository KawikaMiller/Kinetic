
import { createRecorder } from '../../core/recorder';
import type { Frame } from '../../core/types';
import {
  cellOf, copySlice, createHeap, emptyHeap, resize, viewSlice, write, type Heap, type Slice,
} from './model';

/** A strip on screen: the array itself, a view onto an array, or a copy of part of one. */
export type RowKind = 'store' | 'view' | 'copy';

export interface Row {
  /** The C# variable name. */
  name: string;
  /** What it is, in a few words. */
  note: string;
  kind: RowKind;
  slice: Slice;
}

export interface CellRef {
  store: number;
  cell: number;
}

export interface SliceFrame extends Frame {
  /** Line of the scene's code that just ran, or null before the first. */
  line: number | null;
  heap: Heap;
  rows: Row[];
  /** The cell written or read on this step: every row that shows it lights up. */
  hit: CellRef | null;
}

const recorder = () =>
  createRecorder<SliceFrame>({ line: null, heap: emptyHeap(), rows: [], hit: null }, { transient: { hit: null } });

const withRow = (rows: Row[], row: Row) => [...rows.filter((r) => r.name !== row.name), row];

// ── Scene 1: the same three elements, copied and viewed ─────────────────────

export const COPY_VIEW_VALUES = [10, 20, 30, 40, 50, 60, 70, 80];

export const COPY_VIEW_CODE = [
  'int[] arr = { 10, 20, 30, 40, 50, 60, 70, 80 };',
  'int[] copy = arr[2..5];',
  'Span<int> view = arr.AsSpan(2, 3);',
  'view[0] = 99;',
  'copy[0] = 77;',
  'Console.WriteLine(arr[2]);   // 99',
  'Console.WriteLine(copy[0]);  // 77',
];

export function copyViewFrames(): SliceFrame[] {
  const r = recorder();
  r.snap(
    <>
      Two ways to take elements 2, 3 and 4 out of an array. One <span className="hl bad">copies</span> them into a new array, the
      other <span className="hl ok">views</span> the cells that are already there.
    </>,
  );

  const { heap: h0, whole: arr } = createHeap(COPY_VIEW_VALUES);
  const arrRow: Row = { name: 'arr', note: 'the original array', kind: 'store', slice: arr };
  r.snap(
    <>
      <code>arr</code> is one array of 8 ints. That is the first allocation.
    </>,
    undefined,
    { line: 0, heap: h0, rows: [arrRow] },
  );

  const { heap: h1, slice: copy } = copySlice(h0, arr, 2, 3);
  r.snap(
    <>
      <code>arr[2..5]</code> on an array is a <span className="hl bad">copy</span>: a NEW array, 3 elements duplicated. The end of
      a range is exclusive, so 5 is left out.
    </>,
    undefined,
    { line: 1, heap: h1, rows: withRow([arrRow], { name: 'copy', note: 'its own new array', kind: 'copy', slice: copy }) },
  );

  const view = viewSlice(arr, 2, 3);
  const copyRow = r.get().rows[1];
  const viewRow: Row = { name: 'view', note: 'a window on arr, no cells of its own', kind: 'view', slice: view };
  r.snap(
    <>
      <code>AsSpan(2, 3)</code> is a <span className="hl ok">view</span>: just a start (2) and a length (3). No new array, nothing
      copied. Its three cells are <code>arr</code>'s own cells 2, 3 and 4.
    </>,
    undefined,
    { line: 2, rows: [arrRow, copyRow, viewRow] },
  );

  const h2 = write(h1, view, 0, 99);
  r.snap(
    <>
      <code>view[0] = 99</code> writes through the window: it is really <code>arr[2]</code> that changes. Both light up, because
      they are <span className="hl">the same cell</span>. The copy does not move.
    </>,
    undefined,
    { line: 3, heap: h2, hit: cellOf(view, 0) },
  );

  const h3 = write(h2, copy, 0, 77);
  r.snap(
    <>
      <code>copy[0] = 77</code> writes the copy's own cell. <code>arr</code> and <code>view</code> never hear about it: the copy is
      a separate array.
    </>,
    undefined,
    { line: 4, heap: h3, hit: cellOf(copy, 0) },
  );

  r.snap(
    <>
      Reading <code>arr[2]</code> gives <span className="hl">99</span>, the value written through the view.
    </>,
    undefined,
    { line: 5, hit: cellOf(arr, 2) },
  );

  r.snap(
    <>
      Reading <code>copy[0]</code> gives <span className="hl">77</span>. Same starting values, but from here on the two have
      separate lives.
    </>,
    undefined,
    { line: 6, hit: cellOf(copy, 0) },
  );

  r.close(
    <>
      The bill: the copy cost <span className="hl bad">1 new array and 3 elements copied</span>; the view cost{' '}
      <span className="hl ok">nothing</span>. A view is cheap and shares writes; a copy is an independent snapshot.
    </>,
    2,
  );
  return r.frames;
}

// ── Scene 2: a view sees later changes, and does not follow a resized array ─

export const STALE_VALUES = [1, 2, 3, 4, 5, 6];
/** Columns in the stale scene's strips: the array grows from 6 to 8. */
export const STALE_COLUMNS = 8;

export const STALE_CODE = [
  'int[] arr = { 1, 2, 3, 4, 5, 6 };',
  'Span<int> view = arr.AsSpan(1, 3);',
  'int[] snap = view.ToArray();',
  'arr[2] = 99;',
  'Console.WriteLine(view[1]);  // 99',
  'Array.Resize(ref arr, 8);',
  'arr[2] = 0;',
  'Console.WriteLine(view[1]);  // still 99',
];

export function staleFrames(): SliceFrame[] {
  const r = recorder();
  r.snap(
    <>
      A view shows the array's <b>current</b> contents, not the contents from when you made it. That is a feature until it
      surprises you.
    </>,
  );

  const { heap: h0, whole: arr } = createHeap(STALE_VALUES);
  const arrRow: Row = { name: 'arr', note: 'the original array', kind: 'store', slice: arr };
  r.snap(<><code>arr</code> holds 1 to 6.</>, undefined, { line: 0, heap: h0, rows: [arrRow] });

  const view = viewSlice(arr, 1, 3);
  const viewRow: Row = { name: 'view', note: 'window on cells 1 to 3', kind: 'view', slice: view };
  r.snap(
    <>
      <code>view</code> is a <span className="hl ok">window</span> on cells 1, 2 and 3. Nothing is copied.
    </>,
    undefined,
    { line: 1, rows: [arrRow, viewRow] },
  );

  const { heap: h1, slice: snap } = copySlice(h0, view, 0, 3);
  const snapRow: Row = { name: 'snap', note: 'a copy taken now', kind: 'copy', slice: snap };
  r.snap(
    <>
      <code>ToArray()</code> <span className="hl bad">copies</span> the window into a new array: a snapshot of 2, 3, 4.
    </>,
    undefined,
    { line: 2, heap: h1, rows: [arrRow, viewRow, snapRow] },
  );

  const h2 = write(h1, arr, 2, 99);
  r.snap(
    <>
      <code>arr[2] = 99</code>. The view sees it at once, because it is the same cell. The snapshot still says 3.
    </>,
    undefined,
    { line: 3, heap: h2, hit: cellOf(arr, 2) },
  );

  r.snap(
    <>
      <code>view[1]</code> is <span className="hl">99</span>. Nobody touched the view; the array under it changed.
    </>,
    undefined,
    { line: 4, hit: cellOf(view, 1) },
  );

  const { heap: h3, slice: grown } = resize(h2, arr, STALE_COLUMNS);
  const oldRow: Row = { name: 'old array', note: 'no longer named arr, but view still looks at it', kind: 'store', slice: arr };
  r.snap(
    <>
      <code>Array.Resize</code> does not grow the array in place: it allocates a <span className="hl bad">new, longer array</span>,
      copies 6 elements across, and points <code>arr</code> at it. The old array stays alive because <code>view</code> still
      looks at it.
    </>,
    undefined,
    {
      line: 5,
      heap: h3,
      rows: [{ ...arrRow, slice: grown, note: 'the new array' }, oldRow, viewRow, snapRow],
    },
  );

  const h4 = write(h3, grown, 2, 0);
  r.snap(
    <>
      <code>arr[2] = 0</code> writes the <b>new</b> array. The old array and the view do not change.
    </>,
    undefined,
    { line: 6, heap: h4, hit: cellOf(grown, 2) },
  );

  r.snap(
    <>
      <code>view[1]</code> is still <span className="hl">99</span>. The view is a window on the old array, so it no longer
      follows <code>arr</code>. After a resize, take a fresh slice.
    </>,
    undefined,
    { line: 7, hit: cellOf(view, 1) },
  );

  r.close(
    <>
      Two things to remember: a view <span className="hl ok">follows writes</span> to its array, and it does{' '}
      <span className="hl bad">not</span> follow an array that was replaced. A copy does neither.
    </>,
    2,
  );
  return r.frames;
}

