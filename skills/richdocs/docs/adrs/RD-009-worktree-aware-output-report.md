---
type: Architecture Decision
schemaVersion: 2
title: the output report is worktree-aware and prints absolute paths
description: The report names the worktree and branch that hold the output
tags: [output]
status: accepted
accepted_on: 2026-12-03
enforced_in:
  - skills/richdocs/scripts/md2html.py
---

# RD-009: the output report is worktree-aware and prints absolute paths

## Decision

### The lens

#### Given

Docs are generated across a multi-worktree checkout; the source `.md` often sits in a different worktree than the process cwd.
A relative `wrote <path>` line only opened when the editor root matched the cwd, and carried no worktree or branch context.

#### We prefer

After every render, `output_report()` prints a `── richdoc output ──` block:

- the slug (the doc stem)
- the worktree directory and branch, resolved from the output file's own directory with `git -C <dir> rev-parse` (never the cwd)
- absolute source and HTML paths, and any extra companion files
- two serve commands from `serve_commands()`

`git_context()` is read-only and returns `(None, None)` outside a git worktree rather than raising.
Over a relative `wrote <path>` line.

#### Because

When a tool emits a path a human is meant to act on, resolve it from the artefact's own location and print it absolute.
A relative path silently assumes the reader shares your cwd, which across worktrees they do not.

#### Unless

Docs are only ever generated and opened from one working directory.

## Consequences

### Pros

- Every reported path opens from any worktree.
- A non-git output directory still gets absolute paths and serve commands.

### Cons

- `git` is invoked read-only twice per run; an unborn branch resolves to `-`.
