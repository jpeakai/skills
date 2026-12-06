/* A resolved shadcn/ui preset, written once as a seed.css (DT-006).
 *
 * The adapter (shadcn.ts) resolves a preset code through the network. This
 * module turns that snapshot into stated values, offline: every registry
 * colour, alpha, font and radius. The preset's chart-1 to chart-5 stay stated
 * for shadcn/ui alone; the walk stays brand-led (DT-027). Rebuilds then need
 * neither network nor packages.
 */
import { MODES, type Mode, parse_colour, parse_length, SYSTEM_MONO } from "./profiles.ts";

export interface PresetFont {
  font?: { family?: string; variable?: string; dependency?: string };
}
export interface PresetSnapshot {
  code: string;
  config: Record<string, unknown> & { fontHeading?: string };
  cssVars: {
    theme?: Record<string, string>;
    light: Record<string, string>;
    dark: Record<string, string>;
  };
  fonts: PresetFont[];
}

/** Check the shape the adapter returns before trusting it. */
export function as_snapshot(value: unknown): PresetSnapshot {
  const s = value as PresetSnapshot;
  if (!s || typeof s.code !== "string" || !s.cssVars?.light || !s.cssVars?.dark || !Array.isArray(s.fonts))
    throw new Error("error: a preset snapshot needs code, cssVars.light, cssVars.dark and fonts");
  for (const mode of MODES)
    for (const j of [1, 2, 3, 4, 5])
      if (!s.cssVars[mode][`chart-${j}`]) throw new Error(`error: preset ${s.code} has no ${mode} chart-${j}`);
  return s;
}

/** Each registry font's family by CSS variable, and its stylesheet URL. */
function registry_fonts(snapshot: PresetSnapshot): { families: Record<string, string>; urls: string[] } {
  const families: Record<string, string> = {};
  const urls: string[] = [];
  for (const item of snapshot.fonts) {
    const font = item.font ?? {};
    const dependency = font.dependency ?? "";
    if (!/^@fontsource(?:-variable)?\/[a-z0-9-]+$/.test(dependency))
      throw new Error(`error: unsupported font dependency: ${dependency}`);
    if (font.variable && font.family) families[font.variable] = font.family;
    const url = `https://cdn.jsdelivr.net/npm/${dependency}/index.css`;
    if (!urls.includes(url)) urls.push(url);
  }
  return { families, urls };
}

/** Font stacks and stylesheet URLs from the registry's font metadata. */
export function font_metadata(snapshot: PresetSnapshot): {
  fonts: Record<string, string>;
  urls: string[];
} {
  const { families, urls } = registry_fonts(snapshot);
  const body = families["--font-sans"] || families["--font-mono"] || families["--font-serif"];
  if (!body) throw new Error("error: preset is missing its body font metadata");
  if (
    snapshot.config.fontHeading !== undefined &&
    snapshot.config.fontHeading !== "inherit" &&
    !families["--font-heading"]
  )
    throw new Error("error: preset is missing its heading font metadata");
  return {
    fonts: {
      "font-sans": body,
      "font-heading": families["--font-heading"] ?? body,
      "font-mono": families["--font-mono"] ?? SYSTEM_MONO,
    },
    urls,
  };
}

/** The seed.css a preset resolves to: every registry value stated (DT-006). */
export function preset_seed_css(value: unknown): string {
  const snapshot = as_snapshot(value);
  const { fonts, urls } = font_metadata(snapshot);
  const vars = (mode: Mode) => snapshot.cssVars[mode];
  for (const mode of MODES)
    for (const [name, text] of Object.entries(vars(mode)))
      if (name === "radius") parse_length(text);
      else if (!text.startsWith("var(")) parse_colour(text);
  const line = (name: string, text: string) => `  --${name}: ${text};`;
  const root = [
    ...Object.entries(fonts).map(([name, text]) => line(name, text)),
    ...Object.entries(vars("light")).map(([name, text]) => line(name, text)),
  ];
  // .dark holds what differs at night; --primary is always restated, as only
  // a .dark fill stops curation solving the dark one (DT-003).
  const dark = Object.entries(vars("dark"))
    .filter(([name, text]) => name === "primary" || vars("light")[name] !== text)
    .map(([name, text]) => line(name, text));
  return [
    `/* shadcn/ui preset ${snapshot.code}, resolved once by init --preset (DT-006).`,
    " * Every value below is the registry's, stated; curation derives the rest offline.",
    ` * Preset options: ${JSON.stringify(snapshot.config)}`,
    " */",
    ...urls.map((url) => `@import url(${JSON.stringify(url)});`),
    "",
    `:root {\n${root.join("\n")}\n}`,
    "",
    `.dark {\n${dark.join("\n")}\n}`,
    "",
  ].join("\n");
}
