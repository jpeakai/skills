# richdocs — maintainer guide

Read the decision records in [`docs/adrs/`](docs/adrs/README.md) before
changing anything; every structural choice here was deliberate. Dev loop:

```bash
make -C {SKILLS_ROOT}/richdocs/scripts fix   # mutate: format + lint-fix
make -C {SKILLS_ROOT}/richdocs/scripts ci    # gate: must exit 0 before handoff
```

Resolve `{SKILLS_ROOT}` from the installed skill location as described in `SKILL.md`; substitute its absolute path before running commands.

## File map

| File | Role |
|------|------|
| `SKILL.md` | agent operating manual: route-by-intent, command reference, block contract |
| `README.md` | human explainer: diagram, quickstart, troubleshooting |
| `resources/serving.md` | `file://` failure mode, no-store contract, pinned CDN table |
| `resources/stencil-library.md` | pack schema, tint mechanism, compose pattern, refresh procedure |
| `resources/rich-blocks.md` | fenced block contract, theme.css variables, two-palette theming |
| `resources/discovery.md` | source-backed systems discovery document type |
| `resources/upgrade-recipes.md` | per-archetype upgrade recipes, fidelity ladder |
| `resources/prose-style.md` | global-audience standard for **authored** prose (no em-dash, Australian English, short clauses, inclusive language, standard vocabulary); self-contained copy (RD-008) |
| `resources/charts/legends.md` | chart legend placement contract and Plotly validation gate |
| `scripts/legends.py` | read-only Plotly fence legend placement gate |
| `scripts/serve.py` | no-store localhost server (stdlib) |
| `scripts/stencil.py` | stencil query/extract CLI (stdlib, in-memory zip load) |
| `scripts/showcase.py` | **theme showcase** generator — gallery of every brand, the brands named by `--theme` and `--profile`, or one brand alone. Composes architecture diagrams from the stencil pack as drawio-editable SVG (RD-022) |
| `assets/showcase.html` | **generated** showcase shell, the only showcase file carrying `{{...}}`. Source: `web/richdocs-ui/src/showcase/shell.html` (RD-007) |
| `assets/showcase.bundle.{js,css}` | **generated** showcase IIFE and styles: the React page (shadcn), the same jpeakai/ui `docs` and `viz` Registry Components as the viewer, and per-brand scoped theme.css. Reads everything from `#sc-payload`. Never hand-edit; run `make -C web/richdocs-ui build` (RD-007) |
| `scripts/md2html.py` | markdown → HTML companion **generator** (stdlib). Contains no HTML/CSS/JS source — it assembles the `assets/viewer.*` files (RD-007) |
| `scripts/profile_resolver.py` | Python port of the design-profiles `profile_resolver.ts`: five-tier cascade, `.default-profile`, and the theme.css reader. `tests/test_design_profile_copies.py` holds it to the canonical output (RD-012) |
| `assets/viewer.html` | **generated** page shell, the **only** file carrying `{{...}}` placeholders. Source: `web/richdocs-ui/src/viewer/shell.html` at the repo root (RD-007) |
| `assets/viewer.bundle.js` | **generated** IIFE: the React header (shadcn), the jpeakai/ui `docs` components (sidebar, zoom, theme toggle), the `viz/rich-canvas` and `viz/rich-cytoscape` block renderers, and the runtime renderer (marked → fenced-block upgrades → theme flip). Reads generation-time values from `#rd-config`. Never hand-edit; run `make -C web/richdocs-ui build` from the repo root (RD-007) |
| `assets/viewer.bundle.css` | **generated** Tailwind, shadcn and document styles; colours and fonts come from shadcn variables; the `--rd-*` names are retired (RD-007, RD-013) |
| `resources/themes/<name>/seed.css` | the design-profiles example seed a built-in brand is built from, byte for byte, refreshed by the root `make profile-themes`. The showcase rebuilds the Theme Construction from it (RD-024) |
| `resources/themes/<name>/theme.css` | a built-in brand: the design-profiles build of its example seed, byte for byte, refreshed by the root `make profile-themes`. Never hand-edit. Selected with `--theme`; default brand is `osakanights`, also the profile fallback (RD-011, RD-010) |
| `tmp/richdocs/theme/<name>/` | **optional** project-local theme override (cwd-relative, gitignored). Shadows the built-in of the same name and adds project-only themes; absent ⇒ built-in set only (RD-011) |
| `scripts/Makefile` | fix/ci contract for this skill |
| `assets/stencils.json.zip` | vendored draw.io icon packs (~3.4 MB; see `assets/NOTICE`) |
| `docs/adrs/` | the **decision records**, one file per decision (`RD-NNN-slug.md`), indexed by its `README.md` |
| `resources/learned/` | self-curated adjudications/facts (statefulness Pathway 2) — read before re-litigating a past failure |
| `vendor/design-profiles/scripts/` | the design-profiles runtime modules (`profiles.ts`, `seed_css.ts`, `profile_resolver.ts`, `construction.ts`), byte-identical, no tests. `showcase.py` runs `profiles.ts construction` on each brand's seed.css. Refresh with the root `make vendor-design-profiles`; `tests/test_design_profile_copies.py` holds them identical (RD-024) |
| `vendor/mermaidjs-diagrams/` | wholesale vendored mermaid references (theming, lint usage, `mmdc` render recipes, design profile reader, colour-pair calculator); the gates themselves run from the published `@jpeakai/remark-lint-slopstopper` (RD-017). Refresh per RD-003, never cherry-pick; its entrypoint is `mermaidjs-diagrams.md`, never a second `SKILL.md` |

