// Tests for design_profile.ts: the five-tier cascade, .default-profile, the theme.css
// reader, and the Mermaid config, lint config and palette it builds from a real profile.

import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  BUNDLED_THEMES,
  candidateDirs,
  defaultMode,
  defaultProfileName,
  lintConfig,
  loadProfile,
  main,
  fenceConfig,
  groupStyles,
  sequenceBoxes,
  sharedTints,
  PREBUILT_PROFILE,
  palette,
  type Roots,
  readTheme,
  resolveProfile,
  SKILL,
  surface,
  toHex,
} from "./design_profile.ts";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
// The bundled theme the skill ships, read in place so the test cannot drift from it.
const FIXTURE = join(SCRIPT_DIR, "..", "resources", "themes", "osakanights", "theme.css");
const SCRATCH = join(SCRIPT_DIR, "..", "..", "..", "tmp", "design_profile_test");
mkdirSync(SCRATCH, { recursive: true });

const roots = (): Roots => {
  const base = mkdtempSync(join(SCRATCH, "case-"));
  return { project: join(base, "project"), home: join(base, "home") };
};

const store = (root: string, name: string, css: string = readFileSync(FIXTURE, "utf-8")): string => {
  const dir = join(root, ".design-profiles", name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "theme.css"), css);
  return join(dir, "theme.css");
};

const setDefault = (root: string, text: string): void => {
  mkdirSync(join(root, ".design-profiles"), { recursive: true });
  writeFileSync(join(root, ".design-profiles", ".default-profile"), text);
};

describe("resolver", () => {
  test("candidate dirs follow the five-tier order", () => {
    const r = { project: "/p", home: "/h" };
    const tail = join("skills", "x", "resources", "profile", "b");
    expect(candidateDirs("b", "x", r)).toEqual([
      "/p/.design-profiles/b",
      "/h/.design-profiles/b",
      join("/p/.codex", tail),
      join("/p/.claude", tail),
      join("/h/.codex", tail),
      join("/h/.claude", tail),
    ]);
  });

  test("the first tier holding a theme.css wins", () => {
    const r = roots();
    const user = store(r.home, "b");
    expect(resolveProfile("b", SKILL, r)).toBe(user);
    const local = store(r.project, "b");
    expect(resolveProfile("b", SKILL, r)).toBe(local);
  });

  test("a skill tier is found after the shared store", () => {
    const r = roots();
    const dir = join(r.project, ".claude", "skills", SKILL, "resources", "profile", "b");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "theme.css"), ":root{}");
    expect(resolveProfile("b", SKILL, r)).toBe(join(dir, "theme.css"));
  });

  test("a folder holding only design-tokens.json is not a profile", () => {
    const r = roots();
    const dir = join(r.project, ".design-profiles", "b");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "design-tokens.json"), "{}");
    expect(() => resolveProfile("b", SKILL, r)).toThrow("resolves nowhere");
  });

  test("a bundled theme resolves by name after every tier, and a store shadows it", () => {
    const r = roots();
    expect(resolveProfile("v2ai", SKILL, r)).toBe(join(BUNDLED_THEMES, "v2ai", "theme.css"));
    expect(resolveProfile("osakanights", SKILL, r)).toBe(PREBUILT_PROFILE);
    const local = store(r.project, "v2ai");
    expect(resolveProfile("v2ai", SKILL, r)).toBe(local);
  });

  test("no name and no default is tier 5", () => {
    expect(resolveProfile(null, SKILL, roots())).toBeNull();
  });

  test(".default-profile resolves through the same cascade, project first", () => {
    const r = roots();
    const target = store(r.home, "b");
    setDefault(r.home, "ghost");
    setDefault(r.project, "b\n");
    expect(defaultProfileName(r)).toBe("b");
    expect(resolveProfile(null, SKILL, r)).toBe(target);
  });

  test("a name that resolves nowhere fails loudly, naming its source", () => {
    const r = roots();
    expect(() => resolveProfile("ghost", SKILL, r)).toThrow("'ghost' (from --design-profile) resolves nowhere");
    setDefault(r.home, "ghost");
    expect(() => resolveProfile(null, SKILL, r)).toThrow("(from .default-profile)");
  });

  test("an empty .default-profile fails loudly", () => {
    const r = roots();
    setDefault(r.project, " \n");
    expect(() => defaultProfileName(r)).toThrow("is empty");
  });
});

