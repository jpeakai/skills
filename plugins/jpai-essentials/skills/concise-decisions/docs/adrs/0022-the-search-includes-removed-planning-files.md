---
type: Architecture Decision
schemaVersion: 2
title: The record search includes planning files the history removed
description: A decision does not stop being recorded because its file was deleted
tags: [records]
status: accepted
accepted_on: 2026-12-06
enforced_in:
  - skills/concise-decisions/SKILL.md
---

# ADR-0022: The record search includes planning files the history removed

## Relates to

- Extends [ADR-0008](0008-check-decision-records-before-asking.md): one more backend in the search order.

## Decision

### The lens

#### Given

Working lists and plans that are deleted once their items move into issues or records.

A briefing offered retune options for values that a prior working list had already settled as "kept as built".
The list was a deleted planning file, reachable only through git history, and the search order did not mention it.

The maintainer called the briefing "rubbish" and asked to "make it easy for me to make an informed decision".
Every option built on a settled value was wasted attention, and the user had to recall a decision the history still held.

#### We prefer

Searching removed planning files and closed pull request bodies, over searching only the files present in the tree.

A decision does not stop being recorded because its file was deleted.
Search the history of planning files and closed pull requests before treating a question as open.

- Search planning files removed from the tree through git history, by the decision's own nouns.
  Planning files include issue lists, TODO lists and anything under `docs/plans/`.
- Search closed pull request bodies and their discussion through the tracker tool.
- Name both in the `Checked:` line, including when they hold nothing.

#### Because

The decision survives in history even when its file does not, and finding it costs one search.

#### Unless

The repository has no history or tracker the session can reach; `Checked:` then says so.

## Consequences

### Pros

- Settled working decisions stop resurfacing as open questions after a cleanup.

### Cons

- History search adds a step to every inventory, even when nothing was ever deleted.
