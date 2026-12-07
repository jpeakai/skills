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
  JAPAN_LEGS,
  JAPAN_STOPS,
  SPEND,
  SPEND_MONTHS,
  TRAVEL_MODES,
  sequenceSource,
  type Stop,
  type TravelMode,
  SERVICE_REQUESTS,
  SERVICES,
} from "./fixtures";
import type { Embedding, EmbeddingPoint } from "./payload";
import { defined } from "@/lib/defined";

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
  const accent = defined(p.series[0], "categorical slot 1");
  const values = (name: string) => {
    const v = SERVICE_REQUESTS[name];
    if (!v || v.length !== MONTHS.length) throw new Error(`showcase: no monthly requests for ${name}`);
    return v;
  };
  const end = (name: string) => defined(values(name).at(-1), `the last month of ${name}`);
  const traces = SERVICES.map((name, i) => ({
    type: "scatter",
    mode: i === 0 ? "lines+markers" : "lines",
    name,
    x: MONTHS,
    y: values(name),
    line: { color: i === 0 ? accent : greys[i % Math.max(greys.length, 1)], width: i === 0 ? 3.5 : 1.5 },
    marker: { size: 6 },
    showlegend: false,
  }));
  return chart(traces, {
    title: title(tokens, "Auth breaks out after the April launch. Everything else recedes."),
    yaxis: { title: { text: "Requests per day (millions)" } },
    xaxis: { range: [-0.3, MONTHS.length + 2] },
    annotations: SERVICES.map((name, i) => ({
      x: MONTHS.length - 0.9,
      y: end(name),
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
        ? [
            {
              type: "PointCloudLayer",
              id: "emb-halo",
              pointSize: 30,
              data: picked,
              pickable: false,
              getColor: () => halo,
            },
          ]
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
  const steps = seq.flatMap((d, i) => {
    const next = seq[i + 1];
    return next ? [{ source: project("oklch", d.hex), target: project("oklch", next.hex) }] : [];
  });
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

/** A label's anchor, baseline and offset for each side of its dot. */
const LABEL_SIDE: Record<Stop["side"], { anchor: string; baseline: string; offset: (gap: number) => number[] }> = {
  right: { anchor: "start", baseline: "center", offset: (g) => [g, 0] },
  left: { anchor: "end", baseline: "center", offset: (g) => [-g, 0] },
  above: { anchor: "middle", baseline: "bottom", offset: (g) => [0, -g] },
  below: { anchor: "middle", baseline: "top", offset: (g) => [0, g] },
};

/** Every stop is the same size; a day trip is drawn as a ring. */
export const STOP_RADIUS = 7;

/** Time units per leg of the animated journey, the pause before it loops, and the trail behind the head. */
const LEG_TIME = 10;
const LOOP_PAUSE = 12;
const TRAIL = 14;

/** A gently bowed path between two stops (a quadratic curve), with a timestamp per vertex for a TripsLayer. */
export function legTrip(
  from: number[],
  to: number[],
  start: number,
  steps = 32,
): { path: number[][]; timestamps: number[] } {
  const [x0, y0] = from as [number, number];
  const [x1, y1] = to as [number, number];
  const [mx, my] = [(x0 + x1) / 2 - (y1 - y0) * 0.12, (y0 + y1) / 2 + (x1 - x0) * 0.12];
  const path: number[][] = [];
  const timestamps: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    path.push([u * u * x0 + 2 * u * t * mx + t * t * x1, u * u * y0 + 2 * u * t * my + t * t * y1]);
    timestamps.push(start + t * LEG_TIME);
  }
  return { path, timestamps };
}

/**
 * The classic Japan tour over a vector basemap. The whole route is drawn faintly,
 * and a trail travels it leg by leg on a loop (a TripsLayer driven by the block's
 * `animate` clock), each leg coloured by its travel mode, a category taking the
 * next palette slot. Each stop is coloured by tour day along the sequential scale.
 */
export function japanMapBlock(tokens: Tokens, mode: Mode): Json {
  const p = tokens.canvas.plotly[mode];
  const th = tokens.themes[mode];
  const seq = p.sequential?.length ? p.sequential : [th.link ?? th.primary];
  const lastDay = Math.max(...JAPAN_STOPS.map((s) => s.day));
  const dayColour = (day: number) =>
    defined(seq[Math.round(((day - 1) / (lastDay - 1)) * (seq.length - 1))], `the colour of tour day ${day}`);
  const at = new Map(JAPAN_STOPS.map((s) => [s.name, s.coordinates]));
  // The basemap follows the mode; outlines take the lighter ink, the usual white marker stroke on either basemap.
  const sum = (hex: string) => hexRgb(hex).reduce((a, v) => a + v, 0);
  const [lighter] =
    sum(th.foreground) > sum(th.background) ? [th.foreground, th.background] : [th.background, th.foreground];
  const halo = lighter;
  const legs = JAPAN_LEGS.map((l) => {
    const from = at.get(l.from);
    const to = at.get(l.to);
    if (!from || !to) throw new Error(`showcase: leg ${l.from} to ${l.to} names an unknown stop`);
    return { from, to, mode: l.mode, label: `Day ${l.day} · ${l.from} to ${l.to} · ${l.mode}` };
  });
  const trips = legs.map((l, i) => ({ ...l, ...legTrip(l.from, l.to, i * LEG_TIME) }));
  const modeColour = (m: TravelMode) => rgba(travelModeColour(tokens, mode, m));
  const stops = JAPAN_STOPS.map((s) => ({
    ...s,
    label: `Day ${s.day} · ${s.name} · ${s.nights ? `${s.nights} night${s.nights > 1 ? "s" : ""}` : "day trip"}\n${s.highlights}`,
    caption: `${s.name} · ${s.nights ? `${s.nights}N` : "day"}`,
  }));
  type S = (typeof stops)[number];
  type L = (typeof trips)[number];
  return {
    view: "map",
    height: 560,
    basemapStyle: BASEMAP_STYLE[mode],
    initialViewState: { longitude: 136.05, latitude: 35.15, zoom: 5.75, pitch: 20, bearing: 0 },
    animate: { loop: trips.length * LEG_TIME + LOOP_PAUSE, speed: 6 },
    layers: [
      {
        type: "PathLayer",
        id: "japan-route",
        data: trips,
        getPath: (d: L) => d.path,
        getColor: (d: L) => [...modeColour(d.mode).slice(0, 3), 90],
        getWidth: 3,
        widthUnits: "pixels",
        capRounded: true,
        jointRounded: true,
      },
      {
        type: "TripsLayer",
        id: "japan-journey",
        animated: true,
        data: trips,
        getPath: (d: L) => d.path,
        getTimestamps: (d: L) => d.timestamps,
        getColor: (d: L) => modeColour(d.mode),
        getWidth: 6,
        widthUnits: "pixels",
        capRounded: true,
        jointRounded: true,
        fadeTrail: true,
        trailLength: TRAIL,
      },
      {
        type: "ScatterplotLayer",
        id: "japan-stops",
        data: stops,
        getPosition: (d: S) => d.coordinates,
        getFillColor: (d: S) => rgba(d.nights ? dayColour(d.day) : halo),
        getRadius: STOP_RADIUS,
        radiusUnits: "pixels",
        billboard: true,
        parameters: { depthTest: false },
        stroked: true,
        getLineColor: (d: S) => rgba(d.nights ? halo : dayColour(d.day)),
        lineWidthUnits: "pixels",
        getLineWidth: (d: S) => (d.nights ? 1.5 : 3),
      },
      {
        type: "TextLayer",
        id: "japan-labels",
        data: stops,
        pickable: false,
        getPosition: (d: S) => d.coordinates,
        getText: (d: S) => d.caption,
        getSize: 12,
        getColor: rgba(th.foreground),
        fontFamily: tokens.fonts.sans,
        fontWeight: 600,
        characterSet: "auto",
        getTextAnchor: (d: S) => LABEL_SIDE[d.side].anchor,
        getAlignmentBaseline: (d: S) => LABEL_SIDE[d.side].baseline,
        getPixelOffset: (d: S) => LABEL_SIDE[d.side].offset(STOP_RADIUS + 5),
        parameters: { depthTest: false },
        background: true,
        getBackgroundColor: rgba(th.card, 225),
        backgroundPadding: [4, 2],
      },
    ],
  };
}

/** A travel mode's palette slot, in TRAVEL_MODES order. */
export function travelModeColour(tokens: Tokens, mode: Mode, m: TravelMode): string {
  const series = tokens.canvas.plotly[mode].series;
  const c = series[TRAVEL_MODES.indexOf(m)];
  if (!c) throw new Error(`showcase: the palette has no slot for travel mode ${m}`);
  return c;
}

/**
 * Four families, each a categorical hue, split into three services drawn in
 * three shades of that hue's `--palette-NN-J` ramp. Dash patterns repeat the
 * shade order, so a service never relies on lightness alone. The legend groups
 * each family under its own title, on the right, outside the plot.
 */
export function subcategoryChart(tokens: Tokens, ramps: string[][]): Json {
  const dashes = ["solid", "dash", "dot"];
  const traces = SPEND.flatMap((f, fi) =>
    f.services.map((s, si) => {
      const colour = ramps[fi]?.[si];
      if (!colour) throw new Error(`showcase: no palette shade ${si + 1} for family ${fi + 1}`);
      return {
        type: "scatter",
        mode: "lines",
        name: s.name,
        legendgroup: f.family,
        legendgrouptitle: { text: f.family },
        x: SPEND_MONTHS,
        y: s.values,
        line: { color: colour, width: si === 0 ? 3 : 2.25, dash: dashes[si] },
        hovertemplate: `${f.family} · ${s.name}<br>%{x}: A$%{y:.1f}k<extra></extra>`,
      };
    }),
  );
  return chart(
    traces,
    {
      title: title(tokens, "Monthly cloud spend by family and service (A$ thousands)"),
      margin: { l: 52, r: 24, t: 40, b: 40 },
      yaxis: { rangemode: "tozero", ticksuffix: "k" },
      showlegend: true,
      legend: {
        orientation: "v",
        xref: "paper",
        x: 1.02,
        xanchor: "left",
        y: 1,
        yanchor: "top",
        traceorder: "grouped",
        tracegroupgap: 10,
        groupclick: "toggleitem",
      },
    },
    460,
  );
}

/** The sequence diagram, each subsystem box washed with its category's slot. */
export function mermaidSequence(tokens: Tokens, mode: Mode, categories: string[]): string {
  const slots = categorySlots(categories);
  const series = tokens.canvas.plotly[mode].series;
  return sequenceSource((category, alpha = 0.16) => {
    const c = categoryColour(series, slots, category);
    if (!c) return "transparent";
    const [r, g, b] = hexRgb(c);
    return `rgba(${r},${g},${b},${alpha})`;
  });
}
