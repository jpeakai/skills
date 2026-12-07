import { afterAll, afterEach, beforeAll, describe, expect, spyOn, test } from "bun:test";

import type { CanvasRenderer } from "@/components/viz/rich-canvas/rich-canvas";
import { replaceDom } from "@/test/dom";
import { calls, installLibraries, resetCalls } from "@/test/libraries";
import { click, interact, type Mounted, render } from "@/test/render";
import { showcasePayload } from "@/test/showcase";
import { CanvasBlock, createRenderers, type Renderers } from "./CanvasBlock";
import type { EmbeddingPoint, ShowcasePayload } from "./payload";
import { Showcase } from "./Showcase";
import { initStore, setBrand, setMode } from "./store";

const DUCKDB = new URL("../test/duckdb-module.ts", import.meta.url).href;

let sc: ShowcasePayload;
let renderers: Renderers;
let page: Mounted;
let errors: ReturnType<typeof spyOn>;
const root = document.documentElement;

/** Wait inside act() until the serial draw queue has drawn what `done` looks for. */
async function until(done: () => boolean, what: string): Promise<void> {
  for (let i = 0; i < 200; i += 1) {
    if (done()) return;
    await interact(() => new Promise((resolve) => setTimeout(resolve, 5)));
  }
  throw new Error(`showcase test: timed out waiting for ${what}`);
}

/** Every draw queued so far has finished: nothing changes across a few turns. */
async function settle(): Promise<void> {
  let last = "";
  for (let i = 0; i < 200; i += 1) {
    const now = `${calls.plotly.length}/${calls.mermaid.length}/${calls.decks.length}/${calls.maps.length}`;
    if (now === last) return;
    last = now;
    await interact(() => new Promise((resolve) => setTimeout(resolve, 15)));
  }
}

const q = <E extends Element = HTMLElement>(selector: string) => page.container.querySelector<E>(selector);
const byText = (selector: string, text: string) =>
  [...page.container.querySelectorAll<HTMLElement>(selector)].find((el) => el.textContent?.includes(text)) ?? null;
const section = (title: string) => byText("section", title);
/** The decks drawn in this page, not in a page another file left behind. */
const mine = (decks: Record<string, unknown>[]) => decks.filter((d) => page.container.contains(d.parent as Node));
const diagrams = () => [...page.container.querySelectorAll(".sc-mermaid svg")];

