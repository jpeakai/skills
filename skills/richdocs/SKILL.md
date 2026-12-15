---
name: richdocs
description: "Create code-backed discovery or systems-view architecture documents from repositories and source documents in Markdown, live HTML, or inline HTML. Also render existing Markdown as rich HTML with Mermaid, charts, and cloud stencils. Use for /richdocs discovery, systems view, pr-review, plan, or HTML companions."
argument-hint: "[md|html+live|html+inline] [discovery|systems view|pr-review|plan] [sources] | [markdown-file]"
user-invocable: true
---

# richdocs: architecture discovery and rich HTML companions

Markdown stays the source of truth.
This skill generates an HTML *companion* that renders the same `.md` with higher fidelity (interactive graphs, tinted provider icons, branded theming).
It serves that companion reliably on localhost.

It can also author a new, source-backed **discovery** document (alias: **systems view**) before rendering.
Read `resources/discovery.md` for that document type.
The three output modes share the same research and Markdown source:

| Invocation | Deliverable |
|------------|-------------|
| `/richdocs md discovery <repositories and documents>` | Authored `.md` with editable diagrams |
| `/richdocs html+live discovery <repositories and documents>` | Authored `.md` and live multi-file HTML, served locally |
| `/richdocs html+inline discovery <repositories and documents>` | Authored `.md` and self-contained HTML |

Accept `systems view` in place of `discovery` in all three forms.
Parse the remaining arguments as sources to explore, including Git repositories and Confluence pages.
A request to render an existing Markdown file still follows the conversion routes below.

## Route by intent

| Intent | Do this |
|--------|---------|
| "Create a pr-review / plan" | read `vendor/mermaidjs-diagrams/resources/document-types/pr-review.md` or `plan.md`; curate sources, author Markdown, then render in `md`, `html+live`, or `html+inline` mode. Read `resources/change-documents.md` for review controls. |
| "Create a discovery / systems view" | read `resources/discovery.md`; research the named sources, author Markdown, then render according to `md`, `html+live`, or `html+inline` |
| "Make an HTML version of DOC.md" | `md2html.py DOC.md` then `serve.py` (multi-file, live-editable) |
| "One file I can open / attach" | `md2html.py DOC.md --inline` (self-contained, opens over `file://`) |
| "I need an AWS/GCP/Azure/K8s icon" | `stencil.py search TERM` → `stencil.py extract ID --color HEX` |
| "Build a custom SVG diagram with real icons" | read `resources/stencil-library.md` (registry + compose pattern) |
| "Interactive graph / chart in the doc" | fenced ` ```cytoscape ` / ` ```plotly ` block: see `resources/rich-blocks.md` |
| "3D scene, colour-space study, or a map" | fenced ` ```deckgl ` block: see `resources/rich-blocks.md` |
| "Why is my palette not the palette I designed?" | ` ```deckgl ` with `space: "oklch"`, `gamut: [L]` and `targetChroma`: draws the request against the sRGB gamut |
| "HTML looks broken opened from Finder" | `file://` blocks fetch: run `serve.py` (see `resources/serving.md`) |
| "Render it in our design profile" | `md2html.py DOC.md --profile NAME`, or nothing at all when `.design-profiles/.default-profile` names it |
| "Render it in a brand theme" | default is `osakanights`; `md2html.py DOC.md --theme NAME` for another (see `--help` for installed themes) |
| "Re-brand the output" | render with another theme: `--profile NAME`, `--theme NAME` or `--theme-css PATH` (a design-profiles build) |
| "Override a theme for this project" | drop a design-profiles `theme.css` at `tmp/richdocs/theme/<name>/theme.css`; it shadows the built-in of that name |
| "Add a new brand theme" | build it with design-profiles, then copy its `theme.css` to `resources/themes/<name>/theme.css` |
| "Is this theme readable?" | design-profiles owns it: its `build` fails a contrast defect and `status` lists every verdict (RD-014) |
| "Show off / compare the themes" | `showcase.py` → gallery of all brands; `showcase.py --theme NAME` → that brand alone |
| "Compare a design profile with the themes" | `showcase.py --all --profile NAME` → the profile beside every theme |
| "Upgrade an existing doc" | read `resources/upgrade-recipes.md` (per-archetype recipes) |

