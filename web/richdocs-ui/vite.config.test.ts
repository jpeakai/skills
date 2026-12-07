import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import type { Plugin, UserConfig } from "vite";

import config from "./vite.config";

type Build = (env: { mode: string; command: "build" | "serve" }) => UserConfig;
const build = config as unknown as Build;

function shellPlugin(cfg: UserConfig): Plugin {
  const plugin = (cfg.plugins ?? [])
    .flat()
    .find((p) => p && typeof p === "object" && "name" in p && p.name === "richdocs-emit-shell");
  if (!plugin) throw new Error("no shell plugin");
  return plugin as Plugin;
}

const call = (hook: unknown, self: object) => (hook as (this: object) => void).call(self);

describe("vite config", () => {
  test.each([
    ["production", "viewer", "RichdocsViewer"],
    ["showcase", "showcase", "RichdocsShowcase"],
  ])("mode %s builds the %s page as one self-contained IIFE", (mode, page, global) => {
    const cfg = build({ mode, command: "build" });
    const lib = cfg.build?.lib;
    if (!lib) throw new Error("no library build");
    expect(lib.name).toBe(global);
    expect(lib.formats).toEqual(["iife"]);
    expect(String(lib.entry)).toEndWith(`/src/${page}/main.tsx`);
    expect((lib.fileName as () => string)()).toBe(`${page}.bundle.js`);
    expect(cfg.build?.outDir).toEndWith("/skills/richdocs/assets");
    expect(cfg.build?.emptyOutDir).toBe(false);
    expect(cfg.build?.cssCodeSplit).toBe(false);
    const alias = (cfg.resolve?.alias ?? {}) as Record<string, string>;
    expect(alias["@"]).toEndWith("/src");
  });

  test("emits the page's shell beside its bundle and watches it", () => {
    const plugin = shellPlugin(build({ mode: "showcase", command: "build" }));
    const watched: string[] = [];
    const emitted: { fileName: string; source: string }[] = [];
    call(plugin.buildStart, { addWatchFile: (file: string) => watched.push(file) });
    call(plugin.generateBundle, { emitFile: (file: { fileName: string; source: string }) => emitted.push(file) });
    expect(watched[0]).toEndWith("/src/showcase/shell.html");
    expect(emitted[0]?.fileName).toBe("showcase.html");
    expect(emitted[0]?.source).toBe(readFileSync(new URL("./src/showcase/shell.html", import.meta.url), "utf-8"));
  });
});
