namespace Drills.Craft;

[Trait("Phase", "8")]
public class ResultTypeTests
{
    private static Result<int, string> Ok(int n) => Result<int, string>.Ok(n);
    private static Result<int, string> Err(string e) => Result<int, string>.Err(e);

    private static TOut Never<TIn, TOut>(TIn _) => throw new InvalidDataException("a function was called that should not have been");

    [Fact]
    public void Ok_HoldsItsValue()
    {
        Assert.True(Ok(5).IsOk);
        Assert.Equal(5, Ok(5).Value);
    }

    [Fact]
    public void Err_HoldsItsError()
    {
        Assert.False(Err("boom").IsOk);
        Assert.Equal("boom", Err("boom").Error);
    }

    [Fact]
    public void MissingSide_Throws()
    {
        var good = Ok(5);
        var bad = Err("boom");
        Assert.Throws<InvalidOperationException>(() => good.Error);
        Assert.Throws<InvalidOperationException>(() => bad.Value);
    }

    [Fact]
    public void EmptyLookingValuesAndErrors_StillCount()
    {
        var zero = Ok(0);
        var nothing = Result<string?, string>.Ok(null);
        var blank = Err("");
        Assert.True(zero.IsOk);
        Assert.True(nothing.IsOk);
        Assert.False(blank.IsOk);
        Assert.Equal(0, zero.ValueOr(9));
        Assert.Null(nothing.Value);
        Assert.Equal("", blank.Error);
        var zeroError = Result<string, int>.Err(0);
        var nullError = Result<int, string?>.Err(null);
        Assert.False(zeroError.IsOk);
        Assert.False(nullError.IsOk);
        Assert.Equal(0, zeroError.Error);
        Assert.Null(nullError.Error);
    }

    [Fact]
    public void Map_ChangesValue_AndKeepsOriginal()
    {
        var r = Ok(2);
        Assert.Equal("n=2", r.Map(n => $"n={n}").Value);
        Assert.Equal(2, r.Value);
    }

    [Fact]
    public void Map_LeavesErrorAlone()
    {
        var r = Err("boom").Map(Never<int, int>);
        Assert.False(r.IsOk);
        Assert.Equal("boom", r.Error);
    }

    [Fact]
    public void AndThen_ContinuesWithTheNextStep()
    {
        Assert.Equal(3, Ok(2).AndThen(n => Ok(n + 1)).Value);
        Assert.Equal("no", Ok(2).AndThen(_ => Err("no")).Error);
    }

    [Fact]
    public void AndThen_SkipsAfterFailure() =>
        Assert.Equal("first", Err("first").AndThen(Never<int, Result<int, string>>).Error);

    [Fact]
    public void Chain_StopsAtFirstFailure()
    {
        var ran = 0;
        Func<int, Result<int, string>> Step(int limit) => n =>
        {
            ran++;
            return n < limit ? Ok(n + 1) : Err($"limit {limit}");
        };
        var r = Ok(0).AndThen(Step(5)).AndThen(Step(1)).AndThen(Step(9)).AndThen(Step(9));
        Assert.Equal("limit 1", r.Error);
        Assert.Equal(2, ran);
    }

    [Fact]
    public void MapError_ChangesOnlyTheError()
    {
        Assert.Equal(1, Err("x").MapError(e => e.Length).Error);
        Assert.Equal(4, Ok(4).MapError(Never<string, int>).Value);
    }

    [Fact]
    public void ValueOr_UsesFallbackOnlyOnFailure()
    {
        Assert.Equal(1, Ok(1).ValueOr(9));
        Assert.Equal(9, Err("x").ValueOr(9));
    }

    [Fact]
    public void Match_RunsExactlyOneSide()
    {
        Assert.Equal(6, Ok(3).Match(n => n * 2, Never<string, int>));
        Assert.Equal("failed: no", Err("no").Match(Never<int, string>, e => $"failed: {e}"));
    }

    [Fact]
    public void ThrowingFunction_IsNotSwallowed()
    {
        var good = Ok(1);
        var bad = Err("x");
        Assert.Throws<InvalidDataException>(() => good.Map(Never<int, int>));
        Assert.Throws<InvalidDataException>(() => good.AndThen(Never<int, Result<int, string>>));
        Assert.Throws<InvalidDataException>(() => bad.MapError(Never<string, int>));
        Assert.Throws<InvalidDataException>(() => good.Match(Never<int, int>, _ => 0));
    }

    [Fact]
    public void Attempt_WrapsANormalReturn()
    {
        var r = Result.Attempt(() => int.Parse("12"));
        Assert.True(r.IsOk);
        Assert.Equal(12, r.Value);
    }

    [Fact]
    public void Attempt_TurnsAThrowIntoAnError()
    {
        var thrown = new ArgumentOutOfRangeException("n");
        var r = Result.Attempt<int>(() => throw thrown);
        Assert.False(r.IsOk);
        Assert.Same(thrown, r.Error);
    }

    [Fact]
    public void All_CollectsValuesInOrder() =>
        Assert.Equal(new[] { 3, 1, 3 }, Result.All(new[] { Ok(3), Ok(1), Ok(3) }).Value);

    [Fact]
    public void All_OfNothing_IsOkAndEmpty()
    {
        var r = Result.All(Array.Empty<Result<int, string>>());
        Assert.True(r.IsOk);
        Assert.Empty(r.Value);
    }

    [Fact]
    public void All_ReportsTheFirstError() =>
        Assert.Equal("a", Result.All(new[] { Ok(1), Err("a"), Err("b") }).Error);
}
