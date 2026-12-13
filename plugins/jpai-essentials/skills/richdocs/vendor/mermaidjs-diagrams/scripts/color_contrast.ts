#!/usr/bin/env bun
// WCAG contrast ratio calculator + universal color parser.
//
// Two use cases:
//   1. Standalone CLI — LLM extracts colors from a screenshot (any CSS syntax)
//      and pipes them to this tool to get ratings.
//   2. Library — extractStyleDirectives() and wcagAssess() are exported for
//      scoring classDef/style/linkStyle directives in mermaid sources. The
//      diagram gates themselves run from @jpeakai/remark-lint-slopstopper (MJ-001 in
//      ../docs/adrs/).
//
// Universal parsing is delegated to colorjs.io, which accepts every CSS Color
// Level 4 syntax: hex, rgb(), hsl(), hwb(), lab(), lch(), oklab(), oklch(),
// color(display-p3 ...), named colors, and modern space-separated forms with
// alpha.
//
// Usage:
//   bun run color_contrast.ts <fg> <bg>
//   bun run color_contrast.ts "#ffffff" "#2563eb"
//   bun run color_contrast.ts "rgb(55 65 81)" "oklch(0.98 0 0)" --json
//   echo '[["#fff","#777"],["red","blue"]]' | bun run color_contrast.ts --stdin --json
//
// Exit codes: 0 all pairs pass AA (>= 4.5:1), 1 any pair fails, 2 usage error.

import Color from "colorjs.io";
import { parseArgs } from "node:util";

// ─── Types ───────────────────────────────────────────────────────────────────

export type WcagRating = "AAA" | "AA" | "AA Large" | "Fail";

export interface ContrastAssessment {
  foreground: string; // user-provided string
  background: string; // user-provided string
  foreground_hex: string; // normalized #rrggbb (or #rrggbbaa if alpha < 1)
  background_hex: string;
  ratio: number; // WCAG 2.x contrast ratio, 1..21, rounded to 2dp
  rating: WcagRating; // pass tier
  passes_aa_normal: boolean; // ratio >= 4.5
  passes_aa_large: boolean; // ratio >= 3
  passes_aaa_normal: boolean; // ratio >= 7
  apca_lc: number; // signed APCA Lc (-108..+106), rounded to 1dp
}

export interface StyleDirective {
  kind: "classDef" | "style" | "linkStyle" | "inlineClass";
  selector: string; // class name, node id, link index, or node id (for inlineClass)
  class_name?: string; // only for inlineClass: the class applied
  properties: Record<string, string>; // { fill: "#2563eb", color: "#fff", stroke: "..." }
  line: number; // 1-based line number in the source
}

// ─── Contrast math (all via colorjs.io) ──────────────────────────────────────

/** WCAG 2.1 contrast ratio in [1, 21]. Throws if either input can't be parsed. */
export function wcagRatio(fg: string, bg: string): number {
  const f = new Color(fg);
  const b = new Color(bg);
  // colorjs.io returns the ratio with numerator/denominator already ordered by
  // luminance, so the value is always >= 1.
  return f.contrast(b, "WCAG21");
}

/** APCA Lc value. Negative = dark text on light bg; positive = light on dark. */
export function apcaLc(fg: string, bg: string): number {
  return new Color(fg).contrast(new Color(bg), "APCA");
}

/**
 * Composite a (possibly translucent) foreground color over a background using
 * "simple alpha over" in gamma-encoded sRGB — the exact model browsers use for
 * `opacity` / rgba fills. Returns an opaque (or alpha-resolved) hex.
 *
 * This is what lets contrast be assessed for translucent Mermaid fills: a fill
 * like `#1d4ed836` has no contrast of its own until you know what page background
 * bleeds through it (`compositeOver("#1d4ed836", "#ffffff")` → the visible box).
 */
/**
 * True when a colour carries alpha < 1, so its rendered value depends on whatever
 * is painted behind it. Such a fill has no contrast of its own: it must be
 * composited over a known backdrop before it can be scored.
 */
export function isTranslucent(color: string): boolean {
  return alphaOf(color) < 1;
}

/** A colour's alpha channel, 0 (fully transparent) to 1 (opaque). */
export function alphaOf(color: string): number {
  const c = new Color(color).to("srgb");
  return c.alpha ?? 1;
}

