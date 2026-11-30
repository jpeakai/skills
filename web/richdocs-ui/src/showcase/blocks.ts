// Block payloads for one brand and mode. The renderers theme surfaces, text,
// grid and series; these builders add what a showcase chart says on purpose:
// a muted field with one accent, a sequential scale, a diverging one.
// Pure, so bun tests cover them without the CDN libraries.

import { hexToRgb, project, rgbToOklch } from "@/components/viz/rich-canvas/colour-space";
import { categoryColour, categorySlots, mixHex } from "@/components/viz/rich-cytoscape/palette";
import type { Tokens } from "@/theme/canvas";
import type { Mode } from "@/theme/tokens";
import { divergingPick, hexRgb } from "./colour";
import {
  BASEMAP_STYLE,
  GRAPH_ELEMENTS,
  MERMAID_CATEGORIES,
  MERMAID_DETAIL,
  MONTHS,
  REGIONS,
  SERVICES,
} from "./fixtures";
import type { Embedding, EmbeddingPoint } from "./payload";

type Json = Record<string, unknown>;

const CONFIG = { displayModeBar: false };
const MARGIN = { l: 48, r: 16, t: 36, b: 40 };

const title = (tokens: Tokens, text: string): Json => ({
  text,
  font: { family: tokens.fonts.heading ?? tokens.fonts.sans, size: 14 },
});

const chart = (data: unknown[], layout: Json, height = 320): Json => ({
  data,
  layout: { margin: MARGIN, ...layout },
  config: CONFIG,
  height,
});

export function barChart(tokens: Tokens, mode: Mode): Json {
  const p = tokens.canvas.plotly[mode];
  return chart(
    [
      {
        type: "bar",
        x: SERVICES,
        y: [482, 431, 377, 299, 265, 214],
        marker: { color: p.series, line: { width: 2, color: p.plot } },
      },
    ],
    { title: title(tokens, "Requests by service") },
  );
}

export function lineChart(tokens: Tokens): Json {
  const traces = ["us-east", "eu-west", "ap-south"].map((name, i) => ({
    type: "scatter",
    mode: "lines+markers",
    name,
    x: MONTHS,
    y: MONTHS.map((_, j) => 40 + i * 18 + j * (7 + i * 4)),
    line: { width: 2 },
    marker: { size: 6 },
  }));
  return chart(traces, { title: title(tokens, "Requests per region") });
}

/** Everything grey, one series keeps its hue and is labelled directly. */
export function highlightChart(tokens: Tokens, mode: Mode): Json {
  const p = tokens.canvas.plotly[mode];
  const greys = p.muted ?? [];
  const accent = p.series[0]!;
  const end = (i: number) => 60 + i * -7 + (MONTHS.length - 1) * (i === 0 ? 11 : 2.5);
  const traces = SERVICES.map((name, i) => ({
    type: "scatter",
    mode: i === 0 ? "lines+markers" : "lines",
    name,
    x: MONTHS,
    y: MONTHS.map((_, j) => 60 + i * -7 + j * (i === 0 ? 11 : 2.5)),
    line: { color: i === 0 ? accent : greys[i % Math.max(greys.length, 1)], width: i === 0 ? 3.5 : 1.5 },
    marker: { size: 6 },
    showlegend: false,
  }));
  return chart(traces, {
    title: title(tokens, "One accent. Everything else recedes."),
    xaxis: { range: [-0.3, MONTHS.length + 2] },
    annotations: SERVICES.map((name, i) => ({
      x: MONTHS.length - 0.9,
      y: end(i),
      xref: "x",
      yref: "y",
      text: name,
      showarrow: false,
      xanchor: "left",
      font: { size: 11, color: i === 0 ? accent : p.font },
    })),
  });
}

