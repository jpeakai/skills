// Theme construction data for the showcase: how each design-profiles example
// seed.css becomes its theme.css, read from the producer's own build.
//
// For every example and mode it records the built colour of each theme.css
// variable, and the Sankey of which stated values and default constants feed
// which variables (each Value's `inputs`, the producer's lineage). Library
// surfaces and the numbered colour families are grouped so the flow stays
// readable; a grouped node counts its members.
//
// Run by `make -C web/richdocs-ui build`; writes a Generated File the showcase
// generator embeds. Never hand-edit the output.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { DEFAULTS, EXAMPLES_DIR, MODES, SURFACES, type Mode } from "../../../skills/design-profiles/scripts/profiles.ts";
import { build_theme } from "../../../skills/design-profiles/scripts/seed_css.ts";
import type { Construction, ConstructionMode, SankeyLink, SankeyNode } from "../src/showcase/construction.ts";
import { familyOf } from "../src/showcase/construction.ts";

const OUT = resolve(import.meta.dir, "../../../skills/richdocs/assets/showcase.construction.json");

const surfaceOf = (role: string) => SURFACES.find((s) => role.startsWith(`${s}-`));

function buildMode(curator: ReturnType<typeof build_theme>["curator"], mode: Mode): ConstructionMode {
  const nodes = new Map<string, SankeyNode>();
  const members = new Map<string, Set<string>>();
  const links = new Map<string, SankeyLink>();
  const node = (raw: string): string => {
    const isParam = raw.startsWith("param:");
    const id = isParam ? raw : familyOf(raw, surfaceOf(raw));
    const value = isParam ? undefined : curator.values[mode].get(raw);
    const kind = isParam ? "default" : id.startsWith("surface:") ? "surface" : value?.stated ? "stated" : "derived";
    const seen = nodes.get(id);
    if (!seen) {
      nodes.set(id, { id, kind, hex: value?.hex?.slice(0, 7), members: 1 });
    } else if (kind === "stated") {
      seen.kind = "stated";
    }
    return id;
  };
  for (const role of curator.roles()) {
    const value = curator.values[mode].get(role);
    if (!value) continue;
    const target = node(role);
    const set = (members.get(target) ?? new Set<string>()).add(role);
    members.set(target, set);
    nodes.get(target)!.members = set.size;
    for (const input of value.inputs) {
      const source = node(input);
      if (source === target) continue;
      const key = `${source}>${target}`;
      const link = links.get(key) ?? { source, target, reads: 0 };
      link.reads += 1;
      links.set(key, link);
    }
  }
  for (const [id, set] of members) {
    if (set.size < 2) continue;
    nodes.get(id)!.memberValues = [...set].map((role) => {
      const hex = curator.values[mode].get(role)?.hex?.slice(0, 7);
      return hex ? { role, hex } : { role };
    });
  }
  const params: Record<string, string> = {};
  for (const id of nodes.keys()) {
    if (!id.startsWith("param:")) continue;
    const key = id.slice(6);
    const known = DEFAULTS[key as keyof typeof DEFAULTS];
    params[id] = known ? `${known[0]} (${known[1]})` : `${String(curator.params.get(key)?.value ?? "")} (seed)`;
  }
  // Every built colour that theme.css writes, surfaces aside: the specimens and
  // the OKLCH view read these.
  const values: Record<string, string> = {};
  for (const role of curator.roles()) {
    const hex = curator.values[mode].get(role)?.hex;
    if (hex && !surfaceOf(role)) values[role] = hex;
  }
  return { nodes: [...nodes.values()], links: [...links.values()], params, values };
}

const seeds = readdirSync(EXAMPLES_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();
const out: Construction = {};
for (const name of seeds) {
  const built = build_theme(readFileSync(join(EXAMPLES_DIR, name, "seed.css"), "utf8"));
  out[name] = Object.fromEntries(MODES.map((m) => [m, buildMode(built.curator, m)])) as Record<Mode, ConstructionMode>;
}
writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log(`construction: ${seeds.join(", ")} -> ${OUT}`);
