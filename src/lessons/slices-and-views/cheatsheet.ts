/** What a slicing expression gives you: its own copy, a window on the same cells, or a lazy recipe. */
export type Result = 'copy' | 'view' | 'lazy';

export interface CheatRow {
  language: 'C#' | 'Go' | 'Python' | 'JavaScript';
  code: string;
  result: Result;
  note: string;
}

export const CHEAT_ROWS: CheatRow[] = [
  { language: 'C#', code: 'arr[2..5]', result: 'copy', note: 'a range on an array builds a new array' },
  { language: 'C#', code: 'arr.AsSpan(2, 3)', result: 'view', note: 'a Span<int>: start and length over the same array' },
  { language: 'C#', code: 'arr.AsMemory(2, 3)', result: 'view', note: 'the same window as Memory<int>, safe to store' },
  { language: 'C#', code: 'new ArraySegment<int>(arr, 2, 3)', result: 'view', note: 'a small struct holding the array, an offset and a count' },
  { language: 'C#', code: 'span[1..]', result: 'view', note: 'a range on a Span is a smaller window, not a copy' },
  { language: 'C#', code: 'text.Substring(2, 3)', result: 'copy', note: 'a new string with the characters duplicated' },
  { language: 'C#', code: 'text[2..5]', result: 'copy', note: 'a range on a string is a Substring' },
  { language: 'C#', code: 'text.AsSpan(2, 3)', result: 'view', note: 'a ReadOnlySpan<char> over the original string' },
  { language: 'C#', code: 'list.GetRange(2, 3)', result: 'copy', note: 'a new List<T> with copies of the elements' },
  { language: 'C#', code: 'arr.Skip(2).Take(3)', result: 'lazy', note: 'nothing happens until you enumerate it, and each enumeration does the work again' },
  { language: 'C#', code: 'arr.Skip(2).Take(3).ToArray()', result: 'copy', note: 'ToArray and ToList run the query and store the results' },
  { language: 'Go', code: 's[2:5]', result: 'view', note: 'shares the backing array: writes show through, and it keeps the array alive' },
  { language: 'Python', code: 'lst[2:5]', result: 'copy', note: 'a new list (a shallow copy of the references)' },
  { language: 'Python', code: 'memoryview(buf)[2:5]', result: 'view', note: 'a window on bytes-like data' },
  { language: 'JavaScript', code: 'arr.slice(2, 5)', result: 'copy', note: 'a new array' },
  { language: 'JavaScript', code: 'typed.subarray(2, 5)', result: 'view', note: 'a typed array over the same buffer' },
];

export const FILTERS = [
  { value: 'all' as const, label: 'All' },
  { value: 'copy' as const, label: 'Copies' },
  { value: 'view' as const, label: 'Views' },
  { value: 'lazy' as const, label: 'Lazy' },
];
