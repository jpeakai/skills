import { describe, expect, test } from "bun:test";

import { categoryColour, categorySlots, graphPaletteFrom, mixHex } from "./palette";

const theme = {
  mode: "light" as const,
  fontSans: "Inter",
  plot: "#ffffff",
  text: "#111111",
  grid: "#dddddd",
  ink: "#666666",
  series: ["#aa0000", "#00aa00"],
};

describe("graph palette", () => {
  test("tints fills from the first slot toward the plot", () => {
    const p = graphPaletteFrom(theme);
    expect(p.nodeBorder).toBe("#aa0000");
    expect(p.nodeFill).toBe(mixHex("#aa0000", "#ffffff", 0.85));
    expect(p.nodeLabel).toBe("#111111");
    expect(p.canvas).toBe("#ffffff");
    expect(p.shape).toBe("round-rectangle");
  });

  test("falls back to the ink with an empty palette", () => {
    expect(graphPaletteFrom({ ...theme, series: [] }).nodeBorder).toBe("#666666");
  });

  test("blends #rgb shorthand and refuses a non-hex", () => {
    expect(mixHex("#000", "#fff", 0.5)).toBe("#808080");
    expect(() => mixHex("red", "#fff", 0.5)).toThrow("Not a hex colour: red");
  });
});

describe("category slots", () => {
  test("number categories in first-seen order, skipping blanks and repeats", () => {
    const slots = categorySlots(["b", "", "a", "b"]);
    expect([...slots]).toEqual([
      ["b", 0],
      ["a", 1],
    ]);
  });

  test("give a category its slot's colour, and null past the palette or for an unknown name", () => {
    const slots = categorySlots(["a", "b", "c"]);
    expect(categoryColour(theme.series, slots, "b")).toBe("#00aa00");
    expect(categoryColour(theme.series, slots, "c")).toBeNull();
    expect(categoryColour(theme.series, slots, "z")).toBeNull();
  });
});
