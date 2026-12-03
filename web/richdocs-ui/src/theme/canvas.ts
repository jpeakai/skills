// The canvas half of a theme (richdocs ADR-004): canvases cannot read CSS
// variables, so the viewer and the showcase hand each renderer its colours from
// the theme.css values css-tokens.ts reads back. Both pages map them here.

import type { CanvasTheme } from "@/components/viz/rich-canvas/rich-canvas";
import type { DeckPalette } from "@/components/viz/rich-canvas/deckgl";
import { graphPaletteFrom, type GraphPalette } from "@/components/viz/rich-cytoscape/rich-cytoscape";
import type { Brandpack, Mode } from "./tokens";

// Only the five cytoscape keys are required; the rest refine older packs.
export type CytoscapeTokens = {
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
export type DeckTokens = { background?: string; ink?: string; text?: string; warn?: string };

/** One diverging scale: three steps each side of a neutral zero. */
export type Diverging = { label?: string; good: string[]; zero: string; bad: string[] };

export type PlotlyTokens = {
  paper: string;
  plot: string;
  font: string;
  grid: string;
  series: string[];
  muted?: string[];
  sequential?: string[];
  diverging?: Diverging;
  divergingAlt?: Diverging;
};

export type Canvas = {
  plotly: Record<Mode, PlotlyTokens>;
  mermaid?: Record<Mode, Record<string, unknown>>;
  cytoscape?: Partial<Record<Mode, CytoscapeTokens>>;
  deckgl?: Partial<Record<Mode, DeckTokens>>;
};

export type StatusKey = "good" | "warning" | "serious" | "critical";
export type Status = {
  colours?: Partial<Record<StatusKey, string>>;
  labels?: Partial<Record<StatusKey, string>>;
};

export type Tokens = Brandpack & {
  canvas: Canvas;
  defaultTheme?: Mode;
  status?: Partial<Record<Mode, Status>>;
};

/** The rich-canvas theme for a mode, from the theme's canvas variables. */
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
