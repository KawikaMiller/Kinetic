import { describe, expect, it } from 'vitest';
import {
  EMPTY_STORY, MAX_LISTED, MAX_PART_CHARS, MIN_WORDS_FOR_SHARES, NEAR_LIMIT_CHARS, TARGET_WORDS, checkStory, clearDraft, countParts,
  countVoice, findNumbers, isBlank, isStory, limitNotice, listNumbers, restoreDraft,
  metCount, sharePercent, spokenSeconds, totalWords, wordCount, words, type CheckId, type Story,
} from './model';
import { EXAMPLES } from './stories';

const statuses = (story: Story) => Object.fromEntries(checkStory(story).map((c) => [c.id, c.status])) as Record<CheckId, string>;
const detail = (story: Story, id: CheckId) => checkStory(story).find((c) => c.id === id)!.detail;
const filler = (n: number) => Array.from({ length: n }, () => 'word').join(' ');

describe('words', () => {
  it('counts nothing in empty, blank or punctuation-only text', () => {
    for (const text of ['', '   ', '\n\t', '... !! — ?', '🎉 🚀']) expect(wordCount(text)).toBe(0);
  });
  it('keeps contractions, decimals and accented words whole', () => {
    expect(words("I'm at 3.5 cafés, don’t ask")).toEqual(["I'm", 'at', '3.5', 'cafés', 'don’t', 'ask']);
  });
  it('splits hyphenated words and counts text written without spaces', () => {
    expect(words('full-time')).toEqual(['full', 'time']);
    expect(wordCount('私はテストを書きました')).toBeGreaterThan(1);
  });
});

describe('shares and time', () => {
  it('is all zero for an empty story', () => {
    const counts = countParts(EMPTY_STORY);
    expect(totalWords(counts)).toBe(0);
    expect(sharePercent(counts, 'a')).toBe(0);
  });
  it('gives each part its share of the words', () => {
    const counts = countParts({ s: filler(1), t: filler(1), a: filler(6), r: filler(2) });
    expect([sharePercent(counts, 's'), sharePercent(counts, 'a'), sharePercent(counts, 'r')]).toEqual([10, 60, 20]);
  });
  it('turns words into seconds at the assumed pace', () => {
    expect(spokenSeconds(0)).toBe(0);
    expect(spokenSeconds(130)).toBe(60);
  });
});

describe('countVoice', () => {
  it('counts subjects in either case and with either apostrophe', () => {
    expect(countVoice("I did. i'm sure I’ve done it; we’re done, WE won")).toEqual({ i: 3, we: 2 });
  });
  it.each([
    ['Phase I of World War I, then I/O and the I-9 form', 0, 0],
    ['Im here, ive done it, I’d’ve too, I＇m sure, I´m sure', 5, 0],
    ['_I_ built it and **we** shipped', 1, 1],
    ['He said “we should” and "we must", so I refused', 1, 0],
  ])('reads %j', (text, i, we) => {
    expect(countVoice(text)).toEqual({ i, we });
  });
  it('ignores words that merely contain the letters, and objects such as me, us and our', () => {
    expect(countVoice('It is in Iowa; the web was weird. Tell me about us and our US office.')).toEqual({ i: 0, we: 0 });
  });
});

describe('findNumbers', () => {
  it.each([
    ['cut latency by 40%', ['40']],
    ['from 9 seconds to under 1', ['9', '1']],
    ['it is 3x faster, now 200ms', ['3x', '200ms']],
    ['saved $1,200 a month', ['1,200']],
    ['twelve releases and Twenty-one users', ['twelve', 'Twenty']],
    ['halved the build, then doubled coverage', ['halved', 'doubled']],
    ['a third of tickets, a quarter of the time', ['third', 'quarter']],
    ['ninety percent', ['ninety percent']],
    ['٤٠ تذكرة', ['٤٠']],
    ['we served 2000 users', ['2000']],
    ['served by 2000 users', ['2000']],
    ['grew from 1999 to 2050 requests', ['2050']],
    ['a tenfold drop, or 10-fold', ['tenfold', '10']],
    ['cut by a third, ½ the time', ['third', '½']],
    ['a single rollback, only one page, down to one', ['single', 'one', 'one']],
    ['one in four, from 3 to none', ['one', 'four', '3', 'none']],
    ['2.5 million rows', ['2.5 million']],
    ['cut error 40% and twenty-one bugs', ['40', 'twenty']],
  ])('finds amounts in %j', (text, expected) => {
    expect(findNumbers(text)).toEqual(expected);
  });
  it.each([
    '', 'much faster', 'one of them took a second look', 'no one complained', 'hundreds of happy users',
    'shipped in Q3 on v2 using S3', 'launched in 2024', 'since March 2023', 'the third attempt this quarter',
    'on March 3, 2024', 'on 3 March', '2024-03-05', 'between 2019 and 2021', '2024 was the year', 'early 2024, last year 2023',
    'the 1st time in the 21st century', '2nd attempt', 'HTTP 500 errors', 'the error 404 page', 'ticket #12 and JIRA-1234',
    'Python 3, Windows 11, version 2.1, port 8080', 'support is 24/7 from 3pm', '1. We fixed it.\n2. Everyone was happy.',
    'see https://example.com/pull/123', 'two-factor auth and a half-finished feature', 'a double booking, double-checked',
    'in a quarter or one quarter later', '100s of users in the 1990s',
  ])('finds no amount in %j', (text) => {
    expect(findNumbers(text)).toEqual([]);
  });
});

