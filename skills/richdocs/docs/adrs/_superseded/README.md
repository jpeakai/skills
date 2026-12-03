# Superseded richdocs decisions

Records here are fully superseded: nothing in them is still in force.
Each stays readable for its reasoning; the record named in "Replaced by" now decides.
Partly superseded records stay in [the main index](../README.md), with what was replaced named in their Relates to row.

| Record | Was | Replaced by | Why it no longer holds |
|---|---|---|---|
| [ADR-016](ADR-016-stylistic-identity-gate-waiver.md) | a stated stylistic identity waives a gate via an explicit per-theme waiver | ADR-037 | A brand's stated choice is reported, never failed, so no waiver is needed. |
| [ADR-025](ADR-025-mermaid-gate-published-package.md) | the mermaid gate is a published package, not a vendored script | ADR-030 | One native lint CLI replaced the package arrangement. |
| [ADR-026](ADR-026-lint-pinned-viewer-mermaid.md) | the lint is pinned, and the viewer loads the lint's Mermaid | ADR-027, ADR-044 | The legacy lint retired; Slopstopper runs unpinned and the viewer's Mermaid pin is checked by hand. |
| [ADR-027](ADR-027-gate-scores-theme-surface.md) | the gate scores a diagram on the theme's surface | ADR-030 | Slopstopper scores the actual canvases through generated `--lint-config`, not the legacy canvas flags. |