/** Type into a React-controlled field: the native setter, then the input event React listens for. */
function type(el: HTMLTextAreaElement | null, value: string): void {
  if (!el) throw new Error("type: no field");
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")?.set?.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}

beforeAll(async () => {
  installLibraries();
  resetCalls();
  sc = showcasePayload(["osakanights", "v2ai"]);
  sc.cdn.duckdb = DUCKDB;
  initStore(sc.brands, "osakanights");
  renderers = createRenderers(sc.cdn);
  errors = spyOn(console, "error").mockImplementation(() => {});
  page = await render(<Showcase sc={sc} renderers={renderers} />);
  await settle();
});

// The brands' scoped themes and the CDN tags stay on the page; the next file gets a fresh window.
afterAll(async () => {
  await page.unmount();
  errors.mockRestore();
  await replaceDom();
});

afterEach(settle);

describe("showcase page", () => {
  test("draws every section through the document renderers", () => {
    const titles = [...page.container.querySelectorAll("section > h2")].map((h) => h.textContent);
    expect(titles).toEqual([
      "osakanights",
      "Colour Palette",
      "Typography",
      "UI Surfaces",
      "Plotly.js: Charts",
      "Mermaid.js",
      "Cytoscape.js: Network Graphs",
      "draw.io: Architecture Diagrams",
      "Deck.GL",
      "DuckDB-Wasm: In-Browser SQL",
      "Theme Construction",
    ]);
    expect(page.container.querySelectorAll(".sc-mermaid svg")).toHaveLength(2);
    expect(page.container.querySelectorAll("[data-plotly]").length).toBeGreaterThanOrEqual(6);
    // Two embeddings, the OKLCH space, the palette in OKLCH; the map rides MapLibre.
    expect(mine(calls.decks)).toHaveLength(4);
    expect(calls.maps.filter((m) => page.container.contains(m.container as Node))).toHaveLength(1);
    expect(renderers.graphOf(q(".sc-canvas.mt-4") as Element)).not.toBeNull();
    expect(renderers.graphOf(document.body)).toBeNull();
    expect(q("footer")?.textContent).toContain("osakanights ·");
    expect(q("footer")?.textContent).toContain("build test");
  });

  test("the palette shows every slot's shades and the brand's diverging scales", () => {
    const palette = section("Colour Palette");
    expect(palette?.querySelector('[aria-label="Shades of categorical slot 1"]')?.children).toHaveLength(5);
    expect(palette?.querySelector('[aria-label="Green to red under deuteranopia"]')?.children).toHaveLength(7);
    expect(palette?.querySelectorAll(".sc-pill").length).toBeGreaterThan(0);
    expect(byText("p.sc-label", "variables")?.textContent).toMatch(/^\d+ variables$/);
  });

  test("draw.io categories follow the brand as --cat-N", () => {
    expect(root.style.getPropertyValue("--cat-1")).toMatch(/^#[0-9a-f]{6}$/);
    expect(q("svg.sc-arch")).not.toBeNull();
  });

  test("a brand or mode switch redraws every canvas in the new theme", async () => {
    const before = { plotly: calls.plotly.length, decks: mine(calls.decks).length, diagrams: diagrams() };
    const cat = root.style.getPropertyValue("--cat-1");
    await interact(() => setBrand("v2ai"));
    await settle();
    expect(calls.plotly.length).toBeGreaterThan(before.plotly);
    expect(mine(calls.decks).length).toBeGreaterThan(before.decks);
    const after = diagrams();
    expect(after).toHaveLength(2);
    expect(after.some((svg) => before.diagrams.includes(svg))).toBe(false);
    expect(root.style.getPropertyValue("--cat-1")).not.toBe(cat);
    expect(q("footer")?.textContent).toContain("v2ai ·");
    await interact(() => setMode(root.getAttribute("data-theme") === "dark" ? "light" : "dark"));
    await settle();
    expect(diagrams().some((svg) => after.includes(svg))).toBe(false);
    await interact(() => setBrand("osakanights"));
  });
});

describe("deck.gl section", () => {
  const points = () => calls.layers.filter((l) => l.props.id === "emb-points").at(-1)?.props ?? {};
  const pick = (point: EmbeddingPoint | undefined) =>
    interact(() => (points().onClick as (info: { object?: EmbeddingPoint }) => void)({ object: point }));

  test("two picked points read their cosine distance; a third starts again", async () => {
    const [a, b, c] = sc.embeddings.local.points;
    expect(byText(".sc-panel p", "Click two points")?.textContent).toContain("None selected.");
    await pick(undefined);
    await pick(a);
    expect(byText(".sc-panel p", "Click two points")?.textContent).toContain("One selected");
    await pick(b);
    const readout = byText(".sc-panel p", "cosine distance");
    expect(readout?.textContent).toMatch(/cosine distance \d\.\d{3} · similarity \d\.\d{3}/);
    expect(readout?.textContent).toMatch(a?.topic === b?.topic ? /same topic/ : /different topics/);
    expect(calls.layers.some((l) => l.props.id === "emb-halo")).toBe(true);
    await pick(c);
    expect(byText(".sc-panel p", "Click two points")?.textContent).toContain("One selected");
    await pick(c);
    expect(byText(".sc-panel p", "Click two points")?.textContent).toContain("None selected.");
  });

  test("colour by cluster recolours the clouds, and the noise wears the muted grey", async () => {
    const before = mine(calls.decks).length;
    await interact(() => click(byText("[data-slot=toggle-group-item]", "Colour by cluster")));
    await settle();
    expect(mine(calls.decks).length).toBe(before + 2);
    const getColor = points().getColor as (d: EmbeddingPoint) => number[];
    const point = sc.embeddings.local.points[0] as EmbeddingPoint;
    expect(getColor({ ...point, cluster: -1 })).toHaveLength(4);
    expect(getColor({ ...point, cluster: 0 })).toHaveLength(4);
    // Radix deselects the active item; the colouring stays as it was.
    await interact(() => click(byText("[data-slot=toggle-group-item]", "Colour by cluster")));
    await interact(() => click(byText("[data-slot=toggle-group-item]", "Colour by topic")));
  });
});

describe("SQL section", () => {
  test("the default query runs at rest and an engine error is reported", async () => {
    const status = () => byText("[role=status]", "")?.textContent ?? "";
    await until(() => status().startsWith("SQL error"), "the default query");
    expect(status()).toContain("Parser Error");
  });

  test("an edited query drives the chart and the table", async () => {
    const field = q<HTMLTextAreaElement>('textarea[aria-label="SQL query"]');
    await interact(() => type(field, "SELECT service, requests, region FROM requests"));
    await interact(() => click(byText("button", "Run query")));
    await until(() => (byText("[role=status]", "")?.textContent ?? "").includes("rows"), "the edited query");
    const table = q("table:not(.sc-sp-table)");
    expect([...(table?.querySelectorAll("th") ?? [])].map((th) => th.textContent)).toEqual([
      "service",
      "requests",
      "region",
    ]);
    expect(table?.querySelector("td.font-mono")).not.toBeNull();
    await settle();
    expect(calls.plotly.at(-1)?.layout.title).toMatchObject({ text: "requests by service" });
  });

  test("picking an example query loads and runs it", async () => {
    await interact(() => click(byText("[data-slot=toggle-group-item]", "by region")));
    const field = q<HTMLTextAreaElement>('textarea[aria-label="SQL query"]');
    expect(field?.value).toStartWith("SELECT region");
    await until(() => (byText("[role=status]", "")?.textContent ?? "").startsWith("SQL error"), "the example query");
    await interact(() => click(byText("[data-slot=toggle-group-item]", "by region")));
  });
});

describe("architecture downloads", () => {
  test("saves the themed SVG and its drawio source", async () => {
    const saved: { name: string; href: string }[] = [];
    const anchor = spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      saved.push({ name: this.download, href: this.href });
    });
    try {
      await interact(() => click(byText("button", "Editable SVG")));
      await interact(() => click(byText("button", ".drawio")));
    } finally {
      anchor.mockRestore();
    }
    expect(saved.map((s) => s.name)).toEqual(["web-tier.svg", "web-tier.drawio"]);
    expect(saved[0]?.href).toStartWith("blob:");
  });
});

