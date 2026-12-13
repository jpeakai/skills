---
type: Architecture Decision
title: "Em-dashes are slop, never a voice signature"
description: "The em-dash is a slop smell and never a voice signature"
tags: [gooddocs]
status: accepted
accepted_on: 2026-06
enforced_in:
  - skills/gooddocs/resources/voice.md
  - skills/gooddocs/resources/slop_smells.md
---

# ADR-13: Em-dashes are slop, never a voice signature

## Relates to

- Corrects voice.md rule 13.

## Context

The voice fingerprint (rule 13) listed "spaced em-dash appositions" as a maintainer signature move, and a `voice` pass duly seeded a doc with ~25 em-dashes.
The maintainer flagged this as "classic AI slop" that "is wrong and slipped in."
The em-dash is the most recognisable AI-authorship tell in prose.
Endorsing it in the voice file actively manufactured the smell the slop catalog exists to prune.

## Decision

Remove the em-dash endorsement from voice.md; ban `—` outright in rule 13 and in "deliberately absent".
Promote em-dash to a first-class slop smell (S4) with no parenthetical carve-out, so audit and write modes catch it everywhere.
An en-dash in a numeric range stays legitimate.

## Consequences

A `voice` pass now strips em-dashes instead of adding them; S3 (interpunct) defers the em-dash to S4.
The two resources agree.

## Lens

A voice signature must never be a known authorship tell.
When a voice habit and a slop smell collide, the slop catalog wins.
The fix is to delete the habit from voice.md, not to carve an exception into the smell.
