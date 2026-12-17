import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { SceneNode } from '../../components/scene';
import { WideRegion } from '../../components/WideRegion';
import type { Pt } from '../../core/geometry';
import { minWidthForText } from '../../core/scale';
import type { SdFrame } from './frames';
import { type Growth, hasGrown, type NodeId } from './model';

const W = 640;
const H = 330;
/** The smallest text in the drawing (SceneNode's sub line), so the phone width keeps it at 8px or more. */
const SMALLEST_TEXT_PX = 10;
const DIAGRAM_MIN_WIDTH = minWidthForText(W, SMALLEST_TEXT_PX);
const SHARD_NAMES = ['Shard A', 'Shard B', 'Shard C'];
const SHARD_Y = [108, 170, 232];
const REPLICA_Y = [140, 200];
const FADE = { duration: 0.35 };

const AT: Record<'client' | 'lb' | 'api' | 'cache' | 'gen' | 'db', Pt> = {
  client: { x: 50, y: 170 },
  lb: { x: 152, y: 170 },
  api: { x: 264, y: 170 },
  cache: { x: 392, y: 46 },
  gen: { x: 264, y: 288 },
  db: { x: 410, y: 170 },
};
const REPLICA_X = 560;

/** A part that fades in the first time it appears. */
function Appear({ children }: { children: ReactNode }) {
  return <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={FADE}>{children}</motion.g>;
}

function Edge({ a, b, lit = false, label }: { a: Pt; b: Pt; lit?: boolean; label?: string }) {
  return (
    <Appear>
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={`scene-edge sdf-edge ${lit ? 'is-lit' : ''}`} />
      {label && <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 6} textAnchor="middle" className="sdf-edge-label">{label}</text>}
    </Appear>
  );
}

/**
 * The architecture, growing frame by frame: a black box, then the API, the data, and each
 * scaling step. Every box is drawn from `frame.growth`, so stepping back removes what was added.
 */
export function Diagram({ frame, servers }: { frame: SdFrame; servers: number }) {
  const { growth, lit, fail } = frame;
  const at = (g: Growth) => hasGrown(growth, g);
  const isLit = (id: NodeId) => lit.includes(id);
  const failing = (id: NodeId) => fail?.node === id;
  const sharded = at('shards');
  const dbLit = isLit('db') || isLit('shards');
  const dbFail = failing('db');
  const dbRows = sharded ? SHARD_Y : [AT.db.y];
  const replicaRows = sharded ? SHARD_Y : REPLICA_Y;
  const blackbox = !at('api');

  return (
    <WideRegion minWidth={DIAGRAM_MIN_WIDTH} noun="diagram">
      <svg className="sdf-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="The URL shortener architecture drawn so far">
        {at('lb') && (
          <Appear>
            <rect x={104} y={6} width={W - 108} height={H - 12} rx={16} className={`sdf-region ${failing('region') ? 'is-bad' : ''}`} />
            <text x={116} y={22} className="scene-zone">{failing('region') ? 'ONE REGION: ALL OF IT DOWN?' : 'ONE REGION'}</text>
          </Appear>
        )}

        {at('lb') ? (
          <>
            <Edge a={AT.client} b={AT.lb} lit={isLit('client') || isLit('lb')} />
            <Edge a={AT.lb} b={AT.api} lit={isLit('lb') && isLit('api')} />
          </>
        ) : (
          <Edge a={AT.client} b={AT.api} lit={isLit('client') && isLit('api')} />
        )}
        {at('data') && <Edge a={AT.api} b={AT.gen} lit={isLit('gen')} />}
        {at('data') && !sharded && <Edge a={AT.api} b={AT.db} lit={isLit('api') && isLit('db')} />}
        {sharded && dbRows.map((y) => <Edge key={`api-${y}`} a={AT.api} b={{ x: AT.db.x, y }} lit={dbLit} />)}
        {at('cache') && <Edge a={AT.api} b={AT.cache} lit={isLit('cache')} />}
        {at('replicas') && replicaRows.map((y, i) => (
          <Edge key={`rep-${y}`} a={{ x: AT.db.x, y: sharded ? dbRows[i] : AT.db.y }} b={{ x: REPLICA_X, y }} lit={isLit('replicas')} />
        ))}

        <SceneNode at={AT.client} w={88} h={46} title="Clients" sub={failing('client') ? fail?.note : 'browser, app'} variant={failing('client') ? 'bad' : 'default'} tone="hi" on={isLit('client')} />

        {at('lb') && (
          <Appear>
            <SceneNode at={AT.lb} w={60} h={46} title="LB" sub="spreads" tone="hi" on={isLit('lb')} />
          </Appear>
        )}

        <g className={blackbox ? 'sdf-blackbox' : undefined}>
          {at('lb') && [12, 6].map((d) => <rect key={d} x={AT.api.x - 52 + d} y={AT.api.y - 28 + d} width={104} height={56} rx={10} className="scene-node-box sdf-stack" />)}
          <SceneNode
            at={AT.api} w={104} h={56}
            title={blackbox ? 'Service' : 'API'}
            sub={blackbox ? 'a black box' : at('lb') ? `× ${servers} stateless` : 'stateless'}
            tone="hi" on={isLit('api')}
          />
        </g>

        {at('data') && (
          <Appear>
            <SceneNode at={AT.gen} w={124} h={46} title="Code generator" sub={failing('gen') ? fail?.note : 'makes the codes'} variant={failing('gen') ? 'bad' : 'default'} tone="hi" on={isLit('gen')} />
          </Appear>
        )}

        {at('cache') && (
          <Appear>
            <SceneNode at={AT.cache} w={96} h={46} title="Cache" sub={failing('cache') ? fail?.note : 'hot codes'} variant={failing('cache') ? 'bad' : 'default'} tone="hi" on={isLit('cache')} />
          </Appear>
        )}

        {at('data') && dbRows.map((y, i) => (
          <Appear key={`db-${i}`}>
            <SceneNode
              at={{ x: AT.db.x, y }} w={104} h={sharded ? 44 : 56}
              title={sharded ? SHARD_NAMES[i] : 'Database'}
              sub={dbFail ? fail?.note : sharded ? 'by code' : 'code → URL'}
              variant={dbFail ? 'bad' : 'default'}
              tone={sharded ? 'violet' : 'hi'}
              on={dbLit}
            />
          </Appear>
        ))}

        {at('replicas') && replicaRows.map((y) => (
          <Appear key={`replica-${y}`}>
            <SceneNode at={{ x: REPLICA_X, y }} w={92} h={40} title="Replica" sub="read copy" tone="hi" on={isLit('replicas')} />
          </Appear>
        ))}
      </svg>
    </WideRegion>
  );
}
