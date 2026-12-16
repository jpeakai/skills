---
type: Architecture Decision
schemaVersion: 2
title: "The prose gate is Slopstopper, run unpinned"
description: "Audit runs the published Slopstopper linter with no version pinned"
tags: [gooddocs]
status: accepted
accepted_on: 2026-09
enforced_in:
  - skills/gooddocs/SKILL.md
  - skills/gooddocs/AGENTS.md
---

# GDADR-019: The prose gate is Slopstopper, run unpinned

## Relates to

- [GDADR-017](GDADR-017-plain-text-file-is-an-index.md) (the rules it enforces).
- [GDADR-018](GDADR-018-restructuring-is-part-of-auditing.md) (where its findings go).

## Decision

### The lens

#### Given

Every skill here that checks Markdown runs [`@jpeakai/remark-lint-slopstopper`](https://jpeakai.github.io/remark-lint-slopstopper/).
It checks sentence layout, word budgets, disguised lists, em-dashes and Mermaid diagrams in one command.
Its `--fix` writes only the edits it can verify.

#### We prefer

Running `bunx @jpeakai/remark-lint-slopstopper` with no version in audit step 1b, over a script in this skill or a pinned version.
New prose rules are added to the package, not here.

#### Because

One gate shared by every skill cannot disagree with itself.
An unpinned command takes each fix as it publishes, and never tells an agent to run an old release.

#### Unless

A release breaks the gate.
Then pin the last good version until the package recovers, and record it.

## Consequences

### Pros

- The skill carries no scripts, lockfile or test suite of its own.
- Gate fixes reach this skill without a change here.

### Cons

- Step 1b needs `bunx` and registry access to npmjs.org on first run.
- Two runs on different days can disagree when a release changes a rule.
