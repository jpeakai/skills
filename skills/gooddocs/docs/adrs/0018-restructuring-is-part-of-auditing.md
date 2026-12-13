---
type: Architecture Decision
schemaVersion: 2
title: "Restructuring is part of auditing; disguised lists are a growing rule family"
description: "Every audit diagnoses structure and applies mechanical shape fixes"
tags: [gooddocs]
status: accepted
accepted_on: 2026-08
enforced_in:
  - skills/gooddocs/SKILL.md
  - skills/gooddocs/resources/structure.md
---

# ADR-18: Restructuring is part of auditing; disguised lists are a growing rule family

## Decision

### The lens

#### Given

The maintainer kept meeting the same failure during audits.
Structural findings (hidden lists, wrapped sentences) were reported, but their remediation waited for a separate restructure invocation that rarely came.
Meanwhile each new hidden-list variant surfaced as a one-off manual fix.
The variants were an interpunct run, an inline lettered enumeration, a comma-joined labelled run, and stacked link runs needing nesting.

#### We prefer

Running the structure-smell diagnosis with every audit (step 1c), over leaving it to a separate restructure invocation.
Prose-gate findings fold into it as `category: structure`.
Mechanical shape fixes are applied in the same pass under restructure discipline (claims verbatim).
Each new disguised-list variant becomes a deterministic PG rule (PG006-PG009 so far), over a remembered judgment call.

#### Because

When the maintainer corrects the same shape failure twice, encode it as a deterministic gate rule in the same change.
Audit can both detect and (mechanically) repair shape.

#### Unless

The work is a whole-doc reshape, which stays a standalone restructure invocation, flagged from audit with a proposed outline.

## Consequences

### Pros

- The PG family grows one small named check per failure mode.
- Template bodies inside markdown-tagged fences are audited recursively so templates meet the same bar.

### Cons

- An audit is never "clean" while known structure smells stand.
