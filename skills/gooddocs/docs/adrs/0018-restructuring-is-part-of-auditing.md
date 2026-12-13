---
type: Architecture Decision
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

## Context

The maintainer kept meeting the same failure during audits.
Structural findings (hidden lists, wrapped sentences) were reported, but their remediation waited for a separate restructure invocation that rarely came.
Meanwhile each new hidden-list variant (interpunct run, inline lettered enumeration, comma-joined labelled run, stacked link runs needing nesting) surfaced as a one-off manual fix.

## Decision

Audit gains step 1c: the structure-smell diagnosis runs with every audit.
Prose-gate findings fold into it as `category: structure`, and mechanical shape fixes are applied in the same pass under restructure discipline (claims verbatim).
Whole-doc reshapes stay a standalone restructure invocation, flagged from audit with a proposed outline.
Each new disguised-list variant becomes a deterministic PG rule (PG006-PG009 so far) rather than a remembered judgment call.

## Consequences

An audit is never "clean" while known structure smells stand.
The PG family grows one small named check per failure mode.
Template bodies inside markdown-tagged fences are audited recursively so templates meet the same bar.

## Lens

When the maintainer corrects the same shape failure twice, encode it as a deterministic gate rule in the same change.
Let audit both detect and (mechanically) repair shape, reserving standalone restructure for outline-scale work.
