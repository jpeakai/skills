// Everything showcase.py injects arrives in the #sc-payload JSON block, so the
// bundle carries no template placeholders (richdocs ADR-008).

import type { Mode } from "@/theme/tokens";
import type { Construction } from "./construction";

export interface EmbeddingPoint {
  idx: number;
  position: [number, number, number];
  topic: string;
  /** EVoC cluster id; -1 is noise. */
  cluster: number;
  text: string;
  label: string;
}

export interface Embedding {
  points: EmbeddingPoint[];
  /** Topic names in fixture order, which is the order they take palette slots. */
  topics: string[];
  /** Cosine distance between every pair of raw vectors, indexed by `idx`. */
  cosine: number[][];
}

export interface Architecture {
  title: string;
  caption: string;
  /** drawio-editable SVG markup composed by showcase.py. */
  svg: string;
}

export interface Brand {
  /** A design profile ends in " profile" and a theme.css by path in " seed.css", apart from its namesake theme. */
  name: string;
  kind: "theme" | "profile" | "css";
  /** Every theme.css colour as hex, per mode, canvas surfaces aside: read from the
   *  same file the page scopes under data-brand (richdocs ADR-042). */
  values: Record<Mode, Record<string, string>>;
}

export interface ShowcaseCdn {
  mermaid: string;
  cytoscape: string;
  dagre: string;
  cytoscapeDagre: string;
  plotly: string;
  deckgl: string;
  maplibre: string;
  maplibreCss: string;
  duckdb: string;
}

export interface ShowcasePayload {
  buildId: string;
  /** One brand alone, with no switcher, or a gallery. */
  single: boolean;
  defaultBrand: string;
  cdn: ShowcaseCdn;
  /** The page-wide category order: a category is the same slot in every diagram. */
  categories: string[];
  embeddings: { local: Embedding; global: Embedding };
  brands: Brand[];
  /** Each shown brand's example seed built by design-profiles, by seed name: the
   *  producer's lineage for the construction Sankey. */
  construction: Construction;
  architectures: Architecture[];
}

export function readPayload(doc: Document = document): ShowcasePayload {
  const el = doc.getElementById("sc-payload");
  if (!el?.textContent) throw new Error("showcase: the page has no #sc-payload block");
  const payload = JSON.parse(el.textContent) as ShowcasePayload;
  if (!payload.brands.length) throw new Error("showcase: the payload has no brands");
  return payload;
}
