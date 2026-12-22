import type { DrillMeta } from '../types.ts';

export default {
  id: 'longest-substring-no-repeat',
  lessonId: 'sliding-window',
  title: 'Longest Substring Without Repeats',
  entry: 'lengthOfLongestSubstring',
  difficulty: 'core',
  prompt: [
    'Given a string `s`, return the length of the longest substring in which no character appears more than once.',
    'A substring is a run of neighbouring characters: you cannot skip any. Return the length, not the substring itself.',
  ],
  examples: [
    { call: 'lengthOfLongestSubstring("abcabcbb")', returns: '3', note: '"abc"' },
    { call: 'lengthOfLongestSubstring("pwwkew")', returns: '3', note: '"wke"; "pwke" skips a character, so it does not count' },
    { call: 'lengthOfLongestSubstring("bbbbb")', returns: '1' },
    { call: 'lengthOfLongestSubstring("")', returns: '0' },
  ],
  constraints: [
    '`s` may hold letters, digits, spaces, punctuation and many other characters. Each character is one UTF-16 code unit.',
    'Characters are compared exactly, so `a` and `A` are different.',
    'It has to be O(n): the biggest test has 200,000 characters and a very long answer.',
  ],
  think: [
    'What is the brute-force time complexity, and what kind of input makes it worst?',
    'What should the answer be for `"abba"`? Walk through it by hand.',
  ],
  hints: [
    'When you meet a character you already have, how much of what you have scanned is still usable?',
    'A sliding window whose edges only move forward, with a set (or a map of last positions) describing what is inside it.',
  ],
  csharp: 'practice/Drills/Algorithms/LongestSubstringNoRepeat.cs',
} satisfies DrillMeta;
