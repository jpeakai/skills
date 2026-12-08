import { describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, utimesSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  at,
  best_text,
  brightened,
  composite,
  contrast,
  Curator,
  cvd_distance,
  EXAMPLES_DIR,
  FENCE_PAGES,
  exact_oklch,
  fit_srgb,
  GOLDEN_ANGLE,
  GROUNDS,
  grey,
  hex_of,
  LINE_AA,
  lin_rgb,
  main,
  max_chroma,
  mod360,
  oklch_of,
  parse_colour,
  parse_length,
  rgb_text,
  round,
  SCRIPTS_DIR,
  SHADE_RATIOS,
  TEXT_AA,
} from "./profiles.ts";
import { parse_seed_css } from "./seed_css.ts";

const SCRATCH = resolve(SCRIPTS_DIR, "../../../tmp/design-profiles-tests");
const scratch = () => {
  mkdirSync(SCRATCH, { recursive: true });
  return mkdtempSync(join(SCRATCH, "profiles-"));
};
const curate = (css: string) => new Curator(parse_seed_css(css)).run();
const one = curate(":root { --primary: #3366cc; }");
const hex = (c: Curator, role: string, mode: "light" | "dark") => c.values[mode].get(role)?.hex ?? "";
const css = (c: Curator, role: string, mode: "light" | "dark") => c.values[mode].get(role)?.css ?? "";
const capture = () => {
  const lines: string[] = [];
  return { lines, log: (line: string) => lines.push(line) };
};

describe("colour maths (DT-009)", () => {
  test("rounds halves to even, as 8-bit channels need", () => {
    expect(round(0.5)).toBe(0);
    expect(round(1.5)).toBe(2);
    expect(round(2.345, 2)).toBe(2.35);
  });
  test("wraps hues into [0, 360)", () => {
    expect(mod360(-30)).toBe(330);
    expect(mod360(725)).toBe(5);
  });
  test("white, black and a known grey convert both ways", () => {
    expect(hex_of([1, 0, 0])).toBe("#ffffff");
    expect(hex_of([0, 0, 0])).toBe("#000000");
    expect(oklch_of("#ffffff")[0]).toBeCloseTo(1, 6);
    expect(hex_of(oklch_of("#3366cc"))).toBe("#3366cc");
  });
  test("WCAG contrast is 21:1 for black on white and symmetric", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 6);
    expect(contrast("#777777", "#ffffff")).toBeCloseTo(contrast("#ffffff", "#777777"), 12);
  });
  test("best text is whichever of black and white reads better", () => {
    expect(best_text("#ffff00")).toBe("#000000");
    expect(best_text("#000080")).toBe("#ffffff");
  });
  test("composites alpha over a ground", () => {
    expect(composite("#00000080", "#ffffff")).toBe("#7f7f7f");
    expect(composite("#123456", "#ffffff")).toBe("#123456");
  });
  test("fits to sRGB by reducing chroma only", () => {
    const [L, C, h] = fit_srgb([0.7, 0.4, 150]);
    expect([L, h]).toEqual([0.7, 150]);
    expect(C).toBeLessThan(0.4);
    expect(lin_rgb([L, C, h]).every((c) => c >= 0 && c <= 1)).toBe(true);
    expect(fit_srgb([0.5, 0.01, 40])).toEqual([0.5, 0.01, 40]);
    expect(max_chroma(0, 10)).toBe(0);
  });
  test("exact coordinates round-trip a stated hex", () => {
    const lch = exact_oklch("#3366cc");
    expect(hex_of(lch)).toBe("#3366cc");
    expect(lch.every((x) => String(x).split(".")[1]?.length ?? 0 <= 8)).toBe(true);
  });
  test("parses every colour literal a seed may state", () => {
    expect(parse_colour("#abc").hex).toBe("#aabbcc");
    expect(parse_colour("#abcd").hex).toBe("#aabbccdd");
    expect(parse_colour("#AABBCCFF").hex).toBe("#aabbcc");
    expect(parse_colour("white").hex).toBe("#ffffff");
    expect(parse_colour("transparent").hex).toBe("#00000000");
    expect(parse_colour("oklch(100% 0 0)").hex).toBe("#ffffff");
    expect(parse_colour("oklch(1 0 0 / 10%)").hex).toBe("#ffffff1a");
    expect(parse_colour("oklch(0.5 0.1 -20)").lch?.[2]).toBe(340);
    expect(parse_colour("rgb(255 0 0)").hex).toBe("#ff0000");
    expect(parse_colour("rgba(0, 0, 255, 0.5)").hex).toBe("#0000ff80");
    expect(parse_colour("rgb(100% 0% 0% / 50%)").hex).toBe("#ff000080");
    for (const bad of ["red", "oklch(1 0)", "oklch(a b c)", "rgb(1 2 x)", "oklch(1 0 0 / 1 / 2)"])
      expect(() => parse_colour(bad)).toThrow();
  });
  test("accepts plain CSS lengths only", () => {
    expect(parse_length(" 0 ")).toBe("0");
    expect(parse_length("0.45rem")).toBe("0.45rem");
    expect(() => parse_length("calc(1px)")).toThrow("unsupported length");
  });
  test("writes deck.gl colours as rgb() with alpha", () => {
    expect(rgb_text("#ff000080")).toBe("rgb(255 0 0 / 0.502)");
    expect(rgb_text("#ffffff")).toBe("rgb(255 255 255 / 1)");
  });
  test("a dichromat cannot tell red from green as well as a trichromat", () => {
    const [red, green] = [oklch_of("#cc3333"), oklch_of("#33aa33")];
    const normal = Math.hypot(red[0] - green[0], red[1] - green[1], red[2] - green[2]);
    expect(cvd_distance("#cc3333", "#33aa33", "deuteranopia")).toBeLessThan(normal);
    expect(cvd_distance("#123456", "#123456", "protanopia")).toBe(0);
  });
});

