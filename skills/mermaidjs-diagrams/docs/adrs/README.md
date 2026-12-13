# mermaidjs-diagrams decisions

One file per decision, `MJ-NNN-slug.md`, in the shape of [TEMPLATE.md](TEMPLATE.md).
Together they describe the current design.
Check these before changing a gate, the theming path or the render recipes, or asking the maintainer to decide again.
An accepted decision is changed only by a new record that supersedes it, with links both ways.
A superseded record moves to `superseded/` and keeps its file name; its row names the successor.

| Id | Decision | Status |
|---|---|---|
| [MJ-001](MJ-001-published-slopstopper-gates.md) | every diagram gate runs from the published Slopstopper CLI, unpinned | Accepted, 2026-12-03 |
| [MJ-002](MJ-002-score-rendered-surfaces.md) | contrast is scored against the surface the renderer paints, in both modes | Accepted, 2026-12-03 |
| [MJ-003](MJ-003-pair-calculator-stays.md) | an ad-hoc pair calculator stays for the pairs Slopstopper does not certify | Accepted, 2026-12-03 |
| [MJ-004](MJ-004-design-profile-colours.md) | colours come from a design profile's theme.css, read by a local port of the resolver | Accepted, 2026-12-03 |
| [MJ-005](MJ-005-bundled-themes.md) | osakanights and v2ai ship as bundled themes, reachable by name after every store tier | Accepted, 2026-12-03 |
| [MJ-006](MJ-006-mmdc-rendering.md) | rendering is plain mmdc, themed per mode, with triage as written procedure | Accepted, 2026-12-03 |
| [MJ-007](MJ-007-examples-and-evals-leave.md) | worked examples are Slopstopper's; the local gallery, Iconify catalogue and evals leave the skill | Accepted, 2026-12-03 |

## Earlier numbering

Before 2026-12-03 these decisions lived inline in `scripts/AGENTS.md` as ADR-001 to ADR-012.
The [last commit that held them](https://github.com/jpeakai/skills/blob/8ef0a44/skills/mermaidjs-diagrams/scripts/AGENTS.md#design-decisions-adr) keeps their full text.
An old citation resolves through this table.

| Old id | Old decision | Now |
|---|---|---|
| ADR-001 | the contrast gate is context-aware (github vs mkdocs-material) | [MJ-002](MJ-002-score-rendered-surfaces.md) |
| ADR-002 | the renderer triages its own failures | [MJ-006](MJ-006-mmdc-rendering.md) (the triage survives as procedure) |
| ADR-003 | `erDiagram` diagrams are scored against Mermaid's row surfaces | [MJ-002](MJ-002-score-rendered-surfaces.md) |
| ADR-004 | the gates run from the published mermaidjs-lint package | [MJ-001](MJ-001-published-slopstopper-gates.md), [MJ-003](MJ-003-pair-calculator-stays.md) |
| ADR-005 | sequence-diagram contrast stays in a local script | retired: reversed when the package gained sequence contrast ([MJ-001](MJ-001-published-slopstopper-gates.md)) |
| ADR-006 | sequence-diagram contrast moves to the package | [MJ-001](MJ-001-published-slopstopper-gates.md) |
| ADR-007 | a host page is scored by the package's canvas flags | [MJ-002](MJ-002-score-rendered-surfaces.md) (the flags became native configuration) |
| ADR-008 | a design profile is read first; the palettes are the fallback | [MJ-004](MJ-004-design-profile-colours.md), [MJ-006](MJ-006-mmdc-rendering.md) |
| ADR-009 | one source audit uses Slopstopper | [MJ-001](MJ-001-published-slopstopper-gates.md), [MJ-002](MJ-002-score-rendered-surfaces.md), [MJ-003](MJ-003-pair-calculator-stays.md) |
| ADR-010 | profile-driven colours with a compiled OsakaNights fallback | [MJ-004](MJ-004-design-profile-colours.md), [MJ-005](MJ-005-bundled-themes.md) |
| ADR-011 | rendering, the examples gallery and the evals leave the skill | [MJ-006](MJ-006-mmdc-rendering.md), [MJ-007](MJ-007-examples-and-evals-leave.md) |
| ADR-012 | bundled themes resolve by name after every store tier | [MJ-005](MJ-005-bundled-themes.md) |
