# DT-014: the Golden Walk derives ten categorical roots from the brand fill

| Field | Value |
|---|---|
| **Status** | Proposed, 2026-12-02 |
| **Provenance** | Maintainer reset, 2026-12-02: the derivation reasoning of the reasonable defaults, codified for revisiting; the Golden Walk is the core extension design-profiles adds over a shadcn theme |
| **Relates to** | DT-027 (a stated chart ramp stays in shadcn and never seeds the walk), DT-009 (OKLCH), DT-015 (the shades of each root), DT-016 (categorical colour is general) |
| **Enforced in** | `scripts/profiles.ts`, `scripts/shadcn_profile.ts` |

## Decision

### The lens

#### Given

Categories need many distinct colours that still belong to the brand.

#### We prefer

Per mode:

1. Root 01 is the brand fill. Each next root adds the golden angle, `360 / φ²` (about 137.5°), so any first N roots are spread round the wheel.
2. Ten roots, numbered `01` to `10`, as `--categorical-NN`.
3. Each root keeps the fill's lightness; chroma is the fill's chroma, reduced only where sRGB requires (DT-009).
4. Each root is shade 1 of its own five-shade family, derived by DT-015.
5. shadcn's `chart-1` to `chart-5` are root 01's five shades.

Roots carry no contrast target against the page. Contrast applies to what is drawn over a root: text and arrows on its solid fill, and on its 16% wash over the page. The diagram lint checks those, not the build.
Adjacent-root contrast and colour-vision separation are reported, never enforced (DT-008).
Over a fixed palette, separate slot counts and recipes per kind of seed, or lowering roots' lightness until they reach 3:1 on the page.

#### Because

The golden angle gives the most even spread for an unknown number of categories, and starting from the fill makes every palette on-brand.
Roots are fills: chart marks, and compound nodes at 16% over the page. A reader reads the text and arrows on top, so that is where contrast is measured; one shared lightness keeps every category the same visual weight.

#### Unless

A consumer needs more than ten roots or a different shade count; or a brand states its own categorical colours (DT-005).

## Consequences

### Pros

- Every brand gets an on-brand categorical palette.

### Cons

- A light fill gives pale roots, so a chart mark with no label leans on its legend.