describe("neutrals and borders (DT-010, DT-011)", () => {
  test("page and text are pure greys from each mode's reference plus offsets", () => {
    const expected = {
      light: { background: 0.97, foreground: 0.07, "muted-foreground": 0.32 },
      dark: { background: 0.15, foreground: 1, "muted-foreground": 0.8 },
    };
    for (const mode of ["light", "dark"] as const)
      for (const [role, L] of Object.entries(expected[mode])) expect(hex(one, role, mode)).toBe(hex_of(grey(L)));
  });
  test("card and muted are the nearest step from the page reaching shadcn's separation", () => {
    // [role, mode, direction from the page, target ratio]
    const cases: [string, "light" | "dark", number, number][] = [
      ["card", "dark", 1, 1.1],
      ["muted", "dark", 1, 1.3],
      ["muted", "light", -1, 1.1],
    ];
    for (const [role, mode, dir, target] of cases) {
      const page = hex(one, "background", mode);
      const value = hex(one, role, mode);
      expect(contrast(value, page)).toBeGreaterThanOrEqual(target);
      const [L] = oklch_of(value);
      expect(Math.sign(L - oklch_of(page)[0])).toBe(dir);
      const byte = Number.parseInt(value.slice(1, 3), 16) - dir;
      const closer = `#${byte.toString(16).padStart(2, "0").repeat(3)}`;
      expect(contrast(closer, page)).toBeLessThan(target);
    }
    // light card cannot pass white: it stops there, as shadcn's card does on a white page
    expect(hex(one, "card", "light")).toBe("#ffffff");
  });
  test("a stated page moves its neighbours and tints them (DT-005)", () => {
    const slate = curate(":root { --primary: #3366cc; --background: #f8fafc; } .dark { --background: #0f172a; }");
    const [, pageC, pageH] = oklch_of("#0f172a");
    for (const role of ["card", "muted", "muted-foreground"]) {
      const [, c, h] = oklch_of(hex(slate, role, "dark"));
      expect(c).toBeGreaterThan(0.01);
      expect(Math.abs(h - pageH)).toBeLessThan(3);
      expect(c).toBeLessThanOrEqual(pageC + 1e-3);
    }
    expect(contrast(hex(slate, "card", "dark"), "#0f172a")).toBeGreaterThanOrEqual(1.1);
    const black = curate(":root { --primary: #3366cc; } .dark { --background: #000000; }");
    expect(contrast(hex(black, "muted", "dark"), "#000000")).toBeGreaterThanOrEqual(1.3);
    expect(contrast(hex(black, "muted", "dark"), hex(black, "card", "dark"))).toBeGreaterThan(1.1);
  });
  test("faint-foreground is the grey nearest the ground reaching 4.5:1 on every ground", () => {
    for (const mode of ["light", "dark"] as const) {
      const grounds = GROUNDS.map((g) => hex(one, g, mode));
      const faint = hex(one, "faint-foreground", mode);
      expect(Math.min(...grounds.map((g) => contrast(faint, g)))).toBeGreaterThanOrEqual(4.5);
      const L = oklch_of(faint)[0];
      const closer = hex_of(grey(L + (mode === "dark" ? -0.005 : 0.005)));
      expect(Math.min(...grounds.map((g) => contrast(closer, g)))).toBeLessThan(4.5);
    }
  });
  test("border is the foreground at 14% alpha, solid in light and translucent in dark; border-strong and input are an opaque grey at 3:1", () => {
    expect(hex(one, "border", "light")).toBe(
      composite(`${hex(one, "foreground", "light")}24`, hex(one, "background", "light")),
    );
    expect(hex(one, "border", "dark")).toBe(`${hex(one, "foreground", "dark")}24`);
    for (const mode of ["light", "dark"] as const) {
      const strong = hex(one, "border-strong", mode);
      expect(oklch_of(strong)[1]).toBeLessThan(1e-6);
      for (const g of GROUNDS) expect(contrast(strong, hex(one, g, mode))).toBeGreaterThanOrEqual(3);
      expect(hex(one, "input", mode)).toBe(strong);
    }
    expect(hex(one, "border-strong", "light")).toBe("#868686");
    expect(hex(one, "border-strong", "dark")).toBe("#6f6f6f");
  });
});