describe("reader", () => {
  const css = `/* a; comment */
:root {
  --background: #ffffff;
  --foreground: var(--ink);
  --ink: #111111;
  --font-sans: "Fira Sans", sans-serif;
  --shadow: rgb(0 0 0 / 50%);
  --link: var(--missing, #0000ff);
}
.dark {
  --background: #000000;
  --ink: #eeeeee;
}`;

  test("light is :root, dark is :root then .dark, var() resolved per mode", () => {
    const theme = readTheme(css);
    expect(theme.light.foreground).toBe("#111111");
    expect(theme.dark.foreground).toBe("#eeeeee");
    expect(theme.dark["font-sans"]).toBe('"Fira Sans", sans-serif');
    expect(theme.light.shadow).toBe("rgb(0 0 0 / 50%)");
    expect(theme.light.link).toBe("#0000ff");
  });

  test.each([
    [":root { --a: var(--b); --b: var(--a); }", "var() cycle"],
    [":root { --a: var(--nowhere); }", "is not defined"],
  ])("rejects a broken var()", (bad, message) => {
    expect(() => readTheme(bad)).toThrow(message);
  });

  test("surface strips its prefix and keeps only its own keys", () => {
    expect(surface({ "mermaid-a": "1", "mermaid-b-c": "2", "plotly-a": "3" }, "mermaid")).toEqual({
      a: "1",
      "b-c": "2",
    });
  });

  test("toHex takes hex, oklch() and rgb(), with alpha", () => {
    expect(toHex("#ABCDEF")).toBe("#abcdef");
    expect(toHex("oklch(1 0 0)")).toBe("#ffffff");
    expect(toHex("oklch(0 0 0)")).toBe("#000000");
    expect(toHex("rgb(255 0 0 / 50%)")).toBe("#ff000080");
    expect(toHex("rgb(0, 128, 255)")).toBe("#0080ff");
    expect(() => toHex("red")).toThrow("not a colour");
    expect(() => toHex("oklch(a b c)")).toThrow("not a colour");
  });

  test("the default mode comes from --default-mode", () => {
    expect(defaultMode(readTheme(":root { --default-mode: dark; }"))).toBe("dark");
    expect(defaultMode(readTheme(":root { --x: 1; }"))).toBe("light");
    expect(() => defaultMode(readTheme(":root { --default-mode: sepia; }"))).toThrow("is not light or dark");
  });
});

