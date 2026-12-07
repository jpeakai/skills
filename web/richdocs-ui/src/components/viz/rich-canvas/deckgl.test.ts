import { afterEach, beforeEach, describe, expect, test } from "bun:test";

import { TEST_THEME } from "@/test/canvas-theme";
import { calls, deck, maplibre, resetCalls } from "@/test/libraries";
import {
  buildLayers,
  type DeckBlock,
  type DeckLike,
  deckglRenderer,
  deckPaletteFrom,
  initialView,
  OSM_TILES,
  parseDeckBlock,
  tooltipFor,
} from "./deckgl";

const PAL = deckPaletteFrom(TEST_THEME);
type Accessor = (d: unknown) => unknown;
const prop = (layer: { props: Record<string, unknown> } | undefined, key: string): Accessor =>
  layer?.props[key] as Accessor;

beforeEach(resetCalls);

describe("deckgl block", () => {
  test("defaults to an oklch orbit with a controller and the block height", () => {
    expect(parseDeckBlock({})).toEqual({
      view: "orbit",
      space: "oklch",
      layers: [],
      gamut: [],
      controller: true,
      height: 460,
    });
  });

  test("keeps every optional field it is given", () => {
    const block = parseDeckBlock({
      view: "map",
      space: "rgb",
      targetChroma: 0.12,
      basemap: true,
      basemapStyle: { version: 8 },
      initialViewState: { zoom: 3 },
      controller: false,
      height: 300,
      gamut: [0.5],
      animate: { loop: 10 },
    });
    expect(block).toMatchObject({
      view: "map",
      space: "rgb",
      targetChroma: 0.12,
      basemap: OSM_TILES,
      basemapStyle: { version: 8 },
      initialViewState: { zoom: 3 },
      controller: false,
      height: 300,
      gamut: [0.5],
      animate: { loop: 10, speed: 1 },
    });
    expect(parseDeckBlock({ basemap: "https://tiles.test/{z}/{x}/{y}.png" }).basemap).toBe(
      "https://tiles.test/{z}/{x}/{y}.png",
    );
    expect(parseDeckBlock({ animate: { loop: 4, speed: 2 } }).animate).toEqual({ loop: 4, speed: 2 });
  });

  test("names the field of the wrong shape", () => {
    const cases: [unknown, string][] = [
      [{ view: "globe" }, 'view must be "orbit" or "map"'],
      [{ space: "hsl" }, "space must be rgb, oklab or oklch"],
      [{ targetChroma: "0.1" }, "targetChroma must be a number"],
      [{ basemap: 1 }, "basemap must be true or a tile URL template"],
      [{ initialViewState: [] }, "initialViewState must be an object"],
      [{ layers: [1] }, "layers must be an array of objects"],
      [{ gamut: ["a"] }, "gamut must be an array of numbers"],
      [{ animate: { loop: 0 } }, "animate.loop must be a positive number"],
      [{ animate: 3 }, "animate.loop must be a positive number"],
      [{ animate: { loop: 1, speed: -1 } }, "animate.speed must be a positive number"],
    ];
    for (const [raw, message] of cases) expect(() => parseDeckBlock(raw)).toThrow(`deckgl: ${message}`);
  });
});