describe("brand roles (DT-004, DT-012)", () => {
  test("a stated fill is verbatim; the dark fill is solved from it", () => {
    expect(css(one, "primary", "light")).toBe("#3366cc");
    const dark = hex(one, "primary", "dark");
    expect(contrast(dark, best_text(dark))).toBeGreaterThanOrEqual(7);
    for (const g of GROUNDS) expect(contrast(dark, hex(one, g, "dark"))).toBeGreaterThanOrEqual(3);
    expect(oklch_of(dark)[2]).toBeCloseTo(oklch_of("#3366cc")[2], 0);
  });
  test("text on the fill, links, washes, selection and ring", () => {
    for (const mode of ["light", "dark"] as const) {
      const fill = hex(one, "primary", mode);
      expect(hex(one, "primary-foreground", mode)).toBe(best_text(fill));
      expect(hex(one, "primary-subtle", mode)).toBe(composite(`${fill}29`, hex(one, "background", mode)));
      for (const g of GROUNDS) {
        expect(contrast(hex(one, "link", mode), hex(one, g, mode))).toBeGreaterThanOrEqual(4.5);
        expect(contrast(hex(one, "ring", mode), hex(one, g, mode))).toBeGreaterThanOrEqual(3);
        expect(contrast(hex(one, "primary-border", mode), hex(one, g, mode))).toBeGreaterThanOrEqual(3);
      }
      const [L, C, h] = one.values[mode].get("selected")?.lch ?? [0, 0, 0];
      const reference = mode === "dark" ? 0.15 : 0.97;
      expect(Math.abs(L - reference)).toBeCloseTo(0.07, 2);
      expect(C).toBe(Math.min(max_chroma(L, h), exact_oklch("#3366cc")[1] * 0.444));
      expect(h).toBeCloseTo(exact_oklch("#3366cc")[2], 0);
      expect(hex(one, "secondary", mode)).toBe(hex(one, "selected", mode));
      expect(hex(one, "card-foreground", mode)).toBe(hex(one, "foreground", mode));
    }
  });
  test("a bare hue takes its cusp, the most colourful in-gamut point", () => {
    const hue = curate(":root { --brand-hue: 145; }");
    expect(hue.accent.light[1]).toBeCloseTo(max_chroma(hue.accent.light[0], 145), 9);
    for (const L of [0.3, 0.5, 0.9]) expect(max_chroma(L, 145)).toBeLessThanOrEqual(hue.accent.light[1]);
  });
  test("a seed needs one colour, and only one form of it", () => {
    expect(() => curate(":root { --radius: 4px; }")).toThrow("must state --primary");
    expect(() => curate(":root { --primary: #123456; --brand-hue: 40; }")).toThrow("choose one");
    expect(() => curate(":root { --brand-hue: teal; }")).toThrow("degrees");
    expect(() => curate(":root { --primary: 12px; }")).toThrow("not a colour");
  });
});

