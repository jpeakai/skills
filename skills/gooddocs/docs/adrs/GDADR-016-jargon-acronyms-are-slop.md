---
type: Architecture Decision
schemaVersion: 2
title: "Jargon acronyms are slop; \"BLUF\" is banned in favour of plain words"
description: "Name a rule in plain words, so BLUF is banned"
tags: [gooddocs]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/gooddocs/resources/slop_smells.md
---

# GDADR-016: Jargon acronyms are slop; "BLUF" is banned in favour of plain words

## Decision

### The lens

#### Given

The skill's doctrine used "BLUF" throughout to name the frontloaded-summary rule.
The maintainer flagged it as AI slop: a military/consulting acronym no regular person uses, absorbed from writing-advice blogs.

#### We prefer

"Summary", "Overview", or behaviour descriptions ("frontloaded summary", "summary first", "opening summary"), over "BLUF" on any gooddocs surface.
Slop smell S6 (insider jargon acronyms) makes audit and write modes catch the family, not just this word.

#### Because

Like the em-dash (GDADR-013), its presence signals machine authorship and forces the reader to decode an acronym that adds nothing over "Summary".
A rule is named by the behaviour it demands, in words the reader already knows.
When doctrine vocabulary itself trips an authorship-tell test, replace the word everywhere and add it to the slop catalog so it cannot re-enter.

#### Unless

Never; this one is unconditional.

## Consequences

### Pros

- Skeletons say `<Summary: …>`.
- The frontloading rule is named by what it does, not by an acronym.

### Cons

- `structure.md`'s smell table still flags "Overview" as a *vague heading label*: the ban is on the acronym, not a mandate to head every section "Overview".
