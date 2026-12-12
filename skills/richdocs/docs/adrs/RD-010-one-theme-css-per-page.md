---
type: Architecture Decision
schemaVersion: 2
title: every theme is one theme.css, the producer's build; chrome and canvases both read it
description: Page chrome and canvases read the same theme variables
tags: [theming]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/scripts/md2html.py
  - skills/richdocs/scripts/showcase.py
  - skills/richdocs/resources/themes/
  - skills/richdocs/web/richdocs-ui/src/theme/
---

# RD-010: every theme is one theme.css, the producer's build; chrome and canvases both read it

## Relates to

- [RD-011](RD-011-theme-resolution-order.md) (which theme.css a page gets).
- [RD-013](RD-013-shadcn-roles-brand-colour-three-jobs.md) (the role names it carries).
- [RD-016](RD-016-built-in-brands.md) (the built-in brands).
- [RD-024](RD-024-showcase-construction-from-seed.md) (the construction is built from each seed.css, replacing the generated file).
- Applies design-profiles DT-001, DT-002, DT-007 and DT-017.

## Decision

### The lens

#### Given

design-profiles builds a profile's seed.css into one theme.css carrying shadcn variables, fonts and layout CSS.
It also carries every canvas surface in light and dark (DT-002, DT-007, DT-017):

- `--plotly-*`
- `--cytoscape-*`
- `--deckgl-*`
- `--drawio-*`
- `--mermaid-*`

richdocs once carried a hand-kept brandpack JSON beside each theme, fetched per doc, because canvas renderers cannot read CSS custom properties.
A brandpack could name a font but not load one, and its schema kept growing fields that were really CSS.
The viewer and the showcase now read every canvas colour back from the page's computed CSS variables on each render.

#### We prefer

One theme input on every page: a theme.css, inlined, with `.dark` rewritten to `:root[data-theme=dark]`.
Chrome reads its variables, and canvases read them back per render.
Python reads only what it needs before render (the default mode, the lint canvas colours) from its custom properties.

Each built-in theme is exactly the producer's build of the example seed of the same name, `resources/themes/<name>/theme.css` and nothing else, refreshed by the root `make profile-themes`.
Theme files are real files inside the skill, never symlinks out of it.
No hex is hardcoded in page CSS or JS; the sole exception is `.rd-error`, which must stay visible when theming is what failed.
Over a brandpack, a token fetch, a per-doc tokens file, or a baked fallback beside the theme.css.

#### Because

The page renders the theme.css anyway, so a second copy of the same colours in JSON only adds a file to keep in agreement.
When a config format starts growing fields that are really CSS, give the brand a stylesheet instead.
A byte-for-byte copy of the producer's build can be tested for drift; a hand-kept brandpack cannot.
A skill directory must stay portable: copy it anywhere and every theme still resolves.

#### Unless

A value richdocs needs cannot be expressed as a theme.css custom property.
Or a built-in brand needs to differ from the design-profiles example of the same name.

## Consequences

### Pros

- One theme file per brand, from producer to page; no brandpack, no `<stem>.tokens.json`, no `--tokens`.
- `tests/test_design_profile_copies.py` holds every built-in theme equal to the producer's build, and `test_themes_are_real_files_not_symlinks` guards portability.
- Brands are additive: a new theme.css directory needs no code change.

### Cons

- A built-in brand changes only through its seed.css in design-profiles and a rebuild.
- The chart palette's ramps and diverging poles are the producer's to gate, not this skill's.
- The Theme Construction Sankey still needs the producer's lineage (`assets/showcase.construction.json`).