describe("status colours (DT-013)", () => {
  test("conventional hues at AA on every ground, chroma capped", () => {
    for (const [role, hue] of [
      ["destructive", 25],
      ["status-warning", 75],
      ["status-good", 148],
    ] as const)
      for (const mode of ["light", "dark"] as const) {
        const value = one.values[mode].get(role);
        expect(value?.lch?.[2]).toBe(hue);
        expect(value?.lch?.[1]).toBeLessThanOrEqual(0.18);
        for (const g of GROUNDS) expect(contrast(value?.hex ?? "", hex(one, g, mode))).toBeGreaterThanOrEqual(4.5);
      }
  });
});

describe("the Golden Walk and shades (DT-014, DT-015)", () => {
  test("ten roots at golden-angle steps from the fill, holding its lightness", () => {
    const fill = one.values.light.get("primary")?.lch ?? [0, 0, 0];
    for (let i = 0; i < 10; i++) {
      const lch = one.values.light.get(`categorical-${String(i + 1).padStart(2, "0")}`)?.lch ?? [0, 0, 0];
      expect(lch[0]).toBe(fill[0]);
      expect(lch[2]).toBeCloseTo(mod360(fill[2] + i * GOLDEN_ANGLE), 9);
      expect(lch[1]).toBeLessThanOrEqual(fill[1]);
    }
  });
  test("each root's five shades follow the reference ratios; chart-N is root 01's", () => {
    for (const nn of ["01", "07"]) {
      const root = one.values.dark.get(`categorical-${nn}`)?.lch ?? [0, 0, 0];
      for (let j = 1; j < 5; j++) {
        const [sL, sC, dh] = at(SHADE_RATIOS, j, "shade ratio");
        const shade = one.values.dark.get(`palette-${nn}-${j + 1}`)?.lch ?? [0, 0, 0];
        expect(shade[0]).toBeCloseTo(root[0] * sL, 12);
        expect(shade[1]).toBeLessThanOrEqual(root[1] * sC + 1e-12);
        expect(shade[2]).toBeCloseTo(mod360(root[2] + dh), 9);
      }
      expect(hex(one, `palette-${nn}-1`, "dark")).toBe(hex(one, `categorical-${nn}`, "dark"));
    }
    for (let j = 1; j <= 5; j++) expect(hex(one, `chart-${j}`, "light")).toBe(hex(one, `palette-01-${j}`, "light"));
  });
});

