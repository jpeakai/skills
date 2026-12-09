# DT-022: a profile paints Mermaid on the redux colour themes, every variable set

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-04; superseded by DT-023 |
| **Provenance** | Spike for jpeakai/skills#64: Mermaid 12.4.0's source read, and flowchart, state, class, ER, sequence and timeline diagrams rendered headless under `base` and the redux colour themes with osakanights' variables, listing every emitted colour the profile did not supply |
| **Relates to** | supersedes in part DT-018 (the `base` theme as the theme a profile pins); extends DT-016 (categorical colour), DT-017 (every surface painted); superseded by DT-023 (MermaidJS Frontmatter drops the arrays, so base with group tints) |
| **Enforced in** | `scripts/profiles.ts`, `scripts/seed_css.test.ts`, `scripts/testdata/mermaid-12.4-colour-keys.json`, `SKILL.md` |

## Decision

### The lens

#### Given

Mermaid 12.4 stamps a per-group colour slot (`data-color-id`) on subgraphs, classes, composite states, ER entities, lanes and sequence actors only when the theme is `redux-color` or `redux-dark-color`.
The gate is the theme's name (`colorThemeGate.ts`), so `borderColorArray` and `bkgColorArray` are inert on `base`.
The redux themes apply every user override after their own derivation, as `base` does, so every variable can be set.
Each redux theme derives a few keys `base` lacks: `secondBkg`, `labelBackground`, `stateEdgeLabelBackground`, `filterColor`, `mainContrastColor`, `darkTextColor`, `rootLabelColor` and `border1`.
Mermaid merges arrays as a set and cycles groups by the array's length, so a repeated entry shortens the cycle.
Drop shadows carry hardcoded ink: `base` defaults to `rgba(185,185,185,1)`, and the redux themes pick black or white from the theme's name.
A few colours stay hardcoded on every theme: the 50% fades of the edge label background, sequence diagram popup shadows and crosshead marker, and the 6% shadow on timeline and neo sequence actors.

#### We prefer

`redux-color` in light mode and `redux-dark-color` in dark mode, with every colour variable both themes read set from the profile.
The redux-only keys get the same roles as the `base` keys they stand in for.
`borderColorArray` and `bkgColorArray` hold exactly the ten categorical roots and their washes.
`dropShadow` is `none` and `nodeShadow` is `false`.
Over `base` with the arrays left inert, or over one redux theme for both modes.

#### Because

Only the redux colour themes carry the categorical palette across groups, which DT-016 requires on every surface.
With every key set, the redux themes add no derived colour that `base` avoids, as the spike found.
Mermaid derives the leftover hardcoded colours on every theme, so they don't count against redux.
Pinning the theme per mode makes Mermaid's remaining name-chosen inks match the mode.
Turning shadows off removes the only hardcoded colour `base` painted on every node.

#### Unless

A Mermaid release opens per-group colour to `base`, or makes a redux theme derive a colour no variable can set.

## Consequences

### Pros

- Subgraphs, classes, composite states, entities, lanes and actors take the profile's palette in declaration order, with no `style` line per group.
- A profile's Mermaid output matches Mermaid 12's own reference rendering (DT-018) in look, plus the brand palette.

### Cons

- The redux themes also change geometry: radius 12, stroke width 2 and font weight 600.
- The pinned theme names differ by mode, so a consumer must read `--mermaid-theme` per mode.
- Class diagram namespaces take no slot; only their classes do.
- An ER entity given an explicit `style` paints every row the same under the redux themes.
