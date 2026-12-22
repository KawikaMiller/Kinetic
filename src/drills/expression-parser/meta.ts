import type { DrillMeta } from '../types.ts';

export default {
  id: 'expression-parser',
  lessonId: 'parsing-ast',
  title: 'Build a Tokenizer and Expression Parser',
  entry: 'Calculator',
  difficulty: 'stretch',
  prompt: [
    'Build a calculator for arithmetic written as text, such as `"2 + 3 * (4 - 1)"`. Work it out yourself: `eval`, `new Function`, `DataTable.Compute` and anything else that runs or calculates a string for you are not allowed.',
    '`tokenize(source)` splits the text into its pieces and returns them as strings, exactly as written. A piece is a number or one of `+ - * / ^ ( )`. A number is one or more digits `0`-`9`, optionally followed by a `.` and one or more digits. Spaces, tabs, `\\n` and `\\r` separate pieces and are dropped. Throw on any other character, and on a `.` that does not fit the number rule. `tokenize` does not care whether the pieces make sense together.',
    '`evaluate(source)` returns the value of the expression. An expression is a number; or an expression in brackets; or `-` followed by an expression; or two expressions with one of `+ - * / ^` between them.',
    'From tightest binding to loosest: `^` (grouped from the right: `2 ^ 3 ^ 2` is `2 ^ (3 ^ 2)`), then a leading `-`, then `*` and `/` (grouped from the left), then `+` and `-` (grouped from the left).',
    'A `-` is a leading minus when it stands where a value is expected: at the start, after `(` or after an operator. It may be repeated. So `-2 ^ 2` is `-(2 ^ 2)`, `-2 * 3` is `(-2) * 3`, and in an exponent `2 ^ -2 ^ 2` is `2 ^ (-(2 ^ 2))`.',
  ],
  examples: [
    { call: 'tokenize("12+ (3.5 *x)")', returns: 'throws', note: '`x` is not allowed' },
    { call: 'tokenize("-12 + (3.50)")', returns: '["-", "12", "+", "(", "3.50", ")"]' },
    { call: 'evaluate("2 + 3 * 4")', returns: '14' },
    { call: 'evaluate("2 ^ 3 ^ 2")', returns: '512' },
    { call: 'evaluate("-3 ^ 2 + 1")', returns: '-8' },
    { call: 'evaluate("7 / 2")', returns: '3.5' },
  ],
  constraints: [
    'Numbers are ordinary floating-point values and `/` does not round. `010` is ten. Answers are accepted within 0.000000001.',
    '`evaluate` throws on anything that is not an expression as described: empty text, a missing value or operator, unmatched brackets, `()`, two values side by side (`1 2`, `2(3)`), a leading `+`, or a character `tokenize` rejects.',
    '`evaluate` also throws when any step of the calculation is not a finite number: dividing by zero, `0 ^ -1`, `(-8) ^ 0.5` or `10 ^ 400`, even if a later step would hide it. A number too large to hold, such as one of 400 digits, counts too. For text that is both malformed and not finite, such as `1 / 0 +`, either failure is accepted.',
    'The time taken must grow linearly with the length of the text. The biggest test is about 200,000 characters. Brackets and leading minuses nest at most 1,000 deep, and no run of operators outside brackets has more than 10,000 of them.',
  ],
  think: [
    'Before any code, work out `1 + 2 * 3 ^ 2 - 4` by hand. In what order did you do the steps, and what told you the order?',
    'How can you tell, from what came just before it, what a `-` means?',
  ],
  hints: [
    'When you are partway through reading `1 + 2 * ...`, why can you not add yet? What would have to come next for it to be safe?',
    'Recursive descent: write the grammar with one rule per precedence level and one function per rule, looping for left-grouped operators and recursing for right-grouped ones.',
  ],
  csharp: 'practice/Drills/Builds/ExpressionParser.cs',
} satisfies DrillMeta;
