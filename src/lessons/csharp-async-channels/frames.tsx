import type { ReactNode } from 'react';
import { plural } from '../../core/format';
import type { Frame } from '../../core/types';
import {
  ITEM_COUNT, contextSteps, machineSteps, runPipe,
  type ContextStep, type ContextVariant, type MachineStep, type PipeEvent, type PipeFrame, type PipeOptions, type PriceInput,
} from './model';

export interface MachineView extends Frame { step: MachineStep }
export interface ContextView extends Frame { step: ContextStep }
export interface PipeView extends Frame { state: PipeFrame }

function machineCaption(step: MachineStep, input: PriceInput): ReactNode {
  switch (step.id) {
    case 'enter':
      return <>The method you wrote is now a stub: it creates a state machine on the stack, sets <code>state = -1</code> and starts it. The parameter became a field.</>;
    case 'check':
      return <><code>MoveNext</code> runs your code up to the await, then asks the awaiter: <code>IsCompleted</code>? {input === 'done' ? 'Yes.' : 'Not yet.'}</>;
    case 'park':
      return <>So it sets <code>state = 0</code>, saves the awaiter and registers itself. Only now is the struct copied to the heap, into an object that <em>is</em> the <code>Task&lt;int&gt;</code> you get back.</>;
    case 'skip':
      return <>Nothing to wait for, so it carries straight on: no state change, no heap copy of the state machine, no thread switch.</>;
    case 'return':
      return input === 'done'
        ? <>The caller gets a task that is already completed. An await on it will not suspend either.</>
        : <>MoveNext returns, the stub returns the pending task, and the thread is free. <code>fee</code> survives because it is a field, not a stack local.</>;
    case 'resume':
      return <>Later the price task completes and <code>MoveNext</code> is called again. With no context it usually runs right on the thread that completed that task, often a pool thread. <code>state == 0</code> sends it past the first half.</>;
    case 'getResult':
      return <><code>GetResult()</code> hands back the value (or rethrows the failure right here, which is why try/catch around an await works).</>;
    case 'finish':
      return input === 'done'
        ? <><code>state = -2</code>, then <code>SetResult(42)</code> completes the task before anyone has it, so there is nobody to wake.</>
        : <><code>state = -2</code>, then <code>SetResult(42)</code> completes the returned task, which wakes whoever awaited it.</>;
  }
}

export function machineFrames(input: PriceInput): MachineView[] {
  return machineSteps(input).map((step) => ({ step, say: machineCaption(step, input), hold: 1.5 }));
}

const CONTEXT_CAPTIONS: Record<ContextVariant, ReactNode[]> = {
  block: [
    <>A click handler on the UI thread calls an async method. UI frameworks give that thread a <code>SynchronizationContext</code>: a queue only it works through.</>,
    <><code>await</code> captures the current context: &ldquo;when the delay ends, post the rest of me back to that queue&rdquo;. Then it returns a pending task.</>,
    <><code>.Result</code> blocks the UI thread until the task completes. It is no longer reading its queue.</>,
    <>The delay ends. The rest of <code>GetAsync</code> is posted to the UI queue, behind the handler that is still running.</>,
    <><strong>Deadlock.</strong> The thread waits for the task; the task waits for the thread. The window freezes for good.</>,
  ],
  configure: [
    <>Same handler, still blocking. The only change is inside <code>GetAsync</code>.</>,
    <><code>ConfigureAwait(false)</code> means: do not post the rest of me back to the captured context.</>,
    <><code>.Result</code> still blocks the UI thread: the window cannot repaint meanwhile.</>,
    <>The delay ends and the rest of <code>GetAsync</code> runs on a pool thread. It completes the task without needing the UI thread.</>,
    <>The blocked thread wakes up. No deadlock, but the UI was frozen for the whole wait, and <em>every</em> await down the call chain has to do this.</>,
  ],
  await: [
    <>The handler is <code>async void</code> (the one place that is normal: an event handler) and awaits instead of blocking.</>,
    <><code>GetAsync</code> captures the context at its await, as before.</>,
    <>The handler awaits the pending task, so it captures the context too and returns. The UI thread is free.</>,
    <>The delay ends; the continuation is posted to the queue, and the free UI thread takes it.</>,
    <><code>return 1</code> completes the task, on the UI thread.</>,
    <>The handler resumes, also on the UI thread, so touching controls is safe. This is the fix: <code>await</code> all the way up.</>,
  ],
  server: [
    <>An ASP.NET Core endpoint. A pool thread runs it, and there is no <code>SynchronizationContext</code> at all.</>,
    <>With nothing to capture, the rest of the method runs on whichever thread completes the delay: here a pool thread.</>,
    <><code>.Result</code> blocks the request&rsquo;s thread.</>,
    <>Another pool thread runs the rest of <code>GetAsync</code> and completes the task.</>,
    <>It finishes, so the classic deadlock cannot happen here. But each waiting request held a thread for nothing; under load the pool runs short (starvation).</>,
  ],
};

export function contextFrames(v: ContextVariant): ContextView[] {
  return contextSteps(v).map((step, i) => ({ step, say: CONTEXT_CAPTIONS[v][i], hold: 1.6 }));
}

function eventText(e: PipeEvent, o: PipeOptions): string {
  switch (e.kind) {
    case 'start':
      return `${o.capacity === Infinity ? 'An unbounded channel' : `A channel bounded at ${o.capacity}`}: the producer offers an item every ${o.every === 1 ? 'tick' : plural(o.every, 'tick')}, the consumer needs ${plural(o.takes, 'tick')} for each.`;
    case 'write':
      return `#${e.item} is buffered.`;
    case 'handoff':
      return `The consumer was waiting, so #${e.item} goes straight to it.`;
    case 'block':
      return `No room: WriteAsync(#${e.item}) does not complete, so the producer is suspended at its await. That is backpressure.`;
    case 'unblock':
      return `A slot opened: #${e.item} moves in and the producer resumes.`;
    case 'drop':
      return e.item === e.written
        ? `Full: the new #${e.item} is thrown away, and the write still reports success.`
        : `Full: #${e.item} is evicted from the buffer to make room for #${e.written}. The write reports success.`;
    case 'take':
      return `The consumer takes #${e.item}.`;
    case 'finish':
      return `#${e.item} is done.`;
    case 'complete':
      return 'The producer calls Writer.Complete(): no more items. Buffered ones are still delivered.';
    case 'end':
      return `Buffer drained, so ReadAllAsync ends and the consumer's loop exits. ${ITEM_COUNT} items were offered.`;
    case 'hang':
      return 'Nobody called Writer.Complete(), so ReadAllAsync keeps waiting for an item that will never come. The consumer never finishes.';
  }
}

export function pipeFrames(o: PipeOptions): PipeView[] {
  // A tick where nothing happens keeps the previous caption, which is still true.
  return runPipe(o).map((state) => ({ state, say: state.events.length ? state.events.map((e) => eventText(e, o)).join(' ') : undefined }));
}
