import { describe, expect, test } from "bun:test";

import { resolveDrawio } from "./drawio";
import { readRamps, rampNames } from "./theme-vars";

const vars: Record<string, string> = {
  "cat-3": "#0000ff",
  background: "#ffffff",
  foreground: "#111111",
  "sc-edge": "#777777",
};

describe("draw.io colour references", () => {
  test("resolve to the live theme's hex, a wash as 16% over the background", () => {
    const style = "fillColor=rd:cat-3-wash;strokeColor=rd:cat-3;fontColor=rd:foreground;x=rd:edge;";
    expect(resolveDrawio(style, (n) => vars[n] ?? "")).toBe(
      "fillColor=#d6d6ff;strokeColor=#0000ff;fontColor=#111111;x=#777777;",
    );
  });

  test("leave labels such as Lambda@Edge alone", () => {
    expect(resolveDrawio('value="Lambda@Edge auth"', () => "#000000")).toBe('value="Lambda@Edge auth"');
  });
});

describe("palette ramps", () => {
  test("name each family's shades", () => {
    expect(rampNames(2, 2)).toEqual([
      ["--palette-01-1", "--palette-01-2"],
      ["--palette-02-1", "--palette-02-2"],
    ]);
  });

  test("read every shade, or null for a theme with no ramps", () => {
    expect(
      readRamps(
        1,
        2,
        (n) => (n.endsWith("1") ? "red" : "blue"),
        (c) => c,
      ),
    ).toEqual([["red", "blue"]]);
    expect(
      readRamps(
        1,
        2,
        () => "",
        (c) => c,
      ),
    ).toBeNull();
    expect(() =>
      readRamps(
        1,
        2,
        (n) => (n.endsWith("1") ? "red" : ""),
        (c) => c,
      ),
    ).toThrow("not every palette shade");
  });
});