## Invariants

- Every prose file ≤500 lines.
- Scripts are Tier B (stdlib-only, PEP-723, `uv run --no-project`); network
  is only consumed by the *browser* loading pinned CDN libs, never by the
  Python. Missing inputs crash loudly (escalators-not-stairs).
  Exception: `vendor/mermaidjs-diagrams/` is Tier A (bun + frozen lockfile)
  — it is vendored wholesale, not authored here (RD-003). The mermaid gate is
  Tier A too: `bunx @jpeakai/remark-lint-slopstopper` needs registry access (RD-017).
  `showcase.py` runs the vendored producer with Bun, offline, to build each
  brand's Theme Construction (RD-024). The gate's own
  DOM tests also run on Bun (`scripts/package.json`). Native lint configuration
  references the locked local Slopstopper plugin; install those dependencies before linting.
- Self-contained: no file under this skill instructs the agent to run or
  read another skill's files (RD-003).
- Outputs go to project-local `tmp/richdocs/`, never system `/tmp`.
- Anything embedded in a `<script>` escapes `</` → `<\/`.
- Same input → same output modulo `{{BUILD_ID}}`.

## Documentation and review guidance

- Keep entrypoint obligations and routing in `SKILL.md`; place detailed format contracts and commands under `resources/<category>/` and link them from the entrypoint.
- Treat explanation questions as questions, rather than defect findings, unless they establish a concrete failure or convention breach.
- Before proposing unconditional test imports, inspect each test entrypoint's isolated dependency declarations.
- Before recommending a standard-library replacement, identify an equivalent API that preserves the helper's accepted inputs and rejected values.

## Decision records

Every decision lives in [`docs/adrs/`](docs/adrs/README.md), one file per record in the
shape of [`docs/adrs/TEMPLATE.md`](docs/adrs/TEMPLATE.md). Read the records before
changing anything and apply each one's lens (Given, We prefer, Because, Unless) to the
next related decision. An accepted record changes only through a new record that
supersedes it, with links both ways.

## Known gotchas

- **Symptom: page loads, data never arrives, console CORS error** — opened
  multi-file output over `file://`. Expected; use `serve.py` or `--inline`.
- **Symptom: a `<script>` written inside a markdown doc never runs** — by design.
  The doc is rendered into `innerHTML`, and browsers never execute scripts
  inserted that way (XSS mitigation). `<style>` blocks *do* apply. To pin a
  doc's initial theme, set `--default-mode` in its theme's seed, not a script.
- **Symptom: the showcase does not show a palette the brand clearly documents**:
  the theme.css does not carry it. Check `--plotly-muted-N`, `--plotly-sequential-N`,
  `--plotly-diverging-*` and `--status-*`, then the design-profiles seed.
- **Symptom: a Plotly heatmap renders with `height="NaN"`** — layout objects were
  shared between charts. **Plotly mutates the layout you hand it** (it writes
  computed ranges onto `xaxis`/`yaxis`), so an `Object.assign({}, base, …)` shallow
  copy leaks the bar chart's numeric y-range into the heatmap's categorical axis.
  Build a **fresh layout per chart**. Vector traces survive this; rasters do not.
