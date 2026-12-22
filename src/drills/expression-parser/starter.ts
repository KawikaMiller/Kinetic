/**
 * Build: a tokenizer and calculator for arithmetic text. No eval or new Function.
 *
 * - tokenize(source): the numbers and + - * / ^ ( ) as written; whitespace (space, tab, \n, \r)
 *   is dropped. A number is digits, optionally "." and more digits. Throws on anything else.
 * - evaluate(source): the value. Tightest first: ^ (groups from the right), leading minus,
 *   * / (from the left), + - (from the left). Throws on a malformed expression, and when any step
 *   is not a finite number (such as dividing by zero).
 *
 * Time must be linear in the length of the text.
 */
export class Calculator {
  tokenize(source: string): string[] {
    throw new Error('Not implemented');
  }

  evaluate(source: string): number {
    throw new Error('Not implemented');
  }
}
