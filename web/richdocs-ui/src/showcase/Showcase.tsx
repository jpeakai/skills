// The theme showcase: every surface a brand has to survive, in one column.
//
// docs/toc-sidebar folds each section in place, moving a heading's following
// siblings into a fold body. React keeps its own references to those nodes, so
// a section's direct children never change after mount: anything conditional
// or listed lives inside a stable wrapper.

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Download, Play } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { categoryColour, categorySlots } from "@/components/viz/rich-cytoscape/palette";
import type { StatusKey, Tokens } from "@/theme/canvas";
import type { Mode } from "@/theme/tokens";
import { defined } from "@/lib/defined";
import {
  barChart,
  divergingChart,
  embeddingBlock,
  graphBlock,
  heatmapChart,
  highlightChart,
  japanMapBlock,
  lineChart,
  mermaidDetail,
  mermaidSequence,
  oklchBlock,
  sqlChart,
  STOP_RADIUS,
  subcategoryChart,
  travelModeColour,
  type EmbeddingColour,
} from "./blocks";
import { CanvasBlock, type Renderers } from "./CanvasBlock";
import { composite, deuteranopia, divergingSteps, firstFamily, inkOn } from "./colour";
import { isLoaded, runQuery, type QueryResult } from "./duckdb";
import { resolveDrawio } from "./drawio";
import { GREEN_RED, SPEND, SQL_QUERIES, TRAVEL_MODES } from "./fixtures";
import type { Architecture, Embedding, ShowcasePayload } from "./payload";
import { useShowcase } from "./store";
import { Lede, Note, Panel, Section } from "./furniture";
import { Construction, PaletteOklch, Surfaces } from "./ThemeAudit";
import { keyed } from "./keyed";
import { readRamps } from "./theme-vars";
import { useThemed } from "./use-themed";
import { hexOf } from "@/theme/css-tokens";

interface Ctx {
  tokens: Tokens;
  mode: Mode;
  ctxKey: string;
}

// ── furniture ───────────────────────────────────────────────────────────────

function Swatch({
  hex,
  label,
  sub,
  height,
  ground,
}: {
  hex: string;
  label?: string;
  sub?: string;
  height?: number;
  ground?: string;
}) {
  // A translucent role (such as --border) shows over the page, so its ink is judged on that blend.
  const solid = hex.length === 9 ? composite(hex, ground ?? "#ffffff") : hex;
  return (
    <div className="sc-swatch" style={{ background: hex, color: inkOn(solid), height }}>
      {label ? <b>{label}</b> : null}
      {sub !== undefined ? <span>{sub}</span> : null}
    </div>
  );
}

function Ramp({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className="sc-ramp" role="img" aria-label={label}>
      {children}
    </div>
  );
}

// ── sections ────────────────────────────────────────────────────────────────

function Hero({ name }: { name: string }) {
  return (
    <Section eyebrow="Theme showcase" title={name} tocLabel="Brand">
      <Lede>
        Every surface a brand has to survive: colour, type, interface surfaces, charts, graphs and architecture
        diagrams. Flip the brand and the mode; nothing below is hardcoded.
      </Lede>
      <div className="flex flex-wrap gap-3 pt-4">
        <Button className="sc-pill">Primary action</Button>
        {/* An interactive outline must reach 3:1 (WCAG 1.4.11); the hairline border does not. */}
        <Button variant="outline" className="sc-pill border-2 border-current bg-transparent">
          Secondary
        </Button>
      </div>
    </Section>
  );
}

const SURFACES = ["background", "card", "border", "mutedForeground", "foreground", "primary"] as const;

