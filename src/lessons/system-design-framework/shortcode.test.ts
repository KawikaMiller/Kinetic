import { describe, expect, it } from 'vitest';
import {
  BASE62, birthdayHalfway, codeLength, decodeBase62, encodeBase62, expectedHashClashes, expectedRetries, keyspace, sampleUrls, scramble, simulate,
  yearsToExhaust,
} from './shortcode';
import { mulberry32 } from '../../core/random';

const SEVEN = 62 ** 7;

describe('base62', () => {
  it('has 62 distinct digits in order: 0-9, A-Z, a-z', () => {
    expect(BASE62).toHaveLength(62);
    expect(new Set(BASE62).size).toBe(62);
    expect(BASE62.startsWith('0123456789ABC')).toBe(true);
    expect(BASE62.endsWith('xyz')).toBe(true);
  });

  it('encodes the boundary values by hand', () => {
    expect(encodeBase62(0)).toBe('0');
    expect(encodeBase62(61)).toBe('z');
    expect(encodeBase62(62)).toBe('10');
    expect(encodeBase62(3843)).toBe('zz'); // 62^2 - 1
    expect(encodeBase62(3844)).toBe('100');
    expect(encodeBase62(SEVEN - 1)).toBe('zzzzzzz');
    expect(encodeBase62(SEVEN)).toBe('10000000');
  });

  it('pads to a minimum length', () => {
    expect(encodeBase62(1, 7)).toBe('0000001');
    expect(encodeBase62(SEVEN - 1, 7)).toBe('zzzzzzz');
    expect(encodeBase62(0, 3)).toBe('000');
  });

  it('round-trips a spread of values, including 0, 61, 62 and 62^7 - 1', () => {
    const values = [0, 1, 9, 10, 35, 36, 61, 62, 63, 3843, 3844, 123_456_789, SEVEN - 1, SEVEN, 2 ** 40, Number.MAX_SAFE_INTEGER];
    for (const v of values) expect(decodeBase62(encodeBase62(v))).toBe(v);
    for (let v = 0; v < 5000; v++) expect(decodeBase62(encodeBase62(v, 4))).toBe(v);
  });

  it('refuses what it cannot encode or decode', () => {
    expect(() => encodeBase62(-1)).toThrow(RangeError);
    expect(() => encodeBase62(1.5)).toThrow(RangeError);
    expect(() => decodeBase62('a-b')).toThrow(RangeError);
    expect(() => decodeBase62('zzzzzzzzzzzzzz')).toThrow(RangeError);
  });
});

describe('keyspace and code length', () => {
  it('62^7 is 3,521,614,606,208 (about 3.5 trillion)', () => {
    expect(keyspace(7)).toBe(3_521_614_606_208n);
    expect(keyspace(1)).toBe(62n);
    expect(keyspace(6)).toBe(56_800_235_584n);
    expect(keyspace(8, 10)).toBe(100_000_000n);
  });

  it('the shortest length that holds N links, matching hand-computed values', () => {
    expect(codeLength(1)).toBe(1);
    expect(codeLength(62)).toBe(1);
    expect(codeLength(63)).toBe(2);
    expect(codeLength(3844)).toBe(2);
    expect(codeLength(3845)).toBe(3);
    expect(codeLength(1_000_000)).toBe(4); // 62^3 = 238,328 < 1e6 <= 62^4 = 14,776,336
    expect(codeLength(18_250_000_000)).toBe(6); // 62^5 = 916e6 < 18.25e9 <= 62^6 = 56.8e9
  });

  it('agrees with the keyspace at every boundary', () => {
    for (let len = 1; len <= 8; len++) {
      const space = Number(keyspace(len));
      expect(codeLength(space)).toBe(len);
      expect(codeLength(space + 1)).toBe(len + 1);
    }
  });

  it('works in other bases for comparison', () => {
    expect(codeLength(1e9, 10)).toBe(9);
    expect(codeLength(1e9 + 1, 10)).toBe(10);
    expect(codeLength(2 ** 32, 16)).toBe(8);
  });

  it('years to exhaust 7-character codes at 10 million links a day', () => {
    expect(yearsToExhaust(7, 10_000_000)).toBeCloseTo(3_521_614_606_208 / (10_000_000 * 365), 6); // about 965 years
    expect(yearsToExhaust(7, 0)).toBe(Infinity);
  });

  it('the birthday point of a 7-character space is about 2.2 million links', () => {
    expect(birthdayHalfway(SEVEN)).toBe(2_209_505); // 1.1774 × √3.5216e12 = 1.1774 × 1,876,596;
  });
});

