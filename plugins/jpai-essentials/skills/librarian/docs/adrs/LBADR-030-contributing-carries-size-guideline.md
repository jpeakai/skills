---
type: Architecture Decision
schemaVersion: 2
title: "CONTRIBUTING.md carries a pull request size guideline with overridable defaults"
description: "CONTRIBUTING.md states a pull request size rule with defaults a repo can override"
tags: [librarian]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/librarian/resources/contributing_template.md
---

# LBADR-030: CONTRIBUTING.md carries a pull request size guideline with overridable defaults

## Decision

### The lens

#### Given

The baseline said CONTRIBUTING owns how a change gets accepted, but nothing said how big one change may be.
Agents sized work themselves, so one ticket could grow into a single pull request with thousands of changed lines across dozens of files.

#### We prefer

A "Keep each pull request reviewable" section in CONTRIBUTING.md, over leaving agents to size work themselves.
`resources/contributing_template.md` supplies it.
It aims for under 1000 changed lines and under 20 changed files per pull request as a default.

Repo specific CONTRIBUTING.md may change their taste preference over time.
We delegate to the latest repo specific convention in CONTRIBUTING.md as the policy to follow.

Planned work over a limit splits into a parent issue with sub-issues.
They are delivered one pull request at a time, each passing the full gate on its own.
A branch that grows past a limit asks whether to split or continue.
The maintainer may continue in one pull request.

#### Because

When agents keep making a judgement the repo never wrote down, give the baseline a default and let the repo's own document override it.

#### Unless

We learn of better methods and metrics to constrain what it means to "be reviewable" at scale.
The repo states its own numbers or units, which are compliant because the limits are rung-3 defaults (LBADR-002).
Only a missing rule is a structural finding (LBADR-001).

## Consequences

### Pros

- A created CONTRIBUTING.md stub carries the section with its defaults.
- Ticketing tooling can read one declared size rule instead of inventing its own.

### Cons

- Audit reports a CONTRIBUTING.md without a size section.
