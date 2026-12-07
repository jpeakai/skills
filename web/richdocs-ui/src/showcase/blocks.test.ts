import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import type { Tokens } from "@/theme/canvas";
import { defined } from "@/lib/defined";
import {
  divergingChart,
  embeddingBlock,
  heatmapChart,
  highlightChart,
  japanMapBlock,
  legTrip,
  mermaidDetail,
  mermaidSequence,
  STOP_RADIUS,
  sqlChart,
  subcategoryChart,
  travelModeColour,
} from "./blocks";
import type { Embedding, EmbeddingPoint } from "./payload";
import { parseDeckBlock } from "@/components/viz/rich-canvas/deckgl";
import { JAPAN_LEGS, JAPAN_STOPS, SPEND, SQL_QUERIES, TRAVEL_MODES, DEFAULT_SQL } from "./fixtures";

const SERIES = ["#aa0000", "#00aa00", "#0000aa", "#aaaa00", "#00aaaa", "#aa00aa", "#555555", "#999999"];
const theme = {
  background: "#ffffff",
  foreground: "#111111",
  card: "#fafafa",
  muted: "#eeeeee",
  mutedForeground: "#666666",
  primary: "#aa0000",
  primaryForeground: "#ffffff",
  link: "#aa0000",
  border: "#dddddd",
  radius: "8px",
  pill: "999px",
};
const plotly = {
  paper: "#ffffff",
  plot: "#ffffff",
  font: "#111111",
  grid: "#eeeeee",
  series: SERIES,
  sequential: ["#f0f0ff", "#a0a0ff", "#5050ff", "#0000aa"],
};
const tokens = {
  fonts: { sans: "Inter, sans-serif", mono: "monospace" },
  themes: { light: theme, dark: theme },
  canvas: { plotly: { light: plotly, dark: plotly } },
} as unknown as Tokens;
const CATEGORIES = ["Networking", "Security", "Compute", "Integration", "Database", "Storage", "AI", "Operations"];

type Json = Record<string, unknown>;

describe("subcategory line chart", () => {
  const ramps = [0, 1, 2, 3].map((f) => [1, 2, 3].map((j) => `#${String(f)}${String(j)}0000`));
  const block = subcategoryChart(tokens, ramps) as { data: Json[]; layout: Json };

  test("draws four families of three services, each a shade of its family's ramp", () => {
    expect(block.data).toHaveLength(12);
    block.data.forEach((t, i) => {
      const f = Math.floor(i / 3);
      expect(t.legendgroup).toBe(SPEND[f]?.family);
      expect((t.line as Json).color).toBe(ramps[f]?.[i % 3]);
      expect((t.y as number[]).length).toBe(12);
    });
  });

  test("puts a grouped legend on the right, outside the plot", () => {
    const legend = block.layout.legend as Json;
    expect(block.layout.showlegend).toBe(true);
    expect(legend).toMatchObject({ orientation: "v", xref: "paper", xanchor: "left", y: 1, yanchor: "top" });
    expect(legend.x as number).toBeGreaterThanOrEqual(1.02);
    expect(legend.traceorder).toBe("grouped");
  });

  test("refuses a ramp short of a shade", () => {
    expect(() => subcategoryChart(tokens, [["#000000"]])).toThrow("no palette shade");
  });
});

describe("checkout sequence diagram", () => {
  const source = mermaidSequence(tokens, "light", CATEGORIES);

  test("washes each subsystem box with its category slot at 16%", () => {
    expect(source).toContain("box rgba(170,0,0,0.16) Edge");
    expect(source).toContain("box rgba(0,170,0,0.16) Security");
    expect(source).toContain("box rgba(0,0,170,0.16) Compute");
    expect(source).toContain("rect rgba(0,0,170,0.1)");
  });

  test("uses the Mermaid 12 sequence features", () => {
    for (const feature of [
      "autonumber",
      '@{ "type": "boundary" }',
      '@{ "type": "queue" }',
      '@{ "type": "collections" }',
      "critical ",
      "option ",
      "break ",
      "par ",
      "->>()",
      "<<->>",
      "create participant",
      "destroy W",
      "Note over",
    ]) {
      expect(source).toContain(feature);
    }
  });
});

