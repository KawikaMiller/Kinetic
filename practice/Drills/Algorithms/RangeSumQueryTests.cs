namespace Drills.Algorithms;

public class RangeSumQueryTests
{
    private static readonly int[] Sample = { -2, 0, 3, -5, 2, -1 };

    [Theory]
    [InlineData(0, 2, 1)]
    [InlineData(2, 5, -1)]
    [InlineData(0, 5, -3)]
    [InlineData(0, 0, -2)]   // single element at start
    [InlineData(5, 5, -1)]   // single element at end
    [InlineData(3, 3, -5)]   // single element in middle
    [InlineData(1, 1, 0)]
    public void ReturnsRangeSum(int left, int right, long expected) =>
        Assert.Equal(expected, new RangeSumQuery(Sample).SumRange(left, right));

    [Fact]
    public void SingleElementArray() =>
        Assert.Equal(7, new RangeSumQuery(new[] { 7 }).SumRange(0, 0));

    [Fact]
    public void RepeatedQueries_GiveSameAnswer()
    {
        var q = new RangeSumQuery(Sample);
        Assert.Equal(q.SumRange(1, 4), q.SumRange(1, 4));
        Assert.Equal(1, q.SumRange(0, 2));
    }

    [Fact]
    public void DoesNotOverflowInt()
    {
        var q = new RangeSumQuery(new[] { int.MaxValue, int.MaxValue, int.MaxValue });
        Assert.Equal(3L * int.MaxValue, q.SumRange(0, 2));
    }

    [Theory]
    [InlineData(-1, 2)]
    [InlineData(0, 6)]
    [InlineData(3, 2)]
    [InlineData(6, 6)]
    public void InvalidRange_Throws(int left, int right)
    {
        var q = new RangeSumQuery(Sample);
        Assert.Throws<ArgumentOutOfRangeException>(() => q.SumRange(left, right));
    }

    [Fact]
    public void ConstructorDoesNotAliasInput()
    {
        var nums = new[] { 1, 2, 3 };
        var q = new RangeSumQuery(nums);
        nums[0] = 100;
        Assert.Equal(6, q.SumRange(0, 2));
    }

    [Fact]
    public void ManyQueries_MustNotBeLinearEach()
    {
        var nums = Enumerable.Repeat(1, 100_000).ToArray();
        var q = new RangeSumQuery(nums);
        long total = 0;
        for (var i = 0; i < 200_000; i++) total += q.SumRange(0, nums.Length - 1);
        Assert.Equal(100_000L * 200_000, total);
    }
}
