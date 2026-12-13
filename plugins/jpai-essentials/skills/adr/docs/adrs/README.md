# ADR skill decisions

One file per Decision Record, named `NNNN-slug.md` in the shape of [TEMPLATE.md](TEMPLATE.md).
This folder holds only what is currently true.
A superseded record moves to `superseded/` until the Maintainer compacts the log.
Check these before changing anything in the adr skill or asking the Maintainer to decide again.

Ids continue the librarian's sequence, because the records carried from the librarian keep their numbers.
A new record takes the next number after the highest here or in the librarian's log.
The gaps belong to the librarian's own log, or to records the Maintainer removed.

A Proposed record is NotAccepted: its exact wording is not an approved decision until a human accepts it.

| Explicit name | Decision | Status |
|---|---|---|
| [ADR-8-skill-carries-its-record-template](0008-skill-carries-its-record-template.md) | The preferred ADR format is a template the skill carries, not just a layout | Accepted, 2026-08-25 |
| [ADR-16-template-is-metadata-lens-consequences](0016-template-is-metadata-lens-consequences.md) | The ADR template is metadata, the decision lens, and consequences | Accepted, 2026-10-05 |
| [ADR-17-every-layout-carries-its-template](0017-every-layout-carries-its-template.md) | Every ADR layout carries the lens, and every ADR surface the skill creates carries its template | Accepted, 2026-10-05 |
| [ADR-27-define-an-accepted-argument](0027-define-an-accepted-argument.md) | An accepted record's argument is everything supersession may not touch | Accepted, 2026-10-24 |
| [ADR-28-the-skill-carries-no-evals](0028-the-skill-carries-no-evals.md) | The skill carries no evals | Accepted, 2026-10-24 |
| [ADR-31-agents-guarded-maintainer-curates](0031-agents-guarded-maintainer-curates.md) | Immutability binds Agents, and the Maintainer curates the decision set | Accepted, 2026-12-12 |
| [ADR-32-validate-severity-for-human-review](0032-validate-severity-for-human-review.md) | ADR Validate fails only on broken structure, and reports what needs a human as a warning | Accepted, 2026-12-12 |
| [ADR-33-supersession-is-whole-and-collected](0033-supersession-is-whole-and-collected.md) | Supersession is whole, superseded records move aside, and the Maintainer compacts | Accepted, 2026-12-11 |
| [ADR-34-explicit-names-and-glossary-review](0034-explicit-names-and-glossary-review.md) | Records are named explicitly, and a Proposed record reviews itself against the glossary | Accepted, 2026-12-11 |
| [ADR-35-validate-audit-coherence-three-modes](0035-validate-audit-coherence-three-modes.md) | ADR Validate checks structure, ADR Audit checks application, and ADR Coherence checks Tension | Accepted, 2026-12-12 |
| [ADR-36-records-declare-a-schema-version](0036-records-declare-a-schema-version.md) | Records and templates declare a schema version, and every schema change is a major version | Accepted, 2026-12-12 |
| [ADR-37-single-file-logs-partition-superseded](0037-single-file-logs-partition-superseded.md) | A single-file log keeps superseded records in a sibling `-superseded.md` file | Accepted, 2026-12-14 |
