---
type: Architecture Decision
schemaVersion: 2
title: seven enterprise brands ship as grouped examples that test how far a seed can state a brand
description: Unofficial likenesses of public enterprise brands live under examples/enterprises and are named by path
tags: [examples]
status: proposed
accepted_on:
enforced_in:
  - skills/design-profiles/resources/examples/enterprises/
  - skills/design-profiles/scripts/profiles.ts
  - skills/design-profiles/scripts/seed_css.test.ts
---

# DT-028: seven enterprise brands ship as grouped examples that test how far a seed can state a brand

## Relates to

- Adds to the brands in [DT-019](DT-019-exact-brands-test-defaults.md) and [DT-021](DT-021-gandalf-example-retired.md); both still hold for their own brands.
- [DT-005](DT-005-seed-overrides-any-value.md) (a seed may state any value).
- [DT-008](DT-008-defaults-maximise-contrast.md) (a stated miss is reported, never failed).

## Decision

### The lens

#### Given

The five shipped examples cover two brands the maintainer uses and three that state little.
None tests a seed that states a large public design system: neutrals, links, hover fills and ten chart colours in both modes.
Public enterprise sites publish those values in their stylesheets.

#### We prefer

Seven seeds under `resources/examples/enterprises/`: anthropic, aws, azure, databricks, google, openai and snowflake.

- Each is an unofficial likeness: its values come from the brand's public stylesheets or guidelines, and its header says so.
- `init --example` names them by path, such as `enterprises/databricks`, so the group never collides with a shipped brand.
- They hold to no contrast miss at all, stated misses included.
- They stay out of the prebuilt themes that richdocs and mermaidjs-diagrams ship.

Over a flat list of twelve examples, or keeping the seeds only in a private store.

#### Because

Seven unlike design systems exercise stated values across a wide range, from a monochrome interface to a four-colour one.
A path says what kind of example a seed is without another table.
Naming real companies is a deliberate exception to keeping examples generic, because the test is fidelity to a brand a reader can recognise.

#### Unless

A company objects to its likeness, or the seeds drift far enough from the live brands that they stop testing fidelity.

## Consequences

### Pros

- Regressions in stated values show up on recognisable brands.
- A reader can start from a familiar look.

### Cons

- The likenesses age as the brands change, and nothing refreshes them.
- Restricted fonts are replaced by public ones, so typography is approximate.
