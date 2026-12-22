namespace Drills.Algorithms;

/// <summary>
/// Edit Distance
///
/// Return the smallest number of single-character edits that turn a into b. An edit inserts,
/// deletes or replaces one character. Case matters.
///
/// - "horse",  "ros"     -> 3   (replace h with r, delete r, delete e)
/// - "kitten", "sitting" -> 3
/// - "ab",     "ba"      -> 2   (swapping neighbours is not a single edit)
/// - "",       "abc"     -> 3
///
/// Constraints: each string has 0 to 500 characters (never null). The running time must be
/// polynomial, about a.Length * b.Length. Trying every sequence of edits will not finish.
///
/// Before coding, answer in chat: what is the answer when one string is empty? Turn "sunday"
/// into "saturday" by hand: how would you convince yourself that no shorter way exists?
/// </summary>
public static class EditDistance
{
    public static int Solve(string a, string b) => throw new NotImplementedException();
}
