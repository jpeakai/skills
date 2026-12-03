# ADR-026: the lint is pinned, and the viewer loads the lint's Mermaid

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-10-16; superseded in part |
| **Provenance** | ADR-026 in the richdocs ADR log (resources/adr-log.md), 2026-10-16 |
| **Relates to** | refines ADR-025; superseded in part by ADR-027 (the color_contrast.ts workaround) and ADR-044 (the exact lint version); relates to design-profiles DT-033 (stock means Mermaid v12+) |
| **Enforced in** | `scripts/package.json`, `scripts/md2html.py`, `SKILL.md` |

## Decision

### The lens

#### Given

The gate used to need a second, vendored sequence audit, because the lint did not score `sequenceDiagram` theme colours.
A test kept the vendored audit's Mermaid pin equal to the viewer's, since inherited sequence colours change between Mermaid releases.
`@jpeakai/mermaidjs-lint` 0.5.0 now scores sequence contrast itself, with a Mermaid version it pins exactly, and upstream retired the audit.

#### We prefer

The gate in `SKILL.md` and `change-documents.md` runs one exact lint version, recorded once as the `@jpeakai/mermaidjs-lint` devDependency in `scripts/package.json`.
The viewer's Mermaid CDN pin is the Mermaid that lint version pins.
`test_md2html.py` reads both from `bun.lock` and checks that `SKILL.md` runs that version.
For a theme's own `surface` colours the docs use the vendored `color_contrast.ts`.
Over separate, independently bumped pins for the gate and the viewer.

#### Because

When a gate's verdict depends on a library version the renderer also loads, pin the gate and derive the renderer's pin from it, in one place a test reads.

#### Unless

The gate's verdict stops depending on the renderer's library version.

## Consequences

### Pros

- Bumping the lint is one devDependency change, after which the test names the CDN pin to move.

### Cons

- A lint release does not reach richdocs until the pin moves.
- The viewer moved from Mermaid 11.14.0 to 11.17.2.
