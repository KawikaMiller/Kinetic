import type { DrillMeta } from '../types.ts';

export default {
  id: 'group-anagrams',
  lessonId: 'hash-table',
  title: 'Group Anagrams',
  entry: 'groupAnagrams',
  difficulty: 'core',
  prompt: [
    'Given an array of lowercase strings, group together the strings that are anagrams of each other (same letters, same counts, any order). Return the groups.',
    'The order of the groups, and of the strings inside a group, does not matter. Duplicate strings stay.',
  ],
  examples: [
    { call: 'groupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"])', returns: '[["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]' },
    { call: 'groupAnagrams([""])', returns: '[[""]]' },
    { call: 'groupAnagrams([])', returns: '[]' },
  ],
  constraints: ['It has to scale: the biggest test has 100,000 words, so comparing every pair of words is out.'],
  think: [
    'What do all anagrams of "eat" have in common that you can compute from the string alone?',
    'What does that make a good map key? What would make a bad one?',
  ],
  hints: [
    'You need something every anagram of a word shares, computed from that word alone. What stays the same when you rearrange letters?',
    'Use a hash map from a canonical form of the word to the list of words that share it. Be careful: the key has to compare by content.',
  ],
  csharp: 'practice/Drills/Algorithms/GroupAnagrams.cs',
} satisfies DrillMeta;
