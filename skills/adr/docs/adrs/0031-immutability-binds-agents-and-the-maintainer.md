---
type: Architecture Decision
title: "immutability binds Agents, and the Maintainer curates the decision set"
description: "immutability binds Agents, and the Maintainer curates the decision set"
tags: [adr]
status: "proposed"
accepted_on:
provenance: "2026-12-09, issue #113"
---

# ADR-31: immutability binds Agents, and the Maintainer curates the decision set

- **Status:** Proposed (2026-12-09, issue #113); awaiting the Maintainer's acceptance.

## Relates to

- extends ADR-27 (what counts as an accepted record's argument); once accepted, partially supersedes ADR-26 (its fixed severity list); supersedes nothing while Proposed.

## Context

Immutability exists to stop an Agent eroding a requirement by rewriting a decision on its own initiative.
The glossary used to hold the rule that scopes it, and now points here for who may change a record and how.
A first attempt at this change wrote its own record as Accepted and marked earlier records superseded by it, copying a pattern from this log over the rule in SKILL.md.

## Decision

An Agent never rewrites an accepted argument on its own initiative; it proposes a later record that supersedes it.
The Maintainer may amend, merge or remove records to keep the decision set concise, and an Agent applies such a change only on the Maintainer's explicit instruction and approval.
An Agent writes every new record as Proposed, and a Proposed record marks nothing superseded.
SKILL.md, the template and the root agent file state the rule.
The audit reports a changed or removed accepted record, and a numbering gap, as 🟡 with a remedy asking the Maintainer to confirm the curation.

## Consequences

Curation no longer fails the audit's exit code, and no remedy says to restore a removed record.
This contradicts the fixed severity list in ADR-26's Decision, so on acceptance this record partially supersedes ADR-26.
ADR-26 stays unmarked while this record is Proposed.
The audit does not yet read decision logs inside a skill's agent file, so a Proposed record here is not reported by it.

## Lens

A request to make a change is not approval of a record's wording.
When a stated rule and a pattern in existing records disagree, follow the rule.
