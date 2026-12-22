import type { Case } from '../types.ts';
import { construct, scenario, withinBudget, SCALE_BUDGET_MS } from '../runner/helpers.ts';

interface WordStore {
  insert(word: string): void;
  search(word: string): boolean;
  startsWith(prefix: string): boolean;
}

const WORDS = 100_000;
const MISSES = 80_000;

const store = (subject: unknown, ...words: string[]) => {
  const trie = construct<WordStore>(subject);
  for (const word of words) trie.insert(word);
  return trie;
};

/** A different five-letter word for every number below 26^5. */
const wordFor = (n: number) =>
  Array.from({ length: 5 }, (_, i) => String.fromCharCode(97 + (Math.floor(n / 26 ** i) % 26))).join('');

export default [
  scenario('A new trie holds nothing', (subject, t) => {
    const trie = store(subject);
    t.equal(trie.search('a'), false, 'search("a")');
    t.equal(trie.startsWith('a'), false, 'startsWith("a")');
    t.equal(trie.search(''), false, 'search("")');
    t.equal(trie.startsWith(''), false, 'startsWith("")');
  }),
  scenario('An inserted word is found', (subject, t) => {
    const trie = store(subject, 'apple');
    t.equal(trie.search('apple'), true, 'search("apple")');
    t.equal(trie.startsWith('apple'), true, 'a word begins with itself');
  }),
  scenario('The beginning of a word is not a word', (subject, t) => {
    const trie = store(subject, 'apple');
    t.equal(trie.search('app'), false, 'search("app")');
    t.equal(trie.startsWith('app'), true, 'startsWith("app")');
    t.equal(trie.startsWith('a'), true, 'startsWith("a")');
  }),
  scenario('It becomes a word once inserted', (subject, t) => {
    const trie = store(subject, 'apple', 'app');
    t.equal(trie.search('app'), true, 'search("app")');
    t.equal(trie.search('apple'), true, 'search("apple")');
    t.equal(trie.search('appl'), false, 'search("appl")');
  }),
  scenario('A longer word than the stored one is not found', (subject, t) => {
    const trie = store(subject, 'app');
    t.equal(trie.search('apple'), false, 'search("apple")');
    t.equal(trie.startsWith('apple'), false, 'startsWith("apple")');
  }),
  scenario('The middle or end of a word does not count', (subject, t) => {
    const trie = store(subject, 'apple');
    t.equal(trie.search('ple'), false, 'search("ple")');
    t.equal(trie.startsWith('ple'), false, 'startsWith("ple")');
    t.equal(trie.startsWith('pp'), false, 'startsWith("pp")');
  }),
  scenario('Words that share a beginning', (subject, t) => {
    const trie = store(subject, 'car', 'cart', 'cat');
    t.equal(trie.search('car'), true, 'car');
    t.equal(trie.search('cart'), true, 'cart');
    t.equal(trie.search('cat'), true, 'cat');
    t.equal(trie.search('ca'), false, 'ca');
    t.equal(trie.startsWith('ca'), true, 'startsWith("ca")');
    t.equal(trie.search('cab'), false, 'cab');
    t.equal(trie.startsWith('cab'), false, 'startsWith("cab")');
  }),
  scenario('Letters from two words do not combine', (subject, t) => {
    const trie = store(subject, 'ab', 'cd');
    t.equal(trie.search('ad'), false, 'search("ad")');
    t.equal(trie.startsWith('cb'), false, 'startsWith("cb")');
  }),
  scenario('Inserting the same word twice', (subject, t) => {
    const trie = store(subject, 'dog', 'dog');
    t.equal(trie.search('dog'), true, 'search("dog")');
    t.equal(trie.search('do'), false, 'search("do")');
  }),
  scenario('The empty word', (subject, t) => {
    const trie = store(subject, '');
    t.equal(trie.search(''), true, 'search("")');
    t.equal(trie.startsWith(''), true, 'startsWith("")');
    t.equal(trie.search('a'), false, 'search("a")');
    t.equal(trie.startsWith('a'), false, 'startsWith("a")');
  }),
  scenario('The empty text against a stored word', (subject, t) => {
    const trie = store(subject, 'a');
    t.equal(trie.search(''), false, 'search("")');
    t.equal(trie.startsWith(''), true, 'startsWith("")');
  }),
  scenario('Upper and lower case differ', (subject, t) => {
    const trie = store(subject, 'Apple');
    t.equal(trie.search('apple'), false, 'search("apple")');
    t.equal(trie.startsWith('a'), false, 'startsWith("a")');
    t.equal(trie.search('Apple'), true, 'search("Apple")');
  }),
  scenario('Spaces, digits and punctuation are ordinary characters', (subject, t) => {
    const trie = store(subject, 'new york', 'a1-b2', 'é!');
    t.equal(trie.search('new york'), true, '"new york"');
    t.equal(trie.startsWith('new '), true, 'startsWith("new ")');
    t.equal(trie.search('a1-b2'), true, '"a1-b2"');
    t.equal(trie.search('é!'), true, '"é!"');
    t.equal(trie.search('newyork'), false, '"newyork"');
  }),
  scenario('Symbols never appear out of nowhere', (subject, t) => {
    const trie = store(subject, 'a');
    for (const symbol of ['$', '*', '#', '.', '\0']) {
      t.equal(trie.search(`a${symbol}`), false, `search of "a" plus ${JSON.stringify(symbol)}`);
      t.equal(trie.startsWith(`a${symbol}`), false, `startsWith of "a" plus ${JSON.stringify(symbol)}`);
    }
  }),
  scenario('A stored symbol is just a character', (subject, t) => {
    const trie = store(subject, 'a$', 'a*', 'a#', 'a.');
    t.equal(trie.search('a'), false, 'search("a")');
    t.equal(trie.search('a$'), true, 'search("a$")');
    t.equal(trie.search('a*'), true, 'search("a*")');
  }),
  scenario('Two tries are independent', (subject, t) => {
    const first = store(subject, 'one');
    const second = store(subject, 'two');
    t.equal(first.search('two'), false, 'the first should not see "two"');
    t.equal(second.search('one'), false, 'the second should not see "one"');
  }),
  scenario('A very long word', (subject, t) => {
    const long = 'ab'.repeat(2_500);
    const trie = store(subject, long);
    t.equal(trie.search(long), true, 'the whole word');
    t.equal(trie.startsWith(long.slice(0, -1)), true, 'all but its last character');
    t.equal(trie.search(long.slice(0, -1)), false, 'all but its last character is not a word');
  }),
  scenario('100,000 words and 180,000 questions stay fast', (subject, t) => {
    const words = Array.from({ length: WORDS }, (_, i) => wordFor(i));
    let found = 0;
    let wrong = 0;
    const started = performance.now();
    withinBudget(SCALE_BUDGET_MS, () => {
      const trie = store(subject, ...words);
      for (const word of words) if (trie.search(word)) found++;
      for (let i = 0; i < MISSES; i++) {
        if (trie.startsWith(`${wordFor(i)}!`)) wrong++;
        // Give up early, with a message, instead of running on for a long time.
        if (i % 1_000 === 0) t.ok(performance.now() - started < SCALE_BUDGET_MS, 'the questions are taking too long');
      }
    });
    t.equal(found, WORDS, 'stored words found');
    t.equal(wrong, 0, 'beginnings reported that no word has');
  }),
] satisfies Case[];
