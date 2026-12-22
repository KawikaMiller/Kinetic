import { describe, expect, it } from 'vitest';
import { fakeDisk, PowerCut } from './disk.ts';

const of = (...n: number[]) => Uint8Array.from(n);

describe('fakeDisk', () => {
  it('loses only unflushed bytes in a crash, apart from the part it is told to keep', () => {
    const disk = fakeDisk();
    disk.append(of(1, 2));
    disk.flush();
    disk.append(of(3, 4, 5));
    disk.crash(1);
    expect(disk.read()).toEqual(of(1, 2, 3));
    expect(disk.lostAtLastCrash()).toBe(3);
    disk.append(of(9));
    disk.crash();
    expect(disk.read()).toEqual(of(1, 2, 3));
  });

  it('can cut the power during a later flush', () => {
    const disk = fakeDisk();
    disk.crashDuringFlush(2, 1);
    disk.append(of(1));
    disk.flush();
    disk.append(of(2, 3));
    expect(() => disk.flush()).toThrow(PowerCut);
    expect(disk.read()).toEqual(of(1, 2));
    disk.flush();
  });

  it('truncates durably and grows past its first buffer', () => {
    const disk = fakeDisk();
    disk.append(new Uint8Array(5000).fill(7));
    disk.truncate(2);
    disk.crash();
    expect(disk.read()).toEqual(of());
    disk.append(of(1, 2, 3));
    disk.flush();
    disk.truncate(2);
    disk.crash();
    expect(disk.read()).toEqual(of(1, 2));
    expect(() => disk.truncate(3)).toThrow(RangeError);
  });
});
