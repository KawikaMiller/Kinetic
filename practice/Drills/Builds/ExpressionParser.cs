namespace Drills.Builds;

/// <summary>
/// Build: a tokenizer and calculator for arithmetic written as text.
///
/// Work it out yourself: DataTable.Compute, scripting engines, compiling the text and anything
/// else that calculates a string for you are not allowed.
///
/// Tokenize(source) returns the pieces of the text, exactly as written. A piece is a number or
/// one of + - * / ^ ( ). A number is one or more digits 0-9, optionally followed by a '.' and
/// one or more digits. Spaces, tabs, '\n' and '\r' separate pieces and are dropped. Throw
/// FormatException on any other character, and on a '.' that does not fit the number rule.
/// Tokenize does not care whether the pieces make sense together.
///
/// Evaluate(source) returns the value of the expression. An expression is a number; or an
/// expression in brackets; or '-' followed by an expression; or two expressions with one of
/// + - * / ^ between them.
///
/// From tightest binding to loosest: ^ (grouped from the right), a leading -, then * and /
/// (grouped from the left), then + and - (grouped from the left).
/// A '-' is a leading minus when it stands where a value is expected: at the start, after '('
/// or after an operator. It may be repeated.
///
/// - Tokenize("-12 + (3.50)") -> ["-", "12", "+", "(", "3.50", ")"]
/// - "2 + 3 * 4"    -> 14
/// - "2 ^ 3 ^ 2"    -> 512   (2 ^ (3 ^ 2))
/// - "-2 ^ 2"       -> -4    (-(2 ^ 2))
/// - "-2 * 3"       -> -6    ((-2) * 3)
/// - "2 ^ -2 ^ 2"   -> 0.0625  (2 ^ (-(2 ^ 2)))
/// - "7 / 2"        -> 3.5
/// - "010"          -> 10
///
/// Errors:
/// - FormatException: Evaluate is given anything that is not an expression as described (empty
///   text, a missing value or operator, unmatched brackets, "()", "1 2", "2(3)", a leading '+',
///   or a character Tokenize rejects).
/// - ArithmeticException (or a subclass such as DivideByZeroException): any step of the
///   calculation is not a finite number: dividing by zero, "0 ^ -1", "(-8) ^ 0.5" or
///   "10 ^ 400", even if a later step would hide it. A number too large to hold, such as one
///   of 400 digits, counts too.
/// For text that is both malformed and not finite, such as "1 / 0 +", either exception is
/// accepted.
///
/// The time taken must grow linearly with the length of the text: the biggest test is about
/// 200,000 characters. Brackets and leading minuses nest at most 1,000 deep, and no run of
/// operators outside brackets has more than 10,000 of them.
///
/// Before coding, answer in chat: work out 1 + 2 * 3 ^ 2 - 4 by hand. In what order did you do
/// the steps, and what told you the order? State your time and space costs.
/// </summary>
public static class ExpressionParser
{
    public static string[] Tokenize(string source) => throw new NotImplementedException();

    public static double Evaluate(string source) => throw new NotImplementedException();
}