describe("stated values (DT-003, DT-005)", () => {
  const seed = curate(`
		:root { --primary: #3366cc; --foreground: #111111; --link: var(--foreground); --categorical-02: #00aa88;
			--brand-ink: #222222; --muted-foreground: var(--brand-ink); --ring: var(--missing, #ff00ff); }
		.dark { --foreground: #eeeeee; }`);
  test("any variable may be stated, in :root or .dark, and is kept verbatim", () => {
    expect(css(seed, "link", "light")).toBe("var(--foreground)");
    expect(hex(seed, "link", "dark")).toBe("#eeeeee");
    expect(hex(seed, "muted-foreground", "light")).toBe("#222222");
    expect(hex(seed, "ring", "dark")).toBe("#ff00ff");
  });
  test("a :root value holds in both modes; a .dark value overrides at night", () => {
    expect(hex(seed, "categorical-02", "dark")).toBe("#00aa88");
    expect(hex(seed, "foreground", "light")).toBe("#111111");
    expect(hex(seed, "foreground", "dark")).toBe("#eeeeee");
  });
  test("values derived after a stated one derive from it", () => {
    expect(hex(seed, "card-foreground", "dark")).toBe("#eeeeee");
    expect(hex(seed, "border", "dark")).toBe(`${hex(seed, "foreground", "dark")}24`);
    expect(hex(seed, "border", "light")).toBe(composite("#11111124", hex(seed, "background", "light")));
    const root = oklch_of("#00aa88");
    const shade = seed.values.light.get("palette-02-3")?.lch ?? [0, 0, 0];
    expect(shade[0]).toBeCloseTo(root[0] * at(SHADE_RATIOS, 2, "shade ratio")[0], 12);
    expect(seed.values.light.get("card-foreground")?.drivers.has("foreground")).toBe(true);
  });
  test("var() cycles and unknown names fail loudly", () => {
    expect(() => curate(":root { --primary: #123456; --link: var(--link); }")).toThrow("neither derived");
    expect(() => curate(":root { --primary: #123456; --a: var(--b); --b: var(--a); --link: var(--a); }")).toThrow(
      "cycle",
    );
    expect(() => curate(":root { --primary: #123456; --link: var(--nowhere); }")).toThrow("neither derived");
    expect(() => curate(":root { --primary: #123456; --radius: big; }")).toThrow("unsupported length");
    expect(() => curate(":root { --primary: #123456; --default-mode: dusk; }")).toThrow("light or dark");
  });
});

describe("contrast verdicts (DT-008)", () => {
  test("defaults clear every target", () => {
    expect(one.checks().filter((c) => c.verdict !== "pass")).toEqual([]);
  });
  test("a miss driven by a stated value is a choice", () => {
    const chosen = curate(":root { --primary: #3366cc; --muted-foreground: #aaaaaa; }");
    const misses = chosen.checks().filter((c) => c.verdict !== "pass");
    expect(misses.length).toBeGreaterThan(0);
    expect(misses.every((c) => c.verdict === "choice")).toBe(true);
  });
  test("a miss nothing stated drives is a defect", () => {
    const broken = curate(":root { --primary: #3366cc; }");
    const link = broken.values.light.get("link");
    if (link) link.hex = hex(broken, "background", "light");
    const defects = broken.checks().filter((c) => c.verdict === "defect");
    expect(defects.map((c) => `${c.text}/${c.on}/${c.mode}`)).toContain("link/background/light");
  });
  test("colour-vision separation is measured for every mode and dichromacy", () => {
    const report = one.separation();
    expect(report).toHaveLength(6);
    for (const s of report) expect(s.distance).toBeGreaterThanOrEqual(0);
  });
});

