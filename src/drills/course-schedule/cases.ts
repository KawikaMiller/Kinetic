import type { Assert, Case } from '../types.ts';
import { callCase, scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';
import { deepEqual } from '../runner/deepEqual.ts';
import { formatArgs, formatValue } from '../runner/format.ts';

type Pairs = [number, number][];
type Solve = (numCourses: number, prerequisites: Pairs) => number[];

const CHAINS = 20;
const CHAIN_LENGTH = 5_000;
const COURSES = CHAINS * CHAIN_LENGTH;
const FOUNDATIONS = 5;
const DOWNWARD_CHAINS = 30;
const DOWNWARD_COURSES = DOWNWARD_CHAINS * CHAIN_LENGTH;

/** Separate long chains, with each chain's pairs listed from its far end. */
const chains = (): Pairs => {
  const pairs: Pairs = [];
  for (let start = 0; start < COURSES; start += CHAIN_LENGTH) {
    for (let i = CHAIN_LENGTH - 1; i > 0; i--) pairs.push([start + i, start + i - 1]);
  }
  return pairs;
};

/** Long chains where each course needs the next number up, and every course also needs a few shared ones. */
const downwardChains = (): Pairs => {
  const pairs: Pairs = [];
  for (let course = 0; course < DOWNWARD_COURSES; course++) {
    for (let f = 0; f < FOUNDATIONS; f++) pairs.push([course, DOWNWARD_COURSES + f]);
    if (course % CHAIN_LENGTH !== CHAIN_LENGTH - 1) pairs.push([course, course + 1]);
  }
  return pairs;
};

/** Any order is fine as long as it lists every course once and never puts a course before what it needs. */
function checkOrder(t: Assert, order: number[], numCourses: number, pairs: Pairs) {
  t.ok(Array.isArray(order), `expected an array, got ${formatValue(order)}`);
  t.equal(order.length, numCourses, `number of courses in ${formatValue(order)}`);
  const position = new Map(order.map((course, i) => [course, i]));
  t.equal(position.size, numCourses, `number of different courses in ${formatValue(order)}`);
  t.ok(
    order.every((c) => Number.isInteger(c) && c >= 0 && c < numCourses),
    `every entry must be a course number, got ${formatValue(order)}`,
  );
  const broken = pairs.find(([course, needed]) => position.get(needed)! >= position.get(course)!);
  t.ok(!broken, `course ${broken?.[0]} comes before course ${broken?.[1]}, which it needs, in ${formatValue(order)}`);
}

const possible = (name: string, numCourses: number, pairs: Pairs) =>
  scenario(
    name,
    (subject, t) => checkOrder(t, (subject as Solve)(numCourses, structuredClone(pairs)), numCourses, pairs),
    () => `${numCourses}, ${formatValue(pairs)}`,
  );

const impossible = (name: string, numCourses: number, pairs: Pairs) => callCase(name, [numCourses, pairs], []);

/** The call must refuse bad input on purpose: tripping over it with a TypeError is not a check. */
const refusesInput = (name: string, args: unknown[]) =>
  scenario(
    name,
    (subject, t) => {
      let accidental: TypeError | undefined;
      t.throws(() => {
        try {
          (subject as (...a: unknown[]) => unknown)(...structuredClone(args));
        } catch (error) {
          if (error instanceof TypeError) accidental = error;
          throw error;
        }
      });
      t.ok(!accidental, `the input was not checked, the code just crashed: ${accidental?.message}`);
    },
    () => formatArgs(args),
  );

export default [
  possible('One course needs another', 2, [[1, 0]]),
  impossible('Two courses need each other', 2, [[1, 0], [0, 1]]),
  callCase('No courses', [0, []], []),
  callCase('A single course', [1, []], [0]),
  impossible('A course that needs itself', 1, [[0, 0]]),
  possible('No prerequisites at all', 3, []),
  possible('Two routes to the same course', 4, [[1, 0], [2, 0], [3, 1], [3, 2]]),
  possible('Higher numbers come first', 4, [[0, 1], [1, 2], [2, 3]]),
  possible('Separate groups of courses', 6, [[1, 0], [3, 2], [5, 4]]),
  possible('The same pair listed twice', 3, [[1, 0], [1, 0], [2, 1]]),
  impossible('A loop of three courses', 4, [[1, 0], [2, 1], [3, 2], [1, 3]]),
  impossible('A loop away from the other courses', 4, [[1, 0], [2, 3], [3, 2]]),
  refusesInput('A negative number of courses throws', [-1, []]),
  refusesInput('A course number that is too high throws', [2, [[2, 0]]]),
  refusesInput('A negative prerequisite throws', [2, [[0, -1]]]),
  refusesInput('A prerequisite that is too high throws', [2, [[0, 2]]]),
  scenario('Does not change the input', (subject, t) => {
    const pairs: Pairs = [[2, 1], [1, 0], [3, 1]];
    const before = structuredClone(pairs);
    (subject as Solve)(4, pairs);
    t.ok(deepEqual(pairs, before), `the input was modified: it is now ${formatValue(pairs)}`);
  }),
  scenario('Large: many long chains', (subject, t) => {
    const pairs = chains();
    const input = structuredClone(pairs);
    const order = withinBudget(SCALE_BUDGET_MS, () => (subject as Solve)(COURSES, input));
    checkOrder(t, order, COURSES, pairs);
  }),
  scenario('Large: chains running from high numbers to low, on shared foundations', (subject, t) => {
    const pairs = downwardChains();
    const input = structuredClone(pairs);
    const order = withinBudget(SCALE_BUDGET_MS, () => (subject as Solve)(DOWNWARD_COURSES + FOUNDATIONS, input));
    checkOrder(t, order, DOWNWARD_COURSES + FOUNDATIONS, pairs);
  }),
  scenario('Large: one chain loops back on itself', (subject, t) => {
    const pairs: Pairs = [...chains(), [0, CHAIN_LENGTH - 1]];
    const order = withinBudget(SCALE_BUDGET_MS, () => (subject as Solve)(COURSES, pairs));
    t.equal(order, []);
  }),
] satisfies Case[];
