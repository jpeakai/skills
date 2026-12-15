/* Screenshot one SVG to a PNG at twice its size, with the headless browser built into Bun.
 *
 *     bun svg_to_png.ts IN.svg OUT.png
 *
 * macOS uses the system WebKit. Other platforms use an installed Chrome, Chromium, Edge or Brave.
 */

export type Engine = "webkit" | "chrome";

export const SCALE = 2;
export const ENGINE: Engine = process.platform === "darwin" ? "webkit" : "chrome";

/** The width and height a PNG states in its header. */
export function pngSize(png: Uint8Array): [number, number] {
  const header = new DataView(png.buffer, png.byteOffset, png.byteLength);
  return [header.getUint32(16), header.getUint32(20)];
}

export async function svgToPng(svg: string, engine: Engine = ENGINE): Promise<Uint8Array> {
  const viewBox = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
  if (!viewBox) throw new Error("the SVG has no whole-number viewBox starting at 0 0");
  const [width, height] = [Number(viewBox[1]), Number(viewBox[2])];
  // url: false always starts a private browser, and never opens a tab in one the user is running.
  const backend = engine === "chrome" ? ({ type: "chrome", url: false } as const) : engine;
  await using view = new Bun.WebView({ width, height, backend });
  const page = `<!doctype html><meta charset="utf-8"><style>body{margin:0}svg{display:block;width:100vw;height:auto}</style>${svg}`;
  await view.navigate(`data:text/html;base64,${Buffer.from(page).toString("base64")}`);
  // A screenshot is in device pixels, which depend on the screen, so set the size from the ratio in force.
  if (engine === "chrome") {
    await view.cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: SCALE, mobile: false });
  } else {
    const zoom = SCALE / (await view.evaluate<number>("devicePixelRatio"));
    await view.resize(width * zoom, height * zoom);
  }
  const png = await view.screenshot({ encoding: "buffer" });
  const [gotWidth, gotHeight] = pngSize(png);
  if (gotWidth !== width * SCALE || gotHeight !== height * SCALE) {
    throw new Error(`the browser drew ${gotWidth}x${gotHeight}, not ${width * SCALE}x${height * SCALE}`);
  }
  return png;
}

if (import.meta.main) {
  const [input, output] = process.argv.slice(2);
  if (!input || !output) throw new Error("usage: bun svg_to_png.ts IN.svg OUT.png");
  await Bun.write(output, await svgToPng(await Bun.file(input).text()));
  process.exit(0); // the browser's host process would otherwise keep Bun alive
}
