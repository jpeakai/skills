import { describe, expect, test } from "bun:test";

import { formatViewBox, parseViewBox, wheelFactor, ZOOM_DEEPEST, ZOOM_WHEEL, zoomViewBox } from "./zoom-math";

const BASE = { x: 0, y: 0, w: 100, h: 50 };

describe("viewBox maths", () => {
  test("zooming in about a point keeps that point fixed", () => {
    const vb = zoomViewBox(BASE, 25, 10, 2, BASE);
    expect(vb).toEqual({ x: 12.5, y: 5, w: 50, h: 25 });
  });

  test("depth is clamped both ways relative to the fitted view", () => {
    expect(zoomViewBox(BASE, 0, 0, 1000, BASE).w).toBe(100 / ZOOM_DEEPEST);
    expect(zoomViewBox(BASE, 0, 0, 0.01, BASE).w).toBe(200);
    expect(zoomViewBox(BASE, 0, 0, 0.01, BASE, 0.25).w).toBe(400);
    expect(zoomViewBox(BASE, 0, 0, 0.01, BASE, 0).w).toBe(200);
  });

  test("a viewBox attribute parses with spaces or commas, and a degenerate one is null", () => {
    expect(parseViewBox("0 0 100 50")).toEqual(BASE);
    expect(parseViewBox(" 1,2, 3 4 ")).toEqual({ x: 1, y: 2, w: 3, h: 4 });
    expect(parseViewBox(null)).toBeNull();
    expect(parseViewBox("0 0 0 50")).toBeNull();
    expect(parseViewBox("0 0 100")).toBeNull();
    expect(parseViewBox("0 0 100 50 9")).toBeNull();
  });

  test("format writes the four numbers back, and the wheel turns delta into a factor", () => {
    expect(formatViewBox(BASE)).toBe("0 0 100 50");
    expect(wheelFactor(0)).toBe(1);
    expect(wheelFactor(-100)).toBeCloseTo(Math.exp(100 * ZOOM_WHEEL), 10);
    expect(wheelFactor(100)).toBeLessThan(1);
  });
});
