import { describe, expect, it } from 'vitest';
import { bytes, clock, decimal, dollars, joinList, duration, humanDuration, humanDurationLog10, latency, pct, integer, pctText, plural, power, ratioText, sig, superscript, fixedHalfUp } from './format';

describe('superscript', () => {
  it('writes integers in superscript digits, including negatives', () => {
    expect(superscript(0)).toBe('⁰');
    expect(superscript(23)).toBe('²³');
    expect(superscript(-4)).toBe('⁻⁴');
    expect(superscript(1024)).toBe('¹⁰²⁴');
    expect(power(10)).toBe('2¹⁰');
    expect(power(-4, 10)).toBe('10⁻⁴');
  });

  it('can group long exponents in threes with a narrow no-break space (there is no superscript comma)', () => {
    expect(superscript(301_029_972, { grouped: true })).toBe('³⁰¹ ⁰²⁹ ⁹⁷²');
    expect(superscript(1024, { grouped: true })).toBe('¹ ⁰²⁴');
    expect(superscript(999, { grouped: true })).toBe('⁹⁹⁹');
    expect(superscript(-12_345, { grouped: true })).toBe('⁻¹² ³⁴⁵');
    expect(power(301_029_972, 10, { grouped: true })).toBe('10³⁰¹ ⁰²⁹ ⁹⁷²');
    expect(power(12, 10, { grouped: true })).toBe('10¹²');
  });
});

describe('latency and humanDuration', () => {
  it('prints nanosecond-scale times in the right unit', () => {
    expect(latency(0.3)).toBe('0.3 ns');
    expect(latency(100)).toBe('100 ns');
    expect(latency(50_000)).toBe('50 µs');
    expect(latency(5_000_000)).toBe('5 ms');
    expect(latency(150_000_000)).toBe('150 ms');
    expect(latency(2e9)).toBe('2 s');
  });

  it('prints long spans in the biggest sensible unit', () => {
    expect(humanDuration(1)).toBe('1 s');
    expect(humanDuration(100)).toBe('1.7 min');
    expect(humanDuration(50_000)).toBe('14 hours');
    expect(humanDuration(150_000_000)).toBe('4.8 years');
  });

  it('writes spans past a million years as a power of ten, never a raw float', () => {
    const YEAR = 365.25 * 24 * 3600;
    expect(humanDuration(999_000 * YEAR)).toBe('999000 years');
    expect(humanDuration(1e6 * YEAR)).toBe('1\u00a0×\u00a010⁶ years');
    expect(humanDuration(3.24e292 * YEAR)).toBe('3.2\u00a0×\u00a010²⁹² years');
    expect(humanDuration(9.97e30 * YEAR)).toBe('1\u00a0×\u00a010³¹ years');
    expect(humanDuration(1e308)).toMatch(/^3\.2\u00a0×\u00a010³⁰⁰ years$/);
    expect(humanDuration(Infinity)).toBe('∞ years');
  });

  it('says "under a microsecond" for a positive span too small to print, but keeps exactly 0 as "0 s"', () => {
    expect(humanDuration(1e-9)).toBe('under a microsecond');
    expect(humanDuration(9.99e-7)).toBe('under a microsecond');
    expect(humanDuration(Number.MIN_VALUE)).toBe('under a microsecond');
    expect(humanDuration(0)).toBe('0 s');
  });

  it('humanDurationLog10 words spans past a double, and agrees with humanDuration where both fit', () => {
    expect(humanDurationLog10(-7)).toBe('under a microsecond');
    expect(humanDurationLog10(-Infinity)).toBe('under a microsecond');
    for (const l of [-3, 0, 2, 4.7, 9, 14.9]) expect(humanDurationLog10(l)).toBe(humanDuration(10 ** l));
    const YEAR_LOG10 = Math.log10(365.25 * 24 * 3600);
    expect(humanDurationLog10(608)).toBe(`about ${power(Math.round(608 - YEAR_LOG10), 10)} years`);
    expect(humanDurationLog10(608)).toBe('about 10⁶⁰¹ years');
    expect(humanDurationLog10(5000)).toBe('about 10⁴⁹⁹³ years');
  });

  it('uses the singular for exactly one of a unit', () => {
    expect(humanDuration(3600)).toBe('1 hour');
    expect(humanDuration(86_400)).toBe('1 day');
    expect(humanDuration(365.25 * 86_400)).toBe('1 year');
    expect(humanDuration(2 * 3600)).toBe('2 hours');
  });
});

