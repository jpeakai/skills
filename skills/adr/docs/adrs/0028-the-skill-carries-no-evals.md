---
type: Architecture Decision
title: "the skill carries no evals"
description: "the skill carries no evals"
tags: [adr]
status: "accepted, partially supersedes ADR-26 (its eval fixture pinning)"
accepted_on: 2026-10-24
provenance: "2026-10-24, user instruction, issue #27"
---

# ADR-28: the skill carries no evals

- **Status:** Accepted (2026-10-24, user instruction, issue #27); partially supersedes ADR-26 (its eval fixture pinning).

## Context

The skill shipped `evals/` with one live agent scenario per mode and seed fixtures, and `test_adr_audit.py` pinned those fixtures.
ADR-26 already moved every check into a deterministic script, so a live eval re-tested the agent presenting a result the unit tests prove.
The maintainer ruled the evals unwanted.

## Decision

`evals/` is removed, along with the two tests that audited its fixtures.
Each check keeps its compliant and per-violation tests built in `tmp_path`, so the fixtures carried no coverage of their own.

## Consequences

`make -C skills/adr/scripts ci` is the skill's only gate, and nothing bills an agent session before a release.
A change to how the agent drives the modes is checked by reading SKILL.md, not by a scenario.

## Lens

When a script's tests already prove a behaviour, do not add a billed agent run to prove it again.
