---
type: Architecture Decision
title: "CONTRIBUTING.md carries a pull request size guideline with overridable defaults"
description: "CONTRIBUTING.md states a pull request size rule with defaults a repo can override"
tags: [librarian]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/librarian/resources/contributing_template.md
---

# ADR-30: CONTRIBUTING.md carries a pull request size guideline with overridable defaults

## Context

The baseline said CONTRIBUTING owns how a change gets accepted, but nothing said how big one change may be.
Agents sized work themselves, so one ticket could grow into a single pull request with thousands of changed lines across dozens of files.

## Decision

`resources/contributing_template.md` gives CONTRIBUTING.md a "Keep each pull request reviewable" section.
It aims for under 1000 changed lines and under 20 changed files per pull request.

Planned work over a limit splits into a parent issue with sub-issues.
They are delivered one pull request at a time, each passing the full gate on its own.
A branch that grows past a limit asks whether to split or continue; the maintainer may continue in one pull request.
The limits are rung-3 defaults (ADR-2): a repo's own numbers or units are compliant, and only a missing rule is a structural finding (ADR-1).

## Consequences

Audit reports a CONTRIBUTING.md without a size section; a created CONTRIBUTING.md stub carries the section with its defaults.
Ticketing tooling can read one declared size rule instead of inventing its own.

## Lens

When agents keep making a judgement the repo never wrote down, give the baseline a default and let the repo's own document override it.
