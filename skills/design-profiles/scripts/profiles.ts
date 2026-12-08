/* design-profiles curation and CLI.
 *
 * Curation reads one parsed seed.css and holds its full model of every role and
 * surface in memory for one build (DT-002). Role keys are the theme.css variable
 * names (DT-007). A stated value is kept verbatim, and every value derived after
 * it derives from it (DT-005). seed_css.ts parses the seed and writes theme.css.
 */
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import * as resolver from "./profile_resolver.ts";

export type Mode = "light" | "dark";
export type LCH = [number, number, number];
export const MODES: Mode[] = ["light", "dark"];
export const STEP = 0.005;
export const GOLDEN_ANGLE = 360 / ((1 + Math.sqrt(5)) / 2) ** 2;
export const ROOTS = 10;
/** GitHub's light and dark pages: every Markdown fence may meet them (DT-028). */
export const FENCE_PAGES = ["#ffffff", "#0d1117"];
/** WCAG AA for text, and for lines and other non-text graphics. */
export const TEXT_AA = 4.5;
export const LINE_AA = 3;
/** The least contrast a fence border keeps from its own fill (DT-028). */
export const FENCE_BORDER = 1.5;
/** One OKLCH lightness step when lifting a fence fill (DT-028). */
export const FENCE_LIFT = 0.01;
export const SYSTEM_SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
export const SYSTEM_MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
export const SCRIPTS_DIR = dirname(fileURLToPath(import.meta.url));
export const EXAMPLES_DIR = resolve(SCRIPTS_DIR, "../resources/examples");

/** Shade ratios measured from the reference ramp (DT-015): lightness, chroma, hue offset. */
export const SHADE_RATIOS: LCH[] = [
  [1, 1, 0],
  [0.704 / 0.855, 0.14 / 0.138, 1.432],
  [0.6 / 0.855, 0.118 / 0.138, 3.633],
  [0.511 / 0.855, 0.096 / 0.138, 5.32],
  [0.437 / 0.855, 0.078 / 0.138, 7.145],
];

/** The reasonable defaults, each citing the record that derives it. */
export const DEFAULTS = {
  "reference.light": [0.97, "DT-010"],
  "reference.dark": [0.15, "DT-010"],
  "separation.card": [1.1, "DT-010 (shadcn/ui neutral card on its page)"],
  "separation.muted.dark": [1.3, "DT-010 (shadcn/ui neutral, dark muted)"],
  "separation.muted.light": [1.1, "DT-010 (shadcn/ui neutral, light muted)"],
  "offset.foreground": [0.9, "DT-010"],
  "offset.muted-foreground": [0.65, "DT-010"],
  "target.faint-foreground": [4.5, "DT-010 (WCAG 2.2 SC 1.4.3)"],
  "alpha.border": [0.14, "DT-011"],
  "offset.border-strong": [0.35, "DT-011 (search start)"],
  "target.graphic": [3, "DT-011, DT-012 (WCAG 2.2 SC 1.4.11)"],
  "target.primary-foreground": [7, "DT-012 (WCAG 2.2 SC 1.4.6)"],
  "target.link": [4.5, "DT-012 (WCAG 2.2 SC 1.4.3)"],
  "alpha.primary-subtle": [0.16, "DT-012"],
  "ratio.secondary-chroma": [0.444, "DT-012 (Material 3 chroma 16/36)"],
  // The ratios Material 3's secondaryContainer step (0.07) gives on the default page.
  "separation.selected.dark": [1.14, "DT-012 (Material 3 secondaryContainer)"],
  "separation.selected.light": [1.24, "DT-012 (Material 3 secondaryContainer)"],
  // Hover stays one step past selected, so a hovered item never looks selected.
  "separation.accent.dark": [1.31, "DT-012 (hover, one step past selected)"],
  "separation.accent.light": [1.45, "DT-012 (hover, one step past selected)"],
  "hue.destructive": [25, "DT-013"],
  "hue.status-warning": [75, "DT-013"],
  "hue.status-good": [148, "DT-013"],
  "chroma.status": [0.18, "DT-013"],
  "target.status": [4.5, "DT-013 (WCAG 2.2 SC 1.4.3)"],
  "start.status": [0.6, "DT-013 (search start, between the modes' AA thresholds)"],
  "diverging.light.near": [0.88, "DT-026"],
  "diverging.light.far": [0.42, "DT-026"],
  "diverging.dark.near": [0.3, "DT-026"],
  "diverging.dark.far": [0.82, "DT-026"],
  "walk.angle": [GOLDEN_ANGLE, "DT-014"],
  "walk.roots": [ROOTS, "DT-014"],
  "shade.ratios": ["teal 300 to 800", "DT-015"],
  radius: ["12px", "DT-004"],
  pill: ["999px", "DT-004"],
  "font-heading": [SYSTEM_SANS, "DT-004"],
  "font-sans": [SYSTEM_SANS, "DT-004"],
  "font-mono": [SYSTEM_MONO, "DT-004"],
  "default-mode": ["light", "DT-004"],
  "mermaid-theme": ["base", "DT-023"],
  "mermaid-look": ["neo", "DT-018 (Mermaid 12's default look)"],
  "mermaid-layout": ["elk", "DT-018 (Mermaid 12's default layout)"],
} as const satisfies Record<string, readonly [number | string, string]>;
export type DefaultKey = keyof typeof DEFAULTS;

/** Seed parameters beside the statable variables (DT-003, DT-004). */
export const PARAMETERS = ["default-mode", "font-heading", "font-sans", "font-mono", "radius", "pill", "brand-hue"];

/** shadcn/ui's theme-variable contract, in shadcn's own order (DT-007). */
export const SHADCN = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "destructive-foreground",
  "border",
  "input",
  "ring",
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
  "sidebar",
  "sidebar-foreground",
  "sidebar-primary",
  "sidebar-primary-foreground",
  "sidebar-accent",
  "sidebar-accent-foreground",
  "sidebar-border",
  "sidebar-ring",
];
/** Roles shadcn lacks, named in its grammar (DT-007). */
export const EXTENSIONS = ["link", "faint-foreground", "primary-subtle", "primary-border", "border-strong", "selected"];
export const STATUS = ["status-warning", "status-good"];
export const LAYOUT = ["radius", "pill", "font-heading", "font-sans", "font-mono", "default-mode"];
export const SURFACES = ["plotly", "cytoscape", "deckgl", "drawio", "mermaid"];
/** Canvas variables that are not colours: Mermaid's config keys and settings. */
const NON_COLOUR =
  /^(?:radius|pill|font-.+|default-mode|mermaid-(?:theme|look|layout|fontFamily|useGradient|darkMode|dropShadow|nodeShadow|xyChart-plotColorPalette|groupTint-\d+))$/;
export const is_colour_role = (name: string) => !NON_COLOUR.test(name);
export const pad = (n: number) => String(n).padStart(2, "0");

// ── Colour maths (DT-009) ────────────────────────────────────────────────

export function round(value: number, places = 0): number {
  const factor = 10 ** places;
  const scaled = value * factor;
  const floor = Math.floor(scaled);
  // Round half to even when a channel or alpha lands exactly halfway.
  return (scaled - floor === 0.5 ? floor + (floor % 2) : Math.round(scaled)) / factor;
}
export const mod360 = (value: number) => (value < 0 ? ((value % 360) + 360) % 360 : value % 360);
const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const byte = (value: number) => round(value).toString(16).padStart(2, "0");
/** A 3x3 matrix, one row per output channel. */
export type Mat3 = [LCH, LCH, LCH];
const map3 = ([a, b, c]: LCH, fn: (value: number) => number): LCH => [fn(a), fn(b), fn(c)];
const mul = ([r0, r1, r2]: Mat3, [x, y, z]: LCH): LCH => {
  const dot = ([a, b, c]: LCH) => a * x + b * y + c * z;
  return [dot(r0), dot(r1), dot(r2)];
};
export const to_lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const to_srgb = (c: number) => (clamp(c) <= 0.0031308 ? clamp(c) * 12.92 : 1.055 * clamp(c) ** (1 / 2.4) - 0.055);
export function lin_rgb([L, C, h]: LCH): LCH {
  const rad = (h * Math.PI) / 180;
  const lms = mul(
    [
      [1, 0.3963377774, 0.2158037573],
      [1, -0.1055613458, -0.0638541728],
      [1, -0.0894841775, -1.291485548],
    ],
    [L, C * Math.cos(rad), C * Math.sin(rad)],
  );
  return mul(
    [
      [4.0767416621, -3.3077115913, 0.2309699292],
      [-1.2684380046, 2.6097574011, -0.3413193965],
      [-0.0041960863, -0.7034186147, 1.707614701],
    ],
    map3(lms, (x) => x ** 3),
  );
}
export function max_chroma(L: number, h: number): number {
  if (L <= 0 || L >= 1) return 0;
  let lo = 0;
  let hi = 0.4;
  for (let i = 0; i < 26; i++) {
    const mid = (lo + hi) / 2;
    if (lin_rgb([L, mid, h]).every((c) => c >= -1e-4 && c <= 1 + 1e-4)) lo = mid;
    else hi = mid;
  }
  return lo;
}
/** Fit to sRGB by reducing chroma only, holding lightness and hue (DT-009). */
export function fit_srgb([L, C, h]: LCH): LCH {
  let chroma = C;
  if (!lin_rgb([L, C, h]).every((c) => c >= 0 && c <= 1)) {
    let lo = 0;
    let hi = C;
    for (let i = 0; i < 50; i++) {
      const mid = (lo + hi) / 2;
      if (lin_rgb([L, mid, h]).every((c) => c >= 0 && c <= 1)) lo = mid;
      else hi = mid;
    }
    chroma = Math.floor(lo * 1e6) / 1e6;
  }
  return [L, chroma, h];
}
export const hex_of = (lch: LCH) =>
  `#${lin_rgb(lch)
    .map((c) => byte(to_srgb(c) * 255))
    .join("")}`;
