---
type: Architecture Decision
title: "Jargon acronyms are slop; \"BLUF\" is banned in favour of plain words"
description: "Name a rule in plain words, so BLUF is banned"
tags: [gooddocs]
status: accepted
accepted_on: 2026-07
enforced_in:
  - skills/gooddocs/resources/slop_smells.md
---

# ADR-16: Jargon acronyms are slop; "BLUF" is banned in favour of plain words

## Context

The skill's doctrine used "BLUF" throughout to name the frontloaded-summary rule.
The maintainer flagged it as AI slop: a military/consulting acronym no regular person uses, absorbed from writing-advice blogs.
Like the em-dash (ADR-13), its presence signals machine authorship and forces the reader to decode an acronym that adds nothing over "Summary".

## Decision

Purge "BLUF" from every gooddocs surface; use "Summary", "Overview", or behaviour descriptions ("frontloaded summary", "summary first", "opening summary").
Add slop smell S6 (insider jargon acronyms) so audit and write modes catch the family, not just this word.

## Consequences

Skeletons say `<Summary: …>`; the frontloading rule is named by what it does, not by an acronym.
Note structure.md's smell table still flags "Overview" as a *vague heading label*.
The ban is on the acronym, not a mandate to head every section "Overview".

## Lens

Name a rule by the behaviour it demands, in words the reader already knows.
When doctrine vocabulary itself trips an authorship-tell test, replace the word everywhere and add it to the slop catalog so it cannot re-enter.
