using System.Diagnostics;

namespace Drills.Algorithms;

[Trait("Phase", "2")]
public class MinStackTests
{
    private const int Large = 1_000_000;
    private const int BudgetMs = 2000;

    /// <summary>Looks at the clock now and then, so that a run far over budget stops early.</summary>
    private static void CheckClock(Stopwatch clock, int i)
    {
        if (i % 1024 == 0)
            Assert.True(clock.ElapsedMilliseconds < BudgetMs, $"took over {BudgetMs} ms");
    }

    private static MinStack Filled(params int[] values)
    {
        var stack = new MinStack();
        foreach (var value in values) stack.Push(value);
        return stack;
    }

    [Fact]
    public void NewStack_IsEmpty() => Assert.Equal(0, new MinStack().Count);

    [Fact]
    public void Pop_OnEmpty_Throws()
    {
        var stack = new MinStack();
        Assert.Throws<InvalidOperationException>(() => stack.Pop());
    }

    [Fact]
    public void Top_OnEmpty_Throws()
    {
        var stack = new MinStack();
        Assert.Throws<InvalidOperationException>(() => stack.Top());
    }

    [Fact]
    public void GetMin_OnEmpty_Throws()
    {
        var stack = new MinStack();
        Assert.Throws<InvalidOperationException>(() => stack.GetMin());
    }

    [Fact]
    public void OneValue_IsTopAndMinimum()
    {
        var stack = Filled(4);
        Assert.Equal(4, stack.Top());
        Assert.Equal(4, stack.GetMin());
        Assert.Equal(1, stack.Count);
    }

    [Fact]
    public void TopAndGetMin_LeaveTheStackAlone()
    {
        var stack = Filled(2, 9);
        stack.Top();
        stack.GetMin();
        Assert.Equal(9, stack.Top());
        Assert.Equal(2, stack.GetMin());
        Assert.Equal(2, stack.Count);
    }

    [Fact]
    public void Pop_ReturnsNewestFirst()
    {
        var stack = Filled(1, 2, 3);
        Assert.Equal(3, stack.Pop());
        Assert.Equal(2, stack.Pop());
        Assert.Equal(1, stack.Pop());
        Assert.Equal(0, stack.Count);
    }

    [Fact]
    public void Minimum_ComesBackAfterPoppingIt()
    {
        var stack = Filled(5, 3, 7);
        Assert.Equal(3, stack.GetMin());
        stack.Pop();
        Assert.Equal(3, stack.GetMin());
        stack.Pop();
        Assert.Equal(5, stack.GetMin());
    }

    [Fact]
    public void RepeatedMinimum_SurvivesOnePop()
    {
        var stack = Filled(2, 1, 1);
        stack.Pop();
        Assert.Equal(1, stack.GetMin());
        stack.Pop();
        Assert.Equal(2, stack.GetMin());
    }

    [Fact]
    public void NegativesAndZero()
    {
        var stack = Filled(0, -2, -1, -3);
        Assert.Equal(-3, stack.GetMin());
        Assert.Equal(-3, stack.Pop());
        Assert.Equal(-2, stack.GetMin());
        stack.Pop();
        stack.Pop();
        Assert.Equal(0, stack.GetMin());
    }

    [Fact]
    public void IntExtremes()
    {
        var stack = Filled(int.MaxValue);
        Assert.Equal(int.MaxValue, stack.GetMin());
        stack.Push(int.MinValue);
        Assert.Equal(int.MinValue, stack.GetMin());
        stack.Pop();
        Assert.Equal(int.MaxValue, stack.GetMin());
    }

    [Fact]
    public void PushAfterPop_GivesTheRightMinimum()
    {
        var stack = Filled(5, 1);
        stack.Pop();
        stack.Push(3);
        Assert.Equal(3, stack.GetMin());
        Assert.Equal(3, stack.Top());
    }

    [Fact]
    public void DrainedStack_Throws_ThenWorksAgain()
    {
        var stack = Filled(1);
        stack.Pop();
        Assert.Throws<InvalidOperationException>(() => stack.Pop());
        Assert.Throws<InvalidOperationException>(() => stack.GetMin());
        Assert.Equal(0, stack.Count);
        stack.Push(8);
        Assert.Equal(8, stack.GetMin());
        Assert.Equal(1, stack.Count);
    }

    [Fact]
    public void TwoStacks_DoNotShareValues()
    {
        var first = Filled(1);
        var second = Filled(2);
        Assert.Equal(1, first.GetMin());
        Assert.Equal(2, second.GetMin());
        Assert.Equal(1, second.Count);
    }

    [Fact]
    public void Large_ReadingTheMinimumOfADeepStack()
    {
        var stack = new MinStack();
        var wrong = 0;
        var clock = Stopwatch.StartNew();
        for (var i = 0; i < Large; i++)
        {
            CheckClock(clock, i);
            stack.Push(i);
            if (stack.GetMin() != 0) wrong++;
        }
        clock.Stop();

        Assert.Equal(0, wrong);
        Assert.Equal(Large, stack.Count);
        Assert.True(clock.ElapsedMilliseconds < BudgetMs, $"took {clock.ElapsedMilliseconds} ms");
    }

    [Fact]
    public void Large_PoppingTheMinimumAgainAndAgain()
    {
        var stack = new MinStack();
        var wrong = 0;
        var clock = Stopwatch.StartNew();
        for (var i = Large; i > 0; i--)
        {
            CheckClock(clock, i);
            stack.Push(i);
        }
        for (var expected = 1; expected <= Large; expected++)
        {
            CheckClock(clock, expected);
            if (stack.GetMin() != expected) wrong++;
            if (stack.Pop() != expected) wrong++;
        }
        clock.Stop();

        Assert.Equal(0, wrong);
        Assert.Equal(0, stack.Count);
        Assert.True(clock.ElapsedMilliseconds < BudgetMs, $"took {clock.ElapsedMilliseconds} ms");
    }
}
