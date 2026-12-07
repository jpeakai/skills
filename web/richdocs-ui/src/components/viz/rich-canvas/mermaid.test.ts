import { describe, expect, test } from "bun:test";

import { TEST_THEME } from "@/test/canvas-theme";
import { type MermaidLike, type MermaidRenderConfig, mermaidConfig, mermaidRenderer } from "./mermaid";

/** Records each initialize and renders a fixed SVG, or fails on "fail". */
function fakeMermaid(): MermaidLike & { configs: MermaidRenderConfig[] } {
  const configs: MermaidRenderConfig[] = [];
  return {
    configs,
    initialize: (config) => configs.push(config),
    async render(id, text) {
      // Mermaid draws in a scratch element, d<id>, before it returns.
      const scratch = document.createElement("div");
      scratch.id = `d${id}`;
      document.body.appendChild(scratch);
      if (text === "fail") throw new Error("Parse error");
      return { svg: `<svg id="${id}"><text>${text}</text></svg>` };
    },
  };
}

describe("mermaid config", () => {
  test("uses Mermaid's own themes without theme variables", () => {
    expect(mermaidConfig(TEST_THEME, "strict")).toEqual({
      startOnLoad: false,
      theme: "default",
      themeVariables: {},
      fontFamily: "Inter",
      securityLevel: "strict",
    });
    expect(mermaidConfig({ ...TEST_THEME, mode: "dark" }, "strict").theme).toBe("dark");
  });

  test("uses base with the theme's variables, dark mode and font", () => {
    const config = mermaidConfig({ ...TEST_THEME, mode: "dark", mermaid: { primaryColor: "#123456" } }, "loose");
    expect(config.theme).toBe("base");
    expect(config.themeVariables).toEqual({ primaryColor: "#123456", darkMode: true, fontFamily: "Inter" });
  });
});

describe("mermaid renderer", () => {
  test("refuses an empty block", () => {
    const r = mermaidRenderer(fakeMermaid());
    expect(() => r.parse("  ")).toThrow("mermaid: the block needs diagram source");
    expect(() => r.parse(3)).toThrow("mermaid: the block needs diagram source");
    expect(r.parse("graph LR")).toBe("graph LR");
  });

  test("renders the SVG, initializes once per theme, and cleans its scratch element", async () => {
    const mermaid = fakeMermaid();
    const r = mermaidRenderer(mermaid, { securityLevel: "loose" });
    const el = document.createElement("div");
    await r.render(el, "graph LR", TEST_THEME);
    await r.render(el, "graph TD", TEST_THEME);
    expect(el.querySelector("svg text")?.textContent).toBe("graph TD");
    expect(mermaid.configs).toHaveLength(1);
    expect(mermaid.configs[0]?.securityLevel).toBe("loose");
    await r.render(el, "graph TD", { ...TEST_THEME, mode: "dark" });
    expect(mermaid.configs).toHaveLength(2);
    expect(document.body.childElementCount).toBe(0);
    r.dispose?.(el);
    expect(el.childElementCount).toBe(0);
  });

  test("a failed render still removes Mermaid's scratch element", async () => {
    const r = mermaidRenderer(fakeMermaid());
    await expect(r.render(document.createElement("div"), "fail", TEST_THEME)).rejects.toThrow("Parse error");
    expect(document.body.childElementCount).toBe(0);
  });
});