describe("CLI", () => {
  test("prints help", async () => {
    const out = capture();
    expect(await main([], out)).toBe(0);
    expect(await main(["--help"], out)).toBe(0);
    expect(out.lines.join("\n")).toContain("init NAME --primary");
  });
  test("init, build, status, set-default and construction on a store", async () => {
    const store = scratch();
    const out = capture();
    expect(await main(["init", "brand", "--primary", "#3366cc", "--store", store], out)).toBe(0);
    await expect(main(["init", "brand", "--primary", "#3366cc", "--store", store], out)).rejects.toThrow("--force");
    expect(await main(["init", "hue", "--brand-hue", "200", "--store", store], out)).toBe(0);
    expect(await main(["init", "night", "--example", "osakanights", "--store", store], out)).toBe(0);
    await expect(main(["set-default", "brand", "--store", store], out)).rejects.toThrow("run build first");
    expect(await main(["build", "--store", store], out)).toBe(0);
    expect(readFileSync(join(store, "brand", "theme.css"), "utf8")).toContain("--primary: #3366cc;");
    expect(await main(["set-default", "brand", "--store", store], out)).toBe(0);
    expect(readFileSync(join(store, ".default-profile"), "utf8")).toBe("brand\n");
    utimesSync(join(store, "hue", "seed.css"), new Date(), new Date(Date.now() + 60_000));
    mkdirSync(join(store, "empty"));
    expect(await main(["status", "--store", store], out)).toBe(0);
    const status = out.lines.join("\n");
    expect(status).toContain("profile  brand seed.css, theme.css; contrast: 0 defect");
    expect(status).toContain("hue seed.css, theme.css; contrast: 0 defect, 0 choice (seed.css is newer: rebuild)");
    expect(status).toContain("profile  empty (empty)");
    const printed = capture();
    expect(await main(["construction", "brand", "--store", store], printed)).toBe(0);
    expect(Object.keys(JSON.parse(printed.lines[0] as string))).toEqual(["light", "dark"]);
    const file = join(store, "out", "brand.json");
    expect(await main(["construction", "brand", "--store", store, "--out", file], out)).toBe(0);
    expect(JSON.parse(readFileSync(file, "utf8")).light.values.primary).toBe("#3366cc");
    await expect(main(["construction", "brand", "hue", "--store", store], out)).rejects.toThrow("exactly one profile");
  });
  test("init from a preset uses the injected resolver, then builds offline", async () => {
    const store = scratch();
    const snapshot = JSON.parse(readFileSync(join(SCRIPTS_DIR, "testdata/shadcn-preset.json"), "utf8"));
    const out = capture();
    const code = await main(["init", "preset", "--preset", snapshot.code, "--store", store], {
      ...out,
      resolvePreset: async () => snapshot,
    });
    expect(code).toBe(0);
    expect(readFileSync(join(store, "preset", "seed.css"), "utf8")).toContain("--chart-1: oklch(0.855 0.138 181.071);");
    expect(await main(["build", "preset", "--store", store], out)).toBe(0);
  });
  test("builds one seed.css to a chosen file, named by its folder", async () => {
    const dir = scratch();
    const seed = join(dir, "acme", "seed.css");
    mkdirSync(join(dir, "acme"));
    writeFileSync(seed, ":root { --primary: #aa3355; }\n");
    const out = capture();
    expect(await main(["build", seed], out)).toBe(0);
    expect(existsSync(join(dir, "acme", "theme.css"))).toBe(true);
    expect(out.lines[0]).toContain("built    acme");
    const other = join(dir, "other.css");
    writeFileSync(other, ":root { --primary: #aa3355; }\n");
    expect(await main(["build", other, "--out", join(dir, "x.css")], out)).toBe(0);
    expect(out.lines.some((l) => l.startsWith("built    other"))).toBe(true);
    const printed = capture();
    expect(await main(["construction", other], printed)).toBe(0);
    expect(JSON.parse(printed.lines[0] as string).light.nodes.length).toBeGreaterThan(0);
  });
  test("rejects bad invocations", async () => {
    const store = scratch();
    const out = capture();
    await expect(main(["build", "--store", store, "--user"], out)).rejects.toThrow("--store or --user");
    await expect(main(["init", "../x", "--primary", "#000000"], out)).rejects.toThrow("invalid profile name");
    await expect(main(["init", "a", "b", "--store", store], out)).rejects.toThrow("one profile name");
    await expect(main(["init", "a", "--store", store], out)).rejects.toThrow("one of --primary");
    await expect(main(["init", "a", "--example", "nope", "--store", store], out)).rejects.toThrow("unknown example");
    await expect(main(["init", "a", "--brand-hue", "x", "--store", store], out)).rejects.toThrow("degrees");
    await expect(main(["init", "a", "--primary", "nope", "--store", store], out)).rejects.toThrow("not a colour");
    await expect(main(["set-default", "--store", store], out)).rejects.toThrow("one profile name");
    await expect(main(["build", "--store", store], out)).rejects.toThrow("no profiles");
    await expect(main(["build", "ghost", "--store", store], out)).rejects.toThrow("not found");
    await expect(main(["build", "a", "b.css", "--store", store], out)).rejects.toThrow("not both");
    await expect(main(["build", "--out", "x.css", "--store", store], out)).rejects.toThrow("exactly one");
    await expect(main(["frobnicate", "--store", store], out)).rejects.toThrow("unknown command");
  });
});