function Palette({ tokens, mode, ctxKey, children }: Ctx & { children?: ReactNode }) {
  const th = tokens.themes[mode];
  const series = tokens.canvas.plotly[mode].series;
  // The ramps are the live theme's variables, read after the brand and mode switch.
  const shades = useThemed(() => readRamps(series.length, 5), `${ctxKey}-${series.length}`);
  return (
    <Section eyebrow="Design tokens" title="Colour Palette">
      <h3>Theme surfaces</h3>
      <Ramp label="Theme surface colours">
        {SURFACES.map((k) => (
          <Swatch key={k} hex={th[k]} label={k} sub={th[k]} ground={th.background} />
        ))}
      </Ramp>
      <h3>Categorical palette</h3>
      <Note>
        One palette for every categorical encoding: chart series, and the categories in Cytoscape.js, Mermaid.js and
        draw.io diagrams. Slots are assigned in fixed order and never cycled, so any prefix of the sequence stays
        separated. A category is simply the next slot.
      </Note>
      <Ramp label="Categorical palette slots">
        {keyed("slot", series).map((s) => (
          <Swatch key={s.key} hex={s.value} label={String(s.at + 1)} sub={s.value} />
        ))}
      </Ramp>
      <h4>Shades</h4>
      <Note>
        Each slot's five shades, <code>--palette-NN-1</code> (the categorical colour) to <code>--palette-NN-5</code>,
        for members, tones or bands within one category.
      </Note>
      {shades ? (
        shades.map((row, f) => {
          const family = String(f + 1).padStart(2, "0");
          return (
            <Ramp key={`palette-${family}`} label={`Shades of categorical slot ${f + 1}`}>
              {keyed(`palette-${family}`, row).map((s) => (
                <Swatch key={s.key} hex={s.value} label={`${family}-${s.at + 1}`} sub={s.value} height={44} />
              ))}
            </Ramp>
          );
        })
      ) : (
        <Note>This theme sets no palette shades.</Note>
      )}
      {children}
    </Section>
  );
}

function Typography({ tokens }: Ctx) {
  const display = firstFamily(tokens.fonts.heading ?? tokens.fonts.sans);
  const label = (role: string, stack: string) => `${role} · ${firstFamily(stack) || "default"}`;
  const gate = "Il1legal 1O0 · rn/m · vv/w · 5S8B";
  return (
    <Section eyebrow="Display · body · mono" title="Typography">
      <div className="sc-panel">
        <p className="sc-eyebrow">The disambiguation gate: do these resolve without effort?</p>
        <div className="text-[2rem] leading-snug">{gate}</div>
        <div className="mt-2 font-mono text-lg">{gate}</div>
      </div>
      {/* Both sizes, always together: a face that survives only one of them fails. */}
      <div className="sc-sizes">
        {[40, 24].map((px) => (
          <div key={px} className="sc-size">
            <div className="sc-label">
              {px === 40 ? "DISPLAY" : "SUBHEADING"} · {display || "default"} · {px}px
            </div>
            <div className="sc-display" style={{ fontSize: px }}>
              Clarity is a kindness
            </div>
            <div style={{ fontSize: px === 40 ? 16 : 14 }} className="mt-2">
              Twelve regions · four billion rows
            </div>
          </div>
        ))}
      </div>
      <div className="sc-spec">
        <div className="sc-label">{label("BODY", tokens.fonts.sans)}</div>
        <p className="mt-1.5 max-w-2xl">
          Body copy is where a reader spends almost all of their attention, so it carries the heaviest legibility
          burden. Set it at a comfortable measure with generous line height, and never make a reader decode a glyph from
          context.
        </p>
      </div>
      <div className="sc-spec">
        <div className="sc-label">{label("MONO", tokens.fonts.mono)}</div>
        <div className="mt-1.5 font-mono">REGION-07 · 6 nodes · $1,240.08 · +34.0%</div>
      </div>
    </Section>
  );
}

