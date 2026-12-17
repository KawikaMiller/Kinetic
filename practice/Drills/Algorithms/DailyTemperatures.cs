namespace Drills.Algorithms;

/// <summary>
/// Day 4, Drill 2: Daily Temperatures (monotonic stack)
///
/// Given daily temperatures, return an array `answer` where answer[i] is the number
/// of days you have to wait after day i to get a WARMER temperature (strictly higher).
/// If there is no future warmer day, answer[i] = 0.
///
/// - [73, 74, 75, 71, 69, 72, 76, 73] -> [1, 1, 4, 2, 1, 1, 0, 0]
/// - [30, 40, 50, 60]                 -> [1, 1, 1, 0]
/// - [30, 60, 90]                     -> [1, 1, 0]
/// - [90, 80, 70]                     -> [0, 0, 0]
/// - [50, 50, 50]                     -> [0, 0, 0]  (equal is NOT warmer)
/// - []                               -> []
///
/// Constraint: the largest tests have 200,000 days.
/// </summary>
public static class DailyTemperatures
{
    public static int[] Solve(int[] temperatures)
    {
        Stack<int> stack = [];
        int[] answer = new int[temperatures.Length];

        for (var i = 0; i < temperatures.Length; i++)
        {
            while (stack.TryPeek(out int p) && temperatures[i] > temperatures[p])
            {
                stack.Pop();
                answer[p] = i - p;
            }
            stack.Push(i);
        }


        return answer;
    }
}
