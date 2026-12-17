import type { DrillMeta } from '../types.ts';

export default {
  id: 'valid-palindrome',
  lessonId: 'two-pointers',
  title: 'Valid Palindrome',
  entry: 'isPalindrome',
  difficulty: 'warm-up',
  prompt: [
    'Return `true` if the string reads the same forwards and backwards, considering only letters and digits and ignoring letter case.',
    'An empty string, or one with no letters or digits (like `" .,"`), counts as a palindrome.',
  ],
  examples: [
    { call: 'isPalindrome("A man, a plan, a canal: Panama")', returns: 'true' },
    { call: 'isPalindrome("race a car")', returns: 'false' },
    { call: 'isPalindrome(" .,")', returns: 'true', note: 'nothing to compare' },
  ],
  constraints: [
    'Aim for O(n) time and O(1) extra space: no cleaned-up copy of the string, no reversing it, no chained array methods.',
    'The biggest test is a million characters.',
  ],
  think: ['How many pointers, where do they start, and when do you stop?'],
  hints: [
    'If you never build a second string, what are the only things you need to remember about where you are in the original?',
    'Two pointers, one from each end, moving toward the middle. What should each one do when it lands on a character that does not count?',
  ],
  csharp: 'practice/Drills/Algorithms/ValidPalindrome.cs',
} satisfies DrillMeta;
