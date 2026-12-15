---
type: Architecture Decision
schemaVersion: 2
title: "Em-dashes are slop, never a voice signature"
description: "The em-dash is a slop smell and never a voice signature"
tags: [gooddocs]
status: accepted
accepted_on: 2026-06
enforced_in:
  - skills/gooddocs/resources/voice.md
  - skills/gooddocs/resources/slop_smells.md
---

# GDADR-013: Em-dashes are slop, never a voice signature

## Relates to

- Corrects voice.md rule 13.

## Decision

### The lens

#### Given

The voice fingerprint (rule 13) listed "spaced em-dash appositions" as a maintainer signature move, and a `voice` pass duly seeded a doc with ~25 em-dashes.
The maintainer flagged this as "classic AI slop" that "is wrong and slipped in."

#### We prefer

Banning `—` outright, in voice.md rule 13 and in "deliberately absent", over endorsing it as a signature move.
Em-dash is a first-class slop smell (S4) with no parenthetical carve-out, so audit and write modes catch it everywhere.

#### Because

The em-dash is the most recognisable AI-authorship tell in prose.
Endorsing it in the voice file actively manufactured the smell the slop catalog exists to prune.
A voice signature must never be a known authorship tell.
When a voice habit and a slop smell collide, the slop catalog wins.
The fix is to delete the habit from voice.md, not to carve an exception into the smell.

#### Unless

The mark is an en-dash in a numeric range, which stays legitimate.

## Consequences

### Pros

- A `voice` pass strips em-dashes instead of adding them.
- S3 (interpunct) defers the em-dash to S4, so the two resources agree.

### Cons

- The maintainer's voice loses a punctuation habit it once listed.
