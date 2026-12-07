// Theme audit sections.
//
//   Surfaces      real shadcn/ui furniture in the theme's roles, both modes
//   Construction  the seed → theme.css Sankey, and the palette in OKLCH
//
// The specimens and the palette read the brand's own theme.css (brand.values).
// Only the Sankey needs the producer's lineage (payload.construction), which
// showcase.py builds from every brand's seed.css or fails. A brand missing from
// it still keeps its heading and shows a note, so the section's children never
// change (see furniture.tsx).

import { useMemo, useState, type CSSProperties, type ReactNode } from "react";

import { hexToRgb, rgbToOklch } from "@/components/viz/rich-canvas/colour-space";
import { defined } from "@/lib/defined";
import type { Mode } from "@/theme/tokens";
import { CanvasBlock, type Renderers } from "./CanvasBlock";
import {
  nodeLabel,
  paletteRoles,
  seedOf,
  expandFamilies,
  visibleLinks,
  type ConstructionMode,
  type SankeyNode,
} from "./construction";
import { Lede, Note, Panel, Section } from "./furniture";
import type { Brand, ShowcasePayload } from "./payload";

const MODES: Mode[] = ["light", "dark"];
/** The neutrals an audit reads first, in the order the focus list offers them. */
const NEUTRALS = [
  "background",
  "card",
  "muted",
  "popover",
  "foreground",
  "muted-foreground",
  "faint-foreground",
  "border",
  "border-strong",
  "input",
];
/** Furniture colours for the flow itself, never a brand's: stated, default, surface. */
const FLOW: Record<Mode, { stated: string; default: string; surface: string; rule: string }> = {
  light: { stated: "#c2410c", default: "#8a8f98", surface: "#6b7280", rule: "#6b7280" },
  dark: { stated: "#fb923c", default: "#7d828c", surface: "#9ca3af", rule: "#9ca3af" },
};

function useSeed(sc: ShowcasePayload, brand: string) {
  return { seed: seedOf(brand), built: sc.construction[brand] };
}

function NoSeed({ seed }: { seed: string }) {
  return (
    <Note>
      No construction was built for <code className="sc-code">{seed}</code>, so there is no build to show for this
      brand.
    </Note>
  );
}

// ── shadcn/ui surface specimens ─────────────────────────────────────────────

/** A variable name beside the element that wears it. */
function Tag({ children }: { children: ReactNode }) {
  return <code className="sc-tag">{children}</code>;
}

