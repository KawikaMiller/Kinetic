import { createRecorder } from '../../core/recorder';
import { plural } from '../../core/format';
import type { Frame } from '../../core/types';
import { csvFields, parseCsvCopying, type Field } from './model';

export const SAMPLE_CSV = '4,12,7,30,9,5';

export const COPY_CODE = [
  'string rest = text;',
  'while (true) {',
  "    int c = rest.IndexOf(',');",
  '    string tok = c < 0 ? rest : rest.Substring(0, c);',
  '    sum += int.Parse(tok);',
  '    if (c < 0) break;',
  '    rest = rest.Substring(c + 1);',
  '}',
];

export const VIEW_CODE = [
  'ReadOnlySpan<char> rest = text;',
  'while (true) {',
  "    int c = rest.IndexOf(',');",
  '    var tok = c < 0 ? rest : rest[..c];',
  '    sum += int.Parse(tok);',
  '    if (c < 0) break;',
  '    rest = rest[(c + 1)..];',
  '}',
];

/** Lines of the two listings that run while a field is found and parsed. */
const FIND_LINES = [2, 3, 4];
/** The line that moves on to the next field. */
const ADVANCE_LINES = [5, 6];

export interface FreshString {
  /** The new string is `text.slice(from, to)`. */
  from: number;
  to: number;
}

export interface ParseFrame extends Frame {
  /** Lines lit in both listings (they have the same shape). */
  lines: readonly number[];
  /** The copying lane's `rest` is `text.slice(restFrom)`. */
  restFrom: number;
  /** The field being handled, in the original text's coordinates. */
  token: Field | null;
  /** The string the copying lane just allocated. */
  fresh: FreshString | null;
  /** Where the view lane's window starts. */
  viewStart: number;
  sum: number;
  charsCopied: number;
  allocations: number;
}

export function parseFrames(text: string = SAMPLE_CSV): ParseFrame[] {
  const fields = csvFields(text);
  const n = text.length;
  const r = createRecorder<ParseFrame>(
    { lines: [], restFrom: 0, token: null, fresh: null, viewStart: 0, sum: 0, charsCopied: 0, allocations: 0 },
    { transient: { fresh: null } },
  );
  r.snap(
    <>
      Add up the numbers in <code>{text}</code>. Both lanes read the same {plural(n, 'character')}. The copying lane builds new
      strings with <span className="hl bad">Substring</span>; the view lane keeps{' '}
      <span className="hl ok">windows</span> onto the one original.
    </>,
  );

  fields.forEach((f, k) => {
    const word = text.slice(f.start, f.end);
    const last = k === fields.length - 1;
    const sum = r.get().sum + Number(word);
    if (last) {
      r.snap(
        <>
          Last number, <b>{word}</b>. No comma is left, so <code>rest</code> already is the token and neither lane copies. Sum{' '}
          <b>{sum}</b>.
        </>,
        undefined,
        { lines: FIND_LINES, restFrom: f.start, token: f, viewStart: f.start, sum },
      );
      return;
    }
    const tokenLen = f.end - f.start;
    let charsCopied = r.get().charsCopied + tokenLen;
    let allocations = r.get().allocations + 1;
    r.snap(
      <>
        Number {k + 1}, <b>{word}</b>. Copying lane: <code>Substring(0, c)</code> allocates a{' '}
        <span className="hl bad">new string</span> '{word}' ({plural(tokenLen, 'char')} copied). View lane:{' '}
        <code>rest[..c]</code> is a <span className="hl ok">window</span> on the original, 0 copied. Sum <b>{sum}</b>.
      </>,
      undefined,
      { lines: FIND_LINES, restFrom: f.start, token: f, fresh: { from: f.start, to: f.end }, viewStart: f.start, sum, charsCopied, allocations },
    );

    const next = fields[k + 1];
    const restLen = n - next.start;
    charsCopied += restLen;
    allocations += 1;
    r.snap(
      <>
        Next, copying lane: <code>rest.Substring(c + 1)</code> copies everything left, <span className="hl bad">{plural(restLen, 'char')}</span>,
        into yet another new string. View lane: only its start moves, to index {next.start}. One number changes.
      </>,
      undefined,
      { lines: ADVANCE_LINES, restFrom: next.start, token: null, fresh: { from: next.start, to: n }, viewStart: next.start, charsCopied, allocations },
    );
  });

  const { charsCopied, allocations } = r.get();
  r.close(
    <>
      Same sum, <b>{r.get().sum}</b>. Copying lane: <span className="hl bad">{plural(charsCopied, 'char')} copied</span> in{' '}
      {plural(allocations, 'new string')} for a {n}-character text. View lane: <span className="hl ok">0</span>. With more numbers
      the copying grows with the square of n: use the slider.
    </>,
    2,
  );
  return r.frames;
}

/** The totals the final frame must show: tests hold the frames to the model's own count. */
export const sampleTotals = () => parseCsvCopying(SAMPLE_CSV);
