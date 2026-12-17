// The 21 frames of the walk-through: a caption on every one, and which parts of the
// diagram are on screen (`growth`), lit now (`lit`) or failing (`fail`).
import type { ReactNode } from 'react';
import { integer, joinList, pct, power } from '../../core/format';
import type { Frame } from '../../core/types';
import { CHOSEN_LENGTH, type Growth, type NodeId, type RedirectStatus, type Requirements, availabilityText, suggestedRedirect } from './model';
import {
  CACHE_HIT_RATE, CACHE_MACHINE_BYTES, dataSize, downtimeMinutesPerYear, downtimeText, type Estimate, HOT_SHARE, humanCount, PEAK_FACTOR,
  SERVER_RPS,
} from './numbers';
import { birthdayHalfway, codeLength, keyspace, yearsToExhaust } from './shortcode';

export interface SdFrame extends Frame {
  /** Index into STAGES. */
  stage: number;
  /** Position inside the stage, 0-based. */
  beat: number;
  growth: Growth;
  lit: NodeId[];
  fail?: { node: NodeId; note: string };
  say: ReactNode;
}

export interface Plan {
  req: Requirements;
  est: Estimate;
  redirect: RedirectStatus;
}

/** "custom aliases, expiry and 99.9% availability": the choices as a phrase. */
export function choicesPhrase(req: Requirements): string {
  const picked = [req.aliases && 'custom aliases', req.expiry && 'expiry', req.analytics && 'click analytics'].filter((x): x is string => !!x);
  return joinList([...picked, `${req.availability}% availability`]);
}

const code = (text: string) => <code>{text}</code>;

