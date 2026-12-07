// deck.gl blocks: a 3D colour-space scene (`view: "orbit"`) or a geographic map
// (`view: "map"`).
//
// A colour space is a projection from rgb to a 3D position plus a frame showing
// its shape, so a block may list bare hex colours and the renderer places them.
// Layer specs are `{ type, ...props }`, where `type` names any deck.gl layer
// class, so the block stays open to every layer without a change here.
//
// A deck holds a WebGL context and a MapLibre map holds its own canvas: each is
// torn down before a rebuild, never re-styled.

import {
  CHROMA_EPSILON,
  clipSpokes,
  frameLines,
  hexToRgb,
  isColourSpace,
  maxChroma,
  project,
  rgba255,
  rgbToOklch,
  targetRing,
  type ColourSpace,
  type Rgba255,
} from "./colour-space";
import { blockHeight, isRecord, requireRecord, type Json } from "./payload";
import type { CanvasRenderer, CanvasTheme } from "./rich-canvas";

type Constructor = new (...props: Json[]) => object;

/** The deck.gl classes this renderer constructs, such as the `deck.gl` module or global. */
export interface DeckLike {
  Deck: new (props: Json) => { finalize(): void };
  OrbitView: Constructor;
  MapView: Constructor;
  LineLayer: Constructor;
  TileLayer: Constructor;
  BitmapLayer: Constructor;
  MapboxOverlay?: Constructor;
}

/** The MapLibre classes the vector-basemap path uses, such as `maplibre-gl`. */
export interface MapLibreLike {
  Map: new (options: Json) => { addControl(control: object): unknown; remove(): void };
}

export interface DeckPalette {
  background: string;
  ink: string;
  text: string;
  warning: string;
}

export interface DeckRendererOptions {
  deck: DeckLike;
  /** Required for blocks with `basemapStyle`; such a block fails without it. */
  maplibre?: MapLibreLike;
  /** Scene colours; defaults to the theme's plot, ink, text and warning. */
  palette?: (theme: CanvasTheme) => DeckPalette;
}

export interface DeckBlock {
  view: "orbit" | "map";
  space: ColourSpace;
  layers: Json[];
  gamut: number[];
  targetChroma?: number;
  basemap?: string;
  basemapStyle?: unknown;
  initialViewState?: Json;
  controller: boolean;
  height: number;
  /**
   * Loop time through the layers marked `animated: true` (such as a TripsLayer),
   * setting their `currentTime` from 0 to `loop` at `speed` time units a second.
   * Reduced motion shows the final frame, still.
   */
  animate?: { loop: number; speed: number };
}

export const OSM_TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

export function deckPaletteFrom(theme: CanvasTheme): DeckPalette {
  return { background: theme.plot, ink: theme.ink, text: theme.text, warning: theme.warning };
}

const numbers = (value: unknown, what: string): number[] => {
  if (value === undefined) return [];
  if (!Array.isArray(value) || !value.every((v): v is number => typeof v === "number")) {
    throw new Error(`deckgl: ${what} must be an array of numbers`);
  }
  return value;
};

function fail(what: string): never {
  throw new Error(`deckgl: ${what}`);
}

/** Reject a field of the wrong shape; absent fields take their defaults later. */
function checkDeckFields(p: Json): void {
  if (p.view !== undefined && p.view !== "orbit" && p.view !== "map") fail('view must be "orbit" or "map"');
  if (p.space !== undefined && !isColourSpace(p.space)) fail("space must be rgb, oklab or oklch");
  if (p.targetChroma !== undefined && typeof p.targetChroma !== "number") fail("targetChroma must be a number");
  if (p.basemap !== undefined && p.basemap !== true && typeof p.basemap !== "string") {
    fail("basemap must be true or a tile URL template");
  }
  if (p.initialViewState !== undefined && !isRecord(p.initialViewState)) fail("initialViewState must be an object");
}

function parseAnimate(raw: unknown): DeckBlock["animate"] {
  if (raw === undefined) return undefined;
  const a = isRecord(raw) ? raw : undefined;
  if (!a || typeof a.loop !== "number" || a.loop <= 0) fail("animate.loop must be a positive number");
  if (a.speed !== undefined && (typeof a.speed !== "number" || a.speed <= 0)) {
    fail("animate.speed must be a positive number");
  }
  return { loop: a.loop, speed: typeof a.speed === "number" ? a.speed : 1 };
}

