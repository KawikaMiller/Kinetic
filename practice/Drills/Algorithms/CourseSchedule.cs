namespace Drills.Algorithms;

/// <summary>
/// Course Schedule
///
/// There are numCourses courses, numbered 0 to numCourses - 1. Each pair [course, needed] in
/// prerequisites means you must finish `needed` before you can start `course`.
/// Return an order in which you can take every course exactly once, or an empty array if there
/// is no such order. When several orders work, any one of them is accepted.
///
/// - 2, [[1,0]]                       -> [0, 1]
/// - 2, [[1,0],[0,1]]                 -> []            (each waits for the other)
/// - 4, [[1,0],[2,0],[3,1],[3,2]]     -> [0, 1, 2, 3]  ([0, 2, 1, 3] is accepted too)
///
/// Constraints: throw ArgumentException (or a subclass) when numCourses is negative or a pair
/// names a course out of range. numCourses may be 0. A pair may repeat, and a course may name
/// itself (which makes the schedule impossible). Do not change the input.
/// The time taken must grow linearly with courses plus pairs: the biggest tests have about
/// 150,000 courses and 900,000 pairs, with chains 5,000 courses long.
///
/// Before coding, answer in chat: which courses could you take on day one? What must be true
/// of the pairs for no order to exist? What time and space are you aiming for?
/// </summary>
public static class CourseSchedule
{
    public static int[] Order(int numCourses, int[][] prerequisites) => throw new NotImplementedException();
}
