import { describe, expect, it } from 'vitest';
import { TOPICS } from '../core/curriculum';
import { DRILLS, WRITE_UPS, drillsForLesson, findDrill, findWriteUp, isBuilt, loadStarter, neighbours, phaseOf, writeUpsForLesson } from './registry.ts';
import { ROADMAP_ITEMS, PHASES } from './roadmap.ts';
import { runCases } from './runner/runCases.ts';
import { evaluateModule, transpile } from './runner/transpile.ts';
import type { Case } from './types.ts';

const caseModules = import.meta.glob<{ default: Case[] }>('./*/cases.ts', { eager: true });
const builtFolders = (file: string) => Object.keys(file === 'meta' ? import.meta.glob('./*/meta.ts') : import.meta.glob('./*/writeup.ts')).map((p) => p.split('/')[1]);
const casesOf = (id: string) => caseModules[`./${id}/cases.ts`].default;
const lessonIds = new Set(TOPICS.map((t) => t.id));
// The C# twins live outside src/; a glob (not the filesystem) lets this stay a browser-free, types-only test.
const csharpFiles = new Set(Object.keys(import.meta.glob('../../practice/Drills/**/*.cs')));

describe('roadmap', () => {
  it('has unique item ids and numbers its phases 1..n in order', () => {
    const ids = ROADMAP_ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(PHASES.map((p) => p.n)).toEqual(PHASES.map((_, i) => i + 1));
    for (const p of PHASES) expect(p.items.length, `phase ${p.n}`).toBeGreaterThan(0);
  });

  it('points every item at a lesson that is on the Kinetic roadmap', () => {
    for (const item of ROADMAP_ITEMS) expect(lessonIds.has(item.lessonId), `${item.id} -> ${item.lessonId}`).toBe(true);
  });

  it('lists every built drill, under the same lesson its meta names', () => {
    for (const d of DRILLS) {
      const item = ROADMAP_ITEMS.find((i) => i.id === d.id);
      expect(item, `${d.id} is not on the roadmap`).toBeDefined();
      expect(item?.lessonId, `${d.id} lesson`).toBe(d.lessonId);
    }
  });

  it('builds the registry in roadmap order, with a phase and neighbours for each drill', () => {
    const order = ROADMAP_ITEMS.map((i) => i.id).filter((id) => findDrill(id));
    expect(DRILLS.map((d) => d.id)).toEqual(order);
    expect(WRITE_UPS.map((w) => w.id)).toEqual(ROADMAP_ITEMS.map((i) => i.id).filter((id) => findWriteUp(id)));
    expect(phaseOf('two-sum')?.n).toBe(1);
    expect(neighbours('two-sum').prev).toBeUndefined();
    expect(neighbours('two-sum').next?.id).toBe('valid-palindrome');
    expect(neighbours('no-such-page')).toEqual({});
  });

  it('links neighbouring pages across drills and write-ups', () => {
    const pages = ROADMAP_ITEMS.map((i) => i.id).filter(isBuilt);
    pages.forEach((id, i) => {
      expect(neighbours(id).prev?.id, id).toBe(pages[i - 1]);
      expect(neighbours(id).next?.id, id).toBe(pages[i + 1]);
    });
  });

  it('keeps every page folder on the roadmap, as one kind only', () => {
    const drills = builtFolders('meta');
    const writeUps = builtFolders('writeup');
    expect(drills.filter((id) => writeUps.includes(id))).toEqual([]);
    for (const id of drills) expect(ROADMAP_ITEMS.find((i) => i.id === id)?.kind, id).not.toBe('write-up');
    for (const id of writeUps) expect(ROADMAP_ITEMS.find((i) => i.id === id)?.kind, id).toBe('write-up');
  });
});

describe.each(DRILLS.map((d) => [d.id, d] as const))('drill %s', (id, meta) => {
  it('has complete, well-formed metadata', () => {
    expect(meta.id).toBe(id);
    expect(lessonIds.has(meta.lessonId)).toBe(true);
    expect(drillsForLesson(meta.lessonId).map((d) => d.id)).toContain(id);
    expect(meta.title.trim()).not.toBe('');
    expect(meta.prompt.length).toBeGreaterThan(0);
    expect(meta.examples.length).toBeGreaterThan(0);
    expect(meta.constraints.length).toBeGreaterThan(0);
    expect(meta.think.length).toBeGreaterThan(0);
    // two rungs of the ladder, never more: pseudocode and the answer stay with the coach
    expect(meta.hints).toHaveLength(2);
  });

  it('has a C# twin that exists, when it names one', () => {
    if (meta.csharp) expect(csharpFiles.has(`../../${meta.csharp}`), meta.csharp).toBe(true);
  });

  it('has uniquely named test cases', () => {
    const names = casesOf(id).map((c) => c.name);
    expect(names.length).toBeGreaterThan(0);
    expect(new Set(names).size, 'duplicate case names').toBe(names.length);
  });

  it('ships a starter that exports the entry point and solves nothing', async () => {
    const source = await loadStarter(id);
    expect(source, 'starter.ts').not.toBeNull();
    const exported = evaluateModule(transpile(source!));
    expect(Object.keys(exported)).toContain(meta.entry);
    const { results, summary } = await runCases(exported[meta.entry], casesOf(id));
    // Every case, including the "must throw" ones, must report the stub as unimplemented: a case
    // that passes against an empty stub proves nothing about the learner's code.
    expect(results.filter((r) => !r.unimplemented).map((r) => `${r.name}: ${r.verdict} ${r.message ?? ''}`)).toEqual([]);
    expect(summary.passed).toBe(0);
  });
});

describe.each(WRITE_UPS.map((w) => [w.id, w] as const))('write-up %s', (id, meta) => {
  it('has complete, well-formed metadata under its roadmap lesson', () => {
    expect(meta.id).toBe(id);
    expect(lessonIds.has(meta.lessonId), meta.lessonId).toBe(true);
    expect(ROADMAP_ITEMS.find((i) => i.id === id)?.lessonId).toBe(meta.lessonId);
    expect(writeUpsForLesson(meta.lessonId).map((w) => w.id)).toContain(id);
    expect(meta.title.trim()).not.toBe('');
    expect(meta.prompt.length).toBeGreaterThan(0);
  });

  it('has uniquely keyed sections and self-check questions', () => {
    expect(meta.sections.length).toBeGreaterThan(0);
    const ids = meta.sections.map((s) => s.id);
    expect(new Set(ids).size, 'section ids').toBe(ids.length);
    for (const s of meta.sections) expect(s.title.trim() && s.prompt.trim(), s.id).toBeTruthy();
    expect(meta.selfCheck.length).toBeGreaterThanOrEqual(3);
    // ticks are saved by question text
    expect(new Set(meta.selfCheck).size, 'self-check questions').toBe(meta.selfCheck.length);
  });

  it('asks only for a timer and picks it can give', () => {
    if (meta.timerMinutes !== undefined) expect(meta.timerMinutes).toBeGreaterThan(0);
    if (meta.picksDrills !== undefined) expect(meta.picksDrills).toBeLessThanOrEqual(DRILLS.length);
  });
});
