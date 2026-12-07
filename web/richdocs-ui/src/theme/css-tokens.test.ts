import { afterEach, describe, expect, test } from "bun:test";

import { addStyle, BUILT_IN, pageCss, themeCss } from "@/test/theme";
import { canvasTheme, deckPalette, graphPalette } from "./canvas";
import { hexOf, tokensFromCss } from "./css-tokens";

let cleanup: () => void = () => {};
afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("data-theme");
});

describe("hexOf", () => {
  test("paints any CSS colour to hex, with alpha only when translucent", () => {
    expect(hexOf("oklch(0.628 0.2577 29.23)")).toBe("#ff0000");
    expect(hexOf("rgb(0 0 255 / 50%)")).toBe("#0000ff80");
    expect(hexOf("white")).toBe("#ffffff");
  });
});

describe("tokens from a design-profiles theme.css", () => {
  test.each(BUILT_IN)("%s reads its chrome, canvas surfaces and status colours per mode", (name) => {
    cleanup = addStyle(pageCss(themeCss(name)));
    document.documentElement.setAttribute("data-theme", "light");
    const light = tokensFromCss();
    document.documentElement.setAttribute("data-theme", "dark");
    const dark = tokensFromCss();
    expect(light.themes.light.background).not.toBe(dark.themes.dark.background);
    expect(light.themes.light).toEqual(light.themes.dark);
    for (const t of [light, dark]) {
      const p = t.canvas.plotly.light;
      expect(p.series.length).toBeGreaterThanOrEqual(8);
      expect(p.sequential?.length).toBeGreaterThan(2);
      expect(p.diverging?.good).toHaveLength(3);
      expect(p.diverging?.bad).toHaveLength(3);
      expect(p.series.every((c) => /^#[0-9a-f]{6}$/.test(c))).toBe(true);
      expect(t.canvas.cytoscape?.light?.shape).toBe("round-rectangle");
      expect(t.canvas.deckgl?.light?.background).toMatch(/^#/);
      expect(t.status?.light?.colours?.serious).toBe(t.status?.light?.colours?.critical);
      expect(Object.keys(t.canvas.mermaid?.light ?? {}).length).toBeGreaterThan(5);
    }
  });

  test("osakanights' mermaid variables nest on hyphens, type booleans and lists, and drop configuration keys", () => {
    cleanup = addStyle(
      pageCss(themeCss("osakanights")) +
        ":root{--mermaid-theme: base;--mermaid-flowchart-curve: basis;--mermaid-darkMode: false;" +
        "--mermaid-fillArray: #ff0000, plain;--mermaid-pieColorPalette: #ff0000, #00ff00;--mermaid-fontSize: 14px}",
    );
    const m = tokensFromCss().canvas.mermaid?.light as Record<string, unknown>;
    expect(m.theme).toBeUndefined();
    expect(m.flowchart).toEqual({ curve: "basis" });
    expect(m.darkMode).toBe(false);
    expect(m.fillArray).toEqual(["#ff0000", "plain"]);
    expect(m.pieColorPalette).toBe("#ff0000,#00ff00");
    expect(m.fontSize).toBe("14px");
    expect(m.background).toMatch(/^#[0-9a-f]{6}$/);
  });

  test("the canvas mappings read those tokens: canvas theme, deck palette and graph palette", () => {
    cleanup = addStyle(pageCss(themeCss("osakanights")));
    const t = tokensFromCss();
    const theme = canvasTheme(t, "light");
    expect(theme.paper).toBe(t.canvas.plotly.light.paper);
    expect(theme.ink).toBe(t.themes.light.mutedForeground);
    expect(theme.warning).toBe(t.status?.light?.colours?.warning ?? "");
    expect(theme.mermaid).toBe(t.canvas.mermaid?.light);
    expect(deckPalette(t, theme).warning).toBe(t.canvas.deckgl?.light?.warn ?? "");
    const graph = graphPalette(t, theme);
    expect(graph.nodeFill).toBe(t.canvas.cytoscape?.light?.nodeFill ?? "");
    expect(graph.canvas).toBe(t.themes.light.background);
  });
});

describe("tokens from a plain shadcn theme", () => {
  const SHADCN = `:root {
    --background: #ffffff; --foreground: #111111; --card: #fafafa; --muted-foreground: #666666;
    --primary: #2563eb; --primary-foreground: #ffffff; --border: #dddddd;
    --chart-1: #aa0000; --chart-2: #00aa00; --chart-3: #0000aa; --chart-4: #aaaa00; --chart-5: #00aaaa;
  }`;

  test("maps the canvases onto the nearest chrome roles, with defaults for the optional ones", () => {
    cleanup = addStyle(SHADCN);
    const t = tokensFromCss();
    expect(t.themes.light.muted).toBe("#fafafa");
    expect(t.themes.light.link).toBe("#2563eb");
    expect(t.themes.light.radius).toBe("8px");
    expect(t.fonts).toEqual({ sans: "system-ui, sans-serif", mono: "ui-monospace, monospace" });
    expect(t.canvas.plotly.light.series).toEqual(["#aa0000", "#00aa00", "#0000aa", "#aaaa00", "#00aaaa"]);
    expect(t.canvas.deckgl).toBeUndefined();
    expect(t.canvas.cytoscape?.light?.selected).toBe("#2563eb");
    expect(t.canvas.mermaid?.light?.primaryBorderColor).toBe("#2563eb");
    expect(t.status?.light).toEqual({});
  });

  test("the mappings fall back where the tokens are silent", () => {
    cleanup = addStyle(`${SHADCN} :root { --font-heading: Georgia }`);
    const t = tokensFromCss();
    expect(t.fonts.heading).toBe("Georgia");
    const bare = { ...t, canvas: { plotly: t.canvas.plotly }, status: undefined };
    const theme = canvasTheme(bare, "light");
    expect(theme.warning).toBe("#ebb25f");
    expect(theme.mermaid).toBeUndefined();
    expect(deckPalette(bare, theme)).toEqual({
      background: theme.plot,
      ink: theme.ink,
      text: theme.text,
      warning: "#ebb25f",
    });
    expect(graphPalette(bare, theme).canvas).toBe("#ffffff");
    const minimal = {
      ...bare,
      canvas: {
        ...bare.canvas,
        cytoscape: {
          light: {
            nodeFill: "#111111",
            nodeLabel: "#222222",
            edge: "#333333",
            compoundBg: "#444444",
            compoundBorder: "#555555",
          },
        },
      },
    };
    expect(graphPalette(minimal, theme)).toMatchObject({
      nodeBorder: "#111111",
      nodeFillAlt: "#444444",
      edgeLabel: "#222222",
      edgeLabelBg: "#ffffff",
      selected: "#111111",
      shape: "round-rectangle",
    });
  });

  test("a missing required variable, or profile surfaces without mermaid ones, is a broken theme", () => {
    cleanup = addStyle(":root { --card: #ffffff }");
    expect(() => tokensFromCss()).toThrow("richdocs: theme.css sets no --primary");
    cleanup();
    cleanup = addStyle(SHADCN.replace("--chart-1: #aa0000;", "--plotly-paper_bgcolor: #ffffff; --chart-1: #aa0000;"));
    expect(() => tokensFromCss()).toThrow();
  });
});
