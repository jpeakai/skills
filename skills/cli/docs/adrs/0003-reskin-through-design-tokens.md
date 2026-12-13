---
type: Architecture Decision
title: "Re-skin via design tokens is the anti-repetition lever"
description: "A viewer reads one tokens file at runtime, so a new look never forks it"
tags: [cli]
status: accepted
accepted_on:
enforced_in:
  - skills/cli/resources/static-spa-viewer.md
---

# ADR-0003: Re-skin via design tokens is the anti-repetition lever

## Context

The most-repeated work is rebuilding a viewer for a new look.
A viewer's JS/HTML is large; forking it per brand is the trap.

## Decision

Make the viewer read a `design-tokens.json` at runtime (palette/fonts/ brand) and treat re-skinning as *editing that one file*, never forking the renderer.

## Consequences

One viewer implementation serves many brands; the skill's headline guidance is "re-skin, don't rebuild".

## Lens

When a generated asset varies only cosmetically across uses, externalise the cosmetics into one declarative file the artifact reads at runtime.
The asset becomes build-once, re-skin-forever.