export function buildFrames({ req, est, redirect }: Plan): SdFrame[] {
  const need = codeLength(est.totalLinks);
  const space = Number(keyspace(CHOSEN_LENGTH));
  const years = yearsToExhaust(CHOSEN_LENGTH, est.newLinksPerDay);
  const cacheFits = est.cacheBytes <= CACHE_MACHINE_BYTES;
  const suggested = suggestedRedirect(req);

  return [
    // 1 Requirements
    {
      stage: 0, beat: 0, growth: 'blackbox', lit: ['client', 'api'],
      say: <>Before drawing anything, ask. The service has two jobs: <span className="hl">create a short link</span> and <span className="hl">redirect</span> a visit to the long URL. Everything else is a question to settle first.</>,
    },
    {
      stage: 0, beat: 1, growth: 'blackbox', lit: ['api'],
      say: <>Then the qualities. Your picks: {choicesPhrase(req)}. {availabilityText(req.availability)}. Each pick changes a later stage, so change them and watch.</>,
    },
    // 2 Numbers
    {
      stage: 1, beat: 0, growth: 'blackbox', lit: ['client', 'api'],
      say: <>Writes: {integer(est.newLinksPerDay)} a day ÷ 86,400 s is about <span className="hl">{integer(est.writesPerSec)}/s</span>. Reads are {est.readsPerWrite}× that: <span className="hl info">{integer(est.readsPerSec)}/s</span>. These are assumptions, not measurements.</>,
    },
    {
      stage: 1, beat: 1, growth: 'blackbox', lit: ['api'],
      say: <>Size for the peak, not the average. At an assumed {PEAK_FACTOR}× the redirects reach <span className="hl">{integer(est.peakReadsPerSec)}/s</span>, which is {est.servers} application {est.servers === 1 ? 'server' : 'servers'} at {integer(SERVER_RPS)}/s each (also assumed).</>,
    },
    {
      stage: 1, beat: 2, growth: 'blackbox', lit: ['api'],
      say: <>Storage: {humanCount(est.totalLinks)} links × 500 B is <span className="hl">{dataSize(est.storageBytes)}</span>. Caching the hot {pct(HOT_SHARE)} of a day's reads takes {dataSize(est.cacheBytes)}, {cacheFits ? 'which one cache machine can hold' : 'more than one cache machine holds'}.</>,
    },
    // 3 API
    {
      stage: 2, beat: 0, growth: 'api', lit: ['client', 'api'],
      say: <>Create: {code('POST /links')} carries the long URL and answers <span className="hl ok">201</span> with the new code.{req.aliases ? ' A custom alias that is taken answers 409.' : ''}{req.expiry ? ' It also takes an expiry time.' : ''}</>,
    },
    {
      stage: 2, beat: 1, growth: 'api', lit: ['client', 'api'],
      say: <>Redirect: {code('GET /{code}')} looks the code up and answers with a redirect and a Location header. An unknown code is a 404{req.expiry ? ', an expired one a 410' : ''}.</>,
    },
    {
      stage: 2, beat: 2, growth: 'api', lit: ['client', 'api'],
      say: <>301 or 302? A <span className="hl ok">301</span> is permanent, so browsers remember it and skip us next time. A <span className="hl info">302</span> is temporary, so every click comes back to count. {req.analytics ? 'You asked for analytics, so 302 fits.' : 'Without analytics, 301 saves load.'} {redirect === suggested ? `You picked ${redirect}.` : `You picked ${redirect}, which works against your requirements.`}</>,
    },
    // 4 Data and the short code
    {
      stage: 3, beat: 0, growth: 'data', lit: ['api', 'db'],
      say: <>Data: one table, code → long URL{req.expiry ? ' plus an expiry time' : ''}. A redirect is one primary-key lookup, and the generator hands out fresh codes.</>,
    },
    {
      stage: 3, beat: 1, growth: 'data', lit: ['gen'],
      say: <>How long a code? {humanCount(est.totalLinks)} links need <span className="hl">{need} characters</span> in base62. We pick {CHOSEN_LENGTH}: {power(CHOSEN_LENGTH, 62)} is about {humanCount(space)} codes, with room to spare.</>,
    },
    {
      stage: 3, beat: 2, growth: 'data', lit: ['gen', 'db'],
      say: <>Three ways to make a code: <span className="hl ok">counter + base62</span> never clashes, <span className="hl bad">hash + truncate</span> can give two links one code, <span className="hl info">random + retry</span> checks the table and tries again. Run the demo.</>,
    },
    // 5 Scale
    {
      stage: 4, beat: 0, growth: 'lb', lit: ['lb', 'api'],
      say: <>{est.servers} stateless API {est.servers === 1 ? 'server' : 'servers'} behind a <span className="hl">load balancer</span>: any one can answer any request. Deeper: the Load Balancing lesson.</>,
    },
    {
      stage: 4, beat: 1, growth: 'cache', lit: ['cache'],
      say: <>A <span className="hl">cache</span> in front of the database. At an assumed {pct(CACHE_HIT_RATE)} hit rate the database sees {integer(est.dbReadsPerSecAfterCache)}/s instead of {integer(est.peakReadsPerSec)}/s. Deeper: Caching & LRU Eviction.</>,
    },
    {
      stage: 4, beat: 2, growth: 'replicas', lit: ['replicas'],
      say: <>Read <span className="hl">replicas</span> copy the database and share the reads. A copy can lag a moment, which a link that rarely changes tolerates. Deeper: the Replication lesson.</>,
    },
    {
      stage: 4, beat: 3, growth: 'shards', lit: ['shards'],
      say: <>{dataSize(est.storageBytes)} outgrows one database node, so <span className="hl violet">shard</span> by code: each code lives on one shard. The drawing shows 3; the numbers say about {est.shards}. Deeper: Sharding and Consistent Hashing.</>,
    },
    // 6 Trade-offs and failure modes
    {
      stage: 5, beat: 0, growth: 'shards', lit: [], fail: { node: 'cache', note: 'hot key' },
      say: <><span className="hl bad">Hot key</span>: one viral link sends all its traffic to one cache node and one shard. Say it out loud: copy hot entries to several nodes, or keep a small cache inside each API server.</>,
    },
    {
      stage: 5, beat: 1, growth: 'shards', lit: [], fail: { node: 'db', note: 'stampede' },
      say: <><span className="hl bad">Cache stampede</span>: a popular entry expires and thousands of requests miss at once, all hitting the database. Say: spread expiry times, let one request refill while the rest wait, serve the old value briefly.</>,
    },
    {
      stage: 5, beat: 2, growth: 'shards', lit: [], fail: { node: 'client', note: 'spam bots' },
      say: <><span className="hl bad">Abuse</span>: spam and phishing links, and bots creating links in bulk. Say: rate limit each client (the Rate Limiting lesson), check new URLs against a blocklist, let people report links.</>,
    },
    {
      stage: 5, beat: 3, growth: 'shards', lit: [], fail: { node: 'gen', note: 'codes run out' },
      say: <><span className="hl bad">Key exhaustion</span>: at {integer(est.writesPerSec)} new links a second, {CHOSEN_LENGTH} characters last about {humanCount(years)} years. The sharper risk is clashes: random codes are likely to repeat from about {humanCount(birthdayHalfway(space))} links on, so the retry path has to be cheap.</>,
    },
    {
      stage: 5, beat: 4, growth: 'shards', lit: [], fail: { node: 'region', note: 'one region' },
      say: <><span className="hl bad">Region outage</span>: all of it sits in one region. {req.availability === 99.99 ? `Your 99.99% target leaves about ${downtimeText(downtimeMinutesPerYear(99.99))} a year, so a standby region belongs in the design.` : 'At 99.9% a short outage can be acceptable if you say so and have a recovery plan.'}</>,
    },
    {
      stage: 5, beat: 5, growth: 'shards', lit: [],
      say: <>Say the order out loud: <span className="hl ok">requirements, numbers, API, data, scale, trade-offs</span>. Tick the list below as you rehearse it, and copy it to keep.</>,
    },
  ];
}

/** Index of the first frame of a stage. */
export const stageStart = (frames: readonly SdFrame[], stage: number): number => Math.max(0, frames.findIndex((f) => f.stage === stage));
