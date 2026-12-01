// The showcase bundle's entry. showcase.py inlines it after the #sc-payload
// block, at the end of <body>, so the shell is parsed.

import type { CytoscapeOptions } from "cytoscape";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

import "@/styles.css";
import "./showcase.css";
import { initDiagramZoom } from "@/components/docs/diagram-zoom/diagram-zoom";
import { initTocSidebar } from "@/components/docs/toc-sidebar/toc-sidebar";
import { tokenCss } from "@/theme/tokens";
import { createRenderers } from "./CanvasBlock";
import { Header } from "./Header";
import { readPayload } from "./payload";
import { Showcase } from "./Showcase";
import { initStore } from "./store";

const sc = readPayload();

// Every brand's variables at once, each under its own data-brand, so a switch
// never waits on a stylesheet.
const style = document.createElement("style");
style.id = "sc-token-css";
style.textContent = sc.brands
  .flatMap((b) => (b.tokens ? [tokenCss(b.tokens, `:root[data-brand="${b.name}"]`)] : []))
  .join("\n");
document.head.appendChild(style);

initStore(sc.brands, sc.defaultBrand);

const headerRoot = document.getElementById("sc-header-root");
const article = document.getElementById("sc-article");
const nav = document.getElementById("rd-toc");
if (!headerRoot || !article || !nav) {
  throw new Error("showcase: the shell lacks #sc-header-root, #sc-article or #rd-toc");
}

const renderers = createRenderers(sc.cdn);

// Synchronously, so the headings and the toggle exist before the sidebar
// indexes them, and every chart measures the column it will live in.
flushSync(() => {
  createRoot(headerRoot).render(<Header brands={sc.brands} single={sc.single} />);
  createRoot(article).render(<Showcase sc={sc} renderers={renderers} />);
});

const toggle = document.getElementById("rd-toc-toggle");
if (!toggle) throw new Error("showcase: the header lacks #rd-toc-toggle");

// The doc viewer's sidebar and section folds. Only a section's own headings
// are indexed: titles inside cards are furniture.
initTocSidebar(article, {
  nav,
  toggle,
  header: document.querySelector<HTMLElement>("header.sc-header"),
  selector: "section > h2, section > h3, section > h4",
  storageKey: "richdocs-showcase-toc",
});

// Full-screen diagrams, exactly as in a document: a Mermaid or draw.io SVG
// opens from a click anywhere in its frame; the graph opens from its button.
initDiagramZoom({
  pictures: ".sc-mermaid svg, svg.sc-arch",
  frames: ".sc-mermaid",
  graphOf: (el) => renderers.graphOf(el),
  createGraph: (options: CytoscapeOptions) => window.cytoscape(options),
});