describe('format', () => {
  it('rounds decimal ties away from zero even when the float sits just under them', () => {
    expect(fixedHalfUp(19702 / 40000, 4)).toBe('0.4926'); // exactly 0.49255
    expect(fixedHalfUp(1.005, 2)).toBe('1.01');
    expect(fixedHalfUp(-1.005, 2)).toBe('-1.01');
    expect(fixedHalfUp(0.4925499, 4)).toBe('0.4925');
    expect(fixedHalfUp(1e-20, 3)).toBe('0.000');
    expect(fixedHalfUp(2, 3)).toBe('2.000');
    expect(fixedHalfUp(Infinity, 2)).toBe('Infinity');
    expect(fixedHalfUp(123456789012.345, 3)).toBe('123456789012.345');
    expect(fixedHalfUp(98765432109.87, 2)).toBe('98765432109.87');
    expect(fixedHalfUp(1e14 + 1, 0)).toBe('100000000000001');
  });

  it('duration switches from ms to seconds at 1s', () => {
    expect(duration(0.3404)).toBe('340ms');
    expect(duration(1)).toBe('1.0s');
    expect(duration(12.34)).toBe('12.3s');
  });

  it('pct shows tiny non-zero ratios as a floor instead of rounding to zero', () => {
    expect(pct(0.123)).toBe('12%');
    expect(pct(0.0004, 1)).toBe('<0.1%');
    expect(pct(0, 1)).toBe('0.0%');
  });

  it('bytes uses binary units by default and decimal on request', () => {
    expect(bytes(512)).toBe('512 B');
    expect(bytes(1536)).toBe('1.5 KB');
    expect(bytes(8 * 1024 ** 2)).toBe('8.0 MB');
    expect(bytes(1500, { base: 1000 })).toBe('1.5 KB');
  });

  it('bytes names IEC units (KiB, MiB) on request, and leaves every other call as it was', () => {
    expect(bytes(512, { iec: true })).toBe('512 B');
    expect(bytes(4096, { iec: true })).toBe('4.0 KiB');
    expect(bytes(8 * 1024 ** 2, { iec: true, dp: 0 })).toBe('8 MiB');
    expect(bytes(3 * 1024 ** 3, { iec: true })).toBe('3.0 GiB');
    expect(bytes(4096, { iec: false })).toBe(bytes(4096));
    expect(bytes(1500, { base: 1000, iec: true })).toBe('1.5 KB');
  });

  it('plural picks the singular only for exactly one', () => {
    expect(plural(1, 'step')).toBe('1 step');
    expect(plural(0, 'step')).toBe('0 steps');
    expect(plural(2, 'entry', 'entries')).toBe('2 entries');
  });

  it('clock wraps past midnight in both directions', () => {
    expect(clock(0)).toBe('00:00');
    expect(clock(61)).toBe('01:01');
    expect(clock(1440 + 5)).toBe('00:05');
    expect(clock(-1)).toBe('23:59');
  });
});

describe('decimal', () => {
  it('rounds to dp places, drops trailing zeros and writes a real minus sign', () => {
    expect(decimal(0.25, 2)).toBe('0.25');
    expect(decimal(-0.25, 2)).toBe('−0.25');
    expect(decimal(1.5, 3)).toBe('1.5');
    expect(decimal(2, 3)).toBe('2');
    expect(decimal(-1.23456, 3)).toBe('−1.235');
    expect(decimal(12.3456, 1)).toBe('12.3');
  });
  it('never prints a minus on something that rounds to zero', () => {
    expect(decimal(-0.0004, 3)).toBe('0');
    expect(decimal(-0, 2)).toBe('0');
  });
});

describe('sig, pctText and ratioText', () => {
  it('sig keeps three significant figures with thousands separators and a real minus', () => {
    expect(sig(1234.5)).toBe('1,230');
    expect(sig(0.012345)).toBe('0.0123');
    expect(sig(-1234.4, 4)).toBe('−1,234');
    expect(sig(0)).toBe('0');
  });

  it('sig and pctText show a dash for NaN and sig names the infinities', () => {
    expect(sig(NaN)).toBe('–');
    expect(sig(Infinity)).toBe('∞');
    expect(sig(-Infinity)).toBe('−∞');
    expect(pctText(NaN)).toBe('–');
  });

  it('pctText writes a share as a percentage with the decimals asked for', () => {
    expect(pctText(0.691)).toBe('69.1%');
    expect(pctText(0.5, 0)).toBe('50%');
    expect(pctText(0.123456, 3)).toBe('12.346%');
  });

  it('ratioText keeps two decimals so a ratio near 1 never reads as a bare 1', () => {
    expect(ratioText(0.9987)).toBe('1.00');
    expect(ratioText(2.345)).toBe('2.35');
    expect(ratioText(Infinity)).toBe('–');
  });
});

describe('joinList', () => {
  it('reads as prose for any length', () => {
    expect(joinList([])).toBe('');
    expect(joinList(['a'])).toBe('a');
    expect(joinList(['a', 'b'])).toBe('a and b');
    expect(joinList(['a', 'b', 'c'])).toBe('a, b and c');
    expect(joinList(['a', 'b', 'c', 'd'])).toBe('a, b, c and d');
  });
});

describe('dollars', () => {
  it('rounds to the cent with a dollar sign', () => {
    expect(dollars(12.5)).toBe('$12.50');
    expect(dollars(0)).toBe('$0.00');
    expect(dollars(0.125)).toBe('$0.13');
  });
});

describe('integer', () => {
  it('prints a whole count exactly, with thousands separators', () => {
    expect(integer(23414)).toBe('23,414');
    expect(integer(1418)).toBe('1,418');
    expect(integer(999)).toBe('999');
    expect(integer(0)).toBe('0');
    expect(integer(Number.NaN)).toBe('–');
  });
});
