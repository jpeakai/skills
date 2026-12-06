/* seed.css in, theme.css out (DT-002, DT-003).
 *
 * The seed is a shadcn theme in miniature: `:root` for light and mode-free values,
 * `.dark` for what differs at night, `@import` for web fonts, and flat element
 * rules for layout. Curation (profiles.ts) holds its model in memory for one
 * build; this module parses the seed and writes the theme. Stated values come
 * back verbatim, `var()` relations included; everything else passes through.
 */
import {
  at,
  type Check,
  Curator,
  EXTENSIONS,
  LAYOUT,
  MODES,
  type Mode,
  PARAMETERS,
  pad,
  ROOTS,
  SHADCN,
  STATUS,
  type Seed,
  SURFACES,
  type Separation,
} from "./profiles.ts";

export type { Seed } from "./profiles.ts";

/** Blank comments out at equal length so offsets still index the source. */
const blank_comments = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));

const is_quote = (ch: string) => ch === '"' || ch === "'";
const depth_change = (ch: string) => (ch === "(" ? 1 : ch === ")" ? -1 : 0);

/** Index of the next separator outside parentheses and quotes, or -1. */
export function top_index(text: string, sep: string, from = 0): number {
  let depth = 0;
  let quote = "";
  for (let i = from; i < text.length; i++) {
    const ch = text.charAt(i);
    if (quote) quote = ch === quote ? "" : quote;
    else if (is_quote(ch)) quote = ch;
    else if (ch === sep && depth === 0) return i;
    else depth += depth_change(ch);
  }
  return -1;
}

/** Split on a separator outside parentheses and quotes. */
export function split_top(text: string, sep: string): string[] {
  const parts: string[] = [];
  let start = 0;
  for (let i = top_index(text, sep); i >= 0; i = top_index(text, sep, start)) {
    parts.push(text.slice(start, i));
    start = i + 1;
  }
  parts.push(text.slice(start));
  return parts.map((s) => s.trim()).filter(Boolean);
}

function declarations(body: string, selector: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const decl of split_top(body, ";")) {
    const m = /^--([\w-]+)\s*:\s*([\s\S]+)$/.exec(decl);
    if (!m) throw new Error(`error: ${selector} may only declare custom properties, found "${decl}"`);
    out[at(m, 1, `property name in "${decl}"`)] = at(m, 2, `value in "${decl}"`).trim();
  }
  return out;
}

/** Parse the @import at src[i] into seed.imports; returns the index after its semicolon. */
function parse_import(src: string, i: number, seed: Seed): number {
  const end = top_index(src, ";", i);
  const m = /url\(\s*["']?([^"')]+)["']?\s*\)/.exec(src.slice(i, end));
  if (end < 0 || !m) throw new Error("error: seed.css @import needs url(...);");
  seed.imports.push(at(m, 1, "@import url"));
  return end + 1;
}

/** Parse the flat rule at src[i] into the seed; returns the index after its closing brace. */
function parse_rule(text: string, src: string, i: number, chunk: number, seed: Seed): number {
  if (src.charAt(i) === "@")
    throw new Error(`error: seed.css supports only @import, found "${src.slice(i, src.indexOf("{", i)).trim()}"`);
  const open = src.indexOf("{", i);
  const close = src.indexOf("}", open);
  if (open < 0 || close < 0) throw new Error(`error: seed.css has an unclosed rule near "${src.slice(i, i + 40)}"`);
  const selector = src.slice(i, open).trim();
  const body = src.slice(open + 1, close);
  if (body.includes("{")) throw new Error(`error: seed.css rule "${selector}" nests a block; keep rules flat`);
  if (selector === ":root") Object.assign(seed.root, declarations(body, selector));
  else if (selector === ".dark") Object.assign(seed.dark, declarations(body, selector));
  else seed.rules.push(text.slice(chunk, close + 1).replace(/^\s*\n/, ""));
  return close + 1;
}

/** Parse seed.css: imports, :root, .dark and flat element rules (DT-003). */
export function parse_seed_css(text: string): Seed {
  const src = blank_comments(text);
  const seed: Seed = { imports: [], root: {}, dark: {}, rules: [] };
  let i = 0;
  let chunk = 0; // start of the source text (comments included) not yet emitted
  while (i < src.length) {
    while (i < src.length && /\s/.test(src.charAt(i))) i++;
    if (i >= src.length) break;
    i = chunk = src.startsWith("@import", i) ? parse_import(src, i, seed) : parse_rule(text, src, i, chunk, seed);
  }
  return seed;
}

