import { afterEach, describe, expect, test } from "bun:test";
import cytoscape from "cytoscape";

import { TEST_THEME } from "@/test/canvas-theme";
import {
  cytoscapeRenderer,
  elementCategories,
  graphLayout,
  graphStyle,
  categorySlots,
  graphPaletteFrom,
  parseCytoscapeBlock,
} from "./rich-cytoscape";

// happy-dom lays nothing out, so the graph has no size; the null layout needs none.
const ELEMENTS = [
  { data: { id: "g", label: "Group", category: "Data" } },
  { data: { id: "a", label: "A", parent: "g" } },
  { data: { id: "b", label: "B", category: "Compute", variant: "alt" } },
  { data: { id: "ab", source: "a", target: "b", label: "reads" } },
];

afterEach(() => document.body.replaceChildren());

describe("cytoscape block", () => {
  test("takes categories from the elements, nodes before edges, with the dagre default layout", () => {
    const block = parseCytoscapeBlock({ elements: ELEMENTS });
    expect(block.categories).toEqual(["Data", "Compute"]);
    expect(block.layout).toMatchObject({ name: "dagre", rankDir: "LR" });
    expect(block.height).toBe(420);
  });

  test("accepts { nodes, edges } and an explicit category order and layout", () => {
    const block = parseCytoscapeBlock({
      elements: { nodes: [{ data: { id: "a", category: "X" } }], edges: [{ data: { source: "a", target: "a" } }] },
      categories: ["Y", "X"],
      layout: { name: "grid" },
      height: 200,
    });
    expect(block.categories).toEqual(["Y", "X"]);
    expect(block.layout.name).toBe("grid");
    expect(elementCategories({ nodes: [{ data: { category: "N" } }], edges: [] })).toEqual(["N"]);
  });

  test("names each malformed field", () => {
    expect(() => parseCytoscapeBlock([])).toThrow("cytoscape: the block payload must be a JSON object");
    expect(() => parseCytoscapeBlock({ elements: 1 })).toThrow("elements must be an array or { nodes, edges }");
    expect(() => parseCytoscapeBlock({ elements: [{}] })).toThrow("elements must be an array of elements");
    expect(() => parseCytoscapeBlock({ elements: { edges: [{ data: { source: "a" } }] } })).toThrow(
      "elements.edges must be an array of edges with data.source and data.target",
    );
    expect(() => parseCytoscapeBlock({ elements: [], layout: [] })).toThrow("layout must be an object");
    expect(() => parseCytoscapeBlock({ elements: [], categories: [1] })).toThrow(
      "categories must be an array of strings",
    );
    expect(() => parseCytoscapeBlock({ elements: [], height: -1 })).toThrow("height must be a positive number");
    expect(() => graphLayout({ name: 3 })).toThrow("layout.name must be a string");
  });
});

describe("graph style", () => {
  test("tints a categorised compound and borders it in its slot; an unknown category keeps the compound colours", () => {
    const p = graphPaletteFrom(TEST_THEME);
    const style = graphStyle(TEST_THEME, p, categorySlots(["Data"]));
    const rule = style.find((r) => "selector" in r && r.selector === ":parent[category]");
    const css = (rule as unknown as { style: Record<string, (el: { data(k: string): unknown }) => string> }).style;
    const el = (category: unknown) => ({ data: () => category });
    expect(css["border-color"]?.(el("Data"))).toBe("#aa0000");
    expect(css["background-color"]?.(el("Data"))).not.toBe(p.compoundBg);
    expect(css["border-color"]?.(el("Other"))).toBe(p.compoundBorder);
    expect(css["background-color"]?.(el(7))).toBe(p.compoundBg);
  });
});

describe("cytoscape renderer", () => {
  const block = () => parseCytoscapeBlock({ elements: ELEMENTS, layout: { name: "null" }, height: 300 });

  test("draws the graph once per block, adds one full-screen button, and hands the graph to diagram-zoom", () => {
    const r = cytoscapeRenderer(cytoscape, { expandLabel: "Expand" });
    const el = document.createElement("div");
    document.body.appendChild(el);
    r.render(el, r.parse({ elements: ELEMENTS, layout: { name: "null" }, height: 300 }), TEST_THEME);
    r.render(el, block(), TEST_THEME);
    expect(el.style.height).toBe("300px");
    expect(el.querySelectorAll(".diagram-zoom-expand")).toHaveLength(1);
    expect(el.querySelector(".diagram-zoom-expand")?.textContent).toBe("Expand");
    const graph = r.graphOf(el);
    expect(graph?.cy.nodes()).toHaveLength(3);
    expect(graph?.cy.userZoomingEnabled()).toBe(false);
    expect(r.graphOf(document.createElement("div"))).toBeNull();
  });

  test("hover lights a node and its edges, and leaving clears them", () => {
    const r = cytoscapeRenderer(cytoscape, { palette: graphPaletteFrom });
    const el = document.createElement("div");
    document.body.appendChild(el);
    r.render(el, block(), TEST_THEME);
    const cy = r.graphOf(el)?.cy;
    if (!cy) throw new Error("no graph");
    cy.$id("a").emit("mouseover");
    expect(cy.$id("a").hasClass("rich-cytoscape-hover")).toBe(true);
    expect(cy.$id("ab").hasClass("rich-cytoscape-hover")).toBe(true);
    cy.$id("a").emit("mouseout");
    expect(cy.$(".rich-cytoscape-hover")).toHaveLength(0);
  });

  test("dispose destroys the graph and empties the block", () => {
    const r = cytoscapeRenderer(cytoscape);
    const el = document.createElement("div");
    document.body.appendChild(el);
    r.render(el, block(), TEST_THEME);
    const cy = r.graphOf(el)?.cy;
    r.dispose(el);
    expect(cy?.destroyed()).toBe(true);
    expect(r.graphOf(el)).toBeNull();
    expect(el.childElementCount).toBe(0);
    expect(el.querySelector(".diagram-zoom-expand")).toBeNull();
    expect(r.kind).toBe("cytoscape");
  });
});
