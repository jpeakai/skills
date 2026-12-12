---
type: Architecture Decision
schemaVersion: 2
title: an ad-hoc pair calculator stays for the pairs Slopstopper does not certify
description: A small calculator measures any two CSS colours by hand
tags: [contrast, tooling]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/mermaidjs-diagrams/scripts/color_contrast.ts
  - skills/mermaidjs-diagrams/SKILL.md
  - skills/mermaidjs-diagrams/resources/contrast_tooling.md
---

# MJ-003: an ad-hoc pair calculator stays for the pairs Slopstopper does not certify

## Relates to

- [MJ-001](MJ-001-published-slopstopper-gates.md) (the gate it supplements).
- [MJ-002](MJ-002-score-rendered-surfaces.md) (the surfaces it measures).

## Decision

### The lens

#### Given

Slopstopper certifies modelled text and connector contrast only.
It does not certify node borders, or a label colour a host stylesheet forces outside its `mkdocs-material` model.
It reads diagrams, not loose colours, so it cannot score a pair sampled from a screenshot.
It can also be unreachable, for example with no registry access.

#### We prefer

Keeping `scripts/color_contrast.ts`: WCAG 2.x and APCA for any two CSS colours, with `--over` to composite a translucent fill over its backdrop.
Agents use it for borders, host-forced labels, sampled pairs, and as a manual check when the lint cannot run.
It is a calculator, not another diagram linter.
Over dropping it because the lint exists, or growing it back into a gate.

#### Because

These pairs still decide whether a diagram reads, and nothing else measures them.
A calculator needs no browser and no registry, so it works where rendering and the lint do not.

#### Unless

Slopstopper gains border, host-override and ad-hoc pair checks; then the calculator retires.

## Consequences

### Pros

- Every pair a reader depends on has a measurement route.

### Cons

- The calculator and the lint can score the same pair; agents must know which is authoritative (the lint, where it models the surface).
