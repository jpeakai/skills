# ADR-0022 — The record search includes planning files the history removed

| Field | Value |
|---|---|
| **Status** | Accepted · 2026-12-06 |
| **Provenance** | a design-defaults decision session, 2026-12-06 (issue #62, recurrence comment) |
| **Relates to** | extends ADR-0008: one more backend in the search order |
| **Enforced in** | `SKILL.md` § Decision records |

> **Lens** — A decision does not stop being recorded because its file was deleted. Search the history of planning
> files and closed pull requests before treating a question as open.

## Problem

### Symptom

A briefing offered retune options for values that a prior working list had already settled as "kept as built". The
list was a deleted planning file, reachable only through git history, and the search order did not mention it.

### Pain point

The maintainer called the briefing "rubbish" and asked to "make it easy for me to make an informed decision". Every
option built on a settled value was wasted attention, and the user had to recall a decision the history still held.

## Decision

### The lens

- **Given** — working lists and plans that are deleted once their items move into issues or records
- **We prefer** — searching removed planning files and closed pull request bodies, over searching only the files
  present in the tree
- **Because** — the decision survives in history even when its file does not, and finding it costs one search
- **Unless** — the repository has no history or tracker the session can reach; `Checked:` then says so

### In practice

- Search planning files removed from the tree (`ISSUES.md`, `TODO.md`, `docs/plans/` and similar) through git
  history, by the decision's own nouns.
- Search closed pull request bodies and their discussion through the tracker tool.
- Name both in the `Checked:` line, including when they hold nothing.

## Consequences

### Pros

- Settled working decisions stop resurfacing as open questions after a cleanup.

### Cons

- History search adds a step to every inventory, even when nothing was ever deleted.
