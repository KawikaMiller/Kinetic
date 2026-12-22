/** A window onto a piece of text. Only `toString` copies characters into a new string. */
interface TextView {
  readonly length: number;
  /** The character code at `index` ('0' is 48). */
  codeAt(index: number): number;
  /** The position of the first `char` at or after `from`, or -1. */
  indexOf(char: string, from?: number): number;
  /** A narrower window, from `start` up to (not including) `end`. */
  slice(start: number, end?: number): TextView;
  /** Whether the window holds exactly `text`. */
  equals(text: string): boolean;
  toString(): string;
}

/**
 * The sum of the values of the entries in `line` whose key is exactly `name`.
 * Entries are `key=value`, separated by `;`; empty entries are skipped.
 * A value is an optional '-' then digits. Any other entry: throw.
 * Do not copy text out of the view. The only allowed way to make a string from it is toString().
 */
export function sumFor(line: TextView, name: string): number {
  throw new Error('Not implemented');
}
