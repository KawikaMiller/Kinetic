/**
 * A window onto a piece of text that counts how often its characters are copied out into a new
 * string. Narrowing the window copies nothing.
 */
export interface TextView {
  readonly length: number;
  /** The UTF-16 code of the character at `index`. */
  codeAt(index: number): number;
  /** The position of the first `char` at or after `from`, or -1. */
  indexOf(char: string, from?: number): number;
  /** A narrower window on the same text, from `start` up to (not including) `end`. */
  slice(start: number, end?: number): TextView;
  /** Whether the window holds exactly `text`. */
  equals(text: string): boolean;
  /** Copies the characters into a new string. */
  toString(): string;
}

export interface CountedText {
  view: TextView;
  /** Strings made from the view, or from any window sliced out of it. */
  copies(): number;
}

export function countedText(source: string): CountedText {
  let copies = 0;
  const window = (from: number, to: number): TextView => {
    const length = to - from;
    const check = (index: number, max: number) => {
      if (!Number.isInteger(index) || index < 0 || index > max) throw new RangeError(`Position ${index} is outside a view of length ${length}.`);
    };
    return {
      length,
      codeAt(index) {
        check(index, length - 1);
        return source.charCodeAt(from + index);
      },
      indexOf(char, start = 0) {
        const code = char.charCodeAt(0);
        for (let i = from + Math.max(start, 0); i < to; i++) if (source.charCodeAt(i) === code) return i - from;
        return -1;
      },
      slice(start, end = length) {
        check(start, length);
        check(end, length);
        return window(from + start, from + Math.max(start, end));
      },
      equals: (text) => text.length === length && source.startsWith(text, from),
      toString() {
        copies++;
        return source.slice(from, to);
      },
    };
  };
  return { view: window(0, source.length), copies: () => copies };
}