/** Magnitude: one hue, lightness strictly monotone. Null when the brand ships none. */
export function heatmapChart(tokens: Tokens, mode: Mode): Json | null {
  const p = tokens.canvas.plotly[mode];
  const seq = p.sequential;
  if (!seq?.length) return null;
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const hours = ["4pm", "6pm", "8pm", "10pm", "12am"];
  return chart(
    [
      {
        type: "heatmap",
        x: days,
        y: hours,
        xgap: 2,
        ygap: 2,
        z: hours.map((_, hi) =>
          days.map((__, di) =>
            Math.round(10 + 70 * Math.sin(((hi + 1) / 5) * Math.PI) * (0.35 + 0.65 * (di >= 4 ? 1 : di / 5))),
          ),
        ),
        colorscale: seq.map((c, i) => [i / (seq.length - 1), c]),
        colorbar: { tickfont: { color: p.font }, outlinewidth: 0, thickness: 12 },
      },
    ],
    { title: title(tokens, "Utilisation (sequential)") },
  );
}

/** Polarity: sign and arrow carry the meaning; colour only reinforces it. */
export function divergingChart(tokens: Tokens, mode: Mode): Json | null {
  const p = tokens.canvas.plotly[mode];
  const d = p.diverging;
  if (!d) return null;
  const services = ["NAT Gateway", "EC2", "S3 Std-IA", "Lambda", "Route 53", "CloudWatch"];
  const values = [34.0, 12.5, -11.5, -3.2, 0.0, 21.8];
  return chart(
    [
      {
        type: "bar",
        orientation: "h",
        x: values,
        y: services,
        marker: { color: values.map((v) => divergingPick(d, v)), line: { width: 2, color: p.plot } },
        text: values.map((v) => `${v > 0 ? "▲ +" : v < 0 ? "▼ " : "— "}${v.toFixed(1)}%`),
        textposition: "outside",
        textfont: { family: tokens.fonts.mono, color: p.font, size: 11 },
      },
    ],
    {
      title: title(tokens, "Cost against baseline: sign and arrow carry the meaning"),
      margin: { l: 110, r: 24, t: 36, b: 40 },
      xaxis: { range: [-26, 52], zeroline: true, zerolinewidth: 2 },
    },
  );
}

/** A query result as a bar chart: the first label column against the first number. */
export function sqlChart(tokens: Tokens, mode: Mode, cols: string[], rows: Json[]): Json | null {
  const first = rows[0];
  if (!first) return null;
  const x = cols.find((c) => typeof first[c] !== "number") ?? cols[0];
  const y = cols.find((c) => c !== x && typeof first[c] === "number");
  if (!x || !y) return null;
  const p = tokens.canvas.plotly[mode];
  return chart(
    [
      {
        type: "bar",
        x: rows.map((r) => r[x]),
        y: rows.map((r) => r[y]),
        marker: { color: p.series, line: { width: 2, color: p.plot } },
      },
    ],
    { title: title(tokens, `${y} by ${x}`) },
  );
}

export function graphBlock(categories: string[]): Json {
  // `categories` pins the page-wide slot order, so a category is the same
  // colour here as in the Mermaid and draw.io diagrams.
  return { elements: GRAPH_ELEMENTS, categories, height: 480 };
}

/** Subgraphs are categories: each wears its slot as border and a tint of it as fill. */
export function mermaidDetail(tokens: Tokens, mode: Mode, categories: string[]): string {
  const th = tokens.themes[mode];
  const slots = categorySlots(categories);
  const series = tokens.canvas.plotly[mode].series;
  const styles = Object.entries(MERMAID_CATEGORIES).flatMap(([id, category]) => {
    const c = categoryColour(series, slots, category);
    return c
      ? [`  style ${id} fill:${mixHex(c, th.background, 0.84)},stroke:${c},stroke-width:2px,color:${th.foreground}`]
      : [];
  });
  return [MERMAID_DETAIL, ...styles].join("\n");
}

export type EmbeddingColour = "topic" | "cluster";

const rgba = (hex: string, alpha = 255): [number, number, number, number] => [...hexRgb(hex), alpha];

/**
 * A point cloud of text chunks. Topics and clusters are both categories, so
 * both take palette slots; noise (-1) is not one and wears the muted grey.
 * A selected point sits inside a larger halo drawn underneath it.
 */
