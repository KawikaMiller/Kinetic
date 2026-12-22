namespace Drills.Algorithms;

[Trait("Phase", "5")]
public class CourseScheduleTests
{
    private const int Chains = 20;
    private const int ChainLength = 5_000;
    private const int Foundations = 5;
    private const int DownwardCourses = 30 * ChainLength;

    [Theory]
    [InlineData(2, new[] { 1, 0 })]
    [InlineData(3, new int[0])]                              // no prerequisites
    [InlineData(4, new[] { 1, 0, 2, 0, 3, 1, 3, 2 })]        // two routes to the same course
    [InlineData(4, new[] { 0, 1, 1, 2, 2, 3 })]              // higher numbers come first
    [InlineData(6, new[] { 1, 0, 3, 2, 5, 4 })]              // separate groups
    [InlineData(3, new[] { 1, 0, 1, 0, 2, 1 })]              // a repeated pair
    public void Order_ReturnsAValidOrder(int numCourses, int[] flatPairs)
    {
        var pairs = Pairs(flatPairs);
        AssertValidOrder(CourseSchedule.Order(numCourses, Pairs(flatPairs)), numCourses, pairs);
    }

    [Theory]
    [InlineData(2, new[] { 1, 0, 0, 1 })]
    [InlineData(1, new[] { 0, 0 })]                          // needs itself
    [InlineData(4, new[] { 1, 0, 2, 1, 3, 2, 1, 3 })]        // loop of three
    [InlineData(4, new[] { 1, 0, 2, 3, 3, 2 })]              // loop away from the other courses
    public void Order_Impossible_ReturnsEmpty(int numCourses, int[] flatPairs) =>
        Assert.Empty(CourseSchedule.Order(numCourses, Pairs(flatPairs)));

    [Fact]
    public void Order_NoCourses_ReturnsEmpty() => Assert.Empty(CourseSchedule.Order(0, []));

    [Fact]
    public void Order_SingleCourse() => Assert.Equal(new[] { 0 }, CourseSchedule.Order(1, []));

    [Theory]
    [InlineData(-1, new int[0])]
    [InlineData(2, new[] { 2, 0 })]
    [InlineData(2, new[] { 0, -1 })]
    [InlineData(2, new[] { 0, 2 })]
    public void Order_InvalidInput_Throws(int numCourses, int[] flatPairs) =>
        Assert.ThrowsAny<ArgumentException>(() => CourseSchedule.Order(numCourses, Pairs(flatPairs)));

    [Fact]
    public void Order_DoesNotMutateInput()
    {
        int[][] pairs = [[2, 1], [1, 0], [3, 1]];
        CourseSchedule.Order(4, pairs);
        Assert.Equal(new int[][] { [2, 1], [1, 0], [3, 1] }, pairs);
    }

    [Fact]
    public void LargeInput_ManyLongChains()
    {
        var pairs = LongChains().ToArray();
        var input = LongChains().ToArray();
        var order = Phase5Run.Timed(() => CourseSchedule.Order(Chains * ChainLength, input));
        AssertValidOrder(order, Chains * ChainLength, pairs);
    }

    [Fact]
    public void LargeInput_OneChainLoopsBack()
    {
        var pairs = LongChains().Append([0, ChainLength - 1]).ToArray();
        Assert.Empty(Phase5Run.Timed(() => CourseSchedule.Order(Chains * ChainLength, pairs)));
    }

    [Fact]
    public void LargeInput_DownwardChainsOnSharedFoundations()
    {
        var pairs = DownwardChains().ToArray();
        var input = DownwardChains().ToArray();
        var order = Phase5Run.Timed(() => CourseSchedule.Order(DownwardCourses + Foundations, input));
        AssertValidOrder(order, DownwardCourses + Foundations, pairs);
    }

    /// <summary>Long chains where each course needs the next number up, plus a few shared courses.</summary>
    private static IEnumerable<int[]> DownwardChains()
    {
        for (var course = 0; course < DownwardCourses; course++)
        {
            for (var f = 0; f < Foundations; f++) yield return [course, DownwardCourses + f];
            if (course % ChainLength != ChainLength - 1) yield return [course, course + 1];
        }
    }

    /// <summary>Separate long chains, with each chain's pairs listed from its far end.</summary>
    private static IEnumerable<int[]> LongChains()
    {
        for (var start = 0; start < Chains * ChainLength; start += ChainLength)
            for (var i = ChainLength - 1; i > 0; i--)
                yield return [start + i, start + i - 1];
    }

    private static int[][] Pairs(int[] flat) => flat.Chunk(2).ToArray();

    private static void AssertValidOrder(int[] order, int numCourses, int[][] pairs)
    {
        // every course exactly once
        Assert.Equal(Enumerable.Range(0, numCourses), order.Order());

        var position = new int[numCourses];
        for (var i = 0; i < order.Length; i++) position[order[i]] = i;
        foreach (var pair in pairs)
            Assert.True(position[pair[1]] < position[pair[0]], $"course {pair[0]} comes before course {pair[1]}, which it needs");
    }
}