export function rgb8(hex: string): [LCH, number] {
  if (!/^#[\da-f]{6}([\da-f]{2})?$/i.test(hex)) throw new Error(`Invalid hex colour: ${hex}`);
  const channel = (i: number) => Number.parseInt(hex.slice(i, i + 2), 16);
  return [[channel(1), channel(3), channel(5)], hex.length === 9 ? Number.parseInt(hex.slice(7), 16) / 255 : 1];
}
const linear = (rgb: LCH): LCH => map3(rgb, (c) => to_lin(c / 255));
export function oklch_of(hex: string): LCH {
  const lin = linear(rgb8(hex)[0]);
  const lms = mul(
    [
      [0.4122214708, 0.5363325363, 0.0514459929],
      [0.2119034982, 0.6806995451, 0.1073969566],
      [0.0883024619, 0.2817188376, 0.6299787005],
    ],
    lin,
  );
  const [L, a, b] = mul(
    [
      [0.2104542553, 0.793617785, -0.0040720468],
      [1.9779984951, -2.428592205, 0.4505937099],
      [0.0259040371, 0.7827717662, -0.808675766],
    ],
    map3(lms, Math.cbrt),
  );
  return [L, Math.hypot(a, b), mod360((Math.atan2(b, a) * 180) / Math.PI)];
}
/** Shortest OKLCH coordinates that round-trip to the same hex. */
export function exact_oklch(hex: string): LCH {
  const exact = oklch_of(hex);
  for (let places = 3; places <= 8; places++) {
    const lch = map3(exact, (x) => round(x, places));
    if (hex_of(lch) === hex.toLowerCase()) return lch;
  }
  throw new Error(`error: ${hex} does not round-trip through OKLCH`);
}
export function composite(fg: string, bg: string): string {
  const [f, alpha] = rgb8(fg);
  const [b] = rgb8(bg.slice(0, 7));
  const mix = (x: number, y: number) => byte(x * alpha + y * (1 - alpha));
  return `#${mix(f[0], b[0])}${mix(f[1], b[1])}${mix(f[2], b[2])}`;
}
/** A CSS brightness() filter: each sRGB channel scaled, capped at full. */
export function brightened(hex: string, amount: number): string {
  return `#${rgb8(hex)[0]
    .map((c) => byte(Math.min(255, c * amount)))
    .join("")}`;
}
export function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = linear(rgb8(hex)[0]);
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const x = lum(a);
  const y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
export const best_text = (fill: string) =>
  contrast(fill, "#000000") >= contrast(fill, "#ffffff") ? "#000000" : "#ffffff";
export const grey = (L: number): LCH => [clamp(L), 0, 0];
const nearest = (anchor: number, step: number) =>
  [...new Set([anchor + step * STEP, anchor - step * STEP])].sort((a, b) => a - b);

export interface Colour {
  hex: string;
  lch: LCH | null;
  /** True when the coordinates are authored or computed in OKLCH, not converted from sRGB. */
  exact?: boolean;
}
const unit = (text: string, scale: number) =>
  text.endsWith("%") ? Number(text.slice(0, -1)) / 100 : Number(text) / scale;
/** A value the caller has already established exists; a missing one is a bug, so it throws. */
export function required<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw new Error(`error: missing ${what}`);
  return value;
}
/** The item at an index the caller has already checked. */
export const at = <T>(list: readonly T[], index: number, what: string): T => required(list[index], what);
const NAMED_COLOURS: Record<string, string> = {
  black: "#000000",
  white: "#ffffff",
  transparent: "#00000000",
};
/** oklch() or rgb() coordinates, already split from any slash alpha. */
function parse_function(text: string, kind: string, parts: string[], alpha: number): Colour {
  const invalid = () => new Error(`error: invalid colour "${text}"`);
  const part = (i: number) => at(parts, i, `coordinate ${i + 1} in "${text}"`);
  if (kind === "oklch") {
    const lch: LCH = [unit(part(0), 1), Number(part(1)), mod360(Number(part(2)))];
    if (!lch.every(Number.isFinite)) throw invalid();
    return { hex: hex_of(lch) + (alpha < 1 ? byte(alpha * 255) : ""), lch, exact: true };
  }
  const rgb = map3([0, 1, 2], (i) => clamp(unit(part(i), 255)) * 255);
  const a = parts.length === 4 ? unit(part(3), 1) : alpha;
  if (!rgb.every(Number.isFinite) || !Number.isFinite(a)) throw invalid();
  const hex = `#${rgb.map(byte).join("")}`;
  return { hex: hex + (a < 1 ? byte(a * 255) : ""), lch: oklch_of(hex), exact: false };
}
/** A colour function such as oklch(L C h / A), or undefined when the text is not one. */
function parse_colour_function(text: string, value: string): Colour | undefined {
  const fn = /^(oklch|rgba?)\(([^()]+)\)$/.exec(value);
  if (!fn) return undefined;
  const [coords = "", alphaText = "1", ...rest] = at(fn, 2, `arguments in "${text}"`)
    .split("/")
    .map((s) => s.trim());
  const parts = coords.split(/[\s,]+/).filter(Boolean);
  const alpha = unit(alphaText, 1);
  if (rest.length || parts.length < 3 || parts.length > 4 || !Number.isFinite(alpha))
    throw new Error(`error: invalid colour "${text}"`);
  return parse_function(text, at(fn, 1, `function name in "${text}"`), parts, alpha);
}
/** Parse a CSS colour literal: hex, oklch(), rgb() or black, white and transparent. */
export function parse_colour(text: string): Colour {
  const value = text.trim().toLowerCase();
  const alias = Object.hasOwn(NAMED_COLOURS, value) ? NAMED_COLOURS[value] : undefined;
  if (alias !== undefined) return parse_colour(alias);
  const short = /^#([\da-f])([\da-f])([\da-f])([\da-f])?$/.exec(value);
  if (short)
    return parse_colour(
      `#${short
        .slice(1)
        .filter(Boolean)
        .map((c) => c + c)
        .join("")}`,
    );
  if (/^#[\da-f]{6}([\da-f]{2})?$/.test(value)) {
    const hex = value.endsWith("ff") && value.length === 9 ? value.slice(0, 7) : value;
    return { hex, lch: oklch_of(hex.slice(0, 7)), exact: false };
  }
  const fn = parse_colour_function(text, value);
  if (fn) return fn;
  throw new Error(`error: "${text}" is not a colour (use #hex, oklch() or rgb())`);
}
/** A CSS length a seed may state for --radius or --pill. */
export function parse_length(value: string): string {
  const text = value.trim();
  if (!/^(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem|em|%)?$/.test(text)) throw new Error(`error: unsupported length "${value}"`);
  return text;
}
/** An rgb() string for deck.gl, alpha to three places. */
export function rgb_text(hex: string): string {
  const [rgb, alpha] = rgb8(hex);
  return `rgb(${rgb.join(" ")} / ${round(round(alpha * 255) / 255, 3)})`;
}

// ── Colour-vision simulation (DT-008: reported, never blocking) ──────────

/** Viénot, Brettel and Mollon (1999) dichromat projections in linear sRGB. */
export const CVD: Record<string, Mat3> = {
  protanopia: [
    [0.11238, 0.88762, 0],
    [0.11238, 0.88762, 0],
    [0.00401, -0.00401, 1],
  ],
  deuteranopia: [
    [0.29275, 0.70725, 0],
    [0.29275, 0.70725, 0],
    [-0.02234, 0.02234, 1],
  ],
  tritanopia: [
    [1, 0.14461, -0.14461],
    [0, 0.85924, 0.14076],
    [0, 0.85924, 0.14076],
  ],
};
/** OKLab distance between two colours as a dichromat sees them. */
export function cvd_distance(a: string, b: string, kind: string): number {
  const matrix = CVD[kind];
  if (!matrix) throw new Error(`error: unknown colour-vision deficiency "${kind}"`);
  const seen = (hex: string): LCH => {
    const lin = map3(mul(matrix, linear(rgb8(hex.slice(0, 7))[0])), clamp);
    const [L, C, h] = oklch_of(`#${lin.map((c) => byte(to_srgb(c) * 255)).join("")}`);
    const rad = (h * Math.PI) / 180;
    return [L, C * Math.cos(rad), C * Math.sin(rad)];
  };
  const [p, q] = [seen(a), seen(b)];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
}

