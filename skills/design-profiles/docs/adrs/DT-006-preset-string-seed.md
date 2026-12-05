# DT-006: a shadcn/ui preset string is the other seed form

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-02; superseded in part |
| **Provenance** | Maintainer reset of the design-profiles decisions, 2026-12-02: the records state the current design only |
| **Relates to** | DT-002 (seed in, theme out), DT-014 (the walk); superseded in part by DT-027 (the chart ramp no longer seeds the walk) |
| **Enforced in** | `scripts/shadcn.ts`, `scripts/shadcn_profile.ts` |

## Decision

### The lens

#### Given

A shadcn/ui preset string encodes a complete design. The public `shadcn/preset` decoder selects its options and `shadcn/registry` supplies the actual CSS values and font metadata.

#### We prefer

`init --preset CODE` resolves the preset once, through an optional network adapter, and writes the resolved values as a seed.css, so every later build is offline.
The preset's colours, alpha, fonts and radius are stated values.
Its chart ramp seeds the walk: ten roots at golden-angle steps from each mode's own `chart-1`, with the preset's five-shade lightness, chroma and hue offsets transferred to every root, reducing only chroma to fit sRGB. The preset's own `chart-1` to `chart-5` stay as stated.
Over re-entering a preset's design by hand.

#### Because

An existing shadcn/ui design becomes a brand profile in one step, and a resolved seed rebuilds without the network.

#### Unless

The shadcn preset or registry APIs stop being public.

## Consequences

### Pros

- Any shadcn/ui design is a profile in one command.

### Cons

- Only `init --preset` needs the network and the shadcn packages.
