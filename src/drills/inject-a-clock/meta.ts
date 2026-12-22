import type { DrillMeta } from '../types.ts';

export default {
  id: 'inject-a-clock',
  lessonId: 'dependency-injection',
  title: 'Inject a Clock',
  entry: 'Stopwatch',
  difficulty: 'core',
  prompt: [
    'Build a stopwatch whose tests never have to wait. It does not look at the computer\'s clock: it is given one, `clock`, and `clock.now()` (milliseconds) is its only source of time. The tests move that clock by hand.',
    '`start()` begins timing and `stop()` pauses it. `elapsed()` is the total time spent running, including the current run. `running` says whether it is going.',
    '`lap()` records and returns the running time since the previous lap, or since the beginning for the first one. Time spent stopped does not count. `laps()` returns the recorded laps, oldest first. `reset()` returns the stopwatch to how it was when new.',
    'Throw an `Error` for `start()` while running, and for `stop()` or `lap()` while stopped.',
  ],
  examples: [
    { call: 'sw.start(); clock.advance(300); sw.stop(); clock.advance(5000); sw.elapsed()', returns: '300', note: 'stopped time does not count' },
    { call: 'sw.start(); clock.advance(100); sw.lap(); clock.advance(50); sw.lap(); sw.laps()', returns: '[100, 50]' },
  ],
  constraints: [
    'Never read `Date.now()`, `performance.now()` or timers. The clock may start at any number, including 0.',
    'The array returned by `laps()` belongs to the caller: changing it must not change the stopwatch.',
  ],
  think: [
    'How would you test this if it read the system clock itself? How long would a test of a one-hour run take?',
    'Which facts does the stopwatch need to remember so that `elapsed()` can be worked out whenever someone asks?',
  ],
  hints: [
    'Nothing ticks inside the stopwatch. So what can it write down at the moment you call `start()` or `stop()`?',
    'Dependency injection: the object receives what it depends on through its constructor. Keep the time banked from finished runs, plus the moment the current run began, and compute the rest when asked.',
  ],
  csharp: 'practice/Drills/Craft/InjectAClock.cs',
} satisfies DrillMeta;
