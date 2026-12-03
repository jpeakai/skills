# DT-009: colour is computed in OKLCH at full precision and fitted to sRGB by reducing chroma only

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-02 |
| **Provenance** | Maintainer reset of the design-profiles decisions, 2026-12-02: the records state the current design only |
| **Relates to** | DT-010 to DT-014 (every derivation uses it) |
| **Enforced in** | `scripts/profiles.ts` |

## Decision

### The lens

#### Given

OKLCH is perceptually uniform in lightness and hue, so rules written in it transfer across hues. sRGB, the output gamut, cannot show every OKLCH colour.

#### We prefer

Every derivation in OKLCH, keeping complete coordinates until output.
A colour outside sRGB is fitted by reducing chroma only, holding lightness and hue.
Over computing in HSL or sRGB, or rounding coordinates before output.

#### Because

Lightness drives contrast, and hue is the brand's identity, so chroma is the one coordinate that can give way without changing what a colour is for.
Rounding early can move an RGB channel and change the hex a stated value produces.

#### Unless

The target medium is not 8-bit sRGB; then the gamut changes, not the rule.

## Consequences

### Pros

- Rules transfer across hues, and stated colours round-trip exactly.

### Cons

- Equal hue steps are still not equal perceptual steps; separation is uneven by nature.
