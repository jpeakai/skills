// The CDN libraries the pages load, as globals for tests. Cytoscape and marked
// are the real libraries, at the pages' pinned versions. Mermaid, Plotly and deck.gl need a browser's layout and WebGL,
// so recording stand-ins take their place: each keeps the calls it received,
// and draws a marker into the block so tests read the DOM as they would.
import cytoscape from "cytoscape";
import { marked } from "marked";

import type { DeckLike, MapLibreLike } from "@/components/viz/rich-canvas/deckgl";
import type { MermaidLike } from "@/components/viz/rich-canvas/mermaid";
import type { PlotlyLike } from "@/components/viz/rich-canvas/plotly";

export interface Calls {
  plotly: { el: HTMLElement; data: unknown[]; layout: Record<string, unknown> }[];
  mermaid: string[];
  decks: Record<string, unknown>[];
  maps: Record<string, unknown>[];
  overlays: Record<string, unknown>[];
  finalized: number;
  layers: { type: string; props: Record<string, unknown> }[];
}

export const calls: Calls = { plotly: [], mermaid: [], decks: [], maps: [], overlays: [], finalized: 0, layers: [] };

export function resetCalls(): void {
  Object.assign(calls, { plotly: [], mermaid: [], decks: [], maps: [], overlays: [], finalized: 0, layers: [] });
}

export const plotly: PlotlyLike = {
  async react(el, data, layout) {
    calls.plotly.push({ el, data, layout });
    el.setAttribute("data-plotly", String(data.length));
  },
  purge(el) {
    el.removeAttribute("data-plotly");
  },
};

export const mermaid: MermaidLike = {
  initialize() {},
  async render(id, text) {
    calls.mermaid.push(text);
    if (text.includes("BROKEN")) throw new Error("Mermaid parse error");
    return { svg: `<svg id="${id}" viewBox="0 0 100 50"><text>${text.length}</text></svg>` };
  },
};

/** A deck.gl layer class that records its props, for any `type` a block names. */
function layerClass(type: string) {
  return class {
    props: Record<string, unknown>;
    constructor(...props: Record<string, unknown>[]) {
      this.props = Object.assign({}, ...props);
      calls.layers.push({ type, props: this.props });
    }
  };
}

class Deck {
  props: Record<string, unknown>;
  constructor(props: Record<string, unknown>) {
    this.props = props;
    calls.decks.push(props);
    (props.parent as HTMLElement).appendChild(document.createElement("canvas"));
  }
  setProps(props: Record<string, unknown>) {
    Object.assign(this.props, props);
  }
  finalize() {
    calls.finalized += 1;
  }
}

class MapboxOverlay {
  props: Record<string, unknown>;
  constructor(props: Record<string, unknown>) {
    this.props = props;
    calls.overlays.push(props);
  }
  setProps(props: Record<string, unknown>) {
    Object.assign(this.props, props);
  }
}

const names = [
  "OrbitView",
  "MapView",
  "LineLayer",
  "TileLayer",
  "BitmapLayer",
  "ScatterplotLayer",
  "PointCloudLayer",
  "TripsLayer",
  "PathLayer",
  "TextLayer",
];
export const deck = {
  Deck,
  MapboxOverlay,
  ...Object.fromEntries(names.map((n) => [n, layerClass(n)])),
} as unknown as DeckLike;

export const maplibre: MapLibreLike = {
  Map: class {
    controls: object[] = [];
    constructor(options: Record<string, unknown>) {
      calls.maps.push(options);
    }
    addControl(control: object) {
      this.controls.push(control);
    }
    remove() {}
  },
};

/** Put every library on window, as the pinned CDN scripts do. */
export function installLibraries(): void {
  Object.assign(window, {
    Plotly: plotly,
    mermaid,
    deck,
    maplibregl: maplibre,
    cytoscape: Object.assign(
      (options: cytoscape.CytoscapeOptions) => cytoscape({ ...options, layout: { name: "null" } }),
      {
        use() {},
      },
    ),
    cytoscapeDagre: {},
    marked: { parse: (md: string) => marked.parse(md, { async: false }) },
    hljs: {
      getLanguage: (name: string | undefined) => (name === "ts" ? {} : undefined),
      highlightElement: (el: HTMLElement) => el.classList.add("hljs"),
    },
  });
}