// ── Curation ─────────────────────────────────────────────────────────────

/** The parsed seed.css (seed_css.ts builds it). */
export interface Seed {
  imports: string[];
  root: Record<string, string>;
  dark: Record<string, string>;
  rules: string[];
}
/** One role's value in one mode. */
export interface Value {
  /** The text theme.css writes: verbatim when stated. */
  css: string;
  /** The resolved colour, #rrggbb or #rrggbbaa; absent for layout values. */
  hex?: string;
  /** Full-precision OKLCH coordinates when known (DT-009). */
  lch?: LCH | null;
  /** True when lch is authored or computed in OKLCH; then theme.css writes oklch(). */
  exact?: boolean;
  stated: boolean;
  /** Stated variables this value derives from (DT-008). */
  drivers: Set<string>;
  /** Roles and parameters read to derive it (lineage). */
  inputs: string[];
}
interface Derived {
  hex?: string;
  lch?: LCH | null;
  exact?: boolean;
  css?: string;
}
type Format = "oklch" | "hex" | "rgb";

export interface Check {
  text: string;
  on: string;
  mode: Mode;
  ratio: number;
  target: number;
  verdict: "pass" | "choice" | "defect";
}
export interface Separation {
  mode: Mode;
  kind: string;
  pair: [string, string];
  distance: number;
}
export const GROUNDS = ["muted", "background", "card"];
/** Every text role on every ground or fill it can sit on (DT-008). */
export const TEXT_CHECKS: [string, string[], number][] = [
  ["foreground", GROUNDS, 4.5],
  ["muted-foreground", GROUNDS, 4.5],
  ["faint-foreground", GROUNDS, 4.5],
  ["link", GROUNDS, 4.5],
  ["destructive", ["background"], 4.5],
  ["status-warning", ["background"], 4.5],
  ["status-good", ["background"], 4.5],
  ["primary-foreground", ["primary"], 4.5],
  ["foreground", ["primary-subtle"], 4.5],
  ["secondary-foreground", ["secondary"], 4.5],
  ["accent-foreground", ["accent"], 4.5],
];

export const mode_decls = (seed: Seed, mode: Mode): Record<string, string> =>
  mode === "dark" ? { ...seed.root, ...seed.dark } : { ...seed.root };

export class Curator {
  readonly seed: Seed;
  readonly values: Record<Mode, Map<string, Value>> = {
    light: new Map(),
    dark: new Map(),
  };
  readonly params = new Map<string, { value: string | number; source: string }>();
  accent: Record<Mode, LCH> = { light: [0, 0, 0], dark: [0, 0, 0] };
  private reads: Set<string> | null = null;

  constructor(seed: Seed) {
    this.seed = seed;
  }
  /** A default constant, recorded as an input of the role being derived. */
  d(key: DefaultKey): number {
    this.reads?.add(`param:${key}`);
    return Number(DEFAULTS[key][0]);
  }
  /** The text a seed states for a role in a mode. Only --primary breaks the cascade (DT-003). */
  stated_text(role: string, mode: Mode): string | undefined {
    if (role === "primary") return mode === "dark" ? this.seed.dark.primary : this.seed.root.primary;
    return mode_decls(this.seed, mode)[role];
  }
  get(role: string, mode: Mode): Value {
    const value = this.values[mode].get(role);
    if (!value) throw new Error(`error: --${role} is read before it is derived`);
    this.reads?.add(role);
    return value;
  }
  hex(role: string, mode: Mode): string {
    const value = this.get(role, mode);
    if (value.hex === undefined) throw new Error(`error: --${role} is not a colour`);
    return value.hex;
  }
  /** A colour as a library that cannot composite needs it: alpha flattened onto a ground. */
  flat(role: string, mode: Mode, ground = "background"): string {
    const hex = this.hex(role, mode);
    return hex.length === 9 ? composite(hex, this.hex(ground, mode).slice(0, 7)) : hex;
  }
  lch(role: string, mode: Mode): LCH {
    const value = this.get(role, mode);
    return value.lch ?? oklch_of((value.hex ?? "#000000").slice(0, 7));
  }
  /** Resolve a stated text to its literal value, following var() through roles and the seed. */
  resolve_text(role: string, text: string, mode: Mode, seen: string[] = []): { colour?: Colour; literal: string } {
    const ref = /^var\(\s*--([\w-]+)\s*(?:,\s*([\s\S]+))?\)$/.exec(text.trim());
    if (!ref) {
      if (!is_colour_role(role)) return { literal: text.trim() };
      return { colour: parse_colour(text), literal: text.trim() };
    }
    const name = at(ref, 1, `variable name in "${text}"`);
    if (seen.includes(name)) throw new Error(`error: seed.css var() cycle: ${[...seen, name].join(" -> ")}`);
    const known = this.values[mode].get(name);
    if (known && name !== role) {
      this.reads?.add(name);
      return {
        literal: known.css,
        colour: known.hex === undefined ? undefined : { hex: known.hex, lch: known.lch ?? null, exact: known.exact },
      };
    }
    const decls = mode_decls(this.seed, mode);
    const stated = Object.hasOwn(decls, name) ? decls[name] : undefined;
    if (stated !== undefined && !(name === role && seen.length === 0))
      return this.resolve_text(role, stated, mode, [...seen, name]);
    if (ref[2] !== undefined) return this.resolve_text(role, ref[2], mode, [...seen, name]);
    throw new Error(`error: --${role}: var(--${name}) names a variable that is neither derived before it nor stated`);
  }
  /** A stated value, kept verbatim (DT-005). */
  stated_value(role: string, mode: Mode): Value | undefined {
    const text = this.stated_text(role, mode);
    if (text === undefined) return undefined;
    const { colour } = this.resolve_text(role, text, mode);
    let lch = colour?.lch ?? null;
    let exact = colour?.exact ?? false;
    // A stated hex fill keeps the shortest exact coordinates, so its hex round-trips.
    if (role === "primary" && colour && /^#[\da-f]{6}$/i.test(colour.hex) && !/^oklch/i.test(text.trim())) {
      lch = exact_oklch(colour.hex);
      exact = true;
    }
    return {
      css: text.trim(),
      hex: colour?.hex,
      lch,
      exact,
      stated: true,
      drivers: new Set([role]),
      inputs: [],
    };
  }
  /** Set one role in both modes: the stated value, or else the rule's. */
  set(role: string, derive: (mode: Mode) => Derived, format: Format = "oklch"): void {
    for (const mode of MODES) {
      this.reads = new Set();
      let value = this.stated_value(role, mode);
      if (!value) {
        const out = derive(mode);
        value = {
          ...this.render(out, format),
          stated: false,
          drivers: new Set(),
          inputs: [],
        };
      }
      for (const input of this.reads)
        for (const driver of this.values[mode].get(input)?.drivers ?? []) value.drivers.add(driver);
      value.inputs = [...this.reads];
      this.reads = null;
      this.values[mode].set(role, value);
    }
  }
  /** Set a role to another role's value: an alias that follows the role (DT-005). */
  same(role: string, source: string, format: Format = "oklch"): void {
    this.set(
      role,
      (m) => {
        const v = this.get(source, m);
        return v.hex === undefined ? { css: v.css } : { hex: v.hex, lch: v.lch, exact: v.exact };
      },
      format,
    );
  }
  private render(out: Derived, format: Format): { css: string; hex?: string; lch?: LCH | null; exact?: boolean } {
    if (out.hex === undefined) return { css: out.css ?? "" };
    const hex = out.hex;
    const lch = out.lch ?? (hex.length === 7 ? oklch_of(hex) : null);
    const exact = Boolean(out.lch && out.exact);
    if (format === "rgb") return { css: rgb_text(hex), hex, lch, exact };
    if (format === "hex" || !exact || !out.lch || hex.length === 9 || hex_of(out.lch) !== hex)
      return { css: hex, hex, lch, exact };
    return { css: `oklch(${out.lch.join(" ")})`, hex, lch, exact };
  }
  sign = (mode: Mode) => (mode === "dark" ? 1 : -1);
  /** The page's lightness: a stated background's, else the default reference (DT-005, DT-010). */
  reference(mode: Mode) {
    return this.lch("background", mode)[0];
  }
  /** A neutral at lightness L in the page's own hue and chroma; pure grey on a grey page (DT-010). */
  tone(mode: Mode, L: number): LCH {
    const [, c, h] = this.lch("background", mode);
    return c > 0 ? fit_srgb([clamp(L), c, h]) : grey(L);
  }
  /** The nearest neutral, stepping one way from the page, that reaches a separation ratio from it (DT-010). */
  separate(mode: Mode, direction: number, target: number): LCH {
    const page = this.lch("background", mode);
    const ground = this.hex("background", mode).slice(0, 7);
    let lch = this.tone(mode, page[0]);
    for (let i = 1; i <= 1000; i++) {
      const L = page[0] + (direction * i) / 1000;
      if (L < 0 || L > 1) break;
      lch = this.tone(mode, L);
      if (contrast(hex_of(lch), ground) >= target) return lch;
    }
    return lch;
  }
  grounds(mode: Mode) {
    return GROUNDS.map((r) => this.hex(r, mode).slice(0, 7));
  }
  on_all_grounds(mode: Mode, target: number) {
    const grounds = this.grounds(mode);
    return (colour: string) => Math.min(...grounds.map((g) => contrast(colour, g))) >= target;
  }
  /** Solve lightness nearest an anchor, holding hue and capping chroma, until a test passes. */
  solve(hue: number, cap: number, anchor: number, test: (hex: string) => boolean, what: string): LCH {
    for (let step = 0; step <= 1 / STEP; step++)
      for (const L of nearest(anchor, step)) {
        if (L < 0 || L > 1) continue;
        const lch: LCH = [L, Math.min(max_chroma(L, hue), cap), hue];
        if (test(hex_of(lch))) return lch;
      }
    throw new Error(`error: unsolvable: ${what} at hue ${hue.toFixed(1)}`);
  }
  /** A colour from coordinates, keeping them for theme.css. */
  static of(lch: LCH, exact = true): Derived {
    return { hex: hex_of(lch), lch, exact };
  }