describe("a real profile", () => {
  const theme = loadProfile(FIXTURE);

  test("the fence config carries only what holds in both modes, and pins no theme", () => {
    const config = fenceConfig(theme, "erDiagram");
    const light = surface(theme.light, "mermaid");
    expect(Object.keys(config).sort()).toEqual(["fontFamily", "layout", "look", "themeVariables"]);
    expect(config.fontFamily).toContain("Fira Sans");
    expect(config.look).toBe(light.look);
    expect(config.themeVariables).toEqual({ dropShadow: "none", nodeShadow: false, useGradient: false });
    const differs = structuredClone(theme);
    differs.dark["mermaid-fontFamily"] = "Other";
    expect(() => fenceConfig(differs, "erDiagram")).toThrow("differs between modes");
  });

  test("flowchart and state fences draw SVG labels; other diagram types keep HTML labels (DT-025)", () => {
    for (const diagram of ["flowchart", "graph", "stateDiagram", "stateDiagram-v2"]) {
      expect(fenceConfig(theme, diagram).htmlLabels).toBe(false);
    }
    for (const diagram of ["erDiagram", "sequenceDiagram", "classDiagram"]) {
      expect("htmlLabels" in fenceConfig(theme, diagram)).toBe(false);
    }
    expect(() => fenceConfig(theme, "flow chart")).toThrow("is not a Mermaid diagram type");
  });

  test("group-styles uses only the tints both modes share, with no text colour", () => {
    const shared = sharedTints(theme);
    // osakanights' roots 9 and 10 differ by mode, so a fence has eight categories.
    expect(shared).toHaveLength(8);
    const root = toHex(theme.light["categorical-02"] ?? "");
    const lines = groupStyles(theme, ["client", "services"]);
    expect(lines[1]).toBe(`classDef services fill:${root}29,stroke:${root},stroke-width:2px`);
    expect(lines.join("")).not.toContain("color:");
    expect(
      groupStyles(
        theme,
        Array.from({ length: 9 }, (_, i) => `g${i}`),
      )[8],
    ).toBe(groupStyles(theme, ["g0"])[0]?.replace("g0", "g8"));
    expect(() => groupStyles(theme, ["no spaces"])).toThrow("not a classDef name");
  });

  test("sequence boxes take the same tint as rgba()", () => {
    const root = toHex(theme.light["categorical-01"] ?? "");
    const [r, g, b] = [1, 3, 5].map((at) => Number.parseInt(root.slice(at, at + 2), 16));
    expect(sequenceBoxes(theme, ["Customer side"])).toEqual([`box rgba(${r}, ${g}, ${b}, 0.16) Customer side`]);
  });

  // Mermaid 12.4's sanitizeDirective blanks any themeVariables string outside this
  // set when the config arrives through a fence's frontmatter.
  test("every themeVariables string survives a Markdown fence's frontmatter", () => {
    const allowed = /^[\d "#%(),.;A-Za-z]+$/;
    const strings = Object.values(fenceConfig(theme, "flowchart").themeVariables).filter(
      (v): v is string => typeof v === "string",
    );
    expect(strings.filter((v) => !allowed.test(v))).toEqual([]);
  });

  test("the lint config puts diagrams on the profile's Mermaid background", () => {
    const [plugin, options] = lintConfig(theme).plugins[0];
    expect(String(plugin)).toEndWith("remark-lint-slopstopper/dist/src/remark/plugin.js");
    expect(options.options.canvas).toEqual({
      light: toHex(theme.light["mermaid-background"] ?? ""),
      dark: toHex(theme.dark["mermaid-background"] ?? ""),
    });
  });

  test("the palette is ten roots and five hex shades each, shade 1 the root", () => {
    for (const mode of ["light", "dark"] as const) {
      const p = palette(theme, mode);
      expect(p.categorical.map((c) => c.id)).toEqual(["01", "02", "03", "04", "05", "06", "07", "08", "09", "10"]);
      for (const { id, color } of p.categorical) {
        expect(color).toMatch(/^#[\da-f]{6}$/);
        expect(p.shades[id]?.length).toBe(5);
        expect(p.shades[id]?.[0]).toBe(color);
      }
    }
  });
});

describe("cli", () => {
  test("the published CLI loads generated canvas options and blocks unreadable text", () => {
    const dir = mkdtempSync(join(SCRATCH, "lint-"));
    const config = join(dir, "remark.json");
    const source = join(dir, "source.md");
    writeFileSync(config, main(["lint-config"], roots()));
    for (const [foreground, status] of [
      ["#000000", 0],
      ["#ffffff", 1],
    ] as const) {
      writeFileSync(
        source,
        `# Diagram\n\n\`\`\`mermaid\nflowchart LR\n A[Readable label]\n style A fill:#ffffff,color:${foreground},stroke:#000000\n\`\`\`\n`,
      );
      const result = spawnSync(
        "bunx",
        ["--no-install", "@jpeakai/remark-lint-slopstopper", "--json", "--mermaid-only", "--config", config, source],
        { cwd: SCRIPT_DIR, encoding: "utf8" },
      );
      expect(result.status).toBe(status);
      const report = JSON.parse(result.stdout);
      expect(
        report.files[0].messages.some((message: { ruleId: string }) => message.ruleId === "contrast-text-below-aa"),
      ).toBe(status === 1);
    }
  }, 30000);

  test("help when asked or with no command", () => {
    expect(main([], roots())).toContain("Usage: design_profile.ts");
    expect(main(["--help"], roots())).toContain("mermaid-config");
  });

  test("status says which applies", () => {
    const r = roots();
    expect(main(["status"], r)).toContain("compiled osakanights");
    const path = store(r.project, "b");
    expect(main(["status", "--design-profile", "b"], r)).toBe(`profile: ${path}`);
  });

  test("mermaid-config and lint-config read the named or default profile", () => {
    const r = roots();
    store(r.project, "b");
    const named = JSON.parse(main(["mermaid-config", "--design-profile", "b", "--diagram", "flowchart"], r));
    expect(named.theme).toBeUndefined();
    expect(named.htmlLabels).toBe(false);
    expect(() =>
      main(["mermaid-config", "--design-profile", "b", "--diagram", "flowchart", "--mode", "dark"], r),
    ).toThrow("takes no --mode");
    expect(() => main(["mermaid-config", "--design-profile", "b"], r)).toThrow("needs --diagram TYPE");
    setDefault(r.project, "b");
    expect(JSON.parse(main(["mermaid-config", "--diagram", "flowchart"], r))).toEqual(named);
    expect(JSON.parse(main(["lint-config"], r)).plugins[0][1].options.canvas.light).toStartWith("#");
    expect(() => main(["palette", "--mode", "sepia"], r)).toThrow("no mode 'sepia'");
  });

  test("the compiled fallback supplies the default theme and palette", () => {
    // No theme: the host's light or dark theme draws a fence (DT-024).
    expect(JSON.parse(main(["mermaid-config", "--diagram", "erDiagram"], roots())).theme).toBeUndefined();
    expect(main(["group-styles", "--groups", "a,b"], roots()).split("\n")).toHaveLength(2);
    expect(main(["group-styles", "--sequence", "--groups", "Side A"], roots())).toStartWith("box rgba(");
    const colors = JSON.parse(main(["palette", "--mode", "light"], roots()));
    expect(colors.categorical.length).toBe(10);
    expect(Object.keys(colors.shades).length).toBe(10);
    expect(() => main(["frobnicate"], roots())).toThrow("unknown command");
  });
});
