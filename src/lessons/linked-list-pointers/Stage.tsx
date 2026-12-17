import { useMemo, useState, type ReactNode } from 'react';
import { CodePanel } from '../../components/CodePanel';
import { Tray } from '../../components/Panel';
import { useScenePicker } from '../../components/ScenePicker';
import { Button, Hint, Segmented, Slider, Stat, Stats } from '../../components/ui';
import { mulberry32 } from '../../core/random';
import type { Tone } from '../../core/tone';
import { Board } from './Board';
import {
  DELETE_CODE, DELETE_HEAD_CODE, INSERT_CODE, INSERT_WRONG_CODE, MERGE_CODE, MERGE_NO_DUMMY_CODE, MERGE_NO_DUMMY_SPECIAL, NTH_CODE, REVERSE_CODE, REVERSE_WRONG_CODE,
} from './code';
import { deleteFrames, deleteHeadFrames, insertFrames, mergeFrames, nthFrames, reverseFrames, type ListFrame } from './frames';
import { columnGap, MAX_LIST, randomSorted, randomValues, type Order } from './model';
import './styles.css';

type Scene = 'reverse' | 'splice' | 'merge' | 'nth';

const ORDER_OPTIONS = [
  { value: 'right', label: 'Right order' },
  { value: 'wrong', label: 'Wrong order' },
] as const;

const tag = (name: string, tone: Tone) => ({ name, tone });
const REVERSE_TAGS = [tag('curr', 'hi'), tag('prev', 'info'), tag('next', 'violet'), tag('head', 'dim'), tag('result', 'ok')];
const INSERT_TAGS = [tag('node', 'hi'), tag('newNode', 'violet'), tag('head', 'dim')];
const DELETE_TAGS = [tag('node', 'hi'), tag('head', 'dim')];
const HEAD_TAGS = [tag('head', 'hi')];
const MERGE_TAGS = [tag('tail', 'hi'), tag('a', 'info'), tag('b', 'violet'), tag('result', 'ok')];
const NTH_TAGS = [tag('fast', 'violet'), tag('slow', 'info'), tag('result', 'ok')];

const lostStat = (f: ListFrame) => <Stat label="Lost nodes" value={f.orphans.length} color={f.orphans.length ? 'var(--bad)' : 'var(--ok)'} sub="unreachable from any variable" />;

const lostOnly = (f: ListFrame) => <Stats>{lostStat(f)}</Stats>;

const MEMORY_NOTE = 'Boxes sit in a row only to be drawn. In memory the nodes can be anywhere; only the arrows give the order.';

export function Stage() {
  const [scene, picker] = useScenePicker<Scene>({
    label: 'Scene',
    options: [
      { value: 'reverse', label: 'Reverse' },
      { value: 'splice', label: 'Splice' },
      { value: 'merge', label: 'Merge' },
      { value: 'nth', label: 'Remove n-th' },
    ],
    initial: 'reverse',
  });
  switch (scene) {
    case 'reverse':
      return <ReverseScene picker={picker} />;
    case 'splice':
      return <SpliceScene picker={picker} />;
    case 'merge':
      return <MergeScene picker={picker} />;
    case 'nth':
      return <NthScene picker={picker} />;
  }
}

const LENGTH_MIN = 0;

function ReverseScene({ picker }: { picker: ReactNode }) {
  const [order, setOrder] = useState<Order>('right');
  const [count, setCount] = useState(4);
  const [seed, setSeed] = useState(1);
  const values = useMemo(() => randomValues(count, seed), [count, seed]);
  const frames = useMemo(() => reverseFrames(values, order), [values, order]);
  return (
    <Board
      frames={frames}
      code={order === 'right' ? REVERSE_CODE : REVERSE_WRONG_CODE}
      tags={REVERSE_TAGS}
      orphanWord="lost"
      ariaLabel={`Linked list of ${count} nodes being reversed in place`}
      stats={lostOnly}
      controls={[
        <>
          {picker}
          <Segmented label="Loop body" value={order} onChange={setOrder} options={[...ORDER_OPTIONS]} />
        </>,
        <>
          <Slider label="Nodes" value={count} min={LENGTH_MIN} max={MAX_LIST} onChange={setCount} />
          <Button onClick={() => setSeed((s) => s + 1)}>New values</Button>
          <Hint>{MEMORY_NOTE}</Hint>
        </>,
      ]}
    />
  );
}

type SpliceMode = 'insert' | 'delete' | 'head';
const SPLICE_LENGTH = 4;

function SpliceScene({ picker }: { picker: ReactNode }) {
  const [mode, setMode] = useState<SpliceMode>('insert');
  const [order, setOrder] = useState<Order>('right');
  const [position, setPosition] = useState(1);
  const [seed, setSeed] = useState(1);
  const values = useMemo(() => randomValues(SPLICE_LENGTH, seed), [seed]);
  const maxPosition = mode === 'insert' ? SPLICE_LENGTH - 1 : SPLICE_LENGTH - 2;
  const at = Math.min(position, maxPosition);
  const frames = useMemo(() => {
    if (mode === 'insert') return insertFrames(values, at, order);
    return mode === 'delete' ? deleteFrames(values, at) : deleteHeadFrames(values);
  }, [mode, values, at, order]);
  const code = mode === 'insert' ? (order === 'right' ? INSERT_CODE : INSERT_WRONG_CODE) : mode === 'delete' ? DELETE_CODE : DELETE_HEAD_CODE;
  const tags = mode === 'insert' ? INSERT_TAGS : mode === 'delete' ? DELETE_TAGS : HEAD_TAGS;
  return (
    <Board
      frames={frames}
      code={code}
      tags={tags}
      orphanWord={mode === 'insert' ? 'lost' : 'garbage'}
      ariaLabel={`Linked list of ${SPLICE_LENGTH} nodes being spliced`}
      stats={lostOnly}
      controls={[
        <>
          {picker}
          <Segmented
            label="Splice"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'insert', label: 'Insert after' },
              { value: 'delete', label: 'Delete after' },
              { value: 'head', label: 'Delete the head' },
            ]}
          />
        </>,
        <>
          {mode === 'insert' && <Segmented label="Order" value={order} onChange={setOrder} options={[...ORDER_OPTIONS]} />}
          {mode !== 'head' && <Slider label={mode === 'insert' ? 'Insert after node #' : 'Delete the node after #'} value={at} min={0} max={maxPosition} onChange={setPosition} format={(v) => String(v + 1)} />}
          <Button onClick={() => setSeed((s) => s + 1)}>New values</Button>
          <Hint>{MEMORY_NOTE}</Hint>
        </>,
      ]}
    />
  );
}

