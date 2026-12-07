// Test preload: a browser DOM for every test file, as the pages run in one.
//
// happy-dom supplies the document, CSS custom properties, storage and media
// queries. It has no 2D canvas, on a <canvas> or an OffscreenCanvas, so a Skia
// canvas from @napi-rs/canvas paints for it: the colour probes then resolve
// oklch(), names and color-mix() as a browser does, and Cytoscape draws. Script and stylesheet tags never touch the network; they load
// as successes. Vite's `?raw` and CSS imports load as Vite would serve them.

import { readFileSync } from "node:fs";
import { dirname } from "node:path";

import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { type Canvas, createCanvas } from "@napi-rs/canvas";
import { plugin } from "bun";
import { spyOn } from "bun:test";

function installDom(): void {
  GlobalRegistrator.register({
    url: "http://localhost/",
    settings: {
      disableJavaScriptFileLoading: true,
      disableCSSFileLoading: true,
      handleDisabledFileLoadingAsSuccess: true,
    },
  });

  // happy-dom has no font loading; every face is already there, as after load.
  Object.defineProperty(document, "fonts", { configurable: true, value: { ready: Promise.resolve() } });

  // React only batches test updates through act() when it knows it runs in tests.
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

  type Surface = { width: number; height: number };
  const canvases = new WeakMap<Surface, Canvas>();

  // Cytoscape draws its layers on OffscreenCanvas, the rest on <canvas>. A
  // surface drawn onto another hands Skia its own backing canvas.
  for (const Surfaces of [HTMLCanvasElement, OffscreenCanvas]) {
    Object.defineProperty(Surfaces.prototype, "getContext", {
      configurable: true,
      value(this: Surface, kind: string) {
        if (kind !== "2d") return null;
        let canvas = canvases.get(this);
        if (!canvas) {
          canvas = createCanvas(this.width || 1, this.height || 1);
          const ctx = canvas.getContext("2d");
          const drawImage = ctx.drawImage.bind(ctx) as (source: unknown, ...rest: number[]) => void;
          Object.assign(ctx, {
            drawImage: (source: Surface, ...rest: number[]) => drawImage(canvases.get(source) ?? source, ...rest),
          });
          canvases.set(this, canvas);
        }
        return canvas.getContext("2d");
      },
    });
  }
}

installDom();

/**
 * Run `step` with every script and stylesheet load failing, as an unreachable
 * CDN fails them, then go back to loading them as successes.
 */
export async function withFailedLoads<T>(step: () => Promise<T>): Promise<T> {
  const { settings } = (
    window as unknown as { happyDOM: { settings: { handleDisabledFileLoadingAsSuccess: boolean } } }
  ).happyDOM;
  settings.handleDisabledFileLoadingAsSuccess = false;
  // happy-dom reports each refused load on the console, as a browser does; the test asserts the failure itself.
  const quiet = spyOn(console, "error").mockImplementation(() => {});
  try {
    return await step();
  } finally {
    quiet.mockRestore();
    settings.handleDisabledFileLoadingAsSuccess = true;
  }
}

/**
 * Swap in a fresh window: for a test file that leaves a live page behind (a
 * page entry wires listeners it never removes), so later files start clean.
 */
export async function replaceDom(): Promise<void> {
  // The globals go back synchronously; only the old window's close is awaited,
  // so a callback React scheduled meanwhile still finds a window.
  const closing = GlobalRegistrator.unregister();
  installDom();
  await closing;
}

plugin({
  name: "vite-imports",
  setup(build) {
    build.onResolve({ filter: /\?raw$/ }, (args) => ({
      path: Bun.resolveSync(args.path.replace(/\?raw$/, ""), dirname(args.importer)),
      namespace: "raw",
    }));
    build.onLoad({ filter: /.*/, namespace: "raw" }, (args) => ({
      contents: `export default ${JSON.stringify(readFileSync(args.path, "utf-8"))};`,
      loader: "js",
    }));
    // A stylesheet import is a side effect for the bundler; tests need none.
    build.onLoad({ filter: /\.css$/ }, () => ({ contents: "", loader: "js" }));
  },
});
