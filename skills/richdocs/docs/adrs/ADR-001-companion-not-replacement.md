# ADR-001: Companion, not replacement

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06 |
| **Provenance** | ADR-001 in the richdocs foundations log (resources/adr-log-foundations.md), 2026-09-06 |
| **Relates to** | - |
| **Enforced in** | `scripts/md2html.py` |

## Decision

### The lens

#### Given

Discovery docs must stay readable on GitHub and reviewable as plain diffs; earlier attempts replaced markdown with HTML apps that rotted.

#### We prefer

The `.md` is canonical and committed; HTML is generated into gitignored `tmp/richdocs/` and regenerated at will.
Fenced rich blocks degrade on GitHub to visible JSON code blocks.
Over an HTML app that replaces the markdown.

#### Because

The HTML must always be regenerable.
When a feature tempts you to add authoring state to the HTML side, put it in the markdown or a data `.json` instead.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- No committed HTML to drift.

### Cons

- Sharing a single file needs `--inline`.
