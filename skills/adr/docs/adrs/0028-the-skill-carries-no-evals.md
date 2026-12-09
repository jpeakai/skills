---
type: Architecture Decision
title: "The skill carries no evals"
description: "Deterministic script tests replace billed agent eval scenarios"
tags: [adr]
status: accepted
accepted_on: 2026-10-24
provenance: "Maintainer instruction, 2026-10-24, issue #27; reshaped to the lens template on the Maintainer's instruction, 2026-12-09"
enforced_in:
  - skills/adr/scripts/Makefile
---

# ADR-28: The skill carries no evals

## Decision

### The lens

#### Given

The skill shipped `evals/` with one live agent scenario per mode and seed fixtures, and `test_adr_audit.py` pinned those fixtures.
[ADR-26-audit-is-a-script](0026-audit-is-a-script.md) had already moved every check into a deterministic script, so a live eval re-tested the Agent presenting a result the unit tests prove.
The Maintainer ruled the evals unwanted.

#### We prefer

Removing `evals/` and the two tests that audited its fixtures over billed agent scenarios.
Each check keeps its compliant and per-violation tests built in `tmp_path`, so the fixtures carried no coverage of their own.

#### Because

When a script's tests already prove a behaviour, a billed agent run that proves it again adds cost without evidence.

#### Unless

The Agent's way of driving the modes fails in a way the script's tests cannot catch.

## Consequences

### Pros

- `make -C skills/adr/scripts ci` is the skill's only gate, and nothing bills an agent session before a release.

### Cons

- A change to how the Agent drives the modes is checked by reading `SKILL.md`, not by a scenario.
