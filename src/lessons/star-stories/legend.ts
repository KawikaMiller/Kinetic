import { toneVar } from '../../core/tone';
import { PARTS } from './model';

export const PART_LEGEND = PARTS.map((p) => ({ color: toneVar(p.tone), label: p.name }));
