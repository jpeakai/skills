import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { read_theme } from "./profile_resolver.ts";
import { EXAMPLES_DIR, examples, parse_colour, required, SCRIPTS_DIR, SHADCN } from "./profiles.ts";
import { build_theme, parse_seed_css, pass_through, report_lines, sections, split_top } from "./seed_css.ts";

const example = (brand: string) => readFileSync(join(EXAMPLES_DIR, brand, "seed.css"), "utf8");
const BRANDS = ["fernline", "freshgreens", "locomotif", "osakanights", "v2ai"];
const ENTERPRISES = ["anthropic", "aws", "azure", "databricks", "google", "openai", "snowflake"].map(
  (brand) => `enterprises/${brand}`,
);

describe("parse_seed_css (DT-003)", () => {
  test("reads imports, :root, .dark and flat rules, ignoring comments", () => {
    const seed = parse_seed_css(`/* a; comment { } */
@import url("https://example.test/a.css");
@import url(https://example.test/b.css);
:root { --primary: #123456; --font-sans: "A; B", sans-serif; --x: url(a;b) }
.dark { --primary: #abcdef; }
main h1 { font-weight: 700; }
`);
    expect(seed.imports).toEqual(["https://example.test/a.css", "https://example.test/b.css"]);
    expect(seed.root).toEqual({
      primary: "#123456",
      "font-sans": '"A; B", sans-serif',
      x: "url(a;b)",
    });
    expect(seed.dark).toEqual({ primary: "#abcdef" });
    expect(seed.rules).toEqual(["main h1 { font-weight: 700; }"]);
    expect(split_top("a; (b; c); 'd;e'", ";")).toEqual(["a", "(b; c)", "'d;e'"]);
  });
  test("rejects what a seed cannot express", () => {
    expect(() => parse_seed_css("@media print { a { b: c } }")).toThrow("only @import");
    expect(() => parse_seed_css("@import 'x.css';")).toThrow("needs url");
    expect(() => parse_seed_css(":root { color: red; }")).toThrow("only declare custom properties");
    expect(() => parse_seed_css("main { a { b: c } }")).toThrow("nests a block");
    expect(() => parse_seed_css("main { color: red;")).toThrow("unclosed rule");
  });
});

