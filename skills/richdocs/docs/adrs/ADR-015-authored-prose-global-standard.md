# ADR-015: authored prose follows a global-audience standard; rendered content stays verbatim

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-09-06 |
| **Provenance** | ADR-015 in the richdocs ADR log (resources/adr-log.md), 2026-09-06 |
| **Relates to** | - |
| **Enforced in** | `resources/prose-style.md`, `SKILL.md` |

## Decision

### The lens

#### Given

The skill both **authors** prose (showcase copy, UI/error strings, its own docs, a discovery doc it is explicitly asked to upgrade) and **renders** the user's canonical markdown, which is the source of truth (ADR-001).

#### We prefer

`resources/prose-style.md` holds the standard for prose this skill authors: no em-dash, Australian English, short coherent clauses, ESL/translator readability, inclusive language, standardised vocabulary.
Faithfully rendered content is **never** rewritten to satisfy a style rule.
ESL/translator readability is an evaluable check (proxy metrics or a round-trip translation), not an adjective.
Detection is tooling-agnostic: the file names *what* to find, never *which* command.
Over applying the style rules to rendered user content.

#### Because

Separate the prose you **author** from the prose you **render**; apply the standard to the former, preserve the latter verbatim.
When enforcing a prose rule, describe the target, not the tool.

#### Unless

The user explicitly asks for their own markdown to be upgraded, which makes it authored prose.

## Consequences

### Pros

- The user's markdown is never silently corrected.

### Cons

- SKILL.md gained one cross-cutting convention and a resources row.