describe("Japan tour map", () => {
  const block = japanMapBlock(tokens, "light") as { layers: Json[]; initialViewState: Json };
  const layer = (id: string) =>
    defined(
      block.layers.find((l) => l.id === id),
      `layer ${id}`,
    );

  test("frames Japan", () => {
    expect(block.initialViewState.longitude as number).toBeGreaterThan(132);
    expect(block.initialViewState.longitude as number).toBeLessThan(140);
    for (const s of JAPAN_STOPS) {
      const [lon, lat] = s.coordinates;
      expect(lon).toBeGreaterThan(129);
      expect(lon).toBeLessThan(146);
      expect(lat).toBeGreaterThan(31);
      expect(lat).toBeLessThan(46);
    }
  });

  test("colours each leg by travel mode from the categorical palette", () => {
    const legs = layer("japan-journey");
    const data = legs.data as { mode: string }[];
    expect(data).toHaveLength(JAPAN_LEGS.length);
    const colour = legs.getColor as (d: { mode: string }) => number[];
    for (const d of data) {
      const slot = TRAVEL_MODES.indexOf(d.mode as (typeof TRAVEL_MODES)[number]);
      expect(colour(d).slice(0, 3)).toEqual(
        [0, 1, 2].map((i) => parseInt(defined(SERIES[slot], `slot ${slot}`).slice(1 + i * 2, 3 + i * 2), 16)),
      );
    }
  });

  test("draws every stop the same size and labels every stop", () => {
    expect(layer("japan-stops").getRadius).toBe(STOP_RADIUS);
    expect(layer("japan-labels").data).toHaveLength(JAPAN_STOPS.length);
    expect(JAPAN_STOPS.reduce((n, s) => n + s.nights, 0)).toBe(13); // 14 days, 13 nights
  });
});

describe("DuckDB example queries", () => {
  test("offers three distinct queries, the default first", () => {
    expect(SQL_QUERIES.length).toBeGreaterThanOrEqual(2);
    expect(SQL_QUERIES.length).toBeLessThanOrEqual(3);
    expect(SQL_QUERIES[0]?.sql).toBe(DEFAULT_SQL);
    expect(new Set(SQL_QUERIES.map((q) => q.id)).size).toBe(SQL_QUERIES.length);
    for (const q of SQL_QUERIES) expect(q.sql).toContain("FROM requests");
  });
});

describe("showcase sections", () => {
  const page = readFileSync(new URL("./Showcase.tsx", import.meta.url), "utf8");
  const audit = readFileSync(new URL("./ThemeAudit.tsx", import.meta.url), "utf8");

  test("drops Components in favour of UI Surfaces", () => {
    expect(page).not.toContain('title="Components"');
    expect(page).not.toContain("<Components />");
    expect(audit).toContain('title="UI Surfaces"');
  });
});

describe("DuckDB cells", () => {
  test("read BigInt and HUGEINT aggregates back as numbers", async () => {
    const { numeric } = await import("./duckdb");
    expect(numeric(552n)).toBe(552);
    expect(numeric({ toString: () => "552" })).toBe(552);
    expect(numeric("Auth")).toBe("Auth");
    expect(numeric(null)).toBeNull();
  });
});

describe("muted series chart", () => {
  const block = highlightChart(tokens, "light") as { data: Json[]; layout: Json };
  const ys = block.data.map((t) => t.y as number[]);
  const steps = (y: number[]) => y.slice(1).map((v, i) => v - defined(y[i], `point ${i}`));

  test("no series is a straight line", () => {
    for (const y of ys) expect(new Set(steps(y)).size).toBeGreaterThan(1);
  });

  test("the accented series starts inside the pack and ends above it", () => {
    const [accent = [], ...rest] = ys;
    const start = (y: number[]) => defined(y[0], "the first month");
    const end = (y: number[]) => defined(y.at(-1), "the last month");
    const first = rest.map(start);
    expect(start(accent)).toBeGreaterThan(Math.min(...first));
    expect(start(accent)).toBeLessThan(Math.max(...first));
    expect(end(accent)).toBeGreaterThan(Math.max(...rest.map(end)));
  });
});

