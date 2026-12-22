/**
 * A trie: a store of words.
 *
 * - insert(word): store a word. Storing it again changes nothing.
 * - search(word): true only if exactly this word was inserted.
 * - startsWith(prefix): true if at least one stored word begins with `prefix`.
 * - The empty string is a legal word. startsWith("") is true once anything is stored.
 *
 * Words may contain any characters; case matters. The time for an operation may grow with the
 * length of its string, not with the number of words stored.
 */
export class Trie {
  constructor() {
    throw new Error('Not implemented');
  }

  insert(word: string): void {
    throw new Error('Not implemented');
  }

  search(word: string): boolean {
    throw new Error('Not implemented');
  }

  startsWith(prefix: string): boolean {
    throw new Error('Not implemented');
  }
}
