import { ArrayStrip, type ArrayCellState, type ArrayRange } from '../../components/ArrayStrip';
import type { Tone } from '../../core/tone';
import type { CellRef, Row, SliceFrame } from './frames';
import { cellOf } from './model';

const ROW_TONE: Record<Row['kind'], Tone | null> = { store: null, view: 'ok', copy: 'bad' };
const MAX_CELL_PX = 56;

/** The column a row's first cell sits in. A view sits over the cells it shows; a store or a copy starts at 0. */
const columnOffset = (row: Row) => (row.kind === 'view' ? row.slice.start : 0);

const sameCell = (a: CellRef, b: CellRef) => a.store === b.store && a.cell === b.cell;

/**
 * One strip per slice, all on the same column grid, so a view's cells sit exactly under the
 * cells of the array they are. Columns a row does not cover are hidden, not removed, which
 * keeps every strip the same width.
 */
export function SliceRows({ frame, columns }: { frame: SliceFrame; columns: number }) {
  return (
    <div className="sv-rows">
      {frame.rows.map((row) => {
        const store = frame.heap.stores[row.slice.store];
        const offset = columnOffset(row);
        const covers = (c: number) => c >= offset && c < offset + row.slice.length;
        const values = Array.from({ length: columns }, (_, c) => (covers(c) ? store.cells[row.slice.start + c - offset] : ''));
        const tone = ROW_TONE[row.kind];
        const windows: ArrayRange[] = frame.rows
          .filter((v) => v.kind === 'view' && v.slice.store === row.slice.store && row.kind === 'store')
          .map((v) => ({ from: v.slice.start, to: v.slice.start + v.slice.length - 1, tone: 'ok' as const }));
        const cellState = (c: number): ArrayCellState =>
          covers(c) && frame.hit && sameCell(cellOf(row.slice, c - offset), frame.hit) ? 'active' : 'idle';
        return (
          <div key={row.name} className={`sv-row is-${row.kind}`}>
            <div className="sv-row-label">
              <code>{row.name}</code>
              <span>{row.note}</span>
            </div>
            <ArrayStrip
              values={values}
              cellState={cellState}
              cellClass={(c) => (covers(c) ? '' : 'sv-ghost')}
              cellTone={(c) => (covers(c) ? tone : null)}
              ranges={windows}
              showIndex={row.kind === 'store'}
              cellMax={MAX_CELL_PX}
              fontSize={13}
            />
          </div>
        );
      })}
    </div>
  );
}
