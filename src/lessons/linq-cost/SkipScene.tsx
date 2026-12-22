import { useState, type ReactNode } from 'react';
import { ArrayStrip } from '../../components/ArrayStrip';
import { SectionTitle } from '../../components/Panel';
import { StageFrame } from '../../components/StageFrame';
import { ChipButton, Hint, Legend, Provenance, Segmented, Stat, Stats } from '../../components/ui';
import { SKIP_ITEMS, SKIP_OPS, skipOp, type SkipOpId, type SourceKind } from './model';

export function SkipScene({ picker }: { picker: ReactNode }) {
  const [kind, setKind] = useState<SourceKind>('list');
  const [id, setId] = useState<SkipOpId>('any');
  const op = skipOp(id);
  const { ran, produced } = op.measured[kind];
  const lambda = op.lambda === 'key' ? 'key selector' : 'selector';
  const src = kind === 'list' ? 'list' : 'Items()';

  return (
    <StageFrame
      height={420}
      intro={<><code>{src}.{op.call}</code>: {op.note}</>}
      introKey={`${kind}-${id}`}
      stats={
        <Stats>
          <Stat label={`${lambda} calls`} value={ran.length} color={ran.length < SKIP_ITEMS.length ? 'var(--ok)' : 'var(--bad)'} />
          <Stat label="items produced" value={kind === 'list' ? 'indexed' : produced.length} />
        </Stats>
      }
      legend={
        <Legend
          items={[
            { color: 'var(--info)', label: 'iterator had to produce it' },
            { color: 'var(--violet)', label: `lambda ran on it` },
            { color: 'var(--dim)', label: 'not touched' },
          ]}
        />
      }
      controls={[
        <>
          {picker}
          <Segmented label="source" value={kind} onChange={setKind} options={[{ value: 'list', label: 'List<int>' }, { value: 'iterator', label: 'iterator method' }]} />
        </>,
      ]}
    >
      <div className="lqc stage-pad">
        <div className="lqc-chips" role="group" aria-label="LINQ call">
          {SKIP_OPS.map((o) => (
            <ChipButton key={o.id} on={o.id === id} onClick={() => setId(o.id)}>
              {o.call}
            </ChipButton>
          ))}
        </div>
        {kind === 'iterator' && (
          <div className="lqc-row-block">
            <SectionTitle>Items() had to produce</SectionTitle>
            <ArrayStrip values={SKIP_ITEMS} cellMax={46} cellState={(i) => (produced.includes(i) ? 'idle' : 'dim')} cellTone={(i) => (produced.includes(i) ? 'info' : null)} />
          </div>
        )}
        <div className="lqc-row-block">
          <SectionTitle>{lambda} ran on</SectionTitle>
          <ArrayStrip values={SKIP_ITEMS} cellMax={46} cellState={(i) => (ran.includes(i) ? 'idle' : 'dim')} cellTone={(i) => (ran.includes(i) ? 'violet' : null)} />
        </div>
        <Hint block>
          <code>Ten</code> is <code>x =&gt; x * 10</code> and <code>Key</code> is the same function used as a sort key. These shortcuts are implementation details of .NET 10, not promises: don&apos;t put side effects in a LINQ lambda and count on how often it runs.
        </Hint>
        <Provenance kind="real">logged on .NET 10.0.15, default LINQ. Size-optimised LINQ (UseSizeOptimizedLinq, e.g. Native AOT, Android, iOS, Blazor WebAssembly) and other versions differ</Provenance>
      </div>
    </StageFrame>
  );
}
