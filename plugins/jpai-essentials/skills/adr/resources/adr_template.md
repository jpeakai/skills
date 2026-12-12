# ADR template: the preferred shape of one decision record

The format the adr skill prefers for a single ADR, whichever layout the repo uses.
Both layouts carry the same fields and the same Given / We prefer / Because / Unless lens; only the heading depth differs.
Each layout has its own block below, so neither is derived by hand.

Format is a **dialect line like any other** (SKILL.md, Step 0).
A repo keeps its own ADR shape when it has declared one in `docs/CONVENTIONS.md`, or consistently uses one across three or more records.
This template is the rung-3 default for repos that have not chosen.
It is also the recommendation when a repo asks what good looks like.
Never rewrite an accepted ADR to fit this shape.

A new record starts as `Proposed`.
Only a human sets it to `Accepted`, after reading it; until then ADR Validate, ADR Audit and ADR Coherence report it as NotAccepted.
Committing a Proposed record is fine: NotAccepted means its exact wording is not yet an approved decision.
A human accepts a record by setting its status to `accepted` with the date, in `accepted_on` or the Status row.
Each record declares the `schemaVersion` of the template it follows; [SCHEMA_TEMPLATE_CHANGELOG.md](SCHEMA_TEMPLATE_CHANGELOG.md) lists every version and how to upgrade to it.

What a decision *is* (Facts, Value System, Lens, Decisional Balance, the Regulating Condition) lives in [adr_decision_theory.md](adr_decision_theory.md).
This file only owns the shape of one record.

----

## File-per-decision: one file, `adrs/NNNN-{slug}.md`

```markdown
---
type: Architecture Decision
schemaVersion: 1
title: <the decision, as a short assertion>
description: <a short routing summary without a final full stop>
tags: [<area>]
status: proposed
accepted_on:
provenance: <the session, rehearsal, or research that forced it, named in prose, never an id into another file>
enforced_in:
  - <runtime surfaces only: `SKILL.md`, `resources/<file>`>
---

# ADR-NNNN: <the decision, as a short assertion>

## Relates to

- <extends / supersedes / superseded by ADR-NNNN-slug, or a one-clause relation; delete this section when there is none>

## Decision

### The lens

#### Given

<the context P that holds today>

#### We prefer

<X>, over <Y>

#### Because

<why the preference follows from P>

#### Unless

<P → Q: the condition that would invert the preference, or "never; this one is unconditional">

## Consequences

### Pros

- <what is gained>

### Cons

- <what is paid>
```

## Single-file log: one section of `ADRs.md`

The log opens with `# Decisions` and one charter sentence; each record is a section, newest last.

```markdown
## ADR-NNNN: <the decision, as a short assertion>

| Field | Value |
|---|---|
| **Status** | Proposed |
| **Schema version** | 1 |
| **Provenance** | <the session, rehearsal, or research that forced it, named in prose, never an id into another file> |
| **Relates to** | <extends / supersedes / superseded by ADR-NNNN, or a one-clause relation, or `-`> |
| **Enforced in** | <runtime surfaces only, comma-separated: `SKILL.md` step N, `resources/<file>`> |

### Decision

#### The lens

##### Given

<the context P that holds today>

##### We prefer

<X>, over <Y>

##### Because

<why the preference follows from P>

##### Unless

<P → Q: the condition that would invert the preference, or "never; this one is unconditional">

### Consequences

#### Pros

- <what is gained>

#### Cons

- <what is paid>
```

----

## Why this shape

ADR Validate checks each of these properties:

- **Headings index the hierarchy.**
  The record is readable out of order.
   - A reader who wants only the rule reads `We prefer` and `Unless`;
   - A reader who wants the argument reads `Given` and `Because`.
   - A flat bullet list forces linear reading.
- **The lens is the decision, and it comes first.**
  An ADR's value is the judgement lens of preferring one thing over alternatives.
    - `## Decision` follows the metadata directly, so a decision can be applied without reading its consequences.
- **The lens has a `Given` and an `Unless`.**
    - A decision is always made in a specific context (eg `Given`).
    - A decision can expire because the context has changed (eg `Unless`)
    - It is important to document the ephemeral nature of decisions.
      That gives a future reader permission to assess if a decision has expired and no longer serves its value.
