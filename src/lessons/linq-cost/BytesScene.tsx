import { useState, type ReactNode } from 'react';
import { Bar } from '../../components/Bar';
import { StageFrame } from '../../components/StageFrame';
import { Hint, Legend, Provenance, Segmented } from '../../components/ui';
import { decimal } from '../../core/format';
import { ALLOC_ROWS, INT_BYTES, SIZES, type Size } from './model';

/** One scale for every size, so a fixed cost draws the same bar at 10 and at 1000. */
const MAX_BYTES = Math.max(...ALLOC_ROWS.flatMap((r) => SIZES.map((s) => r.bytes[s])));

export function BytesScene({ picker }: { picker: ReactNode }) {
  const [n, setN] = useState<Size>(100);

  return (
    <StageFrame
      height={460}
      intro={<>Heap bytes for one run over a <code>List&lt;int&gt;</code> of {n} items. The raw data is {decimal(n * INT_BYTES, 0)} bytes.</>}
      introKey={n}
      legend={
        <Legend
          items={[
            { color: 'var(--ok)', label: 'fixed cost, whatever the size' },
            { color: 'var(--orange)', label: 'grows with the number of items' },
          ]}
        />
      }
      controls={[
        <>
          {picker}
          <Segmented label="items" value={n} onChange={setN} options={SIZES.map((s) => ({ value: s, label: String(s) }))} />
        </>,
      ]}
    >
      <div className="lqc stage-pad">
        <ul className="lqc-alloc">
          {ALLOC_ROWS.map((r) => {
            const grows = r.bytes[10] !== r.bytes[1000];
            return (
              <li key={r.id}>
                <code>{r.code}</code>
                <Bar value={r.bytes[n]} max={MAX_BYTES} tone={grows ? 'orange' : 'ok'} trailing={<span className="lqc-bytes">{r.bytes[n].toLocaleString('en-US')} B</span>} />
              </li>
            );
          })}
        </ul>
        <Hint block>
          <code>Where</code> and <code>Select</code> allocate a few small objects however long the list is. <code>ToList()</code> and <code>OrderBy</code> pay for a copy. The hand-written loop without a starting capacity also pays for the arrays it outgrows.
        </Hint>
        <Provenance kind="real">GC.GetAllocatedBytesForCurrentThread, .NET 10.0.15 x64 Release, default LINQ. Size-optimised LINQ (UseSizeOptimizedLinq, e.g. Native AOT, Android, iOS, Blazor WebAssembly) and other versions differ</Provenance>
      </div>
    </StageFrame>
  );
}
