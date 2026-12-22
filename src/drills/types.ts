/**
 * A hands-on drill: a problem the learner solves by writing code, paired with the Kinetic
 * lesson that teaches the idea. Each drill lives in `src/drills/<id>/` as three files:
 *
 * - `meta.ts`    what the page shows (prompt, examples, hints). No test code.
 * - `cases.ts`   the tests. They are the spec, like the xUnit tests in `practice/Drills`.
 * - `starter.ts` the stub the learner starts from. It must throw until they fill it in.
 *
 * `meta.ts` and `cases.ts` are plain, erasable TypeScript with no browser or React imports,
 * so the Node CLI (`npm run drill`), the Vitest suite and the in-browser worker all load them.
 */

/** How hard the drill is for someone relearning the topic. */
export type Difficulty = 'warm-up' | 'core' | 'stretch';

export interface DrillExample {
  /** The call, written the way a learner would read it, e.g. `twoSum([2, 7, 11, 15], 9)`. */
  call: string;
  /** What it returns, e.g. `[0, 1]`. */
  returns: string;
  /** One sentence on why, when it isn't obvious. */
  note?: string;
}

export interface DrillMeta {
  /** Folder name and URL slug, e.g. `two-sum`. */
  id: string;
  /** The Kinetic lesson that teaches the idea (a `TOPICS` id). */
  lessonId: string;
  title: string;
  /** What the learner's file must export: a function name, or a class name for builds. */
  entry: string;
  difficulty: Difficulty;
  /** The task, in plain sentences. Rendered with `InlineText` (backticks make inline code). */
  prompt: string[];
  examples: DrillExample[];
  /** Rules the solution must respect: complexity targets, input guarantees, edge-case contracts. */
  constraints: string[];
  /** Questions to answer before touching the keyboard. They give no technique away. */
  think: string[];
  /**
   * The first rungs of the hint ladder, revealed one click at a time: a question, then the
   * concept. Never pseudocode and never code: the rest of the ladder stays with the coach.
   */
  hints: string[];
  /** The twin of this drill in the C# project, relative to the repo root. */
  csharp?: string;
}

/** The assertions a test body can make. A failed one stops that case and explains itself. */
export interface Assert {
  /** Deep structural equality: arrays and plain objects by content, numbers by value. */
  equal(actual: unknown, expected: unknown, label?: string): void;
  ok(condition: unknown, label?: string): void;
  /** The call must throw. The error type is not checked: languages disagree on type names. */
  throws(call: () => unknown, label?: string): void;
  /** The call must return a promise that rejects, or throw. Await it. */
  rejects(call: () => unknown, label?: string): Promise<void>;
}

/** One test. `run` receives the learner's export (function or class) and an assertion kit. */
export interface Case {
  name: string;
  /** A short, human-readable description of the input, built lazily so huge inputs cost nothing. */
  input?: () => string;
  run(subject: unknown, t: Assert): void | Promise<void>;
}

export interface Drill {
  meta: DrillMeta;
  cases: Case[];
}

/** Why a case did not pass. */
export type Verdict = 'pass' | 'fail' | 'error';

export interface CaseResult {
  index: number;
  name: string;
  verdict: Verdict;
  /** The input description, when the case has one. */
  input?: string;
  /** What went wrong: an assertion's explanation, or the thrown error's message. */
  message?: string;
  /** True when the failure is just the starter stub, not yet filled in. */
  unimplemented?: boolean;
  /** Lines the learner's code printed with `console.log` during this case (capped). */
  output: string[];
  ms: number;
}

export type RunEvent =
  /** `total` is how many cases the drill has, so a run stopped partway is never mistaken for a whole one. */
  | { type: 'compiled'; total: number }
  | { type: 'start'; index: number; name: string }
  | { type: 'case'; result: CaseResult }
  | { type: 'done' };

/** What a finished run adds up to. */
export interface RunSummary {
  total: number;
  passed: number;
  failed: number;
  errored: number;
  /** Every case passed. */
  solved: boolean;
}

/** One box the learner fills in on a write-up page. */
export interface WriteUpSection {
  /** Stable key the text is saved under. */
  id: string;
  title: string;
  /** What to put in the box. */
  prompt: string;
}

/**
 * A practice item answered in prose, not code: a design exercise, a timed set, a behavioural story.
 * It lives in `src/drills/<id>/writeup.ts` (no `meta.ts`, `cases.ts` or `starter.ts`). The learner marks it
 * done themselves after going through `selfCheck`.
 */
export interface WriteUpMeta {
  /** Folder name and URL slug. */
  id: string;
  /** The Kinetic lesson that teaches the idea (a `TOPICS` id). */
  lessonId: string;
  title: string;
  difficulty: Difficulty;
  /** The task, in plain sentences. Rendered with `InlineText`. */
  prompt: string[];
  sections: WriteUpSection[];
  /** Questions to hold the finished text against. They describe a good answer without writing one. */
  selfCheck: string[];
  /** Offer a countdown of this many minutes. */
  timerMinutes?: number;
  /** Offer to pick this many built drills at random (for timed sets). */
  picksDrills?: number;
}