export function compositeOver(fg: string, bg: string): string {
  const f = new Color(fg).to("srgb");
  const b = new Color(bg).to("srgb");
  const fa = f.alpha ?? 1;
  const ba = b.alpha ?? 1;
  const outA = fa + ba * (1 - fa);
  const ch = (i: number): number => {
    if (outA === 0) return 0;
    const fc = f.coords[i] ?? 0;
    const bc = b.coords[i] ?? 0;
    return (fa * fc + ba * (1 - fa) * bc) / outA;
  };
  // Format canonically as #rrggbb (or #rrggbbaa) — colorjs's hex formatter emits
  // short forms (#f00), which callers and tests don't expect.
  const hx = (v: number): string =>
    Math.round(Math.max(0, Math.min(1, v)) * 255)
      .toString(16)
      .padStart(2, "0");
  const base = `#${hx(ch(0))}${hx(ch(1))}${hx(ch(2))}`;
  return outA < 1 ? `${base}${hx(outA)}` : base;
}

/** Classify a WCAG ratio into the rating tier most commonly cited. */
export function wcagRating(ratio: number): WcagRating {
  if (ratio >= 7) return "AAA";
  if (ratio >= 4.5) return "AA";
  if (ratio >= 3) return "AA Large";
  return "Fail";
}

/** Normalize any CSS color to #rrggbb or #rrggbbaa. */
function toHex(color: string): string {
  // colorjs.io uses `null` coords for powerless channels (e.g. hue of a pure
  // gray in hsl). After converting to sRGB those map to 0 without ambiguity.
  const c = new Color(color).to("srgb");
  const rgb = c.coords.map((v) => Math.round(Math.max(0, Math.min(1, v ?? 0)) * 255));
  const a = c.alpha ?? 1;
  const hex = (n: number): string => n.toString(16).padStart(2, "0");
  const base = `#${hex(rgb[0] ?? 0)}${hex(rgb[1] ?? 0)}${hex(rgb[2] ?? 0)}`;
  return a < 1 ? `${base}${hex(Math.round(a * 255))}` : base;
}

/** Full assessment bundling ratio, rating, and per-tier pass/fail flags. */
export function wcagAssess(fg: string, bg: string): ContrastAssessment {
  const ratio = wcagRatio(fg, bg);
  const rounded = Math.round(ratio * 100) / 100;
  const apca = Math.round(apcaLc(fg, bg) * 10) / 10;
  return {
    foreground: fg,
    background: bg,
    foreground_hex: toHex(fg),
    background_hex: toHex(bg),
    ratio: rounded,
    rating: wcagRating(rounded),
    passes_aa_normal: rounded >= 4.5,
    passes_aa_large: rounded >= 3,
    passes_aaa_normal: rounded >= 7,
    apca_lc: apca,
  };
}

// ─── Mermaid style-directive extraction ──────────────────────────────────────

// Mermaid allows these style-bearing line forms:
//   classDef NAME  fill:#X,stroke:#Y,color:#Z,stroke-width:2px
//   style NODEID   fill:#X,stroke:#Y,color:#Z
//   linkStyle 0,1  stroke:#X,stroke-width:2px
//   A:::className                         (inline class application)
//   A[label]:::className --> B            (inline class during node declaration)
//
// We extract all of them. Downstream contrast auditors decide which pairs to
// check (fill×color for text, fill×stroke for border).

const CLASSDEF_RE = /^[ \t]*classDef\s+(\S+)\s+(.+?)\s*;?\s*$/i;
const STYLE_RE = /^[ \t]*style\s+(\S+)\s+(.+?)\s*;?\s*$/i;
const LINKSTYLE_RE = /^[ \t]*linkStyle\s+(\S+)\s+(.+?)\s*;?\s*$/i;
// Inline `:::className` — captures node id and the class applied.
// Matches:  A:::good   or   A[label]:::good   or   A("label"):::good
const INLINE_CLASS_RE = /([A-Za-z_][\w-]*)(?:\[[^\]]*\]|\([^)]*\)|\{[^}]*\}|>[^<]*)?:::([A-Za-z_][\w-]*)/g;

function parseProperties(raw: string): Record<string, string> {
  // Mermaid supports both `,` and `;` separators between properties. Values
  // never contain `,` or `;` in well-formed mermaid (hex colors, px units,
  // keywords), so simple split is safe.
  const props: Record<string, string> = {};
  for (const pair of raw.split(/[,;]/)) {
    const [k, ...rest] = pair.split(":");
    if (!k || rest.length === 0) continue;
    const key = k.trim().toLowerCase();
    const value = rest.join(":").trim();
    if (key && value) props[key] = value;
  }
  return props;
}