interface MergeCase {
  label: string;
  a: number[];
  b: number[];
}

const MERGE_PRESETS: Record<string, MergeCase> = {
  mixed: { label: 'Interleaved', a: [1, 4, 6], b: [2, 3, 7] },
  runout: { label: 'One runs out', a: [1, 2, 3], b: [5, 6] },
  empty: { label: 'A is empty', a: [], b: [2, 5, 8] },
  ties: { label: 'Ties', a: [2, 4], b: [2, 5] },
};
const MERGE_SIZE_MAX = 3;

function MergeScene({ picker }: { picker: ReactNode }) {
  const [preset, setPreset] = useState<string>('mixed');
  const [seed, setSeed] = useState(1);
  const merge = useMemo(() => {
    if (preset !== 'random') return MERGE_PRESETS[preset];
    const rnd = mulberry32(seed);
    const size = () => Math.floor(rnd() * (MERGE_SIZE_MAX + 1));
    return { label: 'Random', a: randomSorted(size(), rnd), b: randomSorted(size(), rnd) };
  }, [preset, seed]);
  const frames = useMemo(() => mergeFrames(merge.a, merge.b), [merge]);
  const total = merge.a.length + merge.b.length;
  return (
    <Board
      frames={frames}
      code={MERGE_CODE}
      tags={MERGE_TAGS}
      orphanWord="lost"
      ariaLabel={`Merging a list of ${merge.a.length} and a list of ${merge.b.length} sorted nodes`}
      stats={(f) => (
        <Stats>
          <Stat label="Nodes in result" value={f.nodes.filter((n) => n.row === 2 && n.role !== 'dummy').length} color="var(--ok)" sub={`of ${total}`} />
          {lostStat(f)}
          <Stat label="Special cases" value={0} color="var(--ok)" sub="the dummy removed them" />
        </Stats>
      )}
      controls={[
        <>
          {picker}
          <Segmented
            label="Lists"
            value={preset}
            onChange={setPreset}
            options={[...Object.entries(MERGE_PRESETS).map(([value, p]) => ({ value, label: p.label })), { value: 'random', label: 'Random' }]}
          />
          <Button
            onClick={() => {
              setPreset('random');
              setSeed((s) => s + 1);
            }}
          >
            New random lists
          </Button>
        </>,
        <Hint>The nodes slide into the result row only so you can see the order. In memory nothing moves: only the arrows change.</Hint>,
      ]}
      below={
        <Tray label="The same merge without a dummy" labelWeight="regular" stack ariaLabel="The same merge without a dummy">
          <CodePanel lines={MERGE_NO_DUMMY_CODE} stateOf={(i) => ((MERGE_NO_DUMMY_SPECIAL as readonly number[]).includes(i) ? 'bad' : 'idle')} gutter="none" />
          <Hint>Red lines are special cases the dummy makes unnecessary: an empty list, and choosing the first node by hand.</Hint>
        </Tray>
      }
    />
  );
}

const NTH_LENGTH_MIN = 2;

function NthScene({ picker }: { picker: ReactNode }) {
  const [count, setCount] = useState(5);
  const [n, setN] = useState(2);
  const [seed, setSeed] = useState(1);
  const values = useMemo(() => randomValues(count, seed), [count, seed]);
  const nth = Math.min(n, count);
  const frames = useMemo(() => nthFrames(values, nth), [values, nth]);
  return (
    <Board
      frames={frames}
      code={NTH_CODE}
      tags={NTH_TAGS}
      orphanWord="removed"
      ariaLabel={`Removing node ${nth} from the end of a list of ${count} nodes`}
      stats={(f) => (
        <Stats>
          <Stat label="Gap, fast to slow" value={f.vars.fast != null && f.vars.slow != null ? columnGap(f, 'fast', 'slow') : '–'} color="var(--violet)" sub={`target n = ${nth}`} />
          <Stat label="Passes over the list" value={1} color="var(--ok)" sub="no length needed" />
        </Stats>
      )}
      controls={[
        <>
          {picker}
          <Slider label="Nodes" value={count} min={NTH_LENGTH_MIN} max={MAX_LIST} onChange={setCount} />
          <Slider label="n (from the end)" value={nth} min={1} max={count} onChange={setN} />
        </>,
        <>
          <Button onClick={() => setN(count)}>Remove the head</Button>
          <Button onClick={() => setSeed((s) => s + 1)}>New values</Button>
          <Hint>n = 1 is the last node. n = the length is the head, the edge case the dummy handles.</Hint>
        </>,
      ]}
    />
  );
}
