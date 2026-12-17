// Stage 2 arithmetic: every figure here is an illustrative assumption, not a measurement.
// Pure functions, no React, so the tests can check the hand arithmetic.
import { bytes, integer, sig } from '../../core/format';

export const SECONDS_PER_DAY = 86_400;
export const DAYS_PER_YEAR = 365;
export const HOURS_PER_YEAR = 8_766; // 365.25 days
/** Peak traffic as a multiple of the average: a placeholder to replace with a measured ratio. */
export const PEAK_FACTOR = 3;
/** One stored link: code, long URL, timestamps and bookkeeping. */
export const RECORD_BYTES = 500;
/** One redirect response: status line, headers and the Location value. */
export const REDIRECT_BYTES = 500;
/** One analytics click event: link id, time and a coarse client summary. */
export const CLICK_EVENT_BYTES = 50;
/** The share of daily reads kept in the cache (the "80/20" rule of thumb). */
export const HOT_SHARE = 0.2;
/** With expiry on, assume links live at most this long, so old rows are reclaimed. */
export const LINK_LIFETIME_YEARS = 2;
/** Requests per second one application server can carry (assumed). */
export const SERVER_RPS = 5_000;
/** The share of reads the cache answers in front of the database (assumed). */
export const CACHE_HIT_RATE = 0.9;
/** Data one database node holds comfortably (assumed): decides how many shards. */
export const NODE_STORAGE_BYTES = 2e12;
/** Memory a single cache machine offers (assumed). */
export const CACHE_MACHINE_BYTES = 64e9;

export interface EstimateInput {
  newLinksPerDay: number;
  /** Redirects per created link. */
  readsPerWrite: number;
  years: number;
  /** Count every click, as a log of events. */
  analytics: boolean;
  /** Links stop working after a while, so old rows can go. */
  expiry: boolean;
}

export interface Estimate extends EstimateInput {
  writesPerSec: number;
  readsPerDay: number;
  readsPerSec: number;
  peakReadsPerSec: number;
  /** Years of links still stored: the horizon, or the link lifetime when links expire. */
  storedYears: number;
  totalLinks: number;
  storageBytes: number;
  /** Outbound redirect traffic at peak. */
  peakBytesPerSec: number;
  cacheBytes: number;
  /** Click log size, 0 without analytics. */
  clickLogBytes: number;
  servers: number;
  dbReadsPerSecAfterCache: number;
  shards: number;
}

export function estimate(input: EstimateInput): Estimate {
  const { newLinksPerDay, readsPerWrite, years, analytics, expiry } = input;
  const writesPerSec = newLinksPerDay / SECONDS_PER_DAY;
  const readsPerDay = newLinksPerDay * readsPerWrite;
  const readsPerSec = writesPerSec * readsPerWrite;
  const peakReadsPerSec = readsPerSec * PEAK_FACTOR;
  const storedYears = expiry ? Math.min(years, LINK_LIFETIME_YEARS) : years;
  const totalLinks = newLinksPerDay * DAYS_PER_YEAR * storedYears;
  const storageBytes = totalLinks * RECORD_BYTES;
  return {
    ...input,
    writesPerSec,
    readsPerDay,
    readsPerSec,
    peakReadsPerSec,
    storedYears,
    totalLinks,
    storageBytes,
    peakBytesPerSec: peakReadsPerSec * REDIRECT_BYTES,
    cacheBytes: HOT_SHARE * readsPerDay * RECORD_BYTES,
    clickLogBytes: analytics ? readsPerDay * DAYS_PER_YEAR * years * CLICK_EVENT_BYTES : 0,
    servers: Math.ceil(peakReadsPerSec / SERVER_RPS),
    dbReadsPerSecAfterCache: peakReadsPerSec * (1 - CACHE_HIT_RATE),
    shards: Math.max(1, Math.ceil(storageBytes / NODE_STORAGE_BYTES)),
  };
}

/** A count in words: 18,250,000,000 → "18.3 billion". */
export function humanCount(n: number): string {
  const steps: [number, string][] = [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']];
  for (const [size, word] of steps) if (n >= size) return `${sig(n / size, 3)} ${word}`;
  return integer(n);
}

/** Decimal bytes (1 KB = 1,000 B), the way a hand calculation does it. */
export const dataSize = (n: number) => bytes(n, { base: 1000 });

/** Bits per second shown as Mbit/s or Gbit/s. */
export function bitRate(bytesPerSec: number): string {
  const bits = bytesPerSec * 8;
  return bits >= 1e9 ? `${sig(bits / 1e9, 3)} Gbit/s` : `${sig(bits / 1e6, 3)} Mbit/s`;
}

/** Downtime a year allows at an availability target such as 99.9 (percent), in minutes. */
export const downtimeMinutesPerYear = (availabilityPercent: number) => (1 - availabilityPercent / 100) * HOURS_PER_YEAR * 60;

/** Minutes as the unit a person says out loud: "8.8 hours" or "53 minutes". */
export function downtimeText(minutes: number): string {
  return minutes >= 120 ? `${sig(minutes / 60, 2)} hours` : `${sig(minutes, 2)} minutes`;
}

export interface EstimateRow {
  id: string;
  label: string;
  /** The arithmetic, with the inputs filled in. */
  formula: string;
  result: string;
}

/** The rows of the calculator: each shows its arithmetic and its answer. */
export function estimateRows(e: Estimate): EstimateRow[] {
  const rows: EstimateRow[] = [
    { id: 'writes', label: 'New links per second', formula: `${integer(e.newLinksPerDay)} per day ÷ ${integer(SECONDS_PER_DAY)} s`, result: `${sig(e.writesPerSec, 3)}/s` },
    { id: 'reads', label: 'Redirects per second', formula: `${sig(e.writesPerSec, 5)} × ${integer(e.readsPerWrite)} reads per write`, result: `${integer(e.readsPerSec)}/s` },
    { id: 'peak', label: 'Peak redirects per second', formula: `${integer(e.readsPerSec)} × ${PEAK_FACTOR} (assumed peak factor)`, result: `${integer(e.peakReadsPerSec)}/s` },
    {
      id: 'links',
      label: `Links stored after ${e.storedYears} ${e.storedYears === 1 ? 'year' : 'years'}`,
      formula: `${integer(e.newLinksPerDay)} × ${DAYS_PER_YEAR} days × ${e.storedYears} yr${e.expiry && e.years > LINK_LIFETIME_YEARS ? ` (expiry caps it at ${LINK_LIFETIME_YEARS})` : ''}`,
      result: humanCount(e.totalLinks),
    },
    { id: 'storage', label: 'Storage for the links', formula: `${humanCount(e.totalLinks)} × ${RECORD_BYTES} B`, result: dataSize(e.storageBytes) },
    { id: 'bandwidth', label: 'Outbound bandwidth at peak', formula: `${integer(e.peakReadsPerSec)}/s × ${REDIRECT_BYTES} B × 8 bits`, result: bitRate(e.peakBytesPerSec) },
    { id: 'cache', label: `Cache for the hot ${HOT_SHARE * 100}%`, formula: `${HOT_SHARE * 100}% × ${humanCount(e.readsPerDay)} reads a day × ${RECORD_BYTES} B`, result: dataSize(e.cacheBytes) },
  ];
  if (e.analytics) {
    rows.push({
      id: 'clicks',
      label: 'Click log (analytics)',
      formula: `${humanCount(e.readsPerDay)} clicks a day × ${DAYS_PER_YEAR} × ${e.years} yr × ${CLICK_EVENT_BYTES} B`,
      result: dataSize(e.clickLogBytes),
    });
  }
  return rows;
}
