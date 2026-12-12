---
type: Architecture Decision
schemaVersion: 2
title: The briefing is scanned, not read
description: Assume the reader lands mid-document. Labels and self-describing titles are how they find their place; prose is not
tags: [briefing]
status: accepted
accepted_on: 2026-08-24
enforced_in:
  - skills/concise-decisions/SKILL.md
  - skills/concise-decisions/resources/question-template.md
  - skills/concise-decisions/resources/harnesses/session-feed.md
---

# ADR-0015: The briefing is scanned, not read

## Relates to

- The runtime counterpart of [ADR-0010](0010-headings-index-the-hierarchy-of-information.md), which applies the same principle to the ADR log.

## Decision

### The lens

#### Given

A briefing whose reader arrives cold, possibly at the answer surface first.

The Codex rehearsal took five iterations to converge, and every defect was a legibility one:

- pros and cons blended into a paragraph
- the recommendation buried after the previews
- context written as prose instead of labelled lines
- a decision sentence compressed into a fragment


Separately, the picker was observed rendering **before** the body.
The user saw option labels with no briefing at all and asked what the question even was.
Both failures have the same cause: the briefing was written to be read in order, and it is not read in order.

#### We prefer

Labelled lines, self-describing titles, and one claim per line, over well-formed connected prose.

Assume the reader lands mid-document and never reads from the top.
Labels, self-describing titles, and separated lines are how they find their place; a well-written paragraph is not.

- These stay as visible labels, because in a feed they are the navigation:
  - `Decision to make`
  - `Why decide this now`
  - `Already settled`
  - `Reversibility`
- Option titles are self-describing and must make sense with the body off-screen: `B (Recommended): each --match opens a group` passes, `Confirm C` fails.
- The recommendation appears twice: in the option title and in the Recommendation line.
- `Pros:` and `Cons:` are separate lines under every preview, never a blended paragraph.
- The visible label for the non-decision option is the word `TBD`, never a bare letter: `T` was read as a fourth option.
- A structured picker's `question` text restates the decision and its stakes, so the user can orient from the picker alone.
- Rehearsal and grading instructions stay outside the question surface entirely.

#### Because

The reader is scanning for their place, and a paragraph offers no entry point.

#### Unless

Never; this one is unconditional.
Conciseness never buys the right to a fragment: a decision sentence that reads as a fragment fails check 1 even when everything else is complete.

## Consequences

### Pros

- The question survives being read out of order, or with only half of it on screen.
- Most of the rehearsal defects are now structurally impossible rather than discouraged.

### Cons

- The briefing reads as a form rather than as prose, which suits scanning and not reading.