/**
 * Extract every style-bearing directive from a mermaid source. Returns them
 * with 1-based line numbers for reporting.
 */
const BLOCK_DIRECTIVES: ReadonlyArray<readonly [StyleDirective["kind"], RegExp]> = [
  ["classDef", CLASSDEF_RE],
  ["style", STYLE_RE],
  ["linkStyle", LINKSTYLE_RE],
];

/** The classDef, style or linkStyle directive a line declares, if any. */
function blockDirective(line: string, lineNo: number): StyleDirective | undefined {
  for (const [kind, re] of BLOCK_DIRECTIVES) {
    const m = re.exec(line);
    if (m) return { kind, selector: m[1] ?? "", properties: parseProperties(m[2] ?? ""), line: lineNo };
  }
  return undefined;
}

/** Inline `:::className` can occur on any line, so it is scanned separately. */
function inlineClasses(line: string, lineNo: number): StyleDirective[] {
  return [...line.matchAll(INLINE_CLASS_RE)].map((inlineMatch) => ({
    kind: "inlineClass" as const,
    selector: inlineMatch[1] ?? "",
    class_name: inlineMatch[2] ?? "",
    properties: {},
    line: lineNo,
  }));
}

export function extractStyleDirectives(source: string): StyleDirective[] {
  const out: StyleDirective[] = [];
  source.split("\n").forEach((line, i) => {
    const directive = blockDirective(line, i + 1);
    if (directive) out.push(directive);
    else out.push(...inlineClasses(line, i + 1));
  });
  return out;
}

// ─── CLI ─────────────────────────────────────────────────────────────────────

function printHelp(): void {
  console.log(`\
color_contrast.ts — WCAG contrast calculator (accepts any CSS color syntax)

Usage:
  bun run color_contrast.ts <foreground> <background> [--over <backdrop>] [--json]
  bun run color_contrast.ts --stdin [--json]

Examples:
  bun run color_contrast.ts "#ffffff" "#2563eb"
  bun run color_contrast.ts "rgb(55 65 81)" "oklch(0.98 0 0)" --json
  # Translucent fill: composite over the page bg first (light + dark)
  bun run color_contrast.ts "#36464e" "#1d4ed836" --over "#ffffff"
  echo '[["#fff","#777"],["red","blue"]]' | bun run color_contrast.ts --stdin --json

Output:
  Default: human-readable ratio + AA/AAA verdict + APCA Lc.
  --json:  machine-readable assessment object (or array for --stdin).
  --color: ANSI colour in the human-readable output (default: plain text).

Exit codes: 0 if ALL pairs pass AA (>= 4.5:1), 1 if any fail, 2 on usage error.`);
}

// Plain output by default (agents and captured logs read this more than terminals do); `--color` opts in.
function formatAssessment(a: ContrastAssessment, color = false): string {
  const paint = (code: string, s: string) => (color ? `\x1b[${code}m${s}\x1b[0m` : s);
  const tick = (ok: boolean) => (ok ? paint("32", "✓") : paint("31", "✗"));
  const r = a.ratio.toFixed(2);
  const apca = a.apca_lc.toFixed(1);
  const rating =
    a.rating === "AAA" || a.rating === "AA"
      ? paint("32", a.rating)
      : a.rating === "AA Large"
        ? paint("33", a.rating)
        : paint("31", a.rating);
  return [
    `${a.foreground} on ${a.background}`,
    `  ${a.foreground_hex} / ${a.background_hex}`,
    `  WCAG 2.1:  ${r}:1   ${rating}`,
    `  APCA Lc:   ${apca}`,
    `  ${tick(a.passes_aaa_normal)} AAA normal (≥7)    ${tick(a.passes_aa_normal)} AA normal (≥4.5)    ${tick(a.passes_aa_large)} AA large (≥3)`,
  ].join("\n");
}

// Drains a byte stream to text. The stream is only opened by the caller, so the
// process's stdin is never touched unless --stdin asks for it; tests pass a
// real in-memory stream so they never depend on whatever stdin the runner has.
export async function readStdin(stream: ReadableStream<Uint8Array> = Bun.stdin.stream()): Promise<string> {
  const chunks: Uint8Array[] = [];
  const decoder = new TextDecoder();
  for await (const chunk of stream) chunks.push(chunk);
  return chunks.map((c) => decoder.decode(c)).join("");
}

type CliValues = { json?: boolean; stdin?: boolean; over?: string; color?: boolean; help?: boolean };

