// The page entries run on import, as the inlined bundles do at the end of
// <body>. Each test lays out its page's shell, then imports the entry; a
// query string gives a fresh copy of the module for each run.
import { afterAll, beforeAll, describe, expect, spyOn, test } from "bun:test";

import { replaceDom } from "@/test/dom";
import { calls, installLibraries } from "@/test/libraries";
import { click, interact } from "@/test/render";
import { showcasePayload } from "@/test/showcase";
import { addStyle, pageCss, themeCss } from "@/test/theme";
import { closeZoom, zoomModal } from "./components/docs/diagram-zoom/diagram-zoom";

const VIEWER_SHELL = `
  <div id="rd-header-root"></div>
  <div class="rd-layout toc-sidebar-layout">
    <nav id="rd-toc" aria-label="Contents"></nav>
    <main><article id="rd-article">Loading…</article></main>
  </div>`;

const SHOWCASE_SHELL = `
  <div id="sc-header-root"></div>
  <div class="rd-layout toc-sidebar-layout">
    <nav id="rd-toc" aria-label="Contents"></nav>
    <main id="sc-main" class="sc-main"><article id="sc-article"></article></main>
  </div>`;

let run = 0;
const fresh = (path: string) => {
  run += 1;
  return import(`${path}?run=${run}`);
};

async function until(done: () => boolean, what: string): Promise<void> {
  for (let i = 0; i < 200; i += 1) {
    if (done()) return;
    await interact(() => new Promise((resolve) => setTimeout(resolve, 5)));
  }
  throw new Error(`entries test: timed out waiting for ${what}`);
}

let errors: ReturnType<typeof spyOn>;
let removeTheme = () => {};

beforeAll(() => {
  installLibraries();
  errors = spyOn(console, "error").mockImplementation(() => {});
});

// The entries wire listeners for the page's lifetime, so the next file gets a fresh window.
afterAll(async () => {
  closeZoom();
  removeTheme();
  errors.mockRestore();
  await replaceDom();
});

describe("viewer entry", () => {
  test("the dev page boots the viewer on its sample document", async () => {
    document.body.innerHTML = VIEWER_SHELL;
    // dev.ts adds theme.css whole; happy-dom drops the rule after its font
    // @import, so the test page carries the same theme without it.
    removeTheme = addStyle(pageCss(themeCss("osakanights")));
    await interact(async () => {
      await fresh("./dev");
    });
    const article = document.getElementById("rd-article");
    await until(() => article?.querySelector(".rd-mermaid svg") !== null, "the sample's diagram");
    expect(document.querySelector("#rd-header-root header")).not.toBeNull();
    expect(document.getElementById("rd-config")?.textContent).toContain('"buildId":"dev"');
    expect(article?.querySelector(".rd-table-wrap table")).not.toBeNull();
    expect(document.querySelectorAll("#rd-toc a").length).toBeGreaterThanOrEqual(3);
    // A click anywhere in a Mermaid block opens its diagram full screen.
    click(article?.querySelector(".rd-mermaid") ?? null);
    expect(zoomModal()?.querySelector("svg")).not.toBeNull();
    closeZoom();
  });

  test("a theme flip re-feeds the canvases and a graph opens full screen from its button", async () => {
    document.body.innerHTML = VIEWER_SHELL;
    const cdn = Object.fromEntries(
      ["cytoscape", "dagre", "cytoscapeDagre"].map((n) => [n, `https://cdn.test/entry/${n}.js`]),
    );
    const config = document.createElement("script");
    config.type = "application/json";
    config.id = "rd-config";
    config.textContent = JSON.stringify({ buildId: "t", source: "t.md", title: "Graph", cdn });
    document.body.append(config);
    const graph = {
      elements: {
        nodes: [{ data: { id: "a", label: "A" } }, { data: { id: "b", label: "B" } }],
        edges: [{ data: { source: "a", target: "b", label: "calls" } }],
      },
    };
    window.__DOC_MD__ = `# Graph\n\n\`\`\`cytoscape\n${JSON.stringify(graph)}\n\`\`\`\n`;
    await interact(async () => {
      await fresh("./viewer/main");
    });
    await until(() => document.querySelector(".rd-cytoscape .diagram-zoom-expand") !== null, "the graph");
    const before = document.documentElement.getAttribute("data-theme");
    await interact(() => click(document.getElementById("rd-theme-toggle")));
    expect(document.documentElement.getAttribute("data-theme")).not.toBe(before);
    click(document.querySelector(".rd-cytoscape .diagram-zoom-expand"));
    expect(zoomModal()?.querySelector(".diagram-zoom-graph")).not.toBeNull();
    closeZoom();
  });

  test("a shell without its mount points is refused", async () => {
    document.body.innerHTML = VIEWER_SHELL.replace('<div id="rd-header-root"></div>', "");
    const config = document.createElement("script");
    config.type = "application/json";
    config.id = "rd-config";
    config.textContent = JSON.stringify({ buildId: "t", source: "t.md", cdn: {} });
    document.body.append(config);
    await expect(fresh("./viewer/main")).rejects.toThrow("the shell lacks #rd-header-root or #rd-article");
  });
});

describe("showcase entry", () => {
  function page(shell: string): void {
    const sc = showcasePayload(["osakanights"]);
    document.body.innerHTML = shell;
    const block = document.createElement("script");
    block.type = "application/json";
    block.id = "sc-payload";
    block.textContent = JSON.stringify(sc);
    document.body.append(block);
  }

  test("mounts the header and page, numbers the sections and wires the sidebar and zoom", async () => {
    page(SHOWCASE_SHELL);
    await interact(async () => {
      await fresh("./showcase/main");
    });
    await until(() => calls.mermaid.length >= 2, "the Mermaid diagrams");
    expect(document.querySelector("#sc-header-root #sc-title")?.textContent).toBe("osakanights theme showcase");
    // The sidebar's folds wrap each heading, so a section's h2 is no longer its child.
    const numbers = [...document.querySelectorAll("#sc-article h2")].map((h) => h.getAttribute("data-toc-number"));
    expect(numbers.slice(0, 3)).toEqual(["1", "2", "3"]);
    expect(document.querySelectorAll("#rd-toc a").length).toBeGreaterThan(10);
    expect(document.getElementById("rd-toc-toggle")?.hidden).toBe(false);
    click(document.querySelector("svg.sc-arch"));
    expect(zoomModal()).not.toBeNull();
    closeZoom();
    await until(() => document.querySelector("#sc-article .diagram-zoom-expand") !== null, "the graph");
    click(document.querySelector("#sc-article .diagram-zoom-expand"));
    expect(zoomModal()?.querySelector(".diagram-zoom-graph")).not.toBeNull();
    closeZoom();
  });

  test("a shell without its mount points is refused", async () => {
    page(SHOWCASE_SHELL.replace('<nav id="rd-toc" aria-label="Contents"></nav>', ""));
    await expect(fresh("./showcase/main")).rejects.toThrow("the shell lacks #sc-header-root, #sc-article or #rd-toc");
  });
});