  /** Neutrals (DT-010) and borders (DT-011). */
  neutrals(): void {
    this.set("background", (m) => Curator.of(grey(this.d(m === "dark" ? "reference.dark" : "reference.light"))));
    // Surfaces step from the page to shadcn/ui's separation ratios: card lighter in both
    // modes, muted lighter in dark and darker in light.
    this.set("muted", (m) =>
      Curator.of(
        this.separate(m, this.sign(m), this.d(m === "dark" ? "separation.muted.dark" : "separation.muted.light")),
      ),
    );
    this.set("card", (m) => Curator.of(this.separate(m, 1, this.d("separation.card"))));
    for (const role of ["foreground", "muted-foreground"] as const)
      this.set(role, (m) => Curator.of(this.tone(m, this.reference(m) + this.sign(m) * this.d(`offset.${role}`))));
    this.set("border-strong", (m) => {
      const [, c, h] = this.lch("background", m);
      return Curator.of(
        this.solve(
          h,
          c,
          this.reference(m) + this.sign(m) * this.d("offset.border-strong"),
          this.on_all_grounds(m, this.d("target.graphic")),
          "border-strong",
        ),
      );
    });
    this.set("faint-foreground", (m) => {
      const test = this.on_all_grounds(m, this.d("target.faint-foreground"));
      for (let step = 1; step < 1 / STEP; step++) {
        const lch = this.tone(m, this.reference(m) + this.sign(m) * step * STEP);
        if (test(hex_of(lch))) return Curator.of(lch);
      }
      throw new Error("error: unsolvable: faint-foreground");
    });
    // shadcn/ui: a solid light border, a translucent dark one (DT-011).
    this.set("border", (m) => {
      const tint = this.hex("foreground", m).slice(0, 7) + byte(this.d("alpha.border") * 255);
      return {
        hex: m === "light" ? composite(tint, this.hex("background", m)) : tint,
      };
    });
    this.same("input", "border-strong");
  }

  /** The brand fill and the roles solved from it (DT-004, DT-012). */
  brand(): void {
    const statedLight = this.stated_value("primary", "light");
    const hueText = this.seed.root["brand-hue"];
    let light: LCH;
    if (statedLight) {
      if (hueText !== undefined) throw new Error("error: seed.css states both --primary and --brand-hue; choose one");
      light = this.cut(statedLight.lch);
      this.params.set("brand-hue", {
        value: light[2],
        source: "stated --primary",
      });
    } else if (hueText !== undefined) {
      const hue = Number(hueText);
      if (!Number.isFinite(hue)) throw new Error(`error: --brand-hue must be a number of degrees, got "${hueText}"`);
      let cuspL = STEP;
      for (let i = 1; i < 1 / STEP; i++) if (max_chroma(i * STEP, hue) > max_chroma(cuspL, hue)) cuspL = i * STEP;
      light = [cuspL, max_chroma(cuspL, hue), hue];
      this.params.set("brand-hue", { value: hue, source: "stated" });
    } else throw new Error("error: seed.css must state --primary (or --brand-hue)");
    const statedDark = this.stated_value("primary", "dark");
    this.accent = {
      light,
      dark: statedDark ? this.cut(statedDark.lch) : light,
    };
    this.set("primary", (m) => {
      const target = this.d("target.primary-foreground");
      const grounds = this.on_all_grounds(m, this.d("target.graphic"));
      const [L, C, h] = this.accent[m];
      return Curator.of(
        this.solve(h, C, L, (col) => contrast(col, best_text(col)) >= target && grounds(col), "primary"),
      );
    });
    this.set("primary-foreground", (m) => ({
      hex: best_text(this.hex("primary", m).slice(0, 7)),
    }));
    this.set("primary-subtle", (m) => ({
      hex: composite(
        this.hex("primary", m).slice(0, 7) + byte(this.d("alpha.primary-subtle") * 255),
        this.hex("background", m),
      ),
    }));
    for (const [role, key] of [
      ["primary-border", "target.graphic"],
      ["link", "target.link"],
    ] as const)
      this.set(role, (m) => {
        this.reads?.add("primary");
        const [L, C, h] = this.accent[m];
        return Curator.of(this.solve(h, C, L, this.on_all_grounds(m, this.d(key)), role));
      });
  }
  private cut(lch: LCH | null | undefined): LCH {
    if (!lch) throw new Error("error: --primary must be a colour");
    return [lch[0], lch[1], lch[2]];
  }

  /** Secondary, selected, accent and ring (DT-012). */
  secondary(): void {
    // A brand-tinted surface from each mode's own fill: the nearest step from the page,
    // toward text, reaching a separation ratio (DT-010's rule).
    const tint = (m: Mode, target: number): Derived => {
      this.reads?.add("primary");
      const [, brandC, hue] = this.accent[m];
      const chroma = brandC * this.d("ratio.secondary-chroma");
      const page = this.reference(m);
      const ground = this.hex("background", m).slice(0, 7);
      let lch: LCH = [page, 0, hue];
      for (let i = 1; i <= 1000; i++) {
        const L = page + (this.sign(m) * i) / 1000;
        if (L < 0 || L > 1) break;
        lch = [L, Math.min(max_chroma(L, hue), chroma), hue];
        if (contrast(hex_of(lch), ground) >= target) break;
      }
      return Curator.of(lch);
    };
    this.set("selected", (m) =>
      tint(m, this.d(m === "dark" ? "separation.selected.dark" : "separation.selected.light")),
    );
    this.same("secondary", "selected");
    // Hover is one step past selected, so the two states stay distinct (DT-012).
    this.set("accent", (m) => tint(m, this.d(m === "dark" ? "separation.accent.dark" : "separation.accent.light")));
    // shadcn/ui sets the ring per mode and pairs border-ring with it (DT-012).
    this.same("ring", "primary-border");
    this.same("secondary-foreground", "foreground");
    this.same("accent-foreground", "foreground");
  }

  /** Status colours on conventional hues (DT-013). */
  status(): void {
    for (const [role, key] of [
      ["destructive", "hue.destructive"],
      ["status-warning", "hue.status-warning"],
      ["status-good", "hue.status-good"],
    ] as const)
      this.set(role, (m) =>
        Curator.of(
          this.solve(
            this.d(key),
            this.d("chroma.status"),
            this.d("start.status"),
            this.on_all_grounds(m, this.d("target.status")),
            role,
          ),
        ),
      );
    this.set("destructive-foreground", (m) => ({
      hex: best_text(this.hex("destructive", m).slice(0, 7)),
    }));
  }

  /** The rest of shadcn's contract, as aliases of the roles above (DT-007). */
  shadcn(): void {
    const aliases: [string, string][] = [
      ["card-foreground", "foreground"],
      ["popover", "card"],
      ["popover-foreground", "foreground"],
      ["sidebar", "muted"],
      ["sidebar-foreground", "foreground"],
      ["sidebar-primary", "primary"],
      ["sidebar-primary-foreground", "primary-foreground"],
      ["sidebar-accent", "selected"],
      ["sidebar-accent-foreground", "foreground"],
      ["sidebar-border", "border"],
      ["sidebar-ring", "ring"],
    ];
    for (const [role, source] of aliases) this.same(role, source);
  }

