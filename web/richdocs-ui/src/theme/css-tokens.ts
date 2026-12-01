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
  // Ten categorical slots when the profile expanded them, else shadcn's five.
  const slots = Array.from({ length: 10 }, (_, i) => raw(`categorical-${String(i + 1).padStart(2, "0")}`));
  const series = slots.every(Boolean)
    ? slots.map(hexOf)
    : Array.from({ length: 5 }, (_, i) => colour(`chart-${i + 1}`));
  const selected = colour("secondary", muted);
  const plotly = { paper: background, plot: card, font: foreground, grid: border, series };
  const cytoscape = {
    nodeFill: selected,
    nodeBorder: primary,
    nodeLabel: foreground,
    edge: mutedForeground,
    edgeLabel: mutedForeground,
    edgeLabelBg: background,
    compoundBg: muted,
    compoundBorder: border,
    selected: colour("ring", primary),
  };
  // Mermaid's base theme, keyed off the same roles as the chrome.
  const mermaid = {
    background: card,
    primaryColor: selected,
    primaryTextColor: foreground,
    primaryBorderColor: primary,
    secondaryColor: muted,
    secondaryTextColor: foreground,
    secondaryBorderColor: border,
    tertiaryColor: card,
    tertiaryTextColor: foreground,
    tertiaryBorderColor: border,
    lineColor: mutedForeground,
    textColor: foreground,
    mainBkg: selected,
    nodeBorder: primary,
    clusterBkg: muted,
    clusterBorder: border,
    edgeLabelBackground: card,
    titleColor: foreground,
  };
  const fonts = {
    sans: raw("font-sans") || "system-ui, sans-serif",
    mono: raw("font-mono") || "ui-monospace, monospace",
    heading: raw("font-heading") || undefined,
  };
  return {
    fonts: { sans: fonts.sans, mono: fonts.mono, ...(fonts.heading ? { heading: fonts.heading } : {}) },
    themes: { light: theme, dark: theme },
    canvas: {
      plotly: { light: plotly, dark: plotly },
      cytoscape: { light: cytoscape, dark: cytoscape },
      mermaid: { light: mermaid, dark: mermaid },
    },
  };
}