function Charts({ tokens, mode, ctxKey, renderers }: Ctx & { renderers: Renderers }) {
  const p = tokens.canvas.plotly[mode];
  const bar = useMemo(() => barChart(tokens, mode), [tokens, mode]);
  const line = useThemed(() => lineChart(tokens), ctxKey);
  const highlight = useMemo(() => highlightChart(tokens, mode), [tokens, mode]);
  const heat = useMemo(() => heatmapChart(tokens, mode), [tokens, mode]);
  // The ramps are the live theme's variables, read after the brand and mode switch.
  const subcategory = useThemed(() => {
    const ramps = readRamps(SPEND.length, 3);
    return ramps ? subcategoryChart(tokens, ramps) : null;
  }, ctxKey);
  const seq = p.sequential ?? [];
  return (
    <Section eyebrow="Brand colourway" title="Plotly.js: Charts">
      <div className="sc-grid sc-grid-wide">
        <Panel>
          <CanvasBlock load={renderers.plotly} payload={bar} />
        </Panel>
        <Panel>
          <CanvasBlock load={renderers.plotly} payload={line} />
        </Panel>
      </div>
      <h3>Subcategory line chart</h3>
      <Note>
        Four families, each a categorical hue from <code className="sc-code">--categorical-01</code> to{" "}
        <code className="sc-code">--categorical-04</code>, split into three services drawn in the first three shades of
        that hue's <code className="sc-code">--palette-NN-J</code> ramp. Dash patterns repeat the shade order, so no
        service relies on lightness alone. Click a legend entry to hide it.
      </Note>
      <div>
        {subcategory ? (
          <Panel>
            <CanvasBlock load={renderers.plotly} payload={subcategory} />
          </Panel>
        ) : (
          <Note>This theme sets no --palette-NN-J ramps, so there are no shades to split a family into.</Note>
        )}
      </div>
      <h3>Muted series</h3>
      <Note>
        If everything is coloured, nothing is emphasised. Push every series to grey and let one keep its hue; the eye
        finds it before conscious reading. The greys sit below 3:1 by design, so the accented series is labelled
        directly.
      </Note>
      <Ramp label="Muted greys">
        {keyed("grey", p.muted ?? []).map((s) => (
          <Swatch key={s.key} hex={s.value} label={`grey ${s.at + 1}`} sub={s.value} />
        ))}
      </Ramp>
      <Panel>
        <CanvasBlock load={renderers.plotly} payload={highlight} />
      </Panel>
      <h3>Sequential scale</h3>
      <Note>Magnitude. Lightness strictly monotone, so the steps can be ranked. Never a rainbow.</Note>
      <Ramp label="Sequential scale">
        {keyed("sequential", seq).map((s) => (
          <Swatch
            key={s.key}
            hex={s.value}
            label={s.at === 0 ? "low" : s.at === seq.length - 1 ? "high" : ""}
            sub={s.value}
          />
        ))}
      </Ramp>
      <div>
        {heat ? (
          <Panel>
            <CanvasBlock load={renderers.plotly} payload={heat} />
          </Panel>
        ) : (
          <Note>This brand ships no sequential scale.</Note>
        )}
      </div>
    </Section>
  );
}

const STATUS: StatusKey[] = ["good", "warning", "serious", "critical"];
const GLYPH: Record<StatusKey, string> = { good: "✓", warning: "!", serious: "▲", critical: "✕" };

