import { afterEach, describe, expect, test } from "bun:test";

import { withFailedLoads } from "@/test/dom";
import { loadCss, loadScript } from "./cdn";

afterEach(() => document.head.replaceChildren());

describe("CDN loading", () => {
  test("a script is injected once and every caller shares its load", async () => {
    const first = loadScript("https://cdn.test/a.js");
    expect(loadScript("https://cdn.test/a.js")).toBe(first);
    await first;
    expect(document.head.querySelectorAll('script[src="https://cdn.test/a.js"]')).toHaveLength(1);
  });

  test("a failed script rejects with its URL", async () => {
    // The test DOM loads every script as a success unless told to fail them.
    await withFailedLoads(async () => {
      await expect(loadScript("https://cdn.test/broken.js")).rejects.toThrow(
        "failed to load https://cdn.test/broken.js",
      );
    });
  });

  test("a stylesheet is added once", () => {
    loadCss("https://cdn.test/a.css");
    loadCss("https://cdn.test/a.css");
    expect(document.head.querySelectorAll('link[rel="stylesheet"]')).toHaveLength(1);
  });

  test("cytoscape loads its scripts in dependency order, registers dagre once, and shares the load", async () => {
    const registered: unknown[] = [];
    const dagre = { name: "dagre-extension" };
    window.cytoscape = Object.assign(() => ({}) as never, {
      use: (ext: unknown) => registered.push(ext),
    }) as unknown as typeof window.cytoscape;
    window.cytoscapeDagre = dagre as never;
    const cdn = {
      cytoscape: "https://cdn.test/cy.js",
      dagre: "https://cdn.test/dagre.js",
      cytoscapeDagre: "https://cdn.test/cyd.js",
    };
    // A fresh copy of the module: another file may already have loaded Cytoscape.
    const { loadCytoscape } = (await import(`./cdn?fresh=${Date.now()}`)) as typeof import("./cdn");
    const loading = loadCytoscape(cdn);
    expect(loadCytoscape(cdn)).toBe(loading);
    await loading;
    expect([...document.head.querySelectorAll("script")].map((s) => s.getAttribute("src"))).toEqual([
      cdn.cytoscape,
      cdn.dagre,
      cdn.cytoscapeDagre,
    ]);
    expect(registered).toEqual([dagre]);
  });
});
