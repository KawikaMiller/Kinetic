namespace Drills.Algorithms;

public class TwoSumTests
{
    [Fact]
    public void Basic() =>
        Assert.Equal(new[] { 0, 1 }, TwoSum.Solve(new[] { 2, 7, 11, 15 }, 9));

    [Fact]
    public void AnswerNotAtStart() =>
        Assert.Equal(new[] { 1, 2 }, TwoSum.Solve(new[] { 3, 2, 4 }, 6));

    [Fact]
    public void DuplicateValues() =>
        Assert.Equal(new[] { 0, 1 }, TwoSum.Solve(new[] { 3, 3 }, 6));

    [Fact]
    public void CannotReuseSameElement() =>
        Assert.Equal(new[] { 1, 3 }, TwoSum.Solve(new[] { 5, 3, 9, 3 }, 6));

    [Fact]
    public void Negatives() =>
        Assert.Equal(new[] { 0, 3 }, TwoSum.Solve(new[] { -4, 1, 2, 4, 8 }, 0));

    [Fact]
    public void ZeroTarget_WithZeros() =>
        Assert.Equal(new[] { 1, 3 }, TwoSum.Solve(new[] { 7, 0, 5, 0 }, 0));

    [Fact]
    public void LargeInput_MustNotBeQuadratic()
    {
        var n = 200_000;
        var nums = Enumerable.Range(0, n).ToArray();
        // only valid pair: the last two elements
        var result = TwoSum.Solve(nums, (n - 1) + (n - 2));
        Assert.Equal(new[] { n - 2, n - 1 }, result);
    }
}
