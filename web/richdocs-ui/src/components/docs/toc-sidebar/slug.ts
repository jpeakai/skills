// GitHub-style slug: lower case, punctuation dropped, spaces to hyphens.
// Letters and digits in any script survive, so a heading in Japanese still
// gets a readable anchor.
export function slugify(text: string): string {
  const slug = String(text)
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s+/g, "-");
  return slug || "section";
}

// The first free id for `base`: the base itself, then base-1, base-2, ...
export function uniqueId(base: string, taken: (id: string) => boolean): string {
  let id = base;
  for (let n = 1; taken(id); n++) id = `${base}-${n}`;
  return id;
}

// Review state of a heading subtree: done, partly done, or untouched.
export type ReviewState = "true" | "mixed" | "false";
export function reviewState(reviewed: number, total: number): ReviewState {
  return reviewed === total ? "true" : reviewed ? "mixed" : "false";
}

// The half-open index range [start, end) of the subtree rooted at `start`:
// the entry plus every following entry deeper than it.
export function subtreeRange(levels: readonly number[], start: number): [number, number] {
  const depth = levels[start] ?? Number.POSITIVE_INFINITY;
  let end = start + 1;
  while (end < levels.length && (levels[end] ?? depth) > depth) end++;
  return [start, end];
}

// Outline numbers for headings at `levels`, in document order: 1, 1.1, 1.1.1.
// Nesting follows the contents tree: a skipped level (h2 then h4) nests one
// step, not two, and a shallower heading climbs back to the nearest list that
// holds its level. A first heading that is the only one at the shallowest
// level is the document title, so it gets no number ('') and its children start at 1.
export function outlineNumbers(levels: readonly number[]): string[] {
  if (!levels.length) return [];
  const top = Math.min(...levels);
  // The title is the first heading and the only one at the shallowest level.
  const title = levels[0] === top && levels.filter((level) => level === top).length === 1;
  // childCount remembers how many children the current entry already has, so
  // a sibling list reopened after a deeper run carries on rather than restarts.
  type Frame = { level: number | null; count: number; childCount: number };
  // The outermost frame is never popped, so it stands in for an empty stack.
  const outer: Frame = { level: null, count: 0, childCount: 0 };
  const frames: Frame[] = [outer];
  const innermost = (): Frame => frames.at(-1) ?? outer;
  return levels.map((level) => {
    if (title && level === top) return "";
    while (frames.length > 1 && level < (innermost().level ?? 0)) {
      const child = frames.pop();
      if (child) innermost().childCount = child.count;
    }
    let frame = innermost();
    if (frame.level === null) frame.level = level;
    if (level > frame.level && frame.count > 0) {
      frame = { level, count: frame.childCount, childCount: 0 };
      frames.push(frame);
    }
    frame.count += 1;
    frame.childCount = 0;
    return frames.map((f) => f.count).join(".");
  });
}