describe("deckgl layers", () => {
  test("an orbit gamut draws its frame and target ring before the authored layers", () => {
    const block = parseDeckBlock({
      gamut: [0.4, 0.7],
      targetChroma: 0.2,
      layers: [{ type: "ScatterplotLayer", data: [{ hex: "#ff0000" }, { hex: "#00ff00" }, { label: "no hex" }] }],
    });
    const layers = buildLayers(deck, block, PAL) as { props: Record<string, unknown> }[];
    expect(calls.layers.map((l) => l.type)).toEqual(["LineLayer", "LineLayer", "ScatterplotLayer"]);
    expect(layers[0]?.props.id).toBe("rich-canvas-frame");
    expect(layers[1]?.props.id).toBe("rich-canvas-layer-0-clip");
    const points = layers[2];
    expect(points?.props).toMatchObject({ id: "rich-canvas-layer-0", material: false, pickable: true });
    expect(prop(points, "getColor")({ hex: "#ff0000" })).toEqual([255, 0, 0, 255]);
    expect(prop(points, "getFillColor")({})).toEqual([0, 0, 0, 255]);
    expect(prop(points, "getPosition")({ hex: "#ffffff" })).toHaveLength(3);
    const frame = layers[0];
    const segment = { source: [0, 0, 0], target: [1, 1, 1], color: [1, 2, 3, 4] };
    expect(prop(frame, "getSourcePosition")(segment)).toEqual([0, 0, 0]);
    expect(prop(frame, "getTargetPosition")(segment)).toEqual([1, 1, 1]);
    expect(prop(frame, "getColor")(segment)).toEqual([1, 2, 3, 4]);
  });

  test("an authored colour accessor is kept", () => {
    const own = () => [9, 9, 9, 255];
    const block = parseDeckBlock({
      layers: [{ type: "ScatterplotLayer", getFillColor: own, data: [{ hex: "#123456" }] }],
    });
    const [layer] = buildLayers(deck, block, PAL) as { props: Record<string, unknown> }[];
    expect(layer?.props.getFillColor).toBe(own);
    expect(layer?.props.getColor).toBeUndefined();
  });

  test("a point cloud takes its own position and colour", () => {
    const block = parseDeckBlock({
      layers: [
        { type: "PointCloudLayer", id: "cloud", data: [{ position: [1, 2, 3], color: [4, 5, 6] }] },
        { type: "PointCloudLayer", data: [{ position: [0, 0, 0] }] },
      ],
    });
    const [cloud, plain] = buildLayers(deck, block, PAL) as { props: Record<string, unknown> }[];
    expect(cloud?.props.id).toBe("cloud");
    expect(prop(cloud, "getPosition")({ position: [1, 2, 3] })).toEqual([1, 2, 3]);
    expect(prop(cloud, "getColor")({ color: [4, 5, 6] })).toEqual([4, 5, 6]);
    expect(prop(cloud, "getFillColor")({ color: [4, 5, 6] })).toEqual([4, 5, 6]);
    expect(plain?.props.getColor).toBeUndefined();
  });

  test("a map draws opted-in tiles as bitmaps and an animated layer at the clock's time", () => {
    const block = parseDeckBlock({
      view: "map",
      basemap: true,
      animate: { loop: 30 },
      layers: [{ type: "TripsLayer", animated: true, data: [] }],
    });
    const [tiles, trips] = buildLayers(deck, block, PAL) as { props: Record<string, unknown> }[];
    expect(tiles?.props).toMatchObject({ id: "rich-canvas-basemap", data: OSM_TILES });
    expect(trips?.props.currentTime).toBe(30);
    const renderSubLayers = tiles?.props.renderSubLayers as (p: unknown) => { props: Record<string, unknown> };
    const sub = renderSubLayers({
      data: "tile.png",
      tile: {
        boundingBox: [
          [-10, -5],
          [10, 5],
        ],
      },
    });
    expect(sub.props).toMatchObject({ image: "tile.png", bounds: [-10, -5, 10, 5], data: null });
    const [, atTime] = buildLayers(deck, block, PAL, 7) as { props: Record<string, unknown> }[];
    expect(atTime?.props.currentTime).toBe(7);
    const still = parseDeckBlock({ layers: [{ type: "TripsLayer", animated: true }] });
    expect((buildLayers(deck, still, PAL)[0] as { props: Record<string, unknown> }).props.currentTime).toBe(0);
  });

  test("an unknown layer type fails by name", () => {
    expect(() => buildLayers(deck, parseDeckBlock({ layers: [{ type: "NopeLayer" }] }), PAL)).toThrow(
      "deckgl: unknown layer type: NopeLayer",
    );
    expect(() => buildLayers(deck, parseDeckBlock({ layers: [{}] }), PAL)).toThrow("unknown layer type: undefined");
  });
});

describe("deckgl tooltip and camera", () => {
  test("a text chunk shows its topic; a colour shows its OKLCH and clipping", () => {
    const block = parseDeckBlock({ targetChroma: 0.37 });
    const tip = tooltipFor(block, PAL, TEST_THEME);
    expect(tip({})).toBeNull();
    expect(tip({ object: { value: 1 } })).toBeNull();
    expect(tip({ object: { text: "body", topic: "compute" } })).toMatchObject({
      text: "COMPUTE\nbody",
      style: { fontFamily: "Inter", background: "#fafafa", color: "#111111" },
    });
    expect(tip({ object: { text: "plain" } })?.text).toBe("plain");
    expect(tip({ object: { name: "Region" } })).toMatchObject({
      text: "Region",
      style: { fontFamily: "JetBrains Mono" },
    });
    const red = tip({ object: { hex: "#ff0000" } })?.text ?? "";
    expect(red).toStartWith("#ff0000\nL ");
    expect(red).toContain("at the sRGB ceiling");
    expect(red).toContain("CLIPPED: asked 0.370");
    const grey = tooltipFor(parseDeckBlock({}), PAL, TEST_THEME)({ object: { label: "Grey", hex: "#808080" } })?.text;
    expect(grey).toStartWith("Grey\nL ");
    expect(grey).not.toContain("CLIPPED");
  });

  test("the camera targets the gamut slab, the map's world, or the author's view", () => {
    expect(initialView(parseDeckBlock({}))).toMatchObject({ target: [0, 0, 0], zoom: 8.6 });
    expect(initialView(parseDeckBlock({ gamut: [0.6, 0.8] }))).toMatchObject({ zoom: 9.5 });
    expect((initialView(parseDeckBlock({ gamut: [0.6, 0.8] })).target as number[])[1]).toBeCloseTo(0.2);
    expect(initialView(parseDeckBlock({ view: "map" }))).toEqual({ longitude: 0, latitude: 20, zoom: 1.2 });
    expect(initialView(parseDeckBlock({ initialViewState: { zoom: 4 } }))).toEqual({ zoom: 4 });
  });
});

