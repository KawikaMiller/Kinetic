import { motion } from 'motion/react';
import { useMemo, useState, type ReactNode } from 'react';
import { CallStackPanel } from '../../components/CallStackPanel';
import { CodePanel } from '../../components/CodePanel';
import { useScenePicker } from '../../components/ScenePicker';
import { StageFrame } from '../../components/StageFrame';
import { Hint, Legend, Provenance, ProvenanceRow, Segmented, Stat, Stats, Toggle } from '../../components/ui';
import { plural } from '../../core/format';
import { SPRING } from '../../core/motion';
import { usePlayer } from '../../core/usePlayer';
import { contextFrames, machineFrames, pipeFrames } from './frames';
import {
  CONTEXT_CODE, FEE, FULL_MODES, ITEM_COUNT, MACHINE_CODE, PRICE, SOURCE_CODE, hasContext,
  type ContextStep, type ContextVariant, type FullMode, type MachineStep, type PipeFrame, type PriceInput,
} from './model';
import './styles.css';

type SceneId = 'machine' | 'context' | 'channel';

export function Stage() {
  const [scene, picker] = useScenePicker<SceneId>({
    label: 'Scene',
    options: [
      { value: 'machine', label: 'What await compiles to' },
      { value: 'context', label: 'Where it resumes' },
      { value: 'channel', label: 'Channels and backpressure' },
    ],
    initial: 'machine',
  });
  if (scene === 'machine') return <MachineScene picker={picker} />;
  if (scene === 'context') return <ContextScene picker={picker} />;
  return <ChannelScene picker={picker} />;
}

/* ---------- the state machine ---------- */

function MachineScene({ picker }: { picker: ReactNode }) {
  const [input, setInput] = useState<PriceInput>('pending');
  const frames = useMemo(() => machineFrames(input), [input]);
  const player = usePlayer(frames);
  const { step } = player.frame;
  return (
    <StageFrame
      player={player}
      height={520}
      legend={
        <Legend
          items={[
            { color: 'var(--hi)', label: 'running now' },
            { color: 'var(--violet)', label: 'the state machine object' },
            { color: 'var(--ok)', label: 'task completed' },
            { color: 'var(--info)', label: 'task pending' },
          ]}
        />
      }
      controls={[
        picker,
        <Segmented
          key="i"
          label="priceTask when called"
          value={input}
          onChange={setInput}
          options={[{ value: 'pending', label: 'still pending' }, { value: 'done', label: 'already completed' }]}
        />,
      ]}
    >
      <div className="cac stage-pad">
        <div className="cac-row">
          <CodePanel className="cac-code" title="You write" lines={SOURCE_CODE} active={step.source} />
          <CodePanel className="cac-code cac-compiled" title="The compiler builds (condensed)" lines={MACHINE_CODE} active={step.machine} />
        </div>
        <div className="cac-row">
          <div className="cac-side">
            <CallStackPanel
              title="This thread's stack"
              minHeight={150}
              frames={[...step.stack].reverse().map((name, i) => ({ id: name, name, state: i === 0 ? 'running' : 'idle' }))}
              empty="free"
            />
          </div>
          <MachineBox step={step} />
        </div>
        <ProvenanceRow><Provenance kind="scripted">a scripted walk-through: no C# runs here</Provenance></ProvenanceRow>
        <Hint block>
          Shown is the Release build, where the state machine is a struct; a Debug build makes it a class. Names are shortened from forms such as{' '}
          <code>&lt;TotalAsync&gt;d__0</code>. Small results such as 1 reuse a cached completed task; {PRICE + FEE} does not.
        </Hint>
      </div>
    </StageFrame>
  );
}

function MachineBox({ step }: { step: MachineStep }) {
  const fields = [
    ['state', String(step.state)],
    ['priceTask', step.priceTask === 'completed' ? `completed, ${PRICE}` : 'pending'],
    ['fee', step.fee === null ? '0 (not set)' : String(step.fee)],
    ['saved', step.savedAwaiter ? 'awaiter' : 'empty'],
  ];
  const task = step.task === 'none' ? 'not handed out yet' : step.task === 'pending' ? 'pending' : `completed: ${PRICE + FEE}`;
  return (
    <div className="cac-machine">
      <div className="cac-homes">
        {(['stack', 'heap'] as const).map((home) => (
          <div key={home} className={`cac-home ${step.home === home ? 'is-here' : ''}`}>
            <span className="cac-label">on the {home}</span>
            {step.home === home && (
              <motion.div layoutId="cac-struct" transition={SPRING.soft} className="cac-struct">
                {fields.map(([name, value]) => (
                  <div key={name} className="cac-field"><span>{name}</span><code>{value}</code></div>
                ))}
              </motion.div>
            )}
          </div>
        ))}
      </div>
      {step.home === 'gone' && <p className="cac-gone">The struct went away with the stub&apos;s stack frame.</p>}
      <div className={`cac-task is-${step.task}`}>Task&lt;int&gt;: {task}</div>
    </div>
  );
}

