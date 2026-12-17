import { describe, expect, it } from 'vitest';
import {
  CACHE_HIT_RATE, downtimeMinutesPerYear, downtimeText, estimate, estimateRows, humanCount, LINK_LIFETIME_YEARS, PEAK_FACTOR,
  type EstimateInput,
} from './numbers';

const BASE: EstimateInput = { newLinksPerDay: 10_000_000, readsPerWrite: 100, years: 5, analytics: false, expiry: false };

describe('estimate: hand arithmetic for 10 million links a day, 100 reads each, 5 years', () => {
  const e = estimate(BASE);

  it('writes and reads per second', () => {
    expect(e.writesPerSec).toBeCloseTo(10_000_000 / 86_400, 9); // 115.74...
    expect(e.writesPerSec).toBeGreaterThan(115.7);
    expect(e.writesPerSec).toBeLessThan(115.8);
    expect(e.readsPerSec).toBeCloseTo(11_574.07, 1);
    expect(e.peakReadsPerSec).toBeCloseTo(11_574.07 * PEAK_FACTOR, 1);
  });

  it('links and storage', () => {
    expect(e.totalLinks).toBe(10_000_000 * 365 * 5); // 18.25 billion
    expect(e.storageBytes).toBe(18_250_000_000 * 500); // 9.125 TB
    expect(e.storageBytes).toBe(9.125e12);
  });

  it('bandwidth, cache and the capacity figures that follow', () => {
    expect(Math.round(e.peakBytesPerSec)).toBe(17_361_111); // 34,722.2 × 500 B, about 17.4 MB/s
    expect(e.cacheBytes).toBe(0.2 * 1_000_000_000 * 500); // 100 GB
    expect(e.cacheBytes).toBe(100e9);
    expect(e.servers).toBe(7); // ceil(34,722 / 5,000)
    expect(e.dbReadsPerSecAfterCache).toBeCloseTo(34_722.2 * (1 - CACHE_HIT_RATE), 0);
    expect(e.shards).toBe(5); // ceil(9.125 TB / 2 TB)
  });

  it('click analytics adds a click log, and only when on', () => {
    expect(e.clickLogBytes).toBe(0);
    const withClicks = estimate({ ...BASE, analytics: true });
    expect(withClicks.clickLogBytes).toBe(1_000_000_000 * 365 * 5 * 50); // 91.25 TB
  });

  it('expiry caps the years stored, and does nothing below the cap', () => {
    expect(estimate({ ...BASE, expiry: true }).storedYears).toBe(LINK_LIFETIME_YEARS);
    expect(estimate({ ...BASE, expiry: true }).totalLinks).toBe(10_000_000 * 365 * 2);
    expect(estimate({ ...BASE, expiry: true, years: 1 }).storedYears).toBe(1);
  });

  it('scales linearly with traffic', () => {
    const double = estimate({ ...BASE, newLinksPerDay: 20_000_000 });
    expect(double.writesPerSec / e.writesPerSec).toBeCloseTo(2, 9);
    expect(double.storageBytes / e.storageBytes).toBeCloseTo(2, 9);
  });
});

describe('estimateRows shows its arithmetic', () => {
  const rows = estimateRows(estimate(BASE));
  const row = (id: string) => rows.find((r) => r.id === id)!;

  it('prints the formula and the result for each row', () => {
    expect(row('writes').formula).toBe('10,000,000 per day ÷ 86,400 s');
    expect(row('writes').result).toBe('116/s');
    expect(row('reads').result).toBe('11,574/s');
    expect(row('reads').formula).toBe('115.74 × 100 reads per write');
    expect(row('bandwidth').result).toBe('139 Mbit/s');
    expect(row('peak').formula).toBe('11,574 × 3 (assumed peak factor)');
    expect(row('peak').result).toBe('34,722/s');
    expect(row('links').result).toBe('18.3 billion');
    expect(row('storage').result).toBe('9.1 TB');
    expect(row('cache').result).toBe('100.0 GB');
  });

  it('adds the click-log row only with analytics', () => {
    expect(rows.some((r) => r.id === 'clicks')).toBe(false);
    expect(estimateRows(estimate({ ...BASE, analytics: true })).find((r) => r.id === 'clicks')?.result).toBe('91.3 TB');
  });

  it('says when expiry caps the years', () => {
    const capped = estimateRows(estimate({ ...BASE, expiry: true })).find((r) => r.id === 'links')!;
    expect(capped.formula).toContain('expiry caps it at 2');
  });
});

describe('downtime and counts', () => {
  it('99.9% and 99.99% a year', () => {
    expect(downtimeMinutesPerYear(99.9)).toBeCloseTo(525.96, 1); // 8,766 h × 0.001 = 8.766 h
    expect(downtimeMinutesPerYear(99.99)).toBeCloseTo(52.6, 1);
    expect(downtimeText(downtimeMinutesPerYear(99.9))).toBe('8.8 hours');
    expect(downtimeText(downtimeMinutesPerYear(99.99))).toBe('53 minutes');
  });

  it('humanCount picks the unit', () => {
    expect(humanCount(999)).toBe('999');
    expect(humanCount(1_500)).toBe('1.5 thousand');
    expect(humanCount(2_000_000)).toBe('2 million');
    expect(humanCount(3_521_614_606_208)).toBe('3.52 trillion');
  });
});
