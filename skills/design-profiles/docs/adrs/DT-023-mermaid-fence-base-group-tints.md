# DT-023: a profile paints Mermaid on base, all in the fence, with group tints for classDef

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-04; superseded by DT-024 |
| **Provenance** | Mermaid 12.4.0 rendered headless with each profile's config in the fence's own frontmatter, the way a host renders a Markdown fence; every painted colour the profile did not supply listed for `base`, `redux` and the redux colour themes, on flowchart, sequence, ER and state diagrams, for osakanights and v2ai in both modes |
| **Relates to** | supersedes DT-022 (the redux colour themes and their arrays); restores DT-018's `base` theme; extends DT-012 (the primary-subtle alpha), DT-016 (categorical colour), DT-017 (every surface painted); superseded by DT-024 (the fence leaves theme and text to the host) |
| **Enforced in** | `scripts/profiles.ts`, `scripts/seed_css.test.ts`, the mermaidjs-diagrams skill's `scripts/design_profile.ts` and its tests |

## Decision

### The lens

#### Given

A diagram is delivered as a Mermaid fence in Markdown; the host calls `initialize()`, so the fence's frontmatter is the only styling a diagram carries.
Mermaid's directive sanitizer deletes every element of an array in frontmatter, so `borderColorArray` and `bkgColorArray` never reach a fence.
It also blanks any `themeVariables` string with a character outside letters, digits, spaces and `"#%(),.;`, which removes a font stack containing `-apple-system` or `sans-serif`.
With the arrays gone, `redux-color` and `redux-dark-color` paint their stock palette on subgraphs, entities, actors and composite states.
`redux` and `redux-dark` hardcode a composite state's outline; `base` paints no colour the profile did not supply.
`classDef`, `class` and `style` lines survive a fence, and Mermaid accepts 8-digit hex fills.

#### We prefer

`base` in both modes, every colour variable set, `fontFamily` as top-level config.
No colour arrays.
A group tint per categorical root: the root at the primary-subtle alpha as 8-digit hex, `--mermaid-groupTint-NN`.
The diagram's own `classDef` lines give each group its tint as fill and its root as outline, and leave text colour to the theme.
Over the redux colour themes with arrays only an `initialize()` call can deliver.

#### Because

Only what the fence carries is published, so a decision tested through `initialize()` tests nothing a reader sees.
`base` is the only theme that adds no colour of its own in a fence, which DT-017 requires.
A translucent tint lets the canvas show through, so one fill reads as a pale wash in light mode and a deep tint in dark mode.
The primary-subtle alpha is already the profile's wash strength (DT-012), so a group's tint matches its other washes.

#### Unless

Mermaid lets a fence's frontmatter carry arrays, or makes `base` colour groups itself.

## Consequences

### Pros

- Every colour in a fenced diagram comes from the profile, and the profile's font reaches the fence.
- Groups take the categorical palette in any host that renders the fence.
- The group tint suits both canvases, so the fill no longer has to be chosen per mode.

### Cons

- Each group needs a `classDef` line; the mermaidjs-diagrams skill's `group-styles` command prints them.
- Translucent tints stack, so a nested group shows a stronger tint than its parent.
- A line crossing a tinted group sits on the tint, which can fall below the 3:1 connector minimum; the linter reports it.
- Mermaid 12's redux look (radius 12, stroke width 2, font weight 600) no longer comes with the theme; the `neo` look still applies.
- Text colours stay per mode, so a fence carries one mode's config.
