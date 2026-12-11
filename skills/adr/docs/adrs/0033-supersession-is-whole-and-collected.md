---
type: Architecture Decision
schemaVersion: 1
title: "Supersession is whole, superseded records move aside, and the Maintainer compacts"
description: "No partial supersession; superseded records move to superseded/; ADR Compaction is Maintainer-driven"
tags: [adr]
status: accepted
accepted_on: 2026-12-11
provenance: "Maintainer instruction in the review of PR #135, 2026-12-09; awaiting the Maintainer's acceptance"
enforced_in:
  - skills/adr/scripts/adr_validate.py
  - skills/adr/SKILL.md
  - skills/adr/resources/adr_template.md
---

# ADR-33: Supersession is whole, superseded records move aside, and the Maintainer compacts

## Decision

### The lens

#### Given

A partially superseded Decision Record leaves a reader to work out which clauses still hold, which confuses what is currently true.
Superseded records left beside current ones make the folder a history instead of a statement of the decision set.
The Maintainer wants the folder to be the minimal set of what is true.

#### We prefer

Whole supersession and a garbage-collection folder over partial supersession and records kept in place:

- A successor that changes part of a record restates every surviving part and supersedes the whole record.
- A superseded record moves from `<surface>/` to `<surface>/superseded/`, so `<surface>/*` holds only what is currently true.
- ADR Compaction is Maintainer-driven: the Maintainer occasionally purges `superseded/`, and may renumber or renamespace the log.
- An Agent compacts only on the Maintainer's explicit instruction, and keeps relations and the index consistent.

#### Because

One reading of the folder should give the current decisions, with no clause-level bookkeeping.
Keeping superseded records until ADR Compaction preserves relation targets and history while they are still useful.

#### Unless

A repo needs the full history in place, for example for an external audit trail that git history cannot serve.

## Consequences

### Pros

- Reading `<surface>/*` gives the whole current decision set.
- The audit can check placement: a superseded record outside `superseded/`, or a current one inside it, is an error.

### Cons

- A successor restates surviving text, so records are longer than a clause-level edit.
- A purge or renumber shows as curation findings until the Maintainer confirms it.
