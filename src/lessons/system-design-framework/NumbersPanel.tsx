import { Box, SectionTitle } from '../../components/Panel';
import { Controls, Hint, Provenance, ProvenanceRow, Slider } from '../../components/ui';
import { integer } from '../../core/format';
import { type Estimate, estimateRows, humanCount, PEAK_FACTOR, RECORD_BYTES, SERVER_RPS } from './numbers';

export const LINKS_PER_DAY = [1_000_000, 10_000_000, 50_000_000, 100_000_000, 500_000_000];

export interface NumbersChoice {
  linksIndex: number;
  readsPerWrite: number;
  years: number;
}

export function NumbersPanel({ choice, est, onChange }: { choice: NumbersChoice; est: Estimate; onChange: (patch: Partial<NumbersChoice>) => void }) {
  const rows = estimateRows(est);
  return (
    <Box className="sdf-card-static">
      <SectionTitle>Estimate it on the back of an envelope</SectionTitle>
      <Controls>
        <Slider label="New links per day" value={choice.linksIndex} min={0} max={LINKS_PER_DAY.length - 1} onChange={(linksIndex) => onChange({ linksIndex })} format={(i) => humanCount(LINKS_PER_DAY[i])} />
        <Slider label="Redirects per link" value={choice.readsPerWrite} min={1} max={200} onChange={(readsPerWrite) => onChange({ readsPerWrite })} format={(v) => `${v}`} />
        <Slider label="Years kept" value={choice.years} min={1} max={10} onChange={(years) => onChange({ years })} format={(v) => `${v}`} />
      </Controls>
      <ol className="sdf-rows">
        {rows.map((r) => (
          <li key={r.id} className="sdf-row">
            <span className="sdf-row-label">{r.label}</span>
            <span className="sdf-row-result">{r.result}</span>
            <span className="sdf-row-formula">{r.formula}</span>
          </li>
        ))}
      </ol>
      <ProvenanceRow>
        <Provenance kind="illustrative">
          assumed: {PEAK_FACTOR}× peak, {RECORD_BYTES} B a link, {integer(SERVER_RPS)} requests/s a server, not measured
        </Provenance>
      </ProvenanceRow>
      <Hint block>The cache row is an upper bound: a link read many times needs one entry, not one per read.</Hint>
    </Box>
  );
}
