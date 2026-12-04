# DT-018: Mermaid v12 is the minimum supported major version

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-02; superseded in part |
| **Provenance** | Maintainer reset of the design-profiles decisions, 2026-12-02; Mermaid 12.0.0 (2026-09-10) release notes and theming docs, read through 12.4.1 |
| **Relates to** | DT-016 (categorical colour is general), DT-017 (every surface painted), DT-020 (Node 22.12 or later); superseded in part by DT-022 (the redux colour themes replace `base`); its `base` theme restored by DT-023 |
| **Enforced in** | `scripts/profiles.ts`, consumers' Mermaid pins |

## Decision

### The lens

#### Given

Mermaid 12 changed what a diagram looks like out of the box:

- ELK is bundled and is the default layout for flowchart, state, class, ER, requirement and use case diagrams, replacing dagre; `defaultRenderer` is removed in favour of `layout`.
- The `neo` look and the `redux-color` theme are the defaults for flowchart, class, state, ER, requirement, sequence, use case, swimlane, Venn and agentflow diagrams. The redux colour themes cycle a twelve-colour palette across subgraphs, classes, composite states and lanes: Mermaid's own categorical encoding.
- `theme`, `look` and `layout` can be set per diagram type.
- It requires ES2024, Safari 17.4 or later and Node 22.12 or later.
- Colours are still hex only, and `base` is still the only theme whose variables can all be set.

A diagram laid out and coloured by Mermaid 11 therefore does not match the same diagram in Mermaid 12.

#### We prefer

Mermaid 12 as the minimum. A profile paints Mermaid on the `base` theme with every theme variable set (DT-017), its categorical palette in the place of Mermaid's twelve-colour cycle (DT-016), and `look` and `layout` pinned explicitly rather than left to defaults.
Mermaid 12's out-of-the-box rendering, `redux-color` with `neo` and ELK, is the reference a profile's Mermaid output is compared against in the showcase.
Over supporting Mermaid 11 beside 12, or leaving theme, look or layout to Mermaid's defaults.

#### Because

One major version means one layout engine and one look to design and test against.
Mermaid 12 itself encodes categories with colour across groups, which a profile's categorical palette can carry on-brand.
Its Node floor matches the scripts' runtime (DT-020).

#### Unless

A consumer must render on a platform below Mermaid 12's floor.

## Consequences

### Pros

- Diagrams use ELK's layout and the current look, with brand colour in place of Mermaid's palette.

### Cons

- Consumers' Mermaid pins (the richdocs viewer and the lint) move from 11.17.2 to 12.x.
- Which theme variables carry the redux cycle on `base` is to be confirmed against Mermaid 12's source before the Mermaid block is rewritten.
  <!-- DEFERRED: base vs redux-color for per-group colour -> jpeakai/skills#64 -->