/** Diverging scales, their colour-vision check and the status colours: part of the Colour Palette section. */
function Diverging({ tokens, mode, renderers }: Ctx & { renderers: Renderers }) {
  const p = tokens.canvas.plotly[mode];
  const scales = [
    ...(p.diverging ? [{ key: "diverging", d: p.diverging, note: "default" }] : []),
    ...(p.divergingAlt ? [{ key: "divergingAlt", d: p.divergingAlt, note: "alternate" }] : []),
  ];
  const chart = useMemo(() => divergingChart(tokens, mode), [tokens, mode]);
  const status = tokens.status?.[mode];
  const ends = ["good", "", "", "zero", "", "", "bad"];
  const greenRed = [...GREEN_RED.slice(0, 3), p.diverging?.zero ?? "#888888", ...GREEN_RED.slice(3)];
  return (
    <>
      <h3>Diverging and status colours</h3>
      <Note>
        Two poles and a <strong>neutral grey midpoint</strong>: never a hue at zero, or "no change" starts to look like
        a value. The poles must survive colour blindness, which is why <strong>green to red is ruled out here</strong>:
        its poles collapse to ΔE 1 to 3 under deuteranopia and convey nothing.
      </Note>
      <div>
        {scales.map((s) => (
          <div key={s.key}>
            <h5 className="sc-subhead">
              {s.d.label ?? s.key} <span className="font-normal text-muted-foreground">· {s.note}</span>
            </h5>
            <Ramp label={`${s.d.label ?? s.key} scale`}>
              {keyed(s.key, divergingSteps(s.d)).map((step) => (
                <Swatch key={step.key} hex={step.value} label={ends[step.at]} sub={step.value} />
              ))}
            </Ramp>
          </div>
        ))}
        {p.divergingAlt ? null : (
          <Note>
            This brand ships <strong>no green-semantics alternate</strong>: every green-adjacent hue collapses against
            its warm pole under deuteranopia. Rather than invent one, the scale is reinforced with a sign and an arrow.
          </Note>
        )}
      </div>
      <h4>Deuteranopia simulation</h4>
      <Note>The same scales through the Machado-2009 matrix: what roughly 8% of men see.</Note>
      <div>
        {scales.map((s) => (
          <div key={s.key} className="mb-4">
            <div className="text-sm font-semibold">{s.d.label ?? s.key}</div>
            <Ramp label={`${s.d.label ?? s.key} under deuteranopia`}>
              {keyed(s.key, divergingSteps(s.d)).map((step) => (
                <Swatch key={step.key} hex={deuteranopia(step.value)} height={44} />
              ))}
            </Ramp>
          </div>
        ))}
        <div className="mb-4">
          <div className="text-sm font-semibold text-muted-foreground">
            green to red · what this system refuses to ship
          </div>
          <Ramp label="Green to red under deuteranopia">
            {keyed("green-red", greenRed).map((s) => (
              <Swatch key={s.key} hex={deuteranopia(s.value)} height={44} />
            ))}
          </Ramp>
          <div className="text-xs text-muted-foreground">
            Both poles become the same colour. The scale conveys nothing.
          </div>
        </div>
      </div>
      <h4>Status colours</h4>
      <Note>
        Status colours are <strong>never</strong> a chart series, or a red bar and a red error would be the same thing.
        Each carries a label, because colour may never carry meaning by itself.
      </Note>
      <div className="flex flex-wrap gap-2.5 pt-2">
        {status
          ? STATUS.filter((k) => status.colours?.[k]).map((k) => (
              <Badge
                key={k}
                variant="outline"
                className="sc-pill border-current"
                style={{ color: status.colours?.[k] }}
              >
                {GLYPH[k]} {status.labels?.[k] ?? k}
              </Badge>
            ))
          : null}
      </div>
      <div>
        {chart ? (
          <Panel>
            <CanvasBlock load={renderers.plotly} payload={chart} />
          </Panel>
        ) : null}
      </div>
    </>
  );
}

function Graph({ categories, renderers, ctxKey }: { categories: string[]; renderers: Renderers; ctxKey: string }) {
  // A new object per brand and mode, so the block redraws with the new palette.
  const block = useThemed(() => graphBlock(categories), `${ctxKey}-${categories.join(",")}`);
  return (
    <Section eyebrow="Dagre layout · compound nodes" title="Cytoscape.js: Network Graphs">
      <Note>Hover a service to light its flows. The button opens the graph full screen, where the wheel zooms.</Note>
      {/* rich-cytoscape frames its own surface, so no panel around it. */}
      <CanvasBlock load={renderers.cytoscape} payload={block} className="mt-4" />
    </Section>
  );
}

function Mermaid({
  tokens,
  mode,
  ctxKey,
  categories,
  renderers,
}: Ctx & { categories: string[]; renderers: Renderers }) {
  const detail = useMemo(() => mermaidDetail(tokens, mode, categories), [tokens, mode, categories]);
  const sequence = useMemo(() => mermaidSequence(tokens, mode, categories), [tokens, mode, categories]);
  return (
    <Section eyebrow="Diagrams as text" title="Mermaid.js">
      <Lede>
        A clustered architecture flowchart and a sequence diagram. Dense diagrams are where layout, edge routing and the
        themed palette are stress-tested; a five-box flow proves nothing. Click either to open it full screen.
      </Lede>
      <h3>Architecture flowchart</h3>
      <Panel>
        <MermaidBlock renderers={renderers} source={detail} redraw={ctxKey} />
      </Panel>
      <h3>Checkout sequence diagram</h3>
      <Note>
        One order through five subsystems. Each box is a subsystem washed in its category's slot, so Security is the
        same colour here as in the flowchart and the graph. It exercises the Mermaid 12 sequence features: participant
        shapes (actor, boundary, control, queue, database, collections, entity), autonumber, activations, a highlighted{" "}
        <code className="sc-code">rect</code>, <code className="sc-code">critical</code> with an option,{" "}
        <code className="sc-code">break</code>, <code className="sc-code">par</code>, a central connection, a
        bidirectional arrow, and a participant created and destroyed mid-flow.
      </Note>
      <Panel>
        <MermaidBlock renderers={renderers} source={sequence} redraw={ctxKey} />
      </Panel>
    </Section>
  );
}

