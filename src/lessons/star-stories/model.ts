/**
 * Pure logic for the STAR lesson: word counts, the share of each part and the simple checks the
 * story canvas runs. Every check counts words; none of them can judge whether a story is true,
 * relevant or good. The word lists are English.
 */

export type PartId = 's' | 't' | 'a' | 'r';
export type Story = Readonly<Record<PartId, string>>;

export interface Part {
  id: PartId;
  name: string;
  /** A plain category hue: the same in every scene. */
  tone: 'sky' | 'violet' | 'pink' | 'amber';
  /** The question the part answers. */
  asks: string;
}

export const PARTS: readonly Part[] = [
  { id: 's', name: 'Situation', tone: 'sky', asks: 'Where were you, and what was going on?' },
  { id: 't', name: 'Task', tone: 'violet', asks: 'What was yours to do, and why did it matter?' },
  { id: 'a', name: 'Action', tone: 'pink', asks: 'What did you do, step by step, and why that way?' },
  { id: 'r', name: 'Result', tone: 'amber', asks: 'What changed, how do you know, and what did you learn?' },
];

export const EMPTY_STORY: Story = { s: '', t: '', a: '', r: '' };

/** Longest text one part can hold, in characters: far more than one spoken answer needs. */
export const MAX_PART_CHARS = 3000;
/** Warn before the limit, not only at it. */
export const NEAR_LIMIT_CHARS = MAX_PART_CHARS - 300;

export function limitNotice(length: number): string | null {
  if (length < NEAR_LIMIT_CHARS) return null;
  const left = MAX_PART_CHARS - length;
  // A paste cut to fit can stop one short of the limit rather than split an emoji.
  if (left > 1) return `${left} characters left in this part.`;
  return `This part is full (${MAX_PART_CHARS} characters). Anything more you type or paste is not kept.`;
}

export const isStory = (v: unknown): v is Story =>
  typeof v === 'object' && v !== null && !Array.isArray(v) &&
  PARTS.every((p) => {
    const text = (v as Record<string, unknown>)[p.id];
    return typeof text === 'string' && text.length <= MAX_PART_CHARS;
  });

export const isBlank = (story: Story): boolean => PARTS.every((p) => story[p.id].trim() === '');

/** The draft being written and the last one cleared, which is kept until the next clear. */
export interface Drafts {
  draft: Story;
  cleared: Story;
}

/** Clearing a blank draft changes nothing, so the kept copy is never replaced by an empty one. */
export const clearDraft = (d: Drafts): Drafts => (isBlank(d.draft) ? d : { draft: EMPTY_STORY, cleared: d.draft });

/** Bring the cleared draft back. Anything written since trades places with it, so nothing is lost. */
export const restoreDraft = (d: Drafts): Drafts => (isBlank(d.cleared) ? d : { draft: d.cleared, cleared: d.draft });

// ── Words ────────────────────────────────────────────────────────────

const segmenter = new Intl.Segmenter('en', { granularity: 'word' });

/** The words of a text, by Unicode word boundaries (so text without spaces still counts). */
export const words = (text: string): string[] =>
  [...segmenter.segment(text)].filter((s) => s.isWordLike).map((s) => s.segment);

export const wordCount = (text: string): number => words(text).length;

export type Counts = Readonly<Record<PartId, number>>;

export const countParts = (story: Story): Counts => ({
  s: wordCount(story.s), t: wordCount(story.t), a: wordCount(story.a), r: wordCount(story.r),
});

export const totalWords = (c: Counts): number => c.s + c.t + c.a + c.r;

/** A part's share of all the words, as a whole percentage (0 for an empty story). */
export const sharePercent = (c: Counts, id: PartId): number => {
  const total = totalWords(c);
  return total === 0 ? 0 : Math.round((c[id] / total) * 100);
};

/** An assumed unhurried speaking pace, used only to turn a word count into a rough time. */
export const WORDS_PER_MINUTE = 130;

export const spokenSeconds = (wordTotal: number): number => Math.round((wordTotal / WORDS_PER_MINUTE) * 60);

