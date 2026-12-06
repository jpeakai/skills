import { describe, expect, test } from "bun:test";
import { build_construction, family_of, surface_of } from "./construction.ts";
import { build_theme } from "./seed_css.ts";

const build = (text: string) => build_construction(build_theme(text).curator);

describe("theme construction", () => {
  const built = build(":root { --primary: #3366cc; --foreground: #111111; }\n.dark { --foreground: #eeeeee; }\n");

  test("groups numbered families and library surfaces", () => {
    expect(family_of("categorical-03")).toBe("categorical-NN");
    expect(family_of("palette-02-4")).toBe("palette-NN-J");
    expect(family_of("chart-5")).toBe("chart-N");
    expect(family_of("card")).toBe("card");
    expect(family_of("mermaid-primaryColor", "mermaid")).toBe("surface:mermaid");
    expect(surface_of("plotly-paper")).toBe("plotly");
    expect(surface_of("card")).toBeUndefined();
  });

  test("both modes carry nodes, links, params and values", () => {
    for (const mode of ["light", "dark"] as const) {
      const d = built[mode];
      const ids = new Set(d.nodes.map((n) => n.id));
      expect(ids.has("categorical-NN")).toBe(true);
      expect(ids.has("surface:mermaid")).toBe(true);
      for (const l of d.links) {
        expect(ids.has(l.source)).toBe(true);
        expect(ids.has(l.target)).toBe(true);
        expect(l.source).not.toBe(l.target);
        expect(l.reads).toBeGreaterThan(0);
      }
      expect(Object.keys(d.values).some((r) => surface_of(r))).toBe(false);
      for (const id of ids) if (id.startsWith("param:")) expect(d.params[id]).toBeTruthy();
    }
    expect(built.light.values.foreground).toBe("#111111");
    expect(built.dark.values.foreground).toBe("#eeeeee");
  });

  test("marks stated values and lists a group's members", () => {
    const node = (id: string) => built.light.nodes.find((n) => n.id === id);
    expect(node("primary")?.kind).toBe("stated");
    expect(node("muted")?.kind).toBe("derived");
    expect(node("param:reference.light")?.kind).toBe("default");
    const family = node("categorical-NN");
    expect(family?.members).toBe(family?.memberValues?.length);
    expect(family?.memberValues?.[0]?.role).toBe("categorical-01");
    expect(built.light.links).toContainEqual({
      source: "foreground",
      target: "card-foreground",
      reads: 1,
    });
  });
});