describe("animated journey", () => {
  const block = japanMapBlock(tokens, "light") as { animate: { loop: number; speed: number }; layers: Json[] };
  const journey = defined(
    block.layers.find((l) => l.id === "japan-journey"),
    "the japan-journey layer",
  );

  test("is a TripsLayer on the block's loop, every leg timed in order", () => {
    expect(journey.type).toBe("TripsLayer");
    expect(journey.animated).toBe(true);
    const data = journey.data as { path: number[][]; timestamps: number[] }[];
    let last = -1;
    for (const d of data) {
      expect(d.timestamps).toHaveLength(d.path.length);
      expect(d.timestamps[0]).toBeGreaterThanOrEqual(last);
      last = defined(d.timestamps.at(-1), "the last timestamp");
    }
    expect(block.animate.loop).toBeGreaterThan(last);
  });

  test("a leg starts and ends on its stops", () => {
    const { path, timestamps } = legTrip([139.7, 35.7], [139.1, 35.2], 20);
    expect(path[0]).toEqual([139.7, 35.7]);
    const [lon = Number.NaN, lat = Number.NaN] = path.at(-1) ?? [];
    expect(lon).toBeCloseTo(139.1);
    expect(lat).toBeCloseTo(35.2);
    expect(timestamps[0]).toBe(20);
  });

  test("the renderer parses animate and rejects a bad loop", () => {
    expect(parseDeckBlock({ view: "map", animate: { loop: 90 } }).animate).toEqual({ loop: 90, speed: 1 });
    expect(() => parseDeckBlock({ view: "map", animate: { loop: 0 } })).toThrow("animate.loop");
  });
});

describe("map accessors", () => {
  const block = japanMapBlock(tokens, "light") as unknown as { layers: Json[] };
  const layer = (id: string) =>
    defined(
      block.layers.find((l) => l.id === id),
      `the ${id} layer`,
    );
  type Accessor = (d: unknown) => unknown;
  const accessor = (id: string, key: string) => layer(id)[key] as Accessor;

  test("legs draw their own path in their travel mode's slot; the route is faint", () => {
    const trip = defined((layer("japan-route").data as Json[])[0], "the first leg");
    expect(accessor("japan-route", "getPath")(trip)).toBe(trip.path);
    expect((accessor("japan-route", "getColor")(trip) as number[])[3]).toBe(90);
    expect(accessor("japan-journey", "getPath")(trip)).toBe(trip.path);
    expect(accessor("japan-journey", "getTimestamps")(trip)).toBe(trip.timestamps);
    expect((accessor("japan-journey", "getColor")(trip) as number[])[3]).toBe(255);
  });

  test("an overnight stop is filled by its day; a day trip is a ring", () => {
    const stops = layer("japan-stops").data as (Json & { nights: number })[];
    const overnight = defined(
      stops.find((s) => s.nights),
      "an overnight stop",
    );
    const dayTrip = defined(
      stops.find((s) => !s.nights),
      "a day trip",
    );
    expect(accessor("japan-stops", "getPosition")(overnight)).toBe(overnight.coordinates);
    expect(accessor("japan-stops", "getFillColor")(overnight)).not.toEqual(
      accessor("japan-stops", "getFillColor")(dayTrip),
    );
    // A ring's outline carries its day; an overnight dot keeps the light halo.
    expect(accessor("japan-stops", "getLineColor")(dayTrip)).not.toEqual(
      accessor("japan-stops", "getLineColor")(overnight),
    );
    expect(accessor("japan-stops", "getLineColor")(overnight)).toEqual(
      accessor("japan-stops", "getFillColor")(dayTrip),
    );
    expect(accessor("japan-stops", "getLineWidth")(overnight)).toBe(1.5);
    expect(accessor("japan-stops", "getLineWidth")(dayTrip)).toBe(3);
  });

  test("every label sits on its stop's side, clear of the dot", () => {
    const stops = layer("japan-labels").data as (Json & { side: string; caption: string })[];
    const offsets = new Map(stops.map((s) => [s.side, accessor("japan-labels", "getPixelOffset")(s)]));
    const gap = STOP_RADIUS + 5;
    const expected: Record<string, number[]> = { right: [gap, 0], left: [-gap, 0], above: [0, -gap], below: [0, gap] };
    for (const [side, offset] of offsets) expect(offset).toEqual(expected[side] ?? []);
    const first = defined(stops[0], "the first stop");
    expect(accessor("japan-labels", "getPosition")(first)).toBe(first.coordinates);
    expect(accessor("japan-labels", "getText")(first)).toBe(first.caption);
    expect(typeof accessor("japan-labels", "getTextAnchor")(first)).toBe("string");
    expect(typeof accessor("japan-labels", "getAlignmentBaseline")(first)).toBe("string");
  });

  test("a brand with no sequential scale colours every day in its link colour", () => {
    const flat = {
      ...tokens,
      canvas: { plotly: { light: { ...plotly, sequential: [] }, dark: plotly } },
    } as unknown as Tokens;
    const stops = (japanMapBlock(flat, "light") as unknown as { layers: Json[] }).layers[2] as Json;
    const overnight = defined(
      (stops.data as Json[]).find((s) => s.nights),
      "an overnight stop",
    );
    expect((stops.getFillColor as (d: unknown) => number[])(overnight)).toEqual([170, 0, 0, 255]);
  });

  test("a travel mode beyond the palette is refused", () => {
    const short = {
      ...tokens,
      canvas: { plotly: { light: { ...plotly, series: [] }, dark: plotly } },
    } as unknown as Tokens;
    expect(() => travelModeColour(short, "light", "Ferry")).toThrow("the palette has no slot for travel mode Ferry");
  });
});

