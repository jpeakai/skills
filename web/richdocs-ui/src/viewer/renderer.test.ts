import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, spyOn, test } from "bun:test";

import { withFailedLoads } from "@/test/dom";
import { calls, installLibraries, resetCalls } from "@/test/libraries";
import { addStyle, pageCss, themeCss } from "@/test/theme";
import { currentTheme, readConfig, showError, Viewer, type ViewerConfig } from "./renderer";

// The viewer shell as md2html.py writes it, less the header React mounts.
const SHELL = `
  <header class="rd-header"><button id="rd-toc-toggle" type="button">Contents</button></header>
  <div class="rd-layout toc-sidebar-layout">
    <nav id="rd-toc" aria-label="Contents"></nav>
    <main><article id="rd-article">Loading…</article></main>
  </div>`;

const fence = (lang: string, body: unknown) =>
  `\`\`\`${lang}\n${typeof body === "string" ? body : JSON.stringify(body)}\n\`\`\``;

let cdn = 0;
/** Fresh CDN URLs per viewer, so each test injects its own scripts. */
function config(overrides: Partial<ViewerConfig> = {}): ViewerConfig {
  cdn += 1;
  const names = [
    "mermaid",
    "cytoscape",
    "dagre",
    "cytoscapeDagre",
    "plotly",
    "deckgl",
    "maplibre",
    "maplibreCss",
    "highlight",
  ];
  return {
    buildId: "b1",
    source: "doc.md",
    cdn: Object.fromEntries(names.map((n) => [n, `https://cdn.test/${cdn}/${n}.js`])),
    ...overrides,
  };
}

const served = new Map<string, unknown>();
const fetched: { url: string; init: RequestInit | undefined }[] = [];
const realFetch = globalThis.fetch;
let errors: ReturnType<typeof spyOn>;
let warnings: ReturnType<typeof spyOn>;
let removeTheme: () => void;

beforeAll(() => {
  installLibraries();
  removeTheme = addStyle(pageCss(themeCss("osakanights")));
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    fetched.push({ url, init });
    const path = url.replace(/\?v=.*$/, "");
    if (!served.has(path)) return new Response("missing", { status: 404 });
    const body = served.get(path);
    return new Response(typeof body === "string" ? body : JSON.stringify(body));
  }) as typeof fetch;
});

afterAll(() => {
  globalThis.fetch = realFetch;
  removeTheme();
});

beforeEach(() => {
  document.body.innerHTML = SHELL;
  served.clear();
  fetched.length = 0;
  resetCalls();
  window.__DOC_MD__ = undefined;
  errors = spyOn(console, "error").mockImplementation(() => {});
  warnings = spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  errors.mockRestore();
  warnings.mockRestore();
  document.documentElement.removeAttribute("data-theme");
});

const article = () => {
  const el = document.getElementById("rd-article");
  if (!el) throw new Error("no article");
  return el;
};

describe("viewer config", () => {
  test("reads #rd-config, and refuses a page without one", () => {
    const script = document.createElement("script");
    script.type = "application/json";
    script.id = "rd-config";
    script.textContent = JSON.stringify({ buildId: "x", source: "a.md", cdn: {} });
    document.body.append(script);
    expect(readConfig()).toEqual({ buildId: "x", source: "a.md", cdn: {} });
    script.textContent = "";
    expect(() => readConfig()).toThrow("richdocs: the page has no #rd-config block");
  });

  test("the theme is the page's data-theme, light unless dark", () => {
    expect(currentTheme()).toBe("light");
    document.documentElement.setAttribute("data-theme", "dark");
    expect(currentTheme()).toBe("dark");
  });

  test("an error replaces the block with its message", () => {
    const el = document.createElement("div");
    el.textContent = "old";
    showError(el, new Error("boom"));
    expect(el.innerHTML).toBe('<div class="rd-error">boom</div>');
    showError(el, "plain");
    expect(el.textContent).toBe("plain");
    expect(errors).toHaveBeenCalledTimes(2);
  });
});

describe("viewer boot", () => {
  test("fetches the markdown afresh, wraps tables, numbers headings and builds the sidebar", async () => {
    served.set("doc.md", "# Title\n\n## Part\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n## Other\n\ntext\n");
    await new Viewer(config()).boot(article());
    expect(fetched[0]).toEqual({ url: "doc.md?v=b1", init: { cache: "no-store" } });
    expect(article().querySelector(".rd-table-wrap > table")).not.toBeNull();
    expect(article().querySelector("h2")?.getAttribute("data-toc-number")).toBe("1");
    expect(document.querySelectorAll("#rd-toc a").length).toBeGreaterThanOrEqual(2);
  });

  test("keeps the author's numbers and uses an inline document as given", async () => {
    window.__DOC_MD__ = "# T\n\n## 1. First\n\n## 2. Second\n";
    await new Viewer(config()).boot(article());
    expect(fetched).toHaveLength(0);
    expect([...article().querySelectorAll("h2")].map((h) => h.textContent)).toEqual(["1. First", "2. Second"]);
  });

  test("a failed fetch or a shell without the sidebar shows the error in the article", async () => {
    await new Viewer(config()).boot(article());
    expect(article().querySelector(".rd-error")?.textContent).toBe("HTTP 404 fetching doc.md");
    document.getElementById("rd-toc")?.remove();
    window.__DOC_MD__ = "# T";
    await new Viewer(config()).boot(article());
    expect(article().querySelector(".rd-error")?.textContent).toBe(
      "richdocs: the shell lacks #rd-toc or #rd-toc-toggle",
    );
  });

  test("a review document opens the sidebar in review mode", async () => {
    window.__DOC_MD__ = '# PR\n\n<div data-rd-document-type="pr-review"></div>\n\n## Change\n\n### Detail\n';
    await new Viewer(config()).boot(article());
    expect(document.querySelector("#rd-toc")?.innerHTML).not.toBe("");
  });
});

