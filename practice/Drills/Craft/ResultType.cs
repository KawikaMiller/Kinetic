namespace Drills.Craft;

/// <summary>
/// A Result type: "this worked and here is the value, or it failed and here is why", so failure
/// travels as an ordinary return value instead of an exception.
///
/// - Result&lt;T, TError&gt;.Ok(value) / .Err(error) make one. IsOk says which it is.
/// - Value / Error read the contents and throw InvalidOperationException for the missing side.
/// - Map(f): an ok value becomes f(value).
/// - AndThen(f): for a step that can itself fail; f returns a Result and that is the outcome.
/// - MapError(f): changes the error.
///   In all three, the other side passes through untouched and f is not called.
/// - ValueOr(fallback); Match(onOk, onErr) calls exactly one and returns what it returned.
/// - Result.Attempt(f): ok with f's return value, or err with the exception it threw.
/// - Result.All(results): ok with all the values, otherwise the first error in list order.
///
///   Result&lt;int, string&gt;.Ok(2).Map(n => n * 10).ValueOr(0)         -> 20
///   Result&lt;int, string&gt;.Err("empty").Map(n => n * 10).ValueOr(0)  -> 0
///
/// Constraints: results are immutable. 0, "" and null are good values. Only Attempt catches:
/// an exception from a function passed to the other members goes to the caller.
///
/// Before coding, answer in chat:
/// - What does a method signature tell you about failure with exceptions, and with this type?
/// - When the second of five steps fails, what should the other three do?
/// </summary>
public sealed class Result<T, TError>
{
    public static Result<T, TError> Ok(T value) => throw new NotImplementedException();

    public static Result<T, TError> Err(TError error) => throw new NotImplementedException();

    public bool IsOk => throw new NotImplementedException();

    public T Value => throw new NotImplementedException();

    public TError Error => throw new NotImplementedException();

    public Result<TOut, TError> Map<TOut>(Func<T, TOut> f) => throw new NotImplementedException();

    public Result<TOut, TError> AndThen<TOut>(Func<T, Result<TOut, TError>> f) => throw new NotImplementedException();

    public Result<T, TOut> MapError<TOut>(Func<TError, TOut> f) => throw new NotImplementedException();

    public T ValueOr(T fallback) => throw new NotImplementedException();

    public TOut Match<TOut>(Func<T, TOut> onOk, Func<TError, TOut> onErr) => throw new NotImplementedException();
}

public static class Result
{
    public static Result<T, Exception> Attempt<T>(Func<T> body) => throw new NotImplementedException();

    public static Result<IReadOnlyList<T>, TError> All<T, TError>(IEnumerable<Result<T, TError>> results) =>
        throw new NotImplementedException();
}
