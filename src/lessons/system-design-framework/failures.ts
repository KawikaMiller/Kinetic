// Stage 6 content: what breaks, what to say out loud, and where Kinetic goes deeper.
import { downtimeMinutesPerYear, downtimeText } from './numbers';
import type { Availability } from './model';

export interface Failure {
  id: string;
  title: string;
  breaks: string;
  say: string;
  /** Titles of the Kinetic lessons that go deeper. */
  deeper: string[];
}

export function failures(availability: Availability): Failure[] {
  return [
    {
      id: 'hot-key',
      title: 'Hot key',
      breaks: 'One viral code is read far more than the rest, so every read lands on the same cache node and the same shard.',
      say: 'I would copy the hottest entries to several cache nodes, or keep a small cache inside each API server.',
      deeper: ['Hot Keys & Data Skew', 'Consistent Hashing'],
    },
    {
      id: 'stampede',
      title: 'Cache stampede',
      breaks: 'A popular entry expires and many requests miss together, so the database takes a spike it was not sized for.',
      say: 'I would spread expiry times with some jitter, let one request refill the entry while the rest wait, and serve the old value for a moment.',
      deeper: ['Cache Stampede & Thundering Herd', 'Caching & LRU Eviction'],
    },
    {
      id: 'abuse',
      title: 'Abuse and spam',
      breaks: 'Bots create links in bulk, or links point at phishing pages, and the service becomes a free redirect for attackers.',
      say: 'I would rate limit creation per client, check new URLs against a blocklist, and let people report a link so it can be disabled.',
      deeper: ['Rate Limiting'],
    },
    {
      id: 'exhaustion',
      title: 'Key exhaustion',
      breaks: 'Codes run out, or random codes clash more and more often as the table fills.',
      say: 'At our write rate 7 characters last a very long time, so I would watch the retry rate instead, and make sure the counter cannot reissue a number after a failover.',
      deeper: ['Unique ID Generation: UUIDs, Snowflake & ULIDs', 'Sharding'],
    },
    {
      id: 'region',
      title: 'Single-region outage',
      breaks: 'Everything sits in one region, so one regional failure takes the whole service down.',
      say: availability === 99.99
        ? `The target allows about ${downtimeText(downtimeMinutesPerYear(99.99))} a year, so I would add a standby region and rehearse the failover.`
        : `The target allows about ${downtimeText(downtimeMinutesPerYear(99.9))} a year, so I would accept one region if backups and a recovery plan are written down, and say so.`,
      deeper: ['Multi-Region Design', 'Replication'],
    },
  ];
}
