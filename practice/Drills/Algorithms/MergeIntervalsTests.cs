namespace Drills.Algorithms;

[Trait("Phase", "6")]
public class MergeIntervalsTests
{
    private const int Large = 100_000;
    private const int Stride = 7919; // coprime with Large: visits every index once, out of order

    public static TheoryData<int[][], int[][]> Cases => new()
    {
        { [[1, 3], [2, 6], [8, 10], [15, 18]], [[1, 6], [8, 10], [15, 18]] },
        { [[4, 5], [1, 4]], [[1, 5]] },
        { [[1, 2], [3, 4]], [[1, 2], [3, 4]] },
        { [], [] },
        { [[2, 7]], [[2, 7]] },
        { [[1, 10], [2, 3]], [[1, 10]] },
        { [[1, 2], [1, 5]], [[1, 5]] },
        { [[3, 4], [3, 4], [3, 4]], [[3, 4]] },
        { [[5, 5], [1, 1], [5, 5]], [[1, 1], [5, 5]] },
        { [[1, 3], [3, 3]], [[1, 3]] },
        { [[2, 3], [4, 5], [6, 7], [1, 10]], [[1, 10]] },
        { [[5, 7], [1, 3], [3, 5]], [[1, 7]] },
        { [[-2, 0], [-10, -5], [-6, -3]], [[-10, -3], [-2, 0]] },
        { [[int.MaxValue, int.MaxValue], [int.MinValue, int.MinValue]], [[int.MinValue, int.MinValue], [int.MaxValue, int.MaxValue]] },
        { [[0, int.MaxValue], [int.MinValue, 0]], [[int.MinValue, int.MaxValue]] },
    };

    [Theory]
    [MemberData(nameof(Cases))]
    public void Solve_CombinesIntervals(int[][] input, int[][] expected) =>
        Assert.Equal(expected, MergeIntervals.Solve(input));

    [Fact]
    public void DoesNotMutateInput()
    {
        int[][] input = [[8, 10], [2, 6], [1, 3]];
        Assert.Equal([[1, 6], [8, 10]], MergeIntervals.Solve(input));
        Assert.Equal([[8, 10], [2, 6], [1, 3]], input);
    }

    [Fact]
    public void StartAfterEnd_Throws() =>
        Assert.Throws<ArgumentException>(() => MergeIntervals.Solve([[1, 2], [5, 4]]));

    [Fact]
    public void LargeInput_NothingCombines()
    {
        var input = Enumerable.Range(0, Large).Select(i => (int)((long)i * Stride % Large))
            .Select(k => new[] { 3 * k, 3 * k + 1 }).ToArray();
        var result = GuardedRun.Run(() => MergeIntervals.Solve(input), TimeSpan.FromSeconds(1.5));
        Assert.Equal(Enumerable.Range(0, Large).Select(i => new[] { 3 * i, 3 * i + 1 }).ToArray(), result);
    }

    [Fact]
    public void LargeInput_EverythingCombines()
    {
        var input = Enumerable.Range(0, Large).Select(i => (int)((long)i * Stride % Large))
            .Select(k => new[] { k, k + 1 }).ToArray();
        var result = GuardedRun.Run(() => MergeIntervals.Solve(input), TimeSpan.FromSeconds(1.5));
        Assert.Equal([[0, Large]], result);
    }
}
