import { readFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const src = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// Two pages, one build each: `vite build` makes the viewer and
// `vite build --mode showcase` the theme showcase. An IIFE library build takes
// one entry, so the pages cannot share a single build.
const PAGES = {
  viewer: { entry: "./src/viewer/main.tsx", shell: "./src/viewer/shell.html", global: "RichdocsViewer" },
  showcase: { entry: "./src/showcase/main.tsx", shell: "./src/showcase/shell.html", global: "RichdocsShowcase" },
} as const;

// The shell is the only file that carries {{...}} placeholders. It is authored
// here and emitted beside the bundle, so all three files of a page are generated.
function emitShell(page: keyof typeof PAGES): Plugin {
  const shell = src(PAGES[page].shell);
  return {
    name: "richdocs-emit-shell",
    buildStart() {
      this.addWatchFile(shell);
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: `${page}.html`, source: readFileSync(shell, "utf-8") });
    },
  };
}

// The generators inline the output text verbatim into a classic <script>, so
// each bundle is a self-contained IIFE: no ES modules, no code-splitting, no
// asset URLs. It lands in the skill's assets as committed Generated Files, so
// emptyOutDir stays off: that directory holds hand-written files too.
export default defineConfig(({ mode }) => {
  const page = mode === "showcase" ? "showcase" : "viewer";
  return {
    plugins: [react(), tailwindcss(), emitShell(page)],
    resolve: {
      alias: { "@": src("./src") },
    },
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    // The dev page (src/dev.ts) reads the skill's classic helpers from the repo.
    server: { fs: { allow: [src("../..")] } },
    build: {
      outDir: src("../../skills/richdocs/assets"),
      emptyOutDir: false,
      copyPublicDir: false,
      cssCodeSplit: false,
      lib: {
        entry: src(PAGES[page].entry),
        name: PAGES[page].global,
        formats: ["iife"],
        fileName: () => `${page}.bundle.js`,
        cssFileName: `${page}.bundle`,
      },
    },
  };
});
