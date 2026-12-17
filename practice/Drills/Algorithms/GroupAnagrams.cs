namespace Drills.Algorithms;

/// <summary>
/// Day 1, Drill 4: Group Anagrams (hash map, choosing a key)
///
/// Given an array of lowercase strings, group together the strings that are anagrams
/// of each other (same letters, same counts, any order). Return the groups.
///
/// - ["eat","tea","tan","ate","nat","bat"] -> [["eat","tea","ate"], ["tan","nat"], ["bat"]]
/// - The order of the groups, and the order of strings inside a group, does NOT matter.
/// - Duplicate strings stay (["abc","abc"] -> [["abc","abc"]]).
/// - [""] -> [[""]]; an empty input array -> an empty result.
///
/// Constraint: must scale. Comparing every string to every other string will be too slow.
///
/// Before coding: what do all anagrams of "eat" have in common that you can compute
/// from the string alone? What does that make a good dictionary key?
/// </summary>
public static class GroupAnagrams
{
    public static IList<IList<string>> Solve(string[] strs)
    {
        IList<IList<string>> solved  = [];
        var map = new Dictionary<string, IList<string>>();

        for(var i = 0; i < strs.Length; i++)
        {
            // sort the chars of the string element in the array
            var sortedCharArray = strs[i].ToCharArray();
            sortedCharArray.Sort();
            // recombine the sorted char array into a string
            var sortedString = new string(sortedCharArray);

            // if the key doesnt already exist, initialize the key:value pair into the map
            if(map.TryGetValue(sortedString, out IList<string>? foundValue))
            {
                foundValue.Add(strs[i]);
            }
            else
            {
                map.Add(sortedString, [strs[i]]);
            }
            
        }

        foreach(var value in map.Values)
        {
            solved.Add(value);
        }

        return solved;
    }
}
