# ADR skill decisions

One file per decision, `NNNN-slug.md`, with front matter in the shape of [TEMPLATE.md](TEMPLATE.md).
Check these before changing anything in the adr skill or asking the Maintainer to decide again.
Each record keeps the id and wording it had in the skill's agent file; moving them here changed form only.
Aligning their bodies to the template's lens headings is tracked separately (issue #134).

Ids continue the librarian's sequence, because the records carried from the librarian keep their numbers.
A new record takes the next number after the highest here or in the librarian's log, so no two records share an id.
The gaps belong to the librarian's own log.

| Id | Decision | Status |
|---|---|---|
| [ADR-8](0008-the-preferred-adr-format-is-a.md) | the preferred ADR format is a template the skill carries, not just a layout | Accepted, 2026-08-25; carried from librarian |
| [ADR-11](0011-the-convention-ships-its-artifacts-and.md) | the convention ships its artifacts, and the skill goes mixed-language to run them | Accepted, 2026-08-30; carried from librarian |
| [ADR-12](0012-the-okf-yaml-bundle-always-ships.md) | the okf-yaml bundle always ships a viewer, and it is self-contained | Accepted, 2026-09-01; carried from librarian |
| [ADR-16](0016-the-adr-template-is-metadata-the.md) | the ADR template is metadata, the decision lens, and consequences | Accepted, 2026-10-05; carried from librarian |
| [ADR-17](0017-every-adr-layout-carries-the-lens.md) | every ADR layout carries the lens, and every ADR surface the skill creates carries its template | Accepted, 2026-10-05; carried from librarian |
| [ADR-23](0023-generated-record-prose-puts-one-sentence.md) | generated record prose puts one sentence on each line | Accepted, 2026-10-17; carried from librarian |
| [ADR-25](0025-decision-records-are-their-own-skill.md) | decision records are their own skill | Accepted, 2026-10-24 |
| [ADR-26](0026-the-audit-is-a-script-with.md) | the audit is a script with an exit code, not a reading the agent performs | Accepted, 2026-10-24; superseded in part by ADR-28 |
| [ADR-27](0027-an-accepted-record-s-argument-is.md) | an accepted record's argument is everything supersession may not touch | Accepted, 2026-10-24 |
| [ADR-28](0028-the-skill-carries-no-evals.md) | the skill carries no evals | Accepted, 2026-10-24 |
| [ADR-31](0031-immutability-binds-agents-and-the-maintainer.md) | immutability binds Agents, and the Maintainer curates the decision set | Proposed, 2026-12-09 |
