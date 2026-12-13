---
type: Architecture Decision
schemaVersion: 2
title: richdocs ships generic tools; a doc that needs routing or views graduates to its own SPA
description: The companion stays generic, and larger documents become their own application
tags: [architecture]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/scripts/md2html.py
  - skills/richdocs/resources/upgrade-recipes.md
---

# RD-002: richdocs ships generic tools; a doc that needs routing or views graduates to its own SPA

## Relates to

- [RD-001](RD-001-companion-not-replacement.md) (the HTML holds no authoring state).
- [RD-003](RD-003-self-contained-vendoring.md) (no links to sibling skills).
- [RD-020](RD-020-heading-sidebar-and-folds.md) (a heading sidebar is not rung 4).

## Decision

### The lens

#### Given

A doc can outgrow the companion: routing, views, state the Markdown does not hold.
richdocs surfaces do not reference sibling skills (RD-003), so the scope cannot be handed off by a link.

#### We prefer

richdocs ships runnable, generic tools; its resources cover only what is new (stencil pack, block contract, serving, recipes).
A doc that outgrows the companion graduates to a full SPA build, following the fidelity ladder in `upgrade-recipes.md`.
Over growing the companion into an SPA.

#### Because

Rung 4 is routing and views: state the Markdown does not hold.
Before adding a feature to the viewer, ask "could the Markdown alone regenerate this?"
If yes, it is not rung 4 and may belong here; if no, it belongs in a standalone SPA project.

#### Unless

A feature is derived wholly from the rendered document and rebuilt on every render; then it is not rung 4 (RD-020).

## Consequences

### Pros

- The companion stays a small, generic tool.

### Cons

- Docs needing routing or views must move to a separate SPA project.
