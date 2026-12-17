namespace Drills.Algorithms;

/// <summary>
/// Day 4, Drill 1: Valid Parentheses (intro to stacks)
///
/// <paramref name="s"/> contains only the characters ( ) [ ] { }.
/// Return true if the brackets are valid:
/// - every opener is closed by the SAME type of bracket
/// - brackets close in the correct order (the most recently opened closes first)
///
/// - "()[]{}" -> true
/// - "([{}])" -> true
/// - "(]"     -> false
/// - "([)]"   -> false  (right types, wrong order)
/// - ""       -> true
///
/// Constraint: O(n) time. State your time AND space Big-O in chat before running tests.
///
/// Before coding: what do you need to remember as you scan left to right,
/// and which end of it do you need to look at when a closer shows up?
/// </summary>
public static class ValidParentheses
{
    public static bool Solve(string s)
    {
        Stack<char> stack = [];
        Dictionary<char, char> map = [];

        map.Add(')', '(');
        map.Add(']', '[');
        map.Add('}', '{');

        foreach(var c in s)
        {
            if
            (   
                c == '(' || 
                c == '[' || 
                c == '{' 

            )
            {
                stack.Push(c);
            }
            else
            {
                map.TryGetValue(c, out char foundOpener);
                var peeked = stack.TryPeek(out char topOfStack);
                if(peeked && foundOpener == topOfStack)
                {
                    stack.Pop();
                }
                else
                {
                   return false;
                }
            }
        }

        return stack.Count == 0;
    }
}