function Specimen({ mode, values }: { mode: Mode; values: Record<string, string> }) {
  // The profile's roles as CSS variables on this subtree only, so both modes
  // sit side by side whatever the page's own mode is.
  const scope = Object.fromEntries(Object.entries(values).map(([role, hex]) => [`--${role}`, hex])) as CSSProperties;
  const button = (role: string) => (
    <button
      type="button"
      className="sc-sp-button"
      style={{ background: `var(--${role})`, color: `var(--${role}-foreground)` }}
    >
      {role}
      <Tag>--{role}</Tag>
    </button>
  );
  return (
    <div className="sc-sp" style={scope} data-specimen-mode={mode}>
      <div className="sc-sp-head">
        <strong>{mode}</strong>
        <Tag>--background · --foreground</Tag>
      </div>
      <div className="sc-sp-body">
        <aside className="sc-sp-sidebar">
          <Tag>--sidebar</Tag>
          <Tag>--sidebar-foreground</Tag>
          <Tag>--sidebar-border</Tag>
          <div className="sc-sp-nav">Overview</div>
          <div className="sc-sp-nav sc-sp-nav-on">
            Reports <Tag>--sidebar-accent</Tag>
          </div>
          <div className="sc-sp-nav">Settings</div>
          <div className="sc-sp-nav sc-sp-nav-primary">
            New <Tag>--sidebar-primary</Tag>
          </div>
        </aside>
        <div className="sc-sp-main">
          <div className="sc-sp-card">
            <Tag>--card · --card-foreground</Tag>
            <div className="sc-sp-title">Monthly spend</div>
            <p>
              Card text, with <a href="#ui-surfaces">an inline link</a> <Tag>--link</Tag>
            </p>
            <span className="sc-sp-badge">
              Available <Tag>badge · --link</Tag>
            </span>
          </div>
          <div className="sc-sp-muted">
            <Tag>--muted</Tag>
            <p className="sc-sp-mf">
              Secondary text <Tag>--muted-foreground</Tag>
            </p>
            <p className="sc-sp-ff">
              Faint text <Tag>--faint-foreground</Tag>
            </p>
          </div>
          <div className="sc-sp-popover">
            <Tag>--popover · --popover-foreground</Tag>
            <div>Rename · Duplicate · Archive</div>
          </div>
          <div className="sc-sp-row-group">
            <label className="sc-sp-field">
              <input readOnly value="Search" aria-label={`Input specimen, ${mode}`} />
              <Tag>--input</Tag>
            </label>
            <label className="sc-sp-field sc-sp-field-focus">
              <input readOnly value="Focused" aria-label={`Focused input specimen, ${mode}`} />
              <Tag>--ring</Tag>
            </label>
          </div>
          <div className="sc-sp-rules">
            <div className="sc-sp-rule" style={{ borderColor: "var(--border)" }}>
              <Tag>--border</Tag>
            </div>
            <div className="sc-sp-rule" style={{ borderColor: "var(--border-strong)" }}>
              <Tag>--border-strong</Tag>
            </div>
          </div>
          <div className="sc-sp-buttons">
            {button("primary")}
            {button("secondary")}
            {button("accent")}
            {button("destructive")}
          </div>
          <div className="sc-sp-list">
            <div className="sc-sp-item">NAT Gateway</div>
            <div className="sc-sp-item sc-sp-item-hover">
              S3 Standard-IA <Tag>--accent · hovered</Tag>
            </div>
            <div className="sc-sp-item sc-sp-item-selected">
              CloudFront <Tag>--selected</Tag>
            </div>
          </div>
          <table className="sc-sp-table">
            <thead>
              <tr>
                <th>Service</th>
                <th className="sc-sp-num">Cost</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>NAT Gateway</td>
                <td className="sc-sp-num">$1,240.08</td>
              </tr>
              <tr>
                <td>S3 Standard-IA</td>
                <td className="sc-sp-num">$380.15</td>
              </tr>
            </tbody>
          </table>
          <Tag>table · --muted-foreground head · --border rules</Tag>
          <blockquote className="sc-sp-quote">
            The theme chooses the faces. Its @import loads them. <Tag>--primary rule · --muted</Tag>
          </blockquote>
          <p>
            Inline <code className="sc-sp-code">oklch(0.80 0.11 h)</code> <Tag>code · --muted</Tag>
          </p>
        </div>
      </div>
    </div>
  );
}

export function Surfaces({ brand }: { brand: Brand }) {
  return (
    <Section eyebrow="shadcn/ui · neutrals by eye" title="UI Surfaces" id="ui-surfaces">
      <Lede>
        Real interface furniture in the profile's own shadcn roles, light and dark side by side, so the neutrals can be
        judged by eye. Every element names the variable it wears. Values come from this brand's{" "}
        <code className="sc-code">theme.css</code>.
      </Lede>
      <div className="sc-sp-pair">
        {MODES.map((m) => (
          <Specimen key={m} mode={m} values={brand.values[m]} />
        ))}
      </div>
    </Section>
  );
}

// ── theme construction ──────────────────────────────────────────────────────

