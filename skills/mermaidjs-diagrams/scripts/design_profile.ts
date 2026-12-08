#!/usr/bin/env bun
// Find a design profile, read its theme.css, and hand Mermaid its colours.

// ── Imports (stdlib first) ──────────────────────────────────────────────────
import { readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

// A port of the design-profiles skill's profile_resolver.ts (its DT-001). This
// skill never imports another skill's code, so it carries its own copy; the
// repository tests hold the two to the same answers on the same theme.css.
//
// A profile name resolves through five tiers, first hit wins:
//   1  <project>/.design-profiles/<name>/theme.css
//   2  ~/.design-profiles/<name>/theme.css
//   3  <project>/.{codex,claude}/skills/<skill>/resources/profile/<name>/theme.css
//   4  ~/.{codex,claude}/skills/<skill>/resources/profile/<name>/theme.css
//   then this skill's bundled resources/themes/<name>/theme.css (osakanights, v2ai)
//   5  the compiled OsakaNights fallback (resolveProfile returns null)

// ── Configuration ───────────────────────────────────────────────────────────
export const STORE = ".design-profiles";
export const DEFAULT_FILE = ".default-profile";
export const THEME_FILE = "theme.css";
export const SKILL = "mermaidjs-diagrams";
export const MODES = ["light", "dark"] as const;
export type Mode = (typeof MODES)[number];
const HARNESSES = [".codex", ".claude"];
const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
export const BUNDLED_THEMES = join(SCRIPT_DIR, "../resources/themes");
export const PREBUILT_PROFILE = join(BUNDLED_THEMES, "osakanights", THEME_FILE);
/** The mode-independent profile keys a fence carries; theme, text and plain surfaces are the
 * host's (DT-024). fontFamily is top-level config: Mermaid's directive sanitizer blanks any
 * themeVariables value with a hyphen (`-apple-system`, `sans-serif`). */
const FENCE_CONFIG = ["look", "layout", "fontFamily"] as const;
const FENCE_VARIABLES = ["dropShadow", "nodeShadow", "useGradient"] as const;
// Diagram types whose edge labels read better as SVG text: its box is drawn at half opacity, so
// the host page shows through in either mode (DT-025). ER keeps HTML labels, which already pass.
const SVG_LABELS = new Set(["flowchart", "graph", "stateDiagram", "stateDiagram-v2"]);
/** Each categorical root at the primary-subtle alpha, for the diagram's own classDef lines. */
const GROUP_TINT = /^groupTint-(\d+)$/;

export type Vars = Record<string, string>;
export type ThemeModes = Record<Mode, Vars>;
export interface Roots {
  project: string;
  home: string;
}
export interface FenceConfig {
  look?: string;
  layout?: string;
  fontFamily?: string;
  htmlLabels?: false;
  themeVariables: Record<string, unknown>;
  themeCSS?: string;
  c4?: Record<string, string>;
}

const isFile = (path: string): boolean => {
  try {
    return statSync(path).isFile();
  } catch (error) {
    if (["ENOENT", "ENOTDIR"].includes((error as NodeJS.ErrnoException).code ?? "")) return false;
    throw error;
  }
};

// ── Resolver ────────────────────────────────────────────────────────────────
export const candidateDirs = (name: string, skill: string, roots: Roots): string[] => {
  const tail = join("skills", skill, "resources", "profile", name);
  return [
    join(roots.project, STORE, name),
    join(roots.home, STORE, name),
    ...HARNESSES.map((h) => join(roots.project, h, tail)),
    ...HARNESSES.map((h) => join(roots.home, h, tail)),
  ];
};

export const defaultProfileName = (roots: Roots): string | null => {
  for (const root of [roots.project, roots.home]) {
    const marker = join(root, STORE, DEFAULT_FILE);
    if (!isFile(marker)) continue;
    const name = readFileSync(marker, "utf-8").trim();
    if (!name) throw new Error(`${marker} is empty; it must name one profile`);
    return name;
  }
  return null;
};

/** The theme.css for `name` (or the default profile): tiers 1 to 4, then a bundled theme of that name.
 * Null only when no name is given and no default is set, for the compiled fallback. */
export const resolveProfile = (name: string | null, skill: string, roots: Roots): string | null => {
  const source = name === null ? DEFAULT_FILE : "--design-profile";
  const chosen = name ?? defaultProfileName(roots);
  if (chosen === null) return null;
  const tried = [...candidateDirs(chosen, skill, roots), join(BUNDLED_THEMES, chosen)].map((dir) =>
    join(dir, THEME_FILE),
  );
  const found = tried.find(isFile);
  if (found) return found;
  throw new Error(
    `design profile '${chosen}' (from ${source}) resolves nowhere. Tried:\n${tried.map((p) => `  ${p}`).join("\n")}`,
  );
};

// ── theme.css reader ────────────────────────────────────────────────────────
/** Nesting state while scanning CSS: parenthesis depth and the open quote, if any. */
type Scan = { depth: number; quote: string };

/** Advance the scan past one character that is not a top-level separator. */
const step = (scan: Scan, ch: string | undefined): void => {
  if (scan.quote) {
    if (ch === scan.quote) scan.quote = "";
  } else if (ch === '"' || ch === "'") scan.quote = ch;
  else if (ch === "(") scan.depth++;
  else if (ch === ")") scan.depth--;
};

/** Index of the next separator outside parentheses and quotes, or -1. */
const next = (text: string, sep: string, from: number): number => {
  const scan: Scan = { depth: 0, quote: "" };
  for (let i = from; i < text.length; i++) {
    const ch = text[i];
    if (!scan.quote && scan.depth === 0 && ch === sep) return i;
    step(scan, ch);
  }
  return -1;
};

const block = (css: string, selector: string): Vars => {
  const out: Vars = {};
  const start = new RegExp(`(^|[}\\s;])${selector.replace(/[.:]/g, "\\$&")}\\s*\\{`).exec(css);
  if (!start) return out;
  const from = start.index + start[0].length;
  const end = next(css, "}", from);
  const body = css.slice(from, end < 0 ? undefined : end);
  let i = 0;
  while (i < body.length) {
    const stop = next(body, ";", i);
    const decl = body.slice(i, stop < 0 ? undefined : stop).trim();
    const m = /^--([\w-]+)\s*:\s*([\s\S]*)$/.exec(decl);
    const [, name, value] = m ?? [];
    if (name !== undefined && value !== undefined) out[name] = value.trim();
    if (stop < 0) break;
    i = stop + 1;
  }
  return out;
};

const resolveVars = (vars: Vars): Vars => {
  const value = (name: string, seen: string[]): string => {
    if (seen.includes(name)) throw new Error(`var() cycle: ${[...seen, name].join(" -> ")}`);
    const text = vars[name];
    if (text === undefined) throw new Error(`var(--${name}) is not defined in theme.css`);
    return text.replace(/var\(\s*--([\w-]+)\s*(?:,\s*([^()]*))?\)/g, (_, ref: string, fallback?: string) =>
      ref in vars || fallback === undefined ? value(ref, [...seen, name]) : fallback.trim(),
    );
  };
  return Object.fromEntries(Object.keys(vars).map((name) => [name, value(name, [])]));
};

/** theme.css custom properties per mode: light is `:root`, dark is `:root` then `.dark`, var() resolved. */
export const readTheme = (css: string): ThemeModes => {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const light = block(text, ":root");
  return { light: resolveVars(light), dark: resolveVars({ ...light, ...block(text, ".dark") }) };
};

/** One canvas surface's variables in one mode, without the `--<surface>-` prefix. */
export const surface = (vars: Vars, name: string): Vars =>
  Object.fromEntries(
    Object.entries(vars)
      .filter(([key]) => key.startsWith(`${name}-`))
      .map(([key, value]) => [key.slice(name.length + 1), value]),
  );

export const loadProfile = (path: string): ThemeModes => readTheme(readFileSync(path, "utf-8"));

export const defaultMode = (theme: ThemeModes): Mode => {
  const mode = theme.light["default-mode"] ?? "light";
  if (!(MODES as readonly string[]).includes(mode)) throw new Error(`--default-mode '${mode}' is not light or dark`);
  return mode as Mode;
};

const asMode = (text: string): Mode => {
  if (!(MODES as readonly string[]).includes(text)) throw new Error(`profile has no mode '${text}'; use light or dark`);
  return text as Mode;
};

const need = (vars: Vars, name: string): string => {
  const value = vars[name];
  if (value === undefined) throw new Error(`theme.css has no --${name}`);
  return value;
};

// ── Colour: CSS colour → hex, for Mermaid (hex only) ────────────────────────
const clamp = (x: number): number => Math.min(1, Math.max(0, x));
const byte = (x: number): string =>
  Math.round(clamp(x) * 255)
    .toString(16)
    .padStart(2, "0");
const toSrgb = (c: number): number => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
const unit = (text: string, scale: number): number =>
  text.endsWith("%") ? Number(text.slice(0, -1)) / 100 : Number(text) / scale;

const oklchHex = (L: number, C: number, h: number): string => {
  const rad = (h * Math.PI) / 180;
  const [a, b] = [C * Math.cos(rad), C * Math.sin(rad)];
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return `#${rgb.map((c) => byte(toSrgb(clamp(c)))).join("")}`;
};

/** A theme.css colour (#hex, oklch() or rgb()) as #rrggbb or #rrggbbaa. The producer fits OKLCH to sRGB first. */
export const toHex = (text: string): string => {
  const value = text.trim().toLowerCase();
  if (/^#[\da-f]{6}([\da-f]{2})?$/.test(value)) return value;
  const [, kind, body = ""] = /^(oklch|rgba?)\(([^()]+)\)$/.exec(value) ?? [];
  if (kind === undefined) throw new Error(`"${text}" is not a colour Mermaid can take`);
  const [coords = "", alphaText = "1"] = body.split("/").map((s) => s.trim());
  const parts = coords.split(/[\s,]+/).filter(Boolean);
  const [p0 = "", p1 = "", p2 = "", p3] = parts;
  const alpha = unit(p3 ?? alphaText, 1);
  const hex =
    kind === "oklch"
      ? oklchHex(unit(p0, 1), Number(p1), Number(p2))
      : `#${parts
          .slice(0, 3)
          .map((p) => byte(unit(p, 255)))
          .join("")}`;
  if (hex.includes("NaN")) throw new Error(`"${text}" is not a colour Mermaid can take`);
  return alpha < 1 ? hex + byte(alpha) : hex;
};

// ── Mermaid ─────────────────────────────────────────────────────────────────
const typed = (key: string, value: string): unknown => {
  if (value === "true" || value === "false") return value === "true";
  if (key.endsWith("Array")) return value.split(",").map((s) => s.trim());
  return value;
};

/** The fence frontmatter config: only the profile keys that hold in both modes. The fence pins
 * no theme, so the host's light or dark theme draws text, plain nodes and lines (DT-024). */
export const fenceConfig = (theme: ThemeModes, diagram: string): FenceConfig => {
  if (!/^[A-Za-z][\w-]*$/.test(diagram)) throw new Error(`'${diagram}' is not a Mermaid diagram type`);
  const light = surface(theme.light, "mermaid");
  const dark = surface(theme.dark, "mermaid");
  const same = (key: string): string => {
    const value = need(light, key);
    if (need(dark, key) !== value) throw new Error(`--mermaid-${key} differs between modes; a fence carries one value`);
    return value;
  };
  const config: FenceConfig = { themeVariables: {} };
  for (const key of FENCE_CONFIG) if (light[key] !== undefined) config[key] = same(key);
  for (const key of FENCE_VARIABLES) config.themeVariables[key] = typed(key, same(key));
  if (SVG_LABELS.has(diagram)) config.htmlLabels = false;
  const keys = KEYMAP[diagram];
  if (keys) {
    const { themeVariables, ...rest } = keys(fenceRoles(theme));
    Object.assign(config.themeVariables, themeVariables);
    Object.assign(config, rest);
  }
  return config;
};

// ── Fence roles (design-profiles DT-028) ────────────────────────────────────
/** One categorical slot's fence roles: each the same in both modes. */
export interface FenceSlot {
  fill: string;
  ink: string;
  border: string;
  paper: string;
  wash: string;
  tint: string;
}
export interface FenceRoles {
  line: string;
  lineInk: string;
  ink: string;
  halo: string;
  slots: FenceSlot[];
}
const FENCE_SLOT = /^fence-fill-(\d+)$/;

/** The profile's --mermaid-fence-* roles, which design-profiles builds identical in both modes. */
export const fenceRoles = (theme: ThemeModes): FenceRoles => {
  const light = surface(theme.light, "mermaid");
  const dark = surface(theme.dark, "mermaid");
  const role = (key: string): string => {
    const value = light[key];
    if (value === undefined)
      throw new Error(`theme.css has no --mermaid-${key}; rebuild the profile with design-profiles (DT-028)`);
    if (dark[key] !== value) throw new Error(`--mermaid-${key} differs between modes; a fence carries one value`);
    return toHex(value);
  };
  const ids = Object.keys(light)
    .map((k) => FENCE_SLOT.exec(k)?.[1])
    .filter((id): id is string => id !== undefined)
    .sort((a, b) => Number(a) - Number(b));
  if (!ids.length)
    throw new Error("theme.css has no --mermaid-fence-fill-NN; rebuild the profile with design-profiles (DT-028)");
  return {
    line: role("fence-line"),
    lineInk: role("fence-line-ink"),
    ink: role("fence-ink"),
    halo: role("fence-halo"),
    slots: ids.map((id) => ({
      fill: role(`fence-fill-${id}`),
      ink: role(`fence-ink-${id}`),
      border: role(`fence-border-${id}`),
      paper: role(`fence-paper-${id}`),
      wash: role(`fence-wash-${id}`),
      tint: role(`fence-tint-${id}`),
    })),
  };
};

/** The white outline the lint models behind text drawn straight on the page. */
const HALO = "#ffffff";
const halo = (selector: string): string =>
  `${selector} { paint-order: stroke; stroke: ${HALO}; stroke-width: 3px; stroke-linejoin: round; }`;
/** `prefix0` to `prefix(n-1)`, each from its index. */
const indexed = (prefix: string, n: number, fn: (i: number) => string): Record<string, string> =>
  Object.fromEntries(Array.from({ length: n }, (_, i) => [`${prefix}${i}`, fn(i)]));
/** Mermaid's cScale keys run 0 to 11. */
const SCALE = 12;

type Keys = { themeVariables: Record<string, unknown>; themeCSS?: string; c4?: Record<string, string> };

/** The Mermaid 12.4 keys each type paints, each from a both-mode fence role. A type absent
 * here keeps the host's theme. */
export const KEYMAP: Record<string, (r: FenceRoles) => Keys> = {
  // taskTextDarkColor colours text on active, done and crit bars and every label outside a
  // bar, on the section stripe, so every bar takes paper and one page ink reads on all.
  gantt: (r) => {
    const s = (i: number) => slotOf(r, i);
    return {
      themeVariables: {
        taskBkgColor: s(0).paper,
        taskBorderColor: s(0).border,
        taskTextColor: r.ink,
        activeTaskBkgColor: s(1).paper,
        activeTaskBorderColor: s(1).border,
        doneTaskBkgColor: s(2).paper,
        doneTaskBorderColor: s(2).border,
        critBkgColor: s(3).paper,
        critBorderColor: s(3).border,
        taskTextDarkColor: r.ink,
        sectionBkgColor: s(0).fill,
        altSectionBkgColor: s(1).fill,
        sectionBkgColor2: s(2).fill,
        gridColor: r.line,
      },
    };
  },
  kanban: (r) => ({
    themeVariables: {
      ...indexed("cScale", SCALE, (i) => slotOf(r, i).fill),
      ...indexed("cScaleLabel", SCALE, (i) => slotOf(r, i).ink),
      background: r.halo,
      nodeBorder: r.line,
      textColor: r.ink,
    },
  }),
  // Events draw at 120% brightness, so a timeline takes paper; the last label slot strokes
  // the axis, so it carries the line.
  timeline: (r) => ({
    themeVariables: {
      ...indexed("cScale", SCALE, (i) => slotOf(r, i).paper),
      ...indexed("cScaleLabel", SCALE, () => r.ink),
      [`cScaleLabel${SCALE - 1}`]: r.line,
    },
  }),
  // Sections draw at 0.6 opacity and leaves at 0.3 over them: wash fills.
  "treemap-beta": (r) => ({
    themeVariables: {
      ...indexed("cScale", SCALE, (i) => slotOf(r, i).wash),
      ...indexed("cScalePeer", SCALE, (i) => slotOf(r, i).border),
      ...indexed("cScaleLabel", SCALE, () => r.ink),
    },
  }),
  requirementDiagram: (r) => {
    const s = slotOf(r, 0);
    return {
      themeVariables: {
        mainBkg: s.fill,
        requirementBackground: s.fill,
        requirementBorderColor: s.border,
        requirementTextColor: s.ink,
        nodeBorder: s.border,
        nodeTextColor: s.ink,
        relationColor: r.line,
        lineColor: r.line,
        relationLabelColor: r.ink,
        textColor: r.ink,
        edgeLabelBackground: r.halo,
        requirementEdgeLabelBackground: r.halo,
      },
    };
  },
  "treeView-beta": (r) => ({
    themeVariables: { treeView: { labelColor: r.ink, lineColor: r.line } },
    themeCSS: halo(".treeView-node-label"),
  }),
  sequenceDiagram: (r) => ({
    themeVariables: {
      // actorTextColor also labels stick figures and symbol participants on the page, so
      // actor fill and text stay the host's; only the outline is set.
      actorBorder: r.line,
      actorLineColor: r.line,
      signalColor: r.line,
      // Notes and label boxes take a tint and leave their text to the host, which a host
      // such as MkDocs Material forces in each mode.
      noteBkgColor: slotOf(r, 1).tint,
      noteBorderColor: slotOf(r, 1).border,
      // The number badge is filled with signalColor, the line.
      sequenceNumberColor: r.lineInk,
      // labelBoxBorderColor also draws the alt and loop frame.
      labelBoxBkgColor: slotOf(r, 2).tint,
      labelBoxBorderColor: slotOf(r, 2).border,
      activationBkgColor: slotOf(r, 3).fill,
      activationBorderColor: slotOf(r, 3).border,
    },
  }),
  // C4's outline sits behind every text, which forces dark ink, so C4 takes paper.
  C4Context: (r) => ({
    themeVariables: {},
    c4: {
      person_bg_color: slotOf(r, 0).paper,
      person_border_color: slotOf(r, 0).border,
      system_bg_color: slotOf(r, 1).paper,
      system_border_color: slotOf(r, 1).border,
      external_system_bg_color: slotOf(r, 2).paper,
      external_system_border_color: slotOf(r, 2).border,
    },
    themeCSS: halo("text"),
  }),
};

/** Slot i of the profile's slots, wrapping past the last. */
const slotOf = (r: FenceRoles, i: number): FenceSlot => r.slots[i % r.slots.length] as FenceSlot;

/** The C4 elements the C4 key map colours. */
const C4_ELEMENTS = new Set(["Person", "System", "System_Ext"]);

/** C4 colours element text and relations only through body statements: one UpdateElementStyle
 * per element and one UpdateRelStyle per relation of the fence body given. */
export const bodyStyles = (theme: ThemeModes, body: string): string[] => {
  const r = fenceRoles(theme);
  const out: string[] = [];
  for (const line of body.split("\n")) {
    const el = /^\s*(\w+)\(\s*(\w+)/.exec(line);
    if (el && C4_ELEMENTS.has(el[1] as string)) out.push(`UpdateElementStyle(${el[2]}, $fontColor="${r.ink}")`);
    else if (el && /^(Person|System|Container|Component|Node|Deployment)/.test(el[1] as string))
      throw new Error(`body-styles has no fence colours for C4 ${el[1]}; use Person, System or System_Ext`);
    const rel = /^\s*(?:BiRel|Rel(?:_[UDLR]|_Up|_Down|_Left|_Right|_Back)?)\(\s*(\w+)\s*,\s*(\w+)/.exec(line);
    if (rel) out.push(`UpdateRelStyle(${rel[1]}, ${rel[2]}, $textColor="${r.ink}", $lineColor="${r.line}")`);
  }
  if (!out.length) throw new Error("body-styles found no C4 element or relation in the body");
  return out;
};

// Native remark configuration for the published CLI's --config.
export const lintConfig = (
  theme: ThemeModes,
): {
  plugins: [[string, { options: { canvas: { light: string; dark: string } } }]];
} => ({
  plugins: [
    [
      join(SCRIPT_DIR, "node_modules/@jpeakai/remark-lint-slopstopper/dist/src/remark/plugin.js"),
      {
        options: {
          canvas: {
            light: toHex(need(theme.light, "mermaid-background")),
            dark: toHex(need(theme.dark, "mermaid-background")),
          },
        },
      },
    ],
  ],
});

/** The categorical roots and each root's five shades, as hex, for one mode. */
export const palette = (theme: ThemeModes, mode: Mode) => {
  const vars = theme[mode];
  const ids = Object.keys(vars)
    .map((k) => /^categorical-(\d+)$/.exec(k)?.[1])
    .filter((id): id is string => id !== undefined)
    .sort((a, b) => Number(a) - Number(b));
  return {
    mode,
    canvas: toHex(need(vars, "mermaid-background")),
    foreground: toHex(need(vars, "foreground")),
    border: toHex(need(vars, "border-strong")),
    categorical: ids.map((id) => ({ id, color: toHex(need(vars, `categorical-${id}`)) })),
    shades: Object.fromEntries(
      ids.map((id) => [id, [1, 2, 3, 4, 5].map((j) => toHex(need(vars, `palette-${id}-${j}`)))]),
    ),
  };
};

/** The categorical slots whose root is the same in both modes, with its 16% tint. A fence is
 * drawn in either mode, so it uses only these (DT-024). */
export const sharedTints = (theme: ThemeModes): { root: string; tint: string }[] => {
  const light = surface(theme.light, "mermaid");
  const dark = surface(theme.dark, "mermaid");
  const shared = Object.keys(light)
    .map((k) => GROUP_TINT.exec(k)?.[1])
    .filter((id): id is string => id !== undefined)
    .sort((a, b) => Number(a) - Number(b))
    .filter((id) => light[`groupTint-${id}`] === dark[`groupTint-${id}`])
    .map((id) => ({ root: toHex(need(theme.light, `categorical-${id}`)), tint: need(light, `groupTint-${id}`) }));
  if (!shared.length) throw new Error("the profile has no --mermaid-groupTint-NN shared by both modes");
  return shared;
};

/** One classDef per group: the 16% tint as fill and the root as outline, with no color:, so labels
 * keep the host theme's text colour and the line suits both modes (DT-024). */
export const groupStyles = (theme: ThemeModes, names: readonly string[]): string[] => {
  const tints = sharedTints(theme);
  return names.map((name, i) => {
    if (!/^[A-Za-z_][\w-]*$/.test(name)) throw new Error(`'${name}' is not a classDef name`);
    const { root, tint } = tints[i % tints.length] as { root: string; tint: string };
    return `classDef ${name} fill:${tint},stroke:${root},stroke-width:2px`;
  });
};

/** A sequence diagram's boxes take each slot's fence tint as rgba(): `box` and `rect` reject
 * 8-digit hex. The fence tint keeps the line at 3:1 across the box on every page (DT-028). */
export const sequenceBoxes = (theme: ThemeModes, names: readonly string[]): string[] => {
  const { slots } = fenceRoles(theme);
  return names.map((name, i) => {
    const { tint } = slots[i % slots.length] as FenceSlot;
    const [r, g, b, a] = [1, 3, 5, 7].map((at) => Number.parseInt(tint.slice(at, at + 2), 16));
    return `box rgba(${r}, ${g}, ${b}, ${Math.round(((a ?? 255) / 255) * 100) / 100}) ${name}`;
  });
};

// ── CLI ─────────────────────────────────────────────────────────────────────
const HELP = [
  "Usage: design_profile.ts <command> [--design-profile NAME] [--diagram TYPE] [--mode light|dark] [--groups NAME,NAME,...] [--sequence]",
  "",
  "Read a design profile's theme.css (from the design-profiles skill) for Mermaid.",
  "With no --design-profile, .design-profiles/.default-profile names one.",
  "",
  "Commands:",
  "  status          Which theme.css resolves, or that the compiled OsakaNights applies",
  "  mermaid-config  Print the fence frontmatter config for --diagram: what holds in both modes, no theme",
  "  lint-config     Print native Slopstopper remark JSON configuration",
  "  palette         Print the categorical roots and their five shades as hex for --mode",
  "  group-styles    Print one classDef per --groups name: a 16% tint fill and its root outline",
  "  body-styles     Print a C4 fence's UpdateElementStyle and UpdateRelStyle lines for the body on stdin",
  "",
  "Options:",
  "  --design-profile NAME  Profile name; resolves ./.design-profiles, ~/.design-profiles, skill tiers,",
  "                        then a bundled theme (osakanights, v2ai)",
  "  --diagram TYPE         mermaid-config, required: the fence's diagram type as its first line names it,",
  "                        such as flowchart, stateDiagram-v2 or erDiagram",
  "  --mode MODE            palette: light or dark (default: the profile's --default-mode)",
  "  --groups NAME,...      group-styles: your own classDef names, comma-separated, such as web,orders,billing.",
  "                        Each takes the next shared palette colour, in order (default: group01..group10)",
  "  --sequence             group-styles: print sequence box lines; --groups are the box labels",
  "  -h, --help             Show this help and exit",
].join("\n");

type CliValues = { mode?: string; groups?: string; sequence?: boolean; diagram?: string; body?: string };

/** Group names from --groups, or the shared defaults group01..group10. */
const groupNames = (groups: string | undefined): string[] =>
  groups?.split(",").map((n) => n.trim()) ??
  Array.from({ length: 10 }, (_, i) => `group${String(i + 1).padStart(2, "0")}`);

/** Every command that reads a loaded theme: all of them except status. */
const themeCommand = (command: string, theme: ThemeModes, values: CliValues): string => {
  if (command === "lint-config") return JSON.stringify(lintConfig(theme), null, 2);
  if (command === "palette") {
    const mode = values.mode === undefined ? defaultMode(theme) : asMode(values.mode);
    return JSON.stringify(palette(theme, mode), null, 2);
  }
  // A fence is drawn in either mode, so its config and group lines take no --mode (DT-024).
  if (values.mode !== undefined) throw new Error(`${command} takes no --mode: a fence serves both modes`);
  if (command === "body-styles") return bodyStyles(theme, values.body ?? "").join("\n");
  if (command === "group-styles") {
    return (values.sequence ? sequenceBoxes : groupStyles)(theme, groupNames(values.groups)).join("\n");
  }
  if (values.diagram === undefined)
    throw new Error("mermaid-config needs --diagram TYPE: the config depends on the diagram type");
  return JSON.stringify(fenceConfig(theme, values.diagram), null, 2);
};

export const main = (
  argv: string[],
  roots: Roots = { project: process.cwd(), home: homedir() },
  stdin?: () => string,
): string => {
  const { values, positionals } = parseArgs({
    args: argv,
    options: {
      "design-profile": { type: "string" },
      diagram: { type: "string" },
      mode: { type: "string" },
      groups: { type: "string" },
      sequence: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: true,
    strict: true,
  });
  const command = positionals[0];
  if (values.help || command === undefined) return HELP;
  if (!["status", "mermaid-config", "lint-config", "palette", "group-styles", "body-styles"].includes(command))
    throw new Error(`unknown command '${command}'`);
  const path = resolveProfile(values["design-profile"] ?? null, SKILL, roots);
  if (command === "status") {
    return path === null
      ? "profile: compiled osakanights (resources/themes/osakanights/theme.css)"
      : `profile: ${path}`;
  }
  return themeCommand(command, loadProfile(path ?? PREBUILT_PROFILE), {
    ...values,
    body: command === "body-styles" ? stdin?.() : undefined,
  });
};

if (import.meta.main) {
  try {
    console.log(main(Bun.argv.slice(2), undefined, () => readFileSync(0, "utf-8")));
  } catch (err: unknown) {
    console.error(`error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
