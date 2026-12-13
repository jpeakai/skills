# librarian decisions

One file per decision, `NNNN-slug.md`, with new records in the shape of [TEMPLATE.md](TEMPLATE.md).
Together the records in this folder describe the current design.
Check them before changing the skill or asking the Maintainer to decide again.

An accepted decision is changed only by a new record that supersedes it, with links both ways.
A superseded record moves to `superseded/` and keeps its file name; never apply one.

| Id | Decision | Status |
|---|---|---|
| [ADR-1](0001-judge-location-never-content.md) | The skill judges location, never content | Accepted, 2026-07 |
| [ADR-2](0002-three-rung-authority-ladder.md) | Compliance resolves through a three-rung authority ladder | Accepted, 2026-07 |
| [ADR-3](0003-conventions-file-declares-the-dialect.md) | Docs/CONVENTIONS.md is the declared-dialect surface, and init describes rather than prescribes | Accepted, 2026-07 |
| [ADR-4](0004-partial-misplacement-judged-by-charter.md) | Partial misplacement is a first-class finding, judged against written charters | Accepted, 2026-07 |
| [ADR-5](0005-apply-is-mechanical-and-loss-free.md) | Apply is mechanical, history-preserving, and loss-free | Accepted, 2026-07 |
| [ADR-6](0006-glossary-is-required-and-wired.md) | GLOSSARY.md is required, and its currency obligation lives in CLAUDE.md wiring | Accepted, 2026-07 |
| [ADR-7](0007-flavours-with-graduation-triggers.md) | Flavours are named presets; growth is handled by graduation triggers, not bigger defaults | Accepted, 2026-07 |
| [ADR-8](superseded/0008-preferred-adr-format-is-a-template.md) | The preferred ADR format is a template the skill carries, not just a layout | Superseded by ADR-24 |
| [ADR-9](0009-generated-siblings-are-byte-reversible.md) | Machine-readable siblings are generated artifacts, and the index is byte-reversible | Accepted, 2026-08-30 |
| [ADR-10](0010-conventions-are-invocable-by-name.md) | A convention is invocable by name, or it is only advice | Accepted, 2026-08-30 |
| [ADR-11](superseded/0011-convention-ships-its-artifacts.md) | The convention ships its artifacts, and the skill goes mixed-language to run them | Superseded by ADR-24 |
| [ADR-12](superseded/0012-okf-yaml-bundle-ships-viewer.md) | The okf-yaml bundle always ships a viewer, and it is self-contained | Superseded by ADR-24 |
| [ADR-13](0013-agents-file-is-canonical.md) | AGENTS.md is the canonical agent file, and CLAUDE.md is only `@AGENTS.md` | Accepted, 2026-10-05 |
| [ADR-14](0014-glossary-shape-is-a-template.md) | GLOSSARY.md has a preferred shape, carried as a template | Accepted, 2026-10-05 |
| [ADR-15](0015-coding-standards-is-required.md) | CODING_STANDARDS.md is a required document, distinct from CONTRIBUTING.md | Accepted, 2026-10-05 |
| [ADR-16](superseded/0016-adr-template-metadata-lens-consequences.md) | The ADR template is metadata, the decision lens, and consequences | Superseded by ADR-24 |
| [ADR-17](superseded/0017-every-layout-carries-its-template.md) | Every ADR layout carries the lens, and every ADR surface the skill creates carries its template | Superseded by ADR-24 |
| [ADR-18](0018-init-writes-only-missing-core.md) | Init writes the missing core set, never anything else | Accepted, 2026-10-05 |
| [ADR-19](superseded/0019-permutation-axes-have-eval-cases.md) | Every permutation axis value has an eval case, and the axis map lives with the evals | Superseded by ADR-29 |
| [ADR-20](0020-coding-standards-carry-six-tenets.md) | CODING_STANDARDS.md always carries six baseline tenets, mapped to each stack's enforcing tool | Accepted, 2026-10-05 |
| [ADR-21](0021-no-tool-mapping-for-tenets.md) | The skill ships no tool mapping for the coding tenets | Accepted, 2026-10-05 |
| [ADR-22](0022-complexity-is-capped-where-possible.md) | Complexity is capped wherever the stack has a tool for it | Accepted, 2026-10-05 |
| [ADR-23](superseded/0023-one-sentence-per-generated-line.md) | Generated record prose puts one sentence on each line | Superseded by ADR-24 |
| [ADR-24](0024-adr-internals-move-to-adr-skill.md) | The ADR surface's internals move to the `adr` skill, and the librarian keeps presence and a pointer | Accepted, 2026-10-24 |
| [ADR-29](0029-the-skill-carries-no-evals.md) | The skill carries no evals | Accepted, 2026-10-24 |
| [ADR-30](0030-contributing-carries-size-guideline.md) | CONTRIBUTING.md carries a pull request size guideline with overridable defaults | Accepted, 2026-12-06 |
