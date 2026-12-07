export const ZOOM_DEEPEST = 40; // furthest in, as a multiple of the fitted view
export const ZOOM_WIDEST = 0.5; // furthest out in the modal, as a multiple of fit
export const ZOOM_STEP = 1.25; // one button press or key press
export const ZOOM_WHEEL = 0.0015; // wheel sensitivity: factor = exp(-deltaY * this)

export interface ViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Zoom a viewBox about a point given in viewBox units. `factor` > 1 zooms in.
 * The point stays where it is on screen. Depth is clamped relative to `base`
 * (the fitted viewBox): no deeper than ZOOM_DEEPEST, no wider than `widest`.
 */
export function zoomViewBox(
  vb: ViewBox,
  px: number,
  py: number,
  factor: number,
  base: ViewBox,
  widest: number = ZOOM_WIDEST,
): ViewBox {
  const minW = base.w / ZOOM_DEEPEST;
  const maxW = base.w / (widest || ZOOM_WIDEST);
  const w = Math.min(maxW, Math.max(minW, vb.w / factor));
  const f = vb.w / w;
  return { x: px - (px - vb.x) / f, y: py - (py - vb.y) / f, w, h: vb.h / f };
}

/** Parse a viewBox attribute, or null when it is missing or degenerate. */
export function parseViewBox(value: string | null): ViewBox | null {
  if (!value) return null;
  const n = value
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  const [x, y, w, h] = n;
  if (n.length !== 4 || x === undefined || y === undefined || w === undefined || h === undefined) return null;
  return w > 0 && h > 0 ? { x, y, w, h } : null;
}

export const formatViewBox = (vb: ViewBox): string => [vb.x, vb.y, vb.w, vb.h].join(" ");

/** Wheel delta to zoom factor. */
export const wheelFactor = (deltaY: number): number => Math.exp(-deltaY * ZOOM_WHEEL);
