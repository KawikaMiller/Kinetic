// The lesson's state and rules: the six stages, the requirement choices and what each one
// changes later. Pure data and functions, no React.
import { downtimeMinutesPerYear, downtimeText, LINK_LIFETIME_YEARS } from './numbers';

export type StageId = 'requirements' | 'numbers' | 'api' | 'data' | 'scale' | 'tradeoffs';

export const STAGES: { id: StageId; label: string; name: string }[] = [
  { id: 'requirements', label: '1 Requirements', name: 'Requirements' },
  { id: 'numbers', label: '2 Numbers', name: 'Numbers' },
  { id: 'api', label: '3 API', name: 'API' },
  { id: 'data', label: '4 Data', name: 'Data and short code' },
  { id: 'scale', label: '5 Scale', name: 'Scale' },
  { id: 'tradeoffs', label: '6 Trade-offs', name: 'Trade-offs and failures' },
];

export type Availability = 99.9 | 99.99;

export interface Requirements {
  /** Users may pick their own short code. */
  aliases: boolean;
  /** Links stop working after a while. */
  expiry: boolean;
  /** Clicks are counted. */
  analytics: boolean;
  availability: Availability;
}

export const DEFAULT_REQUIREMENTS: Requirements = { aliases: false, expiry: true, analytics: false, availability: 99.9 };

/** Codes we issue: 7 characters, 62⁷ of them. The lesson's choice, checked against the need on screen. */
export const CHOSEN_LENGTH = 7;

export type RedirectStatus = 301 | 302;

/** The redirect that fits the requirements: every click must reach the server only when it is counted. */
export const suggestedRedirect = (req: Requirements): RedirectStatus => (req.analytics ? 302 : 301);

/** Requests the server sees out of `clicks` visits by one person, if the browser keeps a 301 for the rest (a simplification). */
export const requestsSeen = (status: RedirectStatus, clicks: number): number => (status === 301 ? Math.min(1, clicks) : clicks);

export const availabilityText = (a: Availability): string => `${a}% allows about ${downtimeText(downtimeMinutesPerYear(a))} of downtime a year`;

export interface Reaction {
  stage: StageId;
  text: string;
}

/** What the current requirement choices change in the later stages, in stage order. */
export function reactions(req: Requirements): Reaction[] {
  const out: Reaction[] = [];
  if (req.expiry) {
    out.push({ stage: 'numbers', text: `Links live at most ${LINK_LIFETIME_YEARS} years (assumed), so storage covers ${LINK_LIFETIME_YEARS} years at most.` });
  }
  if (req.analytics) {
    out.push({ stage: 'numbers', text: 'Every click becomes an event, so a click log joins the storage table.' });
  }
  if (req.aliases) out.push({ stage: 'api', text: 'POST /links takes an optional alias, and a taken alias answers 409 Conflict.' });
  if (req.expiry) out.push({ stage: 'api', text: 'POST /links takes an expiry time, and an expired code answers 410 Gone.' });
  if (req.analytics) out.push({ stage: 'api', text: 'A 302 redirect sends every click through the server, so it can be counted.' });
  if (req.aliases) out.push({ stage: 'data', text: 'Aliases and generated codes share one table, so the generator must skip codes that are taken.' });
  if (req.expiry) out.push({ stage: 'data', text: 'An expires_at column, and a cleanup job to remove old rows.' });
  if (req.analytics) out.push({ stage: 'data', text: 'Clicks go to a separate append-only log, not into the links table.' });
  if (req.analytics) out.push({ stage: 'scale', text: 'Clicks are queued and counted later, so a redirect never waits on analytics.' });
  out.push({
    stage: 'scale',
    text: req.availability === 99.99
      ? 'Replicas in more than one zone: the tight target leaves no room for one machine room going dark.'
      : 'Replicas help reads, and one region is acceptable if the recovery plan is written down.',
  });
  if (req.aliases) out.push({ stage: 'tradeoffs', text: 'Chosen aliases invite squatting and look-alike names: add a reserved-word list.' });
  if (req.expiry) out.push({ stage: 'tradeoffs', text: 'Decide whether an expired code may be reused: reuse can send old links to a stranger.' });
  out.push({
    stage: 'tradeoffs',
    text: req.availability === 99.99
      ? 'A whole-region outage breaks the target, so a second region is part of the answer.'
      : 'A short regional outage can be acceptable at this target, if you say so out loud.',
  });
  return out;
}

/** Names of the diagram's parts. `region` is the dashed outline around everything. */
export type NodeId = 'client' | 'lb' | 'api' | 'cache' | 'gen' | 'db' | 'replicas' | 'shards' | 'region';

/** How much of the architecture is on screen, in the order it is added. */
export const GROWTH = ['blackbox', 'api', 'data', 'lb', 'cache', 'replicas', 'shards'] as const;
export type Growth = (typeof GROWTH)[number];
export const hasGrown = (growth: Growth, to: Growth): boolean => GROWTH.indexOf(growth) >= GROWTH.indexOf(to);

/** The checklist the learner keeps: one line per stage, as a question to ask. */
export const CHECKLIST: { stage: StageId; ask: string }[] = [
  { stage: 'requirements', ask: 'What must it do, and how well? Functional needs, availability, latency, durability.' },
  { stage: 'numbers', ask: 'Writes and reads per second, peak, storage, bandwidth, cache. Say the assumptions out loud.' },
  { stage: 'api', ask: 'The two or three calls, their status codes, and the choices that change behaviour.' },
  { stage: 'data', ask: 'The store, the key, how big the ID must be and how it is generated.' },
  { stage: 'scale', ask: 'Add a load balancer, cache, replicas and shards one at a time, each for a reason in the numbers.' },
  { stage: 'tradeoffs', ask: 'What breaks, what you would say about it, and what you chose not to build.' },
];

export function checklistText(done: ReadonlySet<StageId>): string {
  const name = (id: StageId) => STAGES.find((s) => s.id === id)!.name;
  return ['System design interview, in order:', ...CHECKLIST.map((c, i) => `[${done.has(c.stage) ? 'x' : ' '}] ${i + 1}. ${name(c.stage)}: ${c.ask}`)].join('\n');
}
