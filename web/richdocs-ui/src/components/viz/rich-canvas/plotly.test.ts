import { describe, expect, test } from "bun:test";

import { TEST_THEME } from "@/test/canvas-theme";
import { parsePlotlyBlock, type PlotlyLike, plotlyLayout, plotlyRenderer } from "./plotly";

describe("plotly block", () => {
  test("parses data with default layout, config and height", () => {
    expect(parsePlotlyBlock({ data: [{ y: [1] }] })).toEqual({
      data: [{ y: [1] }],
      layout: {},
      config: {},
      height: 420,
    });
  });

  test("refuses missing traces and non-object layout or config", () => {
    expect(() => parsePlotlyBlock({})).toThrow("plotly: data must be an array of traces");
    expect(() => parsePlotlyBlock({ data: [], layout: [] })).toThrow("plotly: layout must be an object");
    expect(() => parsePlotlyBlock({ data: [], config: 1 })).toThrow("plotly: config must be an object");
  });

  test("layout takes the theme's surfaces and keeps the author's axis settings", () => {
    const layout = { title: "T", xaxis: { range: [0, 1] }, font: { size: 9 } };
    const out = plotlyLayout(layout, TEST_THEME);
    expect(out).toMatchObject({
      title: "T",
      paper_bgcolor: "#fefefe",
      plot_bgcolor: "#fafafa",
      font: { size: 9, color: "#111111", family: "Inter" },
      colorway: ["#aa0000", "#00aa00", "#0000aa"],
      xaxis: { range: [0, 1], gridcolor: "#dddddd" },
      yaxis: { gridcolor: "#dddddd" },
    });
    expect(out.colorway).not.toBe(TEST_THEME.series);
    expect(layout).toEqual({ title: "T", xaxis: { range: [0, 1] }, font: { size: 9 } });
  });
});

describe("plotly renderer", () => {
  test("sizes the block, reacts with a responsive themed chart, and purges on dispose", async () => {
    const calls: unknown[][] = [];
    const plotly: PlotlyLike = {
      react: async (...args) => calls.push(["react", ...args]),
      purge: (el) => calls.push(["purge", el]),
    };
    const r = plotlyRenderer(plotly);
    const el = document.createElement("div");
    await r.render(el, r.parse({ data: [], config: { displayModeBar: false }, height: 200 }), TEST_THEME);
    expect(el.style.height).toBe("200px");
    const [, target, data, layout, config] = calls[0] ?? [];
    expect(target === el).toBe(true);
    expect(data).toEqual([]);
    expect((layout as { paper_bgcolor: string }).paper_bgcolor).toBe("#fefefe");
    expect(config).toEqual({ responsive: true, displayModeBar: false });
    r.dispose?.(el);
    expect(calls[1]).toEqual(["purge", el]);
    expect(r.kind).toBe("plotly");
  });
});
