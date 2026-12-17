/** How many array items or characters a preview shows before eliding the rest. */
const MAX_ITEMS = 8;
const MAX_STRING = 40;
const MAX_DEPTH = 3;

/**
 * A short, readable rendering of any value for test output: long arrays and strings are elided
 * ("[0, 1, 2, … 199997 more]") so a 200,000-element input never floods the page.
 */
export function formatValue(value: unknown, depth = 0): string {
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (typeof value === 'string') {
    return value.length > MAX_STRING ? `${JSON.stringify(value.slice(0, MAX_STRING))}… (${value.length} chars)` : JSON.stringify(value);
  }
  if (typeof value === 'bigint') return `${value}n`;
  if (typeof value === 'number') return Object.is(value, -0) ? '-0' : String(value);
  if (typeof value === 'function') return `[function ${value.name || 'anonymous'}]`;
  if (typeof value !== 'object') return String(value);
  if (depth >= MAX_DEPTH) return Array.isArray(value) ? '[…]' : '{…}';
  if (Array.isArray(value)) {
    const shown = value.slice(0, MAX_ITEMS).map((v) => formatValue(v, depth + 1));
    const more = value.length - shown.length;
    return `[${shown.join(', ')}${more > 0 ? `, … ${more} more` : ''}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>);
  const shown = entries.slice(0, MAX_ITEMS).map(([k, v]) => `${k}: ${formatValue(v, depth + 1)}`);
  const more = entries.length - shown.length;
  return `{ ${shown.join(', ')}${more > 0 ? `, … ${more} more` : ''} }`;
}

/** The arguments of a call, e.g. `[2, 7, 11, 15], 9`. */
export function formatArgs(args: readonly unknown[]): string {
  return args.map((a) => formatValue(a)).join(', ');
}
