---
type: Architecture Decision
schemaVersion: 2
title: "a profile is two files: seed.css in, theme.css out"
description: An authored seed.css builds one theme.css, with nothing written between them
tags: [architecture, format]
status: accepted
accepted_on: 2026-12-02
enforced_in:
  - skills/design-profiles/scripts/seed_css.ts
  - skills/design-profiles/scripts/profiles.ts
---

# DT-002: a profile is two files: seed.css in, theme.css out

## Relates to

- [DT-003](DT-003-seed-css-format.md) (the seed.css format).
- [DT-006](DT-006-preset-string-seed.md) (the preset seed).
- [DT-007](DT-007-shadcn-superset-one-vocabulary.md) (theme.css as a shadcn superset).

## Decision

### The lens

#### Given

A design profile is presentation:

- colours
- type
- radius and layout
- in light
- dark

CSS is the language of presentation.
Browsers, devtools, linters, formatters and shadcn/ui already read it.

#### We prefer

`seed.css` as the authored input, or a shadcn/ui preset string (DT-006), and `theme.css` as the one output every consumer reads.
A browser reads it through computed CSS variables; anything else reads the custom properties in the file.
Curation holds its full model of every role and surface in memory for one build and writes nothing between seed and theme.
A value is stated when the seed states it; every other value is derived.
Over intermediate files, JSON seeds or a second token output beside theme.css.

#### Because

One authored file and one output leave nothing between or beside them to keep consistent.
CSS expresses the problem directly: the cascade gives modes, `var()` keeps relations between roles, and custom properties name roles.

#### Unless

A design-token tool that cannot read CSS becomes a real consumer.
Then an export command writes its format from theme.css on request, never as a pipeline artefact.

## Consequences

### Pros

- Both files are readable by standard tools and side by side by people.

### Cons

- Every value a consumer needs must be expressible in theme.css, including canvas colours (DT-017).
