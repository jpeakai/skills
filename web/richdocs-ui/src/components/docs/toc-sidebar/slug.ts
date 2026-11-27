// GitHub-style slug: lower case, punctuation dropped, spaces to hyphens.
// Letters and digits in any script survive, so a heading in Japanese still
// gets a readable anchor.
export function slugify(text: string): string {
  const slug = String(text)
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s+/g, '-');
  return slug || 'section';
}

// The first free id for `base`: the base itself, then base-1, base-2, ...
export function uniqueId(base: string, taken: (id: string) => boolean): string {
  let id = base;
  for (let n = 1; taken(id); n++) id = `${base}-${n}`;
  return id;
}

// Review state of a heading subtree: done, partly done, or untouched.
export type ReviewState = 'true' | 'mixed' | 'false';
export function reviewState(reviewed: number, total: number): ReviewState {
  return reviewed === total ? 'true' : reviewed ? 'mixed' : 'false';
}

// The half-open index range [start, end) of the subtree rooted at `start`:
// the entry plus every following entry deeper than it.
export function subtreeRange(levels: readonly number[], start: number): [number, number] {
  let end = start + 1;
  while (end < levels.length && levels[end] > levels[start]) end++;
  return [start, end];
}
