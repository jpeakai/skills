// Theme construction: how a design profile's seed.css becomes its theme.css.
//
// design-profiles builds it (`profiles.ts construction`): per mode, each
// variable's built colour and the lineage the producer kept (which stated values
// and default constants each variable read). showcase.py runs its vendored copy
// on every shown brand's seed.css and embeds the result in the payload. These
// types mirror the producer's construction.ts output.

export type ConstructionKind = "stated" | "derived" | "default" | "surface";

export interface SankeyNode {
  /** A theme.css role, a grouped family, `surface:<library>`, or `param:<default>`. */
  id: string;
  kind: ConstructionKind;
  /** The built colour, for a role or the first member of a family. */
  hex?: string;
  /** How many roles a grouped node stands for. */
  members: number;
  /** A grouped node's roles and built colours, so a focused view can expand it into leaves. */
  memberValues?: { role: string; hex?: string }[];
}

export interface SankeyLink {
  source: string;
  target: string;
  /** How many member reads the band stands for. */
  reads: number;
}

export interface ConstructionMode {
  nodes: SankeyNode[];
  links: SankeyLink[];
  /** A default's value and the record that sets it, by node id. */
  params: Record<string, string>;
  /** Every built theme.css colour by role, surfaces aside. */
  values: Record<string, string>;
}

/** Each shown brand's construction, by brand name. */
export type Construction = Record<string, Record<"light" | "dark", ConstructionMode>>;

/**
 * The bands to draw: defaults optionally hidden, and with a focus only the
 * focused node, everything upstream of it and everything downstream of it.
 */
export function visibleLinks(links: readonly SankeyLink[], focus: string, hideDefaults: boolean): SankeyLink[] {
  let shown = hideDefaults ? links.filter((l) => !l.source.startsWith("param:")) : [...links];
  if (!focus) return shown;
  const up = new Set([focus]);
  const down = new Set([focus]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const l of shown) {
      if (up.has(l.target) && !up.has(l.source)) {
        up.add(l.source);
        grew = true;
      }
      if (down.has(l.source) && !down.has(l.target)) {
        down.add(l.target);
        grew = true;
      }
    }
  }
  shown = shown.filter((l) => (up.has(l.source) && up.has(l.target)) || (down.has(l.source) && down.has(l.target)));
  return shown;
}

/**
 * With a focus, every grouped node on screen (`categorical-NN` ×10, `palette-NN-J` ×50, a library surface ×303)
 * fans out into one leaf per member role, so the focused view names every variable it reaches.
 */
export function expandFamilies(
  nodes: readonly SankeyNode[],
  links: readonly SankeyLink[],
  focus: string,
): { nodes: SankeyNode[]; links: SankeyLink[] } {
  if (!focus) return { nodes: [...nodes], links: [...links] };
  const leaves: SankeyNode[] = [];
  const leafLinks: SankeyLink[] = [];
  for (const n of nodes) {
    for (const m of n.memberValues ?? []) {
      const id = `${n.id}::${m.role}`;
      leaves.push({
        id,
        kind: n.kind === "surface" ? "surface" : "derived",
        ...(m.hex ? { hex: m.hex } : {}),
        members: 1,
      });
      leafLinks.push({ source: n.id, target: id, reads: 1 });
    }
  }
  return { nodes: [...nodes, ...leaves], links: [...links, ...leafLinks] };
}

/** A node's label: a default with its value, a group with its count, else the variable. */
export function nodeLabel(n: SankeyNode, params: Record<string, string>): string {
  if (n.id.includes("::")) return `--${n.id.split("::")[1]}`;
  if (n.kind === "default") return `${n.id.slice(6)} = ${(params[n.id] ?? "").split(" (")[0]}`;
  if (n.id.startsWith("surface:")) return `${n.id.slice(8)} surface ×${n.members}`;
  return n.members > 1 ? `--${n.id} ×${n.members}` : `--${n.id}`;
}

/** A brand's seed name, for labels: its name less a variant suffix. */
export function seedOf(brand: string): string {
  return brand.replace(/ (profile|seed\.css)$/, "");
}

/** The categorical and palette families, in order, for the OKLCH view. */
export function paletteRoles(values: Record<string, string>): string[] {
  const order = (r: string) => r.split("-").slice(1).map(Number);
  const pick = (re: RegExp) =>
    Object.keys(values)
      .filter((r) => re.test(r))
      .sort((a, b) => {
        const [x0 = 0, x1 = 0] = order(a);
        const [y0 = 0, y1 = 0] = order(b);
        return x0 - y0 || x1 - y1;
      });
  return [...pick(/^categorical-\d+$/), ...pick(/^palette-\d+-\d+$/)];
}
