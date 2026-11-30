// The viewer bundle's entry. md2html.py inlines it after the #rd-config block,
// at the end of <body>, so the shell is parsed.
import type { CytoscapeOptions } from "cytoscape";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

import "@/styles.css";
import "./viewer.css";
import { initDiagramZoom } from "@/components/docs/diagram-zoom/diagram-zoom";
import { Header } from "./Header";
import { readConfig, Viewer } from "./renderer";

const cfg = readConfig();
const viewer = new Viewer(cfg);
const mount = document.getElementById("rd-header-root");
const article = document.getElementById("rd-article");
if (!mount || !article) throw new Error("richdocs: the shell lacks #rd-header-root or #rd-article");

// Synchronously, so #rd-toc-toggle exists before the sidebar looks for it.
flushSync(() =>
  createRoot(mount).render(
    <Header
      title={cfg.title ?? document.title}
      source={cfg.source}
      buildId={cfg.buildId}
      onThemeChange={() => viewer.retheme()}
    />,
  ),
);

void viewer.boot(article);

// Any picture in the article opens full screen on click (ADR-024). Plotly and
// deck.gl have their own zoom; a graph opens from its own button. Delegated
// from document, so it survives re-renders.
initDiagramZoom({
  pictures: "#rd-article img, #rd-article svg",
  exclude: ".rd-plotly, .rd-deckgl, .rd-cytoscape",
  // A click anywhere in a Mermaid block opens its diagram, padding included.
  frames: ".rd-mermaid",
  // The style travels with the graph: its category colours are functions.
  graphOf: (el) => viewer.graphOf(el),
  createGraph: (options: CytoscapeOptions) => window.cytoscape(options),
});
