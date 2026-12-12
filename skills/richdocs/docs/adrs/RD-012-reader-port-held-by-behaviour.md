---
type: Architecture Decision
schemaVersion: 2
title: the Python profile reader is a port, held to the canonical reader by behaviour tests
description: Tests compare the Python reader's answers with the canonical reader's
tags: [theming, testing]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/scripts/profile_resolver.py
---

# RD-012: the Python profile reader is a port, held to the canonical reader by behaviour tests

## Relates to

- [RD-003](RD-003-self-contained-vendoring.md) (never import another skill's code).
- [RD-011](RD-011-theme-resolution-order.md) (the lookup it implements).
- Applies design-profiles DT-001 and DT-020.

## Decision

### The lens

#### Given

design-profiles' canonical resolver and theme.css reader are TypeScript (DT-020); the richdocs generator is stdlib Python.
richdocs never imports another skill's code (RD-003).

#### We prefer

A self-contained Python port, `profile_resolver.py`: the five-tier lookup, `.default-profile`, and a reader returning theme.css custom properties per mode with `var()` resolved, computing nothing.
Repository tests compare its answers with the canonical reader on the same theme.css files and fixture stores.
Over a byte-identical copy, or a Python subprocess in profile generation.

#### Because

Compare behaviour across runtimes; require byte identity only for readers in the same language kept as literal copies.

#### Unless

The reader is implemented in the same language as the canonical one and kept as a literal copy.

## Consequences

### Pros

- Profile generation needs no Python; rendering keeps its Python entry point.

### Cons

- Agreement rests on cross-language tests (`tests/test_design_profile_copies.py`) rather than identity.
