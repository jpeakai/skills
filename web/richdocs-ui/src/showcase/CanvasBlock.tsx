// Canvas blocks, drawn by the same jpeakai/ui renderers a richdocs document
// uses, so the showcase cannot drift from what a real page renders.
//
// Each block owns a rich-canvas handle. Its payload is memoized on the brand
// and mode, so a switch hands the block a new payload: the old drawing is
// disposed and the new one drawn. Draws run one at a time across the page,
// because Mermaid and Plotly keep global state between calls.

import { useEffect, useRef } from "react";

import { createRichCanvas, showCanvasError, type CanvasRenderer } from "@/components/viz/rich-canvas/rich-canvas";
import { deckglRenderer, type DeckBlock } from "@/components/viz/rich-canvas/deckgl";
import { mermaidRenderer } from "@/components/viz/rich-canvas/mermaid";
import { plotlyRenderer, type PlotlyBlock } from "@/components/viz/rich-canvas/plotly";
import {
  cytoscapeRenderer,
  type CytoscapeRenderer,
  type ZoomableGraph,
} from "@/components/viz/rich-cytoscape/rich-cytoscape";
import { loadCss, loadCytoscape, loadScript } from "@/lib/cdn";
import { cn } from "@/lib/utils";
import { deckPalette, graphPalette } from "@/theme/canvas";
import type { ShowcaseCdn } from "./payload";
import { currentCanvasTheme, tokens } from "./store";

export interface Renderers {
  plotly: () => Promise<CanvasRenderer<PlotlyBlock>>;
  mermaid: () => Promise<CanvasRenderer<string>>;
  deckgl: () => Promise<CanvasRenderer<DeckBlock>>;
  cytoscape: () => Promise<CytoscapeRenderer>;
  /** The graph a container renders, for docs/diagram-zoom. */
  graphOf(el: Element): ZoomableGraph | null;
}

const once = <T,>(make: () => Promise<T>): (() => Promise<T>) => {
  let made: Promise<T> | null = null;
  return () => (made ??= make());
};

/** One renderer per kind, its library loaded from the pinned CDN on first use. */
export function createRenderers(cdn: ShowcaseCdn): Renderers {
  let graphs: CytoscapeRenderer | null = null;
  return {
    plotly: once(async () => {
      await loadScript(cdn.plotly);
      return plotlyRenderer(window.Plotly);
    }),
    mermaid: once(async () => {
      await loadScript(cdn.mermaid);
      return mermaidRenderer(window.mermaid);
    }),
    // The map rides a vector basemap, so MapLibre comes with deck.gl.
    deckgl: once(async () => {
      loadCss(cdn.maplibreCss);
      await Promise.all([loadScript(cdn.deckgl), loadScript(cdn.maplibre)]);
      return deckglRenderer({
        deck: window.deck,
        maplibre: window.maplibregl,
        palette: (theme) => deckPalette(tokens(), theme),
      });
    }),
    cytoscape: once(async () => {
      await loadCytoscape(cdn);
      graphs = cytoscapeRenderer(window.cytoscape, {
        // The graph theme lacks the brand's canvas roles; read the full one.
        palette: () => graphPalette(tokens(), currentCanvasTheme()),
      });
      return graphs;
    }),
    graphOf: (el) => graphs?.graphOf(el) ?? null,
  };
}

let drawing: Promise<void> = Promise.resolve();

function serially(step: () => Promise<void> | void): void {
  drawing = drawing.then(step).catch((error: unknown) => console.error(error));
}

export interface CanvasBlockProps<P> {
  load: () => Promise<CanvasRenderer<P>>;
  /** A raw block payload; a new object redraws the block. */
  payload: unknown;
  className?: string;
}

export function CanvasBlock<P>({ load, payload, className }: CanvasBlockProps<P>) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let live = true;
    const renderer = load();
    const canvas = createRichCanvas({ theme: currentCanvasTheme, onError: showCanvasError });
    serially(async () => {
      const r = await renderer.catch((error: unknown) => {
        showCanvasError(el, error);
        return null;
      });
      if (!live || !r) return;
      canvas.add(el, r, payload);
      await canvas.render();
    });
    return () => {
      live = false;
      serially(() => canvas.destroy());
    };
  }, [load, payload]);

  return <div ref={ref} className={cn("sc-canvas", className)} />;
}