  /**
   * The Golden Walk (DT-014) and each root's five shades (DT-015), always from the brand fill.
   * A stated chart-1 to chart-5 stays verbatim and changes only those variables (DT-027).
   */
  walk(): void {
    const angle = this.d("walk.angle");
    for (let i = 0; i < ROOTS; i++) {
      const nn = pad(i + 1);
      this.set(`categorical-${nn}`, (m) => {
        const source = this.lch("primary", m);
        const exact = this.get("primary", m).exact ?? false;
        this.d("walk.roots");
        const raw: LCH = [source[0], source[1], mod360(source[2] + i * angle)];
        return Curator.of(fit_srgb(raw), exact);
      });
      this.same(`palette-${nn}-1`, `categorical-${nn}`);
      for (let j = 1; j < 5; j++)
        this.set(`palette-${nn}-${j + 1}`, (m) => {
          const root = this.lch(`categorical-${nn}`, m);
          // Coordinates converted from a stated sRGB colour are written as hex, so
          // theme.css is the same under Node and Bun (their float maths differ).
          const exact = this.get(`categorical-${nn}`, m).exact ?? false;
          this.reads?.add("param:shade.ratios");
          const [scaleL, scaleC, dh] = at(SHADE_RATIOS, j, `shade ratio ${j}`);
          return Curator.of(fit_srgb([root[0] * scaleL, root[1] * scaleC, mod360(root[2] + dh)]), exact);
        });
    }
    for (let j = 1; j <= 5; j++) this.same(`chart-${j}`, `palette-01-${j}`);
  }

  /** Layout parameters: stated verbatim, else the defaults (DT-003, DT-004). */
  layout(): void {
    for (const key of LAYOUT)
      this.set(key, () => {
        this.reads?.add(`param:${key}`);
        return { css: String(DEFAULTS[key as DefaultKey][0]) };
      });
    for (const mode of MODES) {
      parse_length(this.get("radius", mode).css);
      parse_length(this.get("pill", mode).css);
    }
    if (!MODES.includes(this.get("default-mode", "light").css as Mode))
      throw new Error("error: --default-mode must be light or dark");
  }

  /** A categorical root's wash: the root at the subtle alpha over the page (DT-012's recipe). */
  wash(nn: string, m: Mode): string {
    return composite(
      this.hex(`categorical-${nn}`, m).slice(0, 7) + byte(this.d("alpha.primary-subtle") * 255),
      this.hex("background", m),
    );
  }
  /** Set a block of canvas variables, each from a function of the mode (DT-017). */
  canvas(surface: string, entries: [string, (m: Mode) => string][], format: Format = "hex"): void {
    for (const [key, fn] of entries)
      this.set(
        `${surface}-${key}`,
        (m) => (format === "hex" || format === "rgb" ? { hex: fn(m) } : { css: fn(m) }),
        format,
      );
  }
  ramp(m: Mode, hue: number, chroma: number, count: number, i: number): string {
    const [lo, hi] =
      m === "light"
        ? [this.d("diverging.light.near"), this.d("diverging.light.far")]
        : [this.d("diverging.dark.near"), this.d("diverging.dark.far")];
    const L = lo + (hi - lo) * (i / (count - 1));
    return hex_of([L, Math.min(max_chroma(L, hue), chroma), hue]);
  }

  /** Plotly, Cytoscape, deck.gl and draw.io (DT-017). */
  surfaces(): void {
    const roots = Array.from({ length: ROOTS }, (_, i) => pad(i + 1));
    const role = (name: string) => (m: Mode) => this.flat(name, m);
    const over = (name: string, ground: string) => (m: Mode) => this.flat(name, m, ground);
    const [, brandC, brandHue] = this.accent.light;
    this.canvas("plotly", [
      ["paper_bgcolor", role("card")],
      ["plot_bgcolor", role("background")],
      ["font_color", role("foreground")],
      ["gridcolor", over("border", "background")],
      ["zerolinecolor", role("border-strong")],
      ["linecolor", role("border-strong")],
      ["tickcolor", role("border-strong")],
      ["hoverlabel-bgcolor", role("card")],
      ["hoverlabel-bordercolor", role("border-strong")],
      ["hoverlabel-font_color", role("foreground")],
      ["legend-bgcolor", role("card")],
      ["diverging-zero", role("muted")],
      ...roots.map((nn) => [`colorway-${nn}`, role(`categorical-${nn}`)] as [string, (m: Mode) => string]),
      ...[1, 2, 3, 4, 5].map((j) => [`sequential-${j}`, role(`chart-${j}`)] as [string, (m: Mode) => string]),
      ...[0, 1, 2, 3].map(
        (i) =>
          [
            `muted-${i + 1}`,
            (m: Mode) => {
              const a = this.reference(m) + this.sign(m) * this.d("offset.border-strong");
              const b = this.reference(m) + this.sign(m) * this.d("offset.muted-foreground");
              return hex_of(grey(a + ((b - a) * i) / 3));
            },
          ] as [string, (m: Mode) => string],
      ),
      ...(
        [
          ["diverging-positive", brandHue, brandC, "primary"],
          [
            "diverging-negative",
            Number(DEFAULTS["hue.destructive"][0]),
            Number(DEFAULTS["chroma.status"][0]),
            "param:hue.destructive",
          ],
          [
            "diverging-alt-positive",
            Number(DEFAULTS["hue.status-good"][0]),
            Number(DEFAULTS["chroma.status"][0]),
            "param:hue.status-good",
          ],
        ] as const
      ).flatMap(([name, hue, chroma, input]) =>
        [0, 1, 2].map(
          (i) =>
            [
              `${name}-${i + 1}`,
              (m: Mode) => {
                this.reads?.add(input);
                return this.ramp(m, hue, chroma, 3, i);
              },
            ] as [string, (m: Mode) => string],
        ),
      ),
    ]);
    this.canvas("cytoscape", [
      ["node-background-color", role("primary-subtle")],
      ["node-border-color", role("primary-border")],
      ["node-color", role("foreground")],
      ["node-alt-background-color", role("selected")],
      ["edge-line-color", role("border-strong")],
      ["edge-target-arrow-color", role("border-strong")],
      ["edge-color", role("muted-foreground")],
      ["edge-text-background-color", role("background")],
      ["compound-background-color", role("muted")],
      ["compound-border-color", over("border", "muted")],
      ["compound-color", role("foreground")],
      ["selected-border-color", role("ring")],
      ["selected-background-color", role("selected")],
    ]);
    this.canvas(
      "deckgl",
      [
        ["background", role("background")],
        ["ink", role("muted-foreground")],
        ["text", role("foreground")],
        ["warn", role("status-warning")],
        ...roots.map((nn) => [`categorical-${nn}`, role(`categorical-${nn}`)] as [string, (m: Mode) => string]),
      ],
      "rgb",
    );
    this.canvas("drawio", [
      ["page-background", role("background")],
      ["vertex-fillColor", role("card")],
      ["vertex-strokeColor", role("border-strong")],
      ["vertex-fontColor", role("foreground")],
      ["container-fillColor", role("muted")],
      ["container-strokeColor", over("border", "muted")],
      ["container-fontColor", role("foreground")],
      ["edge-strokeColor", role("border-strong")],
      ["edge-fontColor", role("muted-foreground")],
      ["edge-labelBackgroundColor", role("background")],
      ...roots.flatMap(
        (nn) =>
          [
            [`stencil-${nn}-fillColor`, role(`categorical-${nn}`)],
            [`stencil-${nn}-strokeColor`, role("border-strong")],
            [`stencil-${nn}-fontColor`, (m: Mode) => best_text(this.flat(`categorical-${nn}`, m))],
          ] as [string, (m: Mode) => string][],
      ),
    ]);
    this.mermaid();
    this.fence();
  }

