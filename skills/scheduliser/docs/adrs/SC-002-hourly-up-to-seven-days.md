---
type: Architecture Decision
schemaVersion: 2
title: The layout is an hourly calendar up to seven days and a timeline beyond
description: Seven day columns is the most that keeps converted times readable inside each block
tags: [scheduliser]
status: proposed
accepted_on:
enforced_in:
  - skills/scheduliser/scripts/drawing.py
---

# SC-002: The layout is an hourly calendar up to seven days and a timeline beyond

## Decision

### The lens

#### Given

Each block must print its converted times, which needs a column about 180 pixels wide.
Seven such columns and their axes already make a drawing about 1400 pixels wide.
Google Calendar's custom views run from two to seven days by the day, then jump to whole weeks, according to third-party guides.
A project of whole dates has no hours to show.

#### We prefer

An hourly calendar when the schedule covers seven days or fewer and has at least one timed entry.
A timeline with one row per entry otherwise, whose ticks coarsen from days to weeks, months and years as room runs out.
Over a threshold the user sets, or narrower columns.

#### Because

Seven days is the longest span people already read by the hour.
Past it, columns would shrink until the times stopped fitting.

#### Unless

Readers need an hourly view of a longer span; then split it into one drawing per week.

## Consequences

### Pros

- A week and a month each use the view people know for them.

### Cons

- One entry on an eighth day changes the whole layout.
