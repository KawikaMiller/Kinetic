namespace Drills.Algorithms;

[Trait("Phase", "6")]
public class ClimbingStairsTests
{
    [Theory]
    [InlineData(0, 1L)]
    [InlineData(1, 1L)]
    [InlineData(2, 2L)]
    [InlineData(3, 3L)]
    [InlineData(5, 8L)]
    [InlineData(10, 89L)]
    public void Solve_CountsTheSequences(int n, long expected) =>
        Assert.Equal(expected, ClimbingStairs.Solve(n));

    [Fact]
    public void NegativeSteps_Throws() =>
        Assert.Throws<ArgumentOutOfRangeException>(() => ClimbingStairs.Solve(-1));

    [Theory]
    [InlineData(40, 165_580_141L)]
    [InlineData(45, 1_836_311_903L)]           // largest answer that fits in an int
    [InlineData(46, 2_971_215_073L)]           // first one that does not
    [InlineData(77, 8_944_394_323_791_464L)]   // largest allowed staircase
    public void Solve_TallStaircase_IsFast(int n, long expected) =>
        Assert.Equal(expected, Phase6Run.Within(3, () => ClimbingStairs.Solve(n)));
}