  /**
   * Fence roles: one value per role, the same in both modes, that reads on every page a
   * Markdown fence may meet: GitHub's light and dark pages and the profile's own
   * background and card (DT-028). A role no candidate can satisfy fails the build.
   */
  fence(): void {
    const canvases = [
      ...new Set([...FENCE_PAGES, ...MODES.flatMap((m) => [this.flat("background", m), this.flat("card", m)])]),
    ];
    const worst = (c: string) => Math.min(...canvases.map((bg) => contrast(c, bg)));
    const ink = this.flat("foreground", "light");
    const inks = [ink, this.flat("foreground", "dark"), "#000000", "#ffffff"];
    const inkOn = (fill: string, what: string) => {
      const hit = inks.find((c) => contrast(c, fill) >= TEXT_AA);
      if (!hit) throw new Error(`error: no fence ink reaches ${TEXT_AA}:1 on ${what} ${fill}`);
      return hit;
    };
    // Lift a colour's OKLCH lightness, holding hue and chroma, until a test passes.
    const lift = (root: string, ok: (fill: string) => boolean, what: string) => {
      const [L, C, h] = oklch_of(root);
      for (let step = 0; L + step * FENCE_LIFT <= 1; step++) {
        const fill = hex_of(fit_srgb([L + step * FENCE_LIFT, C, h]));
        if (ok(fill)) return fill;
      }
      throw new Error(`error: no lift of ${what} ${root} passes`);
    };
    // The line: the first neutral reaching 3:1 on every canvas, its lightness then balanced
    // for the most headroom over all of them, which also carries it across group tints.
    const neutrals = ["border-strong", "muted-foreground", "border"].flatMap((n) => MODES.map((m) => this.flat(n, m)));
    const start = neutrals.find((c) => worst(c) >= LINE_AA);
    if (!start) throw new Error(`error: no neutral reaches ${LINE_AA}:1 on every fence canvas`);
    const [, lineC, lineH] = oklch_of(start);
    let line = start;
    for (let l = 0.3; l <= 0.8; l += 0.005) {
      const candidate = hex_of(fit_srgb([l, lineC, lineH]));
      if (worst(candidate) > worst(line)) line = candidate;
    }
    const fixed = (value: string) => () => value;
    const entries: [string, () => string][] = [
      ["fence-line", fixed(line)],
      ["fence-line-ink", fixed(inkOn(line, "the fence line"))],
      ["fence-ink", fixed(ink)],
      ["fence-halo", fixed(this.flat("background", "light"))],
    ];
    const tints: [string, () => string][] = [];
    for (let i = 1; i <= ROOTS; i++) {
      const nn = pad(i);
      // The light-mode root: a fence carries one value for both modes (DT-028).
      const fill = this.flat(`categorical-${nn}`, "light");
      const shades = [3, 4, 5].map((j) => this.flat(`palette-${nn}-${j}`, "light"));
      const border = shades.find((c) => contrast(c, fill) >= FENCE_BORDER) ?? (shades[2] as string);
      // Paper: read with the page ink, also at the 120% brightness timeline events draw at.
      const paper = lift(
        fill,
        (f) => contrast(ink, f) >= TEXT_AA && contrast(brightened(ink, 1.2), brightened(f, 1.2)) >= TEXT_AA,
        `categorical-${nn}`,
      );
      // Wash: a treemap section at 0.6 opacity and a leaf at 0.3 over it, on every canvas.
      const wash = lift(
        fill,
        (f) =>
          canvases.every((page) => {
            const section = composite(f + byte(0.6 * 255), page);
            return (
              contrast(ink, section) >= TEXT_AA && contrast(ink, composite(f + byte(0.3 * 255), section)) >= TEXT_AA
            );
          }),
        `categorical-${nn}`,
      );
      // Tint: the group alpha, lowered until the line still reaches 3:1 across it on every canvas.
      let alpha = this.d("alpha.primary-subtle");
      const holds = (a: number) =>
        canvases.every((bg) => contrast(line, composite(fill + byte(a * 255), bg)) >= LINE_AA);
      while (alpha > 0 && !holds(alpha)) alpha = round(alpha - 0.01, 2);
      entries.push(
        [`fence-fill-${nn}`, fixed(fill)],
        [`fence-ink-${nn}`, fixed(inkOn(fill, `categorical-${nn}`))],
        [`fence-border-${nn}`, fixed(border)],
        [`fence-paper-${nn}`, fixed(paper)],
        [`fence-wash-${nn}`, fixed(wash)],
      );
      tints.push([`fence-tint-${nn}`, fixed(fill + byte(alpha * 255))]);
    }
    this.canvas("mermaid", entries);
    this.canvas("mermaid", tints, "oklch");
  }