function sankeyBlock(d: ConstructionMode, mode: Mode, focus: string, hideDefaults: boolean) {
  const shownLinks = visibleLinks(d.links, focus, hideDefaults);
  const used = new Set(shownLinks.flatMap((l) => [l.source, l.target]));
  const { nodes, links } = expandFamilies(
    d.nodes.filter((n) => used.has(n.id)),
    shownLinks,
    focus,
  );
  const index = new Map(nodes.map((n, i) => [n.id, i]));
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const c = FLOW[mode];
  const colourOf = (n: SankeyNode) =>
    n.kind === "stated"
      ? c.stated
      : n.kind === "default"
        ? c.default
        : n.kind === "surface"
          ? c.surface
          : (n.hex ?? c.surface);
  const fillOf = (n: SankeyNode) =>
    n.kind === "default" || n.kind === "surface" ? colourOf(n) : (n.hex ?? colourOf(n));
  const inputsOf = (id: string) =>
    links
      .filter((l) => l.target === id)
      .map((l) => l.source.replace("param:", ""))
      .join(", ") || "none (a source)";
  const alpha = (hex: string, a: number) => {
    const [r, g, b] = hexToRgb(hex).map((v) => Math.round(v * 255));
    return `rgba(${r},${g},${b},${a})`;
  };
  return {
    height: Math.max(520, nodes.length * 17),
    data: [
      {
        type: "sankey",
        arrangement: "snap",
        node: {
          label: nodes.map((n) => nodeLabel(n, d.params)),
          color: nodes.map(fillOf),
          // Stated in the seed: an orange outline round its built colour.
          line: {
            color: nodes.map((n) => (n.kind === "stated" ? c.stated : c.rule)),
            width: nodes.map((n) => (n.kind === "stated" ? 2.5 : 0.5)),
          },
          pad: 6,
          thickness: 14,
          customdata: nodes.map(
            (n) =>
              `${n.kind}${n.hex ? ` ${n.hex}` : ""}${n.kind === "default" ? ` · ${d.params[n.id]}` : ""}<br>inputs: ${inputsOf(n.id)}`,
          ),
          hovertemplate: "%{label}<br>%{customdata}<extra></extra>",
        },
        link: {
          source: links.map((l) => index.get(l.source)),
          target: links.map((l) => index.get(l.target)),
          value: links.map(() => 1),
          customdata: links.map((l) => l.reads),
          color: links.map((l) => {
            const s = defined(byId.get(l.source), `the Sankey node ${l.source}`);
            const lit = focus && (l.target === focus || l.source === focus);
            return alpha(colourOf(s), lit ? 0.65 : 0.32);
          }),
          hovertemplate: "%{source.label} → %{target.label}<br>reads: %{customdata}<extra></extra>",
        },
      },
    ],
    layout: { margin: { l: 8, r: 8, t: 12, b: 12 }, font: { size: 11 } },
    config: { displayModeBar: false },
  };
}

