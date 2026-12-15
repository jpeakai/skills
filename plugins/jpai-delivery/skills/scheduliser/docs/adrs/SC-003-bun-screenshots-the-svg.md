---
type: Architecture Decision
schemaVersion: 2
title: Bun's built-in browser screenshots the SVG to a PNG
description: The PNG is a Bun.WebView screenshot of the finished SVG, with no rendering library to install
tags: [scheduliser]
status: accepted
accepted_on: 2026-12-14
enforced_in:
  - skills/scheduliser/scripts/svg_to_png.ts
  - skills/scheduliser/scripts/scheduliser.py
---

# SC-003: Bun's built-in browser screenshots the SVG to a PNG

## Decision

### The lens

#### Given

The PNG must come from the same SVG.
The Maintainer rejected third party library suggestions like `resvg_py` and `sharp` as too immature to trust in the supply chain.
Bun includes `Bun.WebView`, a headless browser with a screenshot call.

#### We prefer

`Bun.WebView`, run by one small script with no dependencies.
macOS uses the system WebKit; other platforms use an installed Chrome, Chromium, Edge or Brave.
Over any library that renders SVG.

#### Because

It adds no package to the supply chain at run time.
A browser also draws modern CSS colours and falls back to an installed font.

#### Unless

Bun removes `Bun.WebView`, which it marks experimental, or changes it so that the script's size check fails.

## Consequences

### Pros

- Nothing to install beyond Bun, and a Chromium browser off macOS.
- The script checks the size of every PNG, so a clipped picture is never kept.

### Cons

- Users need Bun 1.3.12 or newer as well as `uv`.
- A sandbox can block the browser, so the script stops after 30 seconds and says to run it outside.
- Text can look slightly different between browsers and fonts.
