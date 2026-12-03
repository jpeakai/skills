# RD-009: the output report is worktree-aware and prints absolute paths

| Field | Value |
|---|---|
| **Status** | Accepted, 2026-12-03 |
| **Provenance** | Maintainer reset of the richdocs decisions, 2026-12-03; consolidates ADR-019 |
| **Relates to** | - |
| **Enforced in** | `scripts/md2html.py` |

## Decision

### The lens

#### Given

Docs are generated across a multi-worktree checkout; the source `.md` often sits in a different worktree than the process cwd.
A relative `wrote <path>` line only opened when the editor root matched the cwd, and carried no worktree or branch context.

#### We prefer

After every render, `output_report()` prints a `── richdoc output ──` block: slug (the doc stem), worktree directory and branch resolved from the output file's own directory with `git -C <dir> rev-parse` (never the cwd), absolute source and HTML paths, any extra companion files, and two serve commands from `serve_commands()`.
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