// A Mermaid payload is a string, which compares by value; a wrapper object
// gives each brand and mode its own identity, so the block redraws.
function MermaidBlock({ renderers, source, redraw }: { renderers: Renderers; source: string; redraw: string }) {
  const load = useCallback(async () => {
    const r = await renderers.mermaid();
    return { ...r, parse: (raw: unknown) => r.parse((raw as { source: string }).source) };
  }, [renderers]);
  const payload = useMemo(() => ({ source, redraw }), [source, redraw]);
  return <CanvasBlock load={load} payload={payload} className="sc-mermaid" />;
}

function Embeddings({
  tokens,
  mode,
  embeddings,
  renderers,
}: Ctx & { embeddings: ShowcasePayload["embeddings"]; renderers: Renderers }) {
  const [colour, setColour] = useState<EmbeddingColour>("topic");
  const [selected, setSelected] = useState<number[]>([]);
  const pick = useCallback((idx: number) => {
    setSelected((sel) => (sel.includes(idx) ? sel.filter((i) => i !== idx) : sel.length >= 2 ? [idx] : [...sel, idx]));
  }, []);
  const local = useMemo(
    () => embeddingBlock(tokens, mode, embeddings.local, colour, selected, pick),
    [tokens, mode, embeddings, colour, selected, pick],
  );
  const global = useMemo(
    () => embeddingBlock(tokens, mode, embeddings.global, colour, selected, pick),
    [tokens, mode, embeddings, colour, selected, pick],
  );
  const oklch = useMemo(() => oklchBlock(tokens, mode), [tokens, mode]);
  const map = useMemo(() => japanMapBlock(tokens, mode), [tokens, mode]);
  return (
    <Section eyebrow="3D and geographic scenes" title="Deck.GL">
      <Lede>
        One renderer, three kinds of scene: a point cloud of text embeddings, a colour space and a map. Each is the same
        block type with a different view.
      </Lede>
      <h3>3D Embeddings</h3>
      <Note>
        72 text chunks across six topics, embedded and reduced to 3D with UMAP: the view that makes a RAG corpus
        debuggable, because a mis-embedded chunk lands in the wrong cloud. Drag to orbit; hover a point for its chunk.
        Topics and clusters are categories, so they take the brand's categorical slots.
      </Note>
      <div className="flex flex-wrap items-center gap-3 py-2">
        <ToggleGroup
          type="single"
          variant="outline"
          value={colour}
          onValueChange={(v) => v && setColour(v as EmbeddingColour)}
          aria-label="Point colour"
        >
          <ToggleGroupItem value="topic" className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
            Colour by topic
          </ToggleGroupItem>
          <ToggleGroupItem
            value="cluster"
            className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
          >
            Colour by cluster (EVoC)
          </ToggleGroupItem>
        </ToggleGroup>
        <span className="min-w-60 flex-1 text-xs text-muted-foreground">
          Topic is the known label; cluster is what EVoC found from the vectors alone. Where they disagree, the
          embedding disagrees with the taxonomy.
        </span>
      </div>
      <h4>Local structure (n_neighbors = 5)</h4>
      <Note>Tight, well-separated pockets: which chunks are near-duplicates of each other.</Note>
      <Panel>
        <CanvasBlock load={renderers.deckgl} payload={local} />
      </Panel>
      <h4>Global structure (n_neighbors = 30)</h4>
      <Note>
        The same data with one knob turned: the coarse continent map of how topics sit relative to each other.
      </Note>
      <Panel>
        <CanvasBlock load={renderers.deckgl} payload={global} />
      </Panel>
      <h4>Cosine distance</h4>
      <Note>
        Click two points to read their cosine distance on the raw vectors, the true semantic distance whichever
        projection you look at. Click a selected point again to drop it.
      </Note>
      <CosineReadout embedding={embeddings.local} selected={selected} />
      <h3>OKLCH Colour Space</h3>
      <Note>
        The brand's categorical palette, each slot placed by its colour alone: height is lightness, distance from the
        grey pole is chroma, and the angle around it is hue. A well-built palette sits as a flat ring at one lightness.
        The ring drawn there is the edge of sRGB, so a slot pressed against it has no chroma left to give. The
        sequential scale climbs the pole in steady steps.
      </Note>
      <Panel>
        <CanvasBlock load={renderers.deckgl} payload={oklch} />
      </Panel>
      <h3>Maps</h3>
      <Note>
        A 14-day classic Japan tour, Tokyo to Hiroshima, over a vector basemap that follows the mode (CartoDB positron
        or dark-matter, via MapLibre GL). A trail travels the route leg by leg and loops: a deck.gl TripsLayer whose{" "}
        <code className="sc-code">currentTime</code> the block's <code className="sc-code">animate</code> clock advances
        (still, fully drawn, under reduced motion). Each leg takes its travel mode's palette slot; each stop is coloured
        by tour day along the sequential scale, and a ring is a day trip. Hover a leg or stop for its day. Drag to pan,
        scroll to zoom, right-drag to tilt.
      </Note>
      <Panel>
        <CanvasBlock load={renderers.deckgl} payload={map} />
        <MapLegend tokens={tokens} mode={mode} />
      </Panel>
    </Section>
  );
}

