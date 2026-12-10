---
type: Architecture Decision
title: Read review lessons from the repository's existing instruction files
description: snr-pr keeps writing Noise filters and Signal safeguards where it already does, and review-pr reads them there, with no new file format
tags: [integration]
status: proposed
accepted_on:
provenance: Open decision in issue 106 on where snr-pr lessons live; recommendation by the implementing agent, awaiting the Maintainer.
enforced_in:
  - skills/review-pr/SKILL.md
  - skills/review-pr/resources/personas/project-standards.md
---

# RP-0003: Read review lessons from the repository's existing instruction files

## Decision

### The lens

#### Given

snr-pr already records each Noise filter and Signal safeguard in the repository's agent and review instructions, such as `AGENTS.md` and `.github/copilot-instructions.md`.
Other reviewers, human and automated, read those same files.
Issue 106 asks for a file format both skills read and write.

#### We prefer

Reading lessons from the instruction files snr-pr already writes, over a new dedicated lessons file in a format of its own.

#### Because

Every reviewer that reads the instruction files benefits from a lesson, not only this skill.
snr-pr needs no change, and no second copy of a lesson can drift from the first.
A format of its own would add a schema, a location and a migration for no reader that needs it yet.

#### Unless

Lessons grow until the instruction files pass their split triggers, or the merge script must apply filters itself.
Then a structured lessons file is warranted.

## Consequences

### Pros

- Lessons improve every reviewer of the repository.
- Nothing new to create, migrate or keep in step.

### Cons

- Personas recognise lessons by reading prose, so a vaguely worded filter may be missed.