  /** Mermaid 12's base theme, every variable set from the profile, all of it valid in a fence's frontmatter (DT-017, DT-023). */
  mermaid(): void {
    const r = (name: string) => (m: Mode) => this.flat(name, m);
    const over = (name: string, ground: string) => (m: Mode) => this.flat(name, m, ground);
    const text = (name: string) => (m: Mode) => best_text(this.flat(name, m));
    const slot = (i: number) => pad((i % ROOTS) + 1);
    const cat = (i: number) => r(`categorical-${slot(i)}`);
    const wash = (i: number) => (m: Mode) => this.wash(slot(i), m);
    const tint = (alpha: number) => (m: Mode) =>
      composite(this.flat("foreground", m) + byte(alpha * 255), this.flat("background", m));
    const same = (fn: (m: Mode) => string, keys: string[]) => keys.map((k) => [k, fn] as [string, (m: Mode) => string]);
    const list = (fn: (i: number) => (m: Mode) => string, n: number) => (m: Mode) =>
      Array.from({ length: n }, (_, i) => fn(i)(m)).join(",");
    const indexed = (prefix: string, n: number, fn: (i: number) => (m: Mode) => string, from = 0) =>
      Array.from({ length: n }, (_, i) => [`${prefix}${i + from}`, fn(i)] as [string, (m: Mode) => string]);
    const grid = over("border", "background");
    const entries: [string, (m: Mode) => string][] = [
      ["background", r("background")],
      ...same(r("primary-subtle"), [
        "primaryColor",
        "mainBkg",
        "nodeBkg",
        "actorBkg",
        "labelBoxBkgColor",
        "personBkg",
        "stateBkg",
        "labelBackgroundColor",
        "compositeTitleBackground",
        "requirementBackground",
        "tagLabelBackground",
        "quadrant1Fill",
        "activeTaskBkgColor",
        "usecaseBkg",
      ]),
      ...same(r("selected"), [
        "secondaryColor",
        "activationBkgColor",
        "commitLabelBackground",
        "quadrant2Fill",
        "secondBkg",
      ]),
      ...same(r("muted"), [
        "tertiaryColor",
        "labelBackground",
        "clusterBkg",
        "altBackground",
        "rectBkgColor",
        "excludeBkgColor",
        "doneTaskBkgColor",
        "quadrant3Fill",
        "rowEven",
        "attributeBackgroundColorEven",
        "emSwimlaneBackgroundOdd",
        "usecaseBoundaryBkg",
      ]),
      ...same(r("card"), ["noteBkgColor", "errorBkgColor", "quadrant4Fill"]),
      ...same(r("background"), [
        "compositeBackground",
        "edgeLabelBackground",
        "stateEdgeLabelBackground",
        "relationLabelBackground",
        "erEdgeLabelBackground",
        "requirementEdgeLabelBackground",
        "altSectionBkgColor",
        "rowOdd",
        "attributeBackgroundColorOdd",
        "emUiFill",
      ]),
      ...same(r("foreground"), [
        "primaryTextColor",
        "secondaryTextColor",
        "tertiaryTextColor",
        "textColor",
        "titleColor",
        "nodeTextColor",
        "noteTextColor",
        "actorTextColor",
        "signalColor",
        "signalTextColor",
        "labelTextColor",
        "loopTextColor",
        "transitionLabelColor",
        "stateLabelColor",
        "classText",
        "taskTextOutsideColor",
        "taskTextDarkColor",
        "pieTitleTextColor",
        "pieLegendTextColor",
        "vennTitleTextColor",
        "vennSetTextColor",
        "quadrant1TextFill",
        "quadrant2TextFill",
        "quadrant3TextFill",
        "quadrant4TextFill",
        "quadrantPointTextFill",
        "quadrantXAxisTextFill",
        "quadrantYAxisTextFill",
        "quadrantTitleFill",
        "requirementTextColor",
        "relationLabelColor",
        "tagLabelColor",
        "commitLabelColor",
        "scaleLabelColor",
        "branchLabelColor",
        // Redux-only keys; Mermaid 12.4 derives them unless set (DT-022).
        "mainContrastColor",
        "darkTextColor",
        "rootLabelColor",
        // The redux drop-shadow ink; read by gitGraph's filter (DT-022).
        "filterColor",
      ]),
      ...same(r("primary-border"), [
        "primaryBorderColor",
        "nodeBorder",
        "stateBorder",
        "actorBorder",
        "labelBoxBorderColor",
        "personBorder",
        "compositeBorder",
        "innerEndBackground",
        "requirementBorderColor",
        "tagLabelBorder",
        "quadrantInternalBorderStrokeFill",
        "quadrantExternalBorderStrokeFill",
        "taskBorderColor",
        "activeTaskBorderColor",
        "border1",
        "gradientStart",
      ]),
      ...same(r("ring"), ["secondaryBorderColor", "activationBorderColor", "gradientStop"]),
      ...same(r("border-strong"), [
        "tertiaryBorderColor",
        "border2",
        "clusterBorder",
        "flowContainerStroke",
        "noteBorderColor",
        "lineColor",
        "arrowheadColor",
        "defaultLinkColor",
        "actorLineColor",
        "transitionColor",
        "specialStateColor",
        "relationColor",
        "archEdgeColor",
        "archEdgeArrowColor",
        "archGroupBorderColor",
        "emArrowhead",
        "emRelationStroke",
        "emUiStroke",
        "commitLineColor",
        "doneTaskBorderColor",
        "vertLineColor",
        "pieOuterStrokeColor",
        "usecaseBoundaryBorder",
      ]),
      ...same(grid, ["gridColor", "emSwimlaneBackgroundStroke"]),
      ...same(r("primary"), ["taskBkgColor", "quadrantPointFill"]),
      ...same(r("primary-foreground"), ["taskTextColor", "taskTextLightColor"]),
      ...same(r("destructive"), ["critBkgColor", "critBorderColor", "todayLineColor", "errorTextColor"]),
      ["taskTextClickableColor", r("link")],
      // Mermaid fills the autonumber circle with signalColor (the foreground), so the number is the best text on that.
      ["sequenceNumberColor", text("foreground")],
      ["pieStrokeColor", r("background")],
      ["sectionBkgColor", cat(0)],
      ["sectionBkgColor2", cat(1)],
      ["wardleyEvolutionColor", r("link")],
      // Mermaid's categorical cycle, from the profile's palette (DT-016).
      ...indexed("cScale", 12, cat),
      ...indexed("cScalePeer", 12, (i) => r(`palette-${slot(i)}-2`)),
      ...indexed("cScaleInv", 12, (i) => text(`categorical-${slot(i)}`)),
      ...indexed("cScaleLabel", 12, (i) => text(`categorical-${slot(i)}`)),
      ...indexed("surface", 5, (i) => tint(0.04 + 0.03 * i)),
      ...indexed("surfacePeer", 5, (i) => tint(0.07 + 0.03 * i)),
      ...indexed("fillType", 8, wash),
      ...indexed("pie", 12, cat, 1),
      ...indexed("venn", 8, cat, 1),
      ...indexed("git", 8, cat),
      ...indexed("gitInv", 8, (i) => text(`categorical-${slot(i)}`)),
      ...indexed("gitBranchLabel", 8, (i) => text(`categorical-${slot(i)}`)),
      [
        "pieSectionTextColor",
        (m) => {
          const worst = (ink: string) => Math.min(...Array.from({ length: ROOTS }, (_, i) => contrast(ink, cat(i)(m))));
          return worst("#000000") >= worst("#ffffff") ? "#000000" : "#ffffff";
        },
      ],
      ["emCommandFill", wash(0)],
      ["emCommandStroke", cat(0)],
      ["emEventFill", wash(1)],
      ["emEventStroke", cat(1)],
      ["emReadModelFill", wash(2)],
      ["emReadModelStroke", cat(2)],
      ["emProcessorFill", wash(3)],
      ["emProcessorStroke", cat(3)],
      ["usecaseActorBkg", wash(0)],
      ["usecaseActorBorder", cat(0)],
      ["usecaseBorder", cat(1)],
      ["usecaseIncludeLine", cat(2)],
      ["usecaseExtendLine", cat(3)],
      ["cynefin-boundaryColor", r("border-strong")],
      ["cynefin-arrowColor", r("border-strong")],
      ["cynefin-cliffColor", r("destructive")],
      ["cynefin-complexBg", wash(0)],
      ["cynefin-complicatedBg", wash(1)],
      ["cynefin-chaoticBg", wash(2)],
      ["cynefin-clearBg", wash(3)],
      ["cynefin-confusionBg", wash(4)],
      ["cynefin-textColor", r("foreground")],
      ["cynefin-labelColor", r("foreground")],
      ["radar-axisColor", r("border-strong")],
      ["radar-graticuleColor", grid],
      ["wardley-backgroundColor", r("background")],
      ["wardley-axisColor", r("border-strong")],
      ["wardley-axisTextColor", r("foreground")],
      ["wardley-gridColor", grid],
      ["wardley-componentFill", r("background")],
      ["wardley-componentStroke", r("border-strong")],
      ["wardley-componentLabelColor", r("foreground")],
      ["wardley-linkStroke", r("border-strong")],
      ["wardley-evolutionStroke", r("link")],
      ["wardley-annotationStroke", r("border-strong")],
      ["wardley-annotationTextColor", r("foreground")],
      ["wardley-annotationFill", r("card")],
      ["xyChart-backgroundColor", r("background")],
      ...same(r("foreground"), [
        "xyChart-titleColor",
        "xyChart-dataLabelColor",
        "xyChart-legendTextColor",
        "xyChart-xAxisTitleColor",
        "xyChart-xAxisLabelColor",
        "xyChart-yAxisTitleColor",
        "xyChart-yAxisLabelColor",
      ]),
      ...same(r("border-strong"), [
        "xyChart-xAxisTickColor",
        "xyChart-xAxisLineColor",
        "xyChart-yAxisTickColor",
        "xyChart-yAxisLineColor",
      ]),
    ];
    this.canvas("mermaid", entries);
    // xyChart reads its palette as one comma-separated string, which a fence keeps.
    // No borderColorArray or bkgColorArray: a fence's frontmatter drops arrays (DT-023).
    this.canvas("mermaid", [["xyChart-plotColorPalette", list(cat, ROOTS)]], "oklch");
    // Each root at the primary-subtle alpha as 8-digit hex: the fill a diagram's own
    // classDef gives a group, so the canvas shows through in both modes (DT-023).
    this.canvas(
      "mermaid",
      Array.from({ length: ROOTS }, (_, i) => [
        `groupTint-${pad(i + 1)}`,
        (m: Mode) => this.hex(`categorical-${pad(i + 1)}`, m).slice(0, 7) + byte(this.d("alpha.primary-subtle") * 255),
      ]),
      "oklch",
    );
    this.canvas(
      "mermaid",
      [
        ["theme", () => String(DEFAULTS["mermaid-theme"][0])],
        ["look", () => String(DEFAULTS["mermaid-look"][0])],
        ["layout", () => String(DEFAULTS["mermaid-layout"][0])],
        ["darkMode", (m) => String(m === "dark")],
        ["useGradient", () => "false"],
        // Shadows off: base hardcodes their ink as #b9b9b9 (DT-022, DT-023).
        ["dropShadow", () => "none"],
        ["nodeShadow", () => "false"],
        ["fontFamily", (m) => this.get("font-sans", m).css],
      ],
      "oklch",
    );
  }

  run(): this {
    this.layout();
    this.neutrals();
    this.brand();
    this.secondary();
    this.status();
    this.shadcn();
    this.walk();
    this.surfaces();
    return this;
  }

  /** Every role the curator derives, in the order theme.css writes them. */
  roles(): string[] {
    return [...this.values.light.keys()];
  }

  /** Contrast of every text role on its grounds, with DT-008's verdicts. */
  checks(): Check[] {
    const chosen = (role: string, mode: Mode) => {
      const v = this.values[mode].get(role);
      if (!v) return false;
      return v.stated || [...v.drivers].some((d) => d !== "primary");
    };
    return TEXT_CHECKS.flatMap(([text, grounds, target]) =>
      grounds.flatMap((on) =>
        MODES.map((mode): Check => {
          const ratio = contrast(
            (this.values[mode].get(text)?.hex ?? "").slice(0, 7),
            (this.values[mode].get(on)?.hex ?? "").slice(0, 7),
          );
          return {
            text,
            on,
            mode,
            ratio: round(ratio, 2),
            target,
            verdict: ratio >= target ? "pass" : chosen(text, mode) || chosen(on, mode) ? "choice" : "defect",
          };
        }),
      ),
    );
  }

  /** The closest adjacent categorical pair per mode and dichromacy (DT-008: information only). */
  separation(): Separation[] {
    return MODES.flatMap((mode) =>
      Object.keys(CVD).map((kind) => {
        let best: Separation | null = null;
        for (let i = 1; i < ROOTS; i++) {
          const [a, b] = [`categorical-${pad(i)}`, `categorical-${pad(i + 1)}`];
          const distance = cvd_distance(this.flat(a, mode), this.flat(b, mode), kind);
          if (!best || distance < best.distance) best = { mode, kind, pair: [a, b], distance: round(distance, 4) };
        }
        return best as Separation;
      }),
    );
  }
}

// ── CLI ──────────────────────────────────────────────────────────────────

export interface CliOptions {
  /** Resolve a preset code to a snapshot; the network adapter by default (DT-006). */
  resolvePreset?: (code: string) => Promise<unknown>;
  log?: (line: string) => void;
}
export const store_dir = (args: { store?: string; user?: boolean }) =>
  args.store ?? join(args.user ? homedir() : process.cwd(), resolver.STORE);
const folders = (dir: string) => {
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter((p) => p.isDirectory())
      .map((p) => p.name)
      .sort();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
};
export const examples = (): Record<string, string> =>
  Object.fromEntries(
    folders(EXAMPLES_DIR)
      .filter((p) => resolver.isFile(join(EXAMPLES_DIR, p, "seed.css")))
      .map((p) => [p, join(EXAMPLES_DIR, p, "seed.css")]),
  );
const NAME = /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/;
const HELP = `profiles.ts COMMAND [--store DIR | --user]
  init NAME --primary COLOUR | --brand-hue DEG | --example NAME | --preset CODE [--force]
  build [NAME...]                 build store profiles: seed.css -> theme.css
  build SEED.css [--out THEME.css] build one file
  status [NAME...]
  set-default NAME
  construction NAME | SEED.css [--out FILE]
                                  the seed -> theme construction as JSON (stdout by default)`;