function MapLegend({ tokens, mode }: { tokens: Tokens; mode: Mode }) {
  const p = tokens.canvas.plotly[mode];
  const seq = p.sequential ?? [];
  return (
    <div className="sc-map-legend">
      <div className="sc-map-legend-group">
        <span className="sc-eyebrow">Travel mode</span>
        {TRAVEL_MODES.map((m) => (
          <span key={m} className="sc-map-key">
            <span className="sc-map-line" style={{ background: travelModeColour(tokens, mode, m) }} />
            {m}
          </span>
        ))}
      </div>
      <div className="sc-map-legend-group">
        <span className="sc-eyebrow">Stops</span>
        <span className="sc-map-key">
          <span className="sc-map-dot" style={{ width: STOP_RADIUS * 2, height: STOP_RADIUS * 2 }} />
          overnight
        </span>
        <span className="sc-map-key">
          <span className="sc-map-dot sc-map-ring" style={{ width: STOP_RADIUS * 2, height: STOP_RADIUS * 2 }} />
          day trip
        </span>
      </div>
      <div className="sc-map-legend-group">
        <span className="sc-eyebrow">Tour day</span>
        <span className="sc-map-key">
          day 1
          <span
            className="sc-map-ramp"
            style={{ background: seq.length ? `linear-gradient(90deg, ${seq.join(", ")})` : "var(--link)" }}
          />
          day 13
        </span>
      </div>
    </div>
  );
}

function CosineReadout({ embedding, selected }: { embedding: Embedding; selected: number[] }) {
  const byIdx = useMemo(() => new Map(embedding.points.map((p) => [p.idx, p])), [embedding]);
  const [a, b] = selected.map((i) => byIdx.get(i));
  if (!a || !b) {
    return (
      <Panel>
        <p className="m-0 text-sm text-muted-foreground">
          Click two points to compare them. {selected.length === 1 ? "One selected: pick a second." : "None selected."}
        </p>
      </Panel>
    );
  }
  const distance = defined(embedding.cosine[a.idx]?.[b.idx], `the cosine distance of points ${a.idx} and ${b.idx}`);
  const same = a.topic === b.topic;
  return (
    <Panel>
      <div className="grid gap-4 md:grid-cols-2">
        {[a, b].map((p) => (
          <div key={p.idx} className="rounded-md border p-3 text-sm leading-snug">
            <span className="sc-eyebrow mb-1 block">{p.topic}</span>
            {p.text}
          </div>
        ))}
      </div>
      <p className="mt-3 mb-0">
        cosine distance <strong className="font-mono text-link">{distance.toFixed(3)}</strong> · similarity{" "}
        <strong className="font-mono text-link">{(1 - distance).toFixed(3)}</strong> ·{" "}
        <span className={same ? "text-link" : "text-muted-foreground"}>{same ? "same topic" : "different topics"}</span>
      </p>
    </Panel>
  );
}

