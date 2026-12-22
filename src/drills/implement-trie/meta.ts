import type { DrillMeta } from '../types.ts';

export default {
  id: 'implement-trie',
  lessonId: 'tries',
  title: 'Implement a Trie',
  entry: 'Trie',
  difficulty: 'core',
  prompt: [
    'Build a `Trie` that stores words and answers two questions about them. It starts empty.',
    '`insert(word)` stores a word. `search(word)` is `true` only if that exact word was inserted. `startsWith(prefix)` is `true` if at least one stored word begins with `prefix` (a word begins with itself).',
    'The empty string is a legal word: `search("")` is `true` only after `insert("")`, and `startsWith("")` is `true` as soon as any word at all is stored.',
  ],
  examples: [
    { call: 't.insert("apple"); t.search("apple")', returns: 'true' },
    { call: 't.insert("apple"); t.search("app")', returns: 'false', note: '"app" was never inserted' },
    { call: 't.insert("apple"); t.startsWith("app")', returns: 'true' },
    { call: 'new Trie().startsWith("")', returns: 'false', note: 'nothing is stored yet' },
  ],
  constraints: [
    'Words may contain any characters, and upper and lower case differ.',
    'Inserting a word twice is harmless.',
    'The time for one operation may grow with the length of its string, but not with the number of words stored. The biggest test stores 100,000 words and then asks 180,000 questions.',
  ],
  think: [
    'How would you answer `startsWith` if the words were just kept in a list? What would that cost?',
    'What is the difference between "this text begins some word" and "this text is a word", and where will you record it?',
  ],
  hints: [
    'Many words begin the same way. How could you store a shared beginning only once?',
    'A tree with one node per character, where each node keeps its children by character and a flag saying a word ends here.',
  ],
  csharp: 'practice/Drills/Builds/Trie.cs',
} satisfies DrillMeta;
