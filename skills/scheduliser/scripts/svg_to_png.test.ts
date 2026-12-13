/* Real screenshots, in every browser engine this platform offers. */
import { expect, test } from "bun:test";
import { ENGINE, type Engine, pngSize, SCALE, svgToPng } from "./svg_to_png.ts";

const ENGINES: Engine[] = ENGINE === "webkit" ? ["webkit", "chrome"] : ["chrome"];
const svg = (inside: string, size = "300 900") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size}"><rect width="100%" height="100%" fill="#123456"/>${inside}</svg>`;

for (const engine of ENGINES) {
  test(`${engine} draws the whole SVG at twice its size, whatever the screen`, async () => {
    const plain = await svgToPng(svg(""), engine);
    expect(pngSize(plain)).toEqual([300 * SCALE, 900 * SCALE]);
    // Text and the very last row both reach the picture.
    const text = await svgToPng(svg('<text y="40" font-family="NoSuchFont, sans-serif">Ag</text>'), engine);
    const last = await svgToPng(svg('<rect y="899" width="300" height="1" fill="#fff"/>'), engine);
    expect(Buffer.compare(text, plain)).not.toBe(0);
    expect(Buffer.compare(last, plain)).not.toBe(0);
  }, 30_000);
}

test("an SVG without a usable size fails", () => {
  expect(svgToPng("<svg/>")).rejects.toThrow("no whole-number viewBox");
});
