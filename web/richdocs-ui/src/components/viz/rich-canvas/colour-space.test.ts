import { describe, expect, test } from "bun:test";

import {
  CHROMA_SCALE,
  clipSpokes,
  frameLines,
  hexToRgb,
  isColourSpace,
  luminance,
  maxChroma,
  mixHex,
  oklchToRgb,
  project,
  rgbToHex,
  rgbToOklch,
  rgba255,
  targetRing,
} from "./colour-space";

describe("hex and channels", () => {
  test("parse #rgb and #rrggbb, and refuse anything else", () => {
    expect(hexToRgb("#f00")).toEqual([1, 0, 0]);
    expect(hexToRgb(" 0080ff ")).toEqual([0, 128 / 255, 1]);
    expect(() => hexToRgb("red")).toThrow("Not a hex colour: red");
  });

  test("write clamped channels back as hex", () => {
    expect(rgbToHex([1.2, 0.5, -1])).toBe("#ff8000");
  });

  test("give 8-bit channels with an alpha", () => {
    expect(rgba255("#336699")).toEqual([51, 102, 153, 255]);
    expect(rgba255("#336699", 128)).toEqual([51, 102, 153, 128]);
  });

  test("blend by the share of the second colour", () => {
    expect(mixHex("#000000", "#ffffff", 0.5)).toBe("#808080");
    expect(mixHex("#ff0000", "#0000ff", 0)).toBe("#ff0000");
  });

  test("measure WCAG luminance at the poles", () => {
    expect(luminance("#ffffff")).toBeCloseTo(1, 6);
    expect(luminance("#000000")).toBe(0);
    expect(luminance("#808080")).toBeCloseTo(0.2159, 3);
  });
});

describe("OKLCH", () => {
  test("matches the CSS Color 4 reference for pure red", () => {
    const c = rgbToOklch(hexToRgb("#ff0000"));
    expect(c.L).toBeCloseTo(0.628, 3);
    expect(c.C).toBeCloseTo(0.2577, 3);
    expect(c.H).toBeCloseTo(29.23, 1);
  });

  test("keeps hue positive for colours below the a axis", () => {
    expect(rgbToOklch(hexToRgb("#0000ff")).H).toBeCloseTo(264.05, 1);
  });

  test("round-trips an in-gamut colour and flags an impossible one", () => {
    const red = oklchToRgb(0.628, 0.2577, 29.23);
    expect(red.inGamut).toBe(true);
    expect(rgbToHex(red.rgb)).toBe("#ff0000");
    const vivid = oklchToRgb(0.5, 0.4, 200);
    expect(vivid.inGamut).toBe(false);
    expect(vivid.rgb.every((v) => v >= 0 && v <= 1)).toBe(true);
  });

  test("finds the sRGB chroma ceiling, which red's own chroma reaches", () => {
    expect(maxChroma(0.628, 29.23)).toBeCloseTo(0.2577, 2);
    expect(maxChroma(0.999, 120)).toBeLessThan(0.02);
  });
});

describe("projections", () => {
  test("recognise the three spaces", () => {
    expect(["rgb", "oklab", "oklch"].every(isColourSpace)).toBe(true);
    expect(isColourSpace("hsl")).toBe(false);
  });

  test("place white at the top of every space and centre the rgb cube", () => {
    expect(project("rgb", "#ffffff")).toEqual([0.5, 0.5, 0.5]);
    const [a, y, b] = project("oklab", "#ffffff");
    expect(y).toBeCloseTo(0.5, 3);
    expect(Math.abs(a) + Math.abs(b)).toBeLessThan(0.001);
    expect(project("oklch", "#ffffff")[1]).toBeCloseTo(0.5, 3);
  });

  test("scale chroma to the ring radius", () => {
    const c = rgbToOklch(hexToRgb("#ff0000"));
    const [x, , z] = project("oklch", "#ff0000");
    expect(Math.hypot(x, z)).toBeCloseTo(c.C * CHROMA_SCALE, 6);
  });
});

describe("frames", () => {
  test("rgb has none; a perceptual space has a pole and a closed ring per lightness", () => {
    expect(frameLines("rgb", [0.5], "ink")).toEqual([]);
    const lines = frameLines("oklch", [0.5, 0.7], "ink");
    expect(lines[0]).toEqual({ source: [0, -0.5, 0], target: [0, 0.5, 0], color: "ink" });
    // 0..360 in 4 degree steps is 91 points, so 90 segments per ring.
    expect(lines).toHaveLength(1 + 2 * 90);
  });

  test("a target ring is a true circle at the asked chroma", () => {
    for (const s of targetRing(0.6, 0.1, "warn")) {
      expect(Math.hypot(s.target[0], s.target[2])).toBeCloseTo(0.1 * CHROMA_SCALE, 6);
      expect(s.target[1]).toBeCloseTo(0.1, 6);
    }
  });

  test("clip spokes only for swatches the gamut denied", () => {
    // A grey reaches any target it is asked for only at zero chroma, so it is clipped; red at 0.2 is not.
    const spokes = clipSpokes(["#808080", "#ff0000"], 0.2, "warn");
    expect(spokes).toHaveLength(1);
    expect(Math.hypot(spokes[0]?.target[0] ?? 0, spokes[0]?.target[2] ?? 0)).toBeCloseTo(0.2 * CHROMA_SCALE, 6);
  });
});