const FIRST_QUERY = defined(SQL_QUERIES[0], "the first example SQL query");

function Sql({ tokens, mode, url, renderers }: Ctx & { url: string; renderers: Renderers }) {
  const [picked, setPicked] = useState(FIRST_QUERY.id);
  const [sql, setSql] = useState(FIRST_QUERY.sql);
  const [status, setStatus] = useState("Loading DuckDB (several MB, once) to run the first query…");
  const [result, setResult] = useState<QueryResult | null>(null);
  const chart = useMemo(
    () => (result ? sqlChart(tokens, mode, result.cols, result.rows) : null),
    [tokens, mode, result],
  );
  const execute = useCallback(
    async (text: string) => {
      setStatus(isLoaded() ? "Running…" : "Loading DuckDB (several MB, first run only)…");
      try {
        const r = await runQuery(url, text);
        setResult(r);
        setStatus(`${r.rows.length} row${r.rows.length === 1 ? "" : "s"} · DuckDB WASM, in the browser`);
      } catch (error) {
        setStatus(`SQL error: ${error instanceof Error ? error.message : String(error)}`);
      }
    },
    [url],
  );
  const run = (text: string = sql) => execute(text);
  // The default query runs at rest, so the section is complete before anyone clicks.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void execute(FIRST_QUERY.sql);
  }, [execute]);
  const pick = (id: string) => {
    const q = SQL_QUERIES.find((x) => x.id === id);
    if (!q) return;
    setPicked(id);
    setSql(q.sql);
    void run(q.sql);
  };
  return (
    <Section eyebrow="WebAssembly analytics" title="DuckDB-Wasm: In-Browser SQL">
      <Lede>
        An analytical SQL engine, DuckDB compiled to WebAssembly, runs entirely in the browser: no server, no vendor
        key, no upload. Pick an example query, or edit one and run it; the rows drive a themed chart and a table. The
        same rows are the shape a graph or a map consumes, so one SQL step feeds any block on this page.
      </Lede>
      <h3>Example queries</h3>
      <ToggleGroup
        type="single"
        variant="outline"
        value={picked}
        onValueChange={(v) => v && pick(v)}
        aria-label="Example query"
        className="flex-wrap"
      >
        {SQL_QUERIES.map((q) => (
          <ToggleGroupItem
            key={q.id}
            value={q.id}
            className="data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
          >
            {q.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="flex flex-wrap items-center gap-3 py-3">
        <Button className="sc-pill" onClick={() => void run()}>
          <Play aria-hidden="true" />
          Run query
        </Button>
        <span className="font-mono text-xs text-muted-foreground" role="status">
          {status}
        </span>
      </div>
      <Textarea
        className="min-h-32 bg-card font-mono text-sm"
        spellCheck={false}
        aria-label="SQL query"
        value={sql}
        onChange={(e) => setSql(e.target.value)}
      />
      <h3>Query result</h3>
      <div>
        {chart ? (
          <Panel>
            <CanvasBlock load={renderers.plotly} payload={chart} />
          </Panel>
        ) : null}
        {result ? (
          <Panel className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {result.cols.map((c) => (
                    <TableHead key={c}>{c}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {keyed("row", result.rows).map(({ key, value: row }) => (
                  <TableRow key={key}>
                    {result.cols.map((c) => (
                      <TableCell key={c} className={typeof row[c] === "number" ? "font-mono" : undefined}>
                        {row[c] === null || row[c] === undefined ? "" : String(row[c])}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Panel>
        ) : null}
      </div>
    </Section>
  );
}

function download(name: string, type: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function ArchitectureFigure({ arch }: { arch: Architecture }) {
  const slug = arch.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const save = (kind: "svg" | "drawio") => {
    const style = getComputedStyle(document.documentElement);
    const themed = resolveDrawio(arch.svg, (name) => {
      const value = style.getPropertyValue(`--${name}`).trim();
      if (!value) throw new Error(`showcase: the page sets no --${name} for the draw.io colours`);
      return hexOf(value);
    });
    const svg = new DOMParser().parseFromString(themed, "image/svg+xml").documentElement;
    if (kind === "drawio") {
      // The mxfile source rides in the SVG's `content` attribute.
      const source = svg.getAttribute("content");
      if (!source) throw new Error(`showcase: ${arch.title} carries no drawio source`);
      download(`${slug}.drawio`, "application/xml", source);
    } else {
      download(`${slug}.svg`, "image/svg+xml", themed);
    }
  };
  return (
    <div className="pt-6">
      <h4 className="sc-subhead">{arch.title}</h4>
      <p className="sc-note">{arch.caption}</p>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: arch.svg is markup showcase.py composes from the vendored stencil pack, not user input */}
      <div className="sc-panel" dangerouslySetInnerHTML={{ __html: arch.svg }} />
      <div className="flex flex-wrap items-center gap-2 pt-3">
        <Button variant="outline" size="sm" className="sc-pill" onClick={() => save("svg")}>
          <Download aria-hidden="true" />
          Editable SVG
        </Button>
        <Button variant="outline" size="sm" className="sc-pill" onClick={() => save("drawio")}>
          <Download aria-hidden="true" />
          .drawio
        </Button>
        <span className="text-xs text-muted-foreground">
          Opens in diagrams.net as real AWS and GCP shapes, inside real container groups, in this brand's colours.
        </span>
      </div>
    </div>
  );
}

function Architectures({ architectures }: { architectures: Architecture[] }) {
  return (
    <Section eyebrow="Editable SVG stencils" title="draw.io: Architecture Diagrams">
      <Lede>
        Icons are the vendored draw.io stencil pack. Each SVG carries its own <code className="sc-code">mxfile</code>{" "}
        source in a <code className="sc-code">content</code> attribute, so it reopens in diagrams.net as first-class AWS
        and GCP shapes, not a flattened picture. Compound nodes group each tier as a container washed in its category's
        slot, and reopen as drawio container cells. Click one to open it full screen.
      </Lede>
      <div>
        {architectures.map((a) => (
          <ArchitectureFigure key={a.title} arch={a} />
        ))}
      </div>
    </Section>
  );
}

// ── page ────────────────────────────────────────────────────────────────────

export function Showcase({ sc, renderers }: { sc: ShowcasePayload; renderers: Renderers }) {
  const { brand, mode, tokens } = useShowcase();
  const ctx: Ctx = { tokens, mode, ctxKey: `${brand.name}-${mode}` };

  // Each category's slot as --cat-N, so the draw.io SVGs (plain markup
  // composed once in Python) follow the brand and mode without a rebuild.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const slots = categorySlots(sc.categories);
    const series = tokens.canvas.plotly[mode].series;
    sc.categories.forEach((name, i) => {
      const c = categoryColour(series, slots, name);
      if (c) root.style.setProperty(`--cat-${i + 1}`, c);
      else root.style.removeProperty(`--cat-${i + 1}`);
    });
  }, [sc.categories, tokens, mode]);

  const display = firstFamily(tokens.fonts.heading ?? tokens.fonts.sans);
  return (
    <>
      <Hero name={brand.name} />
      <Palette {...ctx}>
        <PaletteOklch brand={brand} mode={mode} renderers={renderers} />
        <Diverging {...ctx} renderers={renderers} />
      </Palette>
      <Typography {...ctx} />
      <Surfaces brand={brand} />
      <Charts {...ctx} renderers={renderers} />
      <Mermaid {...ctx} categories={sc.categories} renderers={renderers} />
      <Graph categories={sc.categories} renderers={renderers} ctxKey={ctx.ctxKey} />
      <Architectures architectures={sc.architectures} />
      <Embeddings {...ctx} embeddings={sc.embeddings} renderers={renderers} />
      <Sql {...ctx} url={sc.cdn.duckdb} renderers={renderers} />
      <Construction sc={sc} brand={brand} mode={mode} renderers={renderers} />
      <footer className="sc-footer">
        {brand.name} · {display} + {firstFamily(tokens.fonts.sans)} · build {sc.buildId}
      </footer>
    </>
  );
}
