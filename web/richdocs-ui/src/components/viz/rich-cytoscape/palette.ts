// Graph colours and the single categorical palette. Pure, so it runs in Node.

/** The theme fields a graph reads; viz/rich-canvas's CanvasTheme satisfies it. */
export interface GraphTheme {
  readonly mode: "light" | "dark";
  readonly fontSans: string;
  readonly plot: string;
  readonly text: string;
  readonly grid: string;
  readonly ink: string;
  /** The single categorical palette, in slot order. */
  readonly series: readonly string[];
}

export interface GraphPalette {
  nodeFill: string;
  nodeBorder: string;
  nodeLabel: string;
  /** Fill for nodes with `data.variant: "alt"`. */
  nodeFillAlt: string;
  edge: string;
  edgeLabel: string;
  edgeLabelBg: string;
  compoundBg: string;
  compoundBorder: string;
  selected: string;
  /** The surface that category tints blend toward. */
  canvas: string;
  shape: "round-rectangle" | "rectangle" | "ellipse" | "round-tag" | "barrel";
  roundness: number;
}

const channels = (hex: string): [number, number, number] => {
  let h = hex.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.replace(/./g, (c) => c + c);
  if (!/^[0-9a-f]{6}$/i.test(h)) throw new Error(`Not a hex colour: ${hex}`);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
};

/** Blend two hex colours; `t` is the share of `b`. */
export function mixHex(a: string, b: string, t: number): string {
  const x = channels(a);
  const y = channels(b);
  const blend = (v: number, w: number) =>
    Math.round(v * (1 - t) + w * t)
      .toString(16)
      .padStart(2, "0");
  return `#${blend(x[0], y[0])}${blend(x[1], y[1])}${blend(x[2], y[2])}`;
}

/**
 * Colours derived from the theme alone. Fills are tints toward the canvas, so
 * labels in the theme text colour keep their contrast in both modes.
 */
export function graphPaletteFrom(theme: GraphTheme): GraphPalette {
  const accent = theme.series[0] ?? theme.ink;
  return {
    nodeFill: mixHex(accent, theme.plot, 0.85),
    nodeBorder: accent,
    nodeLabel: theme.text,
    nodeFillAlt: mixHex(theme.ink, theme.plot, 0.85),
    edge: theme.ink,
    edgeLabel: theme.text,
    edgeLabelBg: theme.plot,
    compoundBg: mixHex(theme.text, theme.plot, 0.94),
    compoundBorder: theme.grid,
    selected: accent,
    canvas: theme.plot,
    shape: "round-rectangle",
    roundness: 6,
  };
}

export type CategorySlots = ReadonlyMap<string, number>;

/** Category name to palette slot, in the given order; repeats keep their first slot. */
export function categorySlots(names: readonly string[]): CategorySlots {
  const slots = new Map<string, number>();
  for (const name of names) if (name && !slots.has(name)) slots.set(name, slots.size);
  return slots;
}

/**
 * The colour of a category, or null past the end of the palette. Slots never
 * cycle: two categories sharing a hue would claim to be one.
 */
export function categoryColour(series: readonly string[], slots: CategorySlots, name: string): string | null {
  const slot = slots.get(name);
  return slot === undefined ? null : (series[slot] ?? null);
}
