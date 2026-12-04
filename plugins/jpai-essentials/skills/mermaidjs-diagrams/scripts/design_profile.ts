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
/** Mermaid keys that are top-level config, not themeVariables. fontFamily is top-level
 * because Mermaid's directive sanitizer blanks any themeVariables value with a hyphen
 * (`-apple-system`, `sans-serif`), so a font there never reaches a Markdown fence. */
const CONFIG_KEYS = ["theme", "look", "layout", "fontFamily"];
/** Profile variables for the diagram source, never Mermaid config: the group tints (DT-023). */
const GROUP_TINT = /^groupTint-(\d+)$/;

export type Vars = Record<string, string>;
export type ThemeModes = Record<Mode, Vars>;
export interface Roots {
  project: string;
  home: string;
}
export interface MermaidConfig {
  theme: string;
  look?: string;
  layout?: string;
  fontFamily?: string;
  themeVariables: Record<string, unknown>;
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
/** Index of the next separator outside parentheses and quotes, or -1. */
const next = (text: string, sep: string, from: number): number => {
  let depth = 0;
  let quote = "";
  for (let i = from; i < text.length; i++) {
    const ch = text[i];
    if (quote) quote = ch === quote ? "" : quote;
    else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (ch === sep && depth === 0) return i;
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

/** The fence frontmatter config for one mode: `--mermaid-theme`, `-look`, `-layout`, `-fontFamily`, and every other
 * `--mermaid-*` as a themeVariable. A hyphen marks nesting: `xyChart-plotColorPalette`
 * is `themeVariables.xyChart.plotColorPalette`. The profile sets every key; this only reshapes. */
export const mermaidConfig = (theme: ThemeModes, mode: Mode): MermaidConfig => {
  const vars = surface(theme[mode], "mermaid");
  const themeVariables: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(vars)) {
    if (CONFIG_KEYS.includes(key) || GROUP_TINT.test(key)) continue;
    const path = key.split("-");
    const leaf = path.pop() ?? key;
    let node = themeVariables;
    for (const part of path) {
      node[part] ??= {};
      node = node[part] as Record<string, unknown>;
    }
    node[leaf] = typed(key, value);
  }
  const config: MermaidConfig = { theme: need(vars, "theme"), themeVariables };
  if (vars.look) config.look = vars.look;
  if (vars.layout) config.layout = vars.layout;
  if (vars.fontFamily) config.fontFamily = vars.fontFamily;
  return config;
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

/** One classDef per group: the root's 16% tint as fill, the root as outline. Labels keep the
 * theme's text colour, and the tint lets the canvas show through, so the line suits both modes.
 * A fence's frontmatter drops Mermaid's colour arrays, so this is how groups get the palette (DT-023). */
export const groupStyles = (theme: ThemeModes, mode: Mode, names: readonly string[]): string[] => {
  const vars = surface(theme[mode], "mermaid");
  const tints = Object.keys(vars)
    .map((k) => GROUP_TINT.exec(k)?.[1])
    .filter((id): id is string => id !== undefined)
    .sort((a, b) => Number(a) - Number(b));
  if (!tints.length)
    throw new Error("the profile has no --mermaid-groupTint-NN variables; rebuild it with design-profiles");
  return names.map((name, i) => {
    if (!/^[A-Za-z_][\w-]*$/.test(name)) throw new Error(`'${name}' is not a classDef name`);
    const id = tints[i % tints.length] as string;
    const root = toHex(need(theme[mode], `categorical-${id}`));
    return `classDef ${name} fill:${need(vars, `groupTint-${id}`)},stroke:${root},stroke-width:2px`;
  });
};

// ── CLI ─────────────────────────────────────────────────────────────────────
const HELP = [
  "Usage: design_profile.ts <command> [--design-profile NAME] [--mode light|dark]",
  "",
  "Read a design profile's theme.css (from the design-profiles skill) for Mermaid.",
  "With no --design-profile, .design-profiles/.default-profile names one.",
  "",
  "Commands:",
  "  status          Which theme.css resolves, or that the compiled OsakaNights applies",
  "  mermaid-config  Print fence frontmatter config (theme, look, layout, fontFamily, themeVariables) for --mode",
  "  lint-config     Print native Slopstopper remark JSON configuration",
  "  palette         Print the categorical roots and their five shades as hex for --mode",
  "  group-styles    Print one classDef per --groups name: the root's 16% tint fill and root outline",
  "",
  "Options:",
  "  --design-profile NAME  Profile name; resolves ./.design-profiles, ~/.design-profiles, skill tiers,",
  "                        then a bundled theme (osakanights, v2ai)",
  "  --mode MODE            light or dark (default: the profile's --default-mode)",
  "  --groups A,B,...       group-styles: classDef names, in palette order (default: group01..group10)",
  "  -h, --help             Show this help and exit",
].join("\n");

export const main = (argv: string[], roots: Roots = { project: process.cwd(), home: homedir() }): string => {
  const { values, positionals } = parseArgs({
    args: argv,
    options: {
      "design-profile": { type: "string" },
      mode: { type: "string" },
      groups: { type: "string" },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: true,
    strict: true,
  });
  const command = positionals[0];
  if (values.help || command === undefined) return HELP;
  if (!["status", "mermaid-config", "lint-config", "palette", "group-styles"].includes(command))
    throw new Error(`unknown command '${command}'`);
  const path = resolveProfile(values["design-profile"] ?? null, SKILL, roots);
  if (command === "status") {
    return path === null
      ? "profile: compiled osakanights (resources/themes/osakanights/theme.css)"
      : `profile: ${path}`;
  }
  const theme = loadProfile(path ?? PREBUILT_PROFILE);
  if (command === "lint-config") return JSON.stringify(lintConfig(theme), null, 2);
  const mode = values.mode === undefined ? defaultMode(theme) : asMode(values.mode);
  if (command === "palette") return JSON.stringify(palette(theme, mode), null, 2);
  if (command === "group-styles") {
    const names =
      values.groups?.split(",").map((n) => n.trim()) ??
      Array.from({ length: 10 }, (_, i) => `group${String(i + 1).padStart(2, "0")}`);
    return groupStyles(theme, mode, names).join("\n");
  }
  return JSON.stringify(mermaidConfig(theme, mode), null, 2);
};

if (import.meta.main) {
  try {
    console.log(main(Bun.argv.slice(2)));
  } catch (err: unknown) {
    console.error(`error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
