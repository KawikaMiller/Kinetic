/** Pure helpers for the write-up worksheet. */
import type { WriteUpRecord } from './progress.ts';
import type { Difficulty, WriteUpMeta } from './types.ts';

/** `count` different entries of `pool`, in random order (all of it when the pool is smaller). */
export function pickRandom<T>(pool: readonly T[], count: number, random: () => number = Math.random): T[] {
  const rest = [...pool];
  const picked: T[] = [];
  while (picked.length < count && rest.length > 0) picked.push(...rest.splice(Math.floor(random() * rest.length), 1));
  return picked;
}

/** The problems for a timed set: random, but never all warm-ups while something harder exists. */
export function pickSet<T extends { difficulty: Difficulty }>(pool: readonly T[], count: number, random: () => number = Math.random): T[] {
  const picked = pickRandom(pool, count, random);
  const harder = pool.filter((d) => d.difficulty !== 'warm-up');
  if (count > 1 && harder.length > 0 && picked.every((d) => d.difficulty === 'warm-up')) picked.splice(-1, 1, ...pickRandom(harder, 1, random));
  return picked;
}

/** The worksheet as Markdown, to paste to the coach or keep in a file. */
export function toMarkdown(meta: WriteUpMeta, record: WriteUpRecord, pickedTitles: readonly string[]): string {
  const sections = meta.sections.map((s) => `## ${s.title}\n\n${record.text[s.id]?.trim() || '_(nothing yet)_'}`);
  const picks = pickedTitles.length ? [`## Drills in this set\n\n${pickedTitles.map((t) => `- ${t}`).join('\n')}`] : [];
  const checks = meta.selfCheck.map((q) => `- [${record.checks.includes(q) ? 'x' : ' '}] ${q}`);
  return [`# ${meta.title}`, ...picks, ...sections, `## Self-check\n\n${checks.join('\n')}`].join('\n\n') + '\n';
}
