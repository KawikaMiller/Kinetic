import { PHASES, ROADMAP_ITEMS, type Phase, type RoadmapItem } from './roadmap.ts';
import type { DrillMeta } from './types.ts';

// Every folder under src/drills with a meta.ts is a built drill. The tiny metadata loads with the
// page; the starter text and the test cases are fetched only when a drill is opened or run.
const metaModules = import.meta.glob<{ default: DrillMeta }>('./*/meta.ts', { eager: true });
const starterLoaders = import.meta.glob<string>('./*/starter.ts', { query: '?raw', import: 'default' });

const byId = new Map<string, DrillMeta>();
for (const [path, mod] of Object.entries(metaModules)) byId.set(path.split('/')[1], mod.default);

/** Built drills in roadmap order (the order to practise them in). */
export const DRILLS: DrillMeta[] = ROADMAP_ITEMS.flatMap((item) => {
  const meta = byId.get(item.id);
  return meta ? [meta] : [];
});

export const findDrill = (id: string): DrillMeta | undefined => byId.get(id);
export const isDrillBuilt = (id: string) => byId.has(id);

/** Drills that practise a lesson, in roadmap order. */
export const drillsForLesson = (lessonId: string): DrillMeta[] => DRILLS.filter((d) => d.lessonId === lessonId);

/** The roadmap entry a drill sits in (its phase and neighbours), if it has one. */
export function phaseOf(id: string): Phase | undefined {
  return PHASES.find((p) => p.items.some((i) => i.id === id));
}

export function neighbours(id: string): { prev?: DrillMeta; next?: DrillMeta } {
  const i = DRILLS.findIndex((d) => d.id === id);
  return { prev: DRILLS[i - 1], next: DRILLS[i + 1] };
}

/** The starter stub's source text, or null when the drill has none. */
export async function loadStarter(id: string): Promise<string | null> {
  const load = starterLoaders[`./${id}/starter.ts`];
  return load ? load() : null;
}

export type { Phase, RoadmapItem };