/* ---------- where does it resume ---------- */

const VARIANTS: { value: ContextVariant; label: string }[] = [
  { value: 'block', label: '.Result on the UI thread' },
  { value: 'configure', label: '+ ConfigureAwait(false)' },
  { value: 'await', label: 'await all the way' },
  { value: 'server', label: '.Result in ASP.NET Core' },
];

function ContextScene({ picker }: { picker: ReactNode }) {
  const [variant, setVariant] = useState<ContextVariant>('block');
  const frames = useMemo(() => contextFrames(variant), [variant]);
  const player = usePlayer(frames);
  const { step } = player.frame;
  return (
    <StageFrame
      player={player}
      height={420}
      legend={
        <Legend
          items={[
            { color: 'var(--hi)', label: 'running now' },
            { color: 'var(--info)', label: 'the rest of GetAsync, waiting to run' },
            { color: 'var(--orange)', label: 'thread blocked' },
            { color: 'var(--bad)', label: 'deadlock' },
            { color: 'var(--ok)', label: 'thread free; task done' },
          ]}
        />
      }
      controls={[picker, <Segmented key="v" label="Code" value={variant} onChange={setVariant} options={VARIANTS} />]}
    >
      <div className="cac stage-pad">
        <div className="cac-row">
          <CodePanel className="cac-code" title="Code" lines={CONTEXT_CODE[variant]} active={step.lines} />
          <ContextBoard step={step} variant={variant} />
        </div>
        <ProvenanceRow><Provenance kind="scripted">a scripted walk-through: no C# runs here</Provenance></ProvenanceRow>
        <Hint block>
          WPF, WinForms, MAUI and classic ASP.NET install a context; console apps and ASP.NET Core do not. Task.Delay stands in for real I/O. No thread sits and waits
          for it: a timer or the operating system reports when it is done.
        </Hint>
      </div>
    </StageFrame>
  );
}

function Rest() {
  return <motion.span layoutId="cac-rest" transition={SPRING.soft} className="cac-rest">rest of GetAsync</motion.span>;
}

function ContextBoard({ step, variant }: { step: ContextStep; variant: ContextVariant }) {
  const main = hasContext(variant) ? 'UI thread' : 'request thread (pool)';
  return (
    <div className="cac-board">
      <div className={`cac-lane is-${step.main.status}`}>
        <span className="cac-label">{main}: {step.main.status}</span>
        <span>{step.main.doing}</span>
        {step.rest === 'thread' && <Rest />}
      </div>
      {hasContext(variant) ? (
        <div className="cac-lane">
          <span className="cac-label">UI queue (SynchronizationContext)</span>
          {step.rest === 'queue' ? <Rest /> : <span className="cac-faint">empty</span>}
        </div>
      ) : (
        <div className="cac-lane is-none"><span className="cac-label">SynchronizationContext</span><span className="cac-faint">null</span></div>
      )}
      <div className="cac-lane">
        <span className="cac-label">waiting on the delay</span>
        {step.rest === 'delay' ? <Rest /> : <span className="cac-faint">nothing</span>}
      </div>
      <div className={`cac-lane ${step.rest === 'pool' ? 'is-running' : ''}`}>
        <span className="cac-label">thread pool</span>
        {step.rest === 'pool' ? <><Rest /><span>{step.pool}</span></> : <span className="cac-faint">no work for this call</span>}
      </div>
      <div className={`cac-task is-${step.task}`}>task from GetAsync: {step.task === 'none' ? 'not created' : step.task === 'pending' ? 'pending' : 'completed'}</div>
    </div>
  );
}

/* ---------- channels ---------- */

const CAPACITIES = [1, 3, Infinity];
const SPEEDS = [1, 3];

