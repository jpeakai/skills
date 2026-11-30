// Runtime renderer for the paired-markdown viewer, ported from the hand-written
// assets/viewer.js it replaces.
//
// Boot order: tokens -> CSS vars -> markdown -> marked.parse -> fenced-block
// upgrades. Tokens land first so nothing paints in fallback colours.
//
// Everything md2html.py injects arrives through the #rd-config JSON block, so
// this source carries no template placeholders (richdocs ADR-008). The heading
// sidebar is the jpeakai/ui docs/toc-sidebar Registry Component, and the block
// renderers are viz/rich-canvas and viz/rich-cytoscape. Their libraries load
// lazily from the pinned CDNs, so a prose doc pays for none (ADR-005).

import {
  initTocSidebar,
  numberHeadings,
  TOC_SIDEBAR_SELECTOR,
} from "@/components/docs/toc-sidebar/toc-sidebar";
import {
  createRichCanvas,
  type CanvasRenderer,
  type CanvasTheme,
  type RichCanvasHandle,
} from "@/components/viz/rich-canvas/rich-canvas";
import { mermaidRenderer, type MermaidLike } from "@/components/viz/rich-canvas/mermaid";
import { plotlyRenderer, type PlotlyLike } from "@/components/viz/rich-canvas/plotly";
import {
  deckglRenderer,
  type DeckLike,
  type DeckPalette,
  type MapLibreLike,
} from "@/components/viz/rich-canvas/deckgl";
import {
  cytoscapeRenderer,
  graphPaletteFrom,
  type CytoscapeRenderer,
  type GraphPalette,
  type ZoomableGraph,
} from "@/components/viz/rich-cytoscape/rich-cytoscape";
import type { Core, CytoscapeOptions, Ext } from "cytoscape";
import { hasSourceNumbers } from "./numbering";
import { applyTokenCss, type Brandpack, type Mode } from "@/theme/tokens";

// The canvas half of a brandpack (ADR-004): canvases cannot read CSS variables.
// Only the five cytoscape keys are required; the rest refine older packs.
type CytoscapeTokens = {
  nodeFill: string;
  nodeLabel: string;
  edge: string;
  compoundBg: string;
  compoundBorder: string;
  nodeBorder?: string;
  nodeFillAlt?: string;
  edgeLabel?: string;
  edgeLabelBg?: string;
  selected?: string;
  shape?: GraphPalette["shape"];
  roundness?: number;
};
type DeckTokens = { background?: string; ink?: string; text?: string; warn?: string };

type Canvas = {
  plotly: Record<Mode, { paper: string; plot: string; font: string; grid: string; series: string[] }>;
  mermaid?: Record<Mode, Record<string, string>>;
  cytoscape?: Partial<Record<Mode, CytoscapeTokens>>;
  deckgl?: Partial<Record<Mode, DeckTokens>>;
};

export type Tokens = Brandpack & {
  canvas: Canvas;
  defaultTheme?: Mode;
  status?: Partial<Record<Mode, { colours?: { warning?: string } }>>;
};

/** The rich-canvas theme for a mode, from the brandpack's canvas palettes. */
export function canvasTheme(tokens: Tokens, mode: Mode): CanvasTheme {
  const p = tokens.canvas.plotly[mode];
  const mermaid = tokens.canvas.mermaid?.[mode];
  return {
    mode,
    fontSans: tokens.fonts.sans,
    fontMono: tokens.fonts.mono,
    paper: p.paper,
    plot: p.plot,
    text: p.font,
    grid: p.grid,
    ink: tokens.themes[mode].mutedForeground,
    // The brand owns a warning colour; this amber stands in for packs without one.
    warning: tokens.status?.[mode]?.colours?.warning ?? "#ebb25f",
    series: p.series,
    ...(mermaid ? { mermaid } : {}),
  };
}