describe("deckgl renderer", () => {
  const matchMedia = window.matchMedia;
  afterEach(() => {
    window.matchMedia = matchMedia;
  });

  test("builds a deck in the themed block, rebuilds on render and finalizes on dispose", () => {
    const r = deckglRenderer({ deck });
    expect(r.kind).toBe("deckgl");
    const el = document.createElement("div");
    const block = r.parse({ height: 240 });
    r.render(el, block, TEST_THEME);
    expect(el.style.height).toBe("240px");
    expect(el.style.position).toBe("relative");
    expect(calls.decks[0]).toMatchObject({
      parent: el,
      controller: true,
      parameters: { clearColor: [250 / 255, 250 / 255, 250 / 255, 1] },
    });
    r.render(el, r.parse({ view: "map" }), TEST_THEME);
    expect(calls.finalized).toBe(1);
    expect(calls.layers.map((l) => l.type)).toEqual(["OrbitView", "MapView"]);
    r.dispose?.(el);
    expect(calls.finalized).toBe(2);
    expect(el.childElementCount).toBe(0);
  });

  test("a custom palette colours the scene", () => {
    const r = deckglRenderer({ deck, palette: () => ({ ...PAL, background: "#000000" }) });
    const el = document.createElement("div");
    r.render(el, r.parse({}), TEST_THEME);
    expect(calls.decks[0]?.parameters).toEqual({ clearColor: [0, 0, 0, 1] });
  });

  test("a vector basemap hands the camera to MapLibre with deck as an overlay", () => {
    const r = deckglRenderer({ deck, maplibre });
    const el = document.createElement("div");
    const block = r.parse({
      view: "map",
      basemapStyle: "https://styles.test/style.json",
      initialViewState: { longitude: 5, latitude: 50, zoom: 4, pitch: 20 },
      controller: false,
    });
    r.render(el, block, TEST_THEME);
    expect(calls.maps[0]).toMatchObject({
      container: el,
      style: "https://styles.test/style.json",
      center: [5, 50],
      zoom: 4,
      pitch: 20,
      bearing: 0,
      interactive: false,
    });
    expect(calls.overlays[0]).toMatchObject({ interleaved: false, layers: [] });
    expect(calls.decks).toHaveLength(0);
    r.dispose?.(el);
    const plain = r.parse({ view: "map", basemapStyle: {} });
    r.render(el, plain, TEST_THEME);
    expect(calls.maps[1]).toMatchObject({ center: [0, 0], zoom: 1.2 });
  });

  test("a vector basemap needs MapLibre and deck's overlay", () => {
    const block = parseDeckBlock({ view: "map", basemapStyle: {} });
    const el = document.createElement("div");
    expect(() => deckglRenderer({ deck }).render(el, block, TEST_THEME)).toThrow(
      "basemapStyle needs the host to pass maplibre",
    );
    const bare = { ...deck, MapboxOverlay: undefined } as DeckLike;
    expect(() => deckglRenderer({ deck: bare, maplibre }).render(el, block, TEST_THEME)).toThrow(
      "basemapStyle needs deck.MapboxOverlay",
    );
  });

  test("an animated block advances its layers each frame and stops on dispose", async () => {
    const block: DeckBlock = parseDeckBlock({
      animate: { loop: 100, speed: 1 },
      layers: [{ type: "TripsLayer", animated: true }],
    });
    for (const style of [undefined, { version: 8 }]) {
      resetCalls();
      const r = deckglRenderer({ deck, maplibre });
      const el = document.createElement("div");
      const view = style ? { ...block, view: "map" as const, basemapStyle: style } : block;
      r.render(el, view, TEST_THEME);
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const host = (style ? calls.overlays[0] : calls.decks[0]) as { layers: { props: Record<string, unknown> }[] };
      const time = host.layers[0]?.props.currentTime;
      expect(typeof time).toBe("number");
      expect(time).toBeLessThan(100);
      r.dispose?.(el);
    }
  });

  test("reduced motion shows the final frame, still", () => {
    window.matchMedia = ((query: string) => ({ matches: query.includes("reduce") })) as typeof window.matchMedia;
    const r = deckglRenderer({ deck });
    const el = document.createElement("div");
    r.render(el, r.parse({ animate: { loop: 12 }, layers: [{ type: "TripsLayer", animated: true }] }), TEST_THEME);
    const layers = calls.decks[0]?.layers as { props: Record<string, unknown> }[];
    expect(layers[0]?.props.currentTime).toBe(12);
  });
});