function ChannelScene({ picker }: { picker: ReactNode }) {
  const [capacity, setCapacity] = useState(3);
  const [mode, setMode] = useState<FullMode>('Wait');
  const [every, setEvery] = useState(1);
  const [takes, setTakes] = useState(3);
  const [complete, setComplete] = useState(true);
  const frames = useMemo(() => pipeFrames({ capacity, mode, every, takes, complete }), [capacity, mode, every, takes, complete]);
  const player = usePlayer(frames, { interval: 1100 });
  const { state } = player.frame;
  const bounded = capacity !== Infinity;
  return (
    <StageFrame
      player={player}
      height={400}
      stats={
        <Stats>
          <Stat label="Processed" value={state.processed.length} color="var(--ok)" />
          <Stat label="Dropped" value={state.buffer.dropped.length} color={state.buffer.dropped.length ? 'var(--bad)' : undefined} />
          <Stat label="Most buffered" value={state.peak} />
          <Stat label="Producer suspended" value={plural(state.blockedTicks, 'tick')} />
        </Stats>
      }
      legend={
        <Legend
          items={[
            { color: 'var(--info)', label: 'item on its way' },
            { color: 'var(--hi)', label: 'being processed' },
            { color: 'var(--orange)', label: 'held by a suspended producer' },
            { color: 'var(--ok)', label: 'done' },
            { color: 'var(--bad)', label: 'dropped' },
          ]}
        />
      }
      controls={[
        picker,
        <>
          <Segmented label="Capacity" value={capacity} onChange={setCapacity} options={CAPACITIES.map((c) => ({ value: c, label: c === Infinity ? 'unbounded' : String(c) }))} />
          {bounded && <Segmented label="FullMode" value={mode} onChange={setMode} options={FULL_MODES.map((m) => ({ value: m, label: m }))} />}
        </>,
        <>
          <Segmented label="Producer offers every" value={every} onChange={setEvery} options={SPEEDS.map((s) => ({ value: s, label: plural(s, 'tick') }))} />
          <Segmented label="Consumer needs" value={takes} onChange={setTakes} options={SPEEDS.map((s) => ({ value: s, label: plural(s, 'tick') }))} />
          <Toggle label="Writer.Complete()" value={complete} onChange={setComplete} off="Forgotten" on="Called" />
        </>,
      ]}
    >
      <div className="cac stage-pad">
        <CodePanel title="One producer, one consumer" lines={channelCode(capacity, mode, complete)} />
        <Pipe state={state} capacity={capacity} />
        <ProvenanceRow><Provenance kind="simulated">a tick-by-tick model: no C# runs here</Provenance></ProvenanceRow>
        <Hint block>
          Ticks are illustrative: the model only reproduces which items a .NET channel keeps, drops or makes the writer wait for. TryWrite never waits: on a full
          channel in Wait mode it returns false, and ignoring that loses the item.
        </Hint>
      </div>
    </StageFrame>
  );
}

function channelCode(capacity: number, mode: FullMode, complete: boolean): string[] {
  const create = capacity === Infinity
    ? ['var channel = Channel.CreateUnbounded<int>();']
    : ['var channel = Channel.CreateBounded<int>(new BoundedChannelOptions(' + capacity + ')', `    { FullMode = BoundedChannelFullMode.${mode} });`];
  const write = ['foreach (var job in jobs)', '    await channel.Writer.WriteAsync(job);'];
  const body = complete ? ['try', '{', ...write.map((l) => `    ${l}`), '}', 'finally { channel.Writer.Complete(); }'] : write;
  return [
    ...create,
    'var producer = Task.Run(async () =>   // its own task',
    '{',
    ...body.map((l) => `    ${l}`),
    '});',
    'await foreach (var job in channel.Reader.ReadAllAsync())',
    '    await HandleAsync(job);',
    'await producer;                       // surface its errors',
  ];
}

function Item({ n, tone }: { n: number; tone: 'info' | 'hi' | 'orange' | 'ok' | 'bad' }) {
  return <motion.span layoutId={`cac-item-${n}`} transition={SPRING.firm} className={`cac-item is-${tone}`}>{n}</motion.span>;
}

function Pipe({ state, capacity }: { state: PipeFrame; capacity: number }) {
  const { items, waiting, dropped } = state.buffer;
  const slots = capacity === Infinity ? Math.max(items.length, 1) : capacity;
  const producer = waiting !== null ? 'suspended in WriteAsync' : state.completed ? 'completed the writer' : state.produced === ITEM_COUNT ? 'finished; writer still open' : 'producing';
  const consumer = state.working !== null ? 'processing' : state.ended ? 'loop ended' : 'awaiting an item';
  return (
    <div className="cac-pipe">
      <div className={`cac-lane ${waiting !== null ? 'is-blocked' : ''}`}>
        <span className="cac-label">producer</span>
        <span>{producer}</span>
        {waiting !== null && <Item key={waiting} n={waiting} tone="orange" />}
      </div>
      <div className="cac-lane cac-buffer">
        <span className="cac-label">channel buffer {capacity === Infinity ? `(${items.length}, no limit)` : `(${items.length} of ${capacity})`}</span>
        <div className="cac-slots">
          {Array.from({ length: slots }, (_, i) => (
            <span key={i} className="cac-slot">{items[i] !== undefined && <Item key={items[i]} n={items[i]} tone="info" />}</span>
          ))}
        </div>
      </div>
      <div className={`cac-lane ${state.working !== null ? 'is-running' : ''}`}>
        <span className="cac-label">consumer</span>
        <span>{consumer}</span>
        {state.working !== null && <Item key={state.working} n={state.working} tone="hi" />}
      </div>
      <div className="cac-bin">
        <span className="cac-label">done</span>
        {state.processed.map((n) => <Item key={n} n={n} tone="ok" />)}
      </div>
      <div className="cac-bin">
        <span className="cac-label">dropped</span>
        {dropped.map((n) => <Item key={n} n={n} tone="bad" />)}
      </div>
    </div>
  );
}
