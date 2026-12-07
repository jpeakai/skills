/**
 * The value of a lookup the caller knows is present, such as an index into a
 * fixed table. A miss is a bug rather than a state to render, so it throws
 * instead of letting `undefined` flow on.
 */
export function defined<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw new Error(`richdocs-ui: ${what} is missing`);
  return value;
}
