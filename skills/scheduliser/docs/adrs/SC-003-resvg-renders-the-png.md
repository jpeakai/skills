---
type: Architecture Decision
schemaVersion: 2
title: resvg_py renders the PNG from the finished SVG
description: A small self-contained wheel renders the PNG, and the script refuses to lose text
tags: [scheduliser]
status: proposed
accepted_on:
enforced_in:
  - skills/scheduliser/scripts/scheduliser.py
---

# SC-003: resvg_py renders the PNG from the finished SVG

## Decision

### The lens

#### Given

The PNG must come from the same SVG, on any machine that installs the skill.
Compared in December 2026 by their published packages:

| Renderer | Download | What else it needs |
|---|---|---|
| `resvg_py` 0.5.0 | 1.2 MB | Nothing; wheels for macOS, Linux and Windows |
| CairoSVG 2.9.1 | 46 KB, plus Pillow and others | The cairo system library; it failed to load on a Mac without one |
| `skia-python` 144.1 | 11 to 15 MB | NumPy |
| `vl-convert-python` 1.9.0 | 30 to 34 MB | Nothing |
| Playwright 1.66.0 | 38 to 55 MB | A separate browser download |

resvg draws `oklch()` colours as black and drops text when no font matches, both without an error.

#### We prefer

`resvg_py`, pinned exactly and fetched by `uv` from the script's own header.
The drawing writes plain hex colours.
The script renders a sample first and stops when a font stack draws nothing.
Over a renderer that needs a system library or a browser.

#### Because

Users install nothing themselves.
It is the smallest option that needs no system library, and the two silent failures are caught.

#### Unless

`resvg_py` stops publishing wheels; the resvg command line reads the same SVG.

## Consequences

### Pros

- No browser or system library to install.
- A PNG without text is never written.

### Cons

- Web fonts are not loaded, so the PNG uses the next installed font in the profile's stack.
- The PNG can differ slightly between machines with different fonts; the SVG does not.
- The binding has few maintainers, which is why the version is pinned.
