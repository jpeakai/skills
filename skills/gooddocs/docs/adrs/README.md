# gooddocs decisions

One file per decision, `GDADR-NNN-slug.md`, with new records in the shape of [TEMPLATE.md](TEMPLATE.md).
Together the records in this folder describe the current design.
Check them before changing the skill or asking the Maintainer to decide again.

An accepted decision is changed only by a new record that supersedes it, with links both ways.
A superseded record moves to `superseded/` and keeps its file name; never apply one.

| Id | Decision | Status |
|---|---|---|
| [GDADR-001](GDADR-001-audit-is-the-default-mode.md) | Audit is the default mode | Accepted |
| [GDADR-002](GDADR-002-voice-is-opt-in-and-layered.md) | Voice is opt-in and layered, not a fork | Accepted |
| [GDADR-003](GDADR-003-claims-are-verified-against-code.md) | Claims are verified by subagents reading code, never by trusting docs | Accepted |
| [GDADR-004](GDADR-004-survey-principles-in-one-resource.md) | Survey-derived principles live in one lazy resource | Accepted |
| [GDADR-005](GDADR-005-restructure-never-touches-claims.md) | Restructure is a distinct mode that never touches claims | Accepted |
| [GDADR-006](GDADR-006-dual-density-visuals-are-delegated.md) | Visuals are curated dual-density; authoring delegates to mermaidjs-diagrams | Accepted |
| [GDADR-007](GDADR-007-audience-ladder-is-top-level-axis.md) | The audience ladder is the top-level axis; Diátaxis is within-rung; purity softened | Accepted, 2026-06 |
| [GDADR-008](GDADR-008-audits-are-adversarial-and-executed.md) | Audits are adversarial and execution-first | Accepted, 2026-06 |
| [GDADR-009](GDADR-009-code-is-authoritative-audit-continuously.md) | Code is authoritative; drift is continuous, so is the audit | Accepted, 2026-06 |
| [GDADR-010](GDADR-010-in-code-docs-are-documentation.md) | Documentation includes in-code docs | Accepted, 2026-06 |
| [GDADR-011](GDADR-011-slop-is-a-curated-catalog.md) | Slop is a curated, maintainer-grown catalog; pruning it is the one sanctioned deletion | Accepted, 2026-06 |
| [GDADR-012](GDADR-012-capture-the-why-in-context.md) | THE WHY is captured in-context as a decision lens; why-gaps are flag-only | Accepted, 2026-06 |
| [GDADR-013](GDADR-013-em-dashes-are-slop.md) | Em-dashes are slop, never a voice signature | Accepted, 2026-06 |
| [GDADR-014](GDADR-014-gravitas-adjectives-are-slop.md) | Gravitas adjectives are slop; state the consequence instead | Accepted, 2026-07 |
| [GDADR-015](GDADR-015-global-audience-prose-style-resource.md) | Global-audience prose style is its own lazy resource; detection stays tooling-agnostic | Accepted, 2026-07 |
| [GDADR-016](GDADR-016-jargon-acronyms-are-slop.md) | Jargon acronyms are slop; "BLUF" is banned in favour of plain words | Accepted, 2026-07 |
| [GDADR-017](GDADR-017-plain-text-file-is-an-index.md) | The plain-text file is an index too; sentence-per-line, no mid-sentence wraps, no semicolon lists | Accepted, 2026-08 |
| [GDADR-018](GDADR-018-restructuring-is-part-of-auditing.md) | Restructuring is part of auditing; disguised lists are a growing rule family | Accepted, 2026-08 |
| [GDADR-019](GDADR-019-prose-gate-is-unpinned-slopstopper.md) | The prose gate is Slopstopper, run unpinned | Accepted, 2026-09 |
