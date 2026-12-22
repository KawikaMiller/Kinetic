namespace Drills.Builds;

/// <summary>
/// Phase 4: Implement a Trie
///
/// A store of words. It starts empty.
///
/// - Insert(word): store a word. Storing it again changes nothing.
/// - Search(word): true only if exactly this word was inserted.
/// - StartsWith(prefix): true if at least one stored word begins with prefix (a word begins with itself).
/// - The empty string is a legal word: Search("") is true only after Insert(""), and StartsWith("")
///   is true as soon as any word at all is stored.
///
/// - Insert("apple"): Search("apple") -> true, Search("app") -> false, StartsWith("app") -> true
///
/// Constraints: words may contain any characters; case matters. The time for one operation may grow
/// with the length of its string, but not with the number of words stored.
///
/// Before coding, answer in chat: what would StartsWith cost if the words were kept in a list? What is
/// the difference between "this begins some word" and "this is a word", and where will you record it?
/// </summary>
public class Trie
{
    public Trie() => throw new NotImplementedException();

    public void Insert(string word) => throw new NotImplementedException();

    public bool Search(string word) => throw new NotImplementedException();

    public bool StartsWith(string prefix) => throw new NotImplementedException();
}
