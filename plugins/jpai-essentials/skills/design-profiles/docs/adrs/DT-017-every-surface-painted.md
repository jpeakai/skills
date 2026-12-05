# DT-017: theme.css paints every rendering surface, setting each library's colours explicitly

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-02 |
| **Provenance** | Maintainer reset of the design-profiles decisions, 2026-12-02: the records state the current design only |
| **Relates to** | DT-002 (theme.css is the output), DT-016 (categorical colour), DT-018 (Mermaid); narrowed for Markdown fences by DT-024 |
| **Enforced in** | `scripts/profiles.ts`, `scripts/seed_css.ts` |

## Decision

### The lens

#### Given

Canvas libraries (Plotly, Cytoscape, deck.gl, Mermaid, draw.io) draw outside the CSS cascade and fill any colour left unset with their own derivation: Mermaid, for example, rotates hue from `primaryColor`.

#### We prefer

theme.css carries, per mode, a custom property for every colour each surface needs, named `--<surface>-<key>` (for example `--plotly-colorway-03`, `--mermaid-primaryColor`), with alpha flattened wherever the library cannot composite it.
Every key a library would otherwise derive is set explicitly, from the profile's roles and categorical palette.
A consumer reads these variables and passes them to the library; it never computes a colour.
Adding a surface is a new block of variables in curation, never logic in a consumer.
Over leaving keys for a library to derive, or design logic in consumers.

#### Because

An unset key is an off-brand colour the library chose; setting every key keeps every surface on-brand and contrast-checked.

#### Unless

A library gains a way to read CSS variables directly; then its block can shrink to what it reads.

## Consequences

### Pros

- Every surface is on-brand in both modes, from one file.

### Cons

- theme.css grows with each surface's key set.