describe("theme construction", () => {
  const construction = () => section("Theme Construction");
  const sankey = () => calls.plotly.at(-1)?.data[0] as { node: { label: string[] }; link: { color: string[] } };

  test("draws the seed-to-theme flow and lists where each neutral comes from", () => {
    expect(construction()?.querySelector("select")).not.toBeNull();
    const inputs = [...(construction()?.querySelectorAll(".sc-inputs li") ?? [])].map((li) => li.textContent);
    expect(inputs.length).toBeGreaterThan(3);
    expect(inputs.some((t) => t?.includes("stated in the seed") || t?.includes("reads"))).toBe(true);
  });

  test("focus narrows the flow, and showing defaults widens it", async () => {
    const select = construction()?.querySelector("select");
    const option = select?.querySelector<HTMLOptionElement>('option[value="foreground"]');
    if (!select || !option) throw new Error("no focus list");
    const everything = calls.plotly.length;
    await interact(() => {
      select.value = "foreground";
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await settle();
    expect(calls.plotly.length).toBeGreaterThan(everything);
    expect(sankey().link.color.some((c) => c.endsWith(",0.65)"))).toBe(true);
    const focused = sankey().node.label.length;
    await interact(() => click(construction()?.querySelector('input[type="checkbox"]') ?? null));
    await settle();
    expect(sankey().node.label.length).toBeGreaterThanOrEqual(focused);
  });

  test("a brand with no build keeps its heading and says so", async () => {
    const built = sc.construction.v2ai;
    delete sc.construction.v2ai;
    try {
      await interact(() => setBrand("v2ai"));
      expect(construction()?.textContent).toContain("No construction was built for");
    } finally {
      if (built) sc.construction.v2ai = built;
      await interact(() => setBrand("osakanights"));
    }
  });
});

describe("canvas blocks", () => {
  test("each renderer loads its library once, from the pinned CDN", async () => {
    const fresh = createRenderers(sc.cdn);
    expect(await fresh.plotly()).toBe(await fresh.plotly());
    expect((await fresh.deckgl()).kind).toBe("deckgl");
    expect((await fresh.mermaid()).kind).toBe("mermaid");
    expect((await fresh.cytoscape()).kind).toBe("cytoscape");
    expect(document.head.querySelector(`link[href="${sc.cdn.maplibreCss}"]`)).not.toBeNull();
  });

  test("a renderer that fails to load shows its error in the block", async () => {
    const view = await render(<CanvasBlock load={() => Promise.reject(new Error("CDN down"))} payload={{}} />);
    await until(() => view.container.querySelector(".rd-error, .rich-canvas-error") !== null, "the load error");
    expect(view.container.textContent).toContain("CDN down");
    await view.unmount();
  });

  test("a block unmounted before its renderer arrives draws nothing", async () => {
    let arrive: (r: CanvasRenderer<unknown>) => void = () => {};
    const drawn: unknown[] = [];
    const renderer: CanvasRenderer<unknown> = {
      kind: "probe",
      parse: (raw) => raw,
      render: (_el, p) => void drawn.push(p),
    };
    const view = await render(
      <CanvasBlock
        load={() => new Promise<CanvasRenderer<unknown>>((resolve) => (arrive = resolve))}
        payload={{ n: 1 }}
      />,
    );
    await view.unmount();
    arrive(renderer);
    await settle();
    await interact(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(drawn).toHaveLength(0);
  });
});

describe("reset", () => {
  test("leaves the recording libraries clean for other files", () => {
    resetCalls();
    expect(calls.plotly).toHaveLength(0);
  });
});