/** A 3D scene's colours: `canvas.deckgl` overrides the shared theme roles. */
export function deckPalette(tokens: Tokens, theme: CanvasTheme): DeckPalette {
  const dg = tokens.canvas.deckgl?.[theme.mode] ?? {};
  return {
    background: dg.background ?? theme.plot,
    ink: dg.ink ?? theme.ink,
    text: dg.text ?? theme.text,
    warning: dg.warn ?? theme.warning,
  };
}

/** Graph colours from `canvas.cytoscape`, refinements falling back as packs expect. */
export function graphPalette(tokens: Tokens, theme: CanvasTheme): GraphPalette {
  const c = tokens.canvas.cytoscape?.[theme.mode];
  const base = graphPaletteFrom(theme);
  if (!c) return { ...base, canvas: tokens.themes[theme.mode].background };
  const nodeBorder = c.nodeBorder ?? c.nodeFill;
  return {
    nodeFill: c.nodeFill,
    nodeBorder,
    nodeLabel: c.nodeLabel,
    nodeFillAlt: c.nodeFillAlt ?? c.compoundBg,
    edge: c.edge,
    edgeLabel: c.edgeLabel ?? c.nodeLabel,
    edgeLabelBg: c.edgeLabelBg ?? tokens.themes[theme.mode].background,
    compoundBg: c.compoundBg,
    compoundBorder: c.compoundBorder,
    selected: c.selected ?? nodeBorder,
    // Category tints blend toward the page, so labels keep their contrast.
    canvas: tokens.themes[theme.mode].background,
    shape: c.shape ?? base.shape,
    roundness: c.roundness ?? base.roundness,
  };
}

export interface ViewerConfig {
  buildId: string;
  source: string;
  title?: string;
  tokensSource?: string;
  cdn: Record<string, string>;
  fallbackTokens: Tokens;
}

// The CDN libraries' globals, typed by what this viewer uses of each.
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

type Pending = { el: HTMLElement; lang: string; payload: unknown };

// Change documents opt into review marks with an empty marker element
// (resources/change-documents.md); review mode shows the sidebar for one heading.
const REVIEW_MARKER = '[data-rd-document-type="pr-review"], [data-rd-document-type="plan"]';

function initToc(article: HTMLElement): void {
  const nav = document.getElementById("rd-toc");
  const toggle = document.getElementById("rd-toc-toggle");
  if (!nav || !toggle) throw new Error("richdocs: the shell lacks #rd-toc or #rd-toc-toggle");
  // Numbers first, so the sidebar's entries mirror them.
  const texts = Array.from(article.querySelectorAll(TOC_SIDEBAR_SELECTOR), (h) => h.textContent ?? "");
  if (!hasSourceNumbers(texts)) numberHeadings(article);
  initTocSidebar(article, {
    nav,
    toggle,
    header: document.querySelector<HTMLElement>("header.rd-header"),
    storageKey: "richdocs-toc",
    review: (a) => a.querySelector(REVIEW_MARKER) !== null,
  });
}

const RICH = ["mermaid", "cytoscape", "plotly", "deckgl"];

export function readConfig(doc: Document = document): ViewerConfig {
  const el = doc.getElementById("rd-config");
  if (!el?.textContent) throw new Error("richdocs: the page has no #rd-config block");
  return JSON.parse(el.textContent) as ViewerConfig;
}