## Resolve the skill location

This skill works across Claude, Codex and Kiro.
`{SKILLS_ROOT}` is a placeholder for the absolute directory containing this installed skill's `richdocs/` directory.
Determine it from the skill location supplied by the active harness or the resolved path of this `SKILL.md`.
Verify that `{SKILLS_ROOT}/richdocs/SKILL.md` exists before running helpers.

Substitute the resolved absolute path for `{SKILLS_ROOT}` in commands, quote paths containing spaces, and never pass the placeholder literally to a shell.
Keep the working directory at the target repository root.
Do not infer the installation location from the harness name or assume a repository-local installation.

## Quickstart

```bash
# 1. Render a markdown doc into a rich HTML companion (multi-file, live mode)
uv run --no-project {SKILLS_ROOT}/richdocs/scripts/md2html.py TARGET_ARCHITECTURE.md

# 2. Serve it (no-store headers, CDN libs load fine over http://localhost)
uv run --no-project {SKILLS_ROOT}/richdocs/scripts/serve.py tmp/richdocs --open

# 3. Or produce one self-contained file (no server needed)
uv run --no-project {SKILLS_ROOT}/richdocs/scripts/md2html.py REVIEW.md --inline

# 3b. Render in a brand theme (default is osakanights; pass --theme for another)
uv run --no-project {SKILLS_ROOT}/richdocs/scripts/md2html.py DOC.md --theme v2ai

# 4. Grab a tinted provider icon
uv run --no-project {SKILLS_ROOT}/richdocs/scripts/stencil.py search lambda
uv run --no-project {SKILLS_ROOT}/richdocs/scripts/stencil.py extract "mxgraph.aws4/lambda" \
  --color '#ED7100' --out diagrams/lambda.svg
```

Run everything from the repo root.
Never `cd`.

## Chart legends (mandatory before delivery)

Every chart must place its legend on the right, outside the plotting area.
Before authoring or upgrading charts, read [the chart legend contract](resources/charts/legends.md) for layout settings and the mandatory Plotly check.
A failing legend check blocks delivery.

## Document structure (mandatory before delivery)

Always number every section heading by hierarchy in Markdown, including the document title.
Run the structure helper on every document this skill authors or upgrades, in all three output modes:

```bash
uv run --no-project {SKILLS_ROOT}/richdocs/scripts/structure.py DOC.md --fix-headings
```

The helper numbers headings automatically, for example:

- `1. Guide`
- `1.1 Setup`
- `1.1.1 Local`
- `1.2 Usage`
- `2. Reference`

Sibling numbers advance and child numbers restart under each parent.
Skipped Markdown heading levels follow the actual parent hierarchy without adding zero segments.
Existing numeric prefixes are replaced, so repeated runs do not duplicate numbering.

ATX and Setext headings are supported, including headings in lists and blockquotes.
Front matter, fenced examples and non-heading prose are preserved.

Heading numbers live in the source, so rendered headings and navigation share the same text.
The HTML viewer numbers the headings of any document whose source is not numbered, by the same nesting, and leaves numbered sources as written.
A lone first heading is the page title, so the viewer leaves it unnumbered.
After numbering, update local heading links to their numbered anchors and verify them in the final output.

Every chart or diagram must have its own descriptive heading section.
This includes Mermaid, Plotly, Cytoscape.js, deck.gl, Markdown images and raw HTML SVG, image or canvas elements.

A visual belongs to its nearest preceding heading of any depth.
That section may contain at most one visual; give multiple visuals separate sibling or child headings.
Explanatory prose may accompany a visual in its section.
Choose headings that describe the visual's subject; the helper checks structure, not descriptive quality.

