---
type: Architecture Decision
schemaVersion: 2
title: the generators hold no page source; the UI Build builds the viewer and the showcase
description: Python substitutes values into pages that the UI Build produces
tags: [architecture]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/scripts/md2html.py
  - skills/richdocs/scripts/showcase.py
  - skills/richdocs/assets/viewer.html
  - skills/richdocs/assets/showcase.html
  - skills/richdocs/web/richdocs-ui/
---

# RD-007: the generators hold no page source; the UI Build builds the viewer and the showcase

## Relates to

- [RD-006](RD-006-evals-deferred.md) (browser behaviour is checked by hand).
- [RD-020](RD-020-heading-sidebar-and-folds.md) and [RD-021](RD-021-diagrams-open-full-screen.md) (the shared Registry Components).

## Decision

### The lens

#### Given

`md2html.py` once carried its whole page as a triple-quoted template: no linting, Python-escaped regexes, and real logic buried in noise.
The page chrome is built from shadcn components, which need React, Tailwind and a bundler.
The skill must stay Tier B: no toolchain on an end user's machine.
The showcase once ran copies of the viewer's helpers, and two implementations of one behaviour drift.

#### We prefer

`md2html.py` and `showcase.py` as pure generators: read assets, substitute, write.
`web/richdocs-ui/` builds, in two Vite builds, `assets/viewer.html` with `viewer.bundle.{js,css}` and `assets/showcase.html` with `showcase.bundle.{js,css}`.
These are Generated Files, committed, and rebuilt with every UI change.
Each shell is the only file of its page with `{{...}}`.

Every generation-time value travels in one JSON block (`#rd-config`, `#sc-payload`), so the bundles carry zero placeholders.
md2html escapes `</script` in the bundle, and Tailwind's reset is scoped away from rendered Markdown.
The showcase runs the viewer's sidebar, folds and zoom as the same Registry Components.
The seam is pinned on both sides: `test_viewer_bundle_has_no_template_placeholders` and `test_assembled_html_inlines_every_asset` here, `Header.test.tsx` in the UI Build.
Over a generator that carries the artefact it generates, hand-written page assets, or a showcase running copies of the viewer's components.

#### Because

Code that is data to this program but source to another language belongs in a file of that language.
There its own tooling can see it.
When a page needs a toolchain the skill must not ship, build it beside the skill and ship only its output.
A page that demonstrates a component must run that component, never a copy of it.

#### Unless

The skill may ship a toolchain to end users.

## Consequences

### Pros

- The pages use shadcn components while the skill stays Tier B.
- The showcase demonstrates exactly what the viewer runs.
- Missing or corrupt asset files crash at import.

### Cons

- Generated assets must be rebuilt and committed with every UI change.
- Browser behaviour is untestable by the Python suite (RD-006).
