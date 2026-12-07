// Plotly blocks: `{ data, layout?, config?, height? }`, themed per render.

import { blockHeight, isRecord, requireRecord, type Json } from "./payload";
import type { CanvasRenderer, CanvasTheme } from "./rich-canvas";

/** The part of the Plotly API this renderer uses, such as `plotly.js-dist-min`. */
export interface PlotlyLike {
  react(el: HTMLElement, data: unknown[], layout: Json, config: Json): Promise<unknown>;
  purge(el: HTMLElement): void;
}

export interface PlotlyBlock {
  data: unknown[];
  layout: Json;
  config: Json;
  height: number;
}

const optionalRecord = (payload: Json, key: string): Json => {
  const value = payload[key];
  if (value === undefined) return {};
  if (!isRecord(value)) throw new Error(`plotly: ${key} must be an object`);
  return value;
};

export function parsePlotlyBlock(raw: unknown): PlotlyBlock {
  const payload = requireRecord("plotly", raw);
  if (!Array.isArray(payload.data)) throw new Error("plotly: data must be an array of traces");
  return {
    data: payload.data,
    layout: optionalRecord(payload, "layout"),
    config: optionalRecord(payload, "config"),
    height: blockHeight("plotly", payload, 420),
  };
}

/**
 * The block's layout with the theme's surfaces, text, grid and series applied.
 * A fresh object every call: Plotly writes computed ranges into the layout it is
 * given, and a shared one leaks them into the next chart.
 */
export function plotlyLayout(layout: Json, theme: CanvasTheme): Json {
  const axis = (key: string): Json => ({
    ...(isRecord(layout[key]) ? layout[key] : {}),
    gridcolor: theme.grid,
  });
  return {
    ...layout,
    paper_bgcolor: theme.paper,
    plot_bgcolor: theme.plot,
    font: { ...(isRecord(layout.font) ? layout.font : {}), color: theme.text, family: theme.fontSans },
    colorway: [...theme.series],
    xaxis: axis("xaxis"),
    yaxis: axis("yaxis"),
  };
}

export function plotlyRenderer(plotly: PlotlyLike): CanvasRenderer<PlotlyBlock> {
  return {
    kind: "plotly",
    parse: parsePlotlyBlock,
    async render(el, block, theme) {
      // `responsive` sizes the chart to its parent, so the parent owes it a height.
      el.style.height = `${block.height}px`;
      await plotly.react(el, block.data, plotlyLayout(block.layout, theme), {
        responsive: true,
        ...block.config,
      });
    },
    dispose(el) {
      plotly.purge(el);
    },
  };
}