describe("viewer blocks", () => {
  test("upgrades every rich fence, loading only the libraries it uses", async () => {
    served.set("points.json", [{ x: 1 }]);
    served.set("scene.json", { data: [{ y: [1, 2] }], layout: { title: "remote" } });
    window.__DOC_MD__ = [
      "# Blocks",
      fence("mermaid", "graph TD; A-->B"),
      fence("plotly", { data: "scene.json", height: 200 }),
      fence("plotly", { data: [], layout: {} }),
      fence("deckgl", { layers: [{ type: "ScatterplotLayer", data: "points.json" }] }),
      fence("cytoscape", { elements: { nodes: [{ data: { id: "a" } }], edges: [] } }),
    ].join("\n\n");
    const cfg = config();
    const viewer = new Viewer(cfg);
    await viewer.boot(article());
    expect(article().querySelectorAll(".rd-canvas")).toHaveLength(5);
    expect(article().querySelector(".rd-mermaid svg")).not.toBeNull();
    expect(calls.mermaid.map((m) => m.trim())).toEqual(["graph TD; A-->B"]);
    expect(calls.plotly[0]?.layout.title).toBe("remote");
    expect(calls.plotly[0]?.data).toEqual([{ y: [1, 2] }]);
    expect(calls.decks).toHaveLength(1);
    const scripts = [...document.head.querySelectorAll("script")].map((s) => s.getAttribute("src"));
    expect(scripts).toContain(cfg.cdn.deckgl ?? "");
    expect(scripts).not.toContain(cfg.cdn.maplibre ?? "");
    expect(scripts).not.toContain(cfg.cdn.highlight ?? "");
    const graph = article().querySelector(".rd-cytoscape");
    expect(graph && viewer.graphOf(graph)).not.toBeNull();
    expect(viewer.graphOf(document.body)).toBeNull();

    // A theme flip re-feeds every canvas.
    document.documentElement.setAttribute("data-theme", "dark");
    viewer.retheme();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(calls.plotly.length).toBeGreaterThan(2);
    expect(calls.finalized).toBe(1);
  });

  test("a vector basemap loads MapLibre and its stylesheet", async () => {
    window.__DOC_MD__ = fence("deckgl", { view: "map", basemapStyle: {} });
    const cfg = config();
    await new Viewer(cfg).boot(article());
    expect(document.head.querySelector(`script[src="${cfg.cdn.maplibre}"]`)).not.toBeNull();
    expect(document.head.querySelector(`link[href="${cfg.cdn.maplibreCss}"]`)).not.toBeNull();
    expect(calls.maps).toHaveLength(1);
  });

  test("a bad block shows its error and the rest still render", async () => {
    served.set("number.json", 7);
    window.__DOC_MD__ = [
      fence("plotly", "{not json"),
      fence("plotly", { data: "number.json" }),
      fence("plotly", { data: [] }),
      fence("mermaid", "BROKEN"),
    ].join("\n\n");
    await new Viewer(config()).boot(article());
    const messages = [...article().querySelectorAll(".rd-error")].map((e) => e.textContent);
    expect(messages).toHaveLength(3);
    expect(messages[1]).toBe("number.json holds neither an array nor an object");
    expect(messages[2]).toContain("Mermaid parse error");
    expect(calls.plotly).toHaveLength(1);
  });

  test("a missing CDN URL is a generator bug and fails the document", async () => {
    window.__DOC_MD__ = fence("plotly", { data: [] });
    await new Viewer(config({ cdn: {} })).boot(article());
    expect(article().querySelector(".rd-error")?.textContent).toBe("richdocs: #rd-config has no CDN URL for plotly");
  });
});

describe("viewer code highlighting", () => {
  test("highlights known languages and leaves the rest readable", async () => {
    window.__DOC_MD__ = [fence("ts", "const a = 1;"), fence("cobol", "DISPLAY 'HI'."), "```\nplain\n```"].join("\n\n");
    const cfg = config();
    await new Viewer(cfg).boot(article());
    const codes = [...article().querySelectorAll("pre > code")];
    expect(codes.map((c) => c.classList.contains("hljs"))).toEqual([true, false, false]);
    expect(document.head.querySelector(`script[src="${cfg.cdn.highlight}"]`)).not.toBeNull();
  });

  test("a highlighter CDN failure keeps the source and warns", async () => {
    window.__DOC_MD__ = fence("ts", "const a = 1;");
    await withFailedLoads(() => new Viewer(config()).boot(article()));
    expect(article().querySelector("code")?.classList.contains("hljs")).toBe(false);
    expect(article().querySelector(".rd-error")).toBeNull();
    expect(warnings).toHaveBeenCalledTimes(1);
  });
});
