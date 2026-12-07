// The page's theme.css read back for the canvases (richdocs RD-010).
//
// A theme.css built by design-profiles is the only theme input. Chrome reads its
// shadcn variables directly. The canvases cannot, so this reads the page's
// computed variables for the current mode, its `--<surface>-*` canvas variables
// included, and assembles the Tokens shape every canvas mapping (canvas.ts) takes.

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
  // A 1x1 read always holds four channels; the defaults only satisfy the type.
  const [r = 0, g = 0, b = 0, a = 255] = probe.getImageData(0, 0, 1, 1).data;
  const hex = (n: number) => n.toString(16).padStart(2, "0");
  return `#${hex(r)}${hex(g)}${hex(b)}${a < 255 ? hex(a) : ""}`;
}

/** A value CSS can paint: hex, or a colour function. */
const COLOUR = /^(#[\da-f]{3,8}|(rgba?|hsla?|oklch|oklab|lab|lch|color)\(.*\))$/i;

type Colour = (name: string, fallback?: string) => string;

/** Read the page's variables; a missing required one is a broken theme, so it throws. */
function reader(root: Element) {
  const style = getComputedStyle(root);
  const raw = (name: string) => style.getPropertyValue(`--${name}`).trim();
  const colour: Colour = (name, fallback) => {
    const value = raw(name);
    if (value) return hexOf(value);
    if (fallback !== undefined) return fallback;
    throw new Error(`richdocs: theme.css sets no --${name}`);
  };
  /** A numbered ramp, --x-1 or --x-01 onward, until one is missing. */
  const ramp = (prefix: string): string[] => {
    const out: string[] = [];
    for (let i = 1; ; i++) {
      const value = raw(`${prefix}-${i}`) || raw(`${prefix}-${String(i).padStart(2, "0")}`);
      if (!value) return out;
      out.push(hexOf(value));
    }
  };
  return { style, raw, colour, ramp };
}

type Reader = ReturnType<typeof reader>;

/** The current mode's tokens, from CSS, under both modes: the page shows one at a time. */
export function tokensFromCss(root: Element = document.documentElement): Tokens {
  const r = reader(root);
  const { raw, colour } = r;
  const card = colour("card");
  const primary = colour("primary");
  const theme: ModeTokens = {
    background: colour("background"),
    foreground: colour("foreground"),
    card,
    muted: colour("muted", card),
    mutedForeground: colour("muted-foreground"),
    primary,
    primaryForeground: colour("primary-foreground"),
    link: colour("link", primary),
    border: colour("border"),
    radius: raw("radius") || "8px",
    pill: raw("pill") || "999px",
  };
  const heading = raw("font-heading");
  const canvas = raw("plotly-paper_bgcolor") ? profileCanvas(r) : shadcnCanvas(theme, colour);
  const both = <T>(value: T) => ({ light: value, dark: value });
  return {
    fonts: {
      sans: raw("font-sans") || "system-ui, sans-serif",
      mono: raw("font-mono") || "ui-monospace, monospace",
      ...(heading ? { heading } : {}),
    },
    themes: both(theme),
    canvas: {
      plotly: both(canvas.plotly),
      cytoscape: both(canvas.cytoscape),
      mermaid: both(canvas.mermaid),
      ...(canvas.deckgl ? { deckgl: both(canvas.deckgl) } : {}),
    },
    status: both(status(r)),
  };
}

/** Status text colours (design-profiles DT-013); the glyph tells serious from critical. */
function status({ raw, colour }: Reader) {
  if (!raw("status-warning")) return {};
  const danger = colour("destructive");
  return {
    colours: { good: colour("status-good"), warning: colour("status-warning"), serious: danger, critical: danger },
    labels: { good: "Good", warning: "Warning", serious: "Serious", critical: "Critical" },
  };
}

/** Mermaid keys that are configuration, not themeVariables. */
const MERMAID_CONFIG = new Set(["theme", "look", "layout"]);

/**
 * Every `--mermaid-*` variable as Mermaid's themeVariables, reshaped as the
 * mermaidjs-diagrams reader does: a hyphen marks nesting, `true`/`false` are
 * booleans, an `...Array` key is a list, and colours become hex (Mermaid takes
 * hex only).
 */
function mermaidVariables({ style }: Reader): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const typed = (key: string, value: string): unknown => {
    if (value === "true" || value === "false") return value === "true";
    if (key.endsWith("Array")) return value.split(",").map((s) => (COLOUR.test(s.trim()) ? hexOf(s.trim()) : s.trim()));
    if (key.endsWith("Palette") && value.includes(","))
      return value
        .split(",")
        .map((s) => hexOf(s.trim()))
        .join(",");
    return COLOUR.test(value) ? hexOf(value) : value;
  };
  for (const name of Array.from(style)) {
    if (!name.startsWith("--mermaid-")) continue;
    const key = name.slice("--mermaid-".length);
    if (MERMAID_CONFIG.has(key)) continue;
    const path = key.split("-");
    const leaf = path.pop() ?? key;
    let node = out;
    for (const part of path) {
      node[part] ??= {};
      node = node[part] as Record<string, unknown>;
    }
    node[leaf] = typed(key, style.getPropertyValue(name).trim());
  }
  if (!Object.keys(out).length) throw new Error("richdocs: theme.css has --plotly-* surfaces but no --mermaid-* ones");
  return out;
}

/** A design profile's canvas surfaces (design-profiles DT-017), as theme.css writes them. */
function profileCanvas(r: Reader) {
  const { colour, ramp } = r;
  const diverging = (good: string, label: string) => ({
    good: ramp(`plotly-diverging-${good}`),
    zero: colour("plotly-diverging-zero"),
    bad: ramp("plotly-diverging-negative"),
    label,
  });
  return {
    plotly: {
      paper: colour("plotly-paper_bgcolor"),
      plot: colour("plotly-plot_bgcolor"),
      font: colour("plotly-font_color"),
      grid: colour("plotly-gridcolor"),
      series: ramp("plotly-colorway"),
      muted: ramp("plotly-muted"),
      sequential: ramp("plotly-sequential"),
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
    mermaid: mermaidVariables(r),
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
    } as Record<string, unknown>,
  };
}
