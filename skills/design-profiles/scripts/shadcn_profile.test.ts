import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  fit_srgb,
  GOLDEN_ANGLE,
  hex_of,
  mod360,
  parse_colour,
  required,
  SHADE_RATIOS,
  SCRIPTS_DIR,
} from "./profiles.ts";
import { build_theme, parse_seed_css } from "./seed_css.ts";
import { as_snapshot, font_metadata, type PresetSnapshot, preset_seed_css } from "./shadcn_profile.ts";

const fixture = (): PresetSnapshot =>
  JSON.parse(readFileSync(join(SCRIPTS_DIR, "testdata/shadcn-preset.json"), "utf8"));

describe("a preset resolves to a seed.css of stated values (DT-006)", () => {
  const snapshot = fixture();
  const text = preset_seed_css(snapshot);
  const seed = parse_seed_css(text);
  test("states every registry value, with fonts and their stylesheet", () => {
    for (const [name, value] of Object.entries(snapshot.cssVars.light)) expect(seed.root[name]).toBe(value);
    expect(seed.root["font-sans"]).toBe("'Inter Variable', sans-serif");
    expect(seed.root["font-heading"]).toBe("'Inter Variable', sans-serif");
    expect(seed.imports).toEqual(["https://cdn.jsdelivr.net/npm/@fontsource-variable/inter/index.css"]);
  });
  test(".dark holds only what differs, plus the fill", () => {
    expect(seed.dark.primary).toBe(snapshot.cssVars.dark.primary);
    expect(seed.dark.border).toBe("oklch(1 0 0 / 10%)");
    expect(seed.dark["chart-1"]).toBeUndefined();
    const same = Object.entries(snapshot.cssVars.dark).filter(
      ([n, v]) => n !== "primary" && snapshot.cssVars.light[n] === v,
    );
    for (const [name] of same) expect(seed.dark[name]).toBeUndefined();
  });
  test("rebuilds offline: chart-1 to chart-5 stay stated; the walk is brand-led (DT-027)", () => {
    const built = build_theme(text);
    const values = built.curator.values;
    for (const mode of ["light", "dark"] as const)
      for (let j = 1; j <= 5; j++)
        expect(values[mode].get(`chart-${j}`)?.css).toBe(snapshot.cssVars[mode][`chart-${j}`]);
    expect(values.dark.get("border")?.css).toBe("oklch(1 0 0 / 10%)");
    const [L1, C1, h1] = parse_colour(required(snapshot.cssVars.light.primary, "primary")).lch ?? [0, 0, 0];
    for (const i of [0, 3, 9]) {
      const nn = String(i + 1).padStart(2, "0");
      const root = fit_srgb([L1, C1, mod360(h1 + i * GOLDEN_ANGLE)]);
      expect(values.light.get(`categorical-${nn}`)?.hex).toBe(hex_of(root));
      for (let j = 1; j < 5; j++) {
        const [scaleL, scaleC, dh] = required(SHADE_RATIOS[j], "shade ratio");
        expect(values.light.get(`palette-${nn}-${j + 1}`)?.hex).toBe(
          hex_of(fit_srgb([root[0] * scaleL, root[1] * scaleC, mod360(root[2] + dh)])),
        );
      }
    }
    expect(built.checks.filter((c) => c.verdict === "defect")).toEqual([]);
  });
});

describe("preset validation", () => {
  test("a snapshot needs both modes and a full chart ramp", () => {
    expect(() => as_snapshot(null)).toThrow("needs code");
    const broken = fixture();
    delete broken.cssVars.dark["chart-3"];
    expect(() => as_snapshot(broken)).toThrow("no dark chart-3");
  });
  test("fonts come from supported registry metadata", () => {
    const s = fixture();
    expect(font_metadata(s).fonts["font-mono"]).toContain("monospace");
    expect(() => font_metadata({ ...s, fonts: [{ font: { dependency: "evil/pkg" } }] })).toThrow("unsupported font");
    expect(() =>
      font_metadata({
        ...s,
        fonts: [
          {
            font: {
              dependency: "@fontsource/inter",
              variable: "--font-x",
              family: "X",
            },
          },
        ],
      }),
    ).toThrow("body font");
    expect(() => font_metadata({ ...s, config: { ...s.config, fontHeading: "lora" } })).toThrow("heading font");
    const heading = font_metadata({
      ...s,
      config: { ...s.config, fontHeading: "lora" },
      fonts: [
        ...s.fonts,
        {
          font: {
            dependency: "@fontsource/lora",
            variable: "--font-heading",
            family: "Lora",
          },
        },
      ],
    });
    expect(heading.fonts["font-heading"]).toBe("Lora");
    expect(heading.urls).toHaveLength(2);
  });
  test("an unparseable registry colour or radius fails before a seed is written", () => {
    const s = fixture();
    s.cssVars.light.ring = "nonsense";
    expect(() => preset_seed_css(s)).toThrow("not a colour");
    const r = fixture();
    r.cssVars.light.radius = "huge";
    expect(() => preset_seed_css(r)).toThrow("unsupported length");
  });
});