- **Symptom: a diagram category is a different colour from the same category
  elsewhere, or a pack carries `categoryColours`** — a second palette crept back.
  There is ONE categorical palette, `--plotly-colorway-NN`; a category is a
  slot of it, in a declared order (RD-015).
- **Symptom: a wheel over a diagram scrolls the page instead of zooming** — by
  design (RD-021). A plain wheel always scrolls; Ctrl or Cmd + wheel, or a pinch,
  zooms in place, and the full-screen modal zooms on a plain wheel. A graph's
  full-screen copy needs `__rdCyStyle` from the renderer: its category colours are
  functions, so the style cannot be read back from the instance.
- **Symptom: a theme passes every check but looks nothing like the brand**: one
  colour was asked to be both a fill and a text colour. Read design-profiles' contrast verdicts
  (`status`); keep `--primary` / `--primary-foreground` / `--link` apart in the seed (RD-013).
- **Symptom: a theme names a webfont but the page renders in system fonts**: its
  theme.css lacks the `@import` at the top, or it landed after another rule. The
  page inlines the theme in its own `<style>`, so the `@import` must open the file.
- **Symptom: two docs with the same stem overwrite each other** — `write_page`
  keys everything off `doc.stem`, so `a/DESIGN.md` and `b/DESIGN.md` collide.
  Render them to different `--out` dirs.
- **Symptom: a `plotly` chart renders squashed into a sliver** — `.rd-canvas` has no
  height in CSS, and `responsive: true` makes Plotly size itself to that
  content-driven parent, which collapses. **Every block renderer owes its container
  an explicit height** (`payload.height`, defaulting to 420); cytoscape and deckgl
  always did, plotly did not. Never "fix" this by putting a height on `.rd-canvas` —
  that would force one height on all three block types.
- **Symptom: a `deckgl` orbit scene renders correctly but is the size of a postage
  stamp** — deck's OrbitView `zoom` is `log2(pixels per world unit)`, **not** a map
  zoom. The spaces are normalised to a ~1-unit extent, so they need `zoom ≈ 9`; a
  map-like `zoom: 2` gives ~4 px of scene. A gamut study is also a horizontal *slab*
  at some lightness, so the camera must target `y = L - 0.5`, or the subject drifts
  to the top of the frame.
- **Symptom: a `deckgl` gamut scene shows spokes on the colours that are FINE and
  none on the colours that are broken** — the spoke is measuring distance to the
  sRGB ceiling, which is *unused headroom*, not clipping. A clipped swatch sits
  **on** the ring, so its headroom is zero. Set `targetChroma` (the requested value);
  clipping is `ceiling < target`, and it cannot be inferred from the hex alone
  (RD-018).
- **Symptom: `deckgl` dots render darker / muddier than the swatch of the same
  hex** — deck.gl's lit layers (`PointCloudLayer`, `ColumnLayer`, …) shade each mark
  as a 3D solid under ambient+directional light, so the fill darkens and no longer
  matches its own colour. In a colour-space visualiser the mark *is* a colour claim;
  a lit mark makes it false. `viz/rich-canvas` defaults `material: false` (lighting off)
  for exactly this reason — an author wanting shaded geometry opts back in per layer.
- **Symptom: a `deckgl` map with `basemapStyle` shows arcs but no basemap** —
  MapLibre was not loaded, so the classic `rdRenderDeckGL` fell through to the
  plain-Deck path (which drew no tiles). Load `cdn.maplibre` (+ its CSS) before
  rendering (RD-019). The viewer loads it whenever a block sets `basemapStyle`, the showcase always does, and
  `viz/rich-canvas` fails such a block loudly rather than dropping the basemap.
- **Symptom: duckdb-wasm dies with a cross-origin worker error** — a CDN worker URL
  cannot go straight to `new Worker`. Wrap it in a same-origin Blob that
  `importScripts` it (`new Blob(['importScripts("'+bundle.mainWorker+'");'])`). Pin
  the **stable** duckdb version — npm `latest` is a `-dev` build. 64-bit aggregates
  return as **BigInt**; coerce to `Number` before Plotly or `toFixed` (RD-019).
- **Symptom: dark chrome, light charts after theme toggle** — a template fork
  dropped the canvas re-feed half of the flip (RD-010). A `deckgl` block holds a
  **WebGL context**: it must be `finalize()`d and rebuilt on flip, never re-styled.
  The MapLibre-overlay path instead holds a `maplibregl.Map`, `remove()`d on rebuild.
