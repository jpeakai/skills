// The heavy libraries stay on pinned CDNs and load on first use (richdocs
// ADR-005), so a page pays only for the blocks it shows. Their globals are
// typed here by what the viewer and the showcase use of each.

import type { Core, CytoscapeOptions, Ext } from "cytoscape";

import type { DeckLike, MapLibreLike } from "@/components/viz/rich-canvas/deckgl";
import type { MermaidLike } from "@/components/viz/rich-canvas/mermaid";
import type { PlotlyLike } from "@/components/viz/rich-canvas/plotly";
import type { Tokens } from "@/theme/canvas";

declare global {
  interface Window {
    __DOC_MD__?: string;
    __DOC_TOKENS__?: Tokens;
    marked: { parse(md: string): string };
    mermaid: MermaidLike;
    cytoscape: ((options: CytoscapeOptions) => Core) & { use(ext: Ext): void };
    cytoscapeDagre: Ext;
    Plotly: PlotlyLike;
    deck: DeckLike;
    maplibregl: MapLibreLike;
    hljs: { getLanguage(name: string | undefined): unknown; highlightElement(el: HTMLElement): void };
  }
}

const loaded = new Map<string, Promise<void>>();

/** Inject a classic script once; every caller shares the same load. */
export function loadScript(url: string): Promise<void> {
  const cached = loaded.get(url);
  if (cached) return cached;
  const loading = new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = url;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`failed to load ${url}`));
    document.head.appendChild(s);
  });
  loaded.set(url, loading);
  return loading;
}

/** Add a stylesheet once. It needs only be present before its consumer paints. */
export function loadCss(url: string): void {
  if (document.querySelector(`link[rel="stylesheet"][href="${CSS.escape(url)}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = url;
  document.head.appendChild(link);
}

let cytoscapeReady: Promise<void> | null = null;

/** Cytoscape.js with the dagre layout registered once, loaded in dependency order. */
export function loadCytoscape(cdn: { cytoscape: string; dagre: string; cytoscapeDagre: string }): Promise<void> {
  cytoscapeReady ??= (async () => {
    await loadScript(cdn.cytoscape);
    await loadScript(cdn.dagre);
    await loadScript(cdn.cytoscapeDagre);
    window.cytoscape.use(window.cytoscapeDagre);
  })();
  return cytoscapeReady;
}
