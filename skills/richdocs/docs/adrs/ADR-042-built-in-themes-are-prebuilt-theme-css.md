# ADR-042: every built-in theme is the producer's prebuilt theme.css, and the brandpack retires

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-03 |
| **Provenance** | Maintainer direction to move richdocs onto the design-profiles theme.css themes, after ADR-041 left the built-in brands on brandpacks |
| **Relates to** | extends ADR-041 to the built-in brands; supersedes in part ADR-004 (the brandpack as the theme carrier), ADR-009 (`design-tokens.json` in a theme directory), ADR-010 (a brandpack file paired with each doc), ADR-013 (the ramp schema and its gate), ADR-031 (the matching tokens beside the compiled fallback) and ADR-033 (brandpack key names); applies design-profiles DT-004, DT-007 and DT-017 |
| **Enforced in** | `scripts/md2html.py`, `scripts/showcase.py`, `scripts/themecheck.py`, `resources/themes/`, `web/richdocs-ui/src/theme/` |

## Decision

### The lens

#### Given

ADR-041 reads a design profile as theme.css but kept the built-in brands on hand-maintained brandpacks.
design-profiles builds each example seed.css into a theme.css that carries shadcn variables, fonts, layout CSS and every canvas surface (`--plotly-*`, `--cytoscape-*`, `--deckgl-*`, `--drawio-*`, `--mermaid-*`) in light and dark.
The viewer and the showcase already read canvas colours back from the page's CSS variables.

#### We prefer

Each built-in theme as exactly the producer's build of the example seed of the same name, `resources/themes/<name>/theme.css` and nothing else, refreshed by the root `make profile-themes`.
One theme input on every page: the theme.css is inlined, `.dark` becomes `:root[data-theme=dark]`, chrome reads its variables and canvases read them back per render.
`themecheck.py` gates the text pairings richdocs renders; the chart palette stays the producer's decision and gate.
Over keeping a brandpack, a token fetch or a baked fallback beside the theme.css.

#### Because

The page renders the theme.css anyway, so a second copy of the same colours in JSON only adds a file to keep in agreement.
A byte-for-byte copy of the producer's build can be tested for drift; a hand-kept brandpack cannot.
The producer already decides the palette under DT-004 and DT-014 to DT-016, and ADR-037 holds that a brand's stated choice is never failed here.

#### Unless

A value richdocs needs cannot be expressed as a theme.css custom property, or a built-in brand needs to differ from the design-profiles example of the same name.

## Consequences

### Pros

- One theme file per brand, from producer to page; no brandpack, no `<stem>.tokens.json`, no `--tokens`.
- `tests/test_design_profile_copies.py` holds every built-in theme equal to the producer's build.
- The showcase's surface specimens and OKLCH palette read the brand's own theme.css, so they work for any theme, not only a design-profiles example.

### Cons

- A built-in brand changes only through its seed.css in design-profiles and a rebuild.
- `themecheck.py` no longer judges chart series, ramps or diverging poles; a palette defect is the producer's to catch.
- The Theme Construction Sankey still needs the producer's lineage (`assets/showcase.construction.json`).
