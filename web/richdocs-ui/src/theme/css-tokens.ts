// Prototype (design-profiles DT-SEED-2): the brandpack read back from CSS.
//
// A theme.css built from a seed.css is the only theme input; no
// design-tokens.json exists. Chrome reads the shadcn variables directly. The
// canvases cannot, so this reads the page's computed variables for the current
// mode and assembles the same Tokens shape the JSON path fetches, so every
// existing canvas mapping (canvas.ts) runs unchanged.

import type { Tokens } from "./canvas";
import type { ModeTokens } from "./tokens";

/** One 1x1 canvas converts any CSS colour (oklch, var-resolved, named) to hex. */
let probe: CanvasRenderingContext2D | null = null;

/** Any CSS colour as #rrggbb, or #rrggbbaa when translucent. */
export function hexOf(colour: string): string {
  probe ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", {
    willReadFrequently: true,
  });
  if (!probe) throw new Error("richdocs: no 2D canvas to resolve CSS colours");
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#000";
  probe.fillStyle = colour;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
  const hex = (n: number) => n.toString(16).padStart(2, "0");
  return `#${hex(r)}${hex(g)}${hex(b)}${a < 255 ? hex(a) : ""}`;
}

/** Read the page's variables; a missing required one is a broken theme, so it throws. */
function reader(root: Element) {
  const style = getComputedStyle(root);
  const raw = (name: string) => style.getPropertyValue(`--${name}`).trim();
  const colour = (name: string, fallback?: string): string => {
    const value = raw(name);
    if (value) return hexOf(value);
    if (fallback !== undefined) return fallback;
    throw new Error(`richdocs: theme.css sets no --${name}`);
  };
  return { raw, colour };
}

/** The current mode's tokens, from CSS, under both modes: the page shows one at a time. */
export function tokensFromCss(root: Element = document.documentElement): Tokens {
  const { raw, colour } = reader(root);
  const background = colour("background"),
    foreground = colour("foreground"),
    card = colour("card"),
    muted = colour("muted", card),
    mutedForeground = colour("muted-foreground"),
    primary = colour("primary"),
    border = colour("border");
  const theme: ModeTokens = {
    background,
    foreground,
    card,
    muted,
    mutedForeground,
    primary,
    primaryForeground: colour("primary-foreground"),
    link: colour("link", primary),
    border,
    radius: raw("radius") || "8px",
    pill: raw("pill") || "999px",
  };
  const fonts = {
    sans: raw("font-sans") || "system-ui, sans-serif",
    mono: raw("font-mono") || "ui-monospace, monospace",
    heading: raw("font-heading") || undefined,
  };
  const canvas = raw("plotly-paper_bgcolor") ? profileCanvas(root, colour) : shadcnCanvas(theme, colour);
  const warning = raw("status-warning");
  return {
    fonts: { sans: fonts.sans, mono: fonts.mono, ...(fonts.heading ? { heading: fonts.heading } : {}) },
    themes: { light: theme, dark: theme },
    canvas: {
      plotly: { light: canvas.plotly, dark: canvas.plotly },
      cytoscape: { light: canvas.cytoscape, dark: canvas.cytoscape },
      mermaid: { light: canvas.mermaid, dark: canvas.mermaid },
      ...(canvas.deckgl ? { deckgl: { light: canvas.deckgl, dark: canvas.deckgl } } : {}),
    },
    ...(warning ? { status: { light: { colours: { warning: hexOf(warning) } }, dark: { colours: { warning: hexOf(warning) } } } } : {}),
  };
}

type Colour = (name: string, fallback?: string) => string;

/** A numbered ramp: --plotly-colorway-1, -2, ... until one is missing. */
function ramp(root: Element, prefix: string): string[] {
  const style = getComputedStyle(root);
  const out: string[] = [];
  for (let i = 1; ; i++) {
    const value = style.getPropertyValue(`--${prefix}-${i}`).trim();
    if (!value) return out;
    out.push(hexOf(value));
  }
}

