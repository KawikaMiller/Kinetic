namespace Drills.Craft;

/// <summary>
/// A Test-Driven Kata. The tests in TddKataTests are numbered: each step adds one rule.
/// Work them in order: make the first failing test pass with the smallest change you can,
/// tidy up while everything stays green, then read the next one.
///
/// Add(text) returns the sum of the numbers in text.
/// - Empty text is 0.
/// - Numbers are separated by commas or newlines.
/// - A first line "//;" declares a separator that replaces the comma (newlines still separate).
///   Longer separators go in brackets, "//[***]", and there can be several, "//[*][%]".
///   Where two declared separators both fit at the same spot, the longer one is meant.
/// - Negative numbers throw ArgumentException, with every negative number in the message.
/// - Numbers above 1000 are ignored (1000 still counts).
///
///   Add("1\n2,3")            -> 6
///   Add("//;\n1;2")          -> 3
///   Add("2,1001")            -> 2
///   Add("//[*][%]\n1*2%3")   -> 6
///
/// Constraints: apart from negatives the text is well formed (no empty entries, spaces or trailing
/// separators). A separator never contains a digit, '-', '[', ']' or a newline.
///
/// Before coding, answer in chat:
/// - What is the smallest change that turns step 1 green?
/// - Which tests protect you when you change how the text is split?
/// </summary>
public static class TddKata
{
    public static int Add(string text) => throw new NotImplementedException();
}
