// Payload validation shared by the renderers. Blocks usually arrive as parsed
// JSON, so every field is checked before a renderer trusts it.

export type Json = Record<string, unknown>;

export function isRecord(value: unknown): value is Json {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** A record payload, or a thrown error naming the block kind. */
export function requireRecord(kind: string, raw: unknown): Json {
  if (!isRecord(raw)) throw new Error(`${kind}: the block payload must be a JSON object`);
  return raw;
}

/** A positive pixel height, or the fallback when the payload has none. */
export function blockHeight(kind: string, payload: Json, fallback: number): number {
  const height = payload.height;
  if (height === undefined) return fallback;
  if (typeof height !== 'number' || !(height > 0))
    throw new Error(`${kind}: height must be a positive number`);
  return height;
}
