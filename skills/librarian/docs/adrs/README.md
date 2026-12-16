# librarian decisions

One file per decision, `LBADR-NNN-slug.md`, with new records in the shape of [TEMPLATE.md](TEMPLATE.md).
Together the records in this folder describe the current design.
Check them before changing the skill or asking the Maintainer to decide again.

An accepted decision is changed only by a new record that supersedes it, with links both ways.
A superseded record moves to `superseded/` and keeps its file name; never apply one.

| Id | Decision | Status |
|---|---|---|
| [LBADR-001](LBADR-001-judge-location-never-content.md) | The skill judges location, never content | Accepted, 2026-07 |
| [LBADR-002](LBADR-002-three-rung-authority-ladder.md) | Compliance resolves through a three-rung authority ladder | Accepted, 2026-07 |
| [LBADR-003](LBADR-003-conventions-file-declares-the-dialect.md) | Docs/CONVENTIONS.md is the declared-dialect surface, and init describes rather than prescribes | Accepted, 2026-07 |
| [LBADR-004](LBADR-004-partial-misplacement-judged-by-charter.md) | Partial misplacement is a first-class finding, judged against written charters | Accepted, 2026-07 |
| [LBADR-005](LBADR-005-apply-is-mechanical-and-loss-free.md) | Apply is mechanical, history-preserving, and loss-free | Accepted, 2026-07 |
| [LBADR-006](LBADR-006-glossary-is-required-and-wired.md) | GLOSSARY.md is required in a template shape, and its currency obligation lives in AGENTS.md wiring | Accepted, 2026-07 |
| [LBADR-007](LBADR-007-flavours-with-graduation-triggers.md) | Flavours are named presets; growth is handled by graduation triggers, not bigger defaults | Accepted, 2026-07 |
| [LBADR-013](LBADR-013-agents-file-is-canonical.md) | AGENTS.md is the canonical agent file, and CLAUDE.md is only `@AGENTS.md` | Accepted, 2026-10-05 |
| [LBADR-015](LBADR-015-coding-standards-is-required.md) | CODING_STANDARDS.md is a required document, distinct from CONTRIBUTING.md | Accepted, 2026-10-05 |
| [LBADR-018](LBADR-018-init-writes-only-missing-core.md) | Init writes the missing core set, never anything else | Accepted, 2026-10-05 |
| [LBADR-020](LBADR-020-coding-standards-carry-seven-tenets.md) | CODING_STANDARDS.md carries seven baseline tenets, each mapped to the repo's own enforcing tool | Accepted, 2026-10-05 |
| [LBADR-029](LBADR-029-the-skill-carries-no-evals.md) | The skill carries no evals | Accepted, 2026-10-24 |
| [LBADR-030](LBADR-030-contributing-carries-size-guideline.md) | CONTRIBUTING.md carries a pull request size guideline with overridable defaults | Accepted, 2026-12-06 |
