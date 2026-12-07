/** One position in a fixed list, with the key React renders it under. */
export interface Keyed<T> {
  key: string;
  value: T;
  /** The zero-based position, for labels such as "low" and "high". */
  at: number;
}

/**
 * A list whose items have no identity of their own, such as a colour scale
 * where two steps may share a colour, or the rows of one query result. Such a
 * list is replaced whole and never reordered, so an item's identity is its
 * position, and the key names that position under the list's own prefix.
 */
export function keyed<T>(prefix: string, items: readonly T[]): Keyed<T>[] {
  return items.map((value, at) => ({ key: `${prefix}-${at + 1}`, value, at }));
}
