---
type: Architecture Decision
schemaVersion: 2
title: evals are deferred; the deterministic gate ships first
description: The free deterministic checks come before billed evaluation runs
tags: [testing]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/scripts/Makefile
---

# RD-006: evals are deferred; the deterministic gate ships first

## Relates to

- [RD-007](RD-007-generator-and-ui-build.md) (browser behaviour the Python suite cannot see).

## Decision

### The lens

#### Given

This records deferred work.
A golden or eval harness would have doubled the initial scope.

#### We prefer

The free deterministic gate only (`make ci`, at least 90% coverage).
Eval goldens (render a fixture doc headlessly, assert blocks render) are the first follow-up.
Over building the eval harness up front.

#### Because

The deterministic gate is free, and the eval harness would have doubled the scope.

#### Unless

The first regression slips past `ci`, likely a page behaviour Python tests cannot see; that is the trigger to build the eval suite.
Do not wait for a second.

## Consequences

### Pros

- The skill shipped at its intended scope.

### Cons

- Browser behaviour is not covered by `make ci`, so a browser smoke test of both output modes follows any page change.
