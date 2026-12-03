// Colour maths for the deck.gl renderer: sRGB, OKLab and OKLCH, the sRGB gamut
// ceiling, and the projections that turn a colour into a 3D position.
//
// OKLab is perceptual: L is lightness (0 black, 1 white) and the a/b plane holds
// hue and colourfulness. OKLCH is the same space in cylindrical form, so a
// categorical palette at constant L and varying H is a flat ring.

export type Rgb = readonly [number, number, number];
export type Vec3 = [number, number, number];
export type Rgba255 = [number, number, number, number];

export interface Oklch {
  L: number;
  C: number;
  H: number;
}

export type ColourSpace = 'rgb' | 'oklab' | 'oklch';

/** C of about 0.37 (the sRGB maximum) maps to a radius of 0.5. */
export const CHROMA_SCALE = 1.35;

/** Chroma within this distance of a limit counts as reaching it. */
export const CHROMA_EPSILON = 0.004;

const srgbToLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const linearToSrgb = (c: number): number =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;

/** `#rgb` or `#rrggbb` to channels in 0..1; anything else throws. */
export function hexToRgb(hex: string): Rgb {
  let h = hex.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.replace(/./g, (c) => c + c);
  if (!/^[0-9a-f]{6}$/i.test(h)) throw new Error(`Not a hex colour: ${hex}`);
  return [
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255,
  ];
}

export function rgbToHex(rgb: Rgb): string {
  return `#${rgb
    .map((v) =>
      Math.round(Math.min(1, Math.max(0, v)) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

export function rgbToOklab(rgb: Rgb): Vec3 {
  const r = srgbToLinear(rgb[0]);
  const g = srgbToLinear(rgb[1]);
  const b = srgbToLinear(rgb[2]);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function rgbToOklch(rgb: Rgb): Oklch {
  const [L, a, b] = rgbToOklab(rgb);
  const H = (Math.atan2(b, a) * 180) / Math.PI;
  return { L, C: Math.hypot(a, b), H: H < 0 ? H + 360 : H };
}

/** OKLCH to sRGB, clamped, with whether the colour exists in sRGB at all. */
export function oklchToRgb(L: number, C: number, H: number): { rgb: Rgb; inGamut: boolean } {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const raw = [
    linearToSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ] as const;
  const eps = 0.0001;
  const inGamut = raw.every((v) => v >= -eps && v <= 1 + eps);
  const clamp = (v: number): number => Math.min(1, Math.max(0, v));
  return { rgb: [clamp(raw[0]), clamp(raw[1]), clamp(raw[2])], inGamut };
}

/** The largest chroma at (L, H) that stays inside sRGB, by binary search. */
export function maxChroma(L: number, H: number): number {
  let lo = 0;
  let hi = 0.4;
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (oklchToRgb(L, mid, H).inGamut) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** A point at chroma C and hue H on the slab at lightness L. */
export function ringPoint(L: number, C: number, H: number): Vec3 {
  const h = (H * Math.PI) / 180;
  return [Math.cos(h) * C * CHROMA_SCALE, L - 0.5, Math.sin(h) * C * CHROMA_SCALE];
}

// Every space maps into a cube of roughly [-0.5, 0.5], so one camera fits all.
const SPACES: Record<ColourSpace, (rgb: Rgb) => Vec3> = {
  rgb: (rgb) => [rgb[0] - 0.5, rgb[1] - 0.5, rgb[2] - 0.5],
  oklab: (rgb) => {
    const [L, a, b] = rgbToOklab(rgb);
    return [a * CHROMA_SCALE, L - 0.5, b * CHROMA_SCALE];
  },
  oklch: (rgb) => {
    const c = rgbToOklch(rgb);
    return ringPoint(c.L, c.C, c.H);
  },
};

export function isColourSpace(value: unknown): value is ColourSpace {
  return value === 'rgb' || value === 'oklab' || value === 'oklch';
}

export function project(space: ColourSpace, hex: string): Vec3 {
  return SPACES[space](hexToRgb(hex));
}

export function rgba255(hex: string, alpha = 255): Rgba255 {
  const [r, g, b] = hexToRgb(hex);
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255), alpha];
}

/** Blend two hex colours; `t` is the share of `b`. */
export function mixHex(a: string, b: string, t: number): string {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return rgbToHex([x[0] * (1 - t) + y[0] * t, x[1] * (1 - t) + y[1] * t, x[2] * (1 - t) + y[2] * t]);
}

/** WCAG relative luminance of a hex colour. */
export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export interface Segment<C> {
  source: Vec3;
  target: Vec3;
  color: C;
}

function ring<C>(L: number, chromaAt: (deg: number) => number, color: C): Segment<C>[] {
  const lines: Segment<C>[] = [];
  let prev: Vec3 | null = null;
  for (let deg = 0; deg <= 360; deg += 4) {
    const pt = ringPoint(L, chromaAt(deg), deg);
    if (prev) lines.push({ source: prev, target: pt, color });
    prev = pt;
  }
  return lines;
}

/** The grey pole plus one sRGB gamut ring per lightness; RGB has no frame. */
export function frameLines<C>(space: ColourSpace, lightnesses: readonly number[], ink: C): Segment<C>[] {
  if (space === 'rgb') return [];
  const lines: Segment<C>[] = [{ source: [0, -0.5, 0], target: [0, 0.5, 0], color: ink }];
  for (const L of lightnesses) lines.push(...ring(L, (deg) => maxChroma(L, deg), ink));
  return lines;
}

/** The chroma a palette asked for, drawn as the true circle it is. */
export function targetRing<C>(L: number, targetChroma: number, color: C): Segment<C>[] {
  return ring(L, () => targetChroma, color);
}

/** A spoke from where each clipped swatch landed out to the chroma it asked for. */
export function clipSpokes<C>(hexes: readonly string[], targetChroma: number, color: C): Segment<C>[] {
  const spokes: Segment<C>[] = [];
  for (const hex of hexes) {
    const c = rgbToOklch(hexToRgb(hex));
    if (maxChroma(c.L, c.H) >= targetChroma - CHROMA_EPSILON) continue;
    spokes.push({ source: ringPoint(c.L, c.C, c.H), target: ringPoint(c.L, targetChroma, c.H), color });
  }
  return spokes;
}
