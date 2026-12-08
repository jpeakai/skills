# RD-001: the Markdown is canonical; the HTML is a regenerable companion

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-03 |
| **Provenance** | Maintainer reset of the richdocs decisions, 2026-12-03; consolidates ADR-001 |
| **Relates to** | RD-002 (what the companion may grow into) |
| **Enforced in** | `scripts/md2html.py`, `SKILL.md` |

## Decision

### The lens

#### Given

Discovery docs must stay readable on GitHub and reviewable as plain diffs.
Earlier attempts replaced Markdown with HTML apps that rotted.

#### We prefer

The `.md` as canonical and committed; HTML generated into gitignored `tmp/richdocs/` and regenerated at will.
Rich blocks in Markdown Code Fences degrade on GitHub to visible code blocks.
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