/** Parsed CLI arguments, or the exit code for a usage error. */
function parseCli(argv: string[]): { values: CliValues; positionals: string[] } | number {
  try {
    const parsed = parseArgs({
      args: argv,
      options: {
        json: { type: "boolean", default: false },
        stdin: { type: "boolean", default: false },
        over: { type: "string" },
        color: { type: "boolean", default: false },
        help: { type: "boolean", short: "h", default: false },
      },
      allowPositionals: true,
      strict: true,
    });
    return { values: parsed.values, positionals: parsed.positionals };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`error: ${msg}`);
    printHelp();
    return 2;
  }
}

/** Assess every [fg, bg] pair in a JSON batch, or return the usage exit code. */
function assessBatch(raw: string): ContrastAssessment[] | number {
  let pairs: unknown;
  try {
    pairs = JSON.parse(raw);
  } catch (err) {
    console.error(`error: stdin is not valid JSON: ${(err as Error).message}`);
    return 2;
  }
  if (!Array.isArray(pairs)) {
    console.error("error: --stdin expects a JSON array of [fg, bg] pairs");
    return 2;
  }
  const results: ContrastAssessment[] = [];
  for (const [idx, entry] of pairs.entries()) {
    if (!Array.isArray(entry) || entry.length !== 2 || typeof entry[0] !== "string" || typeof entry[1] !== "string") {
      console.error(`error: pair ${idx} is not a [string, string] tuple`);
      return 2;
    }
    try {
      results.push(wcagAssess(entry[0], entry[1]));
    } catch (err) {
      console.error(`error: pair ${idx} (${entry[0]} / ${entry[1]}): ${(err as Error).message}`);
      return 2;
    }
  }
  return results;
}

// ── stdin mode: JSON array of [fg, bg] pairs in, array of assessments out ──
function runBatch(raw: string, values: CliValues): number {
  const results = assessBatch(raw);
  if (typeof results === "number") return results;
  if (values.json) {
    console.log(JSON.stringify(results, null, 2));
  } else {
    for (const a of results) {
      console.log(formatAssessment(a, Boolean(values.color)));
      console.log();
    }
  }
  return results.every((a) => a.passes_aa_normal) ? 0 : 1;
}

// --over <backdrop>: resolve translucency via the two-layer stack —
// bg composites over the backdrop, then fg composites over that. Lets you
// score a translucent fill (bg) under a translucent label (fg) on a page.
function assessPair(fg: string, bg: string, over: string | undefined): ContrastAssessment {
  if (!over) return wcagAssess(fg, bg);
  const backdrop = compositeOver(bg, over);
  return wcagAssess(compositeOver(fg, backdrop), backdrop);
}

// ── Pair mode: positional fg, bg ─────────────────────────────────────────
function runPair(positionals: string[], values: CliValues): number {
  const [fg, bg] = positionals;
  if (positionals.length !== 2 || fg === undefined || bg === undefined) {
    if (positionals.length === 0) {
      printHelp();
      return 2;
    }
    console.error(`error: expected 2 positional args (foreground, background), got ${positionals.length}`);
    return 2;
  }

  let assessment: ContrastAssessment;
  try {
    assessment = assessPair(fg, bg, values.over || undefined);
  } catch (err) {
    console.error(`error: could not parse colors: ${(err as Error).message}`);
    return 2;
  }

  if (values.json) {
    console.log(JSON.stringify(assessment, null, 2));
  } else {
    console.log(formatAssessment(assessment, Boolean(values.color)));
  }
  return assessment.passes_aa_normal ? 0 : 1;
}

// `readInput` is the --stdin source, called only when --stdin is given. The CLI
// reads the process's stdin; tests always inject their input so the batch path
// runs in-process, under coverage, independent of the test runner's own stdin.
export async function main(
  argv: string[] = Bun.argv.slice(2),
  readInput: () => Promise<string> = readStdin,
): Promise<number> {
  const parsed = parseCli(argv);
  if (typeof parsed === "number") return parsed;
  const { values, positionals } = parsed;
  if (values.help) {
    printHelp();
    return 0;
  }
  if (values.stdin) return runBatch(await readInput(), values);
  return runPair(positionals, values);
}

// Only run main() when executed directly, not when imported as a library.
// Top-level await rather than .then/.catch callbacks: the bootstrap runs only in
// a subprocess, where coverage cannot see it, so it adds no functions to miss.
if (import.meta.main) {
  try {
    process.exit(await main());
  } catch (err: unknown) {
    console.error(`fatal: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