/** A rule of thumb for one answer before follow-ups, in minutes. */
export const TARGET_MINUTES = { min: 1.5, max: 2 } as const;
export const TARGET_WORDS = { min: TARGET_MINUTES.min * WORDS_PER_MINUTE, max: TARGET_MINUTES.max * WORDS_PER_MINUTE } as const;

// ── "I" and "we" ─────────────────────────────────────────────────────

/** "I", "I'm", "I'd've", "we're" and the apostrophe-less "Im" and "Ive". */
const I_FORM = /^(i('(m|ve|d|ll))*|im|ive)$/;
const WE_FORM = /^we('(re|ve|d|ll))*$/;
/** After one of these, "I" is a Roman numeral. */
const NUMBERED_THINGS = new Set(['phase', 'war', 'section', 'part', 'type', 'tier', 'level', 'class', 'chapter', 'appendix', 'stage']);
/** Words someone else said, and "I/O" and the "I-9" form, say nothing about who acted. */
const NOT_THE_TELLER = /“[^”]*”|"[^"]*"|\bI\/O\b|\bI-\d+\b/g;

const plainApostrophes = (word: string) => word.replace(/[‘’ʼ＇´`]/g, "'");

export interface Voice {
  i: number;
  we: number;
}

/** How often the text's subject is "I" and how often it is "we", leaving out quoted speech. */
export function countVoice(text: string): Voice {
  const list = words(plainApostrophes(text).replace(NOT_THE_TELLER, ' ').replace(/[_*]/g, ' ')).map((w) => w.toLowerCase());
  return {
    i: list.filter((w, at) => I_FORM.test(w) && !NUMBERED_THINGS.has(list[at - 1] ?? '')).length,
    we: list.filter((w) => WE_FORM.test(w)).length,
  };
}

// ── Numbers ──────────────────────────────────────────────────────────

/**
 * Number words that state an amount. "one" and "second" need company ("one of them", "a second
 * look"), and plurals such as "hundreds" are vague rather than measured.
 */
const NUMBER_WORDS = new Set([
  'zero', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
  'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'thirty', 'forty', 'fifty',
  'sixty', 'seventy', 'eighty', 'ninety', 'hundred', 'thousand', 'million', 'billion', 'dozen', 'half', 'halved',
  'twice', 'thrice', 'double', 'doubled', 'triple', 'tripled', 'quadrupled', 'percent',
]);
const MAGNITUDES = new Set(['hundred', 'thousand', 'million', 'billion', 'percent']);
const FOLD = /^(two|three|four|five|six|seven|eight|nine|ten|twenty|fifty|hundred|thousand)fold$/;
const FRACTION_WORDS = new Set(['third', 'quarter']);
/** "double check" and friends are not amounts. */
const AFTER_DOUBLE = new Set(['check', 'checked', 'checking', 'booking', 'click', 'entry']);
/** "down to one", "only one". */
const BEFORE_A_COUNTED_ONE = new Set(['to', 'only', 'just']);
const BEFORE_A_YEAR = new Set([
  'in', 'since', 'by', 'during', 'until', 'from', 'of', 'between', 'year', 'early', 'late', 'mid', 'q1', 'q2', 'q3', 'q4',
  'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november',
  'december', 'spring', 'summer', 'autumn', 'fall', 'winter',
]);
const YEAR = /^(19|20)\d\d$/;
const ORDINAL = /^\d+(st|nd|rd|th)$/i;
/** "100s" and "1990s": a rough size or a decade. "30s" stays: thirty seconds. */
const VAGUE_PLURAL = /^(\d*00|(19|20)\d0)'?s$/;
const PLURAL = /^(?!(was|is|as|this|its|has)$)\p{L}+s$/iu;
const STARTS_WITH_DIGIT = /^\p{Nd}/u;
const VULGAR_FRACTIONS = /[¼½¾⅓⅔⅛⅜⅝⅞]/g;

const MONTH = '(?:January|February|March|April|May|June|July|August|September|October|November|December)';
/** Digits that name something rather than measure it: links, list markers, dates, times and identifiers. */
const NOT_AMOUNTS: readonly RegExp[] = [
  /https?:\/\/\S+/g,
  /^\s*\d+[.)](?=\s)/gm,
  new RegExp(`\\b${MONTH}\\s+\\d{1,2}(?:st|nd|rd|th)?\\b(?:,?\\s+(?:19|20)\\d\\d\\b)?`, 'g'),
  new RegExp(`\\b\\d{1,2}(?:st|nd|rd|th)?\\s+${MONTH}\\b(?:,?\\s+(?:19|20)\\d\\d\\b)?`, 'g'),
  /\b\d{4}-\d\d-\d\d\b|\b\d{1,2}\/\d{1,2}\/\d{2,4}\b|\b24\/7\b/g,
  /\b\d{1,2}:\d\d\b|\b\d{1,2}\s?[ap]m\b/gi,
  /#\d+|\b[A-Z]{2,}-\d+\b/g,
  /\b(?:version|python|java|node|windows|iphone|http|error|status|code|port|ticket|issue|bug|page|chapter|room|sprint)\s+\d+(?:\.\d+)*\b(?!\s*(?:%|percent))/gi,
];

/** Is the four-digit number at `at` a year? Not when it counts something ("by 2000 users"). */
function isYear(list: readonly string[], at: number): boolean {
  const next = list[at + 1] ?? '';
  if (!YEAR.test(list[at]) || PLURAL.test(next)) return false;
  const before = list[at - 1]?.toLowerCase() ?? '';
  const afterAnotherYear = (before === 'and' || before === 'to') && YEAR.test(list[at - 2] ?? '');
  return BEFORE_A_YEAR.has(before) || afterAnotherYear || next.toLowerCase() === 'was';
}

function isAmount(list: readonly string[], at: number): boolean {
  const word = list[at];
  const lower = word.toLowerCase();
  const before = list[at - 1]?.toLowerCase() ?? '';
  const next = list[at + 1]?.toLowerCase() ?? '';
  if (STARTS_WITH_DIGIT.test(word)) return !ORDINAL.test(word) && !VAGUE_PLURAL.test(word) && !isYear(list, at);
  if (FRACTION_WORDS.has(lower)) return (before === 'a' || before === 'one') && (next === 'of' || list[at - 2]?.toLowerCase() === 'by');
  if (lower === 'one') return BEFORE_A_COUNTED_ONE.has(before) || (next === 'in' && NUMBER_WORDS.has(list[at + 2]?.toLowerCase() ?? ''));
  if (lower === 'single') return before === 'a';
  if (lower === 'none') return before === 'to';
  if (lower === 'double' && AFTER_DOUBLE.has(next)) return false;
  return NUMBER_WORDS.has(lower) || FOLD.test(lower);
}

/** A number word glued to a word that is not a number: "two-factor", "half-finished". */
const COMPOUND = new RegExp(`\\b(?:${[...NUMBER_WORDS].join('|')})-(?!(?:fold|percent|${[...NUMBER_WORDS].join('|')}|one)\\b)\\p{L}+`, 'giu');

/**
 * The amounts a text seems to state, as written: digits ("40%", "3x", "200ms") or number words.
 * Dates, years, ordinals, identifiers and names with a digit in them ("Q3", "v2") are skipped.
 * It is pattern matching, so the learner still has to check what was found.
 */
export function findNumbers(text: string): string[] {
  const cleaned = [...NOT_AMOUNTS, COMPOUND].reduce((t, pattern) => t.replace(pattern, ' . '), text);
  const list = words(cleaned);
  const found: string[] = [];
  list.forEach((word, at) => {
    if (!isAmount(list, at)) return;
    // "2.5 million" is one amount.
    if (MAGNITUDES.has(word.toLowerCase()) && at > 0 && isAmount(list, at - 1)) found[found.length - 1] += ` ${word}`;
    else found.push(word);
  });
  return [...found, ...(cleaned.match(VULGAR_FRACTIONS) ?? [])];
}

/** How many different amounts a check lists before summing up the rest. */
export const MAX_LISTED = 5;

/** The distinct amounts, shortened for display. */
export function listNumbers(numbers: readonly string[]): string {
  const distinct = [...new Set(numbers)];
  const rest = distinct.length - MAX_LISTED;
  return `${distinct.slice(0, MAX_LISTED).join(', ')}${rest > 0 ? ` and ${rest} more` : ''}`;
}

// ── Checks ───────────────────────────────────────────────────────────

export type CheckId = 'parts' | 'action' | 'setup' | 'voice' | 'number';
/** `met`: the count passes; `look`: worth a second look; `waiting`: not enough text to count yet. */
export type CheckStatus = 'met' | 'look' | 'waiting';

export interface Check {
  id: CheckId;
  label: string;
  status: CheckStatus;
  /** What was counted, so the learner can see why. */
  detail: string;
}

/** Rules of thumb for this lesson, not standards. */
export const MIN_ACTION_PERCENT = 45;
export const MAX_SETUP_PERCENT = 35;
/** Fewer words than this and a percentage says nothing. */
export const MIN_WORDS_FOR_SHARES = 30;

const NO_NUMBER_ADVICE = 'Say what you observed and how you know. Never make a number up: this check can stay unmet.';

const joinNames = (names: readonly string[]) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

export function checkStory(story: Story): Check[] {
  const counts = countParts(story);
  const total = totalWords(counts);
  const missing = PARTS.filter((p) => counts[p.id] === 0).map((p) => p.name);
  const shares = total >= MIN_WORDS_FOR_SHARES;
  const action = sharePercent(counts, 'a');
  const setup = total === 0 ? 0 : Math.round(((counts.s + counts.t) / total) * 100);
  const voice = countVoice(story.a);
  const numbers = findNumbers(story.r);
  const elsewhere = findNumbers(`${story.s} ${story.t} ${story.a}`);
  const waitingShares = `Counted once the story reaches ${MIN_WORDS_FOR_SHARES} words (now ${total}).`;

  return [
    {
      id: 'parts',
      label: 'All four parts have words',
      status: total === 0 ? 'waiting' : missing.length === 0 ? 'met' : 'look',
      detail: missing.length === 0 ? 'Situation, Task, Action and Result are all there.' : `Still empty: ${joinNames(missing)}.`,
    },
    {
      id: 'action',
      label: `Action is at least ${MIN_ACTION_PERCENT}% of the words`,
      status: !shares ? 'waiting' : action >= MIN_ACTION_PERCENT ? 'met' : 'look',
      detail: shares ? `Action is ${action}%.` : waitingShares,
    },
    {
      id: 'setup',
      label: `Situation and Task are at most ${MAX_SETUP_PERCENT}%`,
      status: !shares ? 'waiting' : setup <= MAX_SETUP_PERCENT ? 'met' : 'look',
      detail: shares ? `Together they are ${setup}%.` : waitingShares,
    },
    {
      id: 'voice',
      label: 'Action says "I" more often than "we"',
      status: counts.a === 0 ? 'waiting' : voice.i > voice.we ? 'met' : 'look',
      detail: counts.a === 0 ? 'Write the Action first.' : `In Action: "I" ${voice.i}, "we" ${voice.we}.`,
    },
    {
      id: 'number',
      label: 'Result states a number',
      status: counts.r === 0 ? 'waiting' : numbers.length > 0 ? 'met' : 'look',
      detail:
        counts.r === 0 ? 'Write the Result first.'
          : numbers.length > 0 ? `Found: ${listNumbers(numbers)}. Check these are results, not dates or IDs.`
            : `${elsewhere.length > 0 ? `None in Result (earlier: ${listNumbers(elsewhere)}).` : 'No number found.'} ${NO_NUMBER_ADVICE}`,
    },
  ];
}

export const metCount = (checks: readonly Check[]): number => checks.filter((c) => c.status === 'met').length;
