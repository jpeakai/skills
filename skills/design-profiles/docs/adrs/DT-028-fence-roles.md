# DT-028: a profile builds fence roles that read in both modes, and a fence takes its colours from them

| Field | Value |
|---|---|
| **Status** | Proposed, 2026-12-09 |
| **Provenance** | Eight Mermaid types whose defaults fail contrast in a light or dark host; a prototype of these roles linted every example and a coverage fence per type on GitHub, the profile's pages and MkDocs Material, and was reviewed one type at a time |
| **Relates to** | narrows DT-024 (a fence leaves theme and text to the host) for gantt, kanban, timeline, treemap, requirement, tree view, sequence and C4 fences; extends DT-016 (categorical colour), DT-017 (every surface painted) |
| **Enforced in** | `scripts/profiles.ts` (`fence()`) and its tests; the mermaidjs-diagrams skill's `scripts/design_profile.ts` (`mermaid-config`, `group-styles --sequence`, `body-styles`) and its tests |

## Decision

### The lens

#### Given

A Markdown fence states one colour per key, and its host draws it under a light or a dark theme.
For eight Mermaid types the host's defaults fail contrast in one mode, and DT-024's fence sets no colour keys for them.
A colour that reads in both modes must read on every page a fence meets: GitHub's light and dark pages and the profile's own background and card.
A profile whose categorical roots differ by mode has no group tint both modes share, so DT-024's tints leave it with none.

#### We prefer

roles the build derives once for both modes, `--mermaid-fence-*` in `:root` and `.dark` alike, which a skill maps to each type's keys.
We prefer them over finished per-type keys in theme.css, and over leaving those eight types to the host.

#### Because

A role is tested once, on every page, at build time, and a role no candidate satisfies fails the build.
Mermaid knowledge, which key paints which surface, stays in the skill that draws Mermaid.
A fence then carries the same colours in either mode, and they pass on every page it meets.

#### Unless

a host whose page colours are not among those tested becomes a target, in which case its pages join the tested set.

### The roles

| Role | Derivation |
|---|---|
| `fence-fill-NN` | the light-mode categorical root |
| `fence-ink-NN` | the first of foreground (light), foreground (dark), black and white reaching 4.5:1 on the fill |
| `fence-border-NN` | the first of palette shades 3 to 5 keeping 1.5:1 from the fill |
| `fence-paper-NN` | the fill, lifted in OKLCH lightness until foreground (light) reads 4.5:1, also at 120% brightness |
| `fence-wash-NN` | the fill, lifted until foreground (light) reads 4.5:1 on it at 0.6 opacity, and on a 0.3 leaf over that, on every page |
| `fence-tint-NN` | the fill at the primary-subtle alpha, lowered until the line keeps 3:1 across it on every page |
| `fence-line` | the first neutral reaching 3:1 on every page, its lightness balanced for the most headroom |
| `fence-line-ink` | the first ink candidate reaching 4.5:1 on the line |
| `fence-ink` | foreground (light), the ink every paper and wash is tested with |
| `fence-halo` | background (light) |

A seed may state any role, and it reaches theme.css unchanged (DT-005).

## Consequences

### Pros

- A fence reads in both modes on every tested page, for every profile, including those with no shared root.
- Each role is checked at build time, so a profile that cannot meet it fails loudly.

### Cons

- A profile stating different dark roots keeps only its light roots in a fence.
- Ten slots of six roles add about seventy variables to each mode of theme.css.
