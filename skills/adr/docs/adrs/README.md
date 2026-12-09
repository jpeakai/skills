# ADR skill decisions

One file per Decision Record, named `NNNN-slug.md` in the shape of [TEMPLATE.md](TEMPLATE.md).
This folder holds only what is currently true.
A superseded record moves to `superseded/` until the Maintainer compacts the log.
Check these before changing anything in the adr skill or asking the Maintainer to decide again.

Ids continue the librarian's sequence, because the records carried from the librarian keep their numbers.
A new record takes the next number after the highest here or in the librarian's log.
The gaps belong to the librarian's own log.

A Proposed record is NotAccepted: its exact wording is not an approved decision until a human accepts it.

| Explicit name | Decision | Status |
|---|---|---|
| [ADR-8-skill-carries-its-record-template](0008-skill-carries-its-record-template.md) | The preferred ADR format is a template the skill carries, not just a layout | Accepted, 2026-08-25 |
| [ADR-11-vendor-generator-with-golden-fixture](0011-vendor-generator-with-golden-fixture.md) | The convention ships its artifacts, and the skill goes mixed-language to run them | Accepted, 2026-08-30 |
| [ADR-12-bundle-always-ships-a-viewer](0012-bundle-always-ships-a-viewer.md) | The okf-yaml bundle always ships a viewer, and it is self-contained | Accepted, 2026-09-01 |
| [ADR-16-template-is-metadata-lens-consequences](0016-template-is-metadata-lens-consequences.md) | The ADR template is metadata, the decision lens, and consequences | Accepted, 2026-10-05 |
| [ADR-17-every-layout-carries-its-template](0017-every-layout-carries-its-template.md) | Every ADR layout carries the lens, and every ADR surface the skill creates carries its template | Accepted, 2026-10-05 |
| [ADR-23-one-sentence-per-line](0023-one-sentence-per-line.md) | Generated record prose puts one sentence on each line | Accepted, 2026-10-17 |
| [ADR-25-decision-records-are-their-own-skill](0025-decision-records-are-their-own-skill.md) | Decision Records are their own skill | Accepted, 2026-10-24 |
| [ADR-26-audit-is-a-script](0026-audit-is-a-script.md) | The audit is a script with an exit code, not a reading the Agent performs | Accepted, 2026-10-24 |
| [ADR-27-define-an-accepted-argument](0027-define-an-accepted-argument.md) | An accepted record's argument is everything supersession may not touch | Accepted, 2026-10-24 |
| [ADR-28-the-skill-carries-no-evals](0028-the-skill-carries-no-evals.md) | The skill carries no evals | Accepted, 2026-10-24 |
| [ADR-31-agents-guarded-maintainer-curates](0031-agents-guarded-maintainer-curates.md) | Immutability binds Agents, and the Maintainer curates the decision set | Proposed, NotAccepted |
| [ADR-32-selfcheck-severity-for-human-review](0032-selfcheck-severity-for-human-review.md) | Selfcheck fails only on broken structure, and reports what needs a human as a warning | Proposed, NotAccepted; supersedes ADR-26 on acceptance |
| [ADR-33-supersession-is-whole-and-collected](0033-supersession-is-whole-and-collected.md) | Supersession is whole, superseded records move aside, and the Maintainer compacts | Proposed, NotAccepted |
| [ADR-34-explicit-names-and-glossary-review](0034-explicit-names-and-glossary-review.md) | Records are named explicitly, and a Proposed record reviews itself against the glossary | Proposed, NotAccepted |
| [ADR-35-selfcheck-structure-audit-value-system](0035-selfcheck-structure-audit-value-system.md) | Selfcheck checks structure, and audit applies the compliance theory to the Value System | Proposed, NotAccepted |