describe("theme.css (DT-002, DT-007, DT-017)", () => {
  const seed = `@import url("https://example.test/font.css");
:root { --primary: #3366cc; --measure: 60ch; --link: var(--foreground); }
.dark { --measure: 70ch; }
main { max-width: var(--measure); }`;
  const built = build_theme(seed);
  const theme = read_theme(built.css, { resolve: false });
  test("is a shadcn superset in both modes", () => {
    for (const mode of ["light", "dark"] as const)
      for (const name of [...SHADCN, "radius", "font-sans", "font-heading", "font-mono"])
        expect(theme[mode][name]).toBeDefined();
    expect(built.css).toContain('@import url("https://example.test/font.css");');
    expect(built.css).toContain('[data-chart-palette="10"] {\n  --chart-1: var(--palette-10-1);');
    expect(built.css).toContain("body { font-family: var(--font-sans); }");
  });
  test("states values verbatim and passes layout through", () => {
    expect(theme.light.link).toBe("var(--foreground)");
    expect(theme.light.measure).toBe("60ch");
    expect(theme.dark.measure).toBe("70ch");
    expect(built.css).toContain("main { max-width: var(--measure); }");
    expect(pass_through(built.seed, new Set(built.curator.roles()), "light")).toEqual([["measure", "60ch"]]);
  });
  test("applies the non-colour defaults (DT-004)", () => {
    expect(theme.light.radius).toBe("12px");
    expect(theme.light.pill).toBe("999px");
    expect(theme.light["default-mode"]).toBe("light");
    expect(built.css.split(".dark {")[1]).not.toContain("--default-mode");
    expect(theme.light["font-mono"]).toBe("ui-monospace, 'SF Mono', Menlo, Consolas, monospace");
  });
  test("paints every surface with explicit hex colours per mode", () => {
    for (const mode of ["light", "dark"] as const)
      for (const surface of ["plotly", "cytoscape", "drawio", "mermaid"]) {
        const keys = Object.keys(theme[mode]).filter((k) => k.startsWith(`${surface}-`));
        expect(keys.length).toBeGreaterThan(5);
      }
    expect(theme.light["plotly-colorway-03"]).toMatch(/^#[\da-f]{6}$/);
    expect(theme.dark["drawio-stencil-10-fontColor"]).toMatch(/^#(000000|ffffff)$/);
    expect(theme.light["deckgl-background"]).toMatch(/^rgb\(\d+ \d+ \d+ \/ 1\)$/);
  });
  test("every section is placed, and an unplaced role fails", () => {
    expect(sections(built.curator.roles()).flatMap(([, n]) => n)).toHaveLength(built.curator.roles().length);
    expect(() => sections(["mystery"])).toThrow("no theme.css section");
  });
  test("reports choices and colour-vision separation as information", () => {
    const lines = report_lines(build_theme(":root { --primary: #3366cc; --muted-foreground: #bbbbbb; }"));
    expect(lines.some((l) => l.startsWith("choice  --muted-foreground on --background light"))).toBe(true);
    expect(lines.filter((l) => l.startsWith("cvd")).length).toBe(6);
    expect(() => build_theme(":root { --primary: #123456; } .dark { --brand-hue: 3; }")).toThrow("mode-free");
  });
});

describe("Mermaid 12 (DT-018, DT-022, DT-023)", () => {
  const keys: string[] = JSON.parse(
    readFileSync(join(SCRIPTS_DIR, "testdata/mermaid-12.4-colour-keys.json"), "utf8"),
  ).keys;
  const theme = read_theme(build_theme(":root { --primary: #3366cc; }").css);
  test("sets every colour variable of the base and redux themes, as hex", () => {
    for (const mode of ["light", "dark"] as const)
      for (const key of keys) {
        const value = theme[mode][`mermaid-${key}`];
        expect(value, key).toBeDefined();
        if (key !== "xyChart-plotColorPalette") expect(value, key).toMatch(/^#[\da-f]{6}$/);
      }
  });
  test("pins theme, look and layout, and carries the palette in the cycle's place", () => {
    // base in both modes: the only theme that paints no colour of its own in a fence.
    expect(theme.light["mermaid-theme"]).toBe("base");
    expect(theme.dark["mermaid-theme"]).toBe("base");
    expect(theme.light["mermaid-dropShadow"]).toBe("none");
    expect(theme.dark["mermaid-nodeShadow"]).toBe("false");
    expect(theme.light["mermaid-look"]).toBe("neo");
    expect(theme.dark["mermaid-layout"]).toBe("elk");
    expect(theme.dark["mermaid-darkMode"]).toBe("true");
    expect(theme.light["mermaid-useGradient"]).toBe("false");
    for (let i = 0; i < 12; i++) {
      const nn = String((i % 10) + 1).padStart(2, "0");
      expect(theme.light[`mermaid-cScale${i}`]).toBe(parse_colour(required(theme.light[`categorical-${nn}`], nn)).hex);
      expect(theme.light[`mermaid-pie${i + 1}`]).toBe(theme.light[`mermaid-cScale${i}`]);
    }
    for (const mode of ["light", "dark"] as const) {
      // A fence's frontmatter drops arrays, so the profile sets none (DT-023).
      expect(theme[mode]["mermaid-borderColorArray"]).toBeUndefined();
      expect(theme[mode]["mermaid-bkgColorArray"]).toBeUndefined();
      for (let i = 1; i <= 10; i++) {
        const nn = String(i).padStart(2, "0");
        // The root at the primary-subtle alpha, 0.16 (0x29).
        expect(theme[mode][`mermaid-groupTint-${nn}`]).toBe(
          `${parse_colour(required(theme[mode][`categorical-${nn}`], nn)).hex}29`,
        );
      }
    }
    expect(required(theme.light["mermaid-xyChart-plotColorPalette"], "plot palette").split(",")[1]).toBe(
      theme.light["mermaid-cScale1"],
    );
  });
});

describe("example seeds (DT-019)", () => {
  test("every shipped seed is found, grouped ones by their path (DT-028)", () => {
    expect(Object.keys(examples()).sort()).toEqual([...BRANDS, ...ENTERPRISES].sort());
  });
  test("the enterprise seeds state no contrast miss (DT-028)", () => {
    for (const brand of ENTERPRISES)
      expect(
        build_theme(example(brand)).checks.filter((c) => c.verdict !== "pass"),
        brand,
      ).toEqual([]);
  });
  test("every example builds with no defect", () => {
    for (const brand of [...BRANDS, ...ENTERPRISES]) {
      const built = build_theme(example(brand));
      expect(
        built.checks.filter((c) => c.verdict === "defect"),
        brand,
      ).toEqual([]);
    }
  });
  test("osakanights and v2ai render exactly as before, colour for colour", () => {
    const fixture = JSON.parse(readFileSync(join(SCRIPTS_DIR, "testdata/exact-brands.json"), "utf8")).brands;
    for (const brand of ["osakanights", "v2ai"]) {
      const theme = read_theme(build_theme(example(brand)).css);
      for (const mode of ["light", "dark"] as const)
        for (const [name, expected] of Object.entries(fixture[brand][mode] as Record<string, string>))
          expect(parse_colour(theme[mode][name] ?? "").hex, `${brand} ${mode} --${name}`).toBe(expected);
    }
  });
  test("the scraped brands state little beyond colour, fonts and layout", () => {
    const allowed = new Set(["primary", "default-mode", "font-heading", "font-sans", "font-mono", "radius"]);
    for (const brand of ["fernline", "freshgreens", "locomotif"]) {
      const seed = parse_seed_css(example(brand));
      const stated = [...Object.keys(seed.root), ...Object.keys(seed.dark)].filter((n) => !allowed.has(n));
      expect(stated, brand).toEqual([]);
    }
  });
});
