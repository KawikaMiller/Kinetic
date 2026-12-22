namespace Drills.Algorithms;

/// <summary>
/// Number of Islands
///
/// A map is given as one string per row: '#' is land, '.' is water. Return the number of
/// islands. An island is a group of land cells connected up, down, left or right.
/// Cells that only touch at a corner are not connected.
///
/// - ["##...", "##...", "..#..", "...##"] -> 3
/// - ["#.", ".#"]                         -> 2  (touching at a corner does not join them)
/// - []                                   -> 0
///
/// Constraints: all rows have the same length (possibly 0) and hold only '#' and '.'.
/// Do not change the input array. The time taken must grow linearly with the number of cells:
/// the biggest map has 250,000, and the biggest single island about 2,400.
///
/// Before coding, answer in chat: by eye, how do you decide two land cells are on the same
/// island? What are the time and space costs you are aiming for?
/// </summary>
public static class NumberOfIslands
{
    public static int Count(string[] grid) => throw new NotImplementedException();
}