A non-zero exit blocks delivery and rendering.
The helper reports file and line diagnostics for unheaded visuals or shared sections.
Correct the Markdown by adding descriptive headings, then rerun until it exits zero.
The helper never invents headings or splits visual content.

After final edits, run `structure.py DOC.md` without `--fix-headings` to check compliance without writing.
Run the source lint next; it covers Mermaid fences too.
Repeat both gates after changes to the paired Markdown during live authoring.

For conversion-only requests, check with `structure.py DOC.md` first.
If the source fails, report the diagnostics and ask before changing the user's Markdown.
The renderer itself preserves supplied Markdown as written.

## Source lint and profile theming

Delegate theme curation to design-profiles when available.
Resolve the requested or project-default profile first; otherwise use prebuilt `resources/themes/osakanights/theme.css`.
Explicit `--theme` or `--theme-css` selections remain honoured.
Use `vendor/mermaidjs-diagrams/resources/color_theming.md` for category families, five shades, compound tints, entity rows and sequence participant groups.
Do not select another palette or put unresolved CSS variables in Mermaid source.

Every authored source document must pass Slopstopper before rendering:

```bash
bun install --cwd {SKILLS_ROOT}/richdocs/scripts --frozen-lockfile
bun update --cwd {SKILLS_ROOT}/richdocs/scripts --no-save @jpeakai/remark-lint-slopstopper
mkdir -p tmp/richdocs
uv run --no-project {SKILLS_ROOT}/richdocs/scripts/md2html.py SOURCE.md --lint-config > tmp/richdocs/lint-config.json
bunx @jpeakai/remark-lint-slopstopper SOURCE.md --config tmp/richdocs/lint-config.json
```

Pass the same profile or theme options to `--lint-config` that the render uses.
The JSON references the installed native remark plugin and configures the viewer's light/dark diagram surfaces.
It renders nothing.

Never pin the lint's version: `bun update --no-save` lifts it past the lockfile to the latest release, and the viewer pins its own Mermaid release.
The CLI also runs its built-in policies on GitHub's canvas, so a finding on either canvas fails the gate.
Slopstopper enables recommended Markdown checks and both custom policy groups; no separate prose or Mermaid linter is used.

Its `--fix` mode edits prose only; review those edits and repair diagrams manually.
Exit 0 is clean, 1 means findings, and 2 means an invocation or processing error.
It needs Bun and Node.js 24 or newer.

The audit reads source styling and configured canvases; it does not certify unmodeled host CSS overrides or border contrast.
Render final diagrams in both target modes and inspect category boundaries, nested fills, entity rows, sequence groups and clipping.
Keep verification PNGs in ignored scratch storage and publish native Mermaid fences.
For HTML, rerender from source after a provider change; the page's theme.css carries both modes.

## Command reference

### `showcase.py [--theme NAME ...] [--profile NAME ...] [--seed-css NAME=PATH ...] [--all] [--out DIR]`

Emits a theme showcase exercising the full brand surface:

- colour ramps
- the glyph disambiguation gate
- type specimens
- components
- Plotly charts
- a Cytoscape graph
- Mermaid
- architecture diagrams built from the stencil pack

- **no `--theme` or `--profile`:** a **gallery** of every installed brand, with a brand switcher and a light/dark toggle.
  The opening brand's `defaultTheme` sets the first mode; switching brand keeps the current mode, so modes compare like for like.
- **one `--theme NAME` or `--profile NAME`:** that brand **alone**: no switcher, and no other brand's theme.css anywhere in the file.
  Safe to hand to a client.
- **several, or `--all`:** a gallery of just those brands; `--all` adds every theme.
- **`--profile NAME`** resolves like `md2html.py --profile` and shows as the brand   `NAME profile`, placed right after the theme of the same name.
  A gallery holding profiles is written as `showcase-profiles.html`.
