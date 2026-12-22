import { ArrayStrip, type ArrayCellState, type ArrayCellTone } from '../../components/ArrayStrip';
import { SectionTitle } from '../../components/Panel';

/** A titled row of numbers, or an empty note: the list, buffer or stored result of a scene. */
export function Row({ title, values, state, tone, empty = 'empty' }: {
  title: string;
  values: readonly number[];
  state?: (i: number) => ArrayCellState;
  /** A flat colour: for a lasting role, where a lifting state would crowd the row. */
  tone?: ArrayCellTone['tone'];
  empty?: string;
}) {
  return (
    <div className="lqc-row-block">
      <SectionTitle>{title}</SectionTitle>
      {values.length ? <ArrayStrip values={values} cellState={state} cellTone={tone && (() => tone)} cellMax={46} /> : <span className="empty-note">{empty}</span>}
    </div>
  );
}
