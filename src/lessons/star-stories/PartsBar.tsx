import { Bar } from '../../components/Bar';
import { PARTS, sharePercent, type Counts } from './model';

/** One stacked bar of a story's words by part, on a scale of `max` words. */
export function PartsBar({ counts, max, label }: { counts: Counts; max: number; label: string }) {
  return (
    <Bar
      className="star-bar"
      height={12}
      max={Math.max(1, max)}
      segments={PARTS.map((p) => ({ value: counts[p.id], tone: p.tone }))}
      ariaLabel={`${label}: ${PARTS.map((p) => `${p.name} ${sharePercent(counts, p.id)}%`).join(', ')}`}
    />
  );
}
