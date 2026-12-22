namespace Drills.Algorithms;

/// <summary>
/// Connected Components
///
/// There are n computers, numbered 0 to n - 1, and links lists the pairs joined by a cable.
/// A cable works in both directions. Return the groups of computers that can reach each other,
/// directly or through others. Every computer is in exactly one group, and one with no cables
/// is a group of its own. Groups may come in any order, as may the numbers inside a group.
///
/// - 5, [[0,1],[1,2],[3,4]] -> [[0,1,2],[3,4]]
/// - 3, []                  -> [[0],[1],[2]]
/// - 0, []                  -> []
///
/// Constraints: throw ArgumentException (or a subclass) when n is negative or a link names a
/// computer out of range. A link may repeat, in either direction, and may join a computer to
/// itself. Do not change the input. It has to scale: the biggest tests have 200,000 computers
/// and nearly as many links.
///
/// Before coding, answer in chat: with 5 computers and 3 links, what are the most and the
/// fewest groups you could end up with? What time and space are you aiming for?
/// </summary>
public static class ConnectedComponents
{
    public static int[][] Find(int n, int[][] links) => throw new NotImplementedException();
}