describe('checkStory', () => {
  it('waits on everything for an empty story', () => {
    expect(Object.values(statuses(EMPTY_STORY))).toEqual(Array(5).fill('waiting'));
    expect(metCount(checkStory(EMPTY_STORY))).toBe(0);
  });
  it('names the empty parts', () => {
    expect(detail({ ...EMPTY_STORY, s: 'x' }, 'parts')).toBe('Still empty: Task, Action and Result.');
  });
  it('does not judge proportions before there are enough words', () => {
    const short = { s: '', t: '', a: filler(MIN_WORDS_FOR_SHARES - 1), r: '' };
    expect(statuses(short).action).toBe('waiting');
    expect(statuses({ ...short, a: filler(MIN_WORDS_FOR_SHARES) }).action).toBe('met');
  });
  it('flags a long setup and a short action', () => {
    const s = statuses({ s: filler(30), t: filler(10), a: filler(10), r: filler(5) });
    expect([s.action, s.setup]).toEqual(['look', 'look']);
  });
  it('accepts the exact limits', () => {
    const s = statuses({ s: filler(25), t: filler(10), a: filler(45), r: filler(20) });
    expect([s.action, s.setup]).toEqual(['met', 'met']);
  });
  it('wants "I" to outnumber "we": a tie or neither is worth a look', () => {
    const voice = (a: string) => statuses({ ...EMPTY_STORY, a }).voice;
    expect([voice('I tested it'), voice('we did it'), voice('I and we'), voice('the team did it')]).toEqual(['met', 'look', 'look', 'look']);
  });
  it('says when the only number is outside the result', () => {
    const story = { s: 'we had 5 services', t: '', a: '', r: 'it got better' };
    expect(statuses(story).number).toBe('look');
    expect(detail(story, 'number')).toContain('None in Result (earlier: 5).');
  });
  it('never asks for a number to be made up, and asks for found ones to be checked', () => {
    expect(detail({ ...EMPTY_STORY, r: 'it got better' }, 'number')).toContain('Never make a number up');
    expect(detail({ ...EMPTY_STORY, r: '9 to 5' }, 'number')).toContain('not dates or IDs');
  });
  it('lists each amount once and caps the list', () => {
    expect(listNumbers(['12', '3', '12'])).toBe('12, 3');
    expect(listNumbers(['1', '2', '3', '4', '5', '6', '7'].slice(0, MAX_LISTED + 2))).toBe('1, 2, 3, 4, 5 and 2 more');
  });
});

describe('isStory', () => {
  it('accepts a story and rejects other shapes', () => {
    expect(isStory(EMPTY_STORY)).toBe(true);
    for (const bad of [null, 'text', [], {}, { s: '', t: '', a: '' }, { s: '', t: '', a: '', r: 4 }, { ...EMPTY_STORY, a: 'x'.repeat(MAX_PART_CHARS + 1) }]) {
      expect(isStory(bad)).toBe(false);
    }
  });
  it('knows a blank story', () => {
    expect(isBlank({ ...EMPTY_STORY, s: '  ' })).toBe(true);
    expect(isBlank({ ...EMPTY_STORY, r: 'x' })).toBe(false);
  });
});

describe('limitNotice', () => {
  it('is silent until close, then counts down, then says the part is full', () => {
    expect(limitNotice(NEAR_LIMIT_CHARS - 1)).toBeNull();
    expect(limitNotice(MAX_PART_CHARS - 10)).toBe('10 characters left in this part.');
    for (const length of [MAX_PART_CHARS - 1, MAX_PART_CHARS]) expect(limitNotice(length)).toContain('full');
  });
});

describe('clear and restore', () => {
  const story = { ...EMPTY_STORY, a: 'mine' };
  const other = { ...EMPTY_STORY, a: 'newer' };
  it('keeps the cleared draft until the next clear', () => {
    const cleared = clearDraft({ draft: story, cleared: EMPTY_STORY });
    expect(cleared).toEqual({ draft: EMPTY_STORY, cleared: story });
    expect(clearDraft(cleared)).toBe(cleared);
    expect(restoreDraft(cleared)).toEqual({ draft: story, cleared: EMPTY_STORY });
  });
  it('swaps rather than overwrites what was written after clearing', () => {
    expect(restoreDraft({ draft: other, cleared: story })).toEqual({ draft: story, cleared: other });
  });
  it('does nothing with no cleared draft', () => {
    const drafts = { draft: story, cleared: EMPTY_STORY };
    expect(restoreDraft(drafts)).toBe(drafts);
  });
});

describe('the example stories', () => {
  it.each(EXAMPLES)('$id: the strong telling is as long as the lesson advises', (e) => {
    const total = totalWords(countParts(e.strong));
    expect(total).toBeGreaterThanOrEqual(TARGET_WORDS.min);
    expect(total).toBeLessThanOrEqual(TARGET_WORDS.max);
  });
  it.each(EXAMPLES)('$id: the strong telling meets every check', (e) => {
    expect(metCount(checkStory(e.strong))).toBe(5);
  });
  it.each(EXAMPLES)('$id: the weak telling meets only the one about having four parts', (e) => {
    expect(checkStory(e.weak).filter((c) => c.status === 'met').map((c) => c.id)).toEqual(['parts']);
  });
});