/** Every --mermaid-* variable, as Mermaid's themeVariables. */
function mermaidVariables(root: Element): Record<string, string> {
  const style = getComputedStyle(root);
  const out: Record<string, string> = {};
  for (const name of Array.from(style)) {
    if (name.startsWith("--mermaid-")) out[name.slice("--mermaid-".length)] = hexOf(style.getPropertyValue(name).trim());
  }
  if (!Object.keys(out).length) throw new Error("richdocs: theme.css has --plotly-* surfaces but no --mermaid-* ones");
  return out;
}

/** A design profile's curated canvas surfaces, exported to CSS by seed_css.mjs:
 *  the same keys md2html's brandpack_from_profile maps from design-tokens.json. */
function profileCanvas(root: Element, colour: Colour) {
  const diverging = (good: string, label: string) => ({
    good: ramp(root, `plotly-diverging-${good}`),
    zero: colour("plotly-diverging-zero"),
    bad: ramp(root, "plotly-diverging-negative"),
    label,
  });
  return {
    plotly: {
      paper: colour("plotly-paper_bgcolor"),
      plot: colour("plotly-plot_bgcolor"),
      font: colour("plotly-font_color"),
      grid: colour("plotly-gridcolor"),
      series: ramp(root, "plotly-colorway"),
      muted: ramp(root, "plotly-muted"),
      sequential: ramp(root, "plotly-sequential"),
      diverging: diverging("positive", "brand ↔ danger"),
      divergingAlt: diverging("alt-positive", "success ↔ danger"),
    },
    cytoscape: {
      nodeFill: colour("cytoscape-node-background-color"),
      nodeBorder: colour("cytoscape-node-border-color"),
      nodeLabel: colour("cytoscape-node-color"),
      nodeFillAlt: colour("cytoscape-node-alt-background-color"),
      edge: colour("cytoscape-edge-line-color"),
      edgeLabel: colour("cytoscape-edge-color"),
      edgeLabelBg: colour("cytoscape-edge-text-background-color"),
      compoundBg: colour("cytoscape-compound-background-color"),
      compoundBorder: colour("cytoscape-compound-border-color"),
      selected: colour("cytoscape-selected-border-color"),
      shape: "round-rectangle" as const,
      roundness: 8,
    },
    deckgl: {
      background: colour("deckgl-background"),
      ink: colour("deckgl-ink"),
      text: colour("deckgl-text"),
      warn: colour("deckgl-warn"),
    },
    mermaid: mermaidVariables(root),
  };
}

/** Any other shadcn theme: canvases take the nearest chrome roles. */
function shadcnCanvas(theme: ModeTokens, colour: Colour) {
  const slots = Array.from({ length: 5 }, (_, i) => colour(`chart-${i + 1}`));
  const selected = colour("secondary", theme.muted);
  return {
    plotly: { paper: theme.background, plot: theme.card, font: theme.foreground, grid: theme.border, series: slots },
    cytoscape: {
      nodeFill: selected,
      nodeBorder: theme.primary,
      nodeLabel: theme.foreground,
      edge: theme.mutedForeground,
      edgeLabel: theme.mutedForeground,
      edgeLabelBg: theme.background,
      compoundBg: theme.muted ?? theme.card,
      compoundBorder: theme.border,
      selected: colour("ring", theme.primary),
    },
    deckgl: undefined,
    mermaid: {
      background: theme.card,
      primaryColor: selected,
      primaryTextColor: theme.foreground,
      primaryBorderColor: theme.primary,
      lineColor: theme.mutedForeground,
      textColor: theme.foreground,
      mainBkg: selected,
      nodeBorder: theme.primary,
      clusterBkg: theme.muted ?? theme.card,
      clusterBorder: theme.border,
      edgeLabelBackground: theme.card,
    },
  };
}
