// A showcase payload as showcase.py builds one, from the skill's shipped
// themes, seeds and embeddings, read in place. The theme construction comes
// from the design-profiles producer, run on the seed exactly as showcase.py
// runs it, so the Sankey is drawn from real lineage.
import { readFileSync } from "node:fs";

import type { Construction } from "@/showcase/construction";
import type { Brand, Embedding, ShowcasePayload } from "@/showcase/payload";
import { hexOf } from "@/theme/css-tokens";
import { addStyle, pageCss, scopedCss, themeCss } from "./theme";

const SKILLS = new URL("../../../../skills/", import.meta.url);
const SURFACES = ["plotly", "cytoscape", "deckgl", "drawio", "mermaid"];
const COLOUR = /^(#[\da-f]{3,8}|(rgba?|hsla?|oklch|oklab|lab|lch|color)\(.*\))$/i;

export const CATEGORIES = ["Networking", "Security", "Compute", "Integration", "Database", "Storage"];

const constructions = new Map<string, Construction[string]>();

/** The producer's construction for a built-in seed, cached for the test run. */
function construction(theme: string): Construction[string] {
  const cached = constructions.get(theme);
  if (cached) return cached;
  const producer = new URL("design-profiles/scripts/profiles.ts", SKILLS).pathname;
  const seed = new URL(`richdocs/resources/themes/${theme}/seed.css`, SKILLS).pathname;
  const run = Bun.spawnSync(["bun", producer, "construction", seed]);
  if (run.exitCode) throw new Error(`design-profiles could not build ${seed}: ${run.stderr.toString()}`);
  const built = JSON.parse(run.stdout.toString()) as Construction[string];
  constructions.set(theme, built);
  return built;
}

/** As showcase.brand_values: every theme.css colour as hex, per mode, canvas surfaces aside. */
function brandValues(theme: string): Brand["values"] {
  const remove = addStyle(pageCss(themeCss(theme)));
  const root = document.documentElement;
  const before = root.getAttribute("data-theme");
  const read = (mode: "light" | "dark") => {
    root.setAttribute("data-theme", mode);
    const style = getComputedStyle(root);
    const out: Record<string, string> = {};
    for (const name of Array.from(style)) {
      if (!name.startsWith("--")) continue;
      const key = name.slice(2);
      const value = style.getPropertyValue(name).trim();
      if (COLOUR.test(value) && !SURFACES.some((s) => key.startsWith(`${s}-`))) out[key] = hexOf(value);
    }
    return out;
  };
  const values = { light: read("light"), dark: read("dark") };
  if (before === null) root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", before);
  remove();
  return values;
}

interface RawEmbedding {
  topics?: Record<string, unknown>;
  cosine: number[][];
  points: Record<string, unknown>[];
}

/** As showcase._load_embeddings: baked colours dropped, topic names kept in order, labels added. */
function embedding(which: "local" | "global"): Embedding {
  const path = new URL(`richdocs/assets/embeddings_umap_${which}.json`, SKILLS);
  const raw = JSON.parse(readFileSync(path, "utf-8")) as RawEmbedding;
  return {
    topics: Object.keys(raw.topics ?? {}),
    cosine: raw.cosine,
    points: raw.points.map((p) => {
      const text = String(p.text ?? "");
      const { color: _baked, ...point } = p;
      return { ...point, label: `${String(p.topic)} · ${text.slice(0, 64)}${text.length > 64 ? "…" : ""}` };
    }) as unknown as Embedding["points"],
  };
}

/** A stencil SVG as showcase.py composes one: drawio source in `content`, colours as rd: references. */
export const ARCH_SVG =
  '<svg class="sc-arch" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60" ' +
  'content="&lt;mxfile&gt;&lt;diagram&gt;fillColor=rd:cat-1-wash&lt;/diagram&gt;&lt;/mxfile&gt;">' +
  '<rect x="4" y="4" width="50" height="30" fill="var(--cat-1)"/></svg>';

/**
 * A payload for the named built-in themes, each scoped on the page under its
 * own data-brand as showcase.py writes it. The first theme opens.
 */
export function showcasePayload(themes: string[], options: { single?: boolean } = {}): ShowcasePayload {
  const brands: Brand[] = themes.map((name) => ({ name, kind: "theme", values: brandValues(name) }));
  addStyle(themes.map((name) => scopedCss(pageCss(themeCss(name)), name)).join("\n"));
  return {
    buildId: "test",
    single: options.single ?? themes.length === 1,
    defaultBrand: themes[0] ?? "",
    cdn: {
      mermaid: "https://cdn.test/mermaid.js",
      cytoscape: "https://cdn.test/cytoscape.js",
      dagre: "https://cdn.test/dagre.js",
      cytoscapeDagre: "https://cdn.test/cytoscape-dagre.js",
      plotly: "https://cdn.test/plotly.js",
      deckgl: "https://cdn.test/deckgl.js",
      maplibre: "https://cdn.test/maplibre.js",
      maplibreCss: "https://cdn.test/maplibre.css",
      duckdb: "https://cdn.test/duckdb.js",
    },
    categories: CATEGORIES,
    embeddings: { local: embedding("local"), global: embedding("global") },
    brands,
    construction: Object.fromEntries(themes.map((name) => [name, construction(name)])),
    architectures: [{ title: "Web tier", caption: "A test architecture.", svg: ARCH_SVG }],
  };
}