const basemapOf = (basemap: unknown): string | undefined =>
  basemap === true ? OSM_TILES : typeof basemap === "string" ? basemap : undefined;

export function parseDeckBlock(raw: unknown): DeckBlock {
  const p = requireRecord("deckgl", raw);
  checkDeckFields(p);
  const layers = p.layers ?? [];
  if (!Array.isArray(layers) || !layers.every(isRecord)) fail("layers must be an array of objects");
  const basemap = basemapOf(p.basemap);
  const animate = parseAnimate(p.animate);
  return {
    view: p.view === "map" ? "map" : "orbit",
    space: isColourSpace(p.space) ? p.space : "oklch",
    layers,
    gamut: numbers(p.gamut, "gamut"),
    ...(typeof p.targetChroma === "number" ? { targetChroma: p.targetChroma } : {}),
    ...(basemap ? { basemap } : {}),
    ...(p.basemapStyle !== undefined ? { basemapStyle: p.basemapStyle } : {}),
    ...(isRecord(p.initialViewState) ? { initialViewState: p.initialViewState } : {}),
    controller: p.controller !== false,
    height: blockHeight("deckgl", p, 460),
    ...(animate ? { animate } : {}),
  };
}

function isConstructor(value: unknown): value is Constructor {
  return typeof value === "function";
}

type Datum = Json & { hex?: string; position?: unknown; color?: unknown };

const segmentAccessors = {
  getSourcePosition: (d: { source: unknown }) => d.source,
  getTargetPosition: (d: { target: unknown }) => d.target,
  getColor: (d: { color: unknown }) => d.color,
};

/** The deck.gl layers for a block: basemap, frame, then each authored layer. */
export function buildLayers(deck: DeckLike, block: DeckBlock, pal: DeckPalette, time?: number): object[] {
  const orbit = block.view === "orbit";
  const layers: object[] = [];

  // A map draws no basemap by default: the canvas is the basemap. Tiles opt in.
  if (!orbit && block.basemap) {
    const Bitmap = deck.BitmapLayer;
    layers.push(
      new deck.TileLayer({
        id: "rich-canvas-basemap",
        data: block.basemap,
        minZoom: 0,
        maxZoom: 19,
        tileSize: 256,
        renderSubLayers: (props: Json & { tile: { boundingBox: [[number, number], [number, number]] } }) => {
          const [[west, south], [east, north]] = props.tile.boundingBox;
          return new Bitmap(props, { data: null, image: props.data, bounds: [west, south, east, north] });
        },
      }),
    );
  }

  if (orbit && block.gamut.length) {
    let frame = frameLines(block.space, block.gamut, rgba255(pal.ink, 200));
    const target = block.targetChroma;
    if (target) frame = frame.concat(...block.gamut.map((L) => targetRing(L, target, rgba255(pal.warning, 130))));
    layers.push(new deck.LineLayer({ id: "rich-canvas-frame", data: frame, ...segmentAccessors, getWidth: 1.5 }));
  }

  block.layers.forEach((spec, i) => {
    layers.push(...authoredLayer(deck, block, pal, spec, i, time));
  });
  return layers;
}

/** One authored layer, preceded by its clip spokes when a colour-space layer asks for a target chroma. */
function authoredLayer(deck: DeckLike, block: DeckBlock, pal: DeckPalette, spec: Json, i: number, time?: number) {
  const { type, animated, ...props } = spec;
  // An animated layer takes the scene clock; with no loop running it shows its final frame.
  if (animated === true) props.currentTime = time ?? block.animate?.loop ?? 0;
  const Layer: unknown = typeof type === "string" ? Reflect.get(deck, type) : undefined;
  if (!isConstructor(Layer)) throw new Error(`deckgl: unknown layer type: ${String(type)}`);
  props.id ??= `rich-canvas-layer-${i}`;
  // Lit layers shade marks as solids, darkening each fill away from its own hex.
  props.material ??= false;
  // Hover tooltips fire only on pickable layers.
  props.pickable ??= true;
  const data: Datum[] = Array.isArray(props.data) ? props.data.filter(isRecord) : [];
  const first = data[0];
  const before: object[] = [];
  if (block.view === "orbit" && typeof first?.hex === "string") {
    colourSpaceAccessors(props, block);
    if (block.targetChroma) before.push(clipLayer(deck, props, data, block.targetChroma, pal));
  } else if (first?.position !== undefined) {
    pointCloudAccessors(props, first);
  }
  return [...before, new Layer(props)];
}

