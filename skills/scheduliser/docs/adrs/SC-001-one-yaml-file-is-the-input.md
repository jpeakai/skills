---
type: Architecture Decision
schemaVersion: 2
title: One YAML file is the input, and the agent writes it from plain language
description: The script reads a YAML or JSON file and the agent converts a plain request into it
tags: [scheduliser]
status: accepted
accepted_on: 2026-12-13
enforced_in:
  - skills/scheduliser/SKILL.md
  - skills/scheduliser/scripts/schedule.py
---

# SC-001: One YAML file is the input, and the agent writes it from plain language

## Decision

### The lens

#### Given

People describe schedules in plain language, but the same input must always give the same drawing.
JSON is valid YAML, so one loader reads both.
PyYAML's safe loader reads an unquoted `14:30` as the number 870 but keeps `09:30` as text.

#### We prefer

One schedule file that the agent writes from the request and the user can correct.
Every value loads as text, and the script checks it against the fields it knows.
Over a script that interprets plain language, or a file only a person may write.

#### Because

The agent resolves what is ambiguous once, in a file the user can read.
From there the script is repeatable and tested.
Loading values as text removes the silent 870.

#### Unless

Schedules mostly arrive from a calendar export; then add a converter that writes this file.

## Consequences

### Pros

- A correction is one edited line and a rerun.
- A misspelt field fails instead of being ignored.

### Cons

- The agent can still misread the request, so it shows the text version for checking.
