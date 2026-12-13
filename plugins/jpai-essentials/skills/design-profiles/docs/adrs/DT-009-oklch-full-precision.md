---
type: Architecture Decision
schemaVersion: 2
title: colour is computed in OKLCH at full precision and fitted to sRGB by reducing chroma only
description: Every derivation keeps complete OKLCH coordinates until output
tags: [colour]
status: accepted
accepted_on: 2026-12-02
enforced_in:
  - skills/design-profiles/scripts/profiles.ts
---

# DT-009: colour is computed in OKLCH at full precision and fitted to sRGB by reducing chroma only

## Relates to

- [DT-010](DT-010-neutral-ramp-derivation.md) to [DT-014](DT-014-golden-walk-derivation.md) (every derivation uses it).

## Decision

### The lens

#### Given

OKLCH is perceptually uniform in lightness and hue, so rules written in it transfer across hues.
sRGB, the output gamut, cannot show every OKLCH colour.

#### We prefer

Every derivation in OKLCH, keeping complete coordinates until output.
A colour outside sRGB is fitted by reducing chroma only, holding lightness and hue.
Over computing in HSL or sRGB, or rounding coordinates before output.

#### Because

Lightness drives contrast, and hue is the brand's identity.
So chroma is the one coordinate that can give way without changing what a colour is for.
Rounding early can move an RGB channel and change the hex a stated value produces.

#### Unless

The target medium is not 8-bit sRGB; then the gamut changes, not the rule.

## Consequences

### Pros

- Rules transfer across hues, and stated colours round-trip exactly.

### Cons

- Equal hue steps are still not equal perceptual steps; separation is uneven by nature.
