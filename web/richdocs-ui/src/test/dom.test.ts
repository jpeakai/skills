// The preload's own contract: the colour probes paint real pixels, and Vite's
// import forms load. Everything else rests on these.
import { describe, expect, test } from "bun:test";

import shell from "../viewer/shell.html?raw";

describe("test DOM", () => {
  test("a 2D canvas paints CSS colours, oklch included", () => {
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) throw new Error("no 2D context");
    ctx.fillStyle = "oklch(0.628 0.2577 29.23)";
    ctx.fillRect(0, 0, 1, 1);
    expect(Array.from(ctx.getImageData(0, 0, 1, 1).data)).toEqual([255, 0, 0, 255]);
  });

  test("other canvas kinds stay unavailable, as in a browser without WebGL", () => {
    expect(document.createElement("canvas").getContext("webgl")).toBeNull();
  });

  test("a ?raw import is the file's text", () => {
    expect(shell).toContain("{{VIEWER_BUNDLE_JS}}");
  });
});
