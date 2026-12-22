namespace Drills.Algorithms;

/// <summary>
/// Shortest Path in a Grid
///
/// A maze is given as one string per row: '.' is open floor, '#' is a wall. Start in the
/// top-left cell and reach the bottom-right cell, moving one cell up, down, left or right
/// at a time. Return the fewest moves needed, or -1 if it cannot be done.
///
/// - ["...", ".#.", "..."] -> 4
/// - ["."]                 -> 0   (you are already there)
/// - [".#", "#."]          -> -1  (no diagonal moves)
///
/// Constraints: at least one row and one column; all rows the same length, holding only '.'
/// and '#'. If the start or the finish is a wall, return -1. Do not change the input array.
/// The time taken must grow linearly with the number of cells: the biggest mazes have 250,000,
/// and the longest answer is over 30,000 moves.
///
/// Before coding, answer in chat: how many routes might there be through an open maze?
/// What are the time and space costs you are aiming for?
/// </summary>
public static class ShortestPathGrid
{
    public static int Solve(string[] grid) => throw new NotImplementedException();
}