type SeedCss = typeof import("./seed_css.ts");
interface CliValues {
  store?: string;
  user?: boolean;
  primary?: string;
  "brand-hue"?: string;
  example?: string;
  preset?: string;
  force?: boolean;
  out?: string;
  help?: boolean;
}
/** What every command reads: the parsed arguments, the store and the seed builder. */
interface Invocation {
  values: CliValues;
  positionals: string[];
  files: string[];
  store: string;
  log: (line: string) => void;
  options: CliOptions;
  seedcss: SeedCss;
}
interface Target {
  name: string;
  seed: string;
  out: string;
}

/** The single profile name a command takes, or an error naming the command. */
function one_name(run: Invocation, cmd: string): string {
  if (run.positionals.length !== 1 || run.files.length) throw new Error(`error: ${cmd} requires one profile name`);
  return at(run.positionals, 0, "profile name");
}
const profile_seed = (run: Invocation, name: string) => join(run.store, name, "seed.css");

/** The seed.css text init writes, from exactly one of its four sources. */
async function init_text(run: Invocation, name: string): Promise<string> {
  const { values } = run;
  const chosen = (["primary", "brand-hue", "example", "preset"] as const).filter((k) => values[k] !== undefined);
  if (chosen.length !== 1) throw new Error("error: init needs one of --primary, --brand-hue, --example or --preset");
  if (values.example !== undefined) {
    const known = examples();
    const path = Object.hasOwn(known, values.example) ? known[values.example] : undefined;
    if (path === undefined)
      throw new Error(`error: unknown example '${values.example}'. Available: ${Object.keys(known).join(", ")}`);
    return readFileSync(path, "utf8");
  }
  if (values.preset !== undefined) {
    const resolvePreset = run.options.resolvePreset ?? (await import("./shadcn.ts")).resolvePreset;
    const { preset_seed_css } = await import("./shadcn_profile.ts");
    return preset_seed_css(await resolvePreset(values.preset));
  }
  if (values.primary !== undefined) {
    parse_colour(values.primary);
    return `/* ${name}: one brand colour is a complete seed (DT-004). */\n:root {\n  --primary: ${values.primary};\n}\n`;
  }
  if (!Number.isFinite(Number(values["brand-hue"]))) throw new Error("error: --brand-hue must be degrees");
  return `/* ${name}: a bare hue; the fill takes its most colourful in-gamut point (DT-004). */\n:root {\n  --brand-hue: ${values["brand-hue"]};\n}\n`;
}

async function cmd_init(run: Invocation): Promise<number> {
  const name = one_name(run, "init");
  const folder = join(run.store, name);
  const path = join(folder, "seed.css");
  if (resolver.isFile(path) && !run.values.force) throw new Error(`error: ${path} exists; pass --force to replace it`);
  const text = await init_text(run, name);
  run.seedcss.build_theme(text); // a seed that cannot build is never written
  mkdirSync(folder, { recursive: true });
  writeFileSync(path, text);
  run.log(`seed     ${path}`);
  return 0;
}

function cmd_set_default(run: Invocation): number {
  const name = one_name(run, "set-default");
  const folder = join(run.store, name);
  if (!resolver.isFile(join(folder, resolver.THEME_FILE)))
    throw new Error(`error: ${folder} has no ${resolver.THEME_FILE}; run build first`);
  writeFileSync(join(run.store, resolver.DEFAULT_FILE), `${name}\n`);
  return 0;
}

/** One status line: the files present, the contrast verdicts and whether the theme is stale. */
function status_line(run: Invocation, name: string): string {
  const seed = profile_seed(run, name);
  const theme = join(run.store, name, resolver.THEME_FILE);
  const present = ["seed.css", resolver.THEME_FILE].filter((f) => resolver.isFile(join(run.store, name, f)));
  let line = `profile  ${name} ${present.join(", ") || "(empty)"}`;
  if (!resolver.isFile(seed)) return line;
  const { checks } = run.seedcss.build_theme(readFileSync(seed, "utf8"));
  const count = (v: string) => checks.filter((c) => c.verdict === v).length;
  line += `; contrast: ${count("defect")} defect, ${count("choice")} choice`;
  if (resolver.isFile(theme) && statSync(seed).mtimeMs > statSync(theme).mtimeMs)
    line += " (seed.css is newer: rebuild)";
  return line;
}

function cmd_status(run: Invocation): number {
  const { log, positionals } = run;
  log(`store    ${resolve(run.store)}`);
  log(
    `default  ${resolver.default_profile_name(process.cwd(), homedir()) ?? "(none: consumers use their compiled fallbacks)"}`,
  );
  log(`examples ${Object.keys(examples()).join(", ")}`);
  for (const name of folders(run.store).filter((p) => !positionals.length || positionals.includes(p)))
    log(status_line(run, name));
  return 0;
}

/** The seeds build or construction reads: named seed files, else named or all store profiles. */
function build_targets(run: Invocation, cmd: string): Target[] {
  const { files, positionals, values } = run;
  const targets: Target[] = files.length
    ? files.map((f) => ({
        // A seed.css is named by its folder; any other file by its own name.
        name: basename(f) === "seed.css" ? basename(dirname(resolve(f))) : basename(f, ".css"),
        seed: resolve(f),
        out: values.out ?? join(dirname(resolve(f)), resolver.THEME_FILE),
      }))
    : (positionals.length ? positionals : folders(run.store).filter((p) => resolver.isFile(profile_seed(run, p)))).map(
        (name) => ({ name, seed: profile_seed(run, name), out: join(run.store, name, resolver.THEME_FILE) }),
      );
  if (files.length && files.length !== positionals.length)
    throw new Error("error: pass profile names or one seed.css, not both");
  if (values.out && targets.length !== 1) throw new Error("error: --out needs exactly one seed.css");
  if (cmd === "construction" && targets.length !== 1)
    throw new Error("error: construction needs exactly one profile or seed.css");
  if (!targets.length) throw new Error(`error: no profiles under ${run.store}; create one with init`);
  return targets;
}

/** Write one target's construction JSON, to --out or the log. */
async function write_construction(run: Invocation, target: Target, built: ReturnType<SeedCss["build_theme"]>) {
  const { build_construction } = await import("./construction.ts");
  const json = JSON.stringify(build_construction(built.curator));
  const out = run.values.out;
  if (!out) {
    run.log(json);
    return;
  }
  mkdirSync(dirname(resolve(out)), { recursive: true });
  writeFileSync(out, `${json}\n`);
  run.log(`construction ${target.name} ${out}`);
}

async function cmd_build(run: Invocation, cmd: string): Promise<number> {
  let defects = 0;
  for (const target of build_targets(run, cmd)) {
    if (!resolver.isFile(target.seed)) throw new Error(`error: ${target.seed} not found; create it with init`);
    const built = run.seedcss.build_theme(readFileSync(target.seed, "utf8"));
    if (cmd === "construction") {
      await write_construction(run, target, built);
      continue;
    }
    mkdirSync(dirname(target.out), { recursive: true });
    writeFileSync(target.out, built.css);
    run.log(`built    ${target.name} ${target.out}`);
    for (const line of run.seedcss.report_lines(built)) run.log(`  ${line}`);
    defects += built.checks.filter((c) => c.verdict === "defect").length;
  }
  if (defects) {
    run.log(`error: ${defects} text pairing(s) miss their target from the defaults alone (DT-008)`);
    return 1;
  }
  return 0;
}

export async function main(argv: string[] = process.argv.slice(2), options: CliOptions = {}): Promise<number> {
  const log = options.log ?? ((line: string) => console.log(line));
  const [cmd, ...rest] = argv;
  const { values, positionals } = parseArgs({
    args: rest,
    allowPositionals: true,
    options: {
      store: { type: "string" },
      user: { type: "boolean" },
      primary: { type: "string" },
      "brand-hue": { type: "string" },
      example: { type: "string" },
      preset: { type: "string" },
      force: { type: "boolean" },
      out: { type: "string" },
      help: { type: "boolean" },
    },
  });
  if (!cmd || cmd === "--help" || values.help) {
    log(HELP);
    return 0;
  }
  if (values.store && values.user) throw new Error("error: choose --store or --user");
  const files = positionals.filter((p) => p.endsWith(".css"));
  if (positionals.some((p) => !p.endsWith(".css") && !NAME.test(p))) throw new Error("error: invalid profile name");
  const run: Invocation = {
    values,
    positionals,
    files,
    store: store_dir(values),
    log,
    options,
    seedcss: await import("./seed_css.ts"),
  };
  if (cmd === "init") return cmd_init(run);
  if (cmd === "set-default") return cmd_set_default(run);
  if (cmd === "status") return cmd_status(run);
  if (cmd === "build" || cmd === "construction") return cmd_build(run, cmd);
  throw new Error(`error: unknown command: ${cmd}\n${HELP}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(
    (code) => {
      process.exitCode = code;
    },
    (error) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exitCode = 1;
    },
  );
}