const ownColour = (props: Json): boolean => props.getColor !== undefined || props.getFillColor !== undefined;

/** A datum carrying `hex` is its own position and colour. */
function colourSpaceAccessors(props: Json, block: DeckBlock): void {
  const hexOf = (d: Datum): string => (typeof d.hex === "string" ? d.hex : "#000000");
  props.getPosition ??= (d: Datum) => project(block.space, hexOf(d));
  if (ownColour(props)) return;
  props.getColor = (d: Datum) => rgba255(hexOf(d));
  props.getFillColor = (d: Datum) => rgba255(hexOf(d));
}

function clipLayer(deck: DeckLike, props: Json, data: Datum[], targetChroma: number, pal: DeckPalette): object {
  const hexes = data.flatMap((d) => (typeof d.hex === "string" ? [d.hex] : []));
  return new deck.LineLayer({
    id: `${String(props.id)}-clip`,
    data: clipSpokes(hexes, targetChroma, rgba255(pal.warning, 235)),
    ...segmentAccessors,
    getWidth: 3,
  });
}

/**
 * A point cloud outside colour space, such as an embedding, carries its own
 * position and colour; PointCloudLayer would otherwise paint it all black.
 */
function pointCloudAccessors(props: Json, first: Datum): void {
  props.getPosition ??= (d: Datum) => d.position;
  if (first.color === undefined || ownColour(props)) return;
  props.getColor = (d: Datum) => d.color;
  props.getFillColor = (d: Datum) => d.color;
}

export interface Tooltip {
  text: string;
  style: Record<string, string>;
}

/** Hover text: a text chunk with its topic, or a colour's OKLCH and clipping. */
export function tooltipFor(block: DeckBlock, pal: DeckPalette, theme: CanvasTheme) {
  const box = {
    background: pal.background,
    color: pal.text,
    border: `1px solid ${pal.ink}`,
    borderRadius: "6px",
  };
  return (info: { object?: unknown }): Tooltip | null => {
    const o = info.object;
    if (!isRecord(o)) return null;
    if (typeof o.text === "string") {
      const topic = typeof o.topic === "string" ? `${o.topic.toUpperCase()}\n` : "";
      return {
        text: topic + o.text,
        style: {
          ...box,
          fontFamily: theme.fontSans,
          fontSize: "12px",
          padding: "8px 10px",
          maxWidth: "320px",
          whiteSpace: "normal",
          lineHeight: "1.4",
        },
      };
    }
    const hex = typeof o.hex === "string" ? o.hex : undefined;
    const label = [o.label, o.name, hex].find((v): v is string => typeof v === "string");
    if (!label) return null;
    return {
      text: hex ? label + colourReadout(hex, block.targetChroma) : label,
      style: { ...box, fontFamily: theme.fontMono, fontSize: "11px", padding: "6px 8px", whiteSpace: "pre" },
    };
  };
}

/** A colour's OKLCH, its sRGB chroma ceiling, and whether a target chroma clipped. */
function colourReadout(hex: string, target: number | undefined): string {
  const c = rgbToOklch(hexToRgb(hex));
  const ceiling = maxChroma(c.L, c.H);
  let body = `\nL ${c.L.toFixed(3)}  C ${c.C.toFixed(3)}  H ${c.H.toFixed(1)}°`;
  body += `\nsRGB ceiling here: ${ceiling.toFixed(3)}`;
  // At the ceiling is a property of the hue; clipped needs a request that fell short.
  if (c.C >= ceiling - CHROMA_EPSILON) body += "\nat the sRGB ceiling";
  if (target && ceiling < target - CHROMA_EPSILON) {
    body += `\nCLIPPED: asked ${target.toFixed(3)}, denied ${(target - ceiling).toFixed(3)}`;
  }
  return body;
}

/**
 * The opening camera. OrbitView zoom is log2(pixels per world unit), and every
 * space spans about one unit, so a scene needs about 2^9. A gamut study is a slab
 * at some lightness, so the camera targets that slab rather than the origin.
 */
export function initialView(block: DeckBlock): Json {
  if (block.initialViewState) return block.initialViewState;
  if (block.view === "map") return { longitude: 0, latitude: 20, zoom: 1.2 };
  const meanL = block.gamut.length ? block.gamut.reduce((a, b) => a + b, 0) / block.gamut.length : 0.5;
  return {
    target: [0, meanL - 0.5, 0],
    zoom: block.gamut.length ? 9.5 : 8.6,
    rotationX: 30,
    rotationOrbit: -28,
    minZoom: 7,
    maxZoom: 12,
  };
}

