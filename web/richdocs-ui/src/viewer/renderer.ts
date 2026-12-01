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
  type RichCanvasHandle,
} from "@/components/viz/rich-canvas/rich-canvas";
import { mermaidRenderer } from "@/components/viz/rich-canvas/mermaid";
import { plotlyRenderer } from "@/components/viz/rich-canvas/plotly";
import { deckglRenderer } from "@/components/viz/rich-canvas/deckgl";
import { cytoscapeRenderer, type CytoscapeRenderer, type ZoomableGraph } from "@/components/viz/rich-cytoscape/rich-cytoscape";
import { loadCss, loadCytoscape, loadScript } from "@/lib/cdn";
import { canvasTheme, deckPalette, graphPalette, type Tokens } from "@/theme/canvas";
import { hasSourceNumbers } from "./numbering";
import { applyTokenCss, type Mode } from "@/theme/tokens";
import { tokensFromCss } from "@/theme/css-tokens";

export interface ViewerConfig {
  buildId: string;
  source: string;
  title?: string;
  tokensSource?: string;
  /** "css": theme.css is the only theme input; canvases read its variables (prototype). */
  themeSource?: "tokens" | "css";
  cdn: Record<string, string>;
  fallbackTokens: Tokens;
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

  constructor(cfg: ViewerConfig) {
    this.cfg = cfg;
    this.tokens = cfg.fallbackTokens;
    this.canvas = createRichCanvas({
      theme: () => canvasTheme(this.live(), currentTheme()),
      onError: showError,
    });
  }

  /** The tokens canvases draw with: fetched JSON, or the page's CSS read afresh per render. */
  private live(): Tokens {
    return this.cfg.themeSource === "css" ? tokensFromCss() : this.tokens;
  }

  /** The graph a container renders, for docs/diagram-zoom. */
  graphOf(el: Element): ZoomableGraph | null {
    return this.graphs?.graphOf(el) ?? null;
  }

  // ?v=BUILD_ID + no-store: a browser refresh in the live-authoring loop must
  // show the edited markdown, never a cached copy.
  private async fetchNoStore(url: string): Promise<Response> {
    const r = await fetch(`${url}?v=${this.cfg.buildId}`, { cache: "no-store" });
    if (!r.ok) throw new Error(`HTTP ${r.status} fetching ${url}`);
    return r;
  }

  // A map with a vector basemap hands its camera to MapLibre.
  private async loadDeckLibs(blocks: Pending[]): Promise<void> {
    const cdn = this.cfg.cdn;
    await loadScript(cdn.deckgl!);
    const vector = blocks.some((b) => isRecord(b.payload) && b.payload.basemapStyle !== undefined);
    if (!vector) return;
    loadCss(cdn.maplibreCss!);
    await loadScript(cdn.maplibre!);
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
    if (of("cytoscape").length) {
      const cdn = this.cfg.cdn;
      loads.push(loadCytoscape({ cytoscape: cdn.cytoscape!, dagre: cdn.dagre!, cytoscapeDagre: cdn.cytoscapeDagre! }));
    }
    if (of("plotly").length) loads.push(loadScript(this.cfg.cdn.plotly!));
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
        palette: (theme) => deckPalette(this.live(), theme),
      }),
    );
    register("cytoscape", () => {
      this.graphs = cytoscapeRenderer(window.cytoscape, {
        palette: (theme) => graphPalette(this.live(), canvasTheme(this.live(), theme.mode)),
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
      await loadScript(this.cfg.cdn.highlight!);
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
      // CSS mode: theme.css already set every variable; writing tokens would mask it.
      if (this.cfg.themeSource !== "css") {
        this.tokens = await this.loadTokens();
        applyTokenCss(this.tokens);
      }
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
