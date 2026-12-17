// Stage 4: short codes. Base62 encoding, how long a code must be, and a tiny deterministic
// collision demo. Randomness only comes from the seeded generator the caller passes in.
import { hash32 } from '../../core/hash';
import { mulberry32, randInt } from '../../core/random';

export const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const BASE = BASE62.length;

/** Base62 digits of a whole number, most significant first, left-padded with "0" to `minLength`. */
export function encodeBase62(n: number, minLength = 1): string {
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError('encodeBase62 takes a whole number from 0 up to 2^53 - 1');
  let digits = '';
  for (let rest = n; rest > 0; rest = Math.floor(rest / BASE)) digits = BASE62[rest % BASE] + digits;
  return digits.padStart(minLength, '0') || '0';
}

/** The number a base62 string stands for; throws on a character outside the alphabet. */
export function decodeBase62(code: string): number {
  let n = 0;
  for (const ch of code) {
    const digit = BASE62.indexOf(ch);
    if (digit < 0) throw new RangeError(`"${ch}" is not a base62 digit`);
    n = n * BASE + digit;
  }
  if (!Number.isSafeInteger(n)) throw new RangeError('that code is longer than a safe integer can hold');
  return n;
}

/** How many different codes of exactly `length` characters exist: base^length, exact. */
export const keyspace = (length: number, base = BASE): bigint => BigInt(base) ** BigInt(length);

/** The shortest code length whose keyspace holds `links` distinct codes. */
export function codeLength(links: number, base = BASE): number {
  const target = BigInt(Math.max(1, Math.ceil(links)));
  let length = 1;
  while (keyspace(length, base) < target) length++;
  return length;
}

/** Years until `length`-character codes run out at a steady `linksPerDay`, or Infinity at zero. */
export const yearsToExhaust = (length: number, linksPerDay: number, daysPerYear = 365): number =>
  linksPerDay <= 0 ? Infinity : Number(keyspace(length)) / (linksPerDay * daysPerYear);

/** Links at which a random code has even odds of repeating one already issued: about 1.1774 × √keyspace. */
export const birthdayHalfway = (space: number): number => Math.round(1.1774 * Math.sqrt(space));

/** The multiplier that scrambles a counter: a prime that shares no factor with 62 (2 × 31). */
const SCRAMBLE_MULTIPLIER = 7919n;

/** Spreads 0, 1, 2… over the whole `length`-character keyspace with no repeats, so neighbours are not neighbours. */
export const scramble = (n: number, length: number): number => Number((BigInt(n) * SCRAMBLE_MULTIPLIER) % keyspace(length));

export type Strategy = 'counter' | 'hash' | 'random';

export interface Clash {
  /** The link that got the code first, and the one that arrived later and wanted it too. */
  first: string;
  second: string;
  code: string;
}

export interface SimResult {
  strategy: Strategy;
  links: number;
  length: number;
  space: number;
  /** Codes issued, in order. For `hash` a clash leaves the same code twice. */
  codes: string[];
  /** Times a code that was already taken came up: lost links for `hash`, retries for `random`, 0 for `counter`. */
  collisions: number;
  /** The expected `collisions` over many seeds, from the birthday bound. */
  expected: number;
  clashes: Clash[];
}

/** `n` distinct long URLs, drawn from the generator: the same seed gives the same list. */
export function sampleUrls(n: number, rnd: () => number): string[] {
  const seen = new Set<string>();
  while (seen.size < n) seen.add(`https://example.com/p/${encodeBase62(randInt(0, 2 ** 31 - 1, rnd), 6)}`);
  return [...seen];
}

/** Expected links that land on an already-used code when `n` codes are hashed into `space` slots. */
export const expectedHashClashes = (n: number, space: number): number => n - space * (1 - (1 - 1 / space) ** n);

/** Expected re-draws when `n` random codes are issued one by one, each retried until free: the sum of i/(K−i). */
export function expectedRetries(n: number, space: number): number {
  let total = 0;
  for (let i = 0; i < n; i++) total += i / (space - i);
  return total;
}

/** Issue `links` codes of `length` characters the given way, for the seed. `links` is capped below the keyspace. */
export function simulate(strategy: Strategy, o: { links: number; length: number; seed: number }): SimResult {
  const space = Number(keyspace(o.length));
  const links = Math.min(o.links, space - 1);
  const rnd = mulberry32(o.seed);
  const urls = sampleUrls(links, rnd);
  const owner = new Map<string, string>();
  const codes: string[] = [];
  const clashes: Clash[] = [];
  let collisions = 0;

  urls.forEach((url, i) => {
    let code: string;
    if (strategy === 'counter') {
      code = encodeBase62(i, o.length);
    } else if (strategy === 'hash') {
      code = encodeBase62(hash32(url) % space, o.length);
      const first = owner.get(code);
      if (first !== undefined) {
        collisions++;
        if (clashes.length < 3) clashes.push({ first, second: url, code });
      }
    } else {
      do {
        code = encodeBase62(randInt(0, space - 1, rnd), o.length);
        if (owner.has(code)) collisions++;
      } while (owner.has(code));
    }
    if (!owner.has(code)) owner.set(code, url);
    codes.push(code);
  });

  const expected = strategy === 'hash' ? expectedHashClashes(links, space) : strategy === 'random' ? expectedRetries(links, space) : 0;
  return { strategy, links, length: o.length, space, codes, collisions, expected, clashes };
}
