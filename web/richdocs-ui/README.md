# richdocs-ui

The dev-time UI Build for the richdocs viewer and theme showcase.
It is a Vite, React, Tailwind v4 and shadcn project that lives outside `skills/`, so the plugin mirror never ships it.
Only its built output ships, in `skills/richdocs/assets/`.

```mermaid
flowchart LR
    SRC["web/richdocs-ui<br/>React + shadcn"]:::dev
    VITE["vite build<br/>IIFE bundle"]:::proc
    ASSETS["skills/richdocs/assets<br/>generated"]:::ship
    PY["md2html.py<br/>inlines text"]:::proc
    PAGE["companion page<br/>tokens injected"]:::ship

    SRC --> VITE --> ASSETS --> PY --> PAGE

    classDef dev  fill:#1e40af,stroke:#bfdbfe,color:#ffffff,stroke-width:2px
    classDef proc fill:#6d28d9,stroke:#ddd6fe,color:#ffffff,stroke-width:2px
    classDef ship fill:#065f46,stroke:#a7f3d0,color:#ffffff,stroke-width:2px
```

## Commands

```sh
make -C web/richdocs-ui ci     # format, lint, typecheck, tests with coverage, both builds
make -C web/richdocs-ui fix    # apply the formatter and safe lint fixes
make -C web/richdocs-ui dev    # live dev server on 127.0.0.1:4174
make ui-ci                     # the same gate, from the repo root
```

The gate is the shared [make/bun-ts.mk](../../make/README.md) standard plus the two Vite builds.
`biome.json` here extends `make/biome.json` only to parse Tailwind's CSS directives.

## Tests

- **Every test file runs in a browser DOM**: `src/test/dom.ts`, preloaded from `bunfig.toml`, registers happy-dom and paints its canvases with Skia from `@napi-rs/canvas`.
- **Real libraries where they run headless**: Cytoscape.js and marked are the real packages, and themes come from the skill's shipped `theme.css` files, read in place.
- **Recording stand-ins where they cannot**: Mermaid, Plotly and deck.gl need layout or WebGL, so `src/test/libraries.ts` records their calls and draws a marker.
- **Every source module counts towards coverage**: `src/every-module.test.ts` imports each one, so a file no test loads still meets the threshold.
- **The page entries run as they do in a page**: `src/entries.test.tsx` lays out each shell, imports its entry, then swaps in a fresh window.

## Theme injection contract

The bundle carries no brand.
At runtime the page writes one rule per mode, `:root[data-theme=light|dark] { --background: ...; }`, from its design tokens (`src/theme/tokens.ts`).
The brand's `theme.css` follows the bundle CSS.
Both beat the neutral defaults in `src/styles.css`, which sit at zero specificity.

- **Variables:** the shadcn colour roles, `--radius` and `--ring`, as listed in `src/theme/tokens.ts`.
- **Extensions:** `--link` for text-safe brand colour, plus the three font families.
- **Dark mode:** follows `data-theme` on `<html>`, not a `.dark` class.
- **Richdocs extensions:** `--pill` for pill corners, `--cat-N` for a category's palette slot and `--code-*` for syntax colours.
- **No `--rd-*` names:** they retired with richdocs RD-013, and md2html refuses a theme that still reads one.

## Output contract

- **The build writes straight into `skills/richdocs/assets/`**, one page per Vite build.
  `vite build` writes the `viewer.*` shell, bundle and styles from `src/viewer/`.
  `vite build --mode showcase` writes the `showcase.*` equivalents from `src/showcase/`.
- **Committed output must match the source**, and `make ui-ci` fails when a rebuild changes it.
- **One IIFE file and one CSS file per entry**, inlined verbatim by the generator, so no ES modules, chunks or asset URLs.
- **No `{{` in any bundle**, because only the HTML shell carries placeholders.
- **Heavy libraries stay on pinned CDNs**, loaded lazily by the page; only React and the shadcn primitives are bundled.
- **Tailwind scans `src/` only**, so a previous build never feeds the next one.

## Viewer seams

- **React owns the header** and the ids the sidebar controller looks up, pinned by `src/viewer/Header.test.tsx`.
- **Registry Components own the sidebar, zoom and theme toggle**: `src/viewer/renderer.ts` and `src/viewer/main.tsx` pass them the richdocs ids and storage keys.
- **Registry Components own the block canvases**: `viz/rich-canvas` draws Mermaid, Plotly and deck.gl, and `viz/rich-cytoscape` draws graphs.
  `src/viewer/renderer.ts` maps the theme.css canvas variables onto their theme and loads each library from its pinned CDN only when a document uses it.
- **Rendered markdown keeps browser defaults**: `src/viewer/viewer.css` reverts Tailwind's reset inside the article, sidebar and zoom modal.
- **The dev page stands in for md2html**: `src/dev.ts` writes the config block and a sample document.

## Showcase seams

- **showcase.py injects one JSON block**, `#sc-payload`: brands, categories, embeddings, architectures and CDN URLs (`src/showcase/payload.ts`).
- **Theme Construction arrives in the payload**: showcase.py builds it from each brand's seed.css with the vendored design-profiles producer.
  `src/showcase/construction.ts` mirrors its shape, keyed by brand name.
- **Every brand's token rule ships at once**, scoped to `:root[data-brand]`, so a brand switch never waits on a stylesheet.
- **The same Registry Components draw both pages**, and `src/theme/canvas.ts` maps the page's theme.css onto their themes for both.
- **A section's direct children never change after mount**, because `docs/toc-sidebar` moves them into fold bodies.
  Conditional or listed content sits inside a stable wrapper.

## Components

shadcn primitives live in `src/components/ui/`.
Bespoke components are curated in the `jpeakai/ui` registry and installed from it at a pinned commit, into `src/components/<collection>/<name>/`.
Change the registry, then reinstall at the new commit:

```sh
bunx shadcn@4.22.1 add -c web/richdocs-ui jpeakai/ui/docs/toc-sidebar#<sha>
```

| Component | Pinned commit |
|-----------|---------------|
| `docs/toc-sidebar` | `830b70c643ebfe2494b805d8c8dfabdd11c2ce21` |
| `docs/diagram-zoom` | `830b70c643ebfe2494b805d8c8dfabdd11c2ce21` |
| `docs/theme-toggle` | `830b70c643ebfe2494b805d8c8dfabdd11c2ce21` |
| `viz/rich-canvas` | `830b70c643ebfe2494b805d8c8dfabdd11c2ce21` |
| `viz/rich-cytoscape` | `830b70c643ebfe2494b805d8c8dfabdd11c2ce21` |

The registry pins `lucide-react@1.31.0` and a caret range for `@types/cytoscape`; this project keeps its own exact pins.

The installed copies carry local changes for the shared coding standard.
They meet strict index access, cognitive complexity at most 15 and Biome's recommended rules.
Upstream those changes to the registry before the next reinstall, or the reinstall reverts them and the gate fails.
