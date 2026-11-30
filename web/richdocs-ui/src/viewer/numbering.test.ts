import { describe, expect, test } from "bun:test";

import { hasSourceNumbers } from "./numbering";

describe("hasSourceNumbers", () => {
  test("recognises headings numbered by structure.py", () => {
    expect(hasSourceNumbers(["1. Guide", "1.1 Setup", "1.1.1 Local", "2. Reference"])).toBe(true);
  });

  test("plain headings are numbered by the viewer", () => {
    expect(hasSourceNumbers(["Guide", "Setup", "Reference"])).toBe(false);
  });

  test("a year or a count in a heading is not an outline number", () => {
    expect(hasSourceNumbers(["2026 roadmap", "3 risks"])).toBe(false);
  });

  test("a partly numbered document is numbered by the viewer", () => {
    expect(hasSourceNumbers(["1. Guide", "Setup"])).toBe(false);
  });

  test("a document with no headings has nothing to number", () => {
    expect(hasSourceNumbers([])).toBe(false);
  });
});
