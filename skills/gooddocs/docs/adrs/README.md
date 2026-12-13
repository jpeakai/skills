# gooddocs decisions

One file per decision, `NNNN-slug.md`, with new records in the shape of [TEMPLATE.md](TEMPLATE.md).
Together the records in this folder describe the current design.
Check them before changing the skill or asking the Maintainer to decide again.

An accepted decision is changed only by a new record that supersedes it, with links both ways.
A superseded record moves to `superseded/` and keeps its file name; never apply one.

| Id | Decision | Status |
|---|---|---|
| [ADR-1](0001-audit-is-the-default-mode.md) | Audit is the default mode | Accepted |
| [ADR-2](0002-voice-is-opt-in-and-layered.md) | Voice is opt-in and layered, not a fork | Accepted |
| [ADR-3](0003-claims-are-verified-against-code.md) | Claims are verified by subagents reading code, never by trusting docs | Accepted |
| [ADR-4](0004-survey-principles-in-one-resource.md) | Survey-derived principles live in one lazy resource | Accepted |
| [ADR-5](0005-restructure-never-touches-claims.md) | Restructure is a distinct mode that never touches claims | Accepted |
| [ADR-6](0006-dual-density-visuals-are-delegated.md) | Visuals are curated dual-density; authoring delegates to mermaidjs-diagrams | Accepted |
| [ADR-7](0007-audience-ladder-is-top-level-axis.md) | The audience ladder is the top-level axis; Diátaxis is within-rung; purity softened | Accepted, 2026-06 |
| [ADR-8](0008-audits-are-adversarial-and-executed.md) | Audits are adversarial and execution-first | Accepted, 2026-06 |
| [ADR-9](0009-code-is-authoritative-audit-continuously.md) | Code is authoritative; drift is continuous, so is the audit | Accepted, 2026-06 |
| [ADR-10](0010-in-code-docs-are-documentation.md) | Documentation includes in-code docs; the audit ports to a workflow | Accepted, 2026-06 |
| [ADR-11](0011-slop-is-a-curated-catalog.md) | Slop is a curated, maintainer-grown catalog; pruning it is the one sanctioned deletion | Accepted, 2026-06 |
| [ADR-12](0012-capture-the-why-in-context.md) | THE WHY is captured in-context as a decision lens; why-gaps are flag-only | Accepted, 2026-06 |
| [ADR-13](0013-em-dashes-are-slop.md) | Em-dashes are slop, never a voice signature | Accepted, 2026-06 |
| [ADR-14](0014-gravitas-adjectives-are-slop.md) | Gravitas adjectives are slop; state the consequence instead | Accepted, 2026-07 |
| [ADR-15](0015-global-audience-prose-style-resource.md) | Global-audience prose style is its own lazy resource; detection stays tooling-agnostic | Accepted, 2026-07 |
| [ADR-16](0016-jargon-acronyms-are-slop.md) | Jargon acronyms are slop; "BLUF" is banned in favour of plain words | Accepted, 2026-07 |
| [ADR-17](0017-plain-text-file-is-an-index.md) | The plain-text file is an index too; sentence-per-line, no mid-sentence wraps, no semicolon lists | Accepted, 2026-08 |
| [ADR-18](0018-restructuring-is-part-of-auditing.md) | Restructuring is part of auditing; disguised lists are a growing rule family | Accepted, 2026-08 |
| [ADR-19](0019-prose-gate-is-external-package.md) | The prose gate is an external package, not a bundled script | Accepted, 2026-09 |
