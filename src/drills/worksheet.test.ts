import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../core/random';
import { EMPTY_WRITE_UP } from './progress';
import type { WriteUpMeta } from './types';
import { pickRandom, pickSet, toMarkdown } from './worksheet';

const META: WriteUpMeta = {
  id: 'x',
  lessonId: 'big-o',
  title: 'A title',
  difficulty: 'core',
  prompt: ['p'],
  sections: [
    { id: 'a', title: 'First', prompt: '' },
    { id: 'b', title: 'Second', prompt: '' },
  ],
  selfCheck: ['One?', 'Two?'],
};

describe('pickRandom', () => {
  it('returns distinct entries, and no more than there are', () => {
    const random = mulberry32(7);
    for (let i = 0; i < 100; i++) expect(new Set(pickRandom(['a', 'b', 'c', 'd'], 2, random)).size).toBe(2);
    expect(pickRandom(['a'], 3, random)).toEqual(['a']);
    expect(pickRandom([], 2, random)).toEqual([]);
  });
});

describe('pickSet', () => {
  it('never draws only warm-ups while there is something harder', () => {
    const pool = ['warm-up', 'warm-up', 'warm-up', 'warm-up', 'core'].map((difficulty, id) => ({ id, difficulty: difficulty as 'warm-up' | 'core' }));
    const random = mulberry32(3);
    for (let i = 0; i < 200; i++) {
      const set = pickSet(pool, 2, random);
      expect(new Set(set).size).toBe(2);
      expect(set.some((d) => d.difficulty === 'core')).toBe(true);
    }
    expect(pickSet(pool.slice(0, 4), 2, random)).toHaveLength(2);
  });
});

describe('toMarkdown', () => {
  it('writes every section, the picks and the ticked checks', () => {
    const md = toMarkdown(META, { ...EMPTY_WRITE_UP, text: { a: ' hello ' }, checks: ['Two?'] }, ['Two Sum']);
    expect(md).toBe('# A title\n\n## Drills in this set\n\n- Two Sum\n\n## First\n\nhello\n\n## Second\n\n_(nothing yet)_\n\n## Self-check\n\n- [ ] One?\n- [x] Two?\n');
  });
});
