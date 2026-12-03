# DT-004: one brand colour is a complete seed; reasonable defaults derive everything else

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-02 |
| **Provenance** | Maintainer reset of the design-profiles decisions, 2026-12-02: the records state the current design only |
| **Relates to** | DT-005 (a seed may override any value), DT-009 to DT-014 (how each default is derived) |
| **Enforced in** | `scripts/profiles.ts` |

## Decision

### The lens

#### Given

Most brands start from one colour, often scraped from a website. A profile still needs every role and surface in both modes.

#### We prefer

A seed of one colour, `--primary`, is enough. Curation derives every other value from it by the rules in DT-009 to DT-014.
A bare hue is also accepted (`--brand-hue`); the fill then takes the hue's most colourful in-gamut point (DT-012).
Non-colour parameters default to:

| Parameter | Default | Reason |
|---|---|---|
| `--radius` | 12px | a soft corner that reads as modern without looking like a pill |
| `--pill` | 999px | fully round; a square brand states 0 |
| `--font-heading`, `--font-sans` | `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` | no web-font download, native on every platform |
| `--font-mono` | `ui-monospace, 'SF Mono', Menlo, Consolas, monospace` | the platform's own code face |
| `--default-mode` | light | |

Over requiring a full palette, or a second brand colour, before a profile can exist.

#### Because

A single colour is the least an author can know about a brand, and good defaults make that enough.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Any brand colour yields a complete, usable profile at once.

### Cons

- The defaults carry the whole design for a one-colour seed, so a weak default shows on every such brand (DT-019 tests them).
