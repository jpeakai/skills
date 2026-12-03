# DT-011: border is a translucent text tint; border-strong is an opaque grey solved to 3:1

| Field | Value |
|---|---|
| **Status** | Proposed, 2026-12-02 |
| **Provenance** | Maintainer reset, 2026-12-02: the derivation reasoning of the reasonable defaults, codified for revisiting |
| **Relates to** | DT-010 (neutrals) |
| **Enforced in** | `scripts/profiles.ts` |

## Decision

### The lens

#### Given

A decorative divider is exempt from WCAG; a functional boundary, such as an input's edge, needs 3:1 (WCAG 2.2 SC 1.4.11).
Some surfaces cannot composite alpha: Mermaid takes only hex colours, and draw.io carries opacity as a separate style.

#### We prefer

| Role | Job | Rule | Default |
|---|---|---|---|
| `border` | decorative divider | the mode's `foreground` at alpha | 0.14, about 1.4 to 1.5:1 across grounds |
| `border-strong` (and `input`) | functional boundary | opaque grey nearest the ground that reaches 3:1 on every ground; the search starts 0.35 toward text | dark about `#6f6f6f`, light about `#868686` (on the default page) |

Every surface that cannot read alpha gets the tint flattened onto its ground.
Over one border role for both jobs.

#### Because

The two jobs have different contrast duties, and a tint of the text colour stays in key with any ground.

#### Unless

A brand states its borders (DT-005).

## Consequences

### Pros

- Dividers stay quiet and boundaries stay visible on every ground.

### Cons

- The flattened tint differs per ground, so one alpha border has several opaque equivalents.
