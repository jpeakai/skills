# DT-012: brand roles are solved from the one colour so text on them and they on the ground stay legible

| Field | Value |
|---|---|
| **Status** | Proposed, 2026-12-02 |
| **Provenance** | Maintainer reset, 2026-12-02: the derivation reasoning of the reasonable defaults, codified for revisiting |
| **Relates to** | DT-004 (one colour is a complete seed), DT-008 (maximise contrast), DT-009 (OKLCH) |
| **Enforced in** | `scripts/profiles.ts` |

## Decision

### The lens

#### Given

The seed's colour is the brand fill, `--primary`, and every interactive and brand-tinted role must derive from it.

#### We prefer

| Role | Rule | Reason |
|---|---|---|
| `primary` | a stated fill is verbatim in its mode; otherwise lightness is solved, holding hue and chroma, until text on it reaches 7:1 and it reaches 3:1 on every ground | AAA text on the brand's own fill (WCAG 2.2 SC 1.4.6), and a fill visible as a shape (SC 1.4.11) |
| `primary` from a bare hue | the hue's cusp: the lightness and chroma of its most colourful in-gamut point, then solved as above | the purest colour the hue offers |
| dark `primary` | solved the same way when only the light fill is stated | |
| `primary-foreground` | black or white, whichever has more contrast on the fill | |
| `link` | the fill's hue, lightness solved to 4.5:1 on every ground | AA text (SC 1.4.3) |
| `primary-subtle` | the fill at 16% alpha over `background`, baked opaque | a brand wash light enough for text |
| `secondary` and `selected` | the brand hue at 44% of its chroma, stepped from the page toward text to the separation ratio a 0.07 lightness step gives on the default page (1.14:1 dark, 1.24:1 light); `accent` steps on to 1.31:1 dark, 1.45:1 light | Material 3: secondary chroma 16/36 of primary, `secondaryContainer` 0.068 L from its surface. A ratio, not an offset, so the step stays visible on a black page (DT-010) |
| `ring` | the selected border, drawn with a `background` gap | |

Over fixed lightness for the brand roles, or a second required colour.

#### Because

Solving lightness and holding hue keeps the brand's identity while guaranteeing contrast.

#### Unless

A brand states any of these roles (DT-005); its value holds and later roles derive from it.

## Consequences

### Pros

- Any brand colour yields legible fills, links and selection states.

### Cons

- Solving the fill to 7:1 inverse text can move a mid-tone brand colour well away from the colour the brand uses.