- **`--seed-css NAME=PATH`** shows the theme.css at PATH as the brand `NAME seed.css`.
- **Theme Construction:** every brand's seed → theme Sankey is rebuilt from the `seed.css` beside its theme.css.
  The rebuild uses Bun and the design-profiles skill installed beside this one (`{SKILLS_ROOT}/design-profiles`, RD-024).
  A missing design-profiles skill, or a brand with no seed.css there, fails with the expected path.
  A theme.css whose colours differ from the rebuild fails as stale: rebuild it with design-profiles.

Architecture SVGs carry their `mxfile` source in a `content` attribute.
So "Download editable SVG" / "Download .drawio" re-open in diagrams.net as real AWS shapes rather than a flat image.

```bash
uv run --no-project {SKILLS_ROOT}/richdocs/scripts/showcase.py                     # gallery
uv run --no-project {SKILLS_ROOT}/richdocs/scripts/showcase.py --theme osakanights # one brand
uv run --no-project {SKILLS_ROOT}/richdocs/scripts/showcase.py --all --profile acme # acme beside every theme
```

### `md2html.py DOC.md [--out DIR] [--inline] [--profile NAME] [--theme NAME] [--theme-css PATH] [--title T] [--lint-config]`

- **A design profile is looked up first** (RD-011).
  A profile is a brand curated once by the `design-profiles` skill and shared by every skill that renders.
  `--profile NAME` picks one.
  The profile named in `.design-profiles/.default-profile` applies when none of these flags is given:
  - `--profile`
  - `--theme`
  - `--theme-css`


  A name resolves in this order:
  1. `./.design-profiles/<name>/`
  2. `~/.design-profiles/<name>/`
  3. this skill's `resources/profile/<name>/` under `.claude/` or `.codex/`, project then user

  A name that resolves nowhere fails loudly.
  With no profile or explicit theme, prebuilt OsakaNights applies.
  The report says which was used:
  - `profile: NAME`
  - `theme: NAME`
  - `css: NAME`

- **Every theme is one `theme.css`** built by design-profiles (RD-010).
  It holds shadcn variables, fonts and their `@import`, layout CSS, and the canvas variables:
  - `--plotly-*`
  - `--cytoscape-*`
  - `--deckgl-*`
  - `--mermaid-*`

  Its `.dark` block is dark mode and `--default-mode` picks the first paint.
  The page inlines it; chrome and canvases both read it.

- **`--theme NAME`**: a built-in brand, `resources/themes/<name>/theme.css`, the producer's build of the design-profiles example of the same name.
  An unknown name fails loudly and lists what is installed.
  Run `--help` to see the current set.
  - **`fernline`** pairs deep green and lime accents with Montserrat headings and Source Serif 4 body copy.
    It defaults to light mode and includes a dark palette.
  - **Default theme is `osakanights`**: a plain `md2html.py DOC.md` renders branded, not neutral.
    Pass `--theme NAME` for a different brand.
  - **Themes resolve from two roots, project first**: `tmp/richdocs/theme/<name>/` (optional project overrides, run from repo root) then the skill's built-in     `resources/themes/<name>/`.
    A project theme shadows the built-in of the same name and can add project-only themes.
    With no override dir the skill is the built-in set only: fully self-contained.

- **Heading sidebar**: a document with three or more `h1` to `h4` headings gets a collapsible contents sidebar.
  It is built from the rendered headings on every load (RD-020).
  Each heading gets a stable anchor (`#setup`, then `#setup-1` for a duplicate), so links like `REVIEW.html#setup` work in both output modes.

  The sidebar collapses to a slim rail, and the choice is remembered.
  Each branch of the contents tree folds, and each section of the article folds in place beside its heading (RD-020).
  Following a link unfolds whatever hides its target.

  On a narrow screen the sidebar is a drawer, opened from the header's **contents** button.
  Nothing to author: fewer headings, no sidebar.
  The theme showcase carries the same sidebar and folds.

