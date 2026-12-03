# ADR-009: Named themes are a directory, and `theme.css` is part of the contract

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06 |
| **Provenance** | ADR-009 in the richdocs foundations log (resources/adr-log-foundations.md), 2026-09-06 |
| **Relates to** | superseded in part by ADR-042 (a theme directory holds only the producer's theme.css) |
| **Enforced in** | `scripts/md2html.py`, `resources/themes/` |

## Decision

### The lens

#### Given

A brandpack can *name* a font family but cannot **load** one: the first OsakaNights render fell back to system fonts because nothing `@import`ed Fira Sans.
Nor can it say "headings use the display face" without reinventing CSS as tokens.
`--tokens path/to/pack.json` made the caller track where each brand lived, which does not scale past one brand.

#### We prefer

A theme is a **directory** at `resources/themes/<name>/` holding `design-tokens.json` (required) and `theme.css` (optional).
Both are **real files inside the skill, never symlinks out to a project.** `.claude/` must stay isolated and portable: copy it anywhere and every theme still resolves. A brand that also lives in the wider repo is a *deliberate dual copy*; a symlink would be a co-dependency. A test asserts no theme file is a symlink.
The pack chooses the faces (`fonts.display`/`body`/`mono`); `theme.css` only `@import`s the webfiles and expresses layout JSON cannot.
`--theme NAME` resolves both; `theme.css` is injected *after* `viewer.css`, so a brand can override anything. Unknown names crash loudly and list the installed set.
`--tokens` survives for ad hoc packs, but a named theme supersedes it.
Over a token schema that grows CSS-like fields.

#### Because

When a config format starts growing fields that are really just CSS, stop: give the brand a stylesheet instead.
Tokens exist for the values CSS **cannot** reach (the canvas palettes, ADR-004). Everything else belongs in `theme.css`.

#### Unless

Canvases can read CSS, so tokens are no longer needed for them (design-profiles DT-030; profiles now do, ADR-041).

## Consequences

### Pros

- Brands are additive: drop in a directory, no code change.
- The token schema stays small; everything expressible in CSS stays in CSS.

### Cons

- A brand shared with the wider repo is a deliberate dual copy.