describe('scramble', () => {
  it('is a bijection: no two counters share a code', () => {
    for (const length of [1, 2, 3]) {
      const space = 62 ** length;
      const seen = new Set<number>();
      for (let n = 0; n < space; n++) seen.add(scramble(n, length));
      expect(seen.size).toBe(space);
    }
  });

  it('moves neighbours apart and stays inside the keyspace', () => {
    expect(scramble(0, 7)).toBe(0);
    expect(scramble(1, 7)).toBe(7919);
    expect(scramble(SEVEN - 1, 7)).toBeLessThan(SEVEN);
  });
});

describe('the collision demo', () => {
  it('sampleUrls is deterministic and distinct', () => {
    const a = sampleUrls(50, mulberry32(3));
    expect(a).toEqual(sampleUrls(50, mulberry32(3)));
    expect(new Set(a).size).toBe(50);
    expect(a).not.toEqual(sampleUrls(50, mulberry32(4)));
  });

  it('the same seed gives the same codes and counts, a different seed does not', () => {
    for (const strategy of ['counter', 'hash', 'random'] as const) {
      const run = (seed: number) => simulate(strategy, { links: 300, length: 2, seed });
      expect(run(7)).toEqual(run(7));
    }
    expect(simulate('hash', { links: 300, length: 2, seed: 7 }).codes).not.toEqual(simulate('hash', { links: 300, length: 2, seed: 8 }).codes);
  });

  it('the pinned seed gives these exact counts (300 links, 2-character codes, seed 7)', () => {
    const hash = simulate('hash', { links: 300, length: 2, seed: 7 });
    expect(hash.collisions).toBe(7);
    expect(hash.clashes[0]).toEqual({ first: 'https://example.com/p/0krGas', second: 'https://example.com/p/1uxM6x', code: 'H2' });
    expect(new Set(hash.codes).size).toBe(300 - 7);
    expect(simulate('random', { links: 300, length: 2, seed: 7 }).collisions).toBe(13);
  });

  it('counter codes never collide and are sequential', () => {
    const r = simulate('counter', { links: 5, length: 3, seed: 1 });
    expect(r.codes).toEqual(['000', '001', '002', '003', '004']);
    expect(r.collisions).toBe(0);
    const big = simulate('counter', { links: 3000, length: 3, seed: 1 });
    expect(new Set(big.codes).size).toBe(3000);
  });

  it('random + retry always ends with every code distinct, paying in retries', () => {
    const r = simulate('random', { links: 1000, length: 2, seed: 5 });
    expect(new Set(r.codes).size).toBe(1000);
    expect(r.collisions).toBeGreaterThan(0);
  });

  it('hash collisions drop links: distinct codes plus collisions equals the links', () => {
    const r = simulate('hash', { links: 1000, length: 2, seed: 5 });
    expect(new Set(r.codes).size + r.collisions).toBe(1000);
  });

  it('caps the links below the keyspace so random + retry can finish', () => {
    const r = simulate('random', { links: 100_000, length: 2, seed: 1 });
    expect(r.links).toBe(3843);
    expect(new Set(r.codes).size).toBe(3843);
  });

  it('collision counts match the birthday bound: the mean over 60 seeds is within 10% of the expected value', () => {
    for (const strategy of ['hash', 'random'] as const) {
      let total = 0;
      let expected = 0;
      for (let seed = 1; seed <= 60; seed++) {
        const r = simulate(strategy, { links: 1000, length: 2, seed });
        total += r.collisions;
        expected = r.expected;
      }
      expect(Math.abs(total / 60 - expected) / expected).toBeLessThan(0.1);
    }
  });

  it('the expected-value formulas, by hand', () => {
    expect(expectedHashClashes(1, 3844)).toBeCloseTo(0, 9);
    expect(expectedHashClashes(2, 4)).toBeCloseTo(0.25, 9); // two balls into four slots: they share with probability 1/4
    expect(expectedRetries(2, 4)).toBeCloseTo(1 / 3, 9); // second draw hits the one taken slot with p = 1/4, so 1/4 / (3/4) retries
    expect(expectedRetries(1, 62)).toBe(0);
  });
});
