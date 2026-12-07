import { afterEach, describe, expect, spyOn, test } from "bun:test";

import { TEST_THEME } from "@/test/canvas-theme";
import { blockHeight, isRecord, requireRecord } from "./payload";
import {
  type CanvasRenderer,
  type CanvasTheme,
  canvasThemeFromCss,
  createRichCanvas,
  resolveColour,
  showCanvasError,
} from "./rich-canvas";

/** A renderer that writes what it was given into the block, so tests read the DOM. */
function textRenderer(log: string[] = []): CanvasRenderer<string> {
  return {
    kind: "text",
    parse(raw) {
      if (typeof raw !== "string") throw new Error("text: needs a string");
      return raw;
    },
    render(el, payload, theme) {
      log.push(`${payload}:${theme.mode}`);
      el.textContent = `${payload} on ${theme.paper}`;
    },
    dispose(el) {
      log.push("dispose");
      el.textContent = "";
    },
  };
}

const quiet = () => spyOn(console, "error").mockImplementation(() => {});

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute("style");
});

describe("payload checks", () => {
  test("a record is a plain object", () => {
    expect(isRecord({})).toBe(true);
    expect(isRecord([])).toBe(false);
    expect(isRecord(null)).toBe(false);
  });

  test("a non-record payload names its block kind", () => {
    expect(requireRecord("plotly", { a: 1 })).toEqual({ a: 1 });
    expect(() => requireRecord("plotly", "x")).toThrow("plotly: the block payload must be a JSON object");
  });

  test("a height is positive, or the fallback when absent", () => {
    expect(blockHeight("k", {}, 300)).toBe(300);
    expect(blockHeight("k", { height: 120 }, 300)).toBe(120);
    expect(() => blockHeight("k", { height: 0 }, 300)).toThrow("k: height must be a positive number");
    expect(() => blockHeight("k", { height: "1" }, 300)).toThrow("k: height must be a positive number");
  });
});

describe("rich canvas controller", () => {
  test("draws every block with the theme read at render time, and redraws on the next", async () => {
    let theme: CanvasTheme = TEST_THEME;
    const log: string[] = [];
    const canvas = createRichCanvas({ theme: () => theme });
    const a = document.createElement("div");
    const b = document.createElement("div");
    canvas.add(a, textRenderer(log), "A");
    canvas.add(b, textRenderer(log), "B");
    expect(canvas.size).toBe(2);
    expect(canvas.has(a)).toBe(true);
    expect(canvas.has(document.createElement("div"))).toBe(false);
    expect(a.classList.contains("rich-canvas-text")).toBe(true);
    await canvas.render();
    expect(a.textContent).toBe("A on #fefefe");
    theme = { ...TEST_THEME, mode: "dark", paper: "#000000" };
    await canvas.render();
    expect(b.textContent).toBe("B on #000000");
    expect(log).toEqual(["A:light", "B:light", "A:dark", "B:dark"]);
  });

  test("shows a malformed payload's error on render, and keeps drawing the others", async () => {
    const spy = quiet();
    const canvas = createRichCanvas({ theme: () => TEST_THEME });
    const bad = document.createElement("div");
    const good = document.createElement("div");
    canvas.add(bad, textRenderer(), 42);
    canvas.add(good, textRenderer(), "ok");
    await canvas.render();
    expect(bad.querySelector(".rich-canvas-error")?.textContent).toBe("text: needs a string");
    expect(bad.querySelector("[role=alert]")).not.toBeNull();
    expect(good.textContent).toBe("ok on #fefefe");
    spy.mockRestore();
  });

  test("hands a failed draw to the host's onError", async () => {
    const failures: unknown[] = [];
    const canvas = createRichCanvas({ theme: () => TEST_THEME, onError: (_el, e) => failures.push(e) });
    const throwing: CanvasRenderer<string> = {
      kind: "boom",
      parse: (raw) => String(raw),
      render: () => Promise.reject(new Error("draw failed")),
    };
    canvas.add(document.createElement("div"), throwing, "x");
    await canvas.render();
    expect(failures.map((e) => (e as Error).message)).toEqual(["draw failed"]);
  });

  test("destroy disposes every block and forgets it", async () => {
    const log: string[] = [];
    const canvas = createRichCanvas({ theme: () => TEST_THEME });
    const el = document.createElement("div");
    canvas.add(el, textRenderer(log), "A");
    canvas.add(document.createElement("div"), { kind: "bare", parse: String, render() {} }, 1);
    await canvas.render();
    canvas.destroy();
    expect(canvas.size).toBe(0);
    expect(el.textContent).toBe("");
    expect(log.at(-1)).toBe("dispose");
  });

  test("showCanvasError prints a non-Error as text", () => {
    const spy = quiet();
    const el = document.createElement("div");
    showCanvasError(el, "plain");
    expect(el.textContent).toBe("plain");
    spy.mockRestore();
  });
});

describe("theme from CSS", () => {
  test("resolves any CSS colour to hex and refuses a non-colour", () => {
    expect(resolveColour("oklch(0.628 0.2577 29.23)")).toBe("#ff0000");
    expect(resolveColour("rebeccapurple")).toBe("#663399");
    expect(() => resolveColour("not-a-colour")).toThrow("rich-canvas: not a CSS colour: not-a-colour");
  });

  test("reads the shadcn variables, every chart slot, and the mode from the background", () => {
    const root = document.createElement("div");
    document.body.appendChild(root);
    const vars: Record<string, string> = {
      "--background": "#101010",
      "--foreground": "#f0f0f0",
      "--border": "#333333",
      "--muted-foreground": "#999999",
      "--destructive": "#ff0000",
      "--chart-1": "#aa0000",
      "--chart-2": "oklch(0.628 0.2577 29.23)",
    };
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
    const theme = canvasThemeFromCss({ root, mermaid: { primaryColor: "#123456" } });
    expect(theme.mode).toBe("dark");
    expect(theme.paper).toBe("#101010");
    expect(theme.series).toEqual(["#aa0000", "#ff0000"]);
    expect(theme.warning).toBe("#ff0000");
    expect(theme.mermaid).toEqual({ primaryColor: "#123456" });
    expect(root.childElementCount).toBe(0);
    root.style.setProperty("--background", "#ffffff");
    expect(canvasThemeFromCss({ root }).mode).toBe("light");
  });

  test("throws on a missing variable, reading document.body by default", () => {
    expect(() => canvasThemeFromCss()).toThrow("rich-canvas: the host defines no --background");
  });
});
