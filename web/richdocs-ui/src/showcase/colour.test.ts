import { describe, expect, test } from "bun:test";

import { composite, deuteranopia, divergingPick, divergingSteps, firstFamily, hexRgb, inkOn } from "./colour";

const scale = {
  good: ["#g1g1g1", "#g2g2g2", "#g3g3g3"],
  zero: "#888888",
  bad: ["#b1b1b1", "#b2b2b2", "#b3b3b3"],
};

describe("showcase colour", () => {
  test("hexRgb rejects anything but #rrggbb", () => {
    expect(hexRgb("#ff8000")).toEqual([255, 128, 0]);
    expect(() => hexRgb("#f80")).toThrow("expected #rrggbb");
  });

  test("swatch ink flips on the fill's luminance", () => {
    expect(inkOn("#101010")).toBe("#ffffff");
    expect(inkOn("#f0f0f0")).toBe("#000000");
  });

  test("deuteranopia keeps greys and collapses green against red", () => {
    expect(deuteranopia("#808080")).toBe("#808080");
    const [gr, gg] = hexRgb(deuteranopia("#4caf50"));
    const [rr, rg] = hexRgb(deuteranopia("#e57373"));
    // Under deuteranopia the two poles land within a few steps of each other.
    expect(Math.abs(gr - rr) + Math.abs(gg - rg)).toBeLessThan(60);
  });

  test("a diverging scale runs good pole, zero, bad pole", () => {
    expect(divergingSteps(scale)).toEqual([
      "#g3g3g3",
      "#g2g2g2",
      "#g1g1g1",
      "#888888",
      "#b1b1b1",
      "#b2b2b2",
      "#b3b3b3",
    ]);
    expect(divergingPick(scale, 34)).toBe("#b3b3b3");
    expect(divergingPick(scale, 0)).toBe("#888888");
    expect(divergingPick(scale, -11.5)).toBe("#g3g3g3");
  });

  test("firstFamily reads the face a stack asks for", () => {
    expect(firstFamily("'Inter Tight', system-ui, sans-serif")).toBe("Inter Tight");
    expect(firstFamily(undefined)).toBe("");
  });
});

describe("composite", () => {
  test("flattens a translucent colour onto its ground", () => {
    expect(composite("#00000024", "#f5f5f5")).toBe("#d2d2d2");
    expect(composite("#ffffff00", "#123456")).toBe("#123456");
  });
  test("rejects an opaque colour", () => {
    expect(() => composite("#000000", "#ffffff")).toThrow("expected #rrggbbaa");
  });
});
