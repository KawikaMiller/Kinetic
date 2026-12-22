import type { Assert, Case } from '../types.ts';
import { construct, scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';

interface Calculator {
  tokenize(source: string): string[];
  evaluate(source: string): number;
}

const TOLERANCE = 1e-9;
const GROUPS = 200;
const GROUP_SIZE = 500;
const NESTING = 1_000;
const RUNS = 15;
const RUN_UNITS = 1_500;
/** 1 + 2 * 3 - 4 / 2 */
const UNIT_VALUE = 5;

const make = (subject: unknown) => construct<Calculator>(subject);
const quoted = (source: string) => () => JSON.stringify(source);

function near(t: Assert, actual: number, expected: number) {
  t.ok(typeof actual === 'number' && Math.abs(actual - expected) <= TOLERANCE, `expected ${expected}, got ${actual}`);
}

const pieces = (name: string, source: string, expected: string[]) =>
  scenario(name, (subject, t) => t.equal(make(subject).tokenize(source), expected), quoted(source));

const badPieces = (name: string, source: string) =>
  scenario(
    name,
    (subject, t) => {
      const calculator = make(subject);
      t.throws(() => calculator.tokenize(source), 'tokenize should throw');
    },
    quoted(source),
  );

const value = (name: string, source: string, expected: number) =>
  scenario(name, (subject, t) => near(t, make(subject).evaluate(source), expected), quoted(source));

const refused = (name: string, source: string) =>
  scenario(
    name,
    (subject, t) => {
      const calculator = make(subject);
      t.throws(() => calculator.evaluate(source), 'evaluate should throw');
    },
    quoted(source),
  );

export default [
  pieces('Tokens: brackets, decimals and a minus', '-12 + (3.50)', ['-', '12', '+', '(', '3.50', ')']),
  pieces('Tokens: no spaces needed', '1+2*3/4^5', ['1', '+', '2', '*', '3', '/', '4', '^', '5']),
  pieces('Tokens: tabs and line breaks are dropped', '\t1 +\n2\r\n', ['1', '+', '2']),
  pieces('Tokens: empty text', '', []),
  pieces('Tokens: only whitespace', '  \n ', []),
  pieces('Tokens: leading zeros are kept as written', '007', ['007']),
  pieces('Tokens: a space separates two numbers', '1 2', ['1', '2']),
  pieces('Tokens: order is not checked', ') ( + *', [')', '(', '+', '*']),
  badPieces('Tokens: a letter throws', '2 x 3'),
  badPieces('Tokens: a number starting with a point throws', '.5'),
  badPieces('Tokens: a number ending with a point throws', '1. + 2'),
  badPieces('Tokens: two points in a number throw', '1.2.3'),
  badPieces('Tokens: a comma throws', '1,5'),
  badPieces('Tokens: a form feed throws', '1 +\f2'),
  badPieces('Tokens: a non-breaking space throws', '1\u00a0+ 2'),
  badPieces('Tokens: a digit from another script throws', '1 + \u0662'),
  badPieces('Tokens: a full-width digit throws', '\uff11 + 2'),

  value('A single number', '42', 42),
  value('Addition', '1 + 2', 3),
  value('Multiply before add', '2 + 3 * 4', 14),
  value('Multiply before add, other side', '2 * 3 + 4', 10),
  value('Brackets come first', '(2 + 3) * 4', 20),
  value('Subtraction groups from the left', '10 - 4 - 3', 3),
  value('Division groups from the left', '100 / 10 / 5', 2),
  value('Divide then multiply, left to right', '8 / 2 * 4', 16),
  value('A mix of all four', '1 + 2 * 3 - 4 / 8', 6.5),
  value('Division does not round', '7 / 2', 3.5),
  value('Decimals', '1.5 * 4 + 0.25', 6.25),
  value('A sum that is not exact in binary', '0.1 + 0.2', 0.3),
  value('A leading zero is still ten', '010 + 1', 11),
  value('Power', '2 ^ 3', 8),
  value('Power groups from the right', '2 ^ 3 ^ 2', 512),
  value('Brackets override the grouping of powers', '(2 ^ 3) ^ 2', 64),
  value('Power before multiply', '2 * 3 ^ 2', 18),
  value('Fractional exponent', '9 ^ 0.5', 3),
  value('Leading minus is looser than power', '-2 ^ 2', -4),
  value('Leading minus inside brackets', '(-2) ^ 2', 4),
  value('Leading minus, then power, then add', '-3 ^ 2 + 1', -8),
  value('Negative exponent', '2 ^ -2', 0.25),
  value('A minus in an exponent covers the powers after it', '2 ^ -2 ^ 2', 0.0625),
  value('A minus in an exponent stops before multiply', '2 ^ -1 * 4', 2),
  value('Two minuses in an exponent', '2 ^ --2', 4),
  value('Two minuses after multiply', '2 * --3', 6),
  value('Leading minus, then multiply', '-2 * 3', -6),
  value('Minus after multiply', '2 * -3', -6),
  value('Minus after divide', '4 / -2', -2),
  value('Subtracting a negative', '2 - -3', 5),
  value('Two minuses with no spaces', '2--1', 3),
  value('Repeated leading minus, even', '--3', 3),
  value('Repeated leading minus, odd', '---3', -3),
  value('Minus before brackets', '-(1 + 2) * 3', -9),
  value('Redundant brackets', '(((5)))', 5),
  value('Whitespace of every kind', '\t( 1 +\n2 )\r\n', 3),

  refused('Empty text throws', ''),
  refused('Only spaces throws', '   '),
  refused('Missing right value throws', '1 +'),
  refused('Missing left value throws', '* 2'),
  refused('A lone minus throws', '-'),
  refused('A power with no exponent throws', '2 ^'),
  refused('A leading plus throws', '+3'),
  refused('Two plus signs throw', '1 + + 2'),
  refused('A doubled star throws', '2 ** 3'),
  refused('Missing closing bracket throws', '(1 + 2'),
  refused('Extra closing bracket throws', '1 + 2)'),
  refused('Empty brackets throw', '()'),
  refused('Brackets the wrong way round throw', ')1('),
  refused('Two numbers side by side throw', '1 2'),
  refused('A number against a bracket throws', '2(3)'),
  refused('Two bracketed values side by side throw', '(1)(2)'),
  refused('Scientific notation throws', '1e3'),
  refused('A function name throws', 'abs(1)'),
  refused('A badly formed number throws', '.5 + 1'),
  refused('A form feed is not whitespace here', '1 +\f2'),
  refused('A non-breaking space is not whitespace here', '1\u00a0+ 2'),
  refused('A digit from another script is refused', '1 + \u0662'),

  refused('Dividing by zero throws', '1 / 0'),
  refused('Dividing by a sum that is zero throws', '1 / (2 - 2)'),
  refused('Zero divided by zero throws', '0 / 0'),
  refused('Dividing by minus zero throws', '5 / -0'),
  refused('Dividing by zero throws even when hidden', '1 / (1 / 0)'),
  refused('Zero to a negative power throws', '0 ^ -1'),
  refused('A root of a negative number throws', '(-8) ^ 0.5'),
  refused('A result too large to hold throws', '10 ^ 400'),
  refused('A number too large to hold throws', `1${'0'.repeat(399)}`),
  refused('Malformed and dividing by zero throws', '1 / 0 +'),

  scenario('Still works after an error', (subject, t) => {
    const calculator = make(subject);
    t.throws(() => calculator.evaluate('(1 +'), 'evaluate should throw');
    near(t, calculator.evaluate('1 + 1'), 2);
  }),
  scenario('Deeply nested brackets', (subject, t) => {
    near(t, make(subject).evaluate(`${'('.repeat(NESTING)}1${')'.repeat(NESTING)}`), 1);
  }),
  scenario('A long run of leading minuses', (subject, t) => {
    near(t, make(subject).evaluate(`${'-'.repeat(NESTING)}1`), 1);
  }),
  scenario('Large: long runs of mixed operators', (subject, t) => {
    const run = `(${Array<string>(RUN_UNITS).fill('1+2*3-4/2').join('+')})`;
    const source = Array<string>(RUNS).fill(run).join('+');
    const calculator = make(subject);
    near(t, withinBudget(SCALE_BUDGET_MS, () => calculator.evaluate(source)), RUNS * RUN_UNITS * UNIT_VALUE);
  }),
  scenario('Large expression with 100,000 numbers', (subject, t) => {
    const group = `(${Array<string>(GROUP_SIZE).fill('1').join('+')})`;
    const source = Array<string>(GROUPS).fill(group).join('+');
    const calculator = make(subject);
    near(t, withinBudget(SCALE_BUDGET_MS, () => calculator.evaluate(source)), GROUPS * GROUP_SIZE);
  }),
] satisfies Case[];