- **Full-screen diagrams**: click any Mermaid diagram, SVG or image to open it full screen; a Cytoscape.js graph has a **Full screen** button.
  In full screen the wheel zooms about the cursor (up to 40 times) and a drag pans.
  In the page, Ctrl or Cmd + wheel, or a pinch, zooms a diagram in place, while a plain wheel always scrolls (RD-021).
  The theme showcase behaves the same.

- **Multi-file (default, `--out` = `tmp/richdocs`)**: writes `<stem>.html` plus a copy of the `.md`.
  The HTML fetches the paired markdown at runtime (`?v=<BUILD_ID>`, `cache: no-store`) and renders client-side.
  Edit the copied `.md`, refresh the browser: live authoring loop.
  **Requires `serve.py`**: `file://` blocks fetch by design.
- **`--inline`**: one self-contained HTML with the markdown embedded on `window.__DOC_MD__`.
  Opens over `file://`.
  Network still needed for the pinned CDN libraries.
- **`--theme-css PATH`**: any theme.css in the design-profiles shape, such as a fresh build.
  Wins over `--profile` and `--theme`.
- **`--lint-config`** prints native Slopstopper remark JSON with the selected light/dark diagram canvases and renders nothing.
  Save it to a local JSON file and pass that path to the CLI with `--config`.

#### Reporting a generated doc (worktree-aware)

`md2html.py` ends every run with a `── richdoc output ──` block.
It holds:

- the **slug** (doc stem; use it as the shared shorthand)
- the **worktree dir** and **branch** the output landed in (resolved from the output file, not the process cwd)
- the **absolute** source `.md` and `.html` paths (so they cmd+click open in the editor across worktrees)
- two **serve commands** for the absolute output dir (`serve.py` with no-store, and stdlib `python3 -m http.server <port> --directory <abs-dir>`)

When you report a generated doc back to the user, relay these verbatim: absolute paths and the slug, never a bare relative path.

### `serve.py [DIR] [--port 8642] [--open]`

Serves DIR (default `tmp/richdocs`) on `127.0.0.1` with `Cache-Control:
no-store` on every response, so a browser refresh always re-fetches fresh markdown/JSON.
Busy port and missing dir fail loudly.
`--open` launches the browser.
This is the answer to "reliably serve localhost HTML that pulls Tailwind / Google Fonts / Cytoscape / deck.gl / plotly / mermaid".
Third-party CDNs load fine over `http://localhost`; only `file://` breaks fetch.

### `stencil.py packs | list | search | extract`

Vendored draw.io stencil library (`assets/stencils.json.zip`, thousands of provider icons keyed `"<pack>/<name>"`).
Packs:

- `mxgraph.aws4`
- `mxgraph.gcp2`
- `mxgraph.azure`
- `mxgraph.mscae*`
- `mxgraph.kubernetes*`

```bash
stencil.py packs                       # pack prefixes + counts
stencil.py list --pack mxgraph.gcp2 --limit 40
stencil.py search "cloud run"
stencil.py extract "mxgraph.aws4/lambda" --color '#ED7100' --size 64 --out lambda.svg
```

Every stencil paints `currentColor`; `--color` tints by string-replace (works in every renderer).
Omit `--color` and the SVG inherits its parent's `color`, ideal for inlining into themed HTML.
Unknown ID exits 1 with close-match suggestions.

## RichBlocks (in the rendered markdown)

Beyond standard markdown + ` ```mermaid `, the HTML companion renders:

````markdown
## 1.1 Service relationships

```cytoscape
{ "elements": [ {"data": {"id": "a", "label": "API"}},
                {"data": {"id": "b", "label": "DB"}},
                {"data": {"source": "a", "target": "b"}} ],
  "height": 420 }
