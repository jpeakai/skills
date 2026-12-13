---
type: Architecture Decision
schemaVersion: 2
title: design-profiles is the only producer, writing one shared store that every consumer reads
description: One skill derives every profile and consumers only read its store
tags: [architecture]
status: accepted
accepted_on: 2026-12-02
enforced_in:
  - skills/design-profiles/scripts/profile_resolver.ts
  - skills/design-profiles/SKILL.md
---

# DT-001: design-profiles is the only producer, writing one shared store that every consumer reads

## Relates to

- [DT-002](DT-002-seed-css-to-theme-css.md) (what a profile is).

## Decision

### The lens

#### Given

richdocs and mermaidjs-diagrams both draw with brand colour, type and layout, and one brand must look the same in both.
Each consumer also has to work when no profile exists.

#### We prefer

design-profiles as the only skill that derives a profile.
Consumers read its output and never derive colour themselves.
Profiles live in one store, looked up in order, the first match winning:

```text
1  <project>/.design-profiles/<name>/          shared, project-local
2  ~/.design-profiles/<name>/                  shared, user-global
3  <project>/.{codex,claude}/skills/<skill>/resources/profile/<name>/
4  ~/.{codex,claude}/skills/<skill>/resources/profile/<name>/
5  <skill>'s own compiled fallback             always terminates
```

A profile is recognised by its `theme.css`.
`.design-profiles/.default-profile` names a default and resolves through the same order.
A name that resolves nowhere fails loudly.
Each consumer ships a compiled OsakaNights `theme.css` as its fallback, built by design-profiles, never authored by hand.
Over curation inside each consumer, or a store per consumer.

#### Because

One producer means one set of rules and one place to fix a colour; one store means one profile satisfies every consumer.
A compiled fallback keeps every consumer self-contained without a second, hand-kept palette.

#### Unless

A consumer needs a value no profile can carry.

## Consequences

### Pros

- A brand is authored once and looks the same everywhere.

### Cons

- Each consumer carries a small reader for `theme.css` and the lookup order.