/** Where each neutral comes from in this build: stated, or the inputs it read. */
function NeutralInputs({ d }: { d: ConstructionMode }) {
  const byId = new Map(d.nodes.map((n) => [n.id, n]));
  return (
    <ul className="sc-inputs">
      {NEUTRALS.flatMap((r) => {
        const n = byId.get(r);
        if (!n) return [];
        const inputs = d.links.filter((l) => l.target === r).map((l) => l.source.replace("param:", ""));
        return (
          <li key={r}>
            <span className="sc-inputs-chip" style={{ background: n.hex }} />
            <code>--{r}</code>{" "}
            {n.kind === "stated" ? (
              <strong>stated in the seed</strong>
            ) : (
              <span>reads {inputs.length ? inputs.join(", ") : "nothing"}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Flow({ d, mode, renderers }: { d: ConstructionMode; mode: Mode; renderers: Renderers }) {
  const [focus, setFocus] = useState("");
  const [hideDefaults, setHideDefaults] = useState(true);
  const ids = d.nodes.filter((n) => n.kind !== "default").map((n) => n.id);
  const options = [...NEUTRALS.filter((x) => ids.includes(x)), ...ids.filter((x) => !NEUTRALS.includes(x)).sort()];
  // A focus the new brand or mode lacks falls back to everything.
  const shown = ids.includes(focus) ? focus : "";
  const block = useMemo(() => sankeyBlock(d, mode, shown, hideDefaults), [d, mode, shown, hideDefaults]);
  const c = FLOW[mode];
  return (
    <>
      <div className="sc-flow-controls">
        <label>
          Focus on
          <select value={shown} onChange={(e) => setFocus(e.target.value)}>
            <option value="">everything</option>
            {options.map((id) => (
              <option key={id} value={id}>
                {id}
              </option>
            ))}
          </select>
        </label>
        <label className="sc-flow-check">
          <input type="checkbox" checked={hideDefaults} onChange={(e) => setHideDefaults(e.target.checked)} />
          Hide defaults
        </label>
        <span className="sc-flow-legend">
          <span style={{ "--c": c.stated } as CSSProperties}>stated in seed.css (orange outline)</span>
          <span style={{ "--c": c.default } as CSSProperties}>default constant</span>
          <span style={{ "--c": c.surface } as CSSProperties}>library surface (grouped)</span>
          <span>derived variable: its built colour</span>
        </span>
      </div>
      <div className="sc-flow-scroll">
        <CanvasBlock load={renderers.plotly} payload={block} className="sc-flow" />
      </div>
      <NeutralInputs d={d} />
    </>
  );
}

function paletteBlock(values: Record<string, string>) {
  const roles = paletteRoles(values);
  const point = (role: string) => {
    const hex = defined(values[role], `--${role}`).slice(0, 7);
    return { hex, label: `--${role}  ${hex}` };
  };
  const categorical = roles.filter((r) => r.startsWith("categorical-")).map(point);
  const palette = roles.filter((r) => r.startsWith("palette-")).map(point);
  const meanL = categorical.reduce((s, p) => s + rgbToOklch(hexToRgb(p.hex)).L, 0) / Math.max(1, categorical.length);
  return {
    view: "orbit",
    space: "oklch",
    height: 520,
    gamut: [Math.round(meanL * 1000) / 1000],
    initialViewState: { target: [0, 0.05, 0], zoom: 9.1, rotationX: 24, rotationOrbit: -28, minZoom: 7, maxZoom: 12 },
    layers: [
      { type: "PointCloudLayer", id: "profile-palette", pointSize: 9, data: palette },
      { type: "PointCloudLayer", id: "profile-categorical", pointSize: 16, data: categorical },
    ],
  };
}

export function Construction({
  sc,
  brand,
  mode,
  renderers,
}: {
  sc: ShowcasePayload;
  brand: Brand;
  mode: Mode;
  renderers: Renderers;
}) {
  const { seed, built } = useSeed(sc, brand.name);
  const d = built?.[mode];
  return (
    <Section eyebrow="Seed to theme.css" title="Theme Construction">
      <Lede>
        How this brand's theme is built, read from the producer's own build of{" "}
        <code className="sc-code">{seed}/seed.css</code> in the current mode. Flip the mode to see the other build.
      </Lede>
      <h3>Seed to theme flow</h3>
      <Note>
        Each band is one input the producer read while deriving a <code className="sc-code">theme.css</code> variable,
        taken from the build's lineage. Values the seed states and the default constants sit on the left; derived
        variables chain right. The library surfaces and the numbered colour families are grouped. Focus keeps one
        variable, everything it reads and everything that reads it. Hover a node for its value and inputs.
      </Note>
      <div>{d ? <Flow key={`${seed}-${mode}`} d={d} mode={mode} renderers={renderers} /> : <NoSeed seed={seed} />}</div>
    </Section>
  );
}

/** Every categorical colour and shade of the live theme, placed in OKLCH. */
export function PaletteOklch({ brand, mode, renderers }: { brand: Brand; mode: Mode; renderers: Renderers }) {
  const values = brand.values[mode];
  const palette = useMemo(() => paletteBlock(values), [values]);
  const count = paletteRoles(values).length;
  return (
    <>
      <h4>Palette in OKLCH</h4>
      <Note>
        Every <code className="sc-code">--categorical-NN</code> (large) and{" "}
        <code className="sc-code">--palette-NN-J</code> (small) placed by its own colour: height is lightness, distance
        from the grey pole is chroma, and the angle is hue. The ring is the edge of sRGB at the categorical palette's
        mean lightness. Hover a point for its variable, value and coordinates. Drag to orbit.
      </Note>
      <div>
        <Panel>
          <p className="sc-label m-0">{count} variables</p>
          <CanvasBlock load={renderers.deckgl} payload={palette} />
        </Panel>
      </div>
    </>
  );
}