```

## 1.2 Cost trend

```plotly
{ "data": "cost_series.json",
  "layout": { "showlegend": true,
    "legend": { "orientation": "v", "xref": "paper", "x": 1.02,
      "xanchor": "left", "y": 1, "yanchor": "top" } } }
```
````

- Payload is either **inline JSON** or `{ "data": "relative/path.json" }`.
  The external file is fetched with cache-busting: the data-driven mode.
  Generate the `.json` from real sources (terraform plan, dbt manifest, pricing API) and the doc stays current on refresh.
- Canvas colours come from the theme.css canvas variables, read back from the page on every render:
  - `--cytoscape-*`
  - `--plotly-*`
  - `--mermaid-*`
  - `--deckgl-*`

  Theme toggle re-feeds the palette and re-renders.
- Full block contract + theme variables: `resources/rich-blocks.md`.

## Cross-cutting conventions

- **Escalators, not stairs**: a missing hard requirement (input file, busy port, unknown stencil id) crashes loudly with the reason.
  No silent skips.
- **Determinism**: same input → same output modulo `{{BUILD_ID}}`.
  Cache-bust every runtime fetch with `?v=<BUILD_ID>`.
- **Inline-embed safety**: anything embedded in a `<script>` escapes `</` as `<\/`, so a stray `</script>` in doc content must not terminate the tag.
- **A theme is data, not code**: re-skin = rerender with another theme.css.
  Never edit a built-in theme.css; change its design-profiles seed and rebuild.
- Outputs land in project-local `tmp/richdocs/` (gitignored), never system   `/tmp`.
- **Authored prose follows the global-audience standard**: when this skill writes prose, apply [resources/prose-style.md](resources/prose-style.md).
  Prose here means showcase copy, UI/error strings, its own docs, or a discovery doc it is asked to upgrade.
  The standard requires:
  - no em-dash
  - Australian English
  - short coherent clauses
  - inclusive language
  - standardised vocabulary


  The user's canonical markdown is rendered as written, never silently corrected.

## Resources

| File | Content |
|------|---------|
| `resources/serving.md` | Localhost serving contract, pinned CDN table (Tailwind, fonts, cytoscape, deck.gl, plotly, mermaid), `file://` vs `http://` failure modes |
| `resources/stencil-library.md` | Stencil pack schema, tint mechanism, registry pattern, composing full custom SVG diagrams from icons |
| `resources/rich-blocks.md` | Fenced block contract, theme.css variables, two-palette (chrome vs canvas) theming |
| `resources/discovery.md` | Source-backed systems discovery document type and output modes |
| `resources/upgrade-recipes.md` | Recipes for upgrading existing diagram, table, and prose documents to rich HTML |
| `resources/prose-style.md` | Global-audience standard for prose this skill authors: no em-dash, Australian English, short clauses, inclusive language, standardised vocabulary (self-contained copy) |
| `scripts/structure.py` | Hierarchical heading numbering and one-visual-per-section gate |
| `scripts/serve.py` | No-store localhost server |
| `scripts/stencil.py` | Stencil library query/extract CLI |
| `scripts/md2html.py` | Paired markdown → rich HTML generator |
| `assets/stencils.json.zip` | Vendored draw.io icon library (see `assets/NOTICE`) |
| `resources/themes/<name>/theme.css` | Built-in themes: prebuilt design-profiles theme.css files |
| `vendor/mermaidjs-diagrams/` | Vendored mermaid references: colour theming, complexity presets, lint usage, `mmdc` render recipes, design profile reader, colour-pair calculator. The gates themselves run from `@jpeakai/remark-lint-slopstopper` |
| `resources/learned/` | Prior adjudications and self-taught facts: read before re-litigating |

richdocs is self-contained: every tool and reference it operates with lives inside this skill directory.
The one exception: the showcase calls the design-profiles skill installed beside it to build each brand's Theme Construction (RD-024).
Never point other runtime instructions at another skill's files.
