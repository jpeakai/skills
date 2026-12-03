import { describe, expect, test } from "bun:test";

import { expandFamilies, familyOf, nodeLabel, paletteRoles, seedOf, visibleLinks, type SankeyLink, type SankeyNode } from "./construction";

const LINKS: SankeyLink[] = [
  { source: "param:reference.light", target: "background", reads: 1 },
  { source: "primary", target: "ring", reads: 1 },
  { source: "background", target: "card", reads: 1 },
  { source: "card", target: "popover", reads: 1 },
  { source: "primary", target: "link", reads: 1 },
];

describe("theme construction", () => {
  test("numbered families and library surfaces collapse to one node", () => {
    expect(familyOf("categorical-03")).toBe("categorical-NN");
    expect(familyOf("palette-04-2")).toBe("palette-NN-J");
    expect(familyOf("chart-5")).toBe("chart-N");
    expect(familyOf("plotly-paper", "plotly")).toBe("surface:plotly");
    expect(familyOf("muted-foreground")).toBe("muted-foreground");
  });

  test("focus keeps the node, its ancestors and its descendants only", () => {
    const shown = visibleLinks(LINKS, "card", false).map((l) => `${l.source}>${l.target}`);
    expect(shown).toEqual(["param:reference.light>background", "background>card", "card>popover"]);
  });

  test("hiding defaults drops every band from a default constant", () => {
    expect(visibleLinks(LINKS, "", true).some((l) => l.source.startsWith("param:"))).toBe(false);
  });

  test("labels name defaults with their value and groups with their count", () => {
    const params = { "param:offset.card": "0.03 (DT-010)" };
    expect(nodeLabel({ id: "param:offset.card", kind: "default", members: 1 }, params)).toBe("offset.card = 0.03");
    expect(nodeLabel({ id: "categorical-NN", kind: "derived", members: 8 }, params)).toBe("--categorical-NN ×8");
    expect(nodeLabel({ id: "surface:plotly", kind: "surface", members: 12 }, params)).toBe("plotly surface ×12");
  });

  test("a variant brand reads its namesake seed", () => {
    expect(seedOf("osakanights profile")).toBe("osakanights");
    expect(seedOf("osakanights seed.css")).toBe("osakanights");
  });

  test("palette roles come in numeric order, categorical first", () => {
    const values = { "palette-10-1": "#1", "palette-02-3": "#2", "palette-02-1": "#3", "categorical-02": "#4", "categorical-01": "#5", card: "#6" };
    expect(paletteRoles(values)).toEqual(["categorical-01", "categorical-02", "palette-02-1", "palette-02-3", "palette-10-1"]);
  });
});

describe("expanding grouped nodes", () => {
  const nodes: SankeyNode[] = [
    { id: "primary", kind: "stated", hex: "#5c4295", members: 1 },
    {
      id: "categorical-NN",
      kind: "derived",
      hex: "#c3affd",
      members: 2,
      memberValues: [
        { role: "categorical-01", hex: "#c3affd" },
        { role: "categorical-02", hex: "#e9b26a" },
      ],
    },
  ];
  const links: SankeyLink[] = [{ source: "primary", target: "categorical-NN", reads: 2 }];

  test("leaves nothing expanded without a focus", () => {
    expect(expandFamilies(nodes, links, "").nodes).toHaveLength(2);
  });

  test("with a focus, hangs one leaf per member off its group", () => {
    const out = expandFamilies(nodes, links, "categorical-NN");
    expect(out.nodes.map((n) => n.id)).toContain("categorical-NN::categorical-02");
    expect(out.links).toContainEqual({ source: "categorical-NN", target: "categorical-NN::categorical-01", reads: 1 });
    expect(nodeLabel(out.nodes.at(-1)!, {})).toBe("--categorical-02");
  });
});