export function embeddingBlock(
  tokens: Tokens,
  mode: Mode,
  embedding: Embedding,
  colour: EmbeddingColour,
  selected: number[],
  onPick: (idx: number) => void,
): Json {
  const th = tokens.themes[mode];
  const series = tokens.canvas.plotly[mode].series;
  const topics = categorySlots(embedding.topics);
  const colourOf = (d: EmbeddingPoint) => {
    const c =
      colour === "cluster"
        ? d.cluster >= 0
          ? (series[d.cluster] ?? null)
          : null
        : categoryColour(series, topics, d.topic);
    return rgba(c ?? th.mutedForeground);
  };
  const halo = rgba(th.link ?? th.primary, 220);
  const picked = embedding.points.filter((p) => selected.includes(p.idx));
  return {
    view: "orbit",
    height: 440,
    layers: [
      ...(picked.length
        ? [{ type: "PointCloudLayer", id: "emb-halo", pointSize: 30, data: picked, pickable: false, getColor: () => halo }]
        : []),
      {
        type: "PointCloudLayer",
        id: "emb-points",
        pointSize: 13,
        data: embedding.points,
        getColor: colourOf,
        onClick: (info: { object?: EmbeddingPoint }) => {
          if (info.object) onPick(info.object.idx);
        },
      },
    ],
  };
}

/**
 * The categorical palette and sequential scale placed in OKLCH by their hex
 * alone. The gamut ring sits at the palette's mean lightness, where a
 * categorical palette should form a flat ring.
 */
export function oklchBlock(tokens: Tokens, mode: Mode): Json {
  const p = tokens.canvas.plotly[mode];
  const meanLightness = p.series.reduce((sum, hex) => sum + rgbToOklch(hexToRgb(hex)).L, 0) / p.series.length;
  const series = p.series.map((hex, i) => ({ hex, label: `slot ${i + 1}` }));
  const seq = (p.sequential ?? []).map((hex, i) => ({ hex, label: `sequential ${i + 1}` }));
  const steps = seq.slice(1).map((d, i) => ({ source: project("oklch", seq[i]!.hex), target: project("oklch", d.hex) }));
  return {
    view: "orbit",
    space: "oklch",
    height: 480,
    gamut: [Math.round(meanLightness * 1000) / 1000],
    // Frame the whole solid: the sequential scale spans dark to light.
    initialViewState: { target: [0, 0.08, 0], zoom: 9.1, rotationX: 24, rotationOrbit: -28, minZoom: 7, maxZoom: 12 },
    layers: [
      {
        type: "LineLayer",
        id: "oklch-seq-path",
        data: steps,
        pickable: false,
        getColor: rgba(tokens.themes[mode].mutedForeground, 180),
        getWidth: 2,
      },
      { type: "PointCloudLayer", id: "oklch-seq", pointSize: 10, data: seq },
      { type: "PointCloudLayer", id: "oklch-series", pointSize: 16, data: series },
    ],
  };
}

/** Traffic arcs fanning from the hub over a vector basemap, coloured from the brand. */
export function mapBlock(tokens: Tokens, mode: Mode): Json {
  const p = tokens.canvas.plotly[mode];
  const th = tokens.themes[mode];
  const hub = REGIONS[0]!.coordinates;
  const arcs = REGIONS.slice(1).map((r) => ({ from: hub, to: r.coordinates, name: r.name }));
  return {
    view: "map",
    height: 520,
    basemapStyle: BASEMAP_STYLE,
    initialViewState: { longitude: 134, latitude: -28, zoom: 3.4, pitch: 28, bearing: 0 },
    layers: [
      {
        type: "ArcLayer",
        data: arcs,
        getSourcePosition: (d: { from: number[] }) => d.from,
        getTargetPosition: (d: { to: number[] }) => d.to,
        getSourceColor: rgba(p.series[0]!),
        getTargetColor: rgba(p.series[3] ?? p.series[1]!),
        getWidth: 2.5,
        getHeight: 0.4,
      },
      {
        type: "ScatterplotLayer",
        data: REGIONS,
        getPosition: (d: { coordinates: number[] }) => d.coordinates,
        getFillColor: rgba(th.link ?? th.primary),
        getRadius: 6,
        radiusUnits: "pixels",
        stroked: true,
        getLineColor: [255, 255, 255],
        lineWidthUnits: "pixels",
        getLineWidth: 1.5,
      },
    ],
  };
}