describe("embedding block", () => {
  const point = (idx: number, topic: string, cluster: number): EmbeddingPoint => ({
    idx,
    topic,
    cluster,
    position: [idx, 0, 0],
    text: `chunk ${idx}`,
    label: `${topic} · chunk ${idx}`,
  });
  const embedding: Embedding = {
    topics: ["compute", "storage"],
    cosine: [],
    points: [point(0, "compute", 0), point(1, "storage", -1), point(2, "unknown", 9)],
  };
  type Layer = Json & {
    getColor: (d: EmbeddingPoint) => number[];
    onClick: (info: { object?: EmbeddingPoint }) => void;
  };

  test("topics take palette slots; an unknown topic wears the muted grey", () => {
    const picks: number[] = [];
    const block = embeddingBlock(tokens, "light", embedding, "topic", [], (i) => picks.push(i)) as { layers: Layer[] };
    expect(block.layers).toHaveLength(1);
    const points = defined(block.layers[0], "the point layer");
    expect(points.getColor(defined(embedding.points[0], "a point"))).toEqual([170, 0, 0, 255]);
    expect(points.getColor(defined(embedding.points[2], "a point"))).toEqual([102, 102, 102, 255]);
    points.onClick({});
    points.onClick({ object: embedding.points[1] });
    expect(picks).toEqual([1]);
  });

  test("clusters take slots by id, noise is grey, and a picked point wears a halo", () => {
    const block = embeddingBlock(tokens, "light", embedding, "cluster", [0], () => {}) as { layers: Layer[] };
    const [halo, points] = block.layers;
    expect(halo?.id).toBe("emb-halo");
    expect(halo?.data).toEqual([embedding.points[0]]);
    expect(halo?.getColor(defined(embedding.points[0], "a point"))).toEqual([170, 0, 0, 220]);
    const at = (i: number) => points?.getColor(defined(embedding.points[i], "a point"));
    expect(at(0)).toEqual([170, 0, 0, 255]);
    expect(at(1)).toEqual([102, 102, 102, 255]);
    expect(at(2)).toEqual([102, 102, 102, 255]);
  });
});

describe("optional charts and diagrams", () => {
  const bare = {
    ...tokens,
    canvas: { plotly: { light: { ...plotly, series: SERIES.slice(0, 1), sequential: undefined }, dark: plotly } },
  } as unknown as Tokens;

  test("a brand without a sequential or diverging scale draws neither chart", () => {
    expect(heatmapChart(bare, "light")).toBeNull();
    expect(divergingChart(bare, "light")).toBeNull();
    expect(heatmapChart(tokens, "light")).not.toBeNull();
  });

  test("a query chart needs a row, a label column and a number column", () => {
    expect(sqlChart(tokens, "light", ["a"], [])).toBeNull();
    expect(sqlChart(tokens, "light", ["a", "b"], [{ a: "x", b: "y" }])).toBeNull();
    const chart = sqlChart(tokens, "light", ["n", "label"], [{ n: 3, label: "x" }]) as {
      layout: { title: { text: string } };
    };
    expect(chart.layout.title.text).toBe("n by label");
  });

  test("a category beyond the palette gets no colour in either Mermaid diagram", () => {
    const detail = mermaidDetail(bare, "light", CATEGORIES);
    expect(detail).toContain("style edge fill:");
    expect(detail).not.toContain("style sec ");
    expect(mermaidSequence(bare, "light", CATEGORIES)).toContain("transparent");
  });
});