export function currentTheme(doc: Document = document): Mode {
  return doc.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function fenceLang(code: Element): string | undefined {
  return (code.className.match(/language-([\w-]+)/) ?? [])[1];
}

export function showError(el: HTMLElement, err: unknown): void {
  const div = document.createElement("div");
  div.className = "rd-error";
  div.textContent = String(err instanceof Error ? err.message : err);
  el.replaceChildren(div);
  console.error(err);
}

export class Viewer {
  readonly cfg: ViewerConfig;
  tokens: Tokens;
  // Re-fed on every theme flip; a deck.gl block is finalized and rebuilt.
  private readonly canvas: RichCanvasHandle;
  private graphs: CytoscapeRenderer | null = null;
  private lazyLoaded: Record<string, Promise<unknown>> = {};

  constructor(cfg: ViewerConfig) {
    this.cfg = cfg;
    this.tokens = cfg.fallbackTokens;
    this.canvas = createRichCanvas({
      theme: () => canvasTheme(this.tokens, currentTheme()),
      onError: showError,
    });
  }

  /** The graph a container renders, for docs/diagram-zoom. */
  graphOf(el: Element): ZoomableGraph | null {
    return this.graphs?.graphOf(el) ?? null;
  }

  private loadScript(name: string, url: string): Promise<unknown> {
    const cached = this.lazyLoaded[name];
    if (cached) return cached;
    const loading = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = url;
      s.onload = resolve;
      s.onerror = () => reject(new Error(`failed to load ${url}`));
      document.head.appendChild(s);
    });
    this.lazyLoaded[name] = loading;
    return loading;
  }

  // ?v=BUILD_ID + no-store: a browser refresh in the live-authoring loop must
  // show the edited markdown, never a cached copy.
  private async fetchNoStore(url: string): Promise<Response> {
    const r = await fetch(`${url}?v=${this.cfg.buildId}`, { cache: "no-store" });
    if (!r.ok) throw new Error(`HTTP ${r.status} fetching ${url}`);
    return r;
  }

  private async loadCytoscapeLibs(): Promise<void> {
    const cdn = this.cfg.cdn;
    await this.loadScript("cytoscape", cdn.cytoscape!);
    await this.loadScript("dagre", cdn.dagre!);
    await this.loadScript("cytoscapeDagre", cdn.cytoscapeDagre!);
    window.cytoscape.use(window.cytoscapeDagre);
  }

  // A map with a vector basemap hands its camera to MapLibre.
  private async loadDeckLibs(blocks: Pending[]): Promise<void> {
    const cdn = this.cfg.cdn;
    await this.loadScript("deckgl", cdn.deckgl!);
    const vector = blocks.some((b) => isRecord(b.payload) && b.payload.basemapStyle !== undefined);
    if (!vector) return;
    if (!document.querySelector("link[data-rd-maplibre]")) {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = cdn.maplibreCss!;
      css.dataset.rdMaplibre = "";
      document.head.appendChild(css);
    }
    await this.loadScript("maplibre", cdn.maplibre!);
  }

  // A block's `data` may be a URL string instead of inline data: fetch and merge.
  private async resolvePayload(raw: string): Promise<unknown> {
    let payload: unknown = JSON.parse(raw);
    if (!isRecord(payload) || typeof payload.data !== "string") return payload;
    const remote: unknown = await (await this.fetchNoStore(payload.data)).json();
    if (Array.isArray(remote)) {
      payload.data = remote;
    } else if (isRecord(remote)) {
      const { data: _url, ...rest } = payload;
      payload = { ...remote, ...rest };
    } else {
      throw new Error(`${payload.data} holds neither an array nor an object`);
    }
    return payload;
  }

  // Libraries are injected only when a doc uses them, so a prose doc pays for none.
  private async upgradeFences(article: HTMLElement): Promise<void> {
    const jobs: Promise<Pending | null>[] = [];
    for (const code of article.querySelectorAll("pre > code")) {
      const lang = fenceLang(code);
      if (!lang || !RICH.includes(lang)) continue;
      const div = document.createElement("div");
      div.className = `rd-canvas rd-${lang}`;
      code.parentElement!.replaceWith(div);
      const raw = code.textContent ?? "";
      if (lang === "mermaid") {
        jobs.push(Promise.resolve({ el: div, lang, payload: raw }));
        continue;
      }
      jobs.push(
        this.resolvePayload(raw)
          .then((payload) => ({ el: div, lang, payload }))
          .catch((err: unknown) => {
            showError(div, err);
            return null;
          }),
      );
    }
    const blocks = (await Promise.all(jobs)).filter((b): b is Pending => b !== null);
    const of = (lang: string) => blocks.filter((b) => b.lang === lang);
    const loads: Promise<unknown>[] = [];
    if (of("cytoscape").length) loads.push(this.loadCytoscapeLibs());
    if (of("plotly").length) loads.push(this.loadScript("plotly", this.cfg.cdn.plotly!));
    if (of("deckgl").length) loads.push(this.loadDeckLibs(of("deckgl")));
    await Promise.all(loads);

    // A renderer exists only for a library this document loaded.
    const register = <P>(lang: string, make: () => CanvasRenderer<P>): void => {
      const mine = of(lang);
      if (!mine.length) return;
      const renderer = make();
      for (const b of mine) this.canvas.add(b.el, renderer, b.payload);
    };
    register("mermaid", () => mermaidRenderer(window.mermaid, { securityLevel: "loose" }));
    register("plotly", () => plotlyRenderer(window.Plotly));
    register("deckgl", () =>
      deckglRenderer({
        deck: window.deck,
        ...(window.maplibregl ? { maplibre: window.maplibregl } : {}),
        palette: (theme) => deckPalette(this.tokens, theme),
      }),
    );
    register("cytoscape", () => {
      this.graphs = cytoscapeRenderer(window.cytoscape, {
        palette: (theme) => graphPalette(this.tokens, canvasTheme(this.tokens, theme.mode)),
      });
      return this.graphs;
    });
    await this.canvas.render();
  }

  // Ordinary language-tagged snippets only; unknown languages stay readable.
  private async highlightCode(article: HTMLElement): Promise<void> {
    const blocks = [...article.querySelectorAll<HTMLElement>("pre > code")].filter((code) => {
      const lang = fenceLang(code);
      return lang && !RICH.includes(lang);
    });
    if (!blocks.length) return;
    try {
      await this.loadScript("highlight", this.cfg.cdn.highlight!);
    } catch (err) {
      // A CDN failure must not hide the source or stop diagram upgrades.
      console.warn("Syntax highlighting unavailable", err);
      return;
    }
    for (const code of blocks) {
      if (window.hljs.getLanguage(fenceLang(code))) window.hljs.highlightElement(code);
    }
  }

  // CSS variables flip themselves; the canvas renderers must be re-fed by hand.
  retheme(): void {
    void this.canvas.render();
  }

  // --inline mode pre-seeds window.__DOC_*__; multi-file mode fetches.
  private async loadTokens(): Promise<Tokens> {
    if (window.__DOC_TOKENS__ !== undefined) return window.__DOC_TOKENS__;
    const source = this.cfg.tokensSource ?? "design-tokens.json";
    try {
      return (await (await this.fetchNoStore(source)).json()) as Tokens;
    } catch (err) {
      console.error(`${source} fetch failed; using baked fallback tokens`, err);
      return this.cfg.fallbackTokens;
    }
  }

  private async loadDoc(): Promise<string> {
    if (window.__DOC_MD__ !== undefined) return window.__DOC_MD__;
    return (await this.fetchNoStore(this.cfg.source)).text();
  }

  async boot(article: HTMLElement): Promise<void> {
    try {
      this.tokens = await this.loadTokens();
      applyTokenCss(this.tokens);
      article.innerHTML = window.marked.parse(await this.loadDoc());
      for (const table of article.querySelectorAll("table")) {
        const wrap = document.createElement("div");
        wrap.className = "rd-table-wrap";
        table.replaceWith(wrap);
        wrap.appendChild(table);
      }
      // Before the fence upgrades, so only authored headings are indexed (ADR-021).
      initToc(article);
      await Promise.all([this.upgradeFences(article), this.highlightCode(article)]);
    } catch (err) {
      showError(article, err);
    }
  }
}
