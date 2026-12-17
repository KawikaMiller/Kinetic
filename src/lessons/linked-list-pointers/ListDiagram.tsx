import { motion } from 'motion/react';
import { useArrowMarker } from '../../components/ArrowMarker';
import { pillWidth } from '../../core/geometry';
import { SPRING } from '../../core/motion';
import type { Tone } from '../../core/tone';
import { arrowFor, BOX_H, BOX_W, nodeOrigin, TAG_H, tagPosition, VAL_W } from './layout';
import type { ListNode, Step } from './model';

export interface TagSpec {
  name: string;
  tone: Tone;
}

const ARROW_FADE = { duration: 0.35 };
const TAG_CHAR_W = 7.4;
const TAG_PAD = 14;

/**
 * The list as boxes and arrows. Every box has a value cell and a `next` cell; each pointer
 * variable is a tag stacked above the node it points at (tags are listed nearest-first).
 * Nodes that no root variable can reach are drawn dashed red with a label.
 */
export function ListDiagram({
  step, tags, width, height, orphanWord, ariaLabel,
}: {
  step: Step;
  tags: readonly TagSpec[];
  width: number;
  height: number;
  /** What an unreachable node is called on screen: "lost", "garbage". */
  orphanWord: string;
  ariaLabel: string;
}) {
  const plain = useArrowMarker('var(--muted)', { size: 6 });
  const fresh = useArrowMarker('var(--hi)', { size: 6 });
  const faded = useArrowMarker('var(--bad)', { size: 6 });
  const byId = new Map(step.nodes.map((n) => [n.id, n]));
  const orphans = new Set(step.orphans);
  const tagsAt = (id: string) => tags.filter((t) => step.vars[t.name] === id);
  const arrowMarker = (n: ListNode) => (n.id === step.touched ? fresh : orphans.has(n.id) ? faded : plain);

  return (
    <svg className="lp-svg" viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: width * 1.4 }} role="img" aria-label={ariaLabel}>
      {plain.def}
      {fresh.def}
      {faded.def}
      {step.nodes.length === 0 && (
        <text className="lp-empty" x={width / 2} y={height / 2} textAnchor="middle">
          The list is empty: head is null.
        </text>
      )}
      {step.nodes.map((n) => {
        const arrow = arrowFor(n, n.next === null ? null : (byId.get(n.next) ?? null));
        const marker = arrowMarker(n);
        const cls = n.id === step.touched ? 'is-fresh' : orphans.has(n.id) ? 'is-orphan' : '';
        return (
          <g key={`arrow-${n.id}`} className={`lp-arrow ${cls}`}>
            <motion.path
              d={arrow.d}
              initial={{ d: arrow.d, opacity: 0 }}
              animate={{ d: arrow.d, opacity: 1 }}
              transition={ARROW_FADE}
              markerEnd={n.next === null ? undefined : marker.url}
            />
            {arrow.nullAt && (
              <text className="lp-null" x={arrow.nullAt.x} y={arrow.nullAt.y} textAnchor="middle">
                null
              </text>
            )}
          </g>
        );
      })}
      {step.nodes.map((n) => {
        const o = nodeOrigin(n);
        const stack = tagsAt(n.id);
        const lead = stack[0];
        const lost = orphans.has(n.id);
        return (
          <motion.g
            key={n.id}
            initial={{ x: o.x, y: o.y, opacity: 0 }}
            animate={{ x: o.x, y: o.y, opacity: 1 }}
            transition={SPRING.soft}
            className={`lp-node ${lost ? 'is-orphan' : lead ? `tone-${lead.tone}` : ''} ${n.role ? `is-${n.role}` : ''}`}
          >
            <rect className="lp-box" width={BOX_W} height={BOX_H} rx={7} />
            <line className="lp-divider" x1={VAL_W} x2={VAL_W} y1={0} y2={BOX_H} />
            <text className="lp-val" x={VAL_W / 2} y={BOX_H / 2 + 5} textAnchor="middle">
              {n.role === 'dummy' ? 'dummy' : n.value}
            </text>
            <circle className="lp-dot" cx={VAL_W + (BOX_W - VAL_W) / 2} cy={BOX_H / 2} r={3.5} />
            {lost && (
              <text className="lp-lost" x={VAL_W / 2} y={BOX_H + 15} textAnchor="middle">
                {orphanWord}
              </text>
            )}
          </motion.g>
        );
      })}
      {step.nodes.flatMap((n) =>
        tagsAt(n.id).map((tag, k) => {
          const at = tagPosition(n, k);
          const w = pillWidth(tag.name, TAG_CHAR_W, TAG_PAD);
          return (
            <motion.g
              key={`${tag.name}`}
              className={`lp-tag tone-${tag.tone}`}
              initial={{ x: at.x - w / 2, y: at.y }}
              animate={{ x: at.x - w / 2, y: at.y }}
              transition={SPRING.snappy}
            >
              <rect width={w} height={TAG_H} rx={TAG_H / 2} />
              <text x={w / 2} y={TAG_H / 2 + 4} textAnchor="middle">
                {tag.name}
              </text>
            </motion.g>
          );
        }),
      )}
    </svg>
  );
}
