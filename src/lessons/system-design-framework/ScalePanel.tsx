import { Box, SectionTitle } from '../../components/Panel';
import { integer, pct } from '../../core/format';
import { reactions, type Requirements } from './model';
import { CACHE_HIT_RATE, dataSize, type Estimate, NODE_STORAGE_BYTES, SERVER_RPS } from './numbers';

interface Step {
  title: string;
  adds: string;
  costs: string;
  deeper: string;
  numbers: (e: Estimate) => string;
}

const STEPS: Step[] = [
  {
    title: 'Load balancer + more servers',
    adds: 'Any server can answer any request, so capacity grows by adding servers.',
    costs: 'The balancer is one more part that must not fail.',
    deeper: 'Load Balancing',
    numbers: (e) => `${integer(e.peakReadsPerSec)}/s peak ÷ ${integer(SERVER_RPS)}/s per server: ${e.servers} servers (assumed).`,
  },
  {
    title: 'Cache in front of the database',
    adds: 'Hot codes are answered from memory, so most redirects never touch the database.',
    costs: 'A cache can be stale or cold, and it needs an eviction policy.',
    deeper: 'Caching & LRU Eviction',
    numbers: (e) => `${pct(CACHE_HIT_RATE)} hits (assumed) leave ${integer(e.dbReadsPerSecAfterCache)}/s for the database.`,
  },
  {
    title: 'Read replicas',
    adds: 'Copies of the database share the reads, and survive the loss of the primary.',
    costs: 'A copy can lag, so a read may miss the newest write.',
    deeper: 'Replication',
    numbers: () => 'Writes still go to one primary, which is fine at this write rate.',
  },
  {
    title: 'Shard by code',
    adds: 'Each code lives on one shard, so storage and writes spread over many nodes.',
    costs: 'Adding a shard must not reshuffle every code, and a hot code still lands on one shard.',
    deeper: 'Sharding, Consistent Hashing',
    numbers: (e) => `${dataSize(e.storageBytes)} ÷ ${dataSize(NODE_STORAGE_BYTES)} a node: about ${e.shards} shards (assumed). The drawing shows 3.`,
  },
];

export function ScalePanel({ beat, est, req, onSeek }: { beat: number; est: Estimate; req: Requirements; onSeek: (beat: number) => void }) {
  const mine = reactions(req).filter((r) => r.stage === 'scale');
  return (
    <div className="sdf-stack-col">
      <ol className="sdf-steps">
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <button type="button" className={`sdf-step ${i === beat ? 'is-now' : ''} ${i < beat ? 'is-done' : ''}`} onClick={() => onSeek(i)} aria-current={i === beat ? 'step' : undefined}>
              <span className="sdf-step-title">{i + 1}. {s.title}</span>
              <span>{s.adds}</span>
              <span className="sdf-step-cost">Costs: {s.costs}</span>
              <span className="sdf-step-num">{s.numbers(est)}</span>
              <span className="sdf-step-deeper">Deeper: {s.deeper}</span>
            </button>
          </li>
        ))}
      </ol>
      {mine.length > 0 && (
        <Box className="sdf-card-static">
          <SectionTitle>From your requirements</SectionTitle>
          <ul className="sdf-list">{mine.map((r) => <li key={r.text}>{r.text}</li>)}</ul>
        </Box>
      )}
    </div>
  );
}
