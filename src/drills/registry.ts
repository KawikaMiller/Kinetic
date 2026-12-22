import { PHASES, ROADMAP_ITEMS, type Phase, type RoadmapItem } from './roadmap.ts';
import type { DrillMeta, WriteUpMeta } from './types.ts';

// Every folder under src/drills with a meta.ts is a built drill, and one with a writeup.ts is a built
// write-up. The tiny metadata loads with the page; the starter text and the test cases are fetched only
// when a drill is opened or run.
const metaModules = import.meta.glob<{ default: DrillMeta }>('./*/meta.ts', { eager: true });
const starterLoaders = import.meta.glob<string>('./*/starter.ts', { query: '?raw', import: 'default' });

const writeUpModules = import.meta.glob<{ default: WriteUpMeta }>('./*/writeup.ts', { eager: true });

function byFolder<T>(modules: Record<string, { default: T }>): Map<string, T> {
  return new Map(Object.entries(modules).map(([path, mod]) => [path.split('/')[1], mod.default]));
}

const drillsById = byFolder(metaModules);
const writeUpsById = byFolder(writeUpModules);

const inRoadmapOrder = <T>(byId: Map<string, T>): T[] =>
  ROADMAP_ITEMS.flatMap((item) => {
    const meta = byId.get(item.id);
    return meta ? [meta] : [];
  });

/** Built drills in roadmap order (the order to practise them in). */
export const DRILLS: DrillMeta[] = inRoadmapOrder(drillsById);
/** Built write-ups in roadmap order. */
export const WRITE_UPS: WriteUpMeta[] = inRoadmapOrder(writeUpsById);
/** Everything with a practice page, drills and write-ups together, in roadmap order. */
const PAGES: (DrillMeta | WriteUpMeta)[] = inRoadmapOrder(new Map<string, DrillMeta | WriteUpMeta>([...drillsById, ...writeUpsById]));

export const findDrill = (id: string): DrillMeta | undefined => drillsById.get(id);
export const findWriteUp = (id: string): WriteUpMeta | undefined => writeUpsById.get(id);
export const isBuilt = (id: string) => drillsById.has(id) || writeUpsById.has(id);

/** Drills that practise a lesson, in roadmap order. */
export const drillsForLesson = (lessonId: string): DrillMeta[] => DRILLS.filter((d) => d.lessonId === lessonId);
/** Write-ups that practise a lesson, in roadmap order. */
export const writeUpsForLesson = (lessonId: string): WriteUpMeta[] => WRITE_UPS.filter((w) => w.lessonId === lessonId);

/** The phase a practice item sits in, if it is on the roadmap. */
export function phaseOf(id: string): Phase | undefined {
  return PHASES.find((p) => p.items.some((i) => i.id === id));
}

/** The built pages before and after this one in practice order. */
export function neighbours(id: string): { prev?: DrillMeta | WriteUpMeta; next?: DrillMeta | WriteUpMeta } {
  const i = PAGES.findIndex((p) => p.id === id);
  return i < 0 ? {} : { prev: PAGES[i - 1], next: PAGES[i + 1] };
}

/** The starter stub's source text, or null when the drill has none. */
export async function loadStarter(id: string): Promise<string | null> {
  const load = starterLoaders[`./${id}/starter.ts`];
  return load ? load() : null;
}

export type { Phase, RoadmapItem };
