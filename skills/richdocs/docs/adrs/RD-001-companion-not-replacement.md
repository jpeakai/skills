---
type: Architecture Decision
schemaVersion: 2
title: the Markdown is canonical; the HTML is a regenerable companion
description: HTML is generated output and the Markdown stays the committed source
tags: [architecture]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/scripts/md2html.py
  - skills/richdocs/SKILL.md
---

# RD-001: the Markdown is canonical; the HTML is a regenerable companion

## Relates to

- [RD-002](RD-002-companion-stops-below-rung-4.md) (what the companion may grow into).

## Decision

### The lens

#### Given

Discovery docs must stay readable on GitHub and reviewable as plain diffs.
Earlier attempts replaced Markdown with HTML apps that rotted.

#### We prefer

The `.md` as canonical and committed; HTML generated into gitignored `tmp/richdocs/` and regenerated at will.
RichBlocks degrade on GitHub to visible code blocks.
Over an HTML app that replaces the Markdown.

#### Because

The HTML must always be regenerable.
When a feature tempts you to add authoring state to the HTML side, put it in the Markdown or a data `.json` instead.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- No committed HTML to drift.

### Cons

- Sharing a single file needs `--inline`.
