import { useMemo, useState } from 'react';
import { Box, SectionTitle } from '../../components/Panel';
import { SeedField } from '../../components/SeedField';
import { Controls, Hint, Provenance, ProvenanceRow, Segmented, Slider } from '../../components/ui';
import { integer, pctText, plural, power } from '../../core/format';
import { CHOSEN_LENGTH, type Requirements } from './model';
import { type Estimate, humanCount } from './numbers';
import { birthdayHalfway, codeLength, encodeBase62, keyspace, scramble, simulate, type Strategy, yearsToExhaust } from './shortcode';

const STRATEGIES: { value: Strategy; label: string }[] = [
  { value: 'counter', label: 'Counter + base62' },
  { value: 'hash', label: 'Hash + truncate' },
  { value: 'random', label: 'Random + retry' },
];
const EXPLAIN: Record<Strategy, string> = {
  counter: 'A counter hands out 0, 1, 2 and so on, written in base62. No two codes can match. The price: a plain counter is guessable, and the counter itself must be shared by every server.',
  hash: 'Hash the long URL and keep the low digits. The same URL always gets the same code, but two different URLs can land on one code. A 32-bit hash also has only 4.3 billion values, so 7 characters need a wider hash.',
  random: 'Draw a random code and check the table. If it is taken, draw again. No clash survives, but each retry is one more lookup, and retries grow as the table fills.',
};
const DEMO_LENGTH = { min: 2, max: 4 };
const DEMO_LINKS = { min: 50, max: 1000, step: 50 };
const DEMO_SEED = 7;
const SAMPLE_CODES = 6;

function Calculator({ est }: { est: Estimate }) {
  const [length, setLength] = useState(CHOSEN_LENGTH);
  const space = Number(keyspace(length));
  const need = codeLength(est.totalLinks);
  const enough = space >= est.totalLinks;
  const years = yearsToExhaust(length, est.newLinksPerDay);
  return (
    <Box className="sdf-card-static">
      <SectionTitle>How long must the code be?</SectionTitle>
      <Controls>
        <Slider label="Code length" value={length} min={1} max={10} onChange={setLength} format={(v) => `${v} characters`} />
      </Controls>
      <p className="sdf-note">
        {power(length, 62)} = <b>{length <= 8 ? integer(space) : humanCount(space)}</b> codes ({humanCount(space)}).
        Your {humanCount(est.totalLinks)} links fill <b className={enough ? 'sdf-ok' : 'sdf-bad'}>{pctText(est.totalLinks / space, space > est.totalLinks * 1e4 ? 5 : 1)}</b> of it:{' '}
        {enough ? 'enough room.' : 'too short, the codes run out.'}
      </p>
      <p className="sdf-note">At {integer(est.newLinksPerDay)} new links a day this length lasts about <b>{humanCount(years)} years</b>. The shortest that holds your links is <b>{plural(need, 'character')}</b>; {CHOSEN_LENGTH} leaves headroom.</p>
      <p className="sdf-note">Same links, other alphabets: digits only (base 10) need <b>{codeLength(est.totalLinks, 10)}</b>, hex (base 16) <b>{codeLength(est.totalLinks, 16)}</b>, base62 <b>{need}</b>.</p>
    </Box>
  );
}

function Strategies() {
  const [strategy, setStrategy] = useState<Strategy>('hash');
  const [length, setLength] = useState(2);
  const [links, setLinks] = useState(300);
  const [seed, setSeed] = useState(DEMO_SEED);
  const result = useMemo(() => simulate(strategy, { links, length, seed }), [strategy, links, length, seed]);
  const scrambled = useMemo(() => Array.from({ length: SAMPLE_CODES }, (_, i) => encodeBase62(scramble(i, length), length)), [length]);
  const clash = result.clashes[0];

  return (
    <Box className="sdf-card-static">
      <SectionTitle>Three ways to make a code</SectionTitle>
      <Controls>
        <Segmented label="Way" options={STRATEGIES} value={strategy} onChange={setStrategy} />
      </Controls>
      <Controls>
        <Slider label="Code length" value={length} min={DEMO_LENGTH.min} max={DEMO_LENGTH.max} onChange={setLength} format={(v) => `${v} characters`} />
        <Slider label="Links to issue" value={links} min={DEMO_LINKS.min} max={DEMO_LINKS.max} step={DEMO_LINKS.step} onChange={setLinks} format={integer} />
        <SeedField seed={seed} onSeed={setSeed} />
      </Controls>
      <p className="sdf-note">{EXPLAIN[strategy]}</p>
      <div className="sdf-result" role="status">
        <span><b className={result.collisions > 0 && strategy === 'hash' ? 'sdf-bad' : ''}>{integer(result.collisions)}</b> {strategy === 'random' ? 'retries' : strategy === 'hash' ? 'links lost to a clash' : 'clashes'}</span>
        {strategy !== 'counter' && <span>expected about {result.expected.toFixed(1)} (birthday bound)</span>}
        <span>{integer(result.links)} links into {integer(result.space)} codes</span>
      </div>
      <div className="sdf-codes" aria-label="The first codes issued">
        {result.codes.slice(0, SAMPLE_CODES).map((c, i) => <code key={`${i}-${c}`} className="chip">{c}</code>)}
      </div>
      {strategy === 'hash' && clash && (
        <p className="sdf-note">
          First clash: <code>{clash.first.replace('https://', '')}</code> and <code>{clash.second.replace('https://', '')}</code> both hash to <b className="sdf-bad">{clash.code}</b>.
        </p>
      )}
      {strategy === 'hash' && !clash && <p className="sdf-note">No clash with these settings. Shorten the code or add links.</p>}
      {strategy === 'counter' && (
        <p className="sdf-note">Scrambled with a multiplier (still no repeats): {scrambled.map((c) => <code key={c} className="chip">{c}</code>)}</p>
      )}
      <p className="sdf-note">Real {CHOSEN_LENGTH}-character codes would start clashing near {humanCount(birthdayHalfway(Number(keyspace(CHOSEN_LENGTH))))} random links.</p>
      <ProvenanceRow>
        <Provenance kind="simulated" seed={seed}>made-up URLs, a 32-bit hash and a seeded generator, not production code</Provenance>
      </ProvenanceRow>
    </Box>
  );
}

export function DataPanel({ req, est, beat }: { req: Requirements; est: Estimate; beat: number }) {
  return (
    <div className="sdf-stack-col">
      {beat === 0 && (
        <Box className="sdf-card-static">
          <SectionTitle>One table</SectionTitle>
          <ul className="sdf-fields">
            <li className="chip tone-hi">code (primary key)</li>
            <li className="chip">long_url</li>
            <li className="chip">created_at</li>
            {req.expiry && <li className="chip">expires_at</li>}
            {req.aliases && <li className="chip">is_custom</li>}
          </ul>
          <p className="sdf-note">A redirect reads one row by its key. {req.analytics ? 'Clicks go to a separate log, not into this table. ' : ''}Any store that looks up a key quickly would do; the choice matters less than the key.</p>
        </Box>
      )}
      {beat === 1 && <Calculator est={est} />}
      {beat === 2 && <Strategies />}
      <Hint block>
        Tying ids to time instead of a counter is its own topic: Unique ID Generation: UUIDs, Snowflake & ULIDs.
      </Hint>
    </div>
  );
}
