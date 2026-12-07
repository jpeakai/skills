import { describe, expect, test } from "bun:test";

import { outlineNumbers, reviewState, slugify, subtreeRange, uniqueId } from "./slug";

describe("slugs", () => {
  test("lower-case, drop punctuation, hyphenate spaces, keep any script", () => {
    expect(slugify("  Hello, World! ")).toBe("hello-world");
    expect(slugify("設計 方針")).toBe("設計-方針");
    expect(slugify("!!!")).toBe("section");
  });

  test("a taken id takes the next free suffix", () => {
    const taken = new Set(["a", "a-1"]);
    expect(uniqueId("a", (id) => taken.has(id))).toBe("a-2");
    expect(uniqueId("b", (id) => taken.has(id))).toBe("b");
  });
});

describe("review state", () => {
  test("done, partly done or untouched", () => {
    expect(reviewState(3, 3)).toBe("true");
    expect(reviewState(1, 3)).toBe("mixed");
    expect(reviewState(0, 3)).toBe("false");
  });
});

describe("subtrees", () => {
  test("run from an entry through every deeper entry after it", () => {
    const levels = [2, 3, 4, 3, 2, 3];
    expect(subtreeRange(levels, 0)).toEqual([0, 4]);
    expect(subtreeRange(levels, 1)).toEqual([1, 3]);
    expect(subtreeRange(levels, 5)).toEqual([5, 6]);
    expect(subtreeRange(levels, 9)).toEqual([9, 10]);
  });
});

describe("outline numbers", () => {
  test("number by nesting, the lone top heading being the untitled title", () => {
    expect(outlineNumbers([1, 2, 3, 3, 2])).toEqual(["", "1", "1.1", "1.2", "2"]);
  });

  test("a skipped level nests one step, and a shallower heading climbs back", () => {
    expect(outlineNumbers([2, 4, 4, 3, 2])).toEqual(["1", "1.1", "1.2", "1.3", "2"]);
  });

  test("a sibling list reopened after a deeper run carries on", () => {
    expect(outlineNumbers([2, 3, 4, 3, 2, 2])).toEqual(["1", "1.1", "1.1.1", "1.2", "2", "3"]);
  });

  test("no headings, no numbers; several top headings are all numbered", () => {
    expect(outlineNumbers([])).toEqual([]);
    expect(outlineNumbers([2, 2])).toEqual(["1", "2"]);
  });
});