const num = (view: Json, key: string, fallback: number): number => {
  const value = view[key];
  return typeof value === "number" ? value : fallback;
};

const clearColour = (hex: string): Rgba255 => {
  const [r, g, b, a] = rgba255(hex);
  return [r / 255, g / 255, b / 255, a / 255];
};

interface Scene {
  deck?: { finalize(): void };
  map?: { remove(): void };
  stop?: () => void;
}

/** Drive `apply(time)` around the block's loop each frame; returns a stop. Reduced motion: none. */
function loopClock(block: DeckBlock, apply: (time: number) => void): (() => void) | undefined {
  const a = block.animate;
  if (!a || typeof requestAnimationFrame !== "function") return undefined;
  if (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
  let frame = 0;
  const start = performance.now();
  const tick = (now: number): void => {
    apply((((now - start) / 1000) * a.speed) % a.loop);
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}

interface VectorMapParts {
  deck: DeckLike;
  maplibre: MapLibreLike | undefined;
  pal: DeckPalette;
  getTooltip: ReturnType<typeof tooltipFor>;
}

function vectorMapScene(el: HTMLElement, block: DeckBlock, parts: VectorMapParts): Scene {
  const { deck, maplibre, pal, getTooltip } = parts;
  if (!maplibre) throw new Error("deckgl: basemapStyle needs the host to pass maplibre");
  if (!deck.MapboxOverlay) throw new Error("deckgl: basemapStyle needs deck.MapboxOverlay");
  const v = block.initialViewState ?? {};
  const map = new maplibre.Map({
    container: el,
    style: block.basemapStyle,
    center: [num(v, "longitude", 0), num(v, "latitude", 0)],
    zoom: num(v, "zoom", 1.2),
    pitch: num(v, "pitch", 0),
    bearing: num(v, "bearing", 0),
    interactive: block.controller,
    attributionControl: { compact: true },
  });
  const overlay = new deck.MapboxOverlay({
    interleaved: false,
    layers: buildLayers(deck, block, pal),
    getTooltip,
  }) as {
    setProps?(props: Json): void;
  };
  map.addControl(overlay);
  const stop = loopClock(block, (t) => overlay.setProps?.({ layers: buildLayers(deck, block, pal, t) }));
  return { map, ...(stop ? { stop } : {}) };
}

export function deckglRenderer(options: DeckRendererOptions): CanvasRenderer<DeckBlock> {
  const { deck, maplibre } = options;
  const paletteOf = options.palette ?? deckPaletteFrom;
  const scenes = new WeakMap<HTMLElement, Scene>();

  const teardown = (el: HTMLElement): void => {
    const scene = scenes.get(el);
    scene?.stop?.();
    scene?.deck?.finalize();
    scene?.map?.remove();
    scenes.delete(el);
  };

  return {
    kind: "deckgl",
    parse: parseDeckBlock,
    render(el, block, theme) {
      const pal = paletteOf(theme);
      el.style.height = `${block.height}px`;
      el.style.background = pal.background;
      el.style.position = "relative";
      teardown(el);
      const getTooltip = tooltipFor(block, pal, theme);

      // Vector basemap: MapLibre owns the map and camera; deck rides on top as an overlay.
      if (block.view === "map" && block.basemapStyle !== undefined) {
        scenes.set(el, vectorMapScene(el, block, { deck, maplibre, pal, getTooltip }));
        return;
      }

      const orbit = block.view === "orbit";
      const instance = new deck.Deck({
        parent: el,
        views: orbit
          ? new deck.OrbitView({ id: "orbit", orbitAxis: "Y", fovy: 50 })
          : new deck.MapView({ id: "map", repeat: true }),
        initialViewState: initialView(block),
        controller: block.controller,
        useDevicePixels: true,
        parameters: { clearColor: clearColour(pal.background) },
        layers: buildLayers(deck, block, pal),
        getTooltip,
      });
      const stop = loopClock(block, (t) =>
        (instance as { setProps?(props: Json): void }).setProps?.({ layers: buildLayers(deck, block, pal, t) }),
      );
      scenes.set(el, { deck: instance, ...(stop ? { stop } : {}) });
    },
    dispose(el) {
      teardown(el);
      el.replaceChildren();
    },
  };
}
