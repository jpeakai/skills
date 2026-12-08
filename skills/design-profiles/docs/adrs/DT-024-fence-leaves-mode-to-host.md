# DT-024: a Mermaid fence leaves theme and text to the host, and carries the profile's tints

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-04 |
| **Provenance** | A harness rerun of five examples under DT-023, where the agent rejected group tints because pinned light-mode titles fell to about 1.8:1 on a dark page; then four diagrams rendered as one fence on a light and a dark host under both candidate designs, linted on both canvases, and compared side by side for the maintainer |
| **Relates to** | supersedes DT-023 (the fence pins the profile's theme for one mode); narrows DT-017 (every surface painted) for Markdown fences; extends DT-012 (the primary-subtle alpha), DT-016 (categorical colour); extended by DT-025 (flowchart and state fences draw SVG labels); narrowed by DT-028 (fence roles colour eight types) |
| **Enforced in** | the mermaidjs-diagrams skill's `scripts/design_profile.ts` (`mermaid-config`, `group-styles`) and its tests; the examples harness's profile post-check |

## Decision

### The lens

#### Given

A Markdown fence is one block of text, and the host draws it under its own light or dark theme.
Text colour must flip between the modes, and a fence can state only one.
A translucent group tint reads in both modes only when the text on it follows the host.
Under DT-023 a fence pinned one mode's text colours, so an agent could not use the tints and fell back to solid fills.
A fence that pins no theme takes the host's text, node and line colours, and keeps its own font, shadows and `classDef` colours.
Some profiles' categorical roots differ by mode: osakanights' roots 9 and 10 do.

#### We prefer

A fence that pins no theme and carries only the profile values that hold in both modes: font, look, layout and shadows off.
Every colour in the fence comes from the profile's group tints: each shared root at the primary-subtle alpha as fill, the root as outline, and no text colour.
Only the roots both modes share are offered to a fence.
The profile's per-mode Mermaid variables stay the theme for hosts that apply a profile themselves, such as an HTML companion.
Over pinning one mode's full profile, with solid washes for groups.

#### Because

A fence that follows the reader's mode is the only kind that reads on both pages.
The tints keep the profile's categorical identity in both modes, which DT-016 asks for.
A root that changes by mode would outline the same category differently in each mode.

#### Unless

Mermaid lets a fence state colours per mode, or hosts agree on a mode signal a fence can read.

## Consequences

### Pros

- One fence follows the reader's light or dark mode, and its group tints work in both.
- The profile's font reaches every fence, and the post-check catches a fence that skips the profile outputs.

### Cons

- In a fence, plain nodes, lines and text take the host theme's colours, not the profile's.
- Mermaid's stock themes carry a few contrast defects of their own, such as edge labels at 4.37:1 to 4.49:1, which the linter reports.
- osakanights offers a fence eight categories, not ten.
