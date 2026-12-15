---
type: Architecture Decision
schemaVersion: 2
title: Week, month and multi-month calendars come before a timeline
description: A schedule gets the most detailed calendar its span fits, and a timeline only beyond four months
tags: [scheduliser]
status: accepted
accepted_on: 2026-12-14
enforced_in:
  - skills/scheduliser/SKILL.md
  - skills/scheduliser/scripts/views.py
  - skills/scheduliser/scripts/month.py
---

# SC-002: Week, month and multi-month calendars come before a timeline

## Decision

### The lens

#### Given

The Maintainer wants weekly, monthly and multi-month options before a timeline.
People already read a week by the hour and a month as a grid.
Each entry must print its converted times, which needs a day column about 180 pixels wide.
Seven such columns fit one page, as hours in a week or as cells in a month.

#### We prefer

Four views, where the script picks the most detailed one that fits and the user may name another:

| View | Picked for |
|---|---|
| `week` | Up to 7 days with at least one time |
| `month` | Up to 6 calendar weeks, drawn as one unbroken grid |
| `months` | Up to 4 calendar months, one grid each |
| `timeline` | Anything longer |

Over a timeline for everything past a week.

#### Because

A calendar shows which days are free, and a timeline only shows order and overlap.
Six weeks is the most any month needs, and a quarter can touch four calendar months.
Past four grids the page is too tall to read at a glance.

#### Unless

People need to see hours across a longer span; then draw one week view per week.

## Consequences

### Pros

- A month or a quarter reads like the calendar people already use.
- A short schedule that crosses into a new month stays in one grid.

### Cons

- A month cell shows times as words, not as a position in the day.
- The multi-month view is tall, and draws the empty weeks too.
