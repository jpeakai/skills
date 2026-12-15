---
type: Architecture Decision
schemaVersion: 2
title: "Re-skin via design tokens is the anti-repetition lever"
description: "A viewer reads one tokens file at runtime, so a new look never forks it"
tags: [cli]
status: accepted
accepted_on:
enforced_in:
  - skills/cli/resources/static-spa-viewer.md
---

# ADR-0003: Re-skin via design tokens is the anti-repetition lever

## Decision

### The lens

#### Given

The most-repeated work is rebuilding a viewer for a new look.
A viewer's JS and HTML is large, and forking it per brand is the trap.

#### We prefer

A viewer that reads a `design-tokens.json` (palette, fonts, brand) at runtime, over forking the renderer.
Re-skinning is *editing that one file*.

#### Because

When a generated asset varies only cosmetically across uses, its cosmetics belong in one declarative file the artifact reads at runtime.
The asset becomes build-once, re-skin-forever.

#### Unless

The asset varies in more than its cosmetics.

## Consequences

### Pros

- One viewer implementation serves many brands.
- The skill's headline guidance is "re-skin, don't rebuild".

### Cons

- The viewer depends on its token file at runtime.
