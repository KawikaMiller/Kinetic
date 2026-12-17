namespace Drills.Algorithms;

/// <summary>
/// Day 1, Drill 2: Valid Palindrome
///
/// Return true if <paramref name="s"/> reads the same forwards and backwards,
/// considering ONLY letters and digits, and ignoring letter case.
///
/// - "A man, a plan, a canal: Panama" -> true
/// - "race a car" -> false
/// - An empty string, or one with no letters/digits (e.g. " .,"), counts as a palindrome.
///
/// Constraint: aim for O(n) time and O(1) extra space.
/// That means no building a cleaned-up copy of the string, no reversing it, no LINQ chains.
///
/// Before coding: how many pointers, where do they start, and when do you stop?
/// </summary>
public static class ValidPalindrome
{
    public static bool Solve(string s)
    {
        var left = 0; // starts at first character of `s`
        var right = s.Length - 1; // starts at ending character of `s`

        while (left < right)
        {
            // check for non-alphanumeric characters
            while(left < right && !char.IsLetterOrDigit(s[left]))
            {
                left++;
            }

            while(right > left && !char.IsLetterOrDigit(s[right]))
            {
                right--;
            }

            if (left >= right) return true;

            // check if the alphanumeric characters actually match
            if( char.ToLowerInvariant(s[left]) != char.ToLowerInvariant(s[right]) )
            {
                // if they dont match, return false because its not a palindrome.
                return false;
            }

            // move pointers to the middle.
            left++;
            right--;
        }
        return true;

    }
}