- **Lens headings are machine-extractable.**
  `Given` / `We prefer` / `Because` / `Unless` are H4 headings (H5 in the single-file log), so each is a stable path ending in `decision.the_lens.given`.
    - A parser can lift or replace them, so the log is queryable rather than only readable.

## Filling rules

- **One rule per ADR.**
  If a record needs two lenses, it is two ADRs.
  A grouped ADR cannot carry a coherent `Enforced in` row and cannot be indexed.
- **`Unless` is never blank.**
  When a preference is absolute, write "never; this one is unconditional" out loud: that is information the reader would otherwise have to infer.
- **`Enforced in` names surfaces, not conditions.**
  What a surface must *do* belongs in that surface.
  The row is an index into the thing being governed, not a specification of it.
- **`Provenance` is prose.**
  Name the session, rehearsal, or research that forced the decision.
  Never an id pointing into a companion ledger: the ADR is the whole record, and a second store of the same rulings fragments the log.
- **The record is immutable in substance.**
  Reformatting to a new template shape is not a change of mind.
  A change of mind is a new ADR that supersedes the old one, with links both ways.
  Adopting this template across an existing log is a reformat, and it is an APPLY operation, never a silent rewrite.
- **Immutability binds Agents; the Maintainer curates.**
  An Agent never rewrites an accepted argument on its own initiative: it proposes a later record that supersedes it.
  The Maintainer may amend, merge or remove records to keep the decision set concise.
  An Agent applies such a change only on the Maintainer's explicit instruction and approval.
- **A new record starts Proposed.**
  Only a human sets Accepted, after reading it, and a Proposed record supersedes nothing.
- **Supersession is whole, never partial.**
  A partial supersession blurs what is currently true, so a record is either current or wholly superseded.
  A successor that changes part of a record restates every surviving part and supersedes the whole record.

  Once a human accepts the successor, set the earlier record's Status row to superseded.
  Name the successor in its `Relates to` row, never rewriting its argument.
  Then move it to `<surface>/superseded/`, keeping its file name and id, so `<surface>/*` stays the minimal set of what is currently true.
- **Name it explicitly.**
  The shorthand is `{prefix}-{NNN}`; the explicit name, preferred when referencing, is `{prefix}-{NNN}-{slug}`.
  The slug is 3 to 6 kebab-case words, and the digit count follows the repo's local convention.
- **Self-review against the glossary.**
  When `GLOSSARY.md` or `CONCEPTS.md` exists, TitleCase each Term of Art of the Ubiquitous Language the record uses.
  Qualify an ambiguous stem word: Markdown Frontmatter or Mermaid Frontmatter, never a bare Frontmatter.
- **Plain punctuation only.**
  Use `:` after the title number, a comma in the Status date, and comma-separated `Enforced in` values.
  The em-dash and the interpunct are AI-authorship tells that prose-quality audits flag; the template must not mandate glyphs its sibling doctrine bans.

## What the adr skill does with it

Structure only, per the skill's own boundary (SKILL.md, "never judge reasoning"):

- **ADR Validate** reports a **structural** finding against a record that carries no `Status`, no decision statement, or no reasoning.
- **ADR Validate** reports every `Proposed` record as NotAccepted, a warning, until a human accepts it.
  It names this template as the recommended shape.
  It never reports that the reasoning is *weak*, which is a content judgement.
- **ADR Validate** reports a partially superseded record, and a superseded record outside `superseded/`, as an error.
  It reports a slug off the 3 to 6 word shape as a warning.
- **Setup** writes the matching layout block with every new surface.
  The file-per-decision block becomes `<adr-dir>/TEMPLATE.md`, and the single-file block a closing `## Template` section of `ADRs.md`.
  Setup also records the choice as a Dialect line in `docs/CONVENTIONS.md`.
- **Migrate** reformats existing records to this shape only on explicit user acceptance, preserving every id, anchor, and inbound `ADR-NNNN` citation.
  ADR Validate's `Immutable` check compares a record's text, so a reformat shows up there; the maintainer accepts it as part of the migration.
