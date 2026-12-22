import type { LessonModule } from '../../core/types';
import { Stage } from './Stage';

const lesson: LessonModule = {
  Stage,
  summary: {
    tldr: 'The C# compiler turns an async method into a state machine; `await` decides where the rest of the method runs; and a bounded `Channel<T>` makes a fast producer wait for a slow consumer.',
    what: 'Each await is a point where the method can return and later be called again: locals that must survive become fields, and a number records where to continue. When it continues, `await` on a Task posts the rest to the SynchronizationContext it captured, if there was one. With none, the rest usually runs right on the thread that completed the task, which is often a thread-pool thread. A `Channel<T>` is an awaitable queue between a producer and a consumer; giving it a capacity decides what happens when the consumer cannot keep up.',
    analogy: 'You put a bookmark in a recipe while the oven runs (the state machine), and decide whether only you may finish the dish or anyone in the kitchen can (the context). The channel is the serving hatch: when it has room for three plates, the cook has to wait.',
    useCases: [
      'Fixing a WPF or WinForms window that freezes forever on .Result or .Wait()',
      'Reading a stack trace or profiler that shows MoveNext and names like <Method>d__0',
      'Handing work from web requests to a background service without unbounded memory growth',
      'Choosing between waiting and dropping when telemetry or UI updates arrive too fast',
    ],
    why: '`async-await-coroutines` explains what suspending means in any language. In C# the practical questions are which thread continues, why one line of blocking can hang an app, and what stops a queue from eating the heap. All three come up in interviews and in production incidents.',
    watch: 'In What await compiles to, yellow marks the lines and stack frame running now, the violet box is the state machine (it moves from the stack to the heap), and the task turns from a blue outline (pending) to green (completed). In Where it resumes, the blue chip is the rest of GetAsync; a thread is outlined yellow when running, green when free, orange when blocked and red when deadlocked. In Channels, blue squares are buffered, yellow is being processed, orange is held by a suspended producer, green is done and red was dropped.',
  },
  tryThis: [
    'In What await compiles to, step with priceTask still pending, then switch to already completed: the state machine never leaves the stack.',
    'In Where it resumes, watch `.Result` deadlock, then add `ConfigureAwait(false)` or switch to ASP.NET Core: the blue chip goes to the thread pool instead of the UI queue.',
    'In Channels, keep the consumer slow and switch capacity from 3 to unbounded: the producer never waits and the buffer just grows.',
    'Set FullMode to DropOldest, then DropNewest, then DropWrite, and compare which numbers end up red.',
    'With FullMode on Wait, set `Writer.Complete()` to Forgotten: everything is processed, yet the consumer never finishes.',
  ],
  keyIdeas: [
    'An async method is a state machine: it runs synchronously until an await on something unfinished.',
    'Blocking a context thread on a task can deadlock: it does whenever an await still needs that context.',
    'await all the way is the fix. ConfigureAwait(false) is for library code that does not need the context.',
    'Bound your channels, choose what happens when full, and call Complete() so readers can stop.',
  ],
  quiz: [
    {
      q: 'An async method awaits a task that has already completed. What happens at that await?',
      options: [
        'It carries straight on, on the same thread',
        'It always yields to the thread pool first',
        'It posts the rest of the method to a queue',
        'It blocks the thread for one timer tick',
      ],
      answer: 0,
      why: 'The compiled code checks IsCompleted first. If it is true there is no suspension and no thread switch, so an async method can run start to finish synchronously. It also means ConfigureAwait(false) on a completed task does not move you off the UI thread.',
    },
    {
      q: 'Why does `GetAsync().Result` on a UI thread deadlock when GetAsync awaits normally?',
      options: [
        'The continuation needs the blocked thread',
        '`.Result` starts a second copy of the async method',
        'The thread pool refuses work sent by a UI thread',
        '`Task.Delay` cannot fire while the window stays open',
      ],
      answer: 0,
      why: 'The await inside GetAsync captured the UI context, so the rest of the method waits in the UI queue. The only thread that reads that queue is blocked in .Result, waiting for the method to finish. GetAwaiter().GetResult() and .Wait() block the same way.',
    },
    {
      q: 'A UI handler blocks on `GetAsync().ConfigureAwait(false)` with GetResult(). GetAsync awaits without ConfigureAwait. Result?',
      options: [
        'It still deadlocks, just as before',
        'It works, since the context is skipped',
        'It throws `InvalidOperationException`',
        'It reruns GetAsync on a pool thread',
      ],
      answer: 0,
      why: 'ConfigureAwait only affects the await it is written on. There is no await here, just a blocking call, and the await inside GetAsync still captured the UI context.',
    },
    {
      q: 'A bounded channel uses `FullMode.Wait`. It is full, and the producer calls `TryWrite(item)`. What happens?',
      options: [
        'It returns false, queueing nothing',
        'It suspends until a slot becomes free',
        'It evicts the oldest item and returns true',
        'It grows the buffer by one slot and returns true',
      ],
      answer: 0,
      why: 'TryWrite never waits. `FullMode.Wait` makes WriteAsync wait; TryWrite just reports false. If you ignore that result, the item is silently lost. In the drop modes TryWrite returns true even when something was dropped.',
    },
    {
      q: 'A consumer uses `await foreach` over `ReadAllAsync()`. The producer sends its last item and returns, never calling `Writer.Complete()`. What does the consumer do?',
      options: [
        'Waits for more items and never finishes',
        'Leaves the loop once the buffer is empty',
        'Throws `ChannelClosedException` from the loop',
        'Leaves the loop after a default idle timeout',
      ],
      answer: 0,
      why: 'The channel cannot know the producer is finished. `Writer.Complete()` says so: the reader then drains what is buffered and the loop ends. Passing an exception to Complete makes the loop throw it instead.',
    },
  ],
};

export default lesson;