/** The order theme.css writes its variables in, by section. */
export function sections(roles: string[]): [string, string[]][] {
  const known = new Set(roles);
  const pick = (names: string[]) => names.filter((n) => known.has(n));
  const categorical = Array.from({ length: ROOTS }, (_, i) => pad(i + 1)).flatMap((nn) => [
    `categorical-${nn}`,
    ...[1, 2, 3, 4, 5].map((j) => `palette-${nn}-${j}`),
  ]);
  const out: [string, string[]][] = [
    ["shadcn/ui variables (DT-007)", pick(SHADCN)],
    ["extensions in shadcn grammar (DT-007, DT-010 to DT-012)", pick(EXTENSIONS)],
    ["status colours (DT-013)", pick(STATUS)],
    ["categorical palette and shades (DT-014 to DT-016)", pick(categorical)],
    ["layout parameters (DT-003, DT-004)", pick(LAYOUT)],
    ...SURFACES.map(
      (s) =>
        [`${s} canvas (DT-017${s === "mermaid" ? ", DT-018" : ""})`, roles.filter((r) => r.startsWith(`${s}-`))] as [
          string,
          string[],
        ],
    ),
  ];
  const placed = new Set(out.flatMap(([, names]) => names));
  const stray = roles.filter((r) => !placed.has(r));
  if (stray.length) throw new Error(`error: roles with no theme.css section: ${stray.join(", ")}`);
  return out;
}

/** Custom properties a seed states that are neither roles nor parameters: passed through verbatim. */
export function pass_through(seed: Seed, roles: Set<string>, mode: Mode): [string, string][] {
  const decls = mode === "dark" ? seed.dark : seed.root;
  return Object.entries(decls).filter(([name]) => !roles.has(name) && !PARAMETERS.includes(name));
}

/** One section's lines in one mode; the layout section also carries the seed's pass-through variables. */
function section_lines(seed: Seed, curator: Curator, mode: Mode, title: string, names: string[]): string[] {
  const own = names.filter((n) => !(mode === "dark" && n === "default-mode"));
  if (!own.length) return [];
  const lines = [`  /* ${title} */`, ...own.map((name) => `  --${name}: ${curator.values[mode].get(name)?.css};`)];
  const extra = title.startsWith("layout") ? pass_through(seed, new Set(curator.roles()), mode) : [];
  if (extra.length) {
    lines.push("  /* passed through from seed.css (DT-003) */");
    for (const [name, value] of extra) lines.push(`  --${name}: ${value};`);
  }
  return lines;
}

/** Write the theme.css for a curated seed. */
export function theme_css(seed: Seed, curator: Curator): string {
  const roles = curator.roles();
  const blocks: string[] = [
    "/* theme.css, built by design-profiles from seed.css (DT-002). Edit the seed and rebuild; never edit this file. */",
    ...seed.imports.map((url) => `@import url(${JSON.stringify(url)});`),
  ];
  const modes: [Mode, string][] = [
    ["light", ":root"],
    ["dark", ".dark"],
  ];
  for (const [mode, selector] of modes) {
    const lines = sections(roles).flatMap(([title, names]) => section_lines(seed, curator, mode, title, names));
    blocks.push(`${selector} {\n${lines.join("\n")}\n}`);
  }
  for (let i = 1; i <= ROOTS; i++) {
    const nn = pad(i);
    blocks.push(
      `[data-chart-palette="${nn}"] {\n${[1, 2, 3, 4, 5].map((j) => `  --chart-${j}: var(--palette-${nn}-${j});`).join("\n")}\n}`,
    );
  }
  blocks.push(
    "body { font-family: var(--font-sans); }",
    "h1, h2, h3, h4, h5, h6 { font-family: var(--font-heading); }",
  );
  if (seed.rules.length)
    blocks.push(`/* layout rules passed through from seed.css (DT-003) */\n${seed.rules.join("\n").trim()}`);
  return `${blocks.join("\n\n")}\n`;
}

export interface Built {
  seed: Seed;
  curator: Curator;
  css: string;
  checks: Check[];
  separation: Separation[];
}

/** Curate a seed.css into theme.css, all in memory (DT-002). */
export function build_theme(text: string): Built {
  const seed = parse_seed_css(text);
  const curator = new Curator(seed).run();
  for (const mode of MODES)
    if (mode === "dark" && seed.dark["brand-hue"] !== undefined)
      throw new Error("error: --brand-hue is mode-free; state it in :root");
  return {
    seed,
    curator,
    css: theme_css(seed, curator),
    checks: curator.checks(),
    separation: curator.separation(),
  };
}

/** Report lines: defects fail the build, choices and colour-vision separation inform (DT-008). */
export function report_lines(built: Built): string[] {
  return [
    ...built.checks
      .filter((c) => c.verdict !== "pass")
      .map((c) => `${c.verdict.padEnd(7)} --${c.text} on --${c.on} ${c.mode} ${c.ratio}:1 (target ${c.target}:1)`),
    ...built.separation.map(
      (s) =>
        `cvd     ${s.mode} ${s.kind}: closest adjacent pair --${s.pair[0]} / --${s.pair[1]}, OKLab distance ${s.distance}`,
    ),
  ];
}