- **Symptom: stale content despite edits** — something is caching; confirm
  the server sends `Cache-Control: no-store` and fetches carry `?v=`.
- **Symptom: `stencil.py` slow on first call** — 6.3 MB JSON parse on first
  load; cached for the process thereafter. Don't "fix" by unzipping to disk.
- **Symptom: mermaid renders once then blanks on re-theme** — mermaid must be
  re-initialised *and* the source re-inserted before `mermaid.run` (rendered
  SVG is not re-renderable).
- **Symptom: one mermaid block shows an error/blank in the companion, the
  rest render fine** — invalid mermaid syntax in the source fence (mindmaps
  reject quoted labels, leading parens, HTML entities). Run
  `bunx @jpeakai/remark-lint-slopstopper --mermaid-only` on the source `.md`
  (RD-017); details in
  `resources/learned/mermaid-syntax-gate.md`.
- **Symptom: a flowchart node shows "Unsupported Markdown: list" instead of its
  label** — the label starts with a list marker (`1. `, `- `, `* `, `+ ` at the
  front of the quoted text, e.g. `S1["1. Renumber ADRs<br/>…"]`). Mermaid
  11.4.1 lexed every plain label as markdown (upstream issue #5824, fixed by
  PR #7276). The pinned Mermaid 12.4.1 renders `"1. Start"` as written, so this
  now means an older Mermaid is loaded. Host renderers on Mermaid 11.4.1 still
  need the authoring fix: `"Step 1: …"`, `"1) …"`, or `"1&#46; …"`. Details:
  `resources/learned/mermaid-list-label-pitfall.md`.
- **Symptom: mermaid labels are cut mid-word (`Cloud Run: dev` → `Cloud Run: de`),
  but only under a `--theme` that carries a webfont** — mermaid sizes each label's
  `<foreignObject>` from its own measurement, which runs a few percent short against
  a brand face, and a `foreignObject` **clips by default**. The node shape has ample
  spare room, so the cure is to stop the clip, not to fix the measurement:
  the viewer bundle CSS `.rd-mermaid foreignObject { overflow: visible; }`. Do **not** reach
  for `flowchart.wrappingWidth` (moves `max-width`, clip unaffected, wraps every
  other diagram) or a `document.fonts.ready` barrier (shortfall is identical) —
  both were tried and measured. Full autopsy, including the probe that settled it:
  `resources/learned/mermaid-foreignobject-clipping.md`.
- **Symptom: a subgraph/cluster TITLE is still cut after the above** — a cluster
  header has no spare height, so a title long enough to wrap loses its second line.
  This one is authored, not systemic: shorten the title.

## Extension checklist

- [ ] New fenced block type: add lazy loader + renderer in **`web/richdocs-ui/src/viewer/renderer.ts`** and rebuild,
      token sub-palette if themable, contract section in `rich-blocks.md`,
      degradation behaviour on GitHub noted in `upgrade-recipes.md`.
- [ ] New stencil pack: re-vendor zip per `stencil-library.md`, smoke-test
      `packs`/`extract`, update NOTICE if provenance changed.
- [ ] Any `assets/viewer.*` or `assets/showcase.*` change: run all three block types + theme flip in a
      real browser, in **both** `--inline` and multi-file mode. `make ci` cannot
      see browser behaviour (RD-006). For the sidebar, also check the current
      entry while scrolling and after a click, since unit tests have no layout
      (RD-020). Fold a section holding a diagram, flip the theme, unfold it:
      the diagram must keep its size (RD-020). Open each diagram kind full
      screen and zoom about the cursor; Ctrl + wheel in the page (RD-021).
- [ ] New generation-time value: add it to `build_config()` → the `#rd-config`
      block. **Never** add a `{{...}}` placeholder to the bundle (RD-007) — a
      test will fail.
- [ ] Any authored prose (showcase copy, UI/error strings, this skill's docs, an
      upgraded discovery doc) follows `resources/prose-style.md` (RD-008): no
      em-dash, Australian English, inclusive language. User markdown is rendered
      as written, never corrected.

## Related (maintainer provenance only — never cite from runtime surfaces)

- `../mermaidjs-diagrams/` — upstream source of `vendor/mermaidjs-diagrams/`, re-vendor per RD-003
- `../design-profiles/scripts/` — upstream source of `vendor/design-profiles/scripts/`, re-vendor with `make vendor-design-profiles` (RD-024)
- Keep authored prose files within the 500-line invariant.
