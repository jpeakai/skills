# RD-017: the source gate is unpinned Slopstopper, scored on the viewer's actual canvases

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-03 |
| **Provenance** | Maintainer reset of the richdocs decisions, 2026-12-03; consolidates ADR-030 and ADR-044; retires ADR-025, ADR-026 and ADR-027 |
| **Relates to** | RD-003 (a published package, not a sibling skill), RD-005 (the viewer's Mermaid pin); applies design-profiles DT-018 |
| **Enforced in** | `SKILL.md`, `resources/change-documents.md`, `scripts/package.json`, `scripts/md2html.py` |

## Decision

### The lens

#### Given

Markdown structure, prose and Mermaid policies were once checked by separate tools, first a vendored script, then a pinned lint package.
`@jpeakai/remark-lint-slopstopper` checks all three in one CLI and measures diagrams as Mermaid 12 renders them, the major the viewer loads (DT-018).
A pinned command in a skill goes stale the moment the package ships, and every skill doc must then change.
The viewer draws diagrams on `--card`, so contrast must be scored there, not on a guessed surface.

#### We prefer

Every richdocs surface runs `bunx @jpeakai/remark-lint-slopstopper` before rendering, never with a version.
`md2html.py --lint-config` writes native remark JSON naming the local plugin, which tracks `latest`, and the theme's actual diagram canvases.
Its fixes apply to prose, not diagrams; host CSS overrides and border contrast are not certified by it and are checked separately.
The viewer's Mermaid CDN pin stays the Mermaid release Slopstopper measures, checked by hand when Slopstopper changes its Mermaid major.
No richdocs runtime surface names the legacy `@jpeakai/mermaidjs-lint`.
Over pinning the gate, deriving the viewer's pin from a lockfile, or separate structure, prose and diagram tools.

#### Because

The gate's verdict should follow the published policies, and an unpinned command never instructs an agent to run a superseded release.
Preserve supported coverage and state replacement limits explicitly.

#### Unless

A Slopstopper release changes its Mermaid version in a way that breaks the viewer's pin; then pin until the viewer catches up, and record it.

## Consequences

### Pros

- One CLI checks structure, prose and diagrams, and a release reaches every gate without a documentation change.

### Cons

- Two runs on different days can disagree when a release changes a policy.
- No test derives the viewer's Mermaid pin from the gate.
- Host overrides and border contrast still need a separate check.