describe("Mermaid sequence numbers (DT-017)", () => {
  test("the autonumber reads on its circle, which Mermaid fills with signalColor", () => {
    for (const mode of ["light", "dark"] as const) {
      const circle = hex(one, "mermaid-signalColor", mode);
      const number = hex(one, "mermaid-sequenceNumberColor", mode);
      expect(contrast(number, circle)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("fence roles (DT-028)", () => {
  const examples = ["fernline", "freshgreens", "locomotif", "osakanights", "v2ai"].map(
    (name) => [name, curate(readFileSync(resolve(EXAMPLES_DIR, name, "seed.css"), "utf8"))] as const,
  );
  const fence = (c: Curator, role: string) => {
    const light = c.values.light.get(`mermaid-fence-${role}`);
    const dark = c.values.dark.get(`mermaid-fence-${role}`);
    expect(dark?.hex ?? dark?.css).toBe(light?.hex ?? light?.css);
    return (light?.hex ?? light?.css ?? "") as string;
  };
  const canvases = (c: Curator) => [
    ...FENCE_PAGES,
    ...(["light", "dark"] as const).flatMap((m) => [c.flat("background", m), c.flat("card", m)]),
  ];

  test.each(examples)("%s: every role is one value for both modes, and reads on every fence canvas", (_, c) => {
    const line = fence(c, "line");
    const ink = fence(c, "ink");
    for (const bg of canvases(c)) expect(contrast(line, bg)).toBeGreaterThanOrEqual(LINE_AA);
    expect(contrast(fence(c, "line-ink"), line)).toBeGreaterThanOrEqual(TEXT_AA);
    for (let i = 1; i <= 10; i++) {
      const nn = String(i).padStart(2, "0");
      const fill = fence(c, `fill-${nn}`);
      expect(fill).toBe(c.flat(`categorical-${nn}`, "light"));
      expect(contrast(fence(c, `ink-${nn}`), fill)).toBeGreaterThanOrEqual(TEXT_AA);
      const paper = fence(c, `paper-${nn}`);
      expect(contrast(ink, paper)).toBeGreaterThanOrEqual(TEXT_AA);
      expect(contrast(brightened(ink, 1.2), brightened(paper, 1.2))).toBeGreaterThanOrEqual(TEXT_AA);
      const wash = fence(c, `wash-${nn}`);
      const tint = fence(c, `tint-${nn}`);
      expect(tint.slice(0, 7)).toBe(fill);
      for (const bg of canvases(c)) {
        const section = composite(`${wash}99`, bg);
        expect(contrast(ink, section)).toBeGreaterThanOrEqual(TEXT_AA);
        expect(contrast(ink, composite(`${wash}4c`, section))).toBeGreaterThanOrEqual(TEXT_AA);
        expect(contrast(line, composite(tint, bg))).toBeGreaterThanOrEqual(LINE_AA);
      }
    }
  });

  test("a seed states any fence role, which reaches theme.css unchanged (DT-005)", () => {
    const c = curate(":root { --primary: #3366cc; --mermaid-fence-line: #555555; }");
    expect(fence(c, "line")).toBe("#555555");
  });

  test("brightened scales each sRGB channel and caps it at full", () => {
    expect(brightened("#808080", 1.2)).toBe("#9a9a9a");
    expect(brightened("#f0f0f0", 1.2)).toBe("#ffffff");
  });
});
